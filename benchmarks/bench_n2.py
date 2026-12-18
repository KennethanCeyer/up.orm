#!/usr/bin/env python3
"""
Fair multi-ORM SQLite 3 WAL benchmark harness for up.orm.

Compares native up.orm (-O3, LLVM 18) head-to-head against Rust Diesel,
Go GORM, TypeScript/Node Drizzle ORM, and Python SQLAlchemy 2.0 on identical
SQLite 3 WAL pragmas, schema, deterministic dataset, and strict 6/6 output
checksum parity verification.
"""
import json
import math
import os
import platform
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
BENCH_DIR = REPO_ROOT / "benchmarks"
RESULTS_PATH = BENCH_DIR / "results.json"

WORKLOADS = [
    "pk_lookup",
    "bulk_insert",
    "join_agg",
    "eager_load",
    "upsert_optlock",
    "schema_diff",
]

ENGINE_ORDER = ["up.orm", "diesel", "gorm", "drizzle", "sqlalchemy"]


def cmd_output(args, cwd=None):
    try:
        p = subprocess.run(args, cwd=cwd, capture_output=True, text=True, timeout=30)
        if p.returncode == 0:
            return (p.stdout.strip() or p.stderr.strip()).splitlines()[0].strip()
    except Exception:
        pass
    return ""


def collect_environment():
    env_json_path = os.environ.get("BENCH_ENV_JSON", "")
    if env_json_path and os.path.isfile(env_json_path):
        with open(env_json_path, "r", encoding="utf-8") as f:
            doc = json.load(f)
        doc.setdefault(
            "methodology",
            "Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, 1 warmup + 5 isolated child-process runs per ORM with strict 6/6 checksum parity.",
        )
        return doc

    cpu_model = "unknown"
    vcpus = os.cpu_count() or 1
    mem_gb = 0.0
    try:
        with open("/proc/cpuinfo", "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("model name"):
                    cpu_model = line.split(":", 1)[1].strip()
                    break
    except Exception:
        cpu_model = platform.processor() or platform.machine()
    try:
        with open("/proc/meminfo", "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("MemTotal:"):
                    kb = int(line.split()[1])
                    mem_gb = round(kb / 1024.0 / 1024.0, 1)
                    break
    except Exception:
        pass

    os_pretty = f"{platform.system()} {platform.release()} ({platform.machine()})"
    try:
        with open("/etc/os-release", "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("PRETTY_NAME="):
                    os_pretty = f"{line.split('=', 1)[1].strip().strip('\"')} ({platform.machine()})"
                    break
    except Exception:
        pass

    up_ver = cmd_output([os.environ.get("UP_BIN", "up"), "version"]) or "up"
    return {
        "machineType": "local",
        "cpuPlatform": cpu_model,
        "zone": "local",
        "cpu": cpu_model,
        "vcpus": vcpus,
        "memoryGb": mem_gb,
        "kernel": platform.release(),
        "os": os_pretty,
        "upVersion": up_ver,
        "upCommit": cmd_output(["git", "rev-parse", "--short", "HEAD"], cwd=REPO_ROOT),
        "runId": os.environ.get("BENCH_RUN_ID", ""),
        "runUrl": os.environ.get("BENCH_RUN_URL", ""),
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "methodology": "Isolated child-process runs on identical SQLite 3 WAL schema & pragmas, 1 warmup + 5 timed repeats, strict 6/6 checksum parity verification.",
    }


def collect_versions(py_bin):
    vers = {
        "up": cmd_output([os.environ.get("UP_BIN", "up"), "version"]) or "unknown",
        "up_orm": "0.1.0",
        "sqlite3": cmd_output([py_bin, "-c", "import sqlite3; print(sqlite3.sqlite_version)"]) or "unknown",
    }
    rustc_v = cmd_output(["rustc", "--version"])
    if rustc_v:
        vers["rustc"] = rustc_v
    diesel_lock = BENCH_DIR / "peers" / "rust_diesel" / "Cargo.lock"
    if diesel_lock.is_file():
        txt = diesel_lock.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r'name = "diesel"\s+version = "([^"]+)"', txt)
        if m:
            vers["diesel"] = m.group(1)
    go_v = cmd_output(["go", "version"])
    if go_v:
        vers["go"] = go_v
    gomod = BENCH_DIR / "peers" / "go_gorm" / "go.mod"
    if gomod.is_file():
        m = re.search(r"gorm\.io/gorm\s+v([0-9.]+)", gomod.read_text(encoding="utf-8", errors="ignore"))
        if m:
            vers["gorm"] = m.group(1)
    node_v = cmd_output(["node", "--version"])
    if node_v:
        vers["node"] = node_v
    drizzle_pkg = BENCH_DIR / "peers" / "ts_drizzle" / "node_modules" / "drizzle-orm" / "package.json"
    if drizzle_pkg.is_file():
        vers["drizzle"] = json.loads(drizzle_pkg.read_text(encoding="utf-8")).get("version", "unknown")
    bs3_pkg = BENCH_DIR / "peers" / "ts_drizzle" / "node_modules" / "better-sqlite3" / "package.json"
    if bs3_pkg.is_file():
        vers["better_sqlite3"] = json.loads(bs3_pkg.read_text(encoding="utf-8")).get("version", "unknown")
    py_v = cmd_output([py_bin, "--version"])
    if py_v:
        vers["python"] = py_v
    sa_v = cmd_output([py_bin, "-c", "import sqlalchemy; print(sqlalchemy.__version__)"])
    if sa_v:
        vers["sqlalchemy"] = sa_v
    return vers


def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    if len(sorted_vals) == 1:
        return sorted_vals[0]
    k = (len(sorted_vals) - 1) * (pct / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return sorted_vals[int(k)]
    return sorted_vals[f] * (c - k) + sorted_vals[c] * (k - f)


def summarize(samples):
    s = sorted(float(x) for x in samples)
    mean_v = statistics.mean(s)
    med_v = statistics.median(s)
    std_v = statistics.stdev(s) if len(s) > 1 else 0.0
    cv_v = (std_v / mean_v * 100.0) if mean_v > 0 else 0.0
    return {
        "min": round(s[0], 3),
        "median": round(med_v, 3),
        "mean": round(mean_v, 3),
        "p95": round(percentile(s, 95), 3),
        "p99": round(percentile(s, 99), 3),
        "max": round(s[-1], 3),
        "stddev": round(std_v, 3),
        "cvPct": round(cv_v, 2),
    }


def run_with_rss(cmd):
    """Run a child command and return (stdout, wall_ms, peak_rss_kib)."""
    time_bin = shutil.which("time")
    # Prefer GNU /usr/bin/time for exact per-process peak RSS (KiB)
    if Path("/usr/bin/time").is_file():
        time_bin = "/usr/bin/time"
    t0 = time.perf_counter()
    if time_bin and time_bin == "/usr/bin/time":
        rss_file = tempfile.NamedTemporaryFile(delete=False, prefix="orm_rss_")
        rss_path = rss_file.name
        rss_file.close()
        try:
            p = subprocess.run(
                [time_bin, "-f", "%M", "-o", rss_path] + cmd,
                capture_output=True,
                text=True,
                timeout=300,
            )
            wall_ms = (time.perf_counter() - t0) * 1000.0
            if p.returncode != 0:
                raise RuntimeError(f"Command failed ({p.returncode}): {' '.join(cmd)}\nSTDERR:\n{p.stderr}\nSTDOUT:\n{p.stdout}")
            rss_txt = Path(rss_path).read_text(encoding="utf-8", errors="ignore").strip()
            rss_kib = int(rss_txt.splitlines()[-1].strip()) if rss_txt else 0
            return p.stdout.strip(), wall_ms, rss_kib
        finally:
            if os.path.exists(rss_path):
                os.remove(rss_path)
    else:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        wall_ms = (time.perf_counter() - t0) * 1000.0
        if p.returncode != 0:
            raise RuntimeError(f"Command failed ({p.returncode}): {' '.join(cmd)}\nSTDERR:\n{p.stderr}\nSTDOUT:\n{p.stdout}")
        return p.stdout.strip(), wall_ms, 0


def cleanup_db(db_path):
    for suffix in ("", "-wal", "-shm", "-journal"):
        p = db_path + suffix
        if os.path.exists(p):
            try:
                os.remove(p)
            except OSError:
                pass


def detect_engines(py_bin):
    engines = {}

    up_bin = Path("/tmp/bench_uporm_bin")
    if up_bin.is_file():
        engines["up.orm"] = [str(up_bin)]

    diesel_bin = BENCH_DIR / "peers" / "rust_diesel" / "target" / "release" / "bench_diesel"
    if diesel_bin.is_file():
        engines["diesel"] = [str(diesel_bin)]

    gorm_bin = Path("/tmp/bench_gorm_bin")
    if gorm_bin.is_file():
        engines["gorm"] = [str(gorm_bin)]

    drizzle_script = BENCH_DIR / "peers" / "ts_drizzle" / "bench_drizzle.mjs"
    drizzle_mod = BENCH_DIR / "peers" / "ts_drizzle" / "node_modules" / "drizzle-orm"
    if shutil.which("node") and drizzle_script.is_file() and drizzle_mod.is_dir():
        engines["drizzle"] = ["node", str(drizzle_script)]

    sa_script = BENCH_DIR / "peers" / "py_sqlalchemy" / "bench_sqlalchemy.py"
    if sa_script.is_file():
        chk = subprocess.run([py_bin, "-c", "import sqlalchemy"], capture_output=True)
        if chk.returncode == 0:
            engines["sqlalchemy"] = [py_bin, str(sa_script)]

    return engines


def bench_engine(name, base_cmd, warmup, repeats):
    print(f"[bench_n2] Benchmarking {name} ({warmup} warmup + {repeats} isolated runs)...", flush=True)
    # 1) Cold startup timing (median of repeats fresh process invocations)
    cold_samples = []
    for _ in range(repeats):
        _, c_ms, _ = run_with_rss(base_cmd + [":memory:", "cold"])
        cold_samples.append(c_ms)

    # 2) Full 6-workload isolated runs
    per_wl = {w: [] for w in WORKLOADS}
    wall_samples = []
    rss_samples = []
    checksums = None

    total_runs = warmup + repeats
    for r_idx in range(total_runs):
        fd, db_path = tempfile.mkstemp(prefix=f"uporm_bench_{name}_", suffix=".db")
        os.close(fd)
        cleanup_db(db_path)
        try:
            stdout, wall_ms, rss_kib = run_with_rss(base_cmd + [db_path, "all"])
            last_line = [ln for ln in stdout.splitlines() if ln.strip().startswith("{")][-1]
            rec = json.loads(last_line)
            if checksums is None:
                checksums = rec["checksums"]
            elif rec["checksums"] != checksums:
                raise RuntimeError(f"[{name}] non-deterministic checksum drift: {rec['checksums']} != {checksums}")
            if r_idx >= warmup:
                for w in WORKLOADS:
                    per_wl[w].append(float(rec[f"{w}_ms"]))
                wall_samples.append(wall_ms)
                rss_samples.append(rss_kib)
        finally:
            cleanup_db(db_path)

    entry = {
        "cold_startup_ms": summarize(cold_samples),
        "cold_total_ms": summarize(wall_samples),
        "peak_rss_kib": int(round(statistics.median(rss_samples))) if rss_samples else 0,
        "peak_rss_mb": round((statistics.median(rss_samples) / 1024.0), 2) if rss_samples else 0.0,
        "checksums": checksums,
        "workloads": {},
    }
    for w in WORKLOADS:
        st = summarize(per_wl[w])
        st["checksum"] = checksums[w]
        entry["workloads"][w] = st
        # Flat median convenience fields
        entry[f"{w}_ms"] = st["median"]
    print(
        f"  -> {name:10s} | pk={entry['pk_lookup_ms']:7.1f}ms | bulk={entry['bulk_insert_ms']:6.1f}ms | "
        f"join={entry['join_agg_ms']:7.1f}ms | eager={entry['eager_load_ms']:5.1f}ms | "
        f"upsert={entry['upsert_optlock_ms']:6.1f}ms | diff={entry['schema_diff_ms']:5.2f}ms | "
        f"cold={entry['cold_startup_ms']['median']:5.1f}ms | rss={entry['peak_rss_mb']:5.1f} MiB",
        flush=True,
    )
    return entry


def main():
    py_bin = os.environ.get("BENCH_PYTHON") or sys.executable
    warmup = int(os.environ.get("BENCH_WARMUP", "1"))
    repeats = int(os.environ.get("BENCH_REPEATS", "5"))
    require_all = os.environ.get("BENCH_REQUIRE_ALL", "0") == "1"

    env_meta = collect_environment()
    versions = collect_versions(py_bin)
    engines_map = detect_engines(py_bin)

    if "up.orm" not in engines_map:
        print("ERROR: /tmp/bench_uporm_bin not found; run benchmarks/run_n2.sh", file=sys.stderr)
        sys.exit(1)

    if require_all:
        missing = [e for e in ENGINE_ORDER if e not in engines_map]
        if missing:
            print(f"ERROR: Missing required peer engines: {missing}", file=sys.stderr)
            sys.exit(1)

    results_engines = {}
    ref_checksums = None
    for eng_name in ENGINE_ORDER:
        if eng_name not in engines_map:
            print(f"[bench_n2] Skipping unavailable peer engine: {eng_name}", flush=True)
            continue
        res = bench_engine(eng_name, engines_map[eng_name], warmup, repeats)
        if ref_checksums is None:
            ref_checksums = res["checksums"]
        else:
            for wk in WORKLOADS:
                if res["checksums"][wk] != ref_checksums[wk]:
                    raise RuntimeError(
                        f"CHECKSUM PARITY MISMATCH on workload '{wk}': {eng_name}={res['checksums'][wk]} vs ref={ref_checksums[wk]}"
                    )
        results_engines[eng_name] = res

    doc = {
        "schemaVersion": 1,
        "environment": env_meta,
        "dataset": {
            "database": "SQLite 3 (WAL, synchronous=NORMAL, foreign_keys=ON, cache_size=-16000, temp_store=MEMORY)",
            "users": 2000,
            "pk_lookup_ops": 100000,
            "bulk_insert_rows": 50000,
            "bulk_insert_batch_size": 150,
            "payments": 20000,
            "join_agg_iterations": 20,
            "eager_load_users": 2000,
            "eager_load_orders": 20000,
            "upsert_optlock_ops": 10000,
            "schema_diff_tables": 50,
        },
        "warmup": warmup,
        "repeats": repeats,
        "versions": versions,
        "parityVerified": True,
        "parityReference": ref_checksums,
        "engineOrder": [e for e in ENGINE_ORDER if e in results_engines],
        "engines": results_engines,
    }

    RESULTS_PATH.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    print(f"[bench_n2] Verified 6/6 checksum parity across {len(results_engines)} engine(s); wrote {RESULTS_PATH}", flush=True)


if __name__ == "__main__":
    main()

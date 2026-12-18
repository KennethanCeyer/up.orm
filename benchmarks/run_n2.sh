#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
UP_BIN="${UP_BIN:-up}"
PYTHON_BIN="${BENCH_PYTHON:-python3}"

# On ephemeral GCP n2-standard-8 VMs, ensure SQLite C headers & SQLAlchemy 2.0 are present
if [ -n "${BENCH_ENV_JSON:-}" ]; then
  echo "[run_n2] Ephemeral GCP n2-standard-8 detected — ensuring libsqlite3-dev and SQLAlchemy 2.0..."
  if command -v apt-get >/dev/null 2>&1; then
    sudo DEBIAN_FRONTEND=noninteractive apt-get update -qq
    sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libsqlite3-dev sqlite3 python3-venv python3-pip golang-go
  fi
  if [ ! -d "$HOME/bench-venv" ]; then
    python3 -m venv "$HOME/bench-venv"
    "$HOME/bench-venv/bin/pip" install -q --upgrade pip
  fi
  "$HOME/bench-venv/bin/pip" install -q "sqlalchemy>=2.0"
  export BENCH_VENV="$HOME/bench-venv"
  export BENCH_REQUIRE_ALL="1"
fi

echo "[run_n2] 1/5 Building up.orm native benchmark binary (-O3, LLVM 18)..."
UP_PATH=src "$UP_BIN" build -O3 --no-cache -o /tmp/bench_uporm_bin benchmarks/bench_uporm.up

if command -v cargo >/dev/null 2>&1; then
  echo "[run_n2] 2/5 Building Rust Diesel peer benchmark (--release)..."
  (cd benchmarks/peers/rust_diesel && cargo build --release --quiet)
else
  echo "[run_n2] 2/5 Skipping Rust Diesel (cargo not found)"
fi

if command -v go >/dev/null 2>&1; then
  echo "[run_n2] 3/5 Building Go GORM peer benchmark (CGO_ENABLED=1)..."
  (
    cd benchmarks/peers/go_gorm
    go mod tidy
    CGO_ENABLED=1 go build -o /tmp/bench_gorm_bin .
  )
else
  echo "[run_n2] 3/5 Skipping Go GORM (go not found)"
fi

if command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1; then
  echo "[run_n2] 4/5 Preparing TypeScript/Node Drizzle ORM peer benchmark..."
  (
    cd benchmarks/peers/ts_drizzle
    if [ ! -d node_modules/drizzle-orm ] || [ ! -d node_modules/better-sqlite3 ]; then
      npm install --no-audit --no-fund --silent better-sqlite3@latest drizzle-orm@latest
    fi
  )
else
  echo "[run_n2] 4/5 Skipping Drizzle ORM (node/npm not found)"
fi

if [ -n "${BENCH_VENV:-}" ] && [ -x "${BENCH_VENV}/bin/python" ]; then
  PYTHON_BIN="${BENCH_VENV}/bin/python"
fi

echo "[run_n2] 5/5 Executing fair 6-workload SQLite 3 WAL benchmark harness..."
BENCH_PYTHON="$PYTHON_BIN" "$PYTHON_BIN" benchmarks/bench_n2.py

if command -v node >/dev/null 2>&1 && [ -f "benchmarks/gen_charts.mjs" ]; then
  echo "[run_n2] Generating monochrome + UpLight SVG charts, benchmarks/README.md, and website data..."
  node benchmarks/gen_charts.mjs
fi

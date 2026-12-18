# up.orm Benchmarks

Reproducible SQLite 3 WAL ORM benchmark suite comparing native `up.orm` (`-O3`, LLVM 18, zero-GC, prepared statement cache + zero-copy `RowReader`) against equivalent-tier ORM libraries across Rust, Go, TypeScript/Node.js, and Python.

<p align="center">
  <img src="../docs/assets/bench_dark.svg#gh-dark-mode-only" alt="up.orm SQLite 3 WAL benchmark chart (dark)" />
  <img src="../docs/assets/bench_light.svg#gh-light-mode-only" alt="up.orm SQLite 3 WAL benchmark chart (light)" />
</p>

## Hardware and Provenance

- **Machine**: n2-standard-8 (Intel Ice Lake, 8 vCPU, 31.3 GB RAM)
- **CPU**: Intel(R) Xeon(R) CPU @ 2.60GHz
- **OS / Kernel**: Ubuntu 24.04.5 LTS (x86_64) (kernel 7.0.0-1021-gcp)
- **SQLite Pragmas**: `journal_mode=WAL`, `synchronous=NORMAL`, `foreign_keys=ON`, `cache_size=-16000`, `temp_store=MEMORY`, `busy_timeout=5000`
- **Versions**: `up 0.4.1`, `up.orm 0.1.0`, SQLite 3.45.1, rustc 1.100.1 (20ddd0171 2026-11-25), Diesel 2.4.1, go version go1.22.2 linux/amd64, GORM 1.25.12, Node v24.24.0, Drizzle 0.45.4, better-sqlite3 13.2.0, Python 3.12.3, SQLAlchemy 2.1.10
- **Methodology**: Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, auto-deleted upon completion.
- **Measured At**: 2026-12-18T12:21:26Z
- **CI Run**: [50293393810](https://github.com/KennethanCeyer/up/actions/runs/50293393810)

## Verified Median Results (5 Isolated Runs, Lower Is Better)

| Workload | up.orm (-O3) | Diesel (Rust) | GORM (Go) | Drizzle (Node) | SQLAlchemy 2.0 |
| --- | ---: | ---: | ---: | ---: | ---: |
| PK Point Lookup (100,000 ops) | 267 ms | 206 ms | 1,416 ms | 913 ms | 8,075 ms |
| Bulk Insert (50,000 rows, single tx) | 75.7 ms | 138 ms | 188 ms | 591 ms | 290 ms |
| 3-Way JOIN + GROUP BY + HAVING (20x) | 734 ms | 585 ms | 683 ms | 552 ms | 737 ms |
| 1:N Eager Loading (2k Users + 20k Orders) | 24.7 ms | 12.8 ms | 66.2 ms | 34.4 ms | 211 ms |
| Upsert + Optimistic Lock Churn (10,000 ops) | 65.1 ms | 70.3 ms | 170 ms | 637 ms | 2,689 ms |
| 50-Table Schema Diff & DDL Plan | 0.85 ms | 0.08 ms | 0.08 ms | 0.69 ms | 25.4 ms |
| Cold Process Startup (`SELECT 1`) | 1.89 ms | 1.77 ms | 4.02 ms | 475 ms | 306 ms |
| Peak Process RSS | 73.9 MiB | 18.9 MiB | 23.9 MiB | 405.1 MiB | 107.2 MiB |

## Output Parity Checksums (Identical Across All Engines)

- `pk_lookup`: `101554650`
- `bulk_insert`: `50000262240500`
- `join_agg`: `292957500`
- `eager_load`: `107174000`
- `upsert_optlock`: `700022000`
- `schema_diff`: `16017`

## Methodology Notes

- **Prepared Statements & Zero-Copy Hydration**: `up.orm` uses its native `SqliteDriver` prepared-statement cache (`sqlite3_reset`) and zero-copy `RowReader` (`findByIdEach`, `eachRow`, `preloadIntIn`) to hydrate full typed `BenchUser` / `BenchOrder` entities without intermediate `SqlValue` boxing, matching Rust Diesel's typed struct deserialization and Drizzle's `better-sqlite3` object decoding.
- **No Identity-Map Shortcuts**: Every engine executes real SQLite queries on every PK lookup (SQLAlchemy uses `populate_existing=True` to prevent returning cached Python objects from the Session identity map).
- **Schema Diff Scope**: `up.orm` runs its full declarative `SchemaGraph` AST diff engine (`diffSchemaGraphs` + destructive safety checks + `compileDiffDdl`); peer ORMs run equivalent programmatic 50-table v1->v2 schema diffing and SQLite DDL compilation.

## Reproduce on Isolated GCP `n2-standard-8`

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f ref=main -f suite=repo -f target_repo=up.orm -f target_ref=main \
  -f bench_profile=orm
```

Or run locally:

```bash
bash benchmarks/run_n2.sh
```

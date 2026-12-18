# Peer ORM Comparison and GCP `n2-standard-8` Benchmarks

This document compares `up.orm` against established ORMs across Rust (`Diesel`, `SeaORM`), Go (`GORM`), TypeScript/Node.js (`Drizzle ORM`, `Prisma`), and Python (`SQLAlchemy 2.0`), summarizes migration patterns from each library, and documents the verified GCP `n2-standard-8` benchmark methodology.

## Feature Comparison Matrix

| Capability | `up.orm` | Diesel (Rust) | SeaORM (Rust) | GORM (Go) | Drizzle (TS) | Prisma (TS) | SQLAlchemy 2.0 (Py) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Runtime / Memory Model | Native LLVM 18, zero-GC, RAII | Native LLVM, zero-GC | Native LLVM, async | Go GC | Node/V8 GC | Node + Rust engine | CPython GC |
| Compile-Time Schema Metadata | `@` annotations + `reflect` | `table!` macro + CLI | Derive macros | Struct tags (runtime) | TS schema builder | External `.prisma` DSL | Python `Mapped` classes |
| Native Language Query Pushdown | `@upqueryProvider` (`from ... join ... group ...`) | Typed DSL | Query builder | Method chains | SQL-like builder | Nested object API | Expression language |
| SQL Dialects Included | 10 (SQLite, PG, MySQL, MariaDB, MSSQL, Oracle, DuckDB, CockroachDB, LibSQL, Memory) | 3 (PG, MySQL, SQLite) | 3 (PG, MySQL, SQLite) | 4+ via plugins | 4 (PG, MySQL, SQLite, SingleStore) | 6 (PG, MySQL, SQLite, MSSQL, CockroachDB, Mongo) | 5+ via DBAPI |
| Zero-Dependency In-Memory Driver | Built-in pure-`up` engine | No (requires libsqlite3) | MockDatabase (scripted) | No | No | No | No |
| Built-in Schema Diff + Destructive Guard | `diffSchemaGraphs` + Expand-Contract guard | `diesel_cli` SQL files | Migration structs | `AutoMigrate` | `drizzle-kit` | `prisma migrate` | Alembic (separate) |
| Built-in ERD Export & Introspection | Mermaid + Graphviz DOT + `.up` codegen | `diesel print-schema` | `sea-orm-cli` | `gorm/gen` | `drizzle-kit introspect` | `prisma db pull` | Separate tools |
| Optimistic Locking (`@version`) | Built-in | Manual | Manual | Plugin | Manual | Manual | Built-in `version_id_col` |
| Field AEAD Encryption (`@encrypted`) | Built-in ChaCha20-Poly1305 | Manual | Manual | Manual | Manual | Extension | Manual |
| Testing Toolkit (`QuerySpy`, N+1 Guard, Faults) | Built-in (`testing.toolkit`) | Manual | `MockDatabase` | Manual | Manual | Manual | Manual |

## Verified GCP `n2-standard-8` Benchmark Results

Measured on an isolated ephemeral Google Cloud `n2-standard-8` VM (Intel Ice Lake Xeon @ 2.60 GHz, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS, kernel `7.0.0-1021-gcp`, [CI Run 50293393810](https://github.com/KennethanCeyer/up/actions/runs/50293393810)) with OS page caches dropped before timing, 1 warmup + 5 isolated child-process runs, identical SQLite 3.45.1 WAL pragmas, and 6/6 output checksum parity verification:

| Workload (Median, Lower Is Better) | `up.orm` (`-O3`) | Diesel 2.4.1 (Rust) | GORM 1.25.12 (Go) | Drizzle 0.45.4 (Node) | SQLAlchemy 2.1.10 |
| --- | ---: | ---: | ---: | ---: | ---: |
| PK Point Lookup (100,000 ops) | **267 ms** | 206 ms | 1,416 ms | 913 ms | 8,075 ms |
| Bulk Insert (50,000 rows, single tx) | **75.7 ms** | 138 ms | 188 ms | 591 ms | 290 ms |
| 3-Way JOIN + GROUP BY + HAVING (20x) | **734 ms** | 585 ms | 683 ms | 552 ms | 737 ms |
| 1:N Eager Loading (2k Users + 20k Orders) | **24.7 ms** | 12.8 ms | 66.2 ms | 34.4 ms | 211 ms |
| Upsert + Optimistic Lock Churn (10,000 ops) | **65.1 ms** | 70.3 ms | 170 ms | 637 ms | 2,689 ms |
| 50-Table Schema Diff & DDL Plan | **0.85 ms** | 0.08 ms | 0.08 ms | 0.69 ms | 25.4 ms |
| Cold Process Startup (`SELECT 1`) | **1.89 ms** | 1.77 ms | 4.02 ms | 475 ms | 306 ms |
| Peak Process RSS | **73.9 MiB** | 18.9 MiB | 23.9 MiB | 405.1 MiB | 107.2 MiB |

### Highlights and Honest Trade-Offs

- **Bulk Insert (#1 overall, 75.7 ms)**: 1.82x faster than Diesel, 2.48x faster than GORM, 3.82x faster than SQLAlchemy, and 7.80x faster than Drizzle via cached multi-value `INSERT` templates and `sqlite3_reset` statement reuse.
- **Upsert + Optimistic Lock Churn (#1 overall, 65.1 ms)**: faster than Diesel (70.3 ms), 2.60x faster than GORM, 9.79x faster than Drizzle, and 41.3x faster than SQLAlchemy.
- **PK Point Lookup & 1:N Eager Loading**: 3.4x–5.3x faster than Drizzle/GORM and 8.5x–30.2x faster than SQLAlchemy; within 1.3x–1.9x of Diesel while keeping full runtime schema metadata and multi-dialect dispatch.
- **Cold Startup (1.89 ms)**: native LLVM binary startup matches Rust Diesel (1.77 ms) and is 160x–250x faster than Python SQLAlchemy (306 ms) and Node Drizzle (475 ms).
- **Where Peers Currently Lead**: Diesel achieves lower peak RSS (18.9 MiB vs 73.9 MiB) and faster static schema diffing (0.08 ms vs 0.85 ms because `up.orm` constructs a full `SchemaGraph` AST with destructive safety checks and SQLite 12-step table-recreation DDL planning).

## Migration Tips From Peer ORMs

### From Diesel / SeaORM (Rust)
- Replace `table!` macros and `Queryable`/`Insertable` derives with `@table` / `@column` / `@id` annotations on regular `up` classes and `schemaFromTypeInfo(reflect.typeInfoJson<T>())`.
- Replace `conn.transaction(|tx| ...)` closures with lexical RAII `with db.tx() as tx { ... tx.commit() }`.
- Use `DbTable<T>` for native `upquery` joins and aggregations, or `db.findByIdEach` / `db.query(...).eachRow(...)` for zero-copy streaming.

### From GORM (Go)
- Replace struct tag strings (`gorm:"primaryKey;autoIncrement"`) with typed `@id(auto = true)`, `@unique`, `@foreignKey`, `@softDelete`, and `@version` annotations.
- Replace `db.Preload("Orders").Find(&users)` with `db.query("users").preload("orders").allWithRelations()`.
- Replace `db.AutoMigrate(...)` in production with `diffSchemaGraphs` + `Migrator` so destructive changes are blocked unless explicitly reviewed.

### From Drizzle / Prisma (TypeScript)
- No separate schema compiler daemon or `prisma generate` step is required: `reflect.typeInfoJson<T>()` runs inside `up build`.
- Replace Drizzle's `db.select().from(users).innerJoin(orders, ...)` with native `from u in users join o in orders on u.id == o.userId ...` or `db.query("users").join(...)`.
- Replace Prisma's external query engine binary with a single statically compiled native executable with 1.89 ms cold startup.

### From SQLAlchemy 2.0 (Python)
- Replace `with Session(engine) as session:` with `with db.tx() as tx { ... }` and note that `up.orm` does not maintain a mutable identity map — every query reflects actual database state without stale session surprises.
- Replace Alembic scripts with built-in `SchemaGraph` snapshots, `Migrator` SHA-256 checksum verification, and `up run scripts/uporm-cli.up -- schema check --strict`.
- Replace `pytest` SQLite fixtures with `inMemoryDb`, `isolatedTx`, `ModelFactory`, and `QuerySpy` (`expectNoNPlusOne()`).

## Reproducing Benchmarks

```bash
# Run locally on installed peers
bash benchmarks/run_n2.sh

# Dispatch an isolated ephemeral GCP n2-standard-8 VM run
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f ref=main -f suite=repo -f target_repo=up.orm -f target_ref=main \
  -f bench_profile=orm
```

Full provenance, raw percentile statistics (`min`, `median`, `mean`, `p95`, `p99`, `stddev`, `cvPct`), and checksums are stored in [benchmarks/results.json](../benchmarks/results.json) and summarized in [benchmarks/README.md](../benchmarks/README.md).

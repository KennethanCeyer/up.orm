<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="up.orm logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="up.orm logo" />
</p>

<p align="center">
  Zero-GC, type-safe database ORM, schema migrations, native <code>upquery</code> SQL pushdown, testing toolkit, and multi-DB driver suite for <a href="https://uplang.dev">up</a>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.orm/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.orm/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.orm/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.orm?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.orm?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://orm.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![up.orm demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![up.orm demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`up.orm` compiles declarative `@table` models, native `upquery` SQL pushdown expressions, parameterized multi-dialect SQL, schema migrations, RAII transactions, and wire-protocol drivers directly to machine code through LLVM 18 with zero garbage collection. Define models once with compile-time `reflect`, run 3-way JOIN + GROUP BY + HAVING queries with zero-N+1 preloading, manage schema diffs with destructive guards and ERD export, and target 10 SQL dialects across 7 drivers including a zero-dependency in-memory engine.

## Install

Requires the [up v0.4.2](https://github.com/KennethanCeyer/up/releases/tag/v0.4.2) toolchain. Install `up.orm` using [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.orm
```

Or declare it in `upkg.toml` and run `up pkg install`:

```toml
[toolchain]
up = "0.4.2"

[dependencies]
"up.orm" = "0.1.0"
```

## Quick Start

Define models with `@table`, `@id`, `@column`, `@foreignKey`, `@version`, `@softDelete`, and `@relation`, write inside a scope-bound RAII transaction, and run a native `upquery` SQL pushdown aggregation:

```up
import reflect
import {
    DbTable,
    IsolationLevel,
    SqlValue,
    dbMemory,
    dbSqlite,
    schemaFromTypeInfo,
    sqlBool,
    sqlFloat,
    sqlInt,
    sqlStr,
    sqliteIsAvailable
} from up.orm

@table("users")
class User {
    @id(auto = true)
    id: int

    @column("user_name", type = "varchar(120)", nullable = false)
    userName: str

    @unique
    email: str

    active: bool

    @version
    version: int

    @softDelete
    deletedAt: str?

    @relation(kind = "hasMany", target = "Order", table = "orders", foreignKey = "userId")
    orders: str?

    func init() {
        this.id = 0
        this.userName = ""
        this.email = ""
        this.active = true
        this.version = 1
    }
}

@table("orders")
class Order {
    @id(auto = true)
    id: int

    @foreignKey(ref = "users.id", onDelete = "CASCADE")
    userId: int

    total: float

    func init() {
        this.id = 0
        this.userId = 0
        this.total = 0.0
    }
}

func main() {
    db = if sqliteIsAvailable() { dbSqlite(":memory:") } else { dbMemory() }
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Order>()))
    db.syncSchema()

    with db.tx(IsolationLevel.ReadCommitted) as tx {
        u = Map<str, SqlValue>()
        u["userName"] = sqlStr("Alice")
        u["email"] = sqlStr("alice@uplang.dev")
        u["active"] = sqlBool(true)
        res = tx.insert("users", u, ["id"])

        o = Map<str, SqlValue>()
        o["userId"] = sqlInt(res.lastInsertId)
        o["total"] = sqlFloat(1250.0)
        _ = tx.insert("orders", o)
        tx.commit()
    }

    users = DbTable<User>(db, "users")
    orders = DbTable<Order>(db, "orders")
    minSpend = 1000.0

    q = from u in users
        join o in orders on u.id == o.userId
        where u.active == true
        group o by u.userName into g
        having g.sum(x => x.total) > minSpend
        orderby g.sum(x => x.total) desc
        take 10
        select (g.key, g.sum(x => x.total), g.count())

    top = q.all().one()
    print("Top customer:", top.at(0).asStr(), "Spend:", top.at(1).asFloat())

    hydrated = db.query("users").preload("orders").allWithRelations()
    print("Preloaded orders:", len(hydrated[0].relation("orders")))
    db.close()
}
```

Run it with:

```bash
up run -O3 examples/quickstart.up
```

## Capabilities

- **Declarative Models and Compile-Time Reflection**: Annotate native `up` classes with `@table`, `@column`, `@id`, `@unique`, `@index`, `@foreignKey`, `@relation`, `@default`, `@check`, `@createdAt`, `@updatedAt`, `@softDelete`, `@version` optimistic locking, `@encrypted` ChaCha20-Poly1305 AEAD, and `@json` — zero runtime schema parsing overhead.
- **Native `@upqueryProvider` SQL Pushdown and Full SQL Engine**: Compiles `up v0.4.2` `from ... join ... left join ... where ... group ... by ... into g having ... orderby ... distinct skip ... take ... select ...` expressions with 100% in-memory semantic parity, plus `RIGHT`/`FULL OUTER`/`CROSS`/`LATERAL` joins, CTEs (`WITH`, `WITH RECURSIVE`), subqueries (`IN`, `EXISTS`, scalar), window functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, `LEAD`, `SUM`/`AVG OVER`), offset and keyset pagination, batched `insertBatch`/`insertMany`, portable `upsert`, and zero-N+1 `preload`/`preloadIntIn`.
- **Schema Migrations, Drift Checks, Introspection, and ERD Export**: Diffs normalized `SchemaGraph` snapshots (JSON/TOML) with automatic destructive change guards and Expand-Contract guidance, compiles dialect-specific `UP`/`DOWN` DDL (including SQLite 12-step table recreation and PostgreSQL `CONCURRENTLY`), verifies SHA-256 migration checksums under distributed locks, introspects live databases into `.up` model code, and exports Mermaid and Graphviz DOT ERDs.
- **Deterministic RAII Transactions, Concurrency, and Testing Toolkit**: Scope-bound `with db.tx() as tx { ... }` and nested `tx.savepointScope("sp1")`, isolation levels, optimistic and pessimistic locking (`FOR UPDATE`, `FOR SHARE`, `SKIP LOCKED`, `NOWAIT`), `upflow`-safe `ConnectionPool`, `PreparedStmtLru`, `ReplicaRouter`, lifecycle hooks, structured JSON `QueryLogger`, and `testing.toolkit` (`inMemoryDb`, `isolatedTx`, deterministic `ModelFactory`, `Seeder`, `QuerySpy` with `expectNoNPlusOne()`, fault injection, and `assertMigrationRoundtrip`).
- **10 SQL Dialects and 7 Drivers**: Native SQLite 3 (`@c.extern` with prepared-statement LRU and zero-copy `RowReader`), pure-`up` TCP PostgreSQL Wire Protocol v3 (SCRAM-SHA-256, Extended Query, `COPY`, `LISTEN`/`NOTIFY`), pure-`up` TCP MySQL 8 / MariaDB Handshake v10 (`caching_sha256` / `mysql_native_password`), MSSQL (TDS 7.4 + ODBC `@c.extern`), Oracle (EZConnect + ODPI-C `@c.extern`), DuckDB (`@c.extern`), CockroachDB (`SQLSTATE 40001` retry), LibSQL (Turso), and Pure-`up` In-Memory.

## Peer Comparison and GCP `n2-standard-8` Benchmarks

<p align="center">
  <img src="./docs/assets/bench_dark.svg#gh-dark-mode-only" alt="up.orm GCP n2-standard-8 benchmark chart (dark)" />
  <img src="./docs/assets/bench_light.svg#gh-light-mode-only" alt="up.orm GCP n2-standard-8 benchmark chart (light)" />
</p>

Measured on an isolated Google Cloud `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS, kernel `7.0.0-1021-gcp`, [CI Run 50293393810](https://github.com/KennethanCeyer/up/actions/runs/50293393810)) on identical SQLite 3.45.1 WAL workloads using median of 5 isolated child-process runs with strict 6/6 output checksum parity across all 5 ORMs:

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

Reproduce locally with `bash benchmarks/run_n2.sh` or on an ephemeral GCP VM via [benchmarks/README.md](./benchmarks/README.md). See [docs/COMPARISON.md](./docs/COMPARISON.md) for the full feature matrix and migration guides, and [orm.uplang.dev/benchmarks](https://orm.uplang.dev/benchmarks) for the live benchmark dashboard.

## Documentation

| Resource | Link |
| --- | --- |
| Live Website | [orm.uplang.dev](https://orm.uplang.dev) |
| User Guide | [docs/GUIDE.md](./docs/GUIDE.md) |
| Peer Comparison and Benchmarks | [docs/COMPARISON.md](./docs/COMPARISON.md) |
| API Reference (100% Docstring Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |
| Runnable Examples | [examples/](./examples/) |

## License

Apache-2.0. See [LICENSE](./LICENSE).

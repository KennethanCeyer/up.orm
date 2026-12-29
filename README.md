<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="76" alt="up.orm logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="76" alt="up.orm logo" />
</p>

<h1 align="center">up.orm</h1>

<p align="center">
  Zero-GC, type-safe database ORM for <a href="https://uplang.dev">up</a>: compile-time <code>@</code> reflection, native <code>upquery</code> SQL pushdown, declarative migrations, testing toolkit, and 10-dialect multi-DB drivers.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.orm/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.orm/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.orm/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.orm?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.orm?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://orm.uplang.dev"><img src="https://img.shields.io/badge/docs-orm.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

<p align="center">
  <img src="./docs/assets/demo_dark.svg#gh-dark-mode-only" width="680" alt="up.orm demo" />
  <img src="./docs/assets/demo_light.svg#gh-light-mode-only" width="680" alt="up.orm demo" />
</p>

`up.orm` compiles straight to native code via LLVM 18 with deterministic scope-owned memory (zero GC, zero leaked bytes), includes pure-`up` TCP Wire Protocol drivers for PostgreSQL and MySQL 8/MariaDB alongside native SQLite 3 (`@c.extern`), and ships a zero-dependency in-memory engine for instant cross-OS tests. Full docs, interactive dialect playground, runnable examples, and the 1,252-symbol API reference live at [orm.uplang.dev](https://orm.uplang.dev).

## Installation

```bash
up pkg add up.orm
```

Or declare in `upkg.toml` (`up >= 0.5.14`) and run `up pkg install`:

```toml
[dependencies]
"up.orm" = "0.1.0"
```

## Quick Start

```up
import reflect
import {
    DbTable,
    IsolationLevel,
    SqlValue,
    dbSqlite,
    schemaFromTypeInfo,
    sqlBool,
    sqlFloat,
    sqlInt,
    sqlStr
} from up.orm

@table("users")
class User {
    @id(auto = true)
    id: int

    @column("user_name", type = "varchar(120)", nullable = false)
    userName: str

    active: bool

    @softDelete
    deletedAt: str?

    @relation(kind = "hasMany", target = "Order", table = "orders", foreignKey = "userId")
    orders: str?

    func init() {
        this.id = 0
        this.userName = ""
        this.active = true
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
    db = dbSqlite(":memory:")
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Order>()))
    db.syncSchema()

    # RAII transaction: auto-rolls back on error or uncommitted scope exit
    with db.tx(IsolationLevel.ReadCommitted) as tx {
        u = Map<str, SqlValue>()
        u["userName"] = sqlStr("Alice")
        u["active"] = sqlBool(true)
        uid = tx.insert("users", u, ["id"]).lastInsertId

        for amt in [750.0, 500.0] {
            o = Map<str, SqlValue>()
            o["userId"] = sqlInt(uid)
            o["total"] = sqlFloat(amt)
            _ = tx.insert("orders", o)
        }
        tx.commit()
    }

    # Native @upqueryProvider SQL pushdown (100% parameterized)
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
    print("Top customer:", top.at(0).asStr(), "| Spend:", top.at(1).asFloat(), "| Orders:", top.at(2).asInt())

    # N+1-free eager relation preloading
    hydrated = db.query("users").preload("orders").allWithRelations()
    print("Preloaded orders:", len(hydrated[0].relation("orders")))
    db.close()
}
```

```bash
up run -O3 examples/quickstart.up
```

```text
Driver: sqlite3 | Top customer: Alice | Spend: 1250 | Orders: 2
Compiled SQL: SELECT "u"."user_name", SUM("o"."total"), COUNT(*) FROM "users" AS "u" INNER JOIN "orders" AS "o" ON "u"."id" = "o"."user_id" WHERE "u"."active" = ? AND "u"."deleted_at" IS NULL GROUP BY "u"."user_name" HAVING SUM("o"."total") > ? ORDER BY SUM("o"."total") DESC LIMIT 10
Preloaded orders for Alice = 2
```

## Capabilities

- **Declarative Models & Integrity**: Compile-time `@table`, `@column`, `@id`, `@unique`, `@index`, `@foreignKey`, `@relation`, `@version`, `@softDelete`, `@encrypted` (ChaCha20-Poly1305 AEAD), composite primary/foreign keys, schema namespaces, expression/partial indexes, 3-level nested preloads, and granular constraint errors (`UniqueViolationError`, `ForeignKeyViolationError`, `NotNullViolationError`, `CheckViolationError`).
- **Native `upquery` & Full SQL Engine**: First-class `@upqueryProvider` SQL pushdown (`join`, `left join`, `cross join`, `group ... by ... into g`, `having`, multi-`orderby`, `distinct`, `skip`/`take`), plus `UNION`/`UNION ALL`/`INTERSECT`/`EXCEPT`, `WITH RECURSIVE` CTEs, `ROWS BETWEEN` window frames, aggregate `FILTER (WHERE ...)`, dialect-aware JSON path extraction, `EXPLAIN`/`EXPLAIN ANALYZE`, query timeouts, slow-query hooks, and masked parameter logging.
- **10 Dialects & 7 Multi-DB Drivers**: Pure-`up` PostgreSQL Wire Protocol v3 (NUL-safe SCRAM-SHA-256, Extended Query, COPY, LISTEN/NOTIFY) and MySQL 8/MariaDB (`caching_sha2_password` fast-auth, `mysql_native_password`), native SQLite 3 (`@c.extern` with prepared-statement LRU cache, zero-copy `RowReader`, and `StmtBinder`), MSSQL (TDS/ODBC), Oracle (EZConnect/ODPI-C), DuckDB, CockroachDB (`40001` auto-retry), LibSQL/Turso, and Pure-`up` In-Memory.
- **Schema Migrations & Testing Toolkit**: O(T) AST `SchemaGraph` diffing, destructive Expand-Contract safety guards, SQLite 12-step table recreation, SHA-256 tamper verification, distributed locks, `--dry-run`, live DB introspection, `.up` model codegen, Mermaid/DOT ERD export, `inMemoryDb`, `isolatedTx` rollbacks, seeded `ModelFactory`, `QuerySpy` N+1 detector, and deterministic fault injection.

## Examples

All 7 self-contained programs under [examples/](./examples/) compile and run cleanly with `up run -O3` (also browsable at [orm.uplang.dev/examples](https://orm.uplang.dev/examples)):

| Example | What it demonstrates | Command |
| --- | --- | --- |
| [quickstart.up](./examples/quickstart.up) | Compile-time `@` models, RAII `with db.tx()`, `@upqueryProvider` SQL pushdown, eager preload | `up run -O3 examples/quickstart.up` |
| [ecommerce_upquery.up](./examples/ecommerce_upquery.up) | 3-way JOIN + GROUP BY + HAVING + multi-ORDER BY SQL vs in-memory `upquery` 100% parity | `up run -O3 examples/ecommerce_upquery.up` |
| [multi_tenant_saas.up](./examples/multi_tenant_saas.up) | ChaCha20-Poly1305 `@encrypted`, `@version` optimistic locking, `@softDelete`/restore, keyset pagination | `up run -O3 examples/multi_tenant_saas.up` |
| [migrations_workflow.up](./examples/migrations_workflow.up) | Schema diff, destructive Expand-Contract guard, SQLite rebuild, introspection, codegen, Mermaid/DOT ERD | `up run -O3 examples/migrations_workflow.up` |
| [testing_cookbook.up](./examples/testing_cookbook.up) | `inMemoryDb`, `isolatedTx`, `ModelFactory`, `Seeder`, `QuerySpy` (0 N+1), fault injection, roundtrip | `up run -O3 examples/testing_cookbook.up` |
| [multi_db_dialects.up](./examples/multi_db_dialects.up) | 10-dialect SELECT, `STRING_AGG`/`LISTAGG`, `ILIKE`, `FOR UPDATE SKIP LOCKED`, and `UPSERT`/`MERGE` | `up run -O3 examples/multi_db_dialects.up` |
| [updata_uplift_bridge.up](./examples/updata_uplift_bridge.up) | Zero-boilerplate CSV export for `up.data` and JSON API envelopes for `uplift` | `up run -O3 examples/updata_uplift_bridge.up` |

## Benchmarks

Benchmarked on an isolated GCP `n2-standard-8` VM (Intel Ice Lake @ 2.60 GHz, Ubuntu 24.04, `up 0.4.2`, identical SQLite 3 WAL pragmas, page caches dropped, 1 warmup + 5 isolated child-process runs, strict 6/6 output checksum parity; [CI run](https://github.com/KennethanCeyer/up/actions/runs/50358718257)). Peers: Rust **Diesel 2.4.1** (`--release`), Go **GORM 1.25.12** (`CGO_ENABLED=1`), Node.js **Drizzle 0.45.4** (`better-sqlite3 13.2.0`), and Python **SQLAlchemy 2.1.10**.

`up.orm` achieves the **fastest total wall-clock suite runtime (1,085.6 ms)**, **lowest peak memory (17.0 MiB RSS)**, **#1 Bulk Insert (2.18x faster than Diesel)**, and **#1 Upsert + Optimistic Lock churn (1.39x faster than Diesel)** while matching Rust Diesel within 2.5% on 100k PK lookups (note: `up.orm` and SQLAlchemy link Ubuntu's `-O2` system `libsqlite3.so.0` 3.45.1 while Diesel and Drizzle compile `-O3` bundled SQLite 3.47/3.50).

![up.orm GCP n2-standard-8 benchmarks](./docs/assets/bench_dark.svg#gh-dark-mode-only)
![up.orm GCP n2-standard-8 benchmarks](./docs/assets/bench_light.svg#gh-light-mode-only)

<details>
<summary>Full GCP n2-standard-8 results table (median of 5 isolated runs, lower is better)</summary>

| Workload | `up.orm` (`-O3`) | Diesel (Rust) | GORM (Go) | Drizzle (Node) | SQLAlchemy 2.0 |
| --- | ---: | ---: | ---: | ---: | ---: |
| PK Point Lookup (100,000 ops) | 213.4 ms | **208.0 ms** | 1,375 ms | 912 ms | 8,093 ms |
| Bulk Insert (50,000 rows, single tx) | **62.9 ms** | 137.0 ms | 179.8 ms | 575.3 ms | 287.1 ms |
| 3-Way JOIN + GROUP BY + HAVING (20x) | 678.5 ms | 576.1 ms | 630.7 ms | **545.9 ms** | 698.8 ms |
| 1:N Eager Loading (2k Users + 20k Orders) | 21.7 ms | **12.2 ms** | 65.7 ms | 32.8 ms | 194.3 ms |
| Upsert + Optimistic Lock Churn (10,000 ops) | **50.5 ms** | 70.4 ms | 162.3 ms | 613.7 ms | 2,668 ms |
| 50-Table Schema Diff & DDL Plan | 0.70 ms | **0.07 ms** | 0.08 ms | 0.67 ms | 24.6 ms |
| Cold Process Startup (`SELECT 1`) | 1.73 ms | **1.60 ms** | 3.70 ms | 460 ms | 290 ms |
| End-to-End Total Wall Time | **1,086 ms** | 1,124 ms | 2,674 ms | 3,716 ms | 12,632 ms |
| Peak Process RSS | **17.0 MiB** | 18.9 MiB | 23.5 MiB | 401.6 MiB | 107.2 MiB |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Complete end-to-end ORM architecture, schema design, querying, and production checklist |
| [Cookbook Guides](./docs/guides/quickstart.md) | 7 step-by-step guides: [Quick Start](./docs/guides/quickstart.md), [E-Commerce upquery](./docs/guides/ecommerce-upquery.md), [Multi-Tenant SaaS](./docs/guides/multi-tenant-saas.md), [Migrations & ERD](./docs/guides/migrations-workflow.md), [Testing Cookbook](./docs/guides/testing-cookbook.md), [Multi-DB Dialects](./docs/guides/multi-db-dialects.md), [up.data & uplift Bridge](./docs/guides/updata-uplift-bridge.md) |
| [Peer Comparison](./docs/COMPARISON.md) | Feature matrix and migration notes vs Diesel, SeaORM, GORM, Drizzle, Prisma, and SQLAlchemy 2.0 |
| [Benchmarks](./benchmarks/README.md) | GCP `n2-standard-8` hardware provenance, methodology, checksums, and reproduction commands |
| [API Reference (1,252 Symbols)](./docs/REFERENCE.md) | 100% docstring-covered signatures across all 26 modules |
| [Website](https://orm.uplang.dev) | Interactive dialect playground, live `TermrecPlayer` demo, interactive benchmarks, and split API reference |

## License

Apache-2.0. See [LICENSE](./LICENSE).

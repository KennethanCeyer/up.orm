<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="up.orm logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="up.orm logo" />
</p>

<p align="center">
  Zero-GC, type-safe database ORM, schema migrations, <code>upquery</code> SQL pushdown provider, testing toolkit, and multi-database driver suite for <a href="https://uplang.dev">up</a>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.orm/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.orm/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.orm/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.orm?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.orm?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://orm.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![up.orm demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![up.orm demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`up.orm` compiles declarative models, parameterized SQL query trees, schema migrations, RAII transactions, and native wire-protocol drivers directly to machine code through LLVM 18 without a garbage collector. Define schemas once with `@` annotations and compile-time `reflect`, run `upquery` pipelines with zero-N+1 relation preloading, diff and migrate schemas with drift checks and ERD export, and target 10 SQL dialects across 7 drivers including a deterministic pure-`up` in-memory engine for local tests.

## Install

Requires the [up v0.4.1](https://github.com/KennethanCeyer/up/releases/tag/v0.4.1) toolchain. Add `up.orm` with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.orm
```

Or declare it in `upkg.toml` and run `up pkg install`:

```toml
[toolchain]
up = "0.4.1"

[dependencies]
"up.orm" = "0.1.0"
```

## Quick Start

Define models with `@table`, `@id`, `@column`, `@foreignKey`, `@version`, `@softDelete`, and `@relation`, execute writes inside an RAII transaction scope, and run a pushdown `upquery` aggregation:

```up
import reflect
import {
    IsolationLevel, SqlValue, col, dbMemory, dbSqlite,
    fnCount, fnSum, schemaFromTypeInfo, sqlBool, sqlFloat,
    sqlInt, sqlStr, sqliteIsAvailable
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
}

func main() {
    db = if sqliteIsAvailable() { dbSqlite(":memory:") } else { dbMemory() }
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Order>()))
    db.syncSchema()

    with db.tx(IsolationLevel.ReadCommitted) as tx {
        res = tx.insert("users", userRow, ["id"])
        _ = tx.insert("orders", orderRow(res.lastInsertId, 1250.0))
        tx.commit()
    }

    qt = db.table("users", "u")
        .queryJoin("orders", "o", "u.id", "o.user_id")
        .queryWhere(col("u.active").eqBool(true))
        .queryGroupBy(["u.id", "u.user_name"])
        .queryHaving(fnSum(col("o.total")).gtFloat(1000.0))
        .queryOrderBy(fnSum(col("o.total")), true)
        .querySelect([
            col("u.user_name").asAlias("name"),
            fnSum(col("o.total")).asAlias("total_spend"),
            fnCount(col("o.id")).asAlias("order_count")
        ])

    top = db.execQueryable(qt).one()
    print("Top customer:", top.getStr("name"), "Spend:", top.getFloat("total_spend"))

    hydrated = db.query("users").preload("orders").allWithRelations()
    print("Preloaded orders:", len(hydrated[0].relation("orders")))
    db.close()
}
```

Run the quickstart, schema CLI, and verification gates locally:

```bash
up lint src/ tests/ examples/ scripts/
up doc --coverage --check --min-coverage 100 src/
up test --coverage --min-coverage 95 --no-cache tests/
up run examples/quickstart.up
up run scripts/uporm-cli.up -- schema check --strict
```

## Core Capabilities

`up.orm` covers schema definition, migrations, query compilation, transaction safety, and testing utilities in a single dependency-free package.

- **Declarative Models and Compile-Time Reflection**: Supports `@table`, `@column`, `@id`, `@unique`, `@index`, `@foreignKey`, `@relation`, `@default`, `@check`, `@createdAt`, `@updatedAt`, `@softDelete`, `@version` optimistic locking, `@encrypted` ChaCha20-Poly1305 AEAD fields, and `@json`.
- **Full SQL Query IR and `upquery` Pushdown**: Compiles `INNER`, `LEFT`, `RIGHT`, `FULL OUTER`, `CROSS`, and `LATERAL` joins, `GROUP BY`, `HAVING`, `DISTINCT` / `DISTINCT ON`, aggregates (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `STRING_AGG`/`GROUP_CONCAT`/`LISTAGG`), recursive CTEs (`WITH`, `WITH RECURSIVE`), subqueries (`IN`, `EXISTS`, scalar), window functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, `LEAD`, `SUM`/`AVG OVER`), offset and keyset pagination, batched `insertMany`, portable `upsert`, and eager relation preloading.
- **Schema Migrations, Introspection, and ERD Export**: Diffs `SchemaGraph` snapshots, generates dialect-specific `up` and `down` DDL plans with `Migrator`, detects schema drift via `schema check --strict`, introspects live databases into `.up` model code, and exports Mermaid or Graphviz DOT ERDs.
- **Deterministic RAII Transactions, Concurrency, and Testing Toolkit**: Manages `with db.tx() as tx { ... }` and nested `tx.savepointScope("sp1")` scopes with automatic rollback, isolation levels, optimistic and pessimistic locking (`FOR UPDATE`, `FOR SHARE`, `SKIP LOCKED`, `NOWAIT`), `upflow`-safe `ConnectionPool`, `PreparedStmtLru`, `ReplicaRouter`, lifecycle hooks, structured JSON `QueryLogger`, and a testing toolkit with fixture factories and query-count assertions.

## 10 SQL Dialects and 7 Drivers

Switch backends by changing a single constructor while keeping query pipelines, migrations, and schema definitions unchanged:

| Database | Dialect | Parameters | Upsert and Returning | Driver |
| --- | --- | --- | --- | --- |
| SQLite 3 | `DialectKind.Sqlite` | `?` | `ON CONFLICT`, `RETURNING` | Lazy `@c.extern` `libsqlite3` (WAL, `busy_timeout`, `foreign_keys`, JSON1) |
| PostgreSQL | `DialectKind.Postgres` | `$1..$n` | `ON CONFLICT`, `RETURNING` | Pure-`up` Wire Protocol v3 (SCRAM-SHA-256, Extended Query, `COPY`, `LISTEN`/`NOTIFY`) |
| MySQL 8 | `DialectKind.Mysql` | `?` | `ON DUPLICATE KEY UPDATE` | Pure-`up` Handshake v10 (`caching_sha2_password`, `mysql_native_password`, `COM_QUERY`) |
| MariaDB | `DialectKind.MariaDb` | `?` | `ON DUPLICATE KEY UPDATE`, `RETURNING` | Pure-`up` MySQL/MariaDB wire driver |
| SQL Server | `DialectKind.Mssql` | `@p1..@pn` | `MERGE INTO`, `OUTPUT INSERTED` | TDS 7.4 framing and ODBC `@c.extern` |
| Oracle | `DialectKind.Oracle` | `:1..:n` | `MERGE INTO ... FROM DUAL`, `RETURNING` | ODPI-C / OCI `@c.extern` |
| DuckDB | `DialectKind.DuckDb` | `$1..$n` | `ON CONFLICT`, `RETURNING` | Analytical DuckDB `@c.extern` |
| CockroachDB | `DialectKind.CockroachDb` | `$1..$n` | `ON CONFLICT`, `RETURNING` | PostgreSQL Wire Protocol v3 driver |
| LibSQL (Turso) | `DialectKind.LibSql` | `?` | `ON CONFLICT`, `RETURNING` | SQLite-compatible driver |
| In-Memory | `DialectKind.Memory` | `?` | Full IR execution | Pure-`up` deterministic driver (zero C or network dependencies) |

## Documentation

| Resource | Link |
| --- | --- |
| Live Website and Dialect Explorer | [orm.uplang.dev](https://orm.uplang.dev) |
| User Guide | [docs/GUIDE.md](./docs/GUIDE.md) |
| API Reference (1,038 Symbols, 100% Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |
| Quickstart Example | [examples/quickstart.up](./examples/quickstart.up) |
| Schema CLI and Migrations | [scripts/uporm-cli.up](./scripts/uporm-cli.up) |

## License

Apache-2.0. See [LICENSE](./LICENSE).

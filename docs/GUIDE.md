# up.orm User Guide

This guide covers modeling tables with compile-time reflection, building parameterized queries and `upquery` SQL pushdowns, managing RAII transactions, tuning connection pools and hooks, and switching across all 10 SQL dialects and 7 database drivers.

## 1. Installation and Setup

Install `up.orm` with [upkg](https://upkg.uplang.dev) on `up` 0.4.1 or newer:

```bash
up pkg add up.orm
```

Or declare the dependency in `upkg.toml`:

```toml
[toolchain]
up = "0.4.1"

[dependencies]
"up.orm" = "0.1.0"
```

Then import the core constructors and helpers from `up.orm`:

```up
import reflect
import {
    IsolationLevel,
    SqlValue,
    col,
    dbMemory,
    dbSqlite,
    fnCount,
    fnSum,
    schemaFromTypeInfo,
    sqlBool,
    sqlFloat,
    sqlInt,
    sqlStr,
    sqliteIsAvailable
} from up.orm
```

## 2. Declarative Models and Compile-Time Reflection

Define schema models as regular `up` classes annotated with `@` attributes. At compile time, `reflect.typeInfoJson<T>()` emits a zero-overhead JSON descriptor that `schemaFromTypeInfo` converts into a `TableMeta` definition.

Supported annotations:

| Annotation | Target | Purpose |
| --- | --- | --- |
| `@table("name")` | Class | Maps the class to a database table name |
| `@column("col", type = "...", nullable = false)` | Field | Overrides SQL column name, raw type, and nullability |
| `@id(auto = true)` | Field | Marks primary key with optional auto-increment |
| `@unique` | Field | Adds a unique constraint on the column |
| `@index` | Field | Generates a secondary index on schema sync |
| `@foreignKey(ref = "users.id", onDelete = "CASCADE")` | Field | Declares referential integrity constraints |
| `@relation(kind = "hasMany", target = "Order", table = "orders", foreignKey = "userId")` | Field | Configures eager preloading relations |
| `@default(...)` | Field | Emits a column `DEFAULT` clause in DDL |
| `@check("expr")` | Field | Emits a column `CHECK` constraint |
| `@createdAt` / `@updatedAt` | Field | Automatically populates ISO-8601 timestamps on insert and update |
| `@softDelete` | Field | Marks deleted rows via timestamp instead of physical `DELETE` |
| `@version` | Field | Enables optimistic concurrency control with automatic version checks |
| `@encrypted` | Field | Protects column values with ChaCha20-Poly1305 AEAD encryption |
| `@json` | Field | Maps structured JSON/JSONB columns per dialect |

Register models on a `Database` instance and synchronize DDL:

```up
db = if sqliteIsAvailable() { dbSqlite("app.db") } else { dbMemory() }
db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Order>()))
db.syncSchema()
```

## 3. Query Builder and `upquery` SQL Pushdown

`up.orm` compiles fluent query pipelines and `upquery` expressions into a dialect-neutral `QuerySpec` IR before emitting parameterized SQL. User input is always bound through dialect placeholders (`?`, `$1`, `@p1`, or `:1`) and identifiers are strictly sanitized against empty strings and NUL bytes.

```up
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

rows = db.execQueryable(qt)
```

Supported SQL constructs include:

- **Joins**: `INNER`, `LEFT`, `RIGHT`, `FULL OUTER`, `CROSS`, and `LATERAL` joins.
- **Aggregates**: `COUNT`, `COUNT DISTINCT`, `SUM`, `AVG`, `MIN`, `MAX`, and portable string aggregation (`STRING_AGG`, `GROUP_CONCAT`, `LISTAGG`).
- **CTEs and Subqueries**: `WITH`, `WITH RECURSIVE`, `IN`, `EXISTS`, and scalar subqueries.
- **Window Functions**: `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, `LEAD`, and `SUM`/`AVG OVER`.
- **Pagination and Writes**: offset and keyset pagination, batched `insertMany`, and portable `upsert`.

### Eager Relation Preloading

Prevent N+1 queries by declaring `.preload("relationName")` on a query. `up.orm` fetches parent rows and hydrates child collections in a single batched `IN (...)` query.

```up
hydrated = db.query("users").preload("orders").allWithRelations()
```

## 4. Deterministic RAII Transactions and Locking

Use `with db.tx(...) as tx` to tie transaction lifetime to lexical scope. If a block exits early or throws an error before `tx.commit()`, the transaction rolls back automatically.

```up
with db.tx(IsolationLevel.ReadCommitted) as tx {
    res = tx.insert("users", userRow, ["id"])
    with tx.savepointScope("order_insert") as sp {
        _ = tx.insert("orders", orderRow)
        sp.release()
    }
    tx.commit()
}
```

Row-level locking translates cleanly to each backend:

- PostgreSQL, MySQL 8, MariaDB, Oracle, CockroachDB: `FOR UPDATE`, `FOR SHARE`, `SKIP LOCKED`, `NOWAIT`.
- Microsoft SQL Server: `WITH (UPDLOCK, ROWLOCK, READPAST)` / `NOWAIT`.
- Optimistic locking: `@version` appends `WHERE version = ?` and increments the version atomically.

## 5. Connection Pool, Replica Routing, and Hooks

For concurrent `upflow` workloads, configure `ConnectionPool`, `PreparedStmtLru`, `ReplicaRouter`, and structured JSON query logging:

- **ConnectionPool**: bounded pool with checkout timeout, idle eviction, and health pings.
- **PreparedStmtLru**: per-connection bounded LRU cache for repeated parameterized statements.
- **ReplicaRouter**: routes read-only queries across read replicas while sending writes and transactions to the primary node.
- **Lifecycle Hooks & QueryLogger**: attach `beforeCreate`, `afterCreate`, `beforeUpdate`, `afterUpdate`, `beforeDelete`, and `afterDelete` callbacks plus structured JSON telemetry for slow queries.

## 6. Supported Dialects and Drivers

| Database | Dialect | Placeholder | Quoting | Upsert / Returning | Driver Implementation |
| --- | --- | --- | --- | --- | --- |
| SQLite 3 | `DialectKind.Sqlite` | `?` | `"ident"` | `ON CONFLICT`, `RETURNING` | Lazy `@c.extern` `libsqlite3` (WAL, `busy_timeout`, `foreign_keys`) |
| PostgreSQL | `DialectKind.Postgres` | `$1..$n` | `"ident"` | `ON CONFLICT`, `RETURNING` | Pure-`up` Wire Protocol v3 (SCRAM-SHA-256, Extended Query, `COPY`, `LISTEN`/`NOTIFY`) |
| MySQL 8 | `DialectKind.Mysql` | `?` | `` `ident` `` | `ON DUPLICATE KEY UPDATE` | Pure-`up` Handshake v10 (`caching_sha2_password`, `mysql_native_password`, `COM_QUERY`) |
| MariaDB | `DialectKind.MariaDb` | `?` | `` `ident` `` | `ON DUPLICATE KEY UPDATE`, `RETURNING` | Pure-`up` MySQL/MariaDB wire driver |
| SQL Server | `DialectKind.Mssql` | `@p1..@pn` | `[ident]` | `MERGE INTO`, `OUTPUT INSERTED` | TDS 7.4 framing + ODBC `@c.extern` |
| Oracle | `DialectKind.Oracle` | `:1..:n` | `"IDENT"` | `MERGE INTO ... FROM DUAL`, `RETURNING` | ODPI-C / OCI `@c.extern` |
| DuckDB | `DialectKind.DuckDb` | `$1..$n` | `"ident"` | `ON CONFLICT`, `RETURNING` | Analytical DuckDB `@c.extern` |
| CockroachDB | `DialectKind.CockroachDb` | `$1..$n` | `"ident"` | `ON CONFLICT`, `RETURNING` | PostgreSQL Wire Protocol v3 driver |
| LibSQL (Turso) | `DialectKind.LibSql` | `?` | `"ident"` | `ON CONFLICT`, `RETURNING` | SQLite-compatible driver |
| In-Memory | `DialectKind.Memory` | `?` | `"ident"` | Full IR evaluation | Pure-`up` deterministic engine (zero C or network dependencies) |

## 7. Next Steps

Browse the auto-generated [API Reference](./REFERENCE.md) covering all exported symbols across 22 source modules, or explore the interactive dialect compiler and searchable reference at [orm.uplang.dev](https://orm.uplang.dev).

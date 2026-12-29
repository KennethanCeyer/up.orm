# up.orm User Guide

This guide walks through installing `up.orm`, modeling schemas with compile-time `@` reflection, writing native `upquery` SQL pushdown pipelines, running RAII transactions and connection pools, managing schema migrations with destructive safety guards, and writing zero-flake database tests.

## 1. Installation and Setup

Install `up.orm` with [upkg](https://upkg.uplang.dev) on `up` 0.5.14 or newer:

```bash
up pkg add up.orm
```

Or declare it in `upkg.toml`:

```toml
[toolchain]
up = "0.5.14"

[dependencies]
"up.orm" = "0.1.0"
```

## 2. Declarative Models and Compile-Time Reflection

Annotate standard `up` classes with `@` attributes. At compile time, `reflect.typeInfoJson<T>()` produces metadata that `schemaFromTypeInfo(...)` turns into a validated `TableMeta` with automatic camelCase-to-snake_case column mapping.

| Annotation | Target | Behavior |
| --- | --- | --- |
| `@table("users")` | Class | Maps the class to a SQL table |
| `@column("user_name", type = "varchar(120)", nullable = false)` | Field | Overrides column name, SQL type, and nullability |
| `@id(auto = true)` | Field | Primary key with optional auto-increment |
| `@unique` | Field | Unique constraint |
| `@index` | Field | Secondary B-tree index |
| `@foreignKey(ref = "users.id", onDelete = "CASCADE")` | Field | Foreign key with referential actions |
| `@relation(kind = "hasMany", target = "Order", table = "orders", foreignKey = "userId")` | Field | Declares relation metadata for batch `IN` preloading |
| `@default(...)` / `@check(...)` | Field | Column `DEFAULT` value and `CHECK` constraint |
| `@createdAt` / `@updatedAt` | Field | Automatic ISO-8601 audit timestamps |
| `@softDelete` | Field | Translates `db.delete` to timestamp update and auto-filters active rows |
| `@version` | Field | Optimistic locking with atomic `WHERE version = ?` verification |
| `@encrypted` | Field | Transparent ChaCha20-Poly1305 AEAD field encryption |
| `@json` | Field | Dialect-appropriate JSON/JSONB column mapping |

```up
import reflect
import { dbMemory, dbSqlite, schemaFromTypeInfo, sqliteIsAvailable } from up.orm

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

    func init() {
        this.id = 0
        this.userName = ""
        this.email = ""
        this.active = true
        this.version = 1
    }
}

func main() {
    db = if sqliteIsAvailable() { dbSqlite(":memory:") } else { dbMemory() }
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
    db.syncSchema()
    db.close()
}
```

## 3. Native `upquery` SQL Pushdown (`@upqueryProvider`)

With `up v0.5.14`, `DbTable<T>` implements `@upqueryProvider`. Native `upquery` clauses compile directly into a parameterized `DbQuery` with automatic field-to-column mapping and 100% semantic parity with in-memory `List<T>` queries:

```up
import { ColumnMeta, DbTable, SqlType, TableMeta, dbMemory } from up.orm

class User {
    id: int
    name: str
    active: bool

    func init(id: int, name: str, active: bool) {
        this.id = id
        this.name = name
        this.active = active
    }
}

class Order {
    id: int
    userId: int
    total: int

    func init(id: int, userId: int, total: int) {
        this.id = id
        this.userId = userId
        this.total = total
    }
}

func main() {
    db = dbMemory()
    db.registerTable(TableMeta("User", "users")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(false))
        .addColumn(ColumnMeta("name", "name", SqlType.Str, false))
        .addColumn(ColumnMeta("active", "active", SqlType.Bool, false)))
    db.registerTable(TableMeta("Order", "orders")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(false))
        .addColumn(ColumnMeta("userId", "user_id", SqlType.Int64, false))
        .addColumn(ColumnMeta("total", "total", SqlType.Int64, false)))
    db.syncSchema()

    users = DbTable<User>(db, "users")
    orders = DbTable<Order>(db, "orders")
    minTotal = 500

    q = from u in users
        join o in orders on u.id == o.userId
        where u.active == true
        group o by u.name into g
        having g.sum(x => x.total) > minTotal
        orderby g.sum(x => x.total) desc
        skip 0
        take 20
        select (g.key, g.count(), g.sum(x => x.total))

    compiled = q.toSql()
    print(compiled.sql)
    db.close()
}
```

Every captured variable (`minTotal`) is bound as a typed SQL parameter (`?`, `$1`, `@p1`, or `:1`). String helpers (`.toLower()`, `.toUpper()`, `.trim()`, `.contains()`, `.startsWith()`, `.endsWith()`), `== nil` / `!= nil`, `?.` + `??` (`COALESCE`), ternary (`CASE WHEN`), composite tuple `GROUP BY`, `LEFT JOIN`, `CROSS JOIN`, and `DISTINCT` all push down to SQL.

## 4. Fluent QueryBuilder, Eager Preloading & Zero-Copy Streaming

For advanced SQL features beyond `upquery` (recursive CTEs, window functions, `LATERAL` joins, keyset pagination, pessimistic locks, or eager preloading), use `db.query(table)`:

- **Joins & Windows**: `join`, `leftJoin`, `rightJoin`, `fullJoin`, `crossJoin`, `lateralJoin`, `withCte`, `withRecursive`, `fnRowNumber`, `fnRank`, `fnDenseRank`, `fnLag`, `fnLead`.
- **Pagination**: `paginate(page, pageSize)` for offset paging or `afterCursor(col, cursorVal, pageSize, desc)` for index-friendly keyset pagination.
- **Zero-N+1 Relations**: `db.query("users").preload("orders").allWithRelations()` loads child records in one batched `IN (...)` query. Strict lazy mode rejects accidental N+1 loads with `StrictLazyLoadError`.
- **Zero-Copy Streaming**: `db.query("sales").eachRow((r: RowReader) => ...)` and `db.findByIdEach("users", id, ...)` decode columns straight from `sqlite3_stmt` without intermediate `SqlValue` allocation.

## 5. RAII Transactions, Locking & Connection Pools

Use `with db.tx(IsolationLevel.ReadCommitted) as tx { ... }` to tie transaction lifecycle to lexical scope. Leaving the block without `tx.commit()` — including via thrown exceptions or early return — rolls back automatically.

```up
import { ColumnMeta, IsolationLevel, SqlType, SqlValue, TableMeta, dbMemory, sqlStr } from up.orm

func main() {
    db = dbMemory()
    db.registerTable(TableMeta("User", "users")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("name", "name", SqlType.Str, false)))
    db.syncSchema()

    with db.tx(IsolationLevel.ReadCommitted) as tx {
        row = Map<str, SqlValue>()
        row["name"] = sqlStr("Alice")
        _ = tx.insert("users", row)
        with tx.savepointScope("nested") as sp {
            sp.release()
        }
        tx.commit()
    }
    db.close()
}
```

For concurrent `upflow` services, attach `ConnectionPool`, `PreparedStmtLru`, `ReplicaRouter` (routing reads to replicas and writes/transactions to primary), lifecycle hooks (`beforeInsert`, `afterInsert`, `beforeUpdate`, `beforeDelete`), and structured JSON `QueryLogger`.

## 6. Schema Migrations, Drift Detection & ERD Export

`up.orm` models schema evolution as pure `SchemaGraph` snapshots:

1. **Diff & Safety Guard**: `diffSchemaGraphs(before, after)` computes table, column, index, foreign key, and check diffs. Calling `diff.assertSafe(false)` blocks destructive operations (`DROP TABLE`, `DROP COLUMN`, narrowing type casts, `NOT NULL` without default) and prints Expand-Contract migration guidance.
2. **All-Dialect DDL**: `compileDiffDdl(diff, dialectKind, opts)` generates `UP` and `DOWN` SQL for all 10 dialects, including SQLite 12-step table recreation and PostgreSQL `CREATE INDEX CONCURRENTLY`.
3. **Versioned Runner**: `Migrator` tracks history in `_up_orm_migrations` with SHA-256 tamper verification and distributed locks (`pg_advisory_lock`, MySQL `GET_LOCK`, or lease table with stale timeout).
4. **Introspect & ERD**: `introspectDatabase(db)` reverse-engineers live databases into a `SchemaGraph`, `generateUpModels(graph)` emits `.up` model definitions, and `exportErdMermaid(graph)` / `exportErdDot(graph)` export diagrams.
5. **CI Drift Gate**: Run `up run scripts/uporm-cli.up -- schema check --strict` in CI to fail builds on unmigrated schema drift.

## 7. Testing Toolkit (`testing.toolkit`)

Write fast, deterministic database tests with zero external setup:

- `inMemoryDb(true, [tables...])` — millisecond SQLite `:memory:` or pure-`up` database with automatic schema sync.
- `with isolatedTx(db) as _ { ... }` — wraps each test in a rollback-only transaction or savepoint for 0% cross-test contamination.
- `ModelFactory` & `Seeder` — seeded deterministic data generation with parent relation builders and JSON fixtures.
- `with spy(db) as s { ... }` — asserts `expectQueryCount(n)`, `expectMaxQueries(n)`, `expectParameterized()`, `expectNoNPlusOne()`, `expectSqlContains(...)`, and `expectMaxLatencyMs(ms)`.
- `injectError(db, DbErrorKind.Deadlock, 1)` — tests retry logic against transient deadlocks, timeouts, and connection resets.
- `assertMigrationRoundtrip(db, migrations)` — verifies `up -> verify -> down -> up -> verify`.

## 8. Cookbook Guides

Explore the 7 runnable use-case guides under [docs/guides/](./guides/) and [examples/](../examples/):

- [Quickstart](./guides/quickstart.md) (`examples/quickstart.up`)
- [E-Commerce Analytics with Native `upquery`](./guides/ecommerce-upquery.md) (`examples/ecommerce_upquery.up`)
- [Multi-Tenant SaaS Security & Pagination](./guides/multi-tenant-saas.md) (`examples/multi_tenant_saas.up`)
- [Schema Migrations, Introspection & ERD](./guides/migrations-workflow.md) (`examples/migrations_workflow.up`)
- [Testing Cookbook (`QuerySpy` & Faults)](./guides/testing-cookbook.md) (`examples/testing_cookbook.up`)
- [10 SQL Dialects & 7 Drivers](./guides/multi-db-dialects.md) (`examples/multi_db_dialects.up`)
- [Bridging to `up.data` & `uplift`](./guides/updata-uplift-bridge.md) (`examples/updata_uplift_bridge.up`)

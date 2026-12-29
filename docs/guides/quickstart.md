# Quick Start Guide

This guide walks through setting up `up.orm`, declaring models with compile-time `@` annotations, running a native `@upqueryProvider` SQL pushdown query, and preloading associations with zero N+1 queries.

## Prerequisites

- `up >= 0.5.14` (required for native `@upqueryProvider` SQL pushdown)
- Add `up.orm` to your project:

```bash
up pkg add up.orm
```

## 1. Declare Models with `@` Annotations

`up.orm` uses `up`'s compile-time `reflect.typeInfoJson<T>()` and `reflect.annotationsJson()` so table metadata is extracted once at registration time without runtime reflection loops.

Key annotations used in the example below:
- `@table("users")`: binds the class to a physical SQL table.
- `@id(auto = true)`: marks the primary key (`INTEGER PRIMARY KEY AUTOINCREMENT` on SQLite, `BIGSERIAL PRIMARY KEY` on PostgreSQL, `BIGINT AUTO_INCREMENT PRIMARY KEY` on MySQL).
- `@column("user_name", type = "varchar(120)", nullable = false)`: maps a `camelCase` field to a `snake_case` SQL column with an explicit SQL type.
- `@softDelete`: adds a nullable tombstone timestamp; `db.delete(...)` sets it automatically and `db.query(...)` filters deleted rows unless `.withTrashed()` is called.
- `@foreignKey(ref = "users.id", onDelete = "CASCADE")` and `@relation(...)`: declare referential integrity and eager preloading relationships.

## 2. Complete Runnable Program

```up
import reflect
import {
    DbTable,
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

    @relation(kind = "hasMany", target = "Order", table = "orders", foreignKey = "user_id")
    orders: str

    func init() {
        this.id = 0
        this.userName = ""
        this.active = true
        this.orders = ""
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

    aliceId = 0
    with db.tx() as tx {
        u = Map<str, SqlValue>()
        u["userName"] = sqlStr("Alice")
        u["active"] = sqlBool(true)
        aliceId = tx.insert("users", u).lastInsertId

        o1 = Map<str, SqlValue>()
        o1["userId"] = sqlInt(aliceId)
        o1["total"] = sqlFloat(800.0)
        _ = tx.insert("orders", o1)

        o2 = Map<str, SqlValue>()
        o2["userId"] = sqlInt(aliceId)
        o2["total"] = sqlFloat(450.0)
        _ = tx.insert("orders", o2)
        tx.commit()
    }

    # Native upquery SQL pushdown (100% parameterized)
    users = DbTable<User>(db, "users")
    orders = DbTable<Order>(db, "orders")
    minSpend = 500.0

    report = from u in users
        join o in orders on u.id == o.userId
        where u.active == true
        group o by u.userName into g
        having g.sum(x => x.total) > minSpend
        orderby g.sum(x => x.total) desc
        take 10
        select (g.key, g.sum(x => x.total), g.count())

    top = report.all().one()
    print("Top customer:", top.at(0).asStr(), "spend:", top.at(1).asFloat(), "orders:", top.at(2).asInt())

    # N+1-free eager preloading (2 SQL queries total, never N+1)
    hydrated = db.query("users").include("orders").allWithRelations()
    print("Preloaded orders for Alice:", len(hydrated[0].relation("orders")))
    db.close()
}
```

## 3. Compiled SQL and Expected Output

Run the full repository example with:

```bash
up run -O3 examples/quickstart.up
```

Compiled SQL (SQLite 3 dialect):

```sql
SELECT "u"."user_name", SUM("o"."total"), COUNT(*)
FROM "users" AS "u"
INNER JOIN "orders" AS "o" ON "u"."id" = "o"."user_id"
WHERE "u"."active" = ? AND "u"."deleted_at" IS NULL
GROUP BY "u"."user_name"
HAVING SUM("o"."total") > ?
ORDER BY SUM("o"."total") DESC
LIMIT 10
```

Expected stdout:

```text
Driver: sqlite3 | Top customer: Alice | Spend: 1250 | Orders: 2
Preloaded orders for Alice = 2
```

## 4. Production Tips

- **RAII transactions**: Always wrap multi-statement writes in `with db.tx() as tx { ...; tx.commit() }`. Any early `return` or thrown `Error` before `tx.commit()` triggers an automatic `ROLLBACK`.
- **Strict N+1 guard**: Enable `db.strictLazyMode = true` in staging and tests so accidental lazy relation loads throw `StrictLazyLoadError` immediately instead of silently issuing N+1 queries.
- **Inspect plans early**: Call `report.explain()` or `report.explainAnalyze()` during development to verify index usage before shipping queries.

# E-Commerce Analytics with Native `upquery` SQL Pushdown

`up.orm` implements the `@upqueryProvider` compiler protocol introduced in `up v0.4.2`. Queries written with `from ... join ... left join ... where ... group ... by ... into g having ... orderby ... skip ... take ... select ...` over `DbTable<T>` compile directly to parameterized SQL for all 10 dialects and match in-memory `List<T>` `upquery` semantics identically.

## Why Push Down `upquery` to SQL?

- **Type-checked fields at compile time**: Accessing `u.userName` or `o.total` validates against your `up` model fields and maps `camelCase` properties to `snake_case` SQL columns via `SchemaRegistry`.
- **Zero string interpolation**: Captured variables (`minSpend`, `statusFilter`) are always bound as typed SQL parameters (`?`, `$1`, `@p1`, `:1`), eliminating SQL injection by construction.
- **One query syntax for SQL and in-memory lists**: You can cross-verify complex reporting logic against in-memory `List<T>` fixtures with identical clauses.

## Step-by-Step: 3-Way Join, Grouping, and Filtered Aggregates

The snippet below builds a 3-table e-commerce schema (`customers`, `orders`, `payments`), seeds deterministic orders, runs a native `upquery` pushdown with `HAVING` + multi-column `ORDER BY`, and inspects the generated SQL and execution plan.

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

@table("ec_customers")
class Customer {
    @id(auto = true)
    id: int
    @column("full_name", type = "varchar(120)", nullable = false)
    fullName: str
    active: bool
    func init() {
        this.id = 0
        this.fullName = ""
        this.active = true
    }
}

@table("ec_orders")
class EcOrder {
    @id(auto = true)
    id: int
    @foreignKey(ref = "ec_customers.id", onDelete = "CASCADE")
    customerId: int
    total: float
    func init() {
        this.id = 0
        this.customerId = 0
        this.total = 0.0
    }
}

func main() {
    db = dbSqlite(":memory:")
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Customer>()))
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<EcOrder>()))
    db.syncSchema()

    with db.tx() as tx {
        c1 = Map<str, SqlValue>()
        c1["fullName"] = sqlStr("Alice")
        c1["active"] = sqlBool(true)
        aliceId = tx.insert("ec_customers", c1).lastInsertId

        c2 = Map<str, SqlValue>()
        c2["fullName"] = sqlStr("Bob")
        c2["active"] = sqlBool(true)
        bobId = tx.insert("ec_customers", c2).lastInsertId

        for amt in [900.0, 650.0] {
            o = Map<str, SqlValue>()
            o["customerId"] = sqlInt(aliceId)
            o["total"] = sqlFloat(amt)
            _ = tx.insert("ec_orders", o)
        }
        ob = Map<str, SqlValue>()
        ob["customerId"] = sqlInt(bobId)
        ob["total"] = sqlFloat(1200.0)
        _ = tx.insert("ec_orders", ob)
        tx.commit()
    }

    customers = DbTable<Customer>(db, "ec_customers")
    orders = DbTable<EcOrder>(db, "ec_orders")
    minTotal = 1000.0

    q = from c in customers
        join o in orders on c.id == o.customerId
        where c.active == true
        group o by c.fullName into g
        having g.sum(x => x.total) > minTotal
        orderby g.sum(x => x.total) desc, g.key asc
        skip 0
        take 20
        select (g.key, g.count(), g.sum(x => x.total))

    rs = q.all()
    for i in range(rs.rowCount()) {
        r = rs.rows[i]
        print(r.at(0).asStr(), "orders=", r.at(1).asInt(), "total=", r.at(2).asFloat())
    }
    db.close()
}
```

## Running the Full Parity Example

```bash
up run -O3 examples/ecommerce_upquery.up
```

Expected output:

```text
SQL pushdown rows: 2 | In-memory parity rows: 2
  Alice orders= 2 total= 1550
  Bob orders= 1 total= 1200
```

## Advanced SQL Combinators

When you need SQL-only constructs beyond comprehension syntax—such as `UNION`/`INTERSECT`/`EXCEPT`, `WITH RECURSIVE`, `ROWS BETWEEN` window frames, aggregate `FILTER (WHERE ...)`, or dialect-aware JSON path extraction (`fnJsonExtract`)—chain directly on `db.query(...)`:

- **Aggregate `FILTER`**: `fnSum(col("amount")).filterWhere(col("stage").eqStr("won"))` emits native `FILTER (WHERE ...)` on PostgreSQL/SQLite/DuckDB and automatically rewrites to `SUM(CASE WHEN ... THEN amount ELSE NULL END)` on MySQL, MSSQL, and Oracle.
- **Window frames**: `winSum(col("rev"), [col("dept")], [col("day")], [SortDir.Asc]).withFrame("ROWS BETWEEN 6 PRECEDING AND CURRENT ROW")`.
- **Set operations**: `db.query("active_leads").select(["email"]).except(queryFrom("unsubscribed").select(["email"]))`.

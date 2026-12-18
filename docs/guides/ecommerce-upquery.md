# E-Commerce Analytics with Native `upquery`

Push 3-way `INNER JOIN` + `LEFT JOIN` + `GROUP BY` + `HAVING` + multi-key `orderby` + `skip`/`take` directly into SQLite or PostgreSQL, and cross-verify 100% semantic parity against in-memory `List<T>` queries.

Runnable source: [examples/ecommerce_upquery.up](../../examples/ecommerce_upquery.up).

## Run Locally

```bash
up run -O2 examples/ecommerce_upquery.up
```

## Pattern

```up
import { ColumnMeta, DbTable, SqlType, TableMeta, dbMemory } from up.orm

class Customer {
    id: int
    name: str
    active: bool

    func init(id: int, name: str, active: bool) {
        this.id = id
        this.name = name
        this.active = active
    }
}

class ShopOrder {
    id: int
    customerId: int
    amount: int

    func init(id: int, customerId: int, amount: int) {
        this.id = id
        this.customerId = customerId
        this.amount = amount
    }
}

func main() {
    db = dbMemory()
    db.registerTable(TableMeta("Customer", "customers")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(false))
        .addColumn(ColumnMeta("name", "name", SqlType.Str, false))
        .addColumn(ColumnMeta("active", "active", SqlType.Bool, false)))
    db.registerTable(TableMeta("ShopOrder", "shop_orders")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(false))
        .addColumn(ColumnMeta("customerId", "customer_id", SqlType.Int64, false))
        .addColumn(ColumnMeta("amount", "amount", SqlType.Int64, false)))
    db.syncSchema()

    customers = DbTable<Customer>(db, "customers")
    orders = DbTable<ShopOrder>(db, "shop_orders")
    minRev = 1000

    q = from c in customers
        join o in orders on c.id == o.customerId
        where c.active == true
        group o by c.name into g
        having g.sum(x => x.amount) > minRev
        orderby g.sum(x => x.amount) desc, g.key asc
        skip 0
        take 10
        select (g.key, g.count(), g.sum(x => x.amount))

    print(q.toSql().sql)
    db.close()
}
```

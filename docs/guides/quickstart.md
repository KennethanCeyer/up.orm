# Quickstart Guide

Define annotated `@table` models, persist rows inside an RAII `with db.tx()` scope, execute a native `up v0.4.2` `upquery` aggregation, and preload `hasMany` relations without N+1 queries.

Runnable source: [examples/quickstart.up](../../examples/quickstart.up).

## Run Locally

```bash
up run -O3 examples/quickstart.up
```

## Key Steps

1. Register models via `schemaFromTypeInfo(reflect.typeInfoJson<User>())` and synchronize DDL with `db.syncSchema()`.
2. Wrap writes in `with db.tx(IsolationLevel.ReadCommitted) as tx { ... tx.commit() }` so uncommitted exits roll back automatically.
3. Wrap tables with `DbTable<User>(db, "users")` and write native `from u in users join o in orders ...` expressions that compile to parameterized SQL.
4. Load related rows in a single batched `IN` query via `db.query("users").preload("orders").allWithRelations()`.

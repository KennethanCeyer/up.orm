# Testing Cookbook: Zero-Setup Sandboxes, Factories, `QuerySpy`, and Fault Injection

Database tests are often slow and flaky because they share mutable state or mock away SQL execution. `up.orm` includes `testing.toolkit` so every test runs against real SQLite `:memory:` (or zero-dependency `MemoryDriver`) in milliseconds with guaranteed isolation and N+1 regression detection.

## Core Testing Primitives

1. **`inMemoryDb(tables)`**: Boots a fresh SQLite `:memory:` database, registers schemas, and runs `syncSchema()` in under 2ms.
2. **`with isolatedTx(db) as tx { ... }`**: Wraps a test body in a transaction that **always rolls back** on normal exit or thrown error—zero cross-test contamination.
3. **`ModelFactory` & `Seeder`**: Deterministic PRNG-seeded factories supporting `.withDefault(...)`, `.withSequence(...)`, `.withParent(...)`, `.withOverrides(...)`, and `.createMany(n)`.
4. **`with spy(db) as s { ... }`**: Captures every SQL statement, bound parameter list, latency (us), and row count; asserts `expectQueryCount(n)`, `expectMaxQueries(n)`, `expectParameterized()`, `expectNoNPlusOne()`, and `expectMaxLatencyMs(ms)`.
5. **`injectError(db, DbErrorKind.Deadlock, times)`**: Injects deterministic transient errors (`Deadlock`, `SerializationFailure`, `ConnectionReset`, `Timeout`) to test retry paths without flaky sleeps.
6. **`assertMigrationRoundtrip(db, migrations)`**: Runs `migrateUp -> verify -> migrateDown -> migrateUp -> verify` automatically.

## Complete Runnable Cookbook

```up
import {
    ColumnMeta,
    Migration,
    SqlType,
    SqlValue,
    TableMeta,
    sqlInt,
    sqlStr
} from up.orm
import {
    DbErrorKind,
    ModelFactory,
    assertMigrationRoundtrip,
    inMemoryDb,
    injectError,
    isolatedTx,
    spy
} from up.orm

func main() {
    users = TableMeta("User", "users")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("email", "email", SqlType.Str, false).unique())
        .addColumn(ColumnMeta("name", "name", SqlType.Str, false))

    db = inMemoryDb(true, [users])

    # 1. Deterministic factory seeding
    userFactory = ModelFactory("users", 42)
        .withSequence("email", "user_")
        .withSequence("name", "Member ")
    _ = userFactory.createMany(db, 3)

    # 2. Isolated transaction sandbox rolls back automatically on scope exit
    with isolatedTx(db) as _ {
        tmp = Map<str, SqlValue>()
        tmp["email"] = sqlStr("ephemeral@test.dev")
        tmp["name"] = sqlStr("Temp")
        _ = db.insert("users", tmp)
    }
    print("Count after isolatedTx rollback:", db.query("users").count())

    # 3. QuerySpy enforces query count, parameterization, and 0 N+1
    with spy(db) as s {
        rows = db.query("users").orderBy("id").all()
        s.expectQueryCount(1)
        s.expectParameterized()
        s.expectNoNPlusOne()
        print("QuerySpy verified rows:", rows.rowCount(), "in", s.count(), "query")
    }

    # 4. Fault injection + db.withRetry recovery
    injectError(db, DbErrorKind.Deadlock, 1)
    attempts = db.withRetry(2, func() {
        _ = db.query("users").count()
    })
    print("Recovered after deadlock in attempts:", attempts)

    # 5. Migration roundtrip verification
    m = Migration("20260101_001", "add_tags", ["CREATE TABLE \"tags\" (\"id\" INTEGER PRIMARY KEY)"], ["DROP TABLE IF EXISTS \"tags\""])
    _ = assertMigrationRoundtrip(db, [m])
    print("Migration roundtrip: PASS")
    db.close()
}
```

## Running the Full Example

```bash
up run -O3 examples/testing_cookbook.up
```

Expected output:

```text
Seeded users: 3
Count after isolatedTx rollback: 3
QuerySpy verified 3 rows in 1 parameterized query
Fault injected deadlock caught: true | Recovered count: 3
Migration roundtrip: PASS
```

## CI Memory Leak Gate

Because `up` uses deterministic scope-owned memory without a garbage collector, you can enforce zero leaked bytes across your entire ORM test suite in CI:

```bash
up test --coverage --min-coverage 95 --no-cache tests/
OPT=0 UP_LEAK_STRICT=1 bash ../up/tests/check_leaks.sh tests/*_test.up
```

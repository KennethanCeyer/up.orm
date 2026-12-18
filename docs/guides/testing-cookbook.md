# Testing Cookbook (`inMemoryDb`, `isolatedTx`, `QuerySpy`, Fault Injection)

Build fast, isolated, deterministic database test suites with `testing.toolkit` — no Docker containers or external database daemons required.

Runnable source: [examples/testing_cookbook.up](../../examples/testing_cookbook.up).

## Run Locally

```bash
up run -O2 examples/testing_cookbook.up
```

## Core Primitives

- `inMemoryDb(true, [tables...])`: instant SQLite `:memory:` (or pure-`up` fallback) database with schema sync.
- `with isolatedTx(db) as _ { ... }`: rollback-only transaction or savepoint per test case.
- `ModelFactory` & `Seeder`: seeded deterministic data and JSON fixture loading.
- `with spy(db) as s { ... }`: assert `expectQueryCount`, `expectParameterized`, `expectNoNPlusOne`, and `expectMaxLatencyMs`.
- `injectError(db, DbErrorKind.Deadlock, 1)`: deterministically simulate transient deadlocks, timeouts, or connection resets.
- `assertMigrationRoundtrip(db, migrations)`: verify `up -> verify -> down -> up -> verify`.

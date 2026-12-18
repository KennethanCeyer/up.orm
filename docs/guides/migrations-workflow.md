# Schema Migrations, Introspection, and ERD Export

Manage schema evolution declaratively with `SchemaGraph`, `diffSchemaGraphs`, destructive change protection, multi-dialect `UP`/`DOWN` DDL compilation, SHA-256 verified `Migrator` runs, live database introspection, `.up` model code generation, and Mermaid/DOT ERD export.

Runnable source: [examples/migrations_workflow.up](../../examples/migrations_workflow.up).

## Run Locally

```bash
up run -O2 examples/migrations_workflow.up
up run scripts/uporm-cli.up -- schema check --strict
up run scripts/uporm-cli.up -- schema erd --format mermaid
```

## Safety Guarantees

- `diff.assertSafe(false)` blocks `DROP TABLE`, `DROP COLUMN`, narrowing type casts, and non-null additions without defaults, emitting Expand-Contract guidance.
- `compileDiffDdl` emits dialect-native SQL including SQLite 12-step table recreation and PostgreSQL `CREATE INDEX CONCURRENTLY`.
- `Migrator.verify()` detects tampered migration SQL via SHA-256 checksums in `_up_orm_migrations`.

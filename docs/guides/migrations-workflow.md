# Schema Migrations, Safety Guards, Introspection, and ERD Export

`up.orm` ships a declarative schema management engine under `src/migrations/`. Instead of hand-writing brittle SQL scripts for every database, you diff two normalized `SchemaGraph` snapshots, validate safety rules, preview DDL via `--dry-run`, apply versioned migrations under a distributed lock, and verify SHA-256 checksums on every run.

## Key Capabilities

- **O(T) AST Schema Diff (`diffSchemaGraphs`)**: Computes table creates/drops/renames, column adds/drops/type changes/nullability/defaults, indexes, foreign keys, and `CHECK` constraints.
- **Destructive Safety Guard**: Blocks `DROP TABLE`, `DROP COLUMN`, narrowing type conversions (e.g. `TEXT -> INT`), and adding `NOT NULL` without a `DEFAULT` unless `DdlOptions(allowDestructive = true)` is passed—printing an actionable Expand-Contract migration guide.
- **SQLite 12-Step Table Recreation**: When altering column types, nullability, or constraints on SQLite/LibSQL, `compileDiffDdl` automatically emits the full `PRAGMA foreign_keys = OFF` -> temporary table -> `INSERT INTO ... SELECT` -> `DROP` -> `RENAME` -> index recreate sequence while preserving existing rows.
- **Distributed Locking & Tamper Detection**: `Migrator` tracks applied versions in `_up_orm_migrations` with SHA-256 checksums and acquires a distributed lock (`pg_advisory_lock` on PostgreSQL, `GET_LOCK` on MySQL, lease table with stale timeout fallback).
- **Introspection, Codegen & ERD**: `introspectDatabase(db)` reverse-engineers live databases into a `SchemaGraph`, `generateUpModels(graph)` emits `@table`-annotated `.up` code, and `exportErdMermaid(graph)` / `exportErdDot(graph)` generate diagrams.

## Complete Runnable Workflow

```up
import {
    ColumnMeta,
    DdlOptions,
    DialectKind,
    IndexMeta,
    Migration,
    Migrator,
    SchemaGraph,
    SqlType,
    TableMeta,
    compileDiffDdl,
    dbSqlite,
    diffSchemaGraphs,
    exportErdMermaid,
    introspectDatabase
} from up.orm

func main() {
    v1Users = TableMeta("User", "users")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("email", "email", SqlType.Str, false).unique())
        .addColumn(ColumnMeta("legacyCode", "legacy_code", SqlType.Str, true))

    v2Users = TableMeta("User", "users")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("email", "email", SqlType.Str, false).unique())
        .addColumn(ColumnMeta("plan", "plan", SqlType.Str, false).withDefault("'free'"))
        .addIndex(IndexMeta("idx_users_plan", ["plan"], false))

    g1 = SchemaGraph("v1", DialectKind.Sqlite, [v1Users])
    g2 = SchemaGraph("v2", DialectKind.Sqlite, [v2Users])

    diff = diffSchemaGraphs(g1, g2)
    # Dropping legacy_code is blocked unless allowDestructive = true
    blocked = false
    try {
        _ = compileDiffDdl(diff, DialectKind.Sqlite)
    } catch e {
        blocked = e.message().contains("Expand-Contract")
    }
    print("Destructive guard active:", blocked)

    plan = compileDiffDdl(diff, DialectKind.Sqlite, DdlOptions(allowDestructive = true))
    print("SQLite UP statements:", len(plan.upSql))

    with dbSqlite(":memory:") as db {
        mig = Migrator(db)
        _ = mig.add(Migration("20260101_001", "init_users", [db.dialect().compileCreateTable(v1Users, true)], ["DROP TABLE IF EXISTS \"users\""]))
        _ = mig.add(Migration("20260102_002", "evolve_users", plan.upSql, plan.downSql))

        preview = mig.dryRun()
        print("Dry-run pending:", len(preview.pendingVersions))

        applied = mig.migrateUp()
        print("Applied:", len(applied), "| Checksums valid:", mig.verify())

        live = introspectDatabase(db)
        print("Introspected tables:", len(live.tables), "| ERD header:", exportErdMermaid(live).startsWith("erDiagram"))
    }
}
```

## CLI Drift Gate in CI

Run the repository migration example or CI drift checker:

```bash
up run -O3 examples/migrations_workflow.up
up run scripts/uporm-cli.up -- schema check --strict
```

Expected output from `examples/migrations_workflow.up`:

```text
Destructive safety guard blocked DROP COLUMN: true
Applied migrations: 2 | Total applied: 2 | Pending: 0
PostgreSQL UP DDL count: 2 | SQLite UP DDL count: 6
Introspected tables: 2 | Generated .up lines: 28
Mermaid ERD starts with: erDiagram | DOT starts with: digraph up_orm_erd {
```

## Best Practices

- **Never edit applied migrations**: `mig.verify()` recomputes SHA-256 over every applied migration's SQL and fails immediately if history was tampered with.
- **Use Expand-Contract for zero-downtime deploys**: Add the new column nullable or with a default, backfill in chunks (`eachChunk`), switch application reads/writes, then drop the old column in a follow-up migration.
- **Use `CONCURRENTLY` on PostgreSQL**: Pass `DdlOptions(allowDestructive = false, concurrently = true)` so index builds do not block writes on production PostgreSQL tables.

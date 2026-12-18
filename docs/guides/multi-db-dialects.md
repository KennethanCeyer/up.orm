# Multi-Database Dialects and 7 Native Drivers

Compile one `QuerySpec` or native `upquery` plan across PostgreSQL, SQLite 3, MySQL 8, MariaDB, Microsoft SQL Server, Oracle, DuckDB, CockroachDB, LibSQL (Turso), and the pure-`up` In-Memory engine.

Runnable source: [examples/multi_db_dialects.up](../../examples/multi_db_dialects.up).

## Run Locally

```bash
up run -O2 examples/multi_db_dialects.up
```

## Dialect Matrix Highlights

- **Placeholders**: `$1..$n` (PostgreSQL, CockroachDB), `?` (SQLite, MySQL, MariaDB, DuckDB, LibSQL, Memory), `@p1..@pn` (MSSQL), `:1..:n` (Oracle).
- **Quoting**: `"ident"` (ANSI SQL), `` `ident` `` (MySQL/MariaDB), `[ident]` (MSSQL).
- **Upserts**: `ON CONFLICT DO UPDATE` (PostgreSQL/SQLite/DuckDB/CockroachDB/LibSQL), `ON DUPLICATE KEY UPDATE` (MySQL/MariaDB), `MERGE INTO` (MSSQL/Oracle).
- **Row Locking**: `FOR UPDATE SKIP LOCKED` (PostgreSQL/MySQL 8/MariaDB/Oracle/CockroachDB), `WITH (UPDLOCK, ROWLOCK, READPAST)` (MSSQL).

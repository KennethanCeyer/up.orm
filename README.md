# up.orm

Official zero-GC, type-safe database ORM, query engine, `upquery` SQL pushdown provider, and multi-database driver suite for the [`up`](https://uplang.dev) programming language.

## Features

- **Declarative Models via `@` Annotations & Compile-Time `reflect`**: `@table`, `@column`, `@id`, `@unique`, `@index`, `@foreignKey`, `@relation`, `@default`, `@check`, `@createdAt`, `@updatedAt`, `@softDelete`, `@version` (Optimistic Locking), `@encrypted` (ChaCha20-Poly1305 AEAD), and `@json`.
- **Full-Stack SQL Query IR & `upquery` Pushdown**: `INNER` / `LEFT` / `RIGHT` / `FULL OUTER` / `CROSS` / `LATERAL` joins, `GROUP BY`, `HAVING`, `DISTINCT` / `DISTINCT ON`, aggregates (`COUNT`, `COUNT DISTINCT`, `SUM`, `AVG`, `MIN`, `MAX`, `STRING_AGG`/`GROUP_CONCAT`/`LISTAGG`), CTEs (`WITH`, `WITH RECURSIVE`), Subqueries (`IN`, `EXISTS`, scalar), Window Functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, `LEAD`, `SUM`/`AVG OVER`), Offset & Keyset pagination, Batch `insertMany`, portable `upsert`, and zero-N+1 relation preloading with Strict Mode protection.
- **Deterministic RAII Transactions & Concurrency**: `with db.tx() as tx { ... }`, nested `tx.savepointScope("sp1")`, isolation levels, Optimistic & Pessimistic locking (`FOR UPDATE`, `FOR SHARE`, `SKIP LOCKED`, `NOWAIT`), `upflow`-safe `ConnectionPool`, `PreparedStmtLru`, `ReplicaRouter`, lifecycle hooks, and structured JSON `QueryLogger`.
- **10 SQL Dialects & 7 Drivers**:
  - **SQLite 3** (`@c.extern` lazy dynamic loader, WAL/busy_timeout/foreign_keys, `RETURNING`, `ON CONFLICT`, JSON1)
  - **PostgreSQL** (pure-`up` Wire Protocol v3: Startup, SCRAM-SHA-256 / Cleartext auth, Extended Query, `COPY`, `LISTEN`/`NOTIFY`)
  - **MySQL 8 / MariaDB** (pure-`up` Wire Protocol: Handshake v10, `caching_sha2_password` / `mysql_native_password`, `COM_QUERY`, `ON DUPLICATE KEY UPDATE`, MariaDB `RETURNING`)
  - **Microsoft SQL Server** (`[ident]`, `@p1..@pn`, `TOP` / `FETCH NEXT`, `OUTPUT INSERTED`, `MERGE INTO`, TDS 7.4 + ODBC `@c.extern`)
  - **Oracle Database** (`"IDENT"`, `:1..:n`, `FETCH FIRST`, `LISTAGG`, `MERGE INTO ... FROM DUAL`, ODPI-C / OCI `@c.extern`)
  - **DuckDB / CockroachDB / LibSQL (Turso)**
  - **In-Memory Pure-`up` Driver** (zero C or network dependencies for fast deterministic testing on every OS)

## Quick Verification

```bash
up lint src/ tests/ examples/
up doc --coverage --check --min-coverage 100 src/
up test --no-cache tests/
up run examples/quickstart.up
```

## License

Apache-2.0

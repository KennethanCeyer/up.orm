# Multi-Database Dialects and Drivers

`up.orm` separates SQL compilation (`SqlDialect`) from transport/execution (`DbDriver`). A single `QueryBuilder` or `@upqueryProvider` query compiles cleanly across 10 dialects while preserving parameter binding, identifier escaping, pagination idioms, upserts, locking hints, JSON path extraction, and aggregate `FILTER` semantics.

## Supported Dialect Matrix

| Dialect | Quoting | Placeholders | Pagination | Upsert | String Agg | JSON Path |
| --- | --- | --- | --- | --- | --- | --- |
| **PostgreSQL** | `"ident"` | `$1, $2` | `LIMIT / OFFSET` | `ON CONFLICT DO UPDATE` | `STRING_AGG` | `col #>> '{a,b}'` |
| **SQLite 3** | `"ident"` | `?, ?` | `LIMIT / OFFSET` | `ON CONFLICT DO UPDATE` | `GROUP_CONCAT` | `json_extract(col, '$.a.b')` |
| **MySQL 8** | `` `ident` `` | `?, ?` | `LIMIT / OFFSET` | `ON DUPLICATE KEY UPDATE` | `GROUP_CONCAT(... SEPARATOR)` | `JSON_UNQUOTE(JSON_EXTRACT(...))` |
| **MariaDB** | `` `ident` `` | `?, ?` | `LIMIT / OFFSET` | `ON DUPLICATE KEY UPDATE` | `GROUP_CONCAT(... SEPARATOR)` | `JSON_UNQUOTE(JSON_EXTRACT(...))` |
| **MSSQL** | `[ident]` | `@p1, @p2` | `OFFSET ... FETCH NEXT` | `MERGE INTO ...` | `STRING_AGG` | `JSON_VALUE(col, '$.a.b')` |
| **Oracle** | `"ident"` | `:1, :2` | `FETCH FIRST / FETCH NEXT` | `MERGE INTO ... DUAL` | `LISTAGG ... WITHIN GROUP` | `JSON_VALUE(col, '$.a.b')` |
| **DuckDB** | `"ident"` | `?, ?` | `LIMIT / OFFSET` | `ON CONFLICT DO UPDATE` | `STRING_AGG` | `json_extract(col, '$.a.b')` |
| **CockroachDB** | `"ident"` | `$1, $2` | `LIMIT / OFFSET` | `ON CONFLICT DO UPDATE` | `STRING_AGG` | `col #>> '{a,b}'` |
| **LibSQL / Turso** | `"ident"` | `?, ?` | `LIMIT / OFFSET` | `ON CONFLICT DO UPDATE` | `GROUP_CONCAT` | `json_extract(col, '$.a.b')` |
| **Memory** | `"ident"` | `?, ?` | `LIMIT / OFFSET` | In-memory engine | In-memory eval | In-memory DOM walk |

## Compiling One Query Across Multiple Dialects

```up
import {
    DialectKind,
    col,
    fnCountAll,
    fnJsonExtract,
    fnStringAgg,
    queryFrom,
    sqlStr
} from up.orm
import { dialectFor } from up.orm

func main() {
    q = queryFrom("users", "u")
        .select(["u.id"])
        .selectExpr(fnStringAgg(col("u.name"), ", ").asAlias("names"))
        .selectExpr(fnJsonExtract(col("u.meta"), "$.plan").asAlias("plan"))
        .filter(col("u.email").ilike("%@uplang.dev"))
        .groupBy(["u.id"])
        .having(fnCountAll().gtInt(1))
        .orderByDesc("u.id")
        .limit(10)
        .offset(20)
        .forUpdate()
        .skipLocked()

    for dk in [DialectKind.Postgres, DialectKind.Mysql, DialectKind.Mssql, DialectKind.Oracle, DialectKind.Sqlite] {
        d = dialectFor(dk)
        c = d.compileSelect(q.spec)
        print("[" + d.name() + "]", c.sql)
    }
}
```

## Running the Full 10-Dialect Example

```bash
up run -O3 examples/multi_db_dialects.up
```

Sample output:

```text
[postgres]
  SELECT: SELECT "u"."id", STRING_AGG("u"."name", $1) AS "names" FROM "users" AS "u" WHERE "u"."email" ILIKE $2 GROUP BY "u"."id" HAVING COUNT(*) > $3 ORDER BY "u"."id" DESC LIMIT 10 OFFSET 20 FOR UPDATE SKIP LOCKED
[mssql]
  SELECT: SELECT [u].[id], STRING_AGG([u].[name], @p1) AS [names] FROM [users] AS [u] WITH (UPDLOCK, ROWLOCK, READPAST) WHERE LOWER([u].[email]) LIKE LOWER(@p2) GROUP BY [u].[id] HAVING COUNT(*) > @p3 ORDER BY [u].[id] DESC OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY
[oracle]
  SELECT: SELECT "u"."id", LISTAGG("u"."name", :1) WITHIN GROUP (ORDER BY "u"."name") AS "names" FROM "users" AS "u" WHERE LOWER("u"."email") LIKE LOWER(:2) GROUP BY "u"."id" HAVING COUNT(*) > :3 ORDER BY "u"."id" DESC OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY FOR UPDATE SKIP LOCKED
```

## Driver Transport Notes

- **PostgreSQL (`dbPostgres`)**: Pure-`up` TCP Wire Protocol v3 supporting Startup, NUL-safe SCRAM-SHA-256 / MD5 / Cleartext authentication, Simple & Extended Query, `COPY`, and `LISTEN`/`NOTIFY` with zero `libpq` dependency.
- **MySQL 8 / MariaDB (`dbMysql`, `dbMariaDb`)**: Pure-`up` TCP Wire Protocol supporting Handshake v10, `caching_sha2_password` fast-auth, `mysql_native_password`, and `COM_QUERY`.
- **SQLite 3 (`dbSqlite`)**: Lazy `@c.extern` loader resolving `libsqlite3.so.0` (Linux), `libsqlite3.dylib` (macOS), and `winsqlite3.dll` (Windows) with WAL, native prepared-statement LRU cache, zero-copy `RowReader`, and `StmtBinder`.
- **CockroachDB (`dbCockroach`)**: Uses PostgreSQL Wire v3 plus automatic retry on `SQLSTATE 40001` serializable transaction conflicts.

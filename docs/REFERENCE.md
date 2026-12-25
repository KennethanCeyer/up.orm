# up.orm API Reference

Complete API reference for `up.orm` covering 1459 exported symbols across 43 modules.

## Modules

| Module | Source | Symbols | Description |
| --- | --- | ---: | --- |
| [Package Entry Point](#mod) | `src/mod.up` | 1 | Unified re-export of all up.orm subsystems and package version metadata. |
| [Core SQL Types, Values & Cursors](#types) | `src/types.up` | 98 | 12-kind SqlValue type system, granular OrmError taxonomy, ExplainPlan, IsolationLevel, LockMode, Row, ResultSet columnar cursor, ExecResult, and nested HydratedRow. |
| [Declarative Schema Metadata](#schema-meta) | `src/schema/meta.up` | 48 | TableMeta, ColumnMeta, ForeignKeyMeta, IndexMeta (standard/partial/expression), CheckMeta, RelationMeta, and schema namespace descriptors. |
| [Compile-Time @ Annotation Reflection & Validation](#schema-reflect) | `src/schema/reflect.up` | 18 | Compile-time @table/@column/@id/@deletedAt/@version/@relation reflection via reflect plus SchemaValidationResult rules. |
| [SchemaRegistry & Field Encryption](#schema-registry) | `src/schema/registry.up` | 13 | Central SchemaRegistry, ChaCha20-Poly1305 AEAD @encrypted field sealing/unsealing, and insert/update value normalization. |
| [SQL Expression AST & JSON/JSONB Combinators](#query-expr) | `src/query/expr.up` | 90 | Compositional Expr AST, binary/unary/aggregate builders, COUNT(DISTINCT), FILTER (WHERE), and dialect-portable JSON/JSONB (->, ->>, @>) helpers. |
| [CTEs, JOIN Specs & Window Functions](#query-cte-window) | `src/query/cte_window.up` | 18 | JoinSpec, OrderSpec, CteSpec, IncludeSpec, SetOpSpec, and analytical Window function builders (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM, AVG). |
| [SELECT QuerySpec IR, Fluent QueryBuilder & UpQueryProvider](#query-select) | `src/query/select.up` | 64 | Dialect-agnostic QuerySpec IR, derived-table subqueries, forward/backward keyset cursor pagination, soft-delete scopes, set operations, and UpQueryProvider. |
| [Fluent DML Mutation Builders](#query-mutation) | `src/query/mutation.up` | 27 | Dialect-agnostic InsertBuilder, UpsertBuilder, UpdateBuilder, and DeleteBuilder specifications. |
| [In-Memory Expression & Aggregate Evaluator](#query-eval) | `src/query/eval.up` | 8 | Pure-up SQL expression, LIKE/ILIKE, JSON/JSONB containment, and aggregate group evaluator powering MemoryDriver and upquery parity tests. |
| [Native upquery SQL Pushdown](#upquery) | `src/upquery.up` | 34 | First-class @upqueryProvider SQL pushdown compiler lowering native up v0.4.2 upquery clauses into parameterized multi-dialect DbQuery pipelines. |
| [SQL Dialect Compiler Core (SELECT, JSON/JSONB & DDL)](#dialect) | `src/dialect.up` | 52 | Abstract SqlDialect base class compiling parameterized SELECT, CTE, Derived Tables, JOIN, Window, Subquery, Set Ops, JSON/JSONB, EXPLAIN, and DDL. |
| [SQL Dialect DML Compiler (INSERT, UPSERT/MERGE, UPDATE, DELETE)](#dialect-dml) | `src/dialect_dml.up` | 10 | Portable multi-row INSERT, ON CONFLICT / ON DUPLICATE KEY UPDATE / MERGE INTO upserts, UPDATE, DELETE, and mutation builder compilers. |
| [SQLite 3 Dialect](#dialects-sqlite) | `src/dialects/sqlite.up` | 14 | SQLite 3 SQL dialect (? placeholders, double-quote escaping, ON CONFLICT, RETURNING, JSON1, EXPLAIN QUERY PLAN). |
| [PostgreSQL Dialect](#dialects-postgres) | `src/dialects/postgres.up` | 12 | PostgreSQL SQL dialect ($1..$n placeholders, DISTINCT ON, ON CONFLICT, RETURNING, JSONB #>>, SKIP LOCKED, EXPLAIN ANALYZE). |
| [MySQL 8 & MariaDB Dialects](#dialects-mysql) | `src/dialects/mysql.up` | 17 | MySQL 8 and MariaDB SQL dialects (? placeholders, backtick quoting, ON DUPLICATE KEY UPDATE, MariaDB RETURNING). |
| [Microsoft SQL Server Dialect](#dialects-mssql) | `src/dialects/mssql.up` | 20 | T-SQL dialect ([ident] quoting, @p1..@pn parameters, OFFSET/FETCH, OUTPUT INSERTED, MERGE INTO, UPDLOCK/READPAST). |
| [Oracle Database Dialect](#dialects-oracle) | `src/dialects/oracle.up` | 14 | Oracle SQL dialect (:1..:n placeholders, FETCH FIRST, MERGE INTO, MINUS, IDENTITY/NUMBER/VARCHAR2/CLOB/RAW). |
| [DuckDB, CockroachDB, LibSQL & Memory Dialects](#dialects-extras) | `src/dialects/extras.up` | 22 | OLAP DuckDB, CockroachDB, LibSQL/Turso, and Pure-up Memory SQL dialects plus unified dialectFor factory. |
| [Driver Contract, RowReader, StmtBinder & DSN Parser](#driver) | `src/driver.up` | 53 | Abstract DbDriver interface, zero-copy RowReader, zero-boxing StmtBinder, statement cache invalidation, and URI DSN parser. |
| [Pure-up In-Memory Driver](#drivers-memory) | `src/drivers/memory.up` | 42 | Zero-dependency in-memory relational engine with JOIN, GROUP BY, HAVING, Window, CTE, Subquery, Set Ops, composite constraints, and Savepoints. |
| [Native SQLite 3 C-ABI Driver](#drivers-sqlite) | `src/drivers/sqlite.up` | 88 | Lazy @c.extern SQLite 3 driver across Linux, macOS, and Windows with WAL, PRAGMA foreign_keys, native prepared-statement LRU cache, zero-copy RowReader, and StmtBinder. |
| [SQLite 3 FTS5 Full-Text Search & PRAGMA Helpers](#drivers-sqlite-fts) | `src/drivers/sqlite_fts.up` | 6 | Parameterized SQLite FTS5 virtual table creation, BM25 relevance search, index rebuild, and WAL/foreign_keys introspection helpers. |
| [PostgreSQL Wire Protocol v3 Codec & SCRAM-SHA-256](#drivers-pg-wire) | `src/drivers/pg_wire.up` | 42 | Low-level PostgreSQL v3 message framing, Parse/Bind/Execute/Close encoders, COPY framing, FIPS 180-4 SHA-256/HMAC/PBKDF2 SCRAM auth, and decoders. |
| [PostgreSQL Wire Protocol v3 Driver](#drivers-postgres) | `src/drivers/postgres.up` | 21 | Pure-up TCP Wire Protocol v3 driver with SCRAM-SHA-256 auth, server-side prepared-statement cache, COPY FROM/TO bulk streaming, and LISTEN/NOTIFY. |
| [MySQL 8 / MariaDB Wire Protocol Driver](#drivers-mysql) | `src/drivers/mysql.up` | 40 | Pure-up TCP Wire Protocol driver supporting Handshake v10, caching_sha2_password fast-auth, mysql_native_password, COM_PING, and COM_QUERY. |
| [MSSQL TDS / ODBC Driver](#drivers-mssql) | `src/drivers/mssql.up` | 35 | Microsoft SQL Server TDS 7.4 packet framing utilities and lazy @c.extern ODBC driver. |
| [Oracle EZConnect / ODPI-C Driver](#drivers-oracle) | `src/drivers/oracle.up` | 24 | Oracle EZConnect URI builder and lazy @c.extern ODPI-C / OCI driver. |
| [DuckDB, CockroachDB & LibSQL Drivers](#drivers-duckdb) | `src/drivers/duckdb.up` | 40 | DuckDB @c.extern OLAP driver, CockroachDB driver with SQLSTATE 40001 serializable retry, and LibSQL/Turso driver. |
| [Query Timeouts, EXPLAIN & Error Diagnostics](#db-observability) | `src/db/observability.up` | 5 | Per-query timeout enforcement, EXPLAIN / EXPLAIN ANALYZE plan inspection, and actionable SQL diagnostic error enrichment. |
| [Database Client Core & Soft/Hard Delete](#db-client) | `src/db/client.up` | 47 | High-level Database facade unifying replica routing, schema sync, query execution, fast PK lookups, raw SQL escape hatches, and soft/hard/force delete. |
| [Multi-Database Constructors](#db-open) | `src/db/open.up` | 11 | Ergonomic constructors for Memory, SQLite, PostgreSQL, MySQL, MariaDB, MSSQL, Oracle, DuckDB, CockroachDB, LibSQL, and custom DbDriver instances. |
| [RAII Transactions, Savepoints & Backoff Retry](#db-tx) | `src/db/tx.up` | 22 | RAII Transaction and SavepointScope guards with isolation levels and exponential-backoff deadlock / SQLSTATE 40001 / optimistic-lock retry. |
| [CRUD, Batch Insert/Update, Upsert & Optimistic Locking](#db-mutations) | `src/db/mutations.up` | 19 | Hook-aware insert, batch insert, zero-boxing StmtBinder DML, portable upsert, optimistic-lock versioned updates, and atomic batchUpdate. |
| [Relation Preloader (Batch IN & JOIN) & Nested Writes](#db-preload) | `src/db/preload.up` | 12 | N+1-free hasOne/hasMany/belongsTo/manyToMany preloader (Batch IN and single-query LEFT JOIN strategies), multi-level dot paths, and atomic createWithRelations/upsertWithRelations. |
| [Fluent DbQuery, QueryableTable, CursorPage, CursorStream & PreparedQuery](#db-query-handle) | `src/db/query_handle.up` | 147 | Fluent DbQuery and bound QueryableTable (db.table(...).join(...).select(...).execOne()) executors, keyset CursorPage pagination, CursorStream, eachChunk, and PreparedQuery. |
| [Connection Pool, Statement LRU & Replica Router](#pool) | `src/pool.up` | 31 | upflow-safe ConnectionPool with RAII PoolLease, proactive healthCheckAll, idle eviction, PreparedStmtLru cache, and read/write ReplicaRouter. |
| [Lifecycle Hooks, Slow-Query Tracing & Masked Logger](#hooks) | `src/hooks.up` | 43 | before/after Insert/Update/Delete hooks with cancellation plus structured JSON QueryLogger with slow-query callbacks and automatic sensitive parameter masking. |
| [Schema Snapshots & O(T) AST Diff Engine](#migrations-graph) | `src/migrations/graph.up` | 32 | Normalized SchemaGraph (JSON/TOML) and O(T) merge AST Diff engine with rename detection, destructive safety guards, and Expand-Contract guidance. |
| [All-Dialect UP/DOWN DDL Compiler & Checksums](#migrations-ddl) | `src/migrations/ddl.up` | 13 | Multi-dialect UP/DOWN DDL compiler (including SQLite 12-step table recreation and PostgreSQL CONCURRENTLY), destructive SQL detection, and SHA-256 checksums. |
| [Live Introspection, .up Codegen & ERD Exporters](#migrations-introspect) | `src/migrations/introspect.up` | 7 | Live database schema introspection into SchemaGraph, idiomatic .up model reverse-engineering, and Mermaid/Graphviz DOT ERD exporters. |
| [Migrator, Distributed Lock, Dry-Run & Auto diffSchema](#migrations-migrator) | `src/migrations/migrator.up` | 45 | Versioned Migrator with SHA-256 tamper detection, distributed locking, dry-run SQL previews, rollback/squash, and auto diffSchema migration generation. |
| [Testing Toolkit (Sandbox, Factories, QuerySpy, Faults)](#testing-toolkit) | `src/testing/toolkit.up` | 54 | Zero-setup inMemoryDb, IsolatedTx rollback sandbox, deterministic ModelFactory/Seeder/Fixtures, QuerySpy + N+1 detector, Fault Injection, and Migration Roundtrip tester. |

<a id="mod"></a>
## Package Entry Point

Unified re-export of all up.orm subsystems and package version metadata.

### `upOrmVersion`

```up
func upOrmVersion() -> str
```

Return the current semantic version string of the up.orm package.

Returns: Package version string (for example "0.1.0").

<a id="types"></a>
## Core SQL Types, Values & Cursors

12-kind SqlValue type system, granular OrmError taxonomy, ExplainPlan, IsolationLevel, LockMode, Row, ResultSet columnar cursor, ExecResult, and nested HydratedRow.

### `SqlType`

```up
enum SqlType
```

Discriminant for SQL column and parameter value types supported across all dialects.

### `sqlTypeName`

```up
func sqlTypeName(kind: int) -> str
```

Return the canonical name of a SqlType variant.

Parameters:
- `kind`: SqlType enum value.

Returns: Human-readable type name string.

### `OrmErrorKind`

```up
enum OrmErrorKind
```

Structured ORM error category codes.

### `ormErrorCode`

```up
func ormErrorCode(kind: int) -> int
```

Return the numeric exit/error code for an OrmErrorKind variant.

Parameters:
- `kind`: OrmErrorKind enum value.

Returns: Stable error code starting at 1000.

### `ormErrorKindName`

```up
func ormErrorKindName(kind: int) -> str
```

Return a human-readable label for an OrmErrorKind variant.

Parameters:
- `kind`: OrmErrorKind enum value.

Returns: Canonical error category label.

### `classifyConstraintError`

```up
func classifyConstraintError(msg: str, sqlState: str = "") -> int
```

Classify a database driver error message and optional SQLSTATE into a granular OrmErrorKind constraint or query error.

Parameters:
- `msg`: Driver error message text.
- `sqlState`: Optional ANSI SQLSTATE code (for example "23505", "23503", "23502", "23514").

Returns: Specific OrmErrorKind variant (`UniqueViolation`, `ForeignKeyViolation`, `NotNullViolation`, `CheckViolation`, `Constraint`, or `Query`).

### `OrmError`

```up
class OrmError
```

Rich structured error context produced by ORM operations, including SQL snippet, bind caret, and fix hint.

Fields:
- `kind: int`
- `message: str`
- `sqlState: str`
- `sql: str`
- `detail: str`
- `hint: str`
- `position: int`
- `expectedParams: int`
- `actualParams: int`
- `kind: int,`
- `message: str,`

### `OrmError.init`

```up
func OrmError.init(kind: int, message: str, sqlState: str = "", sql: str = "", detail: str = "", hint: str = "", position: int = -1, expectedParams: int = -1, actualParams: int = -1) -> OrmError
```

Create a new OrmError descriptor.

Parameters:
- `kind`: OrmErrorKind variant.
- `message`: Primary human-readable error message.
- `sqlState`: Optional ANSI SQLSTATE code (for example "23505" or "40001").
- `sql`: Optional SQL statement associated with the failure.
- `detail`: Optional additional diagnostic detail.
- `hint`: Optional actionable fix suggestion.
- `position`: Optional zero-based byte offset inside `sql` for caret annotation (-1 if unset).
- `expectedParams`: Expected bind parameter count (-1 if not a bind mismatch).
- `actualParams`: Actual bind parameter count supplied (-1 if not a bind mismatch).

### `OrmError.formatDiagnostic`

```up
func OrmError.formatDiagnostic() -> str
```

Format the error into a multi-line developer diagnostic including SQL snippet, caret marker, binding counts, and fix hint.

Returns: Rich human-readable diagnostic text.

### `OrmError.format`

```up
func OrmError.format() -> str
```

Format the error into a diagnostic string suitable for thrown runtime Errors.

Returns: Formatted error string including category, SQLSTATE, SQL snippet, and fix hint.

### `OrmError.toError`

```up
func OrmError.toError() -> Error
```

Convert this OrmError into a throwable runtime Error.

Returns: Runtime Error carrying the formatted message and stable code.

### `ormErr`

```up
func ormErr(kind: int, message: str, sqlState: str = "", sql: str = "") -> Error
```

Build a throwable runtime Error from an OrmErrorKind and message.

Parameters:
- `kind`: OrmErrorKind variant.
- `message`: Primary error message.
- `sqlState`: Optional ANSI SQLSTATE code.
- `sql`: Optional SQL text for diagnostics.

Returns: Runtime Error ready to be thrown.

### `ormDiagnosticErr`

```up
func ormDiagnosticErr(kind: int, message: str, sql: str = "", hint: str = "", position: int = -1, expectedParams: int = -1, actualParams: int = -1, sqlState: str = "") -> Error
```

Build a rich diagnostic runtime Error including SQL snippet, caret offset, parameter counts, and actionable fix hint.

Parameters:
- `kind`: OrmErrorKind variant.
- `message`: Primary error message.
- `sql`: SQL statement associated with the error.
- `hint`: Recommended fix hint for developers.
- `position`: Byte offset inside `sql` where the issue occurs (-1 if unavailable).
- `expectedParams`: Expected bind count (-1 if not applicable).
- `actualParams`: Actual bind count (-1 if not applicable).
- `sqlState`: Optional ANSI SQLSTATE code.

Returns: Throwable runtime Error carrying formatted diagnostic context.

### `findSqlPlaceholderPositions`

```up
func findSqlPlaceholderPositions(sql: str) -> List<int>
```

Locate byte offsets of all unquoted SQL parameter placeholders (`?`, `$1`, `@p1`, `:1`), skipping literals and comments.

Parameters:
- `sql`: SQL text to inspect.

Returns: Ordered list of byte offsets for each placeholder token.

### `validateParamBindings`

```up
func validateParamBindings(sql: str, params: List<SqlValue>) -> nil
```

Validate that the number of bound parameters matches the SQL placeholders, throwing BindMismatchError with caret and fix hint on mismatch.

Parameters:
- `sql`: Parameterized SQL statement.
- `params`: Bound SqlValue list.

### `IsolationLevel`

```up
enum IsolationLevel
```

SQL transaction isolation levels supported across dialects.

### `isolationLevelSql`

```up
func isolationLevelSql(level: int) -> str
```

Return the ANSI SQL isolation level clause string.

Parameters:
- `level`: IsolationLevel enum value.

Returns: Standard SQL isolation level keyword phrase.

### `LockMode`

```up
enum LockMode
```

Row-level pessimistic locking modes for SELECT statements.

### `DialectKind`

```up
enum DialectKind
```

Supported SQL dialect identifiers.

### `dialectKindName`

```up
func dialectKindName(kind: int) -> str
```

Return the lowercase canonical name of a DialectKind.

Parameters:
- `kind`: DialectKind enum value.

Returns: Lowercase dialect name string.

### `SqlValue`

```up
class SqlValue
```

Zero-GC discriminated SQL value container for safe parameter binding and row hydration.

Fields:
- `kind: int`
- `boolVal: bool`
- `intVal: int`
- `floatVal: float`
- `strVal: str`
- `blobVal: Bytes?`

### `SqlValue.init`

```up
func SqlValue.init(kind: int, boolVal: bool, intVal: int, floatVal: float, strVal: str, blobVal: Bytes? = nil) -> SqlValue
```

Construct a SqlValue with explicit storage slots (prefer sqlNull/sqlInt/sqlStr factories).

Parameters:
- `kind`: SqlType enum discriminant.
- `boolVal`: Boolean payload when kind == SqlType.Bool.
- `intVal`: Integer payload when kind == SqlType.Int64.
- `floatVal`: Float payload when kind == SqlType.Float64.
- `strVal`: String payload for text, decimal, temporal, uuid, or json values.
- `blobVal`: Optional binary payload when kind == SqlType.Bytes (nil avoids dummy allocations).

### `SqlValue.isNull`

```up
func SqlValue.isNull() -> bool
```

Return true when this value represents SQL NULL.

Returns: True if kind == SqlType.Null.

### `SqlValue.asInt`

```up
func SqlValue.asInt() -> int
```

Extract an integer value, coercing booleans or numeric strings when possible.

Returns: 64-bit integer value.

### `SqlValue.asOptInt`

```up
func SqlValue.asOptInt() -> int?
```

Extract an optional integer value, returning nil for SQL NULL.

Returns: Optional 64-bit integer.

### `SqlValue.asFloat`

```up
func SqlValue.asFloat() -> float
```

Extract a 64-bit floating-point value, coercing integers or numeric strings.

Returns: 64-bit floating-point value.

### `SqlValue.asOptFloat`

```up
func SqlValue.asOptFloat() -> float?
```

Extract an optional floating-point value, returning nil for SQL NULL.

Returns: Optional 64-bit float.

### `SqlValue.asBool`

```up
func SqlValue.asBool() -> bool
```

Extract a boolean value, accepting SQL booleans, integer 0/1, or "true"/"false"/"t"/"f".

Returns: Boolean value.

### `SqlValue.asOptBool`

```up
func SqlValue.asOptBool() -> bool?
```

Extract an optional boolean value, returning nil for SQL NULL.

Returns: Optional boolean.

### `SqlValue.asStr`

```up
func SqlValue.asStr() -> str
```

Extract a UTF-8 string representation of any non-NULL SQL value.

Returns: String value.

### `SqlValue.asOptStr`

```up
func SqlValue.asOptStr() -> str?
```

Extract an optional string value, returning nil for SQL NULL.

Returns: Optional string.

### `SqlValue.asBytes`

```up
func SqlValue.asBytes() -> Bytes
```

Extract raw binary bytes for BLOB/BYTEA values (or UTF-8 bytes for strings).

Returns: Bytes buffer.

### `SqlValue.asOptBytes`

```up
func SqlValue.asOptBytes() -> Bytes?
```

Extract an optional Bytes buffer, returning nil for SQL NULL.

Returns: Optional Bytes buffer.

### `SqlValue.asJson`

```up
func SqlValue.asJson() -> Json
```

Parse and return the JSON DOM representation of a JSON or string SQL value.

Returns: Parsed Json value.

### `SqlValue.toDisplay`

```up
func SqlValue.toDisplay() -> str
```

Format this value for debug display and structured query logging.

Returns: Human-readable representation of the value.

### `SqlValue.keyStr`

```up
func SqlValue.keyStr() -> str
```

Return a stable hash/grouping key string that preserves type identity.

Returns: Canonical grouping key string.

### `SqlValue.equals`

```up
func SqlValue.equals(other: SqlValue) -> bool
```

Return true when two SqlValues are equal (with int/float numeric compatibility).

Parameters:
- `other`: Value to compare against.

Returns: True when equal.

### `SqlValue.compare`

```up
func SqlValue.compare(other: SqlValue) -> int
```

Compare two SqlValues for ordering (-1, 0, or 1; NULL sorts last).

Parameters:
- `other`: Value to compare against.

Returns: -1 if this < other, 0 if equal, 1 if this > other.

### `sqlNull`

```up
func sqlNull() -> SqlValue
```

Construct a SQL NULL value.

Returns: SqlValue of kind SqlType.Null.

### `sqlBool`

```up
func sqlBool(v: bool) -> SqlValue
```

Construct a SQL boolean value.

Parameters:
- `v`: Boolean payload.

Returns: SqlValue of kind SqlType.Bool.

### `sqlInt`

```up
func sqlInt(v: int) -> SqlValue
```

Construct a SQL 64-bit integer value.

Parameters:
- `v`: Integer payload.

Returns: SqlValue of kind SqlType.Int64.

### `sqlFloat`

```up
func sqlFloat(v: float) -> SqlValue
```

Construct a SQL 64-bit floating-point value.

Parameters:
- `v`: Floating-point payload.

Returns: SqlValue of kind SqlType.Float64.

### `sqlDecimal`

```up
func sqlDecimal(v: str) -> SqlValue
```

Construct an arbitrary-precision SQL decimal value stored as a normalized string.

Parameters:
- `v`: Decimal string representation (for example "1234.56").

Returns: SqlValue of kind SqlType.Decimal.

### `sqlStr`

```up
func sqlStr(v: str) -> SqlValue
```

Construct a SQL UTF-8 text value.

Parameters:
- `v`: String payload.

Returns: SqlValue of kind SqlType.Str.

### `sqlBytes`

```up
func sqlBytes(v: Bytes) -> SqlValue
```

Construct a SQL binary BLOB/BYTEA value.

Parameters:
- `v`: Bytes payload.

Returns: SqlValue of kind SqlType.Bytes.

### `sqlDate`

```up
func sqlDate(v: str) -> SqlValue
```

Construct a SQL ISO-8601 date value ("YYYY-MM-DD").

Parameters:
- `v`: ISO-8601 date string.

Returns: SqlValue of kind SqlType.Date.

### `sqlTime`

```up
func sqlTime(v: str) -> SqlValue
```

Construct a SQL ISO-8601 time value ("HH:MM:SS").

Parameters:
- `v`: ISO-8601 time string.

Returns: SqlValue of kind SqlType.Time.

### `sqlTimestamp`

```up
func sqlTimestamp(v: str) -> SqlValue
```

Construct a SQL timezone-aware timestamp value (RFC 3339 / ISO-8601).

Parameters:
- `v`: ISO-8601 timestamp string.

Returns: SqlValue of kind SqlType.TimestampTz.

### `sqlUuid`

```up
func sqlUuid(v: str) -> SqlValue
```

Construct a SQL UUID value.

Parameters:
- `v`: Canonical UUID string.

Returns: SqlValue of kind SqlType.Uuid.

### `sqlJson`

```up
func sqlJson(v: str) -> SqlValue
```

Construct a SQL JSON/JSONB value from serialized JSON text.

Parameters:
- `v`: Valid JSON text string.

Returns: SqlValue of kind SqlType.Json.

### `sqlOptInt`

```up
func sqlOptInt(v: int?) -> SqlValue
```

Construct a SQL value from an optional int (nil becomes SQL NULL).

Parameters:
- `v`: Optional integer.

Returns: SqlValue of kind Int64 or Null.

### `sqlOptFloat`

```up
func sqlOptFloat(v: float?) -> SqlValue
```

Construct a SQL value from an optional float (nil becomes SQL NULL).

Parameters:
- `v`: Optional float.

Returns: SqlValue of kind Float64 or Null.

### `sqlOptStr`

```up
func sqlOptStr(v: str?) -> SqlValue
```

Construct a SQL value from an optional string (nil becomes SQL NULL).

Parameters:
- `v`: Optional string.

Returns: SqlValue of kind Str or Null.

### `sqlOptBool`

```up
func sqlOptBool(v: bool?) -> SqlValue
```

Construct a SQL value from an optional boolean (nil becomes SQL NULL).

Parameters:
- `v`: Optional boolean.

Returns: SqlValue of kind Bool or Null.

### `Row`

```up
class Row
```

Zero-copy indexed database row sharing column offsets across a ResultSet.

Fields:
- `columns: List<str>`
- `colIndex: Map<str, int>`
- `values: List<SqlValue>`

### `Row.init`

```up
func Row.init(columns: List<str>, colIndex: Map<str, int>, values: List<SqlValue>) -> Row
```

Create a new Row bound to column metadata and value list.

Parameters:
- `columns`: Ordered column names.
- `colIndex`: Mapping from column name (and lowercase alias) to column offset.
- `values`: Ordered SqlValue slots matching columns.

### `Row.len`

```up
func Row.len() -> int
```

Return the number of columns in this row.

Returns: Column count.

### `Row.has`

```up
func Row.has(col: str) -> bool
```

Check whether a column name exists in this row (case-insensitive fallback).

Parameters:
- `col`: Column name.

Returns: True if present.

### `Row.offsetOf`

```up
func Row.offsetOf(col: str) -> int
```

Resolve the zero-based offset for a column name, or -1 if absent.

Parameters:
- `col`: Column name.

Returns: Column offset or -1.

### `Row.at`

```up
func Row.at(idx: int) -> SqlValue
```

Read a SqlValue by zero-based column position.

Parameters:
- `idx`: Zero-based column index.

Returns: SqlValue at the given index.

### `Row.get`

```up
func Row.get(col: str) -> SqlValue
```

Read a SqlValue by column name.

Parameters:
- `col`: Column name.

Returns: SqlValue for the named column.

### `Row.isNull`

```up
func Row.isNull(col: str) -> bool
```

Check whether the named column is SQL NULL.

Parameters:
- `col`: Column name.

Returns: True when column value is NULL.

### `Row.getInt`

```up
func Row.getInt(col: str) -> int
```

Read a non-null integer column.

Parameters:
- `col`: Column name.

Returns: 64-bit integer value.

### `Row.getOptInt`

```up
func Row.getOptInt(col: str) -> int?
```

Read an optional integer column.

Parameters:
- `col`: Column name.

Returns: Optional 64-bit integer.

### `Row.getFloat`

```up
func Row.getFloat(col: str) -> float
```

Read a non-null floating-point column.

Parameters:
- `col`: Column name.

Returns: 64-bit float value.

### `Row.getOptFloat`

```up
func Row.getOptFloat(col: str) -> float?
```

Read an optional floating-point column.

Parameters:
- `col`: Column name.

Returns: Optional 64-bit float.

### `Row.getBool`

```up
func Row.getBool(col: str) -> bool
```

Read a non-null boolean column.

Parameters:
- `col`: Column name.

Returns: Boolean value.

### `Row.getOptBool`

```up
func Row.getOptBool(col: str) -> bool?
```

Read an optional boolean column.

Parameters:
- `col`: Column name.

Returns: Optional boolean.

### `Row.getStr`

```up
func Row.getStr(col: str) -> str
```

Read a non-null string column.

Parameters:
- `col`: Column name.

Returns: String value.

### `Row.getOptStr`

```up
func Row.getOptStr(col: str) -> str?
```

Read an optional string column.

Parameters:
- `col`: Column name.

Returns: Optional string.

### `Row.getBytes`

```up
func Row.getBytes(col: str) -> Bytes
```

Read a non-null binary Bytes column.

Parameters:
- `col`: Column name.

Returns: Bytes payload.

### `Row.getOptBytes`

```up
func Row.getOptBytes(col: str) -> Bytes?
```

Read an optional binary Bytes column.

Parameters:
- `col`: Column name.

Returns: Optional Bytes payload.

### `Row.getJson`

```up
func Row.getJson(col: str) -> Json
```

Read and parse a JSON column.

Parameters:
- `col`: Column name.

Returns: Parsed Json DOM.

### `Row.toMap`

```up
func Row.toMap() -> Map<str, SqlValue>
```

Materialize this row into a Map<str, SqlValue>.

Returns: Map keyed by column name.

### `buildColIndex`

```up
func buildColIndex(columns: List<str>) -> Map<str, int>
```

Build a shared column-offset lookup table from an ordered column list.

Parameters:
- `columns`: Ordered column names.

Returns: Map from exact and lowercase column names to zero-based indices.

### `ResultSet`

```up
class ResultSet
```

Row and columnar cursor over the output of a SQL query.

Fields:
- `columns: List<str>`
- `colIndex: Map<str, int>`
- `rows: List<Row>`
- `affectedRows: int`
- `lastInsertId: int`
- `cursorIndex: int`
- `columns: List<str>,`
- `rawRows: List<List<SqlValue>>,`

### `ResultSet.init`

```up
func ResultSet.init(columns: List<str>, rawRows: List<List<SqlValue>>, affectedRows: int = 0, lastInsertId: int = 0, prebuiltColIndex: Map<str, int>? = nil) -> ResultSet
```

Construct a ResultSet from column names and raw row value lists.

Parameters:
- `columns`: Ordered column names.
- `rawRows`: Matrix of SqlValue lists (one per row).
- `affectedRows`: Affected row count when returned by DML.
- `lastInsertId`: Last generated auto-increment ID if applicable.
- `prebuiltColIndex`: Optional precomputed column-index map shared from a prepared-statement cache.

### `ResultSet.rowCount`

```up
func ResultSet.rowCount() -> int
```

Return the number of rows in this ResultSet.

Returns: Row count.

### `ResultSet.isEmpty`

```up
func ResultSet.isEmpty() -> bool
```

Return true when the ResultSet contains no rows.

Returns: True if empty.

### `ResultSet.next`

```up
func ResultSet.next() -> Row?
```

Advance the row cursor and return the next Row, or nil at end.

Returns: Next Row or nil.

### `ResultSet.reset`

```up
func ResultSet.reset() -> nil
```

Reset the row cursor back to the first row.

### `ResultSet.first`

```up
func ResultSet.first() -> Row?
```

Return the first row or nil if the ResultSet is empty.

Returns: First Row or nil.

### `ResultSet.one`

```up
func ResultSet.one() -> Row
```

Return the single row in this ResultSet, throwing NotFoundError if empty.

Returns: First and expected only Row.

### `ResultSet.columnValues`

```up
func ResultSet.columnValues(col: str) -> List<SqlValue>
```

Extract an entire column as a contiguous list of SqlValues (columnar view).

Parameters:
- `col`: Column name.

Returns: List of SqlValues across all rows for that column.

### `emptyResultSet`

```up
func emptyResultSet() -> ResultSet
```

Construct an empty ResultSet.

Returns: Empty ResultSet with zero columns and zero rows.

### `ExecResult`

```up
class ExecResult
```

Result metadata from a DML execution (INSERT, UPDATE, DELETE, DDL).

Fields:
- `affectedRows: int`
- `lastInsertId: int`
- `returning: ResultSet`

### `ExecResult.init`

```up
func ExecResult.init(affectedRows: int, lastInsertId: int, returning: ResultSet) -> ExecResult
```

Create an ExecResult summary.

Parameters:
- `affectedRows`: Number of rows modified.
- `lastInsertId`: Last generated integer primary key (0 if unavailable).
- `returning`: Optional ResultSet from RETURNING / OUTPUT clauses.

### `HydratedRow`

```up
class HydratedRow
```

Parent row hydrated together with eagerly loaded relation rows (supports 1-level and multi-level nested relations).

Fields:
- `row: Row`
- `relations: Map<str, List<Row>>`
- `nested: Map<str, List<HydratedRow>>`

### `HydratedRow.init`

```up
func HydratedRow.init(row: Row) -> HydratedRow
```

Construct a HydratedRow wrapping a parent Row.

Parameters:
- `row`: Primary entity row.

### `HydratedRow.setRelation`

```up
func HydratedRow.setRelation(name: str, children: List<Row>) -> nil
```

Attach a list of related child rows under a relation name.

Parameters:
- `name`: Relation name.
- `children`: Related rows.

### `HydratedRow.setNestedRelation`

```up
func HydratedRow.setNestedRelation(name: str, children: List<HydratedRow>) -> nil
```

Attach a list of nested HydratedRow children under a relation name (used by multi-level dot-path preloads).

Parameters:
- `name`: Relation name.
- `children`: Related HydratedRow objects (each carrying its own child relations).

### `HydratedRow.relation`

```up
func HydratedRow.relation(name: str) -> List<Row>
```

Fetch eagerly loaded related rows by relation name (empty list if none).

Parameters:
- `name`: Relation name.

Returns: List of related rows.

### `HydratedRow.nestedRelation`

```up
func HydratedRow.nestedRelation(name: str) -> List<HydratedRow>
```

Fetch eagerly loaded nested HydratedRow children by relation name (empty list if none).

Parameters:
- `name`: Relation name.

Returns: List of HydratedRow children.

### `ExplainPlan`

```up
class ExplainPlan
```

Structured SQL execution plan returned by `query.explain()`, `query.explainAnalyze()`, and `db.explainRaw()`.

Fields:
- `sql: str`
- `explainSql: str`
- `dialect: str`
- `analyzed: bool`
- `durationUs: int`
- `lines: List<str>`
- `rows: ResultSet`
- `sql: str,`
- `explainSql: str,`
- `dialect: str,`
- `analyzed: bool,`
- `durationUs: int,`
- `lines: List<str>,`

### `ExplainPlan.init`

```up
func ExplainPlan.init(sql: str, explainSql: str, dialect: str, analyzed: bool, durationUs: int, lines: List<str>, rows: ResultSet = emptyResultSet()) -> ExplainPlan
```

Create an ExplainPlan summary for a compiled query.

Parameters:
- `sql`: Original compiled SQL query.
- `explainSql`: Dialect EXPLAIN / EXPLAIN QUERY PLAN / EXPLAIN ANALYZE statement executed.
- `dialect`: Active dialect name.
- `analyzed`: True when `EXPLAIN ANALYZE` (with live execution timing) was run.
- `durationUs`: Measured execution duration in microseconds.
- `lines`: Human-readable execution plan lines.
- `rows`: Raw ResultSet returned by the database planner.

### `ExplainPlan.usesFullTableScan`

```up
func ExplainPlan.usesFullTableScan() -> bool
```

Return true when any plan step performs a full table / sequential scan without an index.

Returns: True if a full scan is detected.

### `ExplainPlan.usesIndex`

```up
func ExplainPlan.usesIndex() -> bool
```

Return true when any plan step leverages an index lookup or primary-key search.

Returns: True if index usage is detected.

### `ExplainPlan.summary`

```up
func ExplainPlan.summary() -> str
```

Format the execution plan as a multi-line human-readable report.

Returns: Formatted plan report including dialect, mode, timing, and plan steps.

<a id="schema-meta"></a>
## Declarative Schema Metadata

TableMeta, ColumnMeta, ForeignKeyMeta, IndexMeta (standard/partial/expression), CheckMeta, RelationMeta, and schema namespace descriptors.

### `camelToSnake`

```up
func camelToSnake(name: str) -> str
```

Convert a camelCase or PascalCase identifier into snake_case for SQL naming conventions.

Parameters:
- `name`: Source identifier (for example "createdAt" or "UserProfile").

Returns: Normalized snake_case identifier (for example "created_at" or "user_profile").

### `upTypeToSqlType`

```up
func upTypeToSqlType(upType: str) -> int
```

Map an `up` language field type string into a canonical SqlType variant.

Parameters:
- `upType`: Field type string reported by reflect (for example "int", "str?", "Bytes").

Returns: SqlType enum value.

### `upTypeIsOptional`

```up
func upTypeIsOptional(upType: str) -> bool
```

Return true if an `up` type string is optional (ends with "?").

Parameters:
- `upType`: Field type string.

Returns: True when optional.

### `ForeignKeyMeta`

```up
class ForeignKeyMeta
```

Foreign key constraint metadata attached to a column or table (supports single and composite foreign keys).

Fields:
- `column: str`
- `refTable: str`
- `refColumn: str`
- `columns: List<str>`
- `refColumns: List<str>`
- `onDelete: str`
- `onUpdate: str`
- `column: str,`
- `refTable: str,`
- `refColumn: str,`

### `ForeignKeyMeta.init`

```up
func ForeignKeyMeta.init(column: str, refTable: str, refColumn: str, onDelete: str = "RESTRICT", onUpdate: str = "RESTRICT", columns: List<str> = List<str>(), refColumns: List<str> = List<str>()) -> ForeignKeyMeta
```

Create a ForeignKeyMeta descriptor.

Parameters:
- `column`: Local column name (first column for composite foreign keys).
- `refTable`: Referenced parent table name.
- `refColumn`: Referenced parent column name (first column for composite foreign keys).
- `onDelete`: Referential action on delete (for example "CASCADE", "SET NULL", "RESTRICT", "NO ACTION").
- `onUpdate`: Referential action on update (for example "RESTRICT", "CASCADE").
- `columns`: Optional explicit list of local columns for composite foreign keys.
- `refColumns`: Optional explicit list of referenced columns for composite foreign keys.

### `ForeignKeyMeta.isComposite`

```up
func ForeignKeyMeta.isComposite() -> bool
```

Return true when this foreign key spans more than one column.

Returns: True for composite foreign keys.

### `IndexMeta`

```up
class IndexMeta
```

Index definition attached to a table schema (supports standard, unique, partial, and expression indexes).

Fields:
- `name: str`
- `columns: List<str>`
- `unique: bool`
- `whereClause: str`
- `isExpression: bool`
- `name: str,`
- `columns: List<str>,`

### `IndexMeta.init`

```up
func IndexMeta.init(name: str, columns: List<str>, unique: bool = false, whereClause: str = "", isExpression: bool = false) -> IndexMeta
```

Create an IndexMeta descriptor.

Parameters:
- `name`: Index name.
- `columns`: Ordered list of indexed column names or SQL expressions (when `isExpression == true`).
- `unique`: True for a UNIQUE index.
- `whereClause`: Optional partial index predicate.
- `isExpression`: True when entries in `columns` are raw SQL expressions (for example `LOWER("email")`).

### `exprIndex`

```up
func exprIndex(name: str, expressions: List<str>, unique: bool = false, whereClause: str = "") -> IndexMeta
```

Construct an expression index definition (for example `LOWER("email")` or `COALESCE("nick", "name")`).

Parameters:
- `name`: Index name.
- `expressions`: Ordered SQL index expressions.
- `unique`: True for a UNIQUE expression index.
- `whereClause`: Optional partial-index WHERE predicate.

Returns: IndexMeta with `isExpression = true`.

### `RelationKind`

```up
enum RelationKind
```

Relation kind constants for declarative associations.

### `parseRelationKind`

```up
func parseRelationKind(kindStr: str) -> int
```

Parse a string relation kind ("hasMany", "belongsTo", "hasOne", "manyToMany") to RelationKind.

Parameters:
- `kindStr`: Relation kind name.

Returns: RelationKind enum value or -1 if invalid.

### `RelationMeta`

```up
class RelationMeta
```

Declarative association metadata between two tables/models.

Fields:
- `name: str`
- `kind: int`
- `targetModel: str`
- `targetTable: str`
- `localKey: str`
- `foreignKey: str`
- `throughTable: str`
- `throughLocalKey: str`
- `throughForeignKey: str`
- `name: str,`
- `kind: int,`
- `targetModel: str,`
- `targetTable: str,`
- `localKey: str,`
- `foreignKey: str,`

### `RelationMeta.init`

```up
func RelationMeta.init(name: str, kind: int, targetModel: str, targetTable: str, localKey: str, foreignKey: str, throughTable: str = "", throughLocalKey: str = "", throughForeignKey: str = "") -> RelationMeta
```

Create a RelationMeta descriptor.

Parameters:
- `name`: Logical relation name (field or association alias).
- `kind`: RelationKind enum value.
- `targetModel`: Target model class name.
- `targetTable`: Target SQL table name.
- `localKey`: Local key column name (usually "id").
- `foreignKey`: Foreign key column name on child or owner table.
- `throughTable`: Optional join table for manyToMany relations.
- `throughLocalKey`: Optional join table column referencing localKey.
- `throughForeignKey`: Optional join table column referencing target table key.

### `CheckMeta`

```up
class CheckMeta
```

Table-level or column-level CHECK constraint metadata.

Fields:
- `name: str`
- `expr: str`

### `CheckMeta.init`

```up
func CheckMeta.init(name: str, expr: str) -> CheckMeta
```

Create a CheckMeta descriptor.

Parameters:
- `name`: Constraint name.
- `expr`: SQL boolean expression enforced by the database.

### `ColumnMeta`

```up
class ColumnMeta
```

Full column schema metadata derived from model annotations or explicit builder calls.

Fields:
- `fieldName: str`
- `columnName: str`
- `upType: str`
- `sqlType: int`
- `rawSqlType: str`
- `nullable: bool`
- `isPrimaryKey: bool`
- `autoIncrement: bool`
- `isUnique: bool`
- `defaultExpr: str`
- `checkExpr: str`
- `isCreatedAt: bool`
- `isUpdatedAt: bool`
- `isSoftDelete: bool`
- `isVersion: bool`
- `isEncrypted: bool`
- `isJson: bool`
- `foreignKey: ForeignKeyMeta?`

### `ColumnMeta.init`

```up
func ColumnMeta.init(fieldName: str, columnName: str, sqlType: int, nullable: bool = false) -> ColumnMeta
```

Construct a ColumnMeta with sensible defaults.

Parameters:
- `fieldName`: Source model field name in camelCase.
- `columnName`: Target SQL column name.
- `sqlType`: Canonical SqlType variant.
- `nullable`: Whether SQL NULL is allowed.

### `ColumnMeta.primaryKey`

```up
func ColumnMeta.primaryKey(auto: bool = true) -> ColumnMeta
```

Mark this column as a primary key and return self for chaining.

Parameters:
- `auto`: True to enable auto-increment / identity / serial generation.

Returns: Self ColumnMeta.

### `ColumnMeta.unique`

```up
func ColumnMeta.unique() -> ColumnMeta
```

Mark this column as UNIQUE and return self for chaining.

Returns: Self ColumnMeta.

### `ColumnMeta.withRawType`

```up
func ColumnMeta.withRawType(sqlTypeText: str) -> ColumnMeta
```

Override the raw DDL column type (for example "VARCHAR(120)") and return self.

Parameters:
- `sqlTypeText`: Explicit DDL type clause.

Returns: Self ColumnMeta.

### `ColumnMeta.withDefault`

```up
func ColumnMeta.withDefault(expr: str) -> ColumnMeta
```

Attach a SQL default expression to this column and return self.

Parameters:
- `expr`: SQL DEFAULT expression.

Returns: Self ColumnMeta.

### `ColumnMeta.withCheck`

```up
func ColumnMeta.withCheck(expr: str) -> ColumnMeta
```

Attach a column CHECK constraint and return self.

Parameters:
- `expr`: SQL CHECK predicate.

Returns: Self ColumnMeta.

### `ColumnMeta.references`

```up
func ColumnMeta.references(refTable: str, refColumn: str, onDelete: str = "RESTRICT", onUpdate: str = "RESTRICT") -> ColumnMeta
```

Attach a foreign key reference to this column and return self.

Parameters:
- `refTable`: Referenced parent table name.
- `refColumn`: Referenced parent column name.
- `onDelete`: Delete action ("CASCADE", "SET NULL", "RESTRICT").
- `onUpdate`: Update action ("RESTRICT", "CASCADE").

Returns: Self ColumnMeta.

### `ColumnMeta.createdAt`

```up
func ColumnMeta.createdAt() -> ColumnMeta
```

Mark this column as an automatic creation timestamp (@createdAt).

Returns: Self ColumnMeta.

### `ColumnMeta.updatedAt`

```up
func ColumnMeta.updatedAt() -> ColumnMeta
```

Mark this column as an automatic update timestamp (@updatedAt).

Returns: Self ColumnMeta.

### `ColumnMeta.softDelete`

```up
func ColumnMeta.softDelete() -> ColumnMeta
```

Mark this column as a soft-delete tombstone timestamp (@softDelete / @deletedAt).

Returns: Self ColumnMeta.

### `ColumnMeta.versioned`

```up
func ColumnMeta.versioned() -> ColumnMeta
```

Mark this column as an optimistic-locking version counter (@version).

Returns: Self ColumnMeta.

### `ColumnMeta.encrypted`

```up
func ColumnMeta.encrypted() -> ColumnMeta
```

Mark this column for transparent AEAD field encryption (@encrypted).

Returns: Self ColumnMeta.

### `ColumnMeta.asJson`

```up
func ColumnMeta.asJson() -> ColumnMeta
```

Mark this column as structured JSON storage (@json).

Returns: Self ColumnMeta.

### `TableMeta`

```up
class TableMeta
```

Complete declarative table schema metadata for a model (supports schema namespaces, composite PK/FK/UNIQUE, and expression indexes).

Fields:
- `modelName: str`
- `tableName: str`
- `schemaName: str`
- `columns: List<ColumnMeta>`
- `primaryKeys: List<str>`
- `uniqueConstraints: List<List<str>>`
- `indexes: List<IndexMeta>`
- `foreignKeys: List<ForeignKeyMeta>`
- `relations: List<RelationMeta>`
- `checks: List<CheckMeta>`
- `cols: List<str>,`
- `refTable: str,`
- `refCols: List<str>,`

### `TableMeta.init`

```up
func TableMeta.init(modelName: str, tableName: str, schemaName: str = "") -> TableMeta
```

Create an empty TableMeta for a model/table pair.

Parameters:
- `modelName`: Source `up` class name (or table alias).
- `tableName`: Physical SQL table name.
- `schemaName`: Optional SQL schema namespace (for example "public", "analytics", or "dbo").

### `TableMeta.inSchema`

```up
func TableMeta.inSchema(schemaName: str) -> TableMeta
```

Assign a SQL schema namespace (for example "public" or "analytics") and return self.

Parameters:
- `schemaName`: Schema namespace name.

Returns: Self TableMeta.

### `TableMeta.qualifiedTableName`

```up
func TableMeta.qualifiedTableName() -> str
```

Return the schema-qualified table name (`schema.table` when schemaName is set, otherwise `table`).

Returns: Qualified table name string.

### `TableMeta.compositePrimaryKey`

```up
func TableMeta.compositePrimaryKey(cols: List<str>) -> TableMeta
```

Declare a composite primary key across two or more columns and return self.

Parameters:
- `cols`: Ordered physical column names forming the composite primary key.

Returns: Self TableMeta.

### `TableMeta.hasCompositePrimaryKey`

```up
func TableMeta.hasCompositePrimaryKey() -> bool
```

Return true when this table declares a multi-column composite primary key.

Returns: True when more than one column forms the primary key.

### `TableMeta.primaryKeyNames`

```up
func TableMeta.primaryKeyNames() -> List<str>
```

Return all primary key column names in declaration order (single or composite).

Returns: List of primary key column names.

### `TableMeta.addUnique`

```up
func TableMeta.addUnique(cols: List<str>) -> TableMeta
```

Add a table-level composite UNIQUE constraint across one or more columns and return self.

Parameters:
- `cols`: Ordered physical column names forming the UNIQUE constraint.

Returns: Self TableMeta.

### `TableMeta.addCompositeForeignKey`

```up
func TableMeta.addCompositeForeignKey(cols: List<str>, refTable: str, refCols: List<str>, onDelete: str = "RESTRICT", onUpdate: str = "RESTRICT") -> TableMeta
```

Add a composite foreign key referencing multiple columns on a parent table and return self.

Parameters:
- `cols`: Local column names.
- `refTable`: Referenced parent table name.
- `refCols`: Referenced parent column names.
- `onDelete`: Delete action ("CASCADE", "SET NULL", "RESTRICT", "NO ACTION").
- `onUpdate`: Update action ("RESTRICT", "CASCADE").

Returns: Self TableMeta.

### `TableMeta.addColumn`

```up
func TableMeta.addColumn(col: ColumnMeta) -> TableMeta
```

Add a ColumnMeta definition to this table and return self for chaining.

Parameters:
- `col`: ColumnMeta to append.

Returns: Self TableMeta.

### `TableMeta.addIndex`

```up
func TableMeta.addIndex(idx: IndexMeta) -> TableMeta
```

Add an IndexMeta definition to this table and return self for chaining.

Parameters:
- `idx`: IndexMeta to append.

Returns: Self TableMeta.

### `TableMeta.addRelation`

```up
func TableMeta.addRelation(rel: RelationMeta) -> TableMeta
```

Add a RelationMeta definition to this table and return self for chaining.

Parameters:
- `rel`: RelationMeta to append.

Returns: Self TableMeta.

### `TableMeta.addCheck`

```up
func TableMeta.addCheck(name: str, expr: str) -> TableMeta
```

Add a table-level CHECK constraint and return self for chaining.

Parameters:
- `name`: Constraint name.
- `expr`: SQL boolean expression.

Returns: Self TableMeta.

### `TableMeta.findColumn`

```up
func TableMeta.findColumn(name: str) -> ColumnMeta?
```

Look up a column by SQL column name or model field name.

Parameters:
- `name`: Column or field name.

Returns: Matching ColumnMeta or nil.

### `TableMeta.primaryKeyColumn`

```up
func TableMeta.primaryKeyColumn() -> ColumnMeta?
```

Return the primary key column metadata, or nil if none is declared.

Returns: Primary key ColumnMeta or nil.

### `TableMeta.versionColumn`

```up
func TableMeta.versionColumn() -> ColumnMeta?
```

Return the optimistic-locking version column if present.

Returns: Version ColumnMeta or nil.

### `TableMeta.softDeleteColumn`

```up
func TableMeta.softDeleteColumn() -> ColumnMeta?
```

Return the soft-delete column if present.

Returns: Soft-delete ColumnMeta or nil.

### `TableMeta.findRelation`

```up
func TableMeta.findRelation(name: str) -> RelationMeta?
```

Find a declared relation by name.

Parameters:
- `name`: Relation name.

Returns: RelationMeta or nil.

### `TableMeta.columnNames`

```up
func TableMeta.columnNames() -> List<str>
```

Return all physical SQL column names in declaration order.

Returns: List of SQL column names.

<a id="schema-reflect"></a>
## Compile-Time @ Annotation Reflection & Validation

Compile-time @table/@column/@id/@deletedAt/@version/@relation reflection via reflect plus SchemaValidationResult rules.

### `SchemaIssue`

```up
class SchemaIssue
```

Diagnostic issue reported by compile-time / registration-time schema validation.

Fields:
- `code: str`
- `table: str`
- `column: str`
- `message: str`

### `SchemaIssue.init`

```up
func SchemaIssue.init(code: str, table: str, column: str, message: str) -> SchemaIssue
```

Create a SchemaIssue record.

Parameters:
- `code`: Stable diagnostic code (for example "E_MISSING_PK").
- `table`: Affected table name.
- `column`: Affected column name (empty for table-level issues).
- `message`: Actionable diagnostic message.

### `SchemaIssue.format`

```up
func SchemaIssue.format() -> str
```

Format this issue as a single-line diagnostic.

Returns: Formatted string.

### `SchemaValidationResult`

```up
class SchemaValidationResult
```

Validation summary for one or more TableMeta definitions.

Fields:
- `issues: List<SchemaIssue>`

### `SchemaValidationResult.init`

```up
func SchemaValidationResult.init() -> SchemaValidationResult
```

Create an empty SchemaValidationResult.

### `SchemaValidationResult.isValid`

```up
func SchemaValidationResult.isValid() -> bool
```

Return true when zero validation issues were found.

Returns: True if schema is valid.

### `SchemaValidationResult.add`

```up
func SchemaValidationResult.add(code: str, table: str, column: str, message: str) -> nil
```

Add a diagnostic issue.

Parameters:
- `code`: Diagnostic code.
- `table`: Table name.
- `column`: Column name.
- `message`: Diagnostic explanation.

### `SchemaValidationResult.assertValid`

```up
func SchemaValidationResult.assertValid() -> nil
```

Throw SchemaValidationError if any issues exist.

### `isSafeSqlIdent`

```up
func isSafeSqlIdent(name: str) -> bool
```

Check whether a SQL identifier contains only safe characters (ASCII letters, digits, underscore).

Parameters:
- `name`: Identifier to validate.

Returns: True if non-empty and syntactically safe.

### `validateTableConstraints`

```up
func validateTableConstraints(meta: TableMeta, res: SchemaValidationResult) -> nil
```

Validate table-level indexes, foreign keys, composite PKs, and relations on a TableMeta.

Parameters:
- `meta`: TableMeta under validation.
- `res`: Accumulator SchemaValidationResult.

### `validateTableMeta`

```up
func validateTableMeta(meta: TableMeta) -> SchemaValidationResult
```

Validate a single TableMeta for missing PK, invalid column names, duplicates, and annotation type errors.

Parameters:
- `meta`: TableMeta to inspect.

Returns: SchemaValidationResult containing all detected issues.

### `jsonStrOr`

```up
func jsonStrOr(obj: Json, key: str, defaultVal: str) -> str
```

Extract a named string property from a Json object, falling back to defaultVal.

Parameters:
- `obj`: Json object node.
- `key`: Property name.
- `defaultVal`: Fallback string.

Returns: Extracted string value.

### `jsonBoolOr`

```up
func jsonBoolOr(obj: Json, key: str, defaultVal: bool) -> bool
```

Extract a named boolean property from a Json object, falling back to defaultVal.

Parameters:
- `obj`: Json object node.
- `key`: Property name.
- `defaultVal`: Fallback boolean.

Returns: Extracted boolean value.

### `splitCsvTrimmed`

```up
func splitCsvTrimmed(csv: str) -> List<str>
```

Split a comma-separated list of column names and trim surrounding whitespace.

Parameters:
- `csv`: Comma-separated column names (for example "email, createdAt").

Returns: Trimmed list of column names.

### `applyFieldAnnotation`

```up
func applyFieldAnnotation(a: Json, modelName: str, tableName: str, fName: str, col: ColumnMeta, meta: TableMeta, classIndexes: List<IndexMeta>) -> bool
```

Apply a single field-level `@` annotation record to `col` or `meta`, returning true when the field represents a relation.

Parameters:
- `a`: Annotation Json node.
- `modelName`: Owning model class name.
- `tableName`: Physical SQL table name.
- `fName`: Model field name.
- `col`: Target ColumnMeta to mutate.
- `meta`: Target TableMeta for relation registration.
- `classIndexes`: Accumulator for field-level `@index` annotations.

Returns: True when `@relation` was applied (meaning the field is not a physical column).

### `schemaFromReflectJson`

```up
func schemaFromReflectJson(typeInfoJsonStr: str, annotationsJsonStr: str) -> TableMeta
```

Parse a table schema from compile-time `reflect.typeInfoJson<T>()` and `reflect.annotationsJson()` payloads.

Parameters:
- `typeInfoJsonStr`: Output of `reflect.typeInfoJson<T>()`.
- `annotationsJsonStr`: Output of `reflect.annotationsJson()`.

Returns: Populated TableMeta incorporating all class-level and field-level ORM annotations.

### `schemaFromTypeInfo`

```up
func schemaFromTypeInfo(typeInfoJsonStr: str) -> TableMeta
```

Reflect a TableMeta from a compile-time `reflect.typeInfoJson<T>()` string and the program's `reflect.annotationsJson()`.

Parameters:
- `typeInfoJsonStr`: Output of `reflect.typeInfoJson<MyModel>()`.

Returns: TableMeta populated from compile-time type info and `@` annotations.

### `schemaDiscoverTableModelNames`

```up
func schemaDiscoverTableModelNames() -> List<str>
```

List all model class names decorated with `@table(...)` across the compiled program.

Returns: Ordered list of `@table`-annotated model class names.

<a id="schema-registry"></a>
## SchemaRegistry & Field Encryption

Central SchemaRegistry, ChaCha20-Poly1305 AEAD @encrypted field sealing/unsealing, and insert/update value normalization.

### `ormEncryptStr`

```up
func ormEncryptStr(key: str, aad: str, plaintext: str) -> str
```

Encrypt a plaintext string field using authenticated ChaCha20-Poly1305 AEAD for `@encrypted` columns.

Parameters:
- `key`: Secret encryption key.
- `aad`: Additional authenticated data (typically "table.column").
- `plaintext`: Plaintext string to seal.

Returns: Encoded envelope string ("enc:v1:<nonce>:<ciphertext>").

### `ormDecryptStr`

```up
func ormDecryptStr(key: str, aad: str, envelope: str) -> str
```

Decrypt an envelope produced by `ormEncryptStr`.

Parameters:
- `key`: Secret encryption key.
- `aad`: Additional authenticated data matching encryption ("table.column").
- `envelope`: Sealed envelope string.

Returns: Decrypted plaintext string (throws OrmError if tampered or wrong key).

### `ormNowTimestamp`

```up
func ormNowTimestamp() -> str
```

Return the current UTC timestamp formatted as an ISO-8601 epoch-millisecond string.

Returns: Timestamp string suitable for @createdAt, @updatedAt, and @softDelete.

### `SchemaRegistry`

```up
class SchemaRegistry
```

Central registry holding validated TableMeta schemas and field-encryption key configuration.

Fields:
- `tables: Map<str, TableMeta>`
- `byModel: Map<str, TableMeta>`
- `encryptionKey: str`

### `SchemaRegistry.init`

```up
func SchemaRegistry.init(encryptionKey: str = "") -> SchemaRegistry
```

Create an empty SchemaRegistry.

Parameters:
- `encryptionKey`: Optional secret key used for `@encrypted` columns.

### `SchemaRegistry.register`

```up
func SchemaRegistry.register(meta: TableMeta, validate: bool = true) -> nil
```

Register and validate a TableMeta.

Parameters:
- `meta`: TableMeta to register.
- `validate`: When true, throws SchemaValidationError if invalid.

### `SchemaRegistry.get`

```up
func SchemaRegistry.get(name: str) -> TableMeta?
```

Look up a registered TableMeta by SQL table name or model class name.

Parameters:
- `name`: Table name or model class name.

Returns: TableMeta or nil if unregistered.

### `SchemaRegistry.has`

```up
func SchemaRegistry.has(name: str) -> bool
```

Check whether a table or model is registered.

Parameters:
- `name`: Table or model name.

Returns: True when present.

### `SchemaRegistry.allTables`

```up
func SchemaRegistry.allTables() -> List<TableMeta>
```

Return all registered TableMeta entries in deterministic table-name order.

Returns: Ordered list of TableMeta objects.

### `SchemaRegistry.validateAll`

```up
func SchemaRegistry.validateAll() -> SchemaValidationResult
```

Validate all registered tables together, including cross-table foreign key and relation targets.

Returns: Combined SchemaValidationResult.

### `SchemaRegistry.prepareInsertValues`

```up
func SchemaRegistry.prepareInsertValues(tableName: str, input: Map<str, SqlValue>) -> Map<str, SqlValue>
```

Normalize and enrich an incoming field map for INSERT (column name mapping, timestamps, version=1, encryption).

Parameters:
- `tableName`: Target table name.
- `input`: Values keyed by fieldName or columnName.

Returns: Physical column-name keyed Map<str, SqlValue>.

### `SchemaRegistry.prepareUpdateValues`

```up
func SchemaRegistry.prepareUpdateValues(tableName: str, input: Map<str, SqlValue>) -> Map<str, SqlValue>
```

Normalize and enrich an incoming field map for UPDATE (column mapping, @updatedAt, encryption).

Parameters:
- `tableName`: Target table name.
- `input`: Partial update values keyed by fieldName or columnName.

Returns: Physical column-name keyed Map<str, SqlValue>.

### `SchemaRegistry.decryptRow`

```up
func SchemaRegistry.decryptRow(tableName: str, row: Row) -> Row
```

Decrypt any `@encrypted` columns in a returned Row into a new Row with plaintext values.

Parameters:
- `tableName`: Source table name.
- `row`: Database Row.

Returns: Row with `@encrypted` columns transparently decrypted.

<a id="query-expr"></a>
## SQL Expression AST & JSON/JSONB Combinators

Compositional Expr AST, binary/unary/aggregate builders, COUNT(DISTINCT), FILTER (WHERE), and dialect-portable JSON/JSONB (->, ->>, @>) helpers.

### `ExprKind`

```up
enum ExprKind
```

Discriminant for SQL expression AST nodes.

### `SetOpKind`

```up
enum SetOpKind
```

Set operation kinds combining two SELECT queries (`UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`).

### `SortDir`

```up
enum SortDir
```

Sort direction for ORDER BY clauses.

### `JoinKind`

```up
enum JoinKind
```

Join type variants supported across SQL dialects.

### `IncludeStrategy`

```up
enum IncludeStrategy
```

Eager relation loading strategy to prevent N+1 queries.

### `Expr`

```up
class Expr
```

Compositional SQL expression AST node with fluent predicate, JSON, and arithmetic combinators.

Fields:
- `kind: int`
- `tableName: str`
- `colName: str`
- `op: str`
- `alias: str`
- `rawSql: str`
- `castType: str`
- `val: SqlValue`
- `left: Expr?`
- `right: Expr?`
- `extra: Expr?`
- `args: List<Expr>`
- `params: List<SqlValue>`
- `partBy: List<Expr>`
- `winOrderCols: List<Expr>`
- `winOrderDirs: List<int>`
- `winFrame: str`
- `filterExpr: Expr?`
- `subqueryIdx: int`

### `Expr.init`

```up
func Expr.init(kind: int) -> Expr
```

Construct an Expr node (prefer col(), paramExpr(), fnSum(), rawExpr(), etc.).

Parameters:
- `kind`: ExprKind discriminant.

### `Expr.clone`

```up
func Expr.clone() -> Expr
```

Deep-clone this Expr node so cloned queries own independent expression subtrees.

Returns: Independent deep copy of this Expr.

### `Expr.alias`

```up
func Expr.alias(name: str) -> Expr
```

Attach an output column alias (`AS alias`) and return self.

Parameters:
- `name`: Alias identifier.

Returns: Self Expr.

### `Expr.filterWhere`

```up
func Expr.filterWhere(pred: Expr) -> Expr
```

Attach an aggregate `FILTER (WHERE pred)` clause (compiled natively on PostgreSQL/SQLite/DuckDB and via `CASE WHEN` elsewhere).

Parameters:
- `pred`: Filter predicate Expr.

Returns: Self Expr.

### `Expr.withFrame`

```up
func Expr.withFrame(frameSql: str) -> Expr
```

Attach a window frame specification (for example `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`) to a window Expr.

Parameters:
- `frameSql`: SQL window frame clause.

Returns: Self Expr.

### `Expr.eq`

```up
func Expr.eq(rhs: Expr) -> Expr
```

Build an equality comparison (`this = rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary equality Expr.

### `Expr.neq`

```up
func Expr.neq(rhs: Expr) -> Expr
```

Build an inequality comparison (`this <> rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary inequality Expr.

### `Expr.gt`

```up
func Expr.gt(rhs: Expr) -> Expr
```

Build a greater-than comparison (`this > rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary comparison Expr.

### `Expr.gte`

```up
func Expr.gte(rhs: Expr) -> Expr
```

Build a greater-than-or-equal comparison (`this >= rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary comparison Expr.

### `Expr.lt`

```up
func Expr.lt(rhs: Expr) -> Expr
```

Build a less-than comparison (`this < rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary comparison Expr.

### `Expr.lte`

```up
func Expr.lte(rhs: Expr) -> Expr
```

Build a less-than-or-equal comparison (`this <= rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Binary comparison Expr.

### `Expr.eqVal`

```up
func Expr.eqVal(v: SqlValue) -> Expr
```

Compare equality against a SqlValue parameter (`this = $p`).

Parameters:
- `v`: Parameter value.

Returns: Binary equality Expr.

### `Expr.eqInt`

```up
func Expr.eqInt(v: int) -> Expr
```

Compare equality against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary equality Expr.

### `Expr.eqFloat`

```up
func Expr.eqFloat(v: float) -> Expr
```

Compare equality against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary equality Expr.

### `Expr.eqStr`

```up
func Expr.eqStr(v: str) -> Expr
```

Compare equality against a string parameter.

Parameters:
- `v`: String value.

Returns: Binary equality Expr.

### `Expr.eqBool`

```up
func Expr.eqBool(v: bool) -> Expr
```

Compare equality against a boolean parameter.

Parameters:
- `v`: Boolean value.

Returns: Binary equality Expr.

### `Expr.neqVal`

```up
func Expr.neqVal(v: SqlValue) -> Expr
```

Compare inequality against a SqlValue parameter (`this <> $p`).

Parameters:
- `v`: Parameter value.

Returns: Binary inequality Expr.

### `Expr.neqInt`

```up
func Expr.neqInt(v: int) -> Expr
```

Compare inequality against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary inequality Expr.

### `Expr.neqFloat`

```up
func Expr.neqFloat(v: float) -> Expr
```

Compare inequality against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary inequality Expr.

### `Expr.neqStr`

```up
func Expr.neqStr(v: str) -> Expr
```

Compare inequality against a string parameter.

Parameters:
- `v`: String value.

Returns: Binary inequality Expr.

### `Expr.neqBool`

```up
func Expr.neqBool(v: bool) -> Expr
```

Compare inequality against a boolean parameter.

Parameters:
- `v`: Boolean value.

Returns: Binary inequality Expr.

### `Expr.gtVal`

```up
func Expr.gtVal(v: SqlValue) -> Expr
```

Compare greater-than against a SqlValue parameter.

Parameters:
- `v`: Parameter value.

Returns: Binary comparison Expr.

### `Expr.gtInt`

```up
func Expr.gtInt(v: int) -> Expr
```

Compare greater-than against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary comparison Expr.

### `Expr.gtFloat`

```up
func Expr.gtFloat(v: float) -> Expr
```

Compare greater-than against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary comparison Expr.

### `Expr.gtStr`

```up
func Expr.gtStr(v: str) -> Expr
```

Compare greater-than against a string parameter.

Parameters:
- `v`: String value.

Returns: Binary comparison Expr.

### `Expr.gteVal`

```up
func Expr.gteVal(v: SqlValue) -> Expr
```

Compare greater-than-or-equal against a SqlValue parameter.

Parameters:
- `v`: Parameter value.

Returns: Binary comparison Expr.

### `Expr.gteInt`

```up
func Expr.gteInt(v: int) -> Expr
```

Compare greater-than-or-equal against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary comparison Expr.

### `Expr.gteFloat`

```up
func Expr.gteFloat(v: float) -> Expr
```

Compare greater-than-or-equal against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary comparison Expr.

### `Expr.ltVal`

```up
func Expr.ltVal(v: SqlValue) -> Expr
```

Compare less-than against a SqlValue parameter.

Parameters:
- `v`: Parameter value.

Returns: Binary comparison Expr.

### `Expr.ltInt`

```up
func Expr.ltInt(v: int) -> Expr
```

Compare less-than against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary comparison Expr.

### `Expr.ltFloat`

```up
func Expr.ltFloat(v: float) -> Expr
```

Compare less-than against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary comparison Expr.

### `Expr.ltStr`

```up
func Expr.ltStr(v: str) -> Expr
```

Compare less-than against a string parameter.

Parameters:
- `v`: String value.

Returns: Binary comparison Expr.

### `Expr.lteVal`

```up
func Expr.lteVal(v: SqlValue) -> Expr
```

Compare less-than-or-equal against a SqlValue parameter.

Parameters:
- `v`: Parameter value.

Returns: Binary comparison Expr.

### `Expr.lteInt`

```up
func Expr.lteInt(v: int) -> Expr
```

Compare less-than-or-equal against an integer parameter.

Parameters:
- `v`: Integer value.

Returns: Binary comparison Expr.

### `Expr.lteFloat`

```up
func Expr.lteFloat(v: float) -> Expr
```

Compare less-than-or-equal against a float parameter.

Parameters:
- `v`: Float value.

Returns: Binary comparison Expr.

### `Expr.and`

```up
func Expr.and(rhs: Expr) -> Expr
```

Combine two predicates with logical AND.

Parameters:
- `rhs`: Right-hand predicate.

Returns: Logical AND Expr.

### `Expr.or`

```up
func Expr.or(rhs: Expr) -> Expr
```

Combine two predicates with logical OR.

Parameters:
- `rhs`: Right-hand predicate.

Returns: Logical OR Expr.

### `Expr.not`

```up
func Expr.not() -> Expr
```

Negate this boolean predicate (`NOT this`).

Returns: Logical NOT Expr.

### `Expr.add`

```up
func Expr.add(rhs: Expr) -> Expr
```

Build an arithmetic addition expression (`this + rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Arithmetic Expr.

### `Expr.sub`

```up
func Expr.sub(rhs: Expr) -> Expr
```

Build an arithmetic subtraction expression (`this - rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Arithmetic Expr.

### `Expr.mul`

```up
func Expr.mul(rhs: Expr) -> Expr
```

Build an arithmetic multiplication expression (`this * rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Arithmetic Expr.

### `Expr.div`

```up
func Expr.div(rhs: Expr) -> Expr
```

Build an arithmetic division expression (`this / rhs`).

Parameters:
- `rhs`: Right-hand expression.

Returns: Arithmetic Expr.

### `Expr.isNull`

```up
func Expr.isNull() -> Expr
```

Build an `IS NULL` predicate.

Returns: IS NULL Expr.

### `Expr.isNotNull`

```up
func Expr.isNotNull() -> Expr
```

Build an `IS NOT NULL` predicate.

Returns: IS NOT NULL Expr.

### `Expr.inValues`

```up
func Expr.inValues(vals: List<SqlValue>) -> Expr
```

Build a parameterized `IN (...)` list predicate.

Parameters:
- `vals`: Parameter values.

Returns: IN list Expr.

### `Expr.inInts`

```up
func Expr.inInts(vals: List<int>) -> Expr
```

Build a parameterized `IN (...)` list predicate from integers.

Parameters:
- `vals`: Integer values.

Returns: IN list Expr.

### `Expr.inStrs`

```up
func Expr.inStrs(vals: List<str>) -> Expr
```

Build a parameterized `IN (...)` list predicate from strings.

Parameters:
- `vals`: String values.

Returns: IN list Expr.

### `Expr.notInValues`

```up
func Expr.notInValues(vals: List<SqlValue>) -> Expr
```

Build a parameterized `NOT IN (...)` list predicate.

Parameters:
- `vals`: Parameter values.

Returns: NOT IN list Expr.

### `Expr.notInInts`

```up
func Expr.notInInts(vals: List<int>) -> Expr
```

Build a parameterized `NOT IN (...)` list predicate from integers.

Parameters:
- `vals`: Integer values.

Returns: NOT IN list Expr.

### `Expr.notInStrs`

```up
func Expr.notInStrs(vals: List<str>) -> Expr
```

Build a parameterized `NOT IN (...)` list predicate from strings.

Parameters:
- `vals`: String values.

Returns: NOT IN list Expr.

### `Expr.between`

```up
func Expr.between(low: SqlValue, high: SqlValue) -> Expr
```

Build a parameterized `BETWEEN low AND high` predicate.

Parameters:
- `low`: Lower bound value.
- `high`: Upper bound value.

Returns: BETWEEN Expr.

### `Expr.betweenInt`

```up
func Expr.betweenInt(low: int, high: int) -> Expr
```

Build a parameterized `BETWEEN low AND high` predicate for integers.

Parameters:
- `low`: Lower integer bound (inclusive).
- `high`: Upper integer bound (inclusive).

Returns: BETWEEN Expr.

### `Expr.betweenFloat`

```up
func Expr.betweenFloat(low: float, high: float) -> Expr
```

Build a parameterized `BETWEEN low AND high` predicate for floats.

Parameters:
- `low`: Lower float bound (inclusive).
- `high`: Upper float bound (inclusive).

Returns: BETWEEN Expr.

### `Expr.like`

```up
func Expr.like(pattern: str) -> Expr
```

Build a parameterized SQL `LIKE` pattern predicate.

Parameters:
- `pattern`: SQL LIKE pattern string (for example "%@uplang.dev").

Returns: LIKE Expr.

### `Expr.contains`

```up
func Expr.contains(substr: str) -> Expr
```

Build a parameterized `LIKE '%substr%'` substring match predicate.

Parameters:
- `substr`: Substring to match.

Returns: LIKE Expr.

### `Expr.startsWith`

```up
func Expr.startsWith(prefix: str) -> Expr
```

Build a parameterized `LIKE 'prefix%'` prefix match predicate.

Parameters:
- `prefix`: Prefix to match.

Returns: LIKE Expr.

### `Expr.endsWith`

```up
func Expr.endsWith(suffix: str) -> Expr
```

Build a parameterized `LIKE '%suffix'` suffix match predicate.

Parameters:
- `suffix`: Suffix to match.

Returns: LIKE Expr.

### `Expr.ilike`

```up
func Expr.ilike(pattern: str) -> Expr
```

Build a parameterized case-insensitive `ILIKE` predicate (compiled portably per dialect).

Parameters:
- `pattern`: SQL pattern string.

Returns: ILIKE Expr.

### `Expr.cast`

```up
func Expr.cast(targetType: str) -> Expr
```

Build a SQL `CAST(this AS targetType)` expression.

Parameters:
- `targetType`: Target SQL type name (for example "INTEGER" or "TEXT").

Returns: CAST Expr.

### `Expr.jsonArrow`

```up
func Expr.jsonArrow(key: str) -> Expr
```

Extract a JSON sub-object by field key (`->` on PostgreSQL, `json_extract` on SQLite/MySQL).

Parameters:
- `key`: JSON object key name (for example "user").

Returns: JsonArrow Expr.

### `Expr.jsonText`

```up
func Expr.jsonText(keyOrPath: str) -> Expr
```

Extract a JSON scalar as text by field key or path (`->>` on PostgreSQL, `JSON_UNQUOTE(JSON_EXTRACT(...))` on MySQL, `json_extract` on SQLite).

Parameters:
- `keyOrPath`: JSON key or dot path (for example "tier" or "user.tier").

Returns: JsonArrowText Expr.

### `Expr.jsonContains`

```up
func Expr.jsonContains(subsetJson: str) -> Expr
```

Test JSON/JSONB containment (`@>` on PostgreSQL, `JSON_CONTAINS` on MySQL, structural check on SQLite).

Parameters:
- `subsetJson`: JSON document string that must be contained within this JSON column.

Returns: JsonContains predicate Expr.

### `col`

```up
func col(name: str) -> Expr
```

Create an unqualified column reference expression (`col`).

Parameters:
- `name`: Column name (supports "table.column" shorthand).

Returns: Column Expr.

### `tcol`

```up
func tcol(table: str, name: str) -> Expr
```

Create a table-qualified column reference expression (`table.col`).

Parameters:
- `table`: Table name or alias.
- `name`: Column name.

Returns: Qualified Column Expr.

### `paramExpr`

```up
func paramExpr(v: SqlValue) -> Expr
```

Create a bound parameter expression from a SqlValue.

Parameters:
- `v`: SqlValue to bind safely.

Returns: Parameter Expr.

### `binExpr`

```up
func binExpr(op: str, left: Expr, right: Expr) -> Expr
```

Create a binary operator expression (`left op right`).

Parameters:
- `op`: Operator symbol ("=", "<>", ">", ">=", "<", "<=", "AND", "OR", "+", "-", "*", "/").
- `left`: Left operand expression.
- `right`: Right operand expression.

Returns: Binary Expr.

### `starExpr`

```up
func starExpr(table: str = "") -> Expr
```

Create a wildcard `*` selection expression (optionally table-qualified).

Parameters:
- `table`: Optional table name or alias.

Returns: Star Expr.

### `rawExpr`

```up
func rawExpr(sql: str, params: List<SqlValue>) -> Expr
```

Create a parameterized raw SQL escape-hatch expression (`?` placeholders bound to params).

Parameters:
- `sql`: Raw SQL fragment using `?` placeholders.
- `params`: Bound SqlValue list matching every `?` in sql.

Returns: Raw Expr.

### `fnExpr`

```up
func fnExpr(name: str, args: List<Expr>) -> Expr
```

Create a SQL function call expression (`NAME(args...)`).

Parameters:
- `name`: Function name (for example "COALESCE", "LOWER", "SUM").
- `args`: Ordered argument expressions.

Returns: Function Expr.

### `fnCountAll`

```up
func fnCountAll() -> Expr
```

Create `COUNT(*)`.

Returns: COUNT(*) aggregate Expr.

### `fnCount`

```up
func fnCount(expr: Expr) -> Expr
```

Create `COUNT(expr)`.

Parameters:
- `expr`: Target expression.

Returns: COUNT aggregate Expr.

### `fnCountDistinct`

```up
func fnCountDistinct(expr: Expr) -> Expr
```

Create `COUNT(DISTINCT expr)`.

Parameters:
- `expr`: Target expression.

Returns: COUNT(DISTINCT ...) aggregate Expr.

### `fnSum`

```up
func fnSum(expr: Expr) -> Expr
```

Create `SUM(expr)`.

Parameters:
- `expr`: Numeric expression.

Returns: SUM aggregate Expr.

### `fnAvg`

```up
func fnAvg(expr: Expr) -> Expr
```

Create `AVG(expr)`.

Parameters:
- `expr`: Numeric expression.

Returns: AVG aggregate Expr.

### `fnMin`

```up
func fnMin(expr: Expr) -> Expr
```

Create `MIN(expr)`.

Parameters:
- `expr`: Comparable expression.

Returns: MIN aggregate Expr.

### `fnMax`

```up
func fnMax(expr: Expr) -> Expr
```

Create `MAX(expr)`.

Parameters:
- `expr`: Comparable expression.

Returns: MAX aggregate Expr.

### `fnStringAgg`

```up
func fnStringAgg(expr: Expr, sep: str) -> Expr
```

Create portable string aggregation (`STRING_AGG` / `GROUP_CONCAT` / `LISTAGG` per dialect).

Parameters:
- `expr`: Text expression to aggregate.
- `sep`: Separator string (for example ",").

Returns: Portable string-aggregate Expr.

### `fnCoalesce`

```up
func fnCoalesce(a: Expr, b: Expr) -> Expr
```

Create `COALESCE(a, b)`.

Parameters:
- `a`: Primary expression.
- `b`: Fallback expression.

Returns: COALESCE Expr.

### `fnNullIf`

```up
func fnNullIf(a: Expr, b: Expr) -> Expr
```

Create `NULLIF(a, b)` returning NULL when `a = b`, otherwise `a`.

Parameters:
- `a`: Primary expression.
- `b`: Comparison expression.

Returns: NULLIF Expr.

### `fnJsonExtract`

```up
func fnJsonExtract(colExpr: Expr, path: str) -> Expr
```

Create a dialect-aware JSON/JSONB path extraction expression (for example `fnJsonExtract(col("payload"), "$.user.tier")`).

Parameters:
- `colExpr`: JSON/JSONB column expression.
- `path`: JSON path expression (for example "$.user.tier" or "user.tier").

Returns: JsonExtract Expr compiled natively per dialect (`json_extract`, `#>>`, or `JSON_VALUE`).

### `fnJsonArrow`

```up
func fnJsonArrow(colExpr: Expr, key: str) -> Expr
```

Create a JSON object field extraction (`->` on PostgreSQL, `json_extract` on SQLite/MySQL).

Parameters:
- `colExpr`: JSON/JSONB column expression.
- `key`: Object field key (for example "meta").

Returns: JsonArrow Expr.

### `fnJsonArrowText`

```up
func fnJsonArrowText(colExpr: Expr, keyOrPath: str) -> Expr
```

Create a JSON text extraction (`->>` on PostgreSQL, `JSON_UNQUOTE(JSON_EXTRACT(...))` on MySQL, `json_extract` on SQLite).

Parameters:
- `colExpr`: JSON/JSONB column expression.
- `keyOrPath`: Object key or dot path (for example "tier" or "user.tier").

Returns: JsonArrowText Expr.

### `fnJsonContains`

```up
func fnJsonContains(colExpr: Expr, subsetJson: str) -> Expr
```

Create a JSON/JSONB containment predicate (`@>` on PostgreSQL, `JSON_CONTAINS` on MySQL, structural check on SQLite).

Parameters:
- `colExpr`: JSON/JSONB column expression.
- `subsetJson`: JSON document string tested for containment.

Returns: JsonContains predicate Expr.

### `caseWhen`

```up
func caseWhen(cond: Expr, thenExpr: Expr, elseExpr: Expr) -> Expr
```

Create a SQL `CASE WHEN cond THEN thenExpr ELSE elseExpr END` expression.

Parameters:
- `cond`: Boolean condition expression.
- `thenExpr`: Value when cond is true.
- `elseExpr`: Value when cond is false.

Returns: CASE WHEN Expr.

<a id="query-cte-window"></a>
## CTEs, JOIN Specs & Window Functions

JoinSpec, OrderSpec, CteSpec, IncludeSpec, SetOpSpec, and analytical Window function builders (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM, AVG).

### `winExpr`

```up
func winExpr(name: str, args: List<Expr>, partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create a SQL window function expression (`FN(args...) OVER (PARTITION BY ... ORDER BY ...)`).

Parameters:
- `name`: Window function name ("ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD", "SUM", "AVG").
- `args`: Function arguments (empty for ROW_NUMBER/RANK/DENSE_RANK).
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions inside OVER().
- `orderDirs`: SortDir values matching orderCols.

Returns: Window Expr.

### `winRowNumber`

```up
func winRowNumber(partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: ROW_NUMBER window Expr.

### `winRank`

```up
func winRank(partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `RANK() OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: RANK window Expr.

### `winDenseRank`

```up
func winDenseRank(partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `DENSE_RANK() OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: DENSE_RANK window Expr.

### `winLag`

```up
func winLag(expr: Expr, offset: int, partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `LAG(expr, offset) OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `expr`: Target expression.
- `offset`: Row lookback offset (default 1).
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: LAG window Expr.

### `winLead`

```up
func winLead(expr: Expr, offset: int, partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `LEAD(expr, offset) OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `expr`: Target expression.
- `offset`: Row lookahead offset (default 1).
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: LEAD window Expr.

### `winSum`

```up
func winSum(expr: Expr, partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `SUM(expr) OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `expr`: Target numeric expression.
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: Running/partition SUM window Expr.

### `winAvg`

```up
func winAvg(expr: Expr, partBy: List<Expr>, orderCols: List<Expr>, orderDirs: List<int>) -> Expr
```

Create `AVG(expr) OVER (PARTITION BY ... ORDER BY ...)`.

Parameters:
- `expr`: Target numeric expression.
- `partBy`: Partition-by expressions.
- `orderCols`: Order-by expressions.
- `orderDirs`: SortDir values matching orderCols.

Returns: Running/partition AVG window Expr.

### `JoinSpec`

```up
class JoinSpec
```

SQL JOIN clause specification.

Fields:
- `kind: int`
- `table: str`
- `alias: str`
- `onExpr: Expr?`
- `subqueryIdx: int`

### `JoinSpec.init`

```up
func JoinSpec.init(kind: int, table: str, alias: str, onExpr: Expr?, subqueryIdx: int = -1) -> JoinSpec
```

Create a JoinSpec.

Parameters:
- `kind`: JoinKind discriminant.
- `table`: Target table name (empty when joining a LATERAL subquery).
- `alias`: Optional alias for the joined table.
- `onExpr`: Join ON condition (nil for CROSS JOIN).
- `subqueryIdx`: Index into QuerySpec.subqueries for LATERAL/derived joins (-1 if plain table).

### `OrderSpec`

```up
class OrderSpec
```

SQL ORDER BY item specification.

Fields:
- `expr: Expr`
- `dir: int`
- `nullsFirst: bool`
- `hasNullsOrder: bool`

### `OrderSpec.init`

```up
func OrderSpec.init(expr: Expr, dir: int = SortDir.Asc, hasNullsOrder: bool = false, nullsFirst: bool = false) -> OrderSpec
```

Create an OrderSpec.

Parameters:
- `expr`: Expression to sort by.
- `dir`: SortDir.Asc or SortDir.Desc.
- `hasNullsOrder`: Whether NULLS FIRST/LAST is explicitly specified.
- `nullsFirst`: True for NULLS FIRST, false for NULLS LAST.

### `CteSpec`

```up
class CteSpec
```

Common Table Expression (`WITH [RECURSIVE] name AS (...)`) specification.

Fields:
- `name: str`
- `recursive: bool`
- `columns: List<str>`
- `subqueryIdx: int`
- `rawSql: str`
- `rawParams: List<SqlValue>`

### `CteSpec.init`

```up
func CteSpec.init(name: str, recursive: bool, columns: List<str>, subqueryIdx: int, rawSql: str = "", rawParams: List<SqlValue> = List<SqlValue>()) -> CteSpec
```

Create a CteSpec referencing a subquery index or raw SQL body.

Parameters:
- `name`: CTE alias name.
- `recursive`: True for `WITH RECURSIVE`.
- `columns`: Optional explicit CTE column names.
- `subqueryIdx`: Index into QuerySpec.subqueries (-1 when using rawSql).
- `rawSql`: Optional raw SQL body (for recursive UNION ALL anchor+step).
- `rawParams`: Bound parameters for rawSql.

### `IncludeSpec`

```up
class IncludeSpec
```

Eager relation include specification attached to a QuerySpec.

Fields:
- `relationName: str`
- `strategy: int`

### `IncludeSpec.init`

```up
func IncludeSpec.init(relationName: str, strategy: int = IncludeStrategy.BatchIn) -> IncludeSpec
```

Create an IncludeSpec.

Parameters:
- `relationName`: Declared relation name from TableMeta.
- `strategy`: IncludeStrategy.BatchIn or IncludeStrategy.Join.

### `SetOpSpec`

```up
class SetOpSpec
```

Compound set operation clause (`UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`) referencing an embedded subquery index.

Fields:
- `kind: int`
- `subqueryIdx: int`

### `SetOpSpec.init`

```up
func SetOpSpec.init(kind: int, subqueryIdx: int) -> SetOpSpec
```

Create a SetOpSpec entry.

Parameters:
- `kind`: SetOpKind discriminant.
- `subqueryIdx`: Index into QuerySpec.subqueries for the right-hand SELECT query.

<a id="query-select"></a>
## SELECT QuerySpec IR, Fluent QueryBuilder & UpQueryProvider

Dialect-agnostic QuerySpec IR, derived-table subqueries, forward/backward keyset cursor pagination, soft-delete scopes, set operations, and UpQueryProvider.

### `QuerySpec`

```up
class QuerySpec
```

Complete dialect-agnostic SELECT Query IR supporting CTEs, Derived Tables, JOINs, GROUP BY, HAVING, Window Functions, Subqueries, Set Operations, Pagination, Locking, and Eager Includes.

Fields:
- `table: str`
- `tableAlias: str`
- `fromSubqueryIdx: int`
- `distinct: bool`
- `distinctOn: List<Expr>`
- `selects: List<Expr>`
- `ctes: List<CteSpec>`
- `joins: List<JoinSpec>`
- `wheres: List<Expr>`
- `groupBy: List<Expr>`
- `havings: List<Expr>`
- `orderBy: List<OrderSpec>`
- `setOps: List<SetOpSpec>`
- `limitVal: int`
- `offsetVal: int`
- `lockMode: int`
- `includes: List<IncludeSpec>`
- `includeSoftDeleted: bool`
- `onlySoftDeleted: bool`
- `subqueries: List<QuerySpec>`
- `timeoutMs: int`

### `QuerySpec.init`

```up
func QuerySpec.init(table: str, tableAlias: str = "") -> QuerySpec
```

Initialize an empty QuerySpec targeting a table.

Parameters:
- `table`: Physical table name.
- `tableAlias`: Optional table alias.

### `QuerySpec.addSubquery`

```up
func QuerySpec.addSubquery(sub: QuerySpec) -> int
```

Register an embedded subquery and return its stable index in `this.subqueries`.

Parameters:
- `sub`: Nested QuerySpec.

Returns: Zero-based index for subquery references.

### `QuerySpec.clone`

```up
func QuerySpec.clone() -> QuerySpec
```

Return a deep copy of this QuerySpec safe for branching fluent chains and temporary subqueries.

Returns: Cloned QuerySpec.

### `QueryBuilder`

```up
class QueryBuilder
```

Left-to-right fluent SQL QueryBuilder wrapping a QuerySpec IR.

Fields:
- `spec: QuerySpec`

### `QueryBuilder.init`

```up
func QueryBuilder.init(table: str, tableAlias: str = "") -> QueryBuilder
```

Construct a QueryBuilder targeting the given table name.

Parameters:
- `table`: Primary table name.
- `tableAlias`: Optional table alias.

### `QueryBuilder.alias`

```up
func QueryBuilder.alias(alias: str) -> QueryBuilder
```

Assign or change the primary table alias.

Parameters:
- `alias`: Table alias identifier.

Returns: Self QueryBuilder.

### `QueryBuilder.fromSubquery`

```up
func QueryBuilder.fromSubquery(sub: QueryBuilder, aliasName: str) -> QueryBuilder
```

Replace the FROM source with a derived-table subquery `FROM (SELECT ...) AS aliasName`.

Parameters:
- `sub`: Nested QueryBuilder producing the derived table.
- `aliasName`: Required alias for the derived table.

Returns: Self QueryBuilder.

### `QueryBuilder.select`

```up
func QueryBuilder.select(cols: List<str>) -> QueryBuilder
```

Select a list of column names (supports "table.column" syntax).

Parameters:
- `cols`: Column names to project.

Returns: Self QueryBuilder.

### `QueryBuilder.selectExpr`

```up
func QueryBuilder.selectExpr(expr: Expr) -> QueryBuilder
```

Append a rich Expr to the SELECT projection list.

Parameters:
- `expr`: Projection expression (aggregate, window function, arithmetic, aliased column).

Returns: Self QueryBuilder.

### `QueryBuilder.selectExprs`

```up
func QueryBuilder.selectExprs(exprs: List<Expr>) -> QueryBuilder
```

Append multiple Expr projections to the SELECT list in one call.

Parameters:
- `exprs`: List of projection expressions.

Returns: Self QueryBuilder.

### `QueryBuilder.selectSubquery`

```up
func QueryBuilder.selectSubquery(sub: QueryBuilder, alias: str) -> QueryBuilder
```

Append a scalar subquery projection `(SELECT ...) AS alias`.

Parameters:
- `sub`: Nested QueryBuilder.
- `alias`: Output column alias.

Returns: Self QueryBuilder.

### `QueryBuilder.distinct`

```up
func QueryBuilder.distinct() -> QueryBuilder
```

Mark the query as `SELECT DISTINCT`.

Returns: Self QueryBuilder.

### `QueryBuilder.distinctOn`

```up
func QueryBuilder.distinctOn(cols: List<Expr>) -> QueryBuilder
```

Mark the query as `SELECT DISTINCT ON (cols...)` (PostgreSQL/CockroachDB/DuckDB).

Parameters:
- `cols`: Column expressions for DISTINCT ON.

Returns: Self QueryBuilder.

### `QueryBuilder.withCte`

```up
func QueryBuilder.withCte(name: str, sub: QueryBuilder, cols: List<str> = List<str>()) -> QueryBuilder
```

Attach a non-recursive Common Table Expression (`WITH name AS (...)`).

Parameters:
- `name`: CTE name.
- `sub`: QueryBuilder defining the CTE body.
- `cols`: Optional explicit CTE column names.

Returns: Self QueryBuilder.

### `QueryBuilder.withRecursive`

```up
func QueryBuilder.withRecursive(name: str, cols: List<str>, rawBody: str, params: List<SqlValue> = List<SqlValue>()) -> QueryBuilder
```

Attach a recursive Common Table Expression (`WITH RECURSIVE name (cols...) AS (rawBody)`).

Parameters:
- `name`: CTE name.
- `cols`: Explicit recursive CTE column names.
- `rawBody`: Parameterized recursive SQL body (`SELECT ... UNION ALL SELECT ...`).
- `params`: Bound parameters for rawBody.

Returns: Self QueryBuilder.

### `QueryBuilder.join`

```up
func QueryBuilder.join(table: str, onExpr: Expr, alias: str = "") -> QueryBuilder
```

Append an `INNER JOIN table [alias] ON onExpr`.

Parameters:
- `table`: Joined table name.
- `onExpr`: Join predicate expression.
- `alias`: Optional alias for joined table.

Returns: Self QueryBuilder.

### `QueryBuilder.joinEq`

```up
func QueryBuilder.joinEq(table: str, alias: str, leftCol: str, rightCol: str) -> QueryBuilder
```

Append an equi-join `INNER JOIN table alias ON leftCol = rightCol`.

Parameters:
- `table`: Joined table name.
- `alias`: Alias for joined table.
- `leftCol`: Left join column name.
- `rightCol`: Right join column name.

Returns: Self QueryBuilder.

### `QueryBuilder.leftJoin`

```up
func QueryBuilder.leftJoin(table: str, onExpr: Expr, alias: str = "") -> QueryBuilder
```

Append a `LEFT JOIN table [alias] ON onExpr`.

Parameters:
- `table`: Joined table name.
- `onExpr`: Join predicate expression.
- `alias`: Optional alias for joined table.

Returns: Self QueryBuilder.

### `QueryBuilder.leftJoinEq`

```up
func QueryBuilder.leftJoinEq(table: str, alias: str, leftCol: str, rightCol: str) -> QueryBuilder
```

Append a left equi-join `LEFT JOIN table alias ON leftCol = rightCol`.

Parameters:
- `table`: Joined table name.
- `alias`: Alias for joined table.
- `leftCol`: Left join column name.
- `rightCol`: Right join column name.

Returns: Self QueryBuilder.

### `QueryBuilder.rightJoin`

```up
func QueryBuilder.rightJoin(table: str, onExpr: Expr, alias: str = "") -> QueryBuilder
```

Append a `RIGHT JOIN table [alias] ON onExpr`.

Parameters:
- `table`: Joined table name.
- `onExpr`: Join predicate expression.
- `alias`: Optional alias for joined table.

Returns: Self QueryBuilder.

### `QueryBuilder.fullJoin`

```up
func QueryBuilder.fullJoin(table: str, onExpr: Expr, alias: str = "") -> QueryBuilder
```

Append a `FULL OUTER JOIN table [alias] ON onExpr`.

Parameters:
- `table`: Joined table name.
- `onExpr`: Join predicate expression.
- `alias`: Optional alias for joined table.

Returns: Self QueryBuilder.

### `QueryBuilder.crossJoin`

```up
func QueryBuilder.crossJoin(table: str, alias: str = "") -> QueryBuilder
```

Append a `CROSS JOIN table [alias]`.

Parameters:
- `table`: Joined table name.
- `alias`: Optional alias for joined table.

Returns: Self QueryBuilder.

### `QueryBuilder.lateralJoin`

```up
func QueryBuilder.lateralJoin(sub: QueryBuilder, alias: str) -> QueryBuilder
```

Append a `LEFT JOIN LATERAL (subquery) alias ON TRUE` join.

Parameters:
- `sub`: Correlated subquery builder.
- `alias`: Alias for lateral subquery.

Returns: Self QueryBuilder.

### `QueryBuilder.filter`

```up
func QueryBuilder.filter(pred: Expr) -> QueryBuilder
```

Append a WHERE predicate (combined with existing WHERE predicates using AND).

Parameters:
- `pred`: Boolean predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.andWhere`

```up
func QueryBuilder.andWhere(pred: Expr) -> QueryBuilder
```

Alias for `filter(pred)` appending an AND WHERE clause.

Parameters:
- `pred`: Boolean predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.and`

```up
func QueryBuilder.and(pred: Expr) -> QueryBuilder
```

Concise alias for `andWhere(pred)` appending an AND WHERE clause.

Parameters:
- `pred`: Boolean predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.orWhere`

```up
func QueryBuilder.orWhere(pred: Expr) -> QueryBuilder
```

Combine a WHERE predicate with existing WHERE predicates using OR.

Parameters:
- `pred`: Boolean predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.or`

```up
func QueryBuilder.or(pred: Expr) -> QueryBuilder
```

Concise alias for `orWhere(pred)` combining an OR WHERE predicate.

Parameters:
- `pred`: Boolean predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.whereInSubquery`

```up
func QueryBuilder.whereInSubquery(colName: str, sub: QueryBuilder) -> QueryBuilder
```

Add a `WHERE colName IN (SELECT ...)` subquery predicate.

Parameters:
- `colName`: Column name to test.
- `sub`: Subquery builder returning a single column.

Returns: Self QueryBuilder.

### `QueryBuilder.whereNotInSubquery`

```up
func QueryBuilder.whereNotInSubquery(colName: str, sub: QueryBuilder) -> QueryBuilder
```

Add a `WHERE colName NOT IN (SELECT ...)` subquery predicate.

Parameters:
- `colName`: Column name to test.
- `sub`: Subquery builder returning a single column.

Returns: Self QueryBuilder.

### `QueryBuilder.whereExists`

```up
func QueryBuilder.whereExists(sub: QueryBuilder) -> QueryBuilder
```

Add a `WHERE EXISTS (SELECT ...)` correlated subquery predicate.

Parameters:
- `sub`: Subquery builder.

Returns: Self QueryBuilder.

### `QueryBuilder.whereNotExists`

```up
func QueryBuilder.whereNotExists(sub: QueryBuilder) -> QueryBuilder
```

Add a `WHERE NOT EXISTS (SELECT ...)` correlated subquery predicate.

Parameters:
- `sub`: Subquery builder.

Returns: Self QueryBuilder.

### `QueryBuilder.groupBy`

```up
func QueryBuilder.groupBy(cols: List<str>) -> QueryBuilder
```

Add one or more columns to the `GROUP BY` clause.

Parameters:
- `cols`: Column names to group by.

Returns: Self QueryBuilder.

### `QueryBuilder.groupByExpr`

```up
func QueryBuilder.groupByExpr(expr: Expr) -> QueryBuilder
```

Add an arbitrary expression to the `GROUP BY` clause.

Parameters:
- `expr`: Grouping expression.

Returns: Self QueryBuilder.

### `QueryBuilder.having`

```up
func QueryBuilder.having(pred: Expr) -> QueryBuilder
```

Add a `HAVING` aggregate predicate.

Parameters:
- `pred`: Aggregate predicate expression.

Returns: Self QueryBuilder.

### `QueryBuilder.orderBy`

```up
func QueryBuilder.orderBy(colName: str) -> QueryBuilder
```

Add an ascending `ORDER BY colName ASC` key.

Parameters:
- `colName`: Column name to sort ascending.

Returns: Self QueryBuilder.

### `QueryBuilder.orderByDesc`

```up
func QueryBuilder.orderByDesc(colName: str) -> QueryBuilder
```

Add a descending `ORDER BY colName DESC` key.

Parameters:
- `colName`: Column name to sort descending.

Returns: Self QueryBuilder.

### `QueryBuilder.orderByExpr`

```up
func QueryBuilder.orderByExpr(expr: Expr, dir: int = SortDir.Asc) -> QueryBuilder
```

Add an arbitrary expression to `ORDER BY`.

Parameters:
- `expr`: Expression to sort by (for example `fnSum(col("o.total"))`).
- `dir`: SortDir.Asc or SortDir.Desc.

Returns: Self QueryBuilder.

### `QueryBuilder.orderByExprDesc`

```up
func QueryBuilder.orderByExprDesc(expr: Expr) -> QueryBuilder
```

Add an arbitrary expression to `ORDER BY ... DESC`.

Parameters:
- `expr`: Expression to sort descending.

Returns: Self QueryBuilder.

### `QueryBuilder.limit`

```up
func QueryBuilder.limit(n: int) -> QueryBuilder
```

Limit the maximum number of returned rows (`LIMIT n`).

Parameters:
- `n`: Maximum row count (>= 0).

Returns: Self QueryBuilder.

### `QueryBuilder.take`

```up
func QueryBuilder.take(n: int) -> QueryBuilder
```

Alias for `limit(n)` matching `upquery` `take n` terminology.

Parameters:
- `n`: Maximum row count.

Returns: Self QueryBuilder.

### `QueryBuilder.offset`

```up
func QueryBuilder.offset(n: int) -> QueryBuilder
```

Skip the first `n` rows (`OFFSET n`).

Parameters:
- `n`: Row offset (>= 0).

Returns: Self QueryBuilder.

### `QueryBuilder.skip`

```up
func QueryBuilder.skip(n: int) -> QueryBuilder
```

Alias for `offset(n)` matching `upquery` `skip n` terminology.

Parameters:
- `n`: Row offset.

Returns: Self QueryBuilder.

### `QueryBuilder.paginate`

```up
func QueryBuilder.paginate(page: int, pageSize: int) -> QueryBuilder
```

Apply 1-based offset pagination (`page >= 1`, `pageSize >= 1`).

Parameters:
- `page`: 1-based page number.
- `pageSize`: Rows per page.

Returns: Self QueryBuilder.

### `QueryBuilder.afterCursor`

```up
func QueryBuilder.afterCursor(keyCol: str, cursorVal: SqlValue?, pageSize: int, desc: bool = false) -> QueryBuilder
```

Apply O(log N) forward keyset (cursor) pagination after a cursor value on an indexed column.

Parameters:
- `keyCol`: Ordered unique cursor column (for example "id" or "created_at").
- `cursorVal`: Last seen value from previous page (nil for first page).
- `pageSize`: Number of rows to fetch.
- `desc`: True for descending cursor traversal (`< cursorVal`), false for ascending (`> cursorVal`).

Returns: Self QueryBuilder.

### `QueryBuilder.beforeCursor`

```up
func QueryBuilder.beforeCursor(keyCol: str, cursorVal: SqlValue?, pageSize: int, desc: bool = false) -> QueryBuilder
```

Apply O(log N) backward keyset (cursor) pagination before a cursor value on an indexed column.

Parameters:
- `keyCol`: Ordered unique cursor column (for example "id").
- `cursorVal`: First seen value from the current page (nil for first page).
- `pageSize`: Number of rows to fetch.
- `desc`: True when overall listing order is descending (`> cursorVal` ordered ASC to fetch preceding rows).

Returns: Self QueryBuilder.

### `QueryBuilder.forUpdate`

```up
func QueryBuilder.forUpdate() -> QueryBuilder
```

Request pessimistic `FOR UPDATE` row lock.

Returns: Self QueryBuilder.

### `QueryBuilder.forShare`

```up
func QueryBuilder.forShare() -> QueryBuilder
```

Request pessimistic `FOR SHARE` row lock.

Returns: Self QueryBuilder.

### `QueryBuilder.skipLocked`

```up
func QueryBuilder.skipLocked() -> QueryBuilder
```

Upgrade the active row lock mode with `SKIP LOCKED`.

Returns: Self QueryBuilder.

### `QueryBuilder.noWait`

```up
func QueryBuilder.noWait() -> QueryBuilder
```

Upgrade the active row lock mode with `NOWAIT`.

Returns: Self QueryBuilder.

### `QueryBuilder.include`

```up
func QueryBuilder.include(relationName: str, strategy: int = IncludeStrategy.BatchIn) -> QueryBuilder
```

Eagerly include a declared relation using Batch IN (default) or JOIN to prevent N+1 queries.

Parameters:
- `relationName`: Relation name declared on TableMeta.
- `strategy`: IncludeStrategy.BatchIn or IncludeStrategy.Join.

Returns: Self QueryBuilder.

### `QueryBuilder.includeJoin`

```up
func QueryBuilder.includeJoin(relationName: str) -> QueryBuilder
```

Eagerly load a relation using the single-query `LEFT JOIN` strategy (`IncludeStrategy.Join`).

Parameters:
- `relationName`: Relation name declared on TableMeta.

Returns: Self QueryBuilder.

### `QueryBuilder.preload`

```up
func QueryBuilder.preload(relationName: str) -> QueryBuilder
```

Alias for `include(relationName, IncludeStrategy.BatchIn)`.

Parameters:
- `relationName`: Relation name to preload in a single batched `IN` query.

Returns: Self QueryBuilder.

### `QueryBuilder.withTrashed`

```up
func QueryBuilder.withTrashed() -> QueryBuilder
```

Include soft-deleted rows when querying tables with `@softDelete` / `@deletedAt`.

Returns: Self QueryBuilder.

### `QueryBuilder.onlyTrashed`

```up
func QueryBuilder.onlyTrashed() -> QueryBuilder
```

Restrict results exclusively to soft-deleted rows (`deleted_at IS NOT NULL`).

Returns: Self QueryBuilder.

### `QueryBuilder.timeout`

```up
func QueryBuilder.timeout(ms: int) -> QueryBuilder
```

Set a per-query execution timeout in milliseconds (0 inherits the Database default timeout).

Parameters:
- `ms`: Maximum query execution time in milliseconds.

Returns: Self QueryBuilder.

### `QueryBuilder.union`

```up
func QueryBuilder.union(other: QueryBuilder) -> QueryBuilder
```

Combine this query with another QueryBuilder via `UNION` (deduplicated).

Parameters:
- `other`: Right-hand SELECT QueryBuilder.

Returns: Self QueryBuilder.

### `QueryBuilder.unionAll`

```up
func QueryBuilder.unionAll(other: QueryBuilder) -> QueryBuilder
```

Combine this query with another QueryBuilder via `UNION ALL` (preserving duplicates).

Parameters:
- `other`: Right-hand SELECT QueryBuilder.

Returns: Self QueryBuilder.

### `QueryBuilder.intersect`

```up
func QueryBuilder.intersect(other: QueryBuilder) -> QueryBuilder
```

Combine this query with another QueryBuilder via `INTERSECT`.

Parameters:
- `other`: Right-hand SELECT QueryBuilder.

Returns: Self QueryBuilder.

### `QueryBuilder.except`

```up
func QueryBuilder.except(other: QueryBuilder) -> QueryBuilder
```

Combine this query with another QueryBuilder via `EXCEPT`.

Parameters:
- `other`: Right-hand SELECT QueryBuilder.

Returns: Self QueryBuilder.

### `QueryBuilder.clone`

```up
func QueryBuilder.clone() -> QueryBuilder
```

Return an independent clone of this QueryBuilder.

Returns: Cloned QueryBuilder.

### `queryFrom`

```up
func queryFrom(table: str, alias: str = "") -> QueryBuilder
```

Construct a new fluent QueryBuilder starting from a table name.

Parameters:
- `table`: Primary SQL table name.
- `alias`: Optional table alias.

Returns: Fresh QueryBuilder instance.

### `queryFromSubquery`

```up
func queryFromSubquery(sub: QueryBuilder, aliasName: str) -> QueryBuilder
```

Construct a QueryBuilder reading from a derived-table subquery `FROM (sub) AS aliasName`.

Parameters:
- `sub`: Inner SELECT QueryBuilder.
- `aliasName`: Derived table alias.

Returns: QueryBuilder targeting the derived table.

<a id="query-mutation"></a>
## Fluent DML Mutation Builders

Dialect-agnostic InsertBuilder, UpsertBuilder, UpdateBuilder, and DeleteBuilder specifications.

### `InsertBuilder`

```up
class InsertBuilder
```

Fluent dialect-agnostic INSERT / multi-row INSERT specification builder.

Fields:
- `table: str`
- `columns: List<str>`
- `rows: List<List<SqlValue>>`
- `returningCols: List<str>`

### `InsertBuilder.init`

```up
func InsertBuilder.init(table: str) -> InsertBuilder
```

Create an InsertBuilder targeting `table`.

Parameters:
- `table`: Physical SQL table name.

### `InsertBuilder.cols`

```up
func InsertBuilder.cols(cols: List<str>) -> InsertBuilder
```

Set ordered physical column names for the INSERT statement.

Parameters:
- `cols`: Ordered SQL column names.

Returns: Self InsertBuilder.

### `InsertBuilder.values`

```up
func InsertBuilder.values(vals: List<SqlValue>) -> InsertBuilder
```

Append one ordered value row matching `columns`.

Parameters:
- `vals`: Ordered SqlValue list.

Returns: Self InsertBuilder.

### `InsertBuilder.row`

```up
func InsertBuilder.row(rowMap: Map<str, SqlValue>) -> InsertBuilder
```

Append a column/value map as a single row, initializing `columns` in sorted order when unset.

Parameters:
- `rowMap`: Column-to-SqlValue map.

Returns: Self InsertBuilder.

### `InsertBuilder.returning`

```up
func InsertBuilder.returning(cols: List<str>) -> InsertBuilder
```

Request RETURNING / OUTPUT INSERTED columns.

Parameters:
- `cols`: Column names to return after insert.

Returns: Self InsertBuilder.

### `UpsertBuilder`

```up
class UpsertBuilder
```

Fluent dialect-agnostic UPSERT (`ON CONFLICT`, `ON DUPLICATE KEY UPDATE`, or `MERGE INTO`) builder.

Fields:
- `table: str`
- `columns: List<str>`
- `vals: List<SqlValue>`
- `conflictCols: List<str>`
- `updateCols: List<str>`
- `returningCols: List<str>`

### `UpsertBuilder.init`

```up
func UpsertBuilder.init(table: str) -> UpsertBuilder
```

Create an UpsertBuilder targeting `table`.

Parameters:
- `table`: Physical SQL table name.

### `UpsertBuilder.valuesMap`

```up
func UpsertBuilder.valuesMap(rowMap: Map<str, SqlValue>) -> UpsertBuilder
```

Set column names and matching values from a Map.

Parameters:
- `rowMap`: Column-to-SqlValue map.

Returns: Self UpsertBuilder.

### `UpsertBuilder.colsValues`

```up
func UpsertBuilder.colsValues(cols: List<str>, vals: List<SqlValue>) -> UpsertBuilder
```

Set explicit ordered columns and matching values.

Parameters:
- `cols`: Ordered SQL column names.
- `vals`: Ordered SqlValue list.

Returns: Self UpsertBuilder.

### `UpsertBuilder.onConflict`

```up
func UpsertBuilder.onConflict(cols: List<str>) -> UpsertBuilder
```

Specify the unique/primary-key conflict target columns.

Parameters:
- `cols`: Conflict target column names.

Returns: Self UpsertBuilder.

### `UpsertBuilder.doUpdate`

```up
func UpsertBuilder.doUpdate(cols: List<str>) -> UpsertBuilder
```

Specify columns updated on conflict (leave empty for DO NOTHING).

Parameters:
- `cols`: Column names to update on conflict.

Returns: Self UpsertBuilder.

### `UpsertBuilder.returning`

```up
func UpsertBuilder.returning(cols: List<str>) -> UpsertBuilder
```

Request RETURNING columns after upsert.

Parameters:
- `cols`: Column names to return.

Returns: Self UpsertBuilder.

### `UpdateBuilder`

```up
class UpdateBuilder
```

Fluent dialect-agnostic UPDATE specification builder.

Fields:
- `table: str`
- `columns: List<str>`
- `vals: List<SqlValue>`
- `wheres: List<Expr>`
- `returningCols: List<str>`

### `UpdateBuilder.init`

```up
func UpdateBuilder.init(table: str) -> UpdateBuilder
```

Create an UpdateBuilder targeting `table`.

Parameters:
- `table`: Physical SQL table name.

### `UpdateBuilder.set`

```up
func UpdateBuilder.set(colName: str, val: SqlValue) -> UpdateBuilder
```

Add a single column assignment (`SET colName = val`).

Parameters:
- `colName`: Target column name.
- `val`: Bound SqlValue.

Returns: Self UpdateBuilder.

### `UpdateBuilder.setMap`

```up
func UpdateBuilder.setMap(patch: Map<str, SqlValue>) -> UpdateBuilder
```

Add multiple column assignments from a Map in sorted column order.

Parameters:
- `patch`: Column-to-SqlValue patch map.

Returns: Self UpdateBuilder.

### `UpdateBuilder.filter`

```up
func UpdateBuilder.filter(pred: Expr) -> UpdateBuilder
```

Append a WHERE predicate constraining updated rows.

Parameters:
- `pred`: Boolean Expr predicate.

Returns: Self UpdateBuilder.

### `UpdateBuilder.returning`

```up
func UpdateBuilder.returning(cols: List<str>) -> UpdateBuilder
```

Request RETURNING columns after update.

Parameters:
- `cols`: Column names to return.

Returns: Self UpdateBuilder.

### `DeleteBuilder`

```up
class DeleteBuilder
```

Fluent dialect-agnostic DELETE specification builder.

Fields:
- `table: str`
- `wheres: List<Expr>`
- `returningCols: List<str>`

### `DeleteBuilder.init`

```up
func DeleteBuilder.init(table: str) -> DeleteBuilder
```

Create a DeleteBuilder targeting `table`.

Parameters:
- `table`: Physical SQL table name.

### `DeleteBuilder.filter`

```up
func DeleteBuilder.filter(pred: Expr) -> DeleteBuilder
```

Append a WHERE predicate constraining deleted rows.

Parameters:
- `pred`: Boolean Expr predicate.

Returns: Self DeleteBuilder.

### `DeleteBuilder.returning`

```up
func DeleteBuilder.returning(cols: List<str>) -> DeleteBuilder
```

Request RETURNING columns after delete.

Parameters:
- `cols`: Column names to return.

Returns: Self DeleteBuilder.

### `insertInto`

```up
func insertInto(table: str) -> InsertBuilder
```

Construct a fluent InsertBuilder for `table`.

Parameters:
- `table`: Target table name.

Returns: Fresh InsertBuilder.

### `upsertInto`

```up
func upsertInto(table: str) -> UpsertBuilder
```

Construct a fluent UpsertBuilder for `table`.

Parameters:
- `table`: Target table name.

Returns: Fresh UpsertBuilder.

### `updateTable`

```up
func updateTable(table: str) -> UpdateBuilder
```

Construct a fluent UpdateBuilder for `table`.

Parameters:
- `table`: Target table name.

Returns: Fresh UpdateBuilder.

### `deleteFrom`

```up
func deleteFrom(table: str) -> DeleteBuilder
```

Construct a fluent DeleteBuilder for `table`.

Parameters:
- `table`: Target table name.

Returns: Fresh DeleteBuilder.

<a id="query-eval"></a>
## In-Memory Expression & Aggregate Evaluator

Pure-up SQL expression, LIKE/ILIKE, JSON/JSONB containment, and aggregate group evaluator powering MemoryDriver and upquery parity tests.

### `sqlLikeMatch`

```up
func sqlLikeMatch(text: str, pattern: str, caseInsensitive: bool) -> bool
```

Evaluate a SQL LIKE pattern (`%` matches any sequence, `_` matches any single character) against text.

Parameters:
- `text`: Candidate string.
- `pattern`: SQL LIKE pattern.
- `caseInsensitive`: True for ILIKE matching.

Returns: True when text matches pattern.

### `jsonWalkSegs`

```up
func jsonWalkSegs(node: Json, segs: List<str>, idx: int) -> SqlValue
```

Recursively traverse a parsed Json DOM along dot-separated path segments without aliasing parent handles.

Parameters:
- `node`: Current Json DOM node.
- `segs`: Ordered path segments.
- `idx`: Current segment index.

Returns: Extracted SqlValue (or sqlNull() when missing/null).

### `jsonDomContains`

```up
func jsonDomContains(container: Json, subset: Json) -> bool
```

Recursively test whether `container` structurally contains every key/value in `subset` (PostgreSQL JSONB `@>` semantics).

Parameters:
- `container`: Parsed container Json DOM node.
- `subset`: Parsed subset Json DOM node.

Returns: True when `container @> subset`.

### `evalBinaryOnRow`

```up
func evalBinaryOnRow(expr: Expr, row: Map<str, SqlValue>) -> SqlValue
```

Evaluate a binary SQL operator expression (`AND`, `OR`, comparisons, arithmetic) against a row map.

Parameters:
- `expr`: Binary Expr node.
- `row`: Input row map.

Returns: Evaluated SqlValue.

### `evalScalarFuncOnRow`

```up
func evalScalarFuncOnRow(expr: Expr, row: Map<str, SqlValue>) -> SqlValue
```

Evaluate scalar SQL functions (`COALESCE`, `NULLIF`, `LOWER`, `UPPER`, `LENGTH`) against a row map.

Parameters:
- `expr`: Function Expr node.
- `row`: Input row map.

Returns: Evaluated SqlValue.

### `evalExprOnRow`

```up
func evalExprOnRow(expr: Expr, row: Map<str, SqlValue>) -> SqlValue
```

Evaluate an Expr against a single Row for in-memory `upquery` equivalence and pure-`up` driver execution.

Parameters:
- `expr`: Expression AST node.
- `row`: Input row map.

Returns: Evaluated SqlValue.

### `evalAggFuncOnRows`

```up
func evalAggFuncOnRows(expr: Expr, rowsToEval: List<Map<str, SqlValue>>) -> SqlValue
```

Evaluate an aggregate function (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `STRING_AGG`) over a filtered row slice.

Parameters:
- `expr`: Aggregate function Expr node.
- `rowsToEval`: Rows already filtered by optional `FILTER (WHERE ...)`.

Returns: Aggregated SqlValue.

### `evalAggOnGroup`

```up
func evalAggOnGroup(expr: Expr, groupRows: List<Map<str, SqlValue>>) -> SqlValue
```

Evaluate an aggregate Expr over a group of rows for in-memory `upquery` semantic verification.

Parameters:
- `expr`: Aggregate or group-key expression.
- `groupRows`: Rows belonging to one group.

Returns: Aggregated SqlValue.

<a id="upquery"></a>
## Native upquery SQL Pushdown

First-class @upqueryProvider SQL pushdown compiler lowering native up v0.4.2 upquery clauses into parameterized multi-dialect DbQuery pipelines.

### `parseUpQueryParam`

```up
func parseUpQueryParam(ty: str, raw: str) -> SqlValue
```

Convert a captured `upquery` runtime parameter string and type tag into a typed SqlValue.

Parameters:
- `ty`: Parameter type string emitted by the compiler (`int`, `float`, `bool`, `str`, `nil`, or optional variants).
- `raw`: String representation of the captured parameter value.

Returns: Strongly typed SqlValue ready for parameterized SQL binding.

### `UpQueryJoinClause`

```up
class UpQueryJoinClause
```

Deferred JOIN clause captured during `upquery` builder-chain lowering before parameter binding completes.

Fields:
- `kind: str`
- `alias: str`
- `targetTable: str`
- `onJson: str`

### `UpQueryJoinClause.init`

```up
func UpQueryJoinClause.init(kind: str, alias: str, targetTable: str, onJson: str) -> UpQueryJoinClause
```

Create an UpQueryJoinClause record.

Parameters:
- `kind`: Join kind (`inner`, `left`, or `cross`).
- `alias`: Query alias bound to the joined source.
- `targetTable`: Target SQL table name resolved via `upquerySource()`.
- `onJson`: Serialized JSON AST for the ON predicate (or `"null"` for cross join).

### `UpQueryTranslator`

```up
class UpQueryTranslator
```

Translates `up v0.4.2` `@upqueryProvider` JSON expression AST nodes into parameterized `up.orm` Expr nodes.

Fields:
- `db: Database`
- `aliasToTable: Map<str, str>`
- `paramVals: List<str>`
- `paramTypes: List<str>`
- `hasGroupKey: bool`
- `groupKeyJson: str`
- `hasGroupItem: bool`
- `groupItemJson: str`
- `db: Database,`
- `aliasToTable: Map<str, str>,`
- `paramVals: List<str>,`
- `paramTypes: List<str>,`

### `UpQueryTranslator.init`

```up
func UpQueryTranslator.init(db: Database, aliasToTable: Map<str, str>, paramVals: List<str>, paramTypes: List<str>, groupKeyJson: str = "", groupItemJson: str = "") -> UpQueryTranslator
```

Create an UpQueryTranslator bound to a Database, alias map, captured parameters, and optional group metadata.

Parameters:
- `db`: Target Database (used for optional schema column-name mapping).
- `aliasToTable`: Map from query alias (`u`, `o`, `p`) to SQL table name (`users`, `orders`, `payments`).
- `paramVals`: Captured runtime parameter string values in index order.
- `paramTypes`: Captured runtime parameter type tags in index order.
- `groupKeyJson`: Serialized JSON AST of the GROUP BY key expression, or empty string.
- `groupItemJson`: Serialized JSON AST of the grouped item expression, or empty string.

### `UpQueryTranslator.resolveColumn`

```up
func UpQueryTranslator.resolveColumn(alias: str, field: str) -> str
```

Resolve a model field name on a query alias into its SQL column name using registered TableMeta when present.

Parameters:
- `alias`: Query table alias.
- `field`: Model field name from the `upquery` AST.

Returns: Physical SQL column name.

### `UpQueryTranslator.isNilLit`

```up
func UpQueryTranslator.isNilLit(node: Json) -> bool
```

Return true when a JSON AST node represents the `nil` literal.

Parameters:
- `node`: Parsed JSON AST node.

Returns: True when node is `{"op":"lit","type":"nil"}`.

### `UpQueryTranslator.resolveParam`

```up
func UpQueryTranslator.resolveParam(idx: int, fallbackType: str) -> SqlValue
```

Resolve a captured parameter index into its typed SqlValue.

Parameters:
- `idx`: Zero-based parameter index.
- `fallbackType`: Type tag embedded in the JSON AST node when paramTypes is empty.

Returns: Typed SqlValue.

### `UpQueryTranslator.extractStrArg`

```up
func UpQueryTranslator.extractStrArg(node: Json) -> str
```

Extract a plain string value from a literal or bound parameter node for SQL LIKE pattern pushdown.

Parameters:
- `node`: JSON AST node.

Returns: Underlying string value.

### `UpQueryTranslator.translateExpr`

```up
func UpQueryTranslator.translateExpr(node: Json, lamArg: str = "") -> Expr
```

Translate a parsed JSON AST node into a parameterized `up.orm` Expr.

Parameters:
- `node`: Parsed JSON AST node emitted by `up v0.4.2`.
- `lamArg`: Active aggregate lambda parameter name (empty outside aggregate lambdas).

Returns: Translated Expr node.

### `UpQueryTranslator.expandSelect`

```up
func UpQueryTranslator.expandSelect(selNode: Json) -> List<Expr>
```

Expand a SELECT projection AST node (single expression, tuple, or constructor) into SQL SELECT expressions.

Parameters:
- `selNode`: Parsed SELECT JSON AST node.

Returns: Ordered list of projected Expr nodes.

### `UpQueryTranslator.expandGroupBy`

```up
func UpQueryTranslator.expandGroupBy(gkNode: Json) -> List<Expr>
```

Expand a GROUP BY key AST node (single key or composite tuple) into SQL GROUP BY expressions.

Parameters:
- `gkNode`: Parsed GROUP BY key JSON AST node.

Returns: Ordered list of grouping Expr nodes.

### `NativeUpQueryBuilder`

```up
class NativeUpQueryBuilder
```

First-class `up v0.4.2` `@upqueryProvider` builder chain that lowers native `upquery` clauses into a parameterized DbQuery.

Fields:
- `db: Database`
- `baseTable: str`
- `baseAlias: str`
- `joins: List<UpQueryJoinClause>`
- `paramVals: List<str>`
- `paramTypes: List<str>`
- `whereJson: str`
- `groupAlias: str`
- `groupKeyJson: str`
- `groupItemJson: str`
- `havingJson: str`
- `orderJsons: List<str>`
- `orderDirs: List<str>`
- `distinctFlag: bool`
- `skipVal: int`
- `takeVal: int`

### `NativeUpQueryBuilder.init`

```up
func NativeUpQueryBuilder.init(db: Database, baseTable: str, baseAlias: str) -> NativeUpQueryBuilder
```

Construct a NativeUpQueryBuilder for a primary table and query alias.

Parameters:
- `db`: Owning Database instance.
- `baseTable`: Primary SQL table name.
- `baseAlias`: Alias bound in the `from <alias> in ...` clause.

### `NativeUpQueryBuilder.upqueryJoin`

```up
func NativeUpQueryBuilder.upqueryJoin(kind: str, alias: str, targetTable: str, onJson: str) -> NativeUpQueryBuilder
```

Record a `join`, `left join`, or `cross join` clause emitted by the compiler.

Parameters:
- `kind`: Join kind (`inner`, `left`, `cross`).
- `alias`: Joined source alias.
- `targetTable`: Target SQL table name returned by `upquerySource()`.
- `onJson`: Serialized ON predicate JSON AST (or `"null"`).

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryParam`

```up
func NativeUpQueryBuilder.upqueryParam(idx: int, ty: str, val: str) -> NativeUpQueryBuilder
```

Bind an indexed runtime parameter captured from outer scope variables.

Parameters:
- `idx`: Zero-based parameter index.
- `ty`: Compiler type tag (`int`, `float`, `bool`, `str`, `nil`).
- `val`: Stringified parameter value.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryWhere`

```up
func NativeUpQueryBuilder.upqueryWhere(exprJson: str) -> NativeUpQueryBuilder
```

Record the WHERE predicate JSON AST.

Parameters:
- `exprJson`: Serialized WHERE predicate JSON AST.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryGroupBy`

```up
func NativeUpQueryBuilder.upqueryGroupBy(gAlias: str, keyJson: str, itemJson: str) -> NativeUpQueryBuilder
```

Record the GROUP BY key and grouped item JSON AST.

Parameters:
- `gAlias`: Group handle alias (`into g`).
- `keyJson`: Serialized grouping key JSON AST.
- `itemJson`: Serialized grouped item JSON AST.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryHaving`

```up
func NativeUpQueryBuilder.upqueryHaving(exprJson: str) -> NativeUpQueryBuilder
```

Record the HAVING predicate JSON AST.

Parameters:
- `exprJson`: Serialized HAVING predicate JSON AST.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryOrderBy`

```up
func NativeUpQueryBuilder.upqueryOrderBy(exprJson: str, dir: str) -> NativeUpQueryBuilder
```

Append an ORDER BY sort key and direction (`asc` or `desc`).

Parameters:
- `exprJson`: Serialized sort key JSON AST.
- `dir`: Sort direction string (`asc` or `desc`).

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryDistinct`

```up
func NativeUpQueryBuilder.upqueryDistinct() -> NativeUpQueryBuilder
```

Enable SQL DISTINCT projection.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upquerySkip`

```up
func NativeUpQueryBuilder.upquerySkip(n: int) -> NativeUpQueryBuilder
```

Set SQL OFFSET (`skip`).

Parameters:
- `n`: Number of rows to skip.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upqueryTake`

```up
func NativeUpQueryBuilder.upqueryTake(n: int) -> NativeUpQueryBuilder
```

Set SQL LIMIT (`take`).

Parameters:
- `n`: Maximum number of rows to return.

Returns: Self NativeUpQueryBuilder.

### `NativeUpQueryBuilder.upquerySelect`

```up
func NativeUpQueryBuilder.upquerySelect(selJson: str, selType: str) -> DbQuery
```

Finalize the accumulated `upquery` AST into a parameterized, dialect-aware DbQuery ready for `.toSql()` or `.all()`.

Parameters:
- `selJson`: Serialized SELECT projection JSON AST.
- `selType`: Compiler-inferred `up` result type string.

Returns: Parameterized DbQuery bound to the active Database.

### `compileUpQueryPlanJson`

```up
func compileUpQueryPlanJson(db: Database, baseTable: str, planJson: str, params: List<str>, aliasTables: Map<str, str> = Map<str, str>()) -> DbQuery
```

Compile a single-shot `upqueryPlan(planJson, params)` payload into a parameterized DbQuery.

Parameters:
- `db`: Target Database instance.
- `baseTable`: Primary SQL table name.
- `planJson`: Full query plan JSON emitted by `up v0.4.2` single-shot `@upqueryProvider`.
- `params`: Captured runtime parameter string values in index order.
- `aliasTables`: Optional map from join aliases to physical SQL table names.

Returns: Parameterized DbQuery bound to `db`.

### `DbTable`

```up
class DbTable
```

Typed `@upqueryProvider` table source enabling native `from u in users ... select ...` SQL pushdown with compile-time field checking.

Fields:
- `db: Database`
- `tableName: str`

```up
import reflect
import { DbTable, SqlValue, dbSqlite, schemaFromTypeInfo, sqlBool, sqlFloat, sqlInt, sqlStr } from up.orm

@table("users")
class User {
    @id(auto = true) id: int
    @column("name", type = "varchar(120)", nullable = false) name: str
    active: bool
    func init() { this.id = 0; this.name = ""; this.active = true }
}

@table("orders")
class Order {
    @id(auto = true) id: int
    @foreignKey(ref = "users.id", onDelete = "CASCADE") userId: int
    total: float
    func init() { this.id = 0; this.userId = 0; this.total = 0.0 }
}

func main() {
    db = dbSqlite(":memory:")
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<User>()))
    db.registerTable(schemaFromTypeInfo(reflect.typeInfoJson<Order>()))
    db.syncSchema()
    u = Map<str, SqlValue>(); u["name"] = sqlStr("Alice"); u["active"] = sqlBool(true)
    uid = db.insert("users", u).lastInsertId
    o = Map<str, SqlValue>(); o["userId"] = sqlInt(uid); o["total"] = sqlFloat(1250.0)
    _ = db.insert("orders", o)
    users = DbTable<User>(db, "users")
    orders = DbTable<Order>(db, "orders")
    rs = (from u in users join o in orders on u.id == o.userId where u.active == true select (u.name, o.total)).all()
    print(rs.one().at(0).asStr(), rs.one().at(1).asFloat())
    db.close()
}
```

### `DbTable.init`

```up
func DbTable.init(db: Database, tableName: str) -> DbTable
```

Bind a typed `@upqueryProvider` table handle to a Database and SQL table name.

Parameters:
- `db`: Target Database instance.
- `tableName`: Physical SQL table name.

### `DbTable.upquerySource`

```up
func DbTable.upquerySource() -> str
```

Return the physical SQL table name when this DbTable appears in a JOIN target position.

Returns: Physical SQL table name.

### `DbTable.upqueryBegin`

```up
func DbTable.upqueryBegin(alias: str) -> NativeUpQueryBuilder
```

Begin a native `upquery` SQL pushdown builder chain for this table.

Parameters:
- `alias`: Query alias bound by `from <alias> in <table>`.

Returns: NativeUpQueryBuilder bound to this Database and table.

### `DbTable.query`

```up
func DbTable.query(alias: str = "") -> DbQuery
```

Open a fluent DbQuery for this table when mixing native `upquery` and builder-style queries.

Parameters:
- `alias`: Optional SQL table alias.

Returns: Fluent DbQuery targeting this table.

### `SingleShotTable`

```up
class SingleShotTable
```

Single-shot `@upqueryProvider` table source implementing the `upqueryPlan(planJson, params)` compiler protocol.

Fields:
- `db: Database`
- `tableName: str`
- `aliasTables: Map<str, str>`

### `SingleShotTable.init`

```up
func SingleShotTable.init(db: Database, tableName: str, aliasTables: Map<str, str> = Map<str, str>()) -> SingleShotTable
```

Create a SingleShotTable bound to a Database, SQL table name, and optional join alias-to-table map.

Parameters:
- `db`: Target Database instance.
- `tableName`: Physical SQL table name.
- `aliasTables`: Optional map of join aliases to SQL table names.

### `SingleShotTable.upquerySource`

```up
func SingleShotTable.upquerySource() -> str
```

Return the physical SQL table name.

Returns: Physical SQL table name.

### `SingleShotTable.upqueryPlan`

```up
func SingleShotTable.upqueryPlan(planJson: str, params: List<str>) -> DbQuery
```

Compile a compiler-emitted single-shot `upqueryPlan` JSON payload into a parameterized DbQuery.

Parameters:
- `planJson`: Full query plan JSON emitted by `up v0.4.2`.
- `params`: Captured runtime parameters as strings.

Returns: Parameterized DbQuery bound to the active Database.

<a id="dialect"></a>
## SQL Dialect Compiler Core (SELECT, JSON/JSONB & DDL)

Abstract SqlDialect base class compiling parameterized SELECT, CTE, Derived Tables, JOIN, Window, Subquery, Set Ops, JSON/JSONB, EXPLAIN, and DDL.

### `CompiledSql`

```up
class CompiledSql
```

Compiled SQL statement paired with ordered bound parameter values.

Fields:
- `sql: str`
- `params: List<SqlValue>`
- `dialect: int`

### `CompiledSql.init`

```up
func CompiledSql.init(sql: str, params: List<SqlValue>, dialect: int) -> CompiledSql
```

Create a CompiledSql bundle.

Parameters:
- `sql`: Dialect-specific parameterized SQL text.
- `params`: Ordered SqlValue parameters matching dialect placeholders.
- `dialect`: DialectKind variant used during compilation.

### `sanitizeSqlIdent`

```up
func sanitizeSqlIdent(ident: str) -> str
```

Strict identifier sanitizer rejecting empty names and embedded NUL bytes.

Parameters:
- `ident`: Raw SQL identifier.

Returns: Validated identifier string.

### `sanitizeJsonPath`

```up
func sanitizeJsonPath(path: str) -> str
```

Validate a JSON path expression against SQL injection characters (`;`, quotes, comments, control bytes, whitespace).

Parameters:
- `path`: JSON path or key (for example "$.user.tier", "items[0].name", or "tier").

Returns: Validated JSON path string (throws SyntaxError on unsafe characters).

### `validateSortColumn`

```up
func validateSortColumn(colName: str, allowedCols: List<str>) -> str
```

Validate a dynamic user-supplied sort column name against an explicit whitelist to prevent sort-column injection.

Parameters:
- `colName`: Candidate sort column name.
- `allowedCols`: Whitelisted physical column names.

Returns: Validated column name (throws SyntaxError when not whitelisted).

### `quoteDoubleIdent`

```up
func quoteDoubleIdent(ident: str) -> str
```

Quote an identifier using ANSI double quotes, escaping embedded quotes as `""`.

Parameters:
- `ident`: Raw identifier.

Returns: Double-quoted SQL identifier.

### `quoteBacktickIdent`

```up
func quoteBacktickIdent(ident: str) -> str
```

Quote an identifier using MySQL backticks, escaping embedded backticks as `` `` ``.

Parameters:
- `ident`: Raw identifier.

Returns: Backtick-quoted SQL identifier.

### `quoteBracketIdent`

```up
func quoteBracketIdent(ident: str) -> str
```

Quote an identifier using SQL Server square brackets, escaping `]` as `]]`.

Parameters:
- `ident`: Raw identifier.

Returns: Bracket-quoted SQL identifier.

### `SqlDialect`

```up
class SqlDialect
```

Base SQL Dialect class implementing the parameterized SELECT/DDL SQL compiler with virtual dialect hooks.

### `SqlDialect.kind`

```up
func SqlDialect.kind() -> int
```

Return the DialectKind variant of this dialect.

### `SqlDialect.name`

```up
func SqlDialect.name() -> str
```

Return the lowercase name of this dialect.

### `SqlDialect.quoteIdent`

```up
func SqlDialect.quoteIdent(ident: str) -> str
```

Quote and strictly escape a SQL identifier according to dialect rules.

### `SqlDialect.placeholder`

```up
func SqlDialect.placeholder(index: int) -> str
```

Format a 1-based parameter placeholder (`?`, `$1`, `@p1`, or `:1`).

### `SqlDialect.columnTypeSql`

```up
func SqlDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map a ColumnMeta to its native dialect DDL column type string.

### `SqlDialect.columnDefSql`

```up
func SqlDialect.columnDefSql(col: ColumnMeta) -> str
```

Emit dialect-specific primary key + auto-increment column definition fragment.

### `SqlDialect.supportsReturning`

```up
func SqlDialect.supportsReturning() -> bool
```

Return true when dialect supports `RETURNING ...` on INSERT/UPDATE/DELETE.

### `SqlDialect.supportsOutputInserted`

```up
func SqlDialect.supportsOutputInserted() -> bool
```

Return true when dialect uses MSSQL `OUTPUT INSERTED.*` syntax.

### `SqlDialect.supportsDistinctOn`

```up
func SqlDialect.supportsDistinctOn() -> bool
```

Return true when dialect supports `SELECT DISTINCT ON (...)`.

### `SqlDialect.supportsILike`

```up
func SqlDialect.supportsILike() -> bool
```

Return true when dialect natively supports `ILIKE`.

### `SqlDialect.supportsOnConflict`

```up
func SqlDialect.supportsOnConflict() -> bool
```

Return true when dialect supports `ON CONFLICT (...) DO UPDATE SET ...`.

### `SqlDialect.supportsOnDuplicateKey`

```up
func SqlDialect.supportsOnDuplicateKey() -> bool
```

Return true when dialect uses MySQL `ON DUPLICATE KEY UPDATE ...`.

### `SqlDialect.supportsMergeUpsert`

```up
func SqlDialect.supportsMergeUpsert() -> bool
```

Return true when dialect uses ANSI `MERGE INTO ...` for upserts.

### `SqlDialect.usesFetchNextPagination`

```up
func SqlDialect.usesFetchNextPagination() -> bool
```

Return true when dialect uses MSSQL `TOP (N)` / `OFFSET ... ROWS FETCH NEXT ... ROWS ONLY`.

### `SqlDialect.usesOraclePagination`

```up
func SqlDialect.usesOraclePagination() -> bool
```

Return true when dialect uses Oracle `FETCH FIRST N ROWS ONLY` syntax.

### `SqlDialect.quoteTable`

```up
func SqlDialect.quoteTable(tableName: str) -> str
```

Quote a potentially schema-qualified table reference (`schema.table` or `table`).

Parameters:
- `tableName`: Physical table name, optionally prefixed with `schema.`.

Returns: Safely quoted SQL table reference.

### `SqlDialect.supportsFilterClause`

```up
func SqlDialect.supportsFilterClause() -> bool
```

Return true when this dialect supports SQL-standard aggregate `FILTER (WHERE ...)` syntax.

### `SqlDialect.compileJsonExtract`

```up
func SqlDialect.compileJsonExtract(colSql: str, path: str) -> str
```

Compile a dialect-aware JSON/JSONB path extraction expression.

Parameters:
- `colSql`: Already-compiled SQL expression for the JSON column.
- `path`: JSON path string (for example "$.user.tier" or "user.tier").

Returns: Dialect-specific SQL JSON extraction expression.

### `SqlDialect.compileJsonArrow`

```up
func SqlDialect.compileJsonArrow(colSql: str, key: str) -> str
```

Compile a JSON object arrow extraction (`->` on PostgreSQL, `JSON_EXTRACT`/`json_extract` elsewhere).

Parameters:
- `colSql`: Already-compiled SQL expression for the JSON column.
- `key`: JSON object key name.

Returns: Dialect-specific JSON object extraction SQL.

### `SqlDialect.compileJsonArrowText`

```up
func SqlDialect.compileJsonArrowText(colSql: str, keyOrPath: str) -> str
```

Compile a JSON text arrow extraction (`->>` / `#>>` on PostgreSQL, `JSON_UNQUOTE(JSON_EXTRACT(...))` on MySQL, `json_extract` on SQLite).

Parameters:
- `colSql`: Already-compiled SQL expression for the JSON column.
- `keyOrPath`: JSON key or dot path.

Returns: Dialect-specific JSON text extraction SQL.

### `SqlDialect.compileJsonContains`

```up
func SqlDialect.compileJsonContains(colSql: str, rhsPlaceholder: str) -> str
```

Compile a JSON/JSONB containment predicate (`@>` on PostgreSQL, `JSON_CONTAINS` on MySQL, `instr` fallback on SQLite).

Parameters:
- `colSql`: Already-compiled SQL expression for the JSON column.
- `rhsPlaceholder`: Bound parameter placeholder carrying the subset JSON document.

Returns: Dialect-specific JSON containment predicate SQL.

### `SqlDialect.stringAggSql`

```up
func SqlDialect.stringAggSql(exprSql: str, sepSql: str) -> str
```

Compile dialect-specific string aggregation (`STRING_AGG` / `GROUP_CONCAT` / `LISTAGG`).

### `SqlDialect.lockClause`

```up
func SqlDialect.lockClause(lockMode: int) -> str
```

Compile trailing pessimistic lock clause (`FOR UPDATE`, `FOR SHARE`, `SKIP LOCKED`, `NOWAIT`).

### `SqlDialect.tableHintClause`

```up
func SqlDialect.tableHintClause(lockMode: int) -> str
```

Compile optional FROM-table lock hints (used by MSSQL `WITH (UPDLOCK, ROWLOCK, READPAST)`).

### `SqlDialect.compileBeginTx`

```up
func SqlDialect.compileBeginTx(isolation: int) -> List<str>
```

Compile dialect-specific transaction BEGIN statement list.

### `SqlDialect.compileSavepoint`

```up
func SqlDialect.compileSavepoint(name: str) -> str
```

Compile a `SAVEPOINT name` statement.

### `SqlDialect.compileReleaseSavepoint`

```up
func SqlDialect.compileReleaseSavepoint(name: str) -> str
```

Compile a `RELEASE SAVEPOINT name` statement.

### `SqlDialect.compileRollbackToSavepoint`

```up
func SqlDialect.compileRollbackToSavepoint(name: str) -> str
```

Compile a `ROLLBACK TO SAVEPOINT name` statement.

### `SqlDialect.compileExplain`

```up
func SqlDialect.compileExplain(sql: str, analyze: bool = false) -> str
```

Compile a dialect-specific `EXPLAIN` or `EXPLAIN ANALYZE` statement wrapping `sql`.

Parameters:
- `sql`: Compiled SQL query to explain.
- `analyze`: When true, emit an `EXPLAIN ANALYZE` variant where supported.

Returns: Executable EXPLAIN SQL string.

### `SqlDialect.compileStatementTimeoutSql`

```up
func SqlDialect.compileStatementTimeoutSql(timeoutMs: int) -> str
```

Compile a dialect-specific statement/lock timeout configuration SQL command, or empty string if handled out-of-band.

Parameters:
- `timeoutMs`: Timeout threshold in milliseconds (0 disables timeout).

Returns: Dialect timeout SQL statement or "".

### `SqlDialect.bindParam`

```up
func SqlDialect.bindParam(v: SqlValue, params: List<SqlValue>) -> str
```

Bind a parameter value and return its dialect placeholder string.

### `SqlDialect.rewriteRawSql`

```up
func SqlDialect.rewriteRawSql(rawSql: str, rawParams: List<SqlValue>, outParams: List<SqlValue>) -> str
```

Rewrite `?` placeholders inside a parameterized raw SQL fragment into dialect placeholders.

### `SqlDialect.compileFuncExpr`

```up
func SqlDialect.compileFuncExpr(expr: Expr, subqueries: List<QuerySpec>, params: List<SqlValue>) -> str
```

Compile a function call or aggregate expression (handling `STRING_AGG`, `DISTINCT`, and `FILTER (WHERE ...)`).

### `SqlDialect.compileWindowExpr`

```up
func SqlDialect.compileWindowExpr(expr: Expr, subqueries: List<QuerySpec>, params: List<SqlValue>) -> str
```

Compile a SQL window function expression (`FN(...) OVER (PARTITION BY ... ORDER BY ... frame)`).

### `SqlDialect.compileExpr`

```up
func SqlDialect.compileExpr(expr: Expr, subqueries: List<QuerySpec>, params: List<SqlValue>) -> str
```

Compile an Expr node into dialect SQL while appending bound parameters to `params`.

### `SqlDialect.appendCtesInto`

```up
func SqlDialect.appendCtesInto(sb: StrBuf, spec: QuerySpec, params: List<SqlValue>) -> nil
```

Append CTE (`WITH [RECURSIVE] ...`) preamble clauses into `sb`.

### `SqlDialect.appendFromAndJoinsInto`

```up
func SqlDialect.appendFromAndJoinsInto(sb: StrBuf, spec: QuerySpec, params: List<SqlValue>) -> nil
```

Append FROM table (or derived subquery) and JOIN clauses into `sb`.

### `SqlDialect.appendOrderLimitLockInto`

```up
func SqlDialect.appendOrderLimitLockInto(sb: StrBuf, spec: QuerySpec, params: List<SqlValue>) -> nil
```

Append ORDER BY, pagination (`LIMIT`/`OFFSET`/`FETCH`), and row-level lock clauses into `sb`.

### `SqlDialect.compileSelectInto`

```up
func SqlDialect.compileSelectInto(spec: QuerySpec, params: List<SqlValue>) -> str
```

Compile a QuerySpec into SQL appending parameters to `params` (supports recursive nested queries).

### `SqlDialect.compileSelect`

```up
func SqlDialect.compileSelect(spec: QuerySpec) -> CompiledSql
```

Compile a SELECT QuerySpec into a CompiledSql statement.

Parameters:
- `spec`: QuerySpec IR.

Returns: CompiledSql with SQL text and bound parameters.

### `SqlDialect.compileCreateTable`

```up
func SqlDialect.compileCreateTable(meta: TableMeta, ifNotExists: bool = true) -> str
```

Compile a CREATE TABLE DDL statement from TableMeta (supports schema namespaces, composite PK/FK/UNIQUE, and CHECK constraints).

Parameters:
- `meta`: Table schema metadata.
- `ifNotExists`: Emit `IF NOT EXISTS` when supported.

Returns: DDL SQL string.

### `SqlDialect.compileCreateIndex`

```up
func SqlDialect.compileCreateIndex(table: str, idx: IndexMeta, ifNotExists: bool = true) -> str
```

Compile a CREATE [UNIQUE] INDEX DDL statement (supports standard, partial, and expression indexes).

Parameters:
- `table`: Table name (optionally schema-qualified).
- `idx`: Index metadata.
- `ifNotExists`: Emit `IF NOT EXISTS` when supported.

Returns: DDL SQL string.

### `SqlDialect.compileDropTable`

```up
func SqlDialect.compileDropTable(table: str, ifExists: bool = true) -> str
```

Compile a DROP TABLE DDL statement.

Parameters:
- `table`: Table name.
- `ifExists`: Emit `IF EXISTS` when supported.

Returns: DDL SQL string.

<a id="dialect-dml"></a>
## SQL Dialect DML Compiler (INSERT, UPSERT/MERGE, UPDATE, DELETE)

Portable multi-row INSERT, ON CONFLICT / ON DUPLICATE KEY UPDATE / MERGE INTO upserts, UPDATE, DELETE, and mutation builder compilers.

### `SqlDialect.compileInsert`

```up
func SqlDialect.compileInsert(table: str, cols: List<str>, values: List<SqlValue>, returningCols: List<str> = List<str>()) -> CompiledSql
```

Compile a single-row INSERT statement with optional RETURNING / OUTPUT clause.

Parameters:
- `table`: Target table name.
- `cols`: Ordered column names.
- `values`: Ordered SqlValue payloads matching cols.
- `returningCols`: Optional columns to return.

Returns: CompiledSql statement.

### `SqlDialect.compileInsertMany`

```up
func SqlDialect.compileInsertMany(table: str, cols: List<str>, rows: List<List<SqlValue>>, returningCols: List<str> = List<str>()) -> CompiledSql
```

Compile a multi-row batched INSERT statement.

Parameters:
- `table`: Target table name.
- `cols`: Ordered column names.
- `rows`: Matrix of SqlValue lists (one per inserted row).
- `returningCols`: Optional columns to return.

Returns: CompiledSql statement.

### `SqlDialect.compileUpsert`

```up
func SqlDialect.compileUpsert(table: str, cols: List<str>, values: List<SqlValue>, conflictCols: List<str>, updateCols: List<str>, returningCols: List<str> = List<str>()) -> CompiledSql
```

Compile a portable UPSERT statement (`ON CONFLICT`, `ON DUPLICATE KEY UPDATE`, or `MERGE INTO`).

Parameters:
- `table`: Target table name.
- `cols`: Ordered column names.
- `values`: Ordered SqlValues matching cols.
- `conflictCols`: Unique/PK columns defining conflict identity.
- `updateCols`: Columns to update on conflict (if empty, DO NOTHING).
- `returningCols`: Optional RETURNING columns.

Returns: CompiledSql statement.

### `SqlDialect.compileMergeUpsert`

```up
func SqlDialect.compileMergeUpsert(table: str, cols: List<str>, values: List<SqlValue>, conflictCols: List<str>, updateCols: List<str>) -> CompiledSql
```

Compile ANSI/MSSQL/Oracle `MERGE INTO` upsert statement.

Parameters:
- `table`: Target table name.
- `cols`: Ordered column names.
- `values`: Ordered SqlValues matching cols.
- `conflictCols`: Unique/PK columns defining conflict match.
- `updateCols`: Columns updated when matched.

Returns: CompiledSql MERGE statement.

### `SqlDialect.compileUpdate`

```up
func SqlDialect.compileUpdate(table: str, cols: List<str>, values: List<SqlValue>, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> CompiledSql
```

Compile a parameterized UPDATE statement with optional WHERE and RETURNING clauses.

Parameters:
- `table`: Target table name.
- `cols`: Columns to update.
- `values`: Parameter values matching cols.
- `wheres`: WHERE predicate expressions.
- `returningCols`: Optional RETURNING columns.

Returns: CompiledSql statement.

### `SqlDialect.compileDelete`

```up
func SqlDialect.compileDelete(table: str, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> CompiledSql
```

Compile a parameterized DELETE statement with optional WHERE and RETURNING clauses.

Parameters:
- `table`: Target table name.
- `wheres`: WHERE predicate expressions.
- `returningCols`: Optional RETURNING columns.

Returns: CompiledSql statement.

### `SqlDialect.compileInsertBuilder`

```up
func SqlDialect.compileInsertBuilder(b: InsertBuilder) -> CompiledSql
```

Compile a fluent InsertBuilder into a parameterized CompiledSql statement.

Parameters:
- `b`: InsertBuilder specification.

Returns: CompiledSql statement.

### `SqlDialect.compileUpsertBuilder`

```up
func SqlDialect.compileUpsertBuilder(b: UpsertBuilder) -> CompiledSql
```

Compile a fluent UpsertBuilder into a parameterized CompiledSql statement.

Parameters:
- `b`: UpsertBuilder specification.

Returns: CompiledSql statement.

### `SqlDialect.compileUpdateBuilder`

```up
func SqlDialect.compileUpdateBuilder(b: UpdateBuilder) -> CompiledSql
```

Compile a fluent UpdateBuilder into a parameterized CompiledSql statement.

Parameters:
- `b`: UpdateBuilder specification.

Returns: CompiledSql statement.

### `SqlDialect.compileDeleteBuilder`

```up
func SqlDialect.compileDeleteBuilder(b: DeleteBuilder) -> CompiledSql
```

Compile a fluent DeleteBuilder into a parameterized CompiledSql statement.

Parameters:
- `b`: DeleteBuilder specification.

Returns: CompiledSql statement.

<a id="dialects-sqlite"></a>
## SQLite 3 Dialect

SQLite 3 SQL dialect (? placeholders, double-quote escaping, ON CONFLICT, RETURNING, JSON1, EXPLAIN QUERY PLAN).

### `SqliteDialect`

```up
class SqliteDialect
```

SQLite 3 dialect supporting `?` placeholders, `"ident"` quoting, RETURNING, ON CONFLICT, and JSON1.

### `SqliteDialect.init`

```up
func SqliteDialect.init() -> SqliteDialect
```

Create a SqliteDialect instance.

### `SqliteDialect.kind`

```up
func SqliteDialect.kind() -> int
```

Return DialectKind.Sqlite.

### `SqliteDialect.quoteIdent`

```up
func SqliteDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with double quotes.

### `SqliteDialect.placeholder`

```up
func SqliteDialect.placeholder(index: int) -> str
```

Return SQLite positional placeholder `?`.

### `SqliteDialect.columnTypeSql`

```up
func SqliteDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to SQLite affinity column types.

### `SqliteDialect.columnDefSql`

```up
func SqliteDialect.columnDefSql(col: ColumnMeta) -> str
```

Emit SQLite column definition including `INTEGER PRIMARY KEY AUTOINCREMENT`.

### `SqliteDialect.supportsReturning`

```up
func SqliteDialect.supportsReturning() -> bool
```

SQLite 3.35+ supports RETURNING.

### `SqliteDialect.supportsOnConflict`

```up
func SqliteDialect.supportsOnConflict() -> bool
```

SQLite 3.24+ supports ON CONFLICT DO UPDATE.

### `SqliteDialect.stringAggSql`

```up
func SqliteDialect.stringAggSql(exprSql: str, sepSql: str) -> str
```

SQLite uses `GROUP_CONCAT(expr, sep)`.

### `SqliteDialect.lockClause`

```up
func SqliteDialect.lockClause(lockMode: int) -> str
```

SQLite manages concurrency via database-level locks; omit SELECT FOR UPDATE suffix.

### `SqliteDialect.compileBeginTx`

```up
func SqliteDialect.compileBeginTx(isolation: int) -> List<str>
```

Map IsolationLevel to SQLite BEGIN DEFERRED / IMMEDIATE / EXCLUSIVE.

### `SqliteDialect.compileExplain`

```up
func SqliteDialect.compileExplain(sql: str, analyze: bool = false) -> str
```

Compile SQLite `EXPLAIN QUERY PLAN` statement.

### `SqliteDialect.compileStatementTimeoutSql`

```up
func SqliteDialect.compileStatementTimeoutSql(timeoutMs: int) -> str
```

Compile SQLite `PRAGMA busy_timeout = <ms>` statement.

<a id="dialects-postgres"></a>
## PostgreSQL Dialect

PostgreSQL SQL dialect ($1..$n placeholders, DISTINCT ON, ON CONFLICT, RETURNING, JSONB #>>, SKIP LOCKED, EXPLAIN ANALYZE).

### `PostgresDialect`

```up
class PostgresDialect
```

PostgreSQL 14+ dialect supporting `$1..$n` placeholders, JSONB, DISTINCT ON, ILIKE, RETURNING, and SKIP LOCKED.

### `PostgresDialect.init`

```up
func PostgresDialect.init() -> PostgresDialect
```

Create a PostgresDialect instance.

### `PostgresDialect.kind`

```up
func PostgresDialect.kind() -> int
```

Return DialectKind.Postgres.

### `PostgresDialect.quoteIdent`

```up
func PostgresDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with ANSI double quotes.

### `PostgresDialect.placeholder`

```up
func PostgresDialect.placeholder(index: int) -> str
```

Return PostgreSQL numbered placeholder `$index`.

### `PostgresDialect.columnTypeSql`

```up
func PostgresDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to native PostgreSQL DDL types (`BIGSERIAL`, `JSONB`, `TIMESTAMPTZ`, `UUID`, `BYTEA`).

### `PostgresDialect.supportsReturning`

```up
func PostgresDialect.supportsReturning() -> bool
```

PostgreSQL supports RETURNING.

### `PostgresDialect.supportsDistinctOn`

```up
func PostgresDialect.supportsDistinctOn() -> bool
```

PostgreSQL supports DISTINCT ON (...).

### `PostgresDialect.supportsILike`

```up
func PostgresDialect.supportsILike() -> bool
```

PostgreSQL supports native ILIKE.

### `PostgresDialect.supportsOnConflict`

```up
func PostgresDialect.supportsOnConflict() -> bool
```

PostgreSQL supports ON CONFLICT DO UPDATE.

### `PostgresDialect.compileExplain`

```up
func PostgresDialect.compileExplain(sql: str, analyze: bool = false) -> str
```

Compile PostgreSQL `EXPLAIN` or `EXPLAIN (ANALYZE, BUFFERS)` statement.

### `PostgresDialect.compileStatementTimeoutSql`

```up
func PostgresDialect.compileStatementTimeoutSql(timeoutMs: int) -> str
```

Compile PostgreSQL `SET statement_timeout = <ms>` command.

<a id="dialects-mysql"></a>
## MySQL 8 & MariaDB Dialects

MySQL 8 and MariaDB SQL dialects (? placeholders, backtick quoting, ON DUPLICATE KEY UPDATE, MariaDB RETURNING).

### `MysqlDialect`

```up
class MysqlDialect
```

MySQL 8+ dialect supporting backtick quoting, `?` placeholders, AUTO_INCREMENT, and ON DUPLICATE KEY UPDATE.

### `MysqlDialect.init`

```up
func MysqlDialect.init() -> MysqlDialect
```

Create a MysqlDialect instance.

### `MysqlDialect.kind`

```up
func MysqlDialect.kind() -> int
```

Return DialectKind.Mysql.

### `MysqlDialect.quoteIdent`

```up
func MysqlDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with MySQL backticks.

### `MysqlDialect.placeholder`

```up
func MysqlDialect.placeholder(index: int) -> str
```

Return MySQL `?` placeholder.

### `MysqlDialect.columnTypeSql`

```up
func MysqlDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to native MySQL 8 DDL column types.

### `MysqlDialect.columnDefSql`

```up
func MysqlDialect.columnDefSql(col: ColumnMeta) -> str
```

Emit MySQL column definition including `AUTO_INCREMENT`.

### `MysqlDialect.supportsReturning`

```up
func MysqlDialect.supportsReturning() -> bool
```

MySQL 8 uses LAST_INSERT_ID() instead of RETURNING.

### `MysqlDialect.supportsOnConflict`

```up
func MysqlDialect.supportsOnConflict() -> bool
```

MySQL uses ON DUPLICATE KEY UPDATE instead of ON CONFLICT.

### `MysqlDialect.supportsOnDuplicateKey`

```up
func MysqlDialect.supportsOnDuplicateKey() -> bool
```

Enable ON DUPLICATE KEY UPDATE compilation.

### `MysqlDialect.stringAggSql`

```up
func MysqlDialect.stringAggSql(exprSql: str, sepSql: str) -> str
```

MySQL uses `GROUP_CONCAT(expr SEPARATOR sep)`.

### `MysqlDialect.compileBeginTx`

```up
func MysqlDialect.compileBeginTx(isolation: int) -> List<str>
```

MySQL requires SET TRANSACTION ISOLATION LEVEL prior to START TRANSACTION.

### `MysqlDialect.compileStatementTimeoutSql`

```up
func MysqlDialect.compileStatementTimeoutSql(timeoutMs: int) -> str
```

Compile MySQL `SET SESSION max_execution_time = <ms>` command.

### `MariaDbDialect`

```up
class MariaDbDialect
```

MariaDB 10.5+ dialect extending MySQL with native `RETURNING` support.

### `MariaDbDialect.init`

```up
func MariaDbDialect.init() -> MariaDbDialect
```

Create a MariaDbDialect instance.

### `MariaDbDialect.kind`

```up
func MariaDbDialect.kind() -> int
```

Return DialectKind.MariaDb.

### `MariaDbDialect.supportsReturning`

```up
func MariaDbDialect.supportsReturning() -> bool
```

MariaDB 10.5+ natively supports RETURNING on INSERT/DELETE.

<a id="dialects-mssql"></a>
## Microsoft SQL Server Dialect

T-SQL dialect ([ident] quoting, @p1..@pn parameters, OFFSET/FETCH, OUTPUT INSERTED, MERGE INTO, UPDLOCK/READPAST).

### `MssqlDialect`

```up
class MssqlDialect
```

Microsoft SQL Server (T-SQL) dialect supporting `[ident]` quoting, `@p1..@pn`, OUTPUT INSERTED, MERGE INTO, and FETCH NEXT.

### `MssqlDialect.init`

```up
func MssqlDialect.init() -> MssqlDialect
```

Create an MssqlDialect instance.

### `MssqlDialect.kind`

```up
func MssqlDialect.kind() -> int
```

Return DialectKind.Mssql.

### `MssqlDialect.quoteIdent`

```up
func MssqlDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with T-SQL square brackets.

### `MssqlDialect.placeholder`

```up
func MssqlDialect.placeholder(index: int) -> str
```

Return T-SQL named positional placeholder `@p1`, `@p2`, ...

### `MssqlDialect.columnTypeSql`

```up
func MssqlDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to native SQL Server T-SQL column types.

### `MssqlDialect.columnDefSql`

```up
func MssqlDialect.columnDefSql(col: ColumnMeta) -> str
```

Emit T-SQL column definition including `IDENTITY(1,1)`.

### `MssqlDialect.supportsReturning`

```up
func MssqlDialect.supportsReturning() -> bool
```

MSSQL uses OUTPUT INSERTED.* rather than RETURNING.

### `MssqlDialect.supportsOutputInserted`

```up
func MssqlDialect.supportsOutputInserted() -> bool
```

Enable OUTPUT INSERTED.* emission for INSERT/UPDATE.

### `MssqlDialect.supportsOnConflict`

```up
func MssqlDialect.supportsOnConflict() -> bool
```

MSSQL uses MERGE INTO rather than ON CONFLICT.

### `MssqlDialect.supportsMergeUpsert`

```up
func MssqlDialect.supportsMergeUpsert() -> bool
```

Enable ANSI/T-SQL MERGE INTO upsert compilation.

### `MssqlDialect.usesFetchNextPagination`

```up
func MssqlDialect.usesFetchNextPagination() -> bool
```

Enable TOP (N) and OFFSET ... ROWS FETCH NEXT ... ROWS ONLY pagination.

### `MssqlDialect.lockClause`

```up
func MssqlDialect.lockClause(lockMode: int) -> str
```

MSSQL applies row-level locks via table hints rather than trailing FOR UPDATE.

### `MssqlDialect.tableHintClause`

```up
func MssqlDialect.tableHintClause(lockMode: int) -> str
```

Emit T-SQL table lock hints (`WITH (UPDLOCK, ROWLOCK, ...)`).

### `MssqlDialect.compileBeginTx`

```up
func MssqlDialect.compileBeginTx(isolation: int) -> List<str>
```

Compile T-SQL isolation level + BEGIN TRANSACTION.

### `MssqlDialect.compileSavepoint`

```up
func MssqlDialect.compileSavepoint(name: str) -> str
```

Compile T-SQL `SAVE TRANSACTION name`.

### `MssqlDialect.compileReleaseSavepoint`

```up
func MssqlDialect.compileReleaseSavepoint(name: str) -> str
```

T-SQL does not require explicit RELEASE SAVEPOINT.

### `MssqlDialect.compileRollbackToSavepoint`

```up
func MssqlDialect.compileRollbackToSavepoint(name: str) -> str
```

Compile T-SQL `ROLLBACK TRANSACTION name`.

### `MssqlDialect.compileExplain`

```up
func MssqlDialect.compileExplain(sql: str, analyze: bool = false) -> str
```

Compile T-SQL SHOWPLAN / STATISTICS PROFILE execution plan statement.

### `MssqlDialect.compileStatementTimeoutSql`

```up
func MssqlDialect.compileStatementTimeoutSql(timeoutMs: int) -> str
```

Compile T-SQL `SET LOCK_TIMEOUT <ms>` command.

<a id="dialects-oracle"></a>
## Oracle Database Dialect

Oracle SQL dialect (:1..:n placeholders, FETCH FIRST, MERGE INTO, MINUS, IDENTITY/NUMBER/VARCHAR2/CLOB/RAW).

### `OracleDialect`

```up
class OracleDialect
```

Oracle Database 19c/23ai dialect supporting `"IDENT"` quoting, `:1..:n` binds, IDENTITY, FETCH FIRST, LISTAGG, and MERGE INTO.

### `OracleDialect.init`

```up
func OracleDialect.init() -> OracleDialect
```

Create an OracleDialect instance.

### `OracleDialect.kind`

```up
func OracleDialect.kind() -> int
```

Return DialectKind.Oracle.

### `OracleDialect.quoteIdent`

```up
func OracleDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with Oracle double quotes.

### `OracleDialect.placeholder`

```up
func OracleDialect.placeholder(index: int) -> str
```

Return Oracle bind placeholder `:1`, `:2`, ...

### `OracleDialect.columnTypeSql`

```up
func OracleDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to native Oracle DDL types (`NUMBER`, `VARCHAR2`, `CLOB`, `RAW`, `TIMESTAMP WITH TIME ZONE`).

### `OracleDialect.columnDefSql`

```up
func OracleDialect.columnDefSql(col: ColumnMeta) -> str
```

Emit Oracle column definition including `GENERATED BY DEFAULT ON NULL AS IDENTITY`.

### `OracleDialect.supportsReturning`

```up
func OracleDialect.supportsReturning() -> bool
```

Oracle RETURNING requires host INTO bind variables handled by the driver.

### `OracleDialect.supportsOnConflict`

```up
func OracleDialect.supportsOnConflict() -> bool
```

Oracle uses MERGE INTO rather than ON CONFLICT.

### `OracleDialect.supportsMergeUpsert`

```up
func OracleDialect.supportsMergeUpsert() -> bool
```

Enable Oracle MERGE INTO ... FROM DUAL upsert compilation.

### `OracleDialect.usesOraclePagination`

```up
func OracleDialect.usesOraclePagination() -> bool
```

Enable Oracle 12c+ FETCH FIRST / OFFSET ... ROWS FETCH NEXT pagination.

### `OracleDialect.stringAggSql`

```up
func OracleDialect.stringAggSql(exprSql: str, sepSql: str) -> str
```

Oracle uses `LISTAGG(expr, sep) WITHIN GROUP (ORDER BY expr)`.

### `OracleDialect.compileBeginTx`

```up
func OracleDialect.compileBeginTx(isolation: int) -> List<str>
```

Oracle transaction isolation syntax (`SET TRANSACTION ISOLATION LEVEL ...`).

### `OracleDialect.compileExplain`

```up
func OracleDialect.compileExplain(sql: str, analyze: bool = false) -> str
```

Compile Oracle `EXPLAIN PLAN FOR <sql>` statement.

<a id="dialects-extras"></a>
## DuckDB, CockroachDB, LibSQL & Memory Dialects

OLAP DuckDB, CockroachDB, LibSQL/Turso, and Pure-up Memory SQL dialects plus unified dialectFor factory.

### `DuckDbDialect`

```up
class DuckDbDialect
```

DuckDB OLAP dialect supporting `?` placeholders, DISTINCT ON, ILIKE, RETURNING, and ON CONFLICT.

### `DuckDbDialect.init`

```up
func DuckDbDialect.init() -> DuckDbDialect
```

Create a DuckDbDialect instance.

### `DuckDbDialect.kind`

```up
func DuckDbDialect.kind() -> int
```

Return DialectKind.DuckDb.

### `DuckDbDialect.quoteIdent`

```up
func DuckDbDialect.quoteIdent(ident: str) -> str
```

Quote an identifier with double quotes.

### `DuckDbDialect.placeholder`

```up
func DuckDbDialect.placeholder(index: int) -> str
```

Return DuckDB positional placeholder `?`.

### `DuckDbDialect.columnTypeSql`

```up
func DuckDbDialect.columnTypeSql(col: ColumnMeta) -> str
```

Map SqlType to native DuckDB analytical types.

### `DuckDbDialect.supportsDistinctOn`

```up
func DuckDbDialect.supportsDistinctOn() -> bool
```

DuckDB supports DISTINCT ON.

### `DuckDbDialect.supportsILike`

```up
func DuckDbDialect.supportsILike() -> bool
```

DuckDB supports native ILIKE.

### `DuckDbDialect.supportsReturning`

```up
func DuckDbDialect.supportsReturning() -> bool
```

DuckDB supports RETURNING.

### `DuckDbDialect.lockClause`

```up
func DuckDbDialect.lockClause(lockMode: int) -> str
```

DuckDB omits SELECT FOR UPDATE row locks.

### `CockroachDialect`

```up
class CockroachDialect
```

CockroachDB dialect extending PostgreSQL wire/SQL with `SERIALIZABLE` default and `unique_rowid()`.

### `CockroachDialect.init`

```up
func CockroachDialect.init() -> CockroachDialect
```

Create a CockroachDialect instance.

### `CockroachDialect.kind`

```up
func CockroachDialect.kind() -> int
```

Return DialectKind.CockroachDb.

### `CockroachDialect.columnTypeSql`

```up
func CockroachDialect.columnTypeSql(col: ColumnMeta) -> str
```

Use `INT8` for distributed auto-increment primary keys and PostgreSQL types otherwise.

### `CockroachDialect.compileBeginTx`

```up
func CockroachDialect.compileBeginTx(isolation: int) -> List<str>
```

CockroachDB always executes transactions at SERIALIZABLE isolation.

### `LibSqlDialect`

```up
class LibSqlDialect
```

LibSQL / Turso dialect extending SQLite 3 compatibility for edge/HTTP SQLite deployments.

### `LibSqlDialect.init`

```up
func LibSqlDialect.init() -> LibSqlDialect
```

Create a LibSqlDialect instance.

### `LibSqlDialect.kind`

```up
func LibSqlDialect.kind() -> int
```

Return DialectKind.LibSql.

### `MemoryDialect`

```up
class MemoryDialect
```

Pure-`up` In-Memory dialect (SQLite-compatible syntax with zero C or network dependencies).

### `MemoryDialect.init`

```up
func MemoryDialect.init() -> MemoryDialect
```

Create a MemoryDialect instance.

### `MemoryDialect.kind`

```up
func MemoryDialect.kind() -> int
```

Return DialectKind.Memory.

### `dialectFor`

```up
func dialectFor(kind: int) -> SqlDialect
```

Resolve a concrete SqlDialect instance for any DialectKind enum variant.

Parameters:
- `kind`: DialectKind enum value.

Returns: Concrete SqlDialect implementation.

<a id="driver"></a>
## Driver Contract, RowReader, StmtBinder & DSN Parser

Abstract DbDriver interface, zero-copy RowReader, zero-boxing StmtBinder, statement cache invalidation, and URI DSN parser.

### `DsnConfig`

```up
class DsnConfig
```

Parsed database connection URI / DSN components.

Fields:
- `scheme: str`
- `user: str`
- `password: str`
- `host: str`
- `port: int`
- `database: str`
- `options: Map<str, str>`

### `DsnConfig.init`

```up
func DsnConfig.init(scheme: str, user: str, password: str, host: str, port: int, database: str) -> DsnConfig
```

Create a DsnConfig with explicit fields.

Parameters:
- `scheme`: URI scheme ("postgres", "mysql", "mssql", "oracle", "sqlite", "duckdb", "libsql").
- `user`: Username.
- `password`: Password.
- `host`: Hostname or IP address.
- `port`: TCP port number (0 for default).
- `database`: Database name or file path.

### `DsnConfig.option`

```up
func DsnConfig.option(key: str, defaultVal: str = "") -> str
```

Look up a DSN query option with a fallback default.

Parameters:
- `key`: Option key (for example "sslmode" or "timeout").
- `defaultVal`: Fallback string.

Returns: Option value or defaultVal.

### `parseDsn`

```up
func parseDsn(dsn: str, defaultPort: int = 0) -> DsnConfig
```

Parse a database connection URI (`scheme://[user[:pass]@]host[:port][/database][?k=v&...]`).

Parameters:
- `dsn`: Connection URI string.
- `defaultPort`: Default TCP port when omitted from URI.

Returns: Populated DsnConfig.

### `RowReader`

```up
class RowReader
```

Zero-copy direct-index row reader for high-throughput typed model hydration. Native drivers (such as SqliteDriver) subclass RowReader to decode directly from C statement cursors without SqlValue boxing.

Fields:
- `fallbackRow: Row?`

### `RowReader.init`

```up
func RowReader.init(fallbackRow: Row? = nil) -> RowReader
```

Construct a RowReader backed by an existing hydrated Row (used by generic and in-memory drivers).

Parameters:
- `fallbackRow`: Optional Row backing default positional reads.

### `RowReader.colCount`

```up
func RowReader.colCount() -> int
```

Return the number of columns in the current row.

Returns: Column count.

### `RowReader.isNullAt`

```up
func RowReader.isNullAt(idx: int) -> bool
```

Return true when the column at `idx` is SQL NULL.

Parameters:
- `idx`: Zero-based column index.

Returns: True when NULL.

### `RowReader.intAt`

```up
func RowReader.intAt(idx: int) -> int
```

Read a 64-bit integer directly at zero-based column offset `idx`.

Parameters:
- `idx`: Zero-based column index.

Returns: 64-bit integer value.

### `RowReader.floatAt`

```up
func RowReader.floatAt(idx: int) -> float
```

Read a 64-bit float directly at zero-based column offset `idx`.

Parameters:
- `idx`: Zero-based column index.

Returns: 64-bit floating-point value.

### `RowReader.boolAt`

```up
func RowReader.boolAt(idx: int) -> bool
```

Read a boolean directly at zero-based column offset `idx`.

Parameters:
- `idx`: Zero-based column index.

Returns: Boolean value.

### `RowReader.strAt`

```up
func RowReader.strAt(idx: int) -> str
```

Read a UTF-8 string directly at zero-based column offset `idx`.

Parameters:
- `idx`: Zero-based column index.

Returns: String value.

### `RowReader.bytesAt`

```up
func RowReader.bytesAt(idx: int) -> Bytes
```

Read raw binary bytes directly at zero-based column offset `idx`.

Parameters:
- `idx`: Zero-based column index.

Returns: Bytes payload.

### `StmtBinder`

```up
class StmtBinder
```

Zero-boxing positional statement parameter binder used by high-throughput batch DML and prepared statements.

Fields:
- `collected: List<SqlValue>`

### `StmtBinder.init`

```up
func StmtBinder.init() -> StmtBinder
```

Construct a fallback StmtBinder collecting SqlValues into a list (overridden by native drivers for zero-copy C-ABI binding).

### `StmtBinder.reset`

```up
func StmtBinder.reset() -> nil
```

Reset the binder before binding a new row or batch.

### `StmtBinder.bindInt`

```up
func StmtBinder.bindInt(idx: int, val: int) -> nil
```

Bind a 64-bit integer at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.
- `val`: 64-bit integer value.

### `StmtBinder.bindFloat`

```up
func StmtBinder.bindFloat(idx: int, val: float) -> nil
```

Bind a 64-bit float at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.
- `val`: 64-bit floating-point value.

### `StmtBinder.bindStr`

```up
func StmtBinder.bindStr(idx: int, val: str) -> nil
```

Bind a UTF-8 string at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.
- `val`: String value.

### `StmtBinder.bindBool`

```up
func StmtBinder.bindBool(idx: int, val: bool) -> nil
```

Bind a boolean at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.
- `val`: Boolean value.

### `StmtBinder.bindNull`

```up
func StmtBinder.bindNull(idx: int) -> nil
```

Bind SQL NULL at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.

### `StmtBinder.bindBytes`

```up
func StmtBinder.bindBytes(idx: int, val: Bytes) -> nil
```

Bind binary bytes at 1-based parameter position `idx`.

Parameters:
- `idx`: 1-based parameter index.
- `val`: Bytes buffer.

### `DbDriver`

```up
class DbDriver
```

Abstract base contract implemented by every `up.orm` database driver.

Fields:
- `table: str,`
- `cols: List<str>,`
- `values: List<SqlValue>,`
- `conflictCols: List<str>,`
- `updateCols: List<str>,`
- `table: str,`
- `cols: List<str>,`
- `values: List<SqlValue>,`
- `wheres: List<Expr>,`

### `DbDriver.dialectKind`

```up
func DbDriver.dialectKind() -> int
```

Return the DialectKind associated with this driver.

### `DbDriver.driverName`

```up
func DbDriver.driverName() -> str
```

Return a short human-readable driver name (for example "sqlite3", "postgres-wire", "memory").

### `DbDriver.isOpen`

```up
func DbDriver.isOpen() -> bool
```

Return true while the underlying connection or handle is open and usable.

### `DbDriver.ping`

```up
func DbDriver.ping() -> bool
```

Perform a lightweight health check against the database connection.

### `DbDriver.query`

```up
func DbDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a parameterized SQL query returning rows.

### `DbDriver.queryEach`

```up
func DbDriver.queryEach(sql: str, params: List<SqlValue>, onRow: (RowReader) -> nil) -> nil
```

Stream rows directly through a zero-copy RowReader callback without intermediate ResultSet allocation when supported.

Parameters:
- `sql`: Parameterized SQL SELECT query.
- `params`: Ordered bound SqlValue list.
- `onRow`: Callback invoked once per result row with a RowReader positioned on that row.

### `DbDriver.queryOneInt`

```up
func DbDriver.queryOneInt(sql: str, id: int) -> Row?
```

Fast-path single-row lookup by a single integer parameter (overrideable by native drivers).

Parameters:
- `sql`: Compiled SELECT query with a single integer bind placeholder.
- `id`: Integer parameter value.

Returns: First matching Row or nil.

### `DbDriver.queryOneIntEach`

```up
func DbDriver.queryOneIntEach(sql: str, id: int, onRow: (RowReader) -> nil) -> bool
```

Zero-copy single-row lookup by a single integer parameter streaming directly to a RowReader callback.

Parameters:
- `sql`: Compiled SELECT query with a single integer bind placeholder.
- `id`: Integer parameter value.
- `onRow`: Callback invoked with RowReader if a matching row exists.

Returns: True if a row was found and delivered to `onRow`.

### `DbDriver.queryEachInts`

```up
func DbDriver.queryEachInts(sql: str, keys: List<int>, startIdx: int, endIdx: int, onRow: (RowReader) -> nil) -> nil
```

Stream rows for a SQL query whose parameters are a slice of integers `[startIdx, endIdx)` without SqlValue boxing when supported.

Parameters:
- `sql`: Compiled parameterized SQL query.
- `keys`: Source integer key list.
- `startIdx`: Inclusive start offset into `keys`.
- `endIdx`: Exclusive end offset into `keys`.
- `onRow`: Callback invoked once per result row.

### `DbDriver.executeWithBinder`

```up
func DbDriver.executeWithBinder(sql: str, bindFn: (StmtBinder) -> nil) -> ExecResult
```

Execute a compiled DML statement directly using a zero-boxing StmtBinder callback.

Parameters:
- `sql`: Compiled parameterized SQL statement.
- `bindFn`: Callback binding positional parameters into the provided StmtBinder.

Returns: ExecResult with affected row count.

### `DbDriver.invalidateStmtCache`

```up
func DbDriver.invalidateStmtCache() -> nil
```

Invalidate any native prepared-statement cache held by this driver (invoked automatically after DDL).

### `DbDriver.execute`

```up
func DbDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a parameterized DML/DDL SQL statement returning affected row metadata.

### `DbDriver.close`

```up
func DbDriver.close() -> nil
```

Close the underlying connection and release native/OS resources deterministically.

### `DbDriver.dialect`

```up
func DbDriver.dialect() -> SqlDialect
```

Return the SqlDialect instance paired with this driver.

### `DbDriver.begin`

```up
func DbDriver.begin(isolation: int = IsolationLevel.ReadCommitted) -> nil
```

Begin a database transaction at the requested IsolationLevel.

### `DbDriver.commit`

```up
func DbDriver.commit() -> nil
```

Commit the active database transaction.

### `DbDriver.rollback`

```up
func DbDriver.rollback() -> nil
```

Roll back the active database transaction.

### `DbDriver.savepoint`

```up
func DbDriver.savepoint(name: str) -> nil
```

Create a nested transaction savepoint.

### `DbDriver.releaseSavepoint`

```up
func DbDriver.releaseSavepoint(name: str) -> nil
```

Release a nested transaction savepoint.

### `DbDriver.rollbackToSavepoint`

```up
func DbDriver.rollbackToSavepoint(name: str) -> nil
```

Roll back to a nested transaction savepoint.

### `DbDriver.supportsStructuredExec`

```up
func DbDriver.supportsStructuredExec() -> bool
```

Return true if this driver natively evaluates QuerySpec IR directly (used by MemoryDriver).

### `DbDriver.introspectTables`

```up
func DbDriver.introspectTables() -> List<TableMeta>
```

Return introspected TableMeta definitions for drivers that hold in-memory schema metadata.

### `DbDriver.execCreateTable`

```up
func DbDriver.execCreateTable(meta: TableMeta, ifNotExists: bool = true) -> nil
```

Structured CREATE TABLE hook (defaults to compiling DDL via SqlDialect).

### `DbDriver.execDropTable`

```up
func DbDriver.execDropTable(table: str, ifExists: bool = true) -> nil
```

Structured DROP TABLE hook (defaults to compiling DDL via SqlDialect).

### `DbDriver.execQuerySpec`

```up
func DbDriver.execQuerySpec(spec: QuerySpec) -> ResultSet
```

Structured QuerySpec SELECT execution hook (defaults to compiling SQL via SqlDialect).

### `DbDriver.execInsertRows`

```up
func DbDriver.execInsertRows(table: str, cols: List<str>, rows: List<List<SqlValue>>, returningCols: List<str> = List<str>()) -> ExecResult
```

Structured INSERT execution hook (defaults to compiling SQL via SqlDialect).

### `DbDriver.execUpsertRow`

```up
func DbDriver.execUpsertRow(table: str, cols: List<str>, values: List<SqlValue>, conflictCols: List<str>, updateCols: List<str>, returningCols: List<str> = List<str>()) -> ExecResult
```

Structured UPSERT execution hook (defaults to compiling SQL via SqlDialect).

### `DbDriver.execUpdateRows`

```up
func DbDriver.execUpdateRows(table: str, cols: List<str>, values: List<SqlValue>, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> ExecResult
```

Structured UPDATE execution hook (defaults to compiling SQL via SqlDialect).

### `DbDriver.execDeleteRows`

```up
func DbDriver.execDeleteRows(table: str, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> ExecResult
```

Structured DELETE execution hook (defaults to compiling SQL via SqlDialect).

### `driverMissingErr`

```up
func driverMissingErr(driverLabel: str, libNames: str) -> Error
```

Helper creating a uniform DriverMissingError when an optional native C library is absent.

Parameters:
- `driverLabel`: Driver display name.
- `libNames`: Pipe-separated candidate shared library names.

Returns: Throwable OrmError(DriverMissing).

<a id="drivers-memory"></a>
## Pure-up In-Memory Driver

Zero-dependency in-memory relational engine with JOIN, GROUP BY, HAVING, Window, CTE, Subquery, Set Ops, composite constraints, and Savepoints.

### `MemTable`

```up
class MemTable
```

Internal in-memory table storage with schema metadata, auto-increment sequence, and row maps.

Fields:
- `name: str`
- `meta: TableMeta?`
- `columns: List<str>`
- `nextAutoId: int`
- `rows: List<Map<str, SqlValue>>`

### `MemTable.init`

```up
func MemTable.init(name: str, meta: TableMeta?) -> MemTable
```

Create an empty in-memory table.

Parameters:
- `name`: Table name.
- `meta`: Optional TableMeta schema.

### `MemTable.clone`

```up
func MemTable.clone() -> MemTable
```

Deep-clone this MemTable for transactional snapshot rollback and savepoints.

Returns: Independent MemTable snapshot.

### `MemSnapshot`

```up
class MemSnapshot
```

Snapshot of all tables inside MemoryDriver used for transaction rollback and savepoints.

Fields:
- `name: str`
- `tables: Map<str, MemTable>`

### `MemSnapshot.init`

```up
func MemSnapshot.init(name: str, source: Map<str, MemTable>) -> MemSnapshot
```

Capture a deep copy of all tables under a snapshot label.

Parameters:
- `name`: Snapshot label (for example "__tx__" or savepoint name).
- `source`: Current table map.

### `memCloneRowMap`

```up
func memCloneRowMap(src: Map<str, SqlValue>) -> Map<str, SqlValue>
```

Copy a row map into a fresh Map<str, SqlValue>.

### `memMergeRow`

```up
func memMergeRow(left: Map<str, SqlValue>, right: Map<str, SqlValue>, rightPrefix: str) -> Map<str, SqlValue>
```

Merge two row maps with optional table/alias qualification for JOIN execution.

### `memQualifyRow`

```up
func memQualifyRow(row: Map<str, SqlValue>, tableName: str, alias: str) -> Map<str, SqlValue>
```

Prefix all columns of a row map with its table name or alias while keeping bare names.

### `memExprHasAgg`

```up
func memExprHasAgg(expr: Expr) -> bool
```

Determine whether an Expr contains an aggregate function call.

### `memOutputColName`

```up
func memOutputColName(expr: Expr, idx: int) -> str
```

Compute the output column label for a projected Expr.

### `memSortRows`

```up
func memSortRows(rows: List<Map<str, SqlValue>>, orderBy: List<OrderSpec>, evalFn: (Expr, Map<str, SqlValue>) -> SqlValue) -> nil
```

Stable sort over row maps using an OrderSpec list (composite multi-key sort).

### `MemoryDriver`

```up
class MemoryDriver
```

Pure-`up` zero-dependency In-Memory relational driver supporting full QuerySpec IR and transactional savepoints.

Fields:
- `tables: Map<str, MemTable>`
- `opened: bool`
- `inTx: bool`
- `snapshots: List<MemSnapshot>`
- `table: str,`
- `cols: List<str>,`
- `values: List<SqlValue>,`
- `conflictCols: List<str>,`
- `updateCols: List<str>,`
- `table: str,`
- `cols: List<str>,`
- `values: List<SqlValue>,`
- `wheres: List<Expr>,`

### `MemoryDriver.init`

```up
func MemoryDriver.init() -> MemoryDriver
```

Create a fresh empty MemoryDriver instance.

### `MemoryDriver.dialectKind`

```up
func MemoryDriver.dialectKind() -> int
```

Return DialectKind.Memory.

### `MemoryDriver.driverName`

```up
func MemoryDriver.driverName() -> str
```

Return "memory".

### `MemoryDriver.isOpen`

```up
func MemoryDriver.isOpen() -> bool
```

Return true while open.

### `MemoryDriver.ping`

```up
func MemoryDriver.ping() -> bool
```

Return true when open.

### `MemoryDriver.close`

```up
func MemoryDriver.close() -> nil
```

Close the in-memory driver and release all table storage.

### `MemoryDriver.supportsStructuredExec`

```up
func MemoryDriver.supportsStructuredExec() -> bool
```

MemoryDriver natively evaluates structured QuerySpec IR.

### `MemoryDriver.introspectTables`

```up
func MemoryDriver.introspectTables() -> List<TableMeta>
```

Return all user-table TableMeta definitions stored inside this MemoryDriver.

### `MemoryDriver.begin`

```up
func MemoryDriver.begin(isolation: int = IsolationLevel.ReadCommitted) -> nil
```

Begin a snapshot-backed transaction.

### `MemoryDriver.commit`

```up
func MemoryDriver.commit() -> nil
```

Commit the active transaction and discard snapshots.

### `MemoryDriver.rollback`

```up
func MemoryDriver.rollback() -> nil
```

Roll back all mutations performed since begin().

### `MemoryDriver.savepoint`

```up
func MemoryDriver.savepoint(name: str) -> nil
```

Push a named savepoint snapshot inside the current transaction.

### `MemoryDriver.releaseSavepoint`

```up
func MemoryDriver.releaseSavepoint(name: str) -> nil
```

Release a named savepoint snapshot.

### `MemoryDriver.rollbackToSavepoint`

```up
func MemoryDriver.rollbackToSavepoint(name: str) -> nil
```

Restore table state back to the named savepoint without closing the outer transaction.

### `MemoryDriver.ensureOpen`

```up
func MemoryDriver.ensureOpen() -> nil
```

Ensure the driver handle has not been closed.

### `MemoryDriver.execCreateTable`

```up
func MemoryDriver.execCreateTable(meta: TableMeta, ifNotExists: bool = true) -> nil
```

Create an in-memory table from TableMeta.

### `MemoryDriver.execDropTable`

```up
func MemoryDriver.execDropTable(table: str, ifExists: bool = true) -> nil
```

Drop an in-memory table.

### `MemoryDriver.getTable`

```up
func MemoryDriver.getTable(name: str) -> MemTable
```

Retrieve an existing MemTable or throw QueryError.

### `MemoryDriver.checkConstraints`

```up
func MemoryDriver.checkConstraints(tbl: MemTable, row: Map<str, SqlValue>, ignoreRowIdx: int = -1) -> nil
```

Enforce NOT NULL, PRIMARY KEY (single & composite), UNIQUE (single & composite with NULL distinctness), and FOREIGN KEY constraints.

### `MemoryDriver.buildReturning`

```up
func MemoryDriver.buildReturning(tbl: MemTable, rows: List<Map<str, SqlValue>>, returningCols: List<str>) -> ResultSet
```

Build a ResultSet from row maps for RETURNING clauses.

### `MemoryDriver.execInsertRows`

```up
func MemoryDriver.execInsertRows(table: str, cols: List<str>, rows: List<List<SqlValue>>, returningCols: List<str> = List<str>()) -> ExecResult
```

Insert one or more rows into an in-memory table with auto-increment and constraint checks.

### `MemoryDriver.execUpsertRow`

```up
func MemoryDriver.execUpsertRow(table: str, cols: List<str>, values: List<SqlValue>, conflictCols: List<str>, updateCols: List<str>, returningCols: List<str> = List<str>()) -> ExecResult
```

Execute an UPSERT (insert or update on conflict columns) against an in-memory table.

### `MemoryDriver.execUpdateRows`

```up
func MemoryDriver.execUpdateRows(table: str, cols: List<str>, values: List<SqlValue>, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> ExecResult
```

Update matching rows in an in-memory table.

### `MemoryDriver.execDeleteRows`

```up
func MemoryDriver.execDeleteRows(table: str, wheres: List<Expr>, returningCols: List<str> = List<str>()) -> ExecResult
```

Delete matching rows from an in-memory table.

### `MemoryDriver.evalWithSubs`

```up
func MemoryDriver.evalWithSubs(expr: Expr, row: Map<str, SqlValue>, subqueries: List<QuerySpec>, cteTables: Map<str, MemTable>) -> SqlValue
```

Evaluate an Expr with full subquery support (`IN (SELECT)`, `EXISTS (SELECT)`, scalar subquery).

### `MemoryDriver.execQuerySpec`

```up
func MemoryDriver.execQuerySpec(spec: QuerySpec) -> ResultSet
```

Execute a QuerySpec IR natively in-memory (supports CTEs, JOINs, WHERE, GROUP BY, HAVING, Window Functions, DISTINCT, ORDER BY, LIMIT/OFFSET).

### `MemoryDriver.execQueryWithCtes`

```up
func MemoryDriver.execQueryWithCtes(spec: QuerySpec, outerCtes: Map<str, MemTable>) -> ResultSet
```

Internal QuerySpec evaluator with CTE scope map.

### `MemoryDriver.evalWindowIntoRows`

```up
func MemoryDriver.evalWindowIntoRows(win: Expr, outCol: str, rows: List<Map<str, SqlValue>>) -> nil
```

Evaluate a Window function expression across rows and attach its result under `outCol`.

### `MemoryDriver.query`

```up
func MemoryDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute simple raw SQL statements (`SELECT 1`, `BEGIN`, `COMMIT`, `ROLLBACK`) on MemoryDriver.

### `MemoryDriver.execute`

```up
func MemoryDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute simple raw SQL control statements on MemoryDriver.

<a id="drivers-sqlite"></a>
## Native SQLite 3 C-ABI Driver

Lazy @c.extern SQLite 3 driver across Linux, macOS, and Windows with WAL, PRAGMA foreign_keys, native prepared-statement LRU cache, zero-copy RowReader, and StmtBinder.

### `SQLITE_LIBS`

```up
const SQLITE_LIBS: str = "libsqlite3.so.0|libsqlite3.so|libsqlite3.dylib|winsqlite3.dll|sqlite3.dll"
```

Pipe-separated native library candidates for SQLite 3 across Linux, macOS, and Windows (preferring Windows System32 `winsqlite3.dll`).

### `SQLITE_OK`

```up
const SQLITE_OK: int = 0
```

SQLite result code constants.

### `SQLITE_ROW`

```up
const SQLITE_ROW: int = 100
```

SQLite step code indicating another row is ready.

### `SQLITE_DONE`

```up
const SQLITE_DONE: int = 101
```

SQLite step code indicating statement execution has completed.

### `SQLITE_OPEN_READWRITE`

```up
const SQLITE_OPEN_READWRITE: int = 2
```

SQLite open flag: read-write mode.

### `SQLITE_OPEN_CREATE`

```up
const SQLITE_OPEN_CREATE: int = 4
```

SQLite open flag: create file if missing.

### `SQLITE_OPEN_URI`

```up
const SQLITE_OPEN_URI: int = 64
```

SQLite open flag: URI filename interpretation.

### `SQLITE_OPEN_NOMUTEX`

```up
const SQLITE_OPEN_NOMUTEX: int = 32768
```

SQLite open flag: multi-thread no-mutex mode for single-owner connections (standard across Diesel, Drizzle, and Python sqlite3).

### `SQLITE_OPEN_FULLMUTEX`

```up
const SQLITE_OPEN_FULLMUTEX: int = 65536
```

SQLite open flag: full mutex / serialized threading mode.

### `SQLITE_INTEGER`

```up
const SQLITE_INTEGER: int = 1
```

SQLite column type codes.

### `SQLITE_FLOAT`

```up
const SQLITE_FLOAT: int = 2
```

SQLite floating-point column type code.

### `SQLITE_TEXT`

```up
const SQLITE_TEXT: int = 3
```

SQLite UTF-8 text column type code.

### `SQLITE_BLOB`

```up
const SQLITE_BLOB: int = 4
```

SQLite binary BLOB column type code.

### `SQLITE_NULL`

```up
const SQLITE_NULL: int = 5
```

SQLite NULL column type code.

### `sqliteInitialize`

```up
func sqliteInitialize() -> int32
```

C-ABI binding to `sqlite3_initialize`.

### `sqliteOpenV2`

```up
func sqliteOpenV2(filename: str, ppDb: Ptr, flags: int32, zVfs: Ptr) -> int32
```

C-ABI binding to `sqlite3_open_v2`.

### `sqliteCloseV2`

```up
func sqliteCloseV2(db: Ptr) -> int32
```

C-ABI binding to `sqlite3_close_v2`.

### `sqliteBusyTimeout`

```up
func sqliteBusyTimeout(db: Ptr, ms: int32) -> int32
```

C-ABI binding to `sqlite3_busy_timeout`.

### `sqlitePrepareV2`

```up
func sqlitePrepareV2(db: Ptr, sql: str, nByte: int32, ppStmt: Ptr, pzTail: Ptr) -> int32
```

C-ABI binding to `sqlite3_prepare_v2`.

### `sqliteStep`

```up
func sqliteStep(stmt: Ptr) -> int32
```

C-ABI binding to `sqlite3_step`.

### `sqliteFinalize`

```up
func sqliteFinalize(stmt: Ptr) -> int32
```

C-ABI binding to `sqlite3_finalize`.

### `sqliteReset`

```up
func sqliteReset(stmt: Ptr) -> int32
```

C-ABI binding to `sqlite3_reset`.

### `sqliteClearBindings`

```up
func sqliteClearBindings(stmt: Ptr) -> int32
```

C-ABI binding to `sqlite3_clear_bindings`.

### `sqliteBindNull`

```up
func sqliteBindNull(stmt: Ptr, idx: int32) -> int32
```

C-ABI binding to `sqlite3_bind_null`.

### `sqliteBindInt64`

```up
func sqliteBindInt64(stmt: Ptr, idx: int32, val: int) -> int32
```

C-ABI binding to `sqlite3_bind_int64`.

### `sqliteBindDouble`

```up
func sqliteBindDouble(stmt: Ptr, idx: int32, val: float64) -> int32
```

C-ABI binding to `sqlite3_bind_double`.

### `sqliteBindText`

```up
func sqliteBindText(stmt: Ptr, idx: int32, val: str, nBytes: int32, destructor: Ptr) -> int32
```

C-ABI binding to `sqlite3_bind_text`.

### `sqliteBindBlob`

```up
func sqliteBindBlob(stmt: Ptr, idx: int32, val: Ptr, nBytes: int32, destructor: Ptr) -> int32
```

C-ABI binding to `sqlite3_bind_blob`.

### `sqliteColumnCount`

```up
func sqliteColumnCount(stmt: Ptr) -> int32
```

C-ABI binding to `sqlite3_column_count`.

### `sqliteColumnName`

```up
func sqliteColumnName(stmt: Ptr, iCol: int32) -> Ptr
```

C-ABI binding to `sqlite3_column_name`.

### `sqliteColumnType`

```up
func sqliteColumnType(stmt: Ptr, iCol: int32) -> int32
```

C-ABI binding to `sqlite3_column_type`.

### `sqliteColumnInt64`

```up
func sqliteColumnInt64(stmt: Ptr, iCol: int32) -> int
```

C-ABI binding to `sqlite3_column_int64`.

### `sqliteColumnDouble`

```up
func sqliteColumnDouble(stmt: Ptr, iCol: int32) -> float64
```

C-ABI binding to `sqlite3_column_double`.

### `sqliteColumnText`

```up
func sqliteColumnText(stmt: Ptr, iCol: int32) -> Ptr
```

C-ABI binding to `sqlite3_column_text`.

### `sqliteColumnBlob`

```up
func sqliteColumnBlob(stmt: Ptr, iCol: int32) -> Ptr
```

C-ABI binding to `sqlite3_column_blob`.

### `sqliteColumnBytes`

```up
func sqliteColumnBytes(stmt: Ptr, iCol: int32) -> int32
```

C-ABI binding to `sqlite3_column_bytes`.

### `sqliteChanges`

```up
func sqliteChanges(db: Ptr) -> int32
```

C-ABI binding to `sqlite3_changes`.

### `sqliteLastInsertRowid`

```up
func sqliteLastInsertRowid(db: Ptr) -> int
```

C-ABI binding to `sqlite3_last_insert_rowid`.

### `sqliteErrmsg`

```up
func sqliteErrmsg(db: Ptr) -> Ptr
```

C-ABI binding to `sqlite3_errmsg`.

### `sqliteLibVersion`

```up
func sqliteLibVersion() -> Ptr
```

C-ABI binding to `sqlite3_libversion`.

### `sqliteVersion`

```up
func sqliteVersion() -> str
```

Return the runtime SQLite 3 library version string (or empty string if unavailable).

Returns: SQLite version string (for example "3.45.1") or "".

### `sqliteIsAvailable`

```up
func sqliteIsAvailable() -> bool
```

Check whether a native SQLite 3 shared library with required C-ABI symbols is available on the current host.

Returns: True when libsqlite3 / winsqlite3 can be loaded dynamically and exposes `sqlite3_open_v2` / `sqlite3_prepare_v2`.

### `isCacheableSqliteSql`

```up
func isCacheableSqliteSql(sql: str) -> bool
```

Return true when a SQL statement should be retained in the native SQLite prepared-statement cache (zero-allocation byte check).

Parameters:
- `sql`: SQL statement text.

Returns: True for SELECT, WITH, INSERT, UPDATE, and DELETE statements.

### `SqliteRowReader`

```up
class SqliteRowReader
```

Zero-copy native RowReader decoding columns directly from an active `sqlite3_stmt*` with zero SqlValue boxing.

Fields:
- `stmt: Ptr`
- `colCnt: int`

### `SqliteRowReader.init`

```up
func SqliteRowReader.init(stmt: Ptr, colCnt: int) -> SqliteRowReader
```

Construct a reusable SqliteRowReader bound to a statement handle and column count.

Parameters:
- `stmt`: Native `sqlite3_stmt*` pointer.
- `colCnt`: Number of columns in the prepared statement.

### `SqliteRowReader.bindStmt`

```up
func SqliteRowReader.bindStmt(stmt: Ptr, colCnt: int) -> nil
```

Rebind this reader to a new statement pointer and column count without allocating.

Parameters:
- `stmt`: Native `sqlite3_stmt*` pointer.
- `colCnt`: Result column count.

### `SqliteRowReader.colCount`

```up
func SqliteRowReader.colCount() -> int
```

Return the number of columns in the current SQLite result row.

### `SqliteRowReader.isNullAt`

```up
func SqliteRowReader.isNullAt(idx: int) -> bool
```

Return true when column `idx` is SQLITE_NULL.

### `SqliteRowReader.intAt`

```up
func SqliteRowReader.intAt(idx: int) -> int
```

Read a 64-bit integer directly from SQLite via `sqlite3_column_int64`.

### `SqliteRowReader.floatAt`

```up
func SqliteRowReader.floatAt(idx: int) -> float
```

Read a 64-bit float directly from SQLite via `sqlite3_column_double`.

### `SqliteRowReader.boolAt`

```up
func SqliteRowReader.boolAt(idx: int) -> bool
```

Read a boolean directly from SQLite (`sqlite3_column_int64 != 0`).

### `SqliteRowReader.strAt`

```up
func SqliteRowReader.strAt(idx: int) -> str
```

Read a UTF-8 string directly from SQLite via `sqlite3_column_text` + `sqlite3_column_bytes`.

### `SqliteRowReader.bytesAt`

```up
func SqliteRowReader.bytesAt(idx: int) -> Bytes
```

Read a binary BLOB directly from SQLite via `sqlite3_column_blob` + `sqlite3_column_bytes`.

### `SqliteStmtBinder`

```up
class SqliteStmtBinder
```

Zero-boxing native StmtBinder binding parameters directly onto an active `sqlite3_stmt*` via C-ABI.

Fields:
- `stmt: Ptr`

### `SqliteStmtBinder.init`

```up
func SqliteStmtBinder.init(stmt: Ptr) -> SqliteStmtBinder
```

Construct a reusable SqliteStmtBinder.

Parameters:
- `stmt`: Native `sqlite3_stmt*` pointer.

### `SqliteStmtBinder.bindStmt`

```up
func SqliteStmtBinder.bindStmt(stmt: Ptr) -> nil
```

Rebind this binder to another prepared `sqlite3_stmt*` without allocating.

Parameters:
- `stmt`: Native `sqlite3_stmt*` pointer.

### `SqliteStmtBinder.reset`

```up
func SqliteStmtBinder.reset() -> nil
```

Reset is a no-op for direct C-ABI binding because parameters are bound in place.

### `SqliteStmtBinder.bindInt`

```up
func SqliteStmtBinder.bindInt(idx: int, val: int) -> nil
```

Bind a 64-bit integer directly via `sqlite3_bind_int64`.

### `SqliteStmtBinder.bindFloat`

```up
func SqliteStmtBinder.bindFloat(idx: int, val: float) -> nil
```

Bind a 64-bit float directly via `sqlite3_bind_double`.

### `SqliteStmtBinder.bindStr`

```up
func SqliteStmtBinder.bindStr(idx: int, val: str) -> nil
```

Bind a UTF-8 string directly via `sqlite3_bind_text` (SQLITE_TRANSIENT).

### `SqliteStmtBinder.bindBool`

```up
func SqliteStmtBinder.bindBool(idx: int, val: bool) -> nil
```

Bind a boolean as SQLite integer 0 or 1 via `sqlite3_bind_int64`.

### `SqliteStmtBinder.bindNull`

```up
func SqliteStmtBinder.bindNull(idx: int) -> nil
```

Bind SQL NULL directly via `sqlite3_bind_null`.

### `SqliteStmtBinder.bindBytes`

```up
func SqliteStmtBinder.bindBytes(idx: int, val: Bytes) -> nil
```

Bind a binary BLOB directly via `sqlite3_bind_blob` (SQLITE_TRANSIENT).

### `SqliteCachedStmt`

```up
class SqliteCachedStmt
```

Cached native SQLite prepared statement bundled with precomputed column metadata.

Fields:
- `stmt: Ptr`
- `cols: List<str>`
- `colIdx: Map<str, int>`
- `colCount: int`

### `SqliteCachedStmt.init`

```up
func SqliteCachedStmt.init(stmt: Ptr, cols: List<str>, colIdx: Map<str, int>) -> SqliteCachedStmt
```

Construct a SqliteCachedStmt entry.

Parameters:
- `stmt`: Native `sqlite3_stmt*` pointer.
- `cols`: Ordered result column names.
- `colIdx`: Precomputed column-offset lookup table.

### `SqliteDriver`

```up
class SqliteDriver
```

Native SQLite 3 driver using lazy dynamic loading with WAL, busy_timeout, foreign_keys, and a native prepared-statement cache.

Fields:
- `path: str`
- `handle: Ptr`
- `opened: bool`
- `busyTimeoutMs: int`
- `enableWal: bool`
- `enableForeignKeys: bool`
- `stmtCache: Map<str, SqliteCachedStmt>`
- `stmtOrder: List<str>`
- `stmtCacheCap: int`
- `stmtCacheHits: int`
- `stmtCacheMisses: int`
- `lastSql: str`
- `lastCached: SqliteCachedStmt?`
- `hotReader: SqliteRowReader`
- `hotBinder: SqliteStmtBinder`

### `SqliteDriver.init`

```up
func SqliteDriver.init(path: str = ":memory:", busyTimeoutMs: int = 5000, enableWal: bool = true, enableForeignKeys: bool = true, stmtCacheCap: int = 128) -> SqliteDriver
```

Open a SQLite 3 database connection (use ":memory:" for an in-memory SQLite database).

Parameters:
- `path`: File path or ":memory:".
- `busyTimeoutMs`: Busy lock timeout in milliseconds (default 5000).
- `enableWal`: Enable WAL journal mode on file-backed databases (default true).
- `enableForeignKeys`: Enforce PRAGMA foreign_keys = ON (default true).
- `stmtCacheCap`: Maximum native sqlite3_stmt handles cached on this connection (default 128).

### `SqliteDriver.clearStmtCache`

```up
func SqliteDriver.clearStmtCache() -> nil
```

Finalize and evict all cached native `sqlite3_stmt*` handles on this connection.

### `SqliteDriver.invalidateStmtCache`

```up
func SqliteDriver.invalidateStmtCache() -> nil
```

Invalidate all cached native SQLite prepared statements (called automatically after DDL).

### `SqliteDriver.dialectKind`

```up
func SqliteDriver.dialectKind() -> int
```

Return DialectKind.Sqlite.

### `SqliteDriver.driverName`

```up
func SqliteDriver.driverName() -> str
```

Return "sqlite3".

### `SqliteDriver.isOpen`

```up
func SqliteDriver.isOpen() -> bool
```

Return true while the SQLite handle is open.

### `SqliteDriver.ping`

```up
func SqliteDriver.ping() -> bool
```

Verify the SQLite connection with `SELECT 1`.

### `SqliteDriver.close`

```up
func SqliteDriver.close() -> nil
```

Close the SQLite 3 database handle cleanly after finalizing all cached statements.

### `SqliteDriver.lastErrMsg`

```up
func SqliteDriver.lastErrMsg() -> str
```

Read the latest SQLite error message from this connection handle.

### `SqliteDriver.bindParams`

```up
func SqliteDriver.bindParams(stmt: Ptr, params: List<SqlValue>) -> nil
```

Bind all SqlValue parameters onto a prepared sqlite3_stmt pointer (1-based).

### `SqliteDriver.prepareStmt`

```up
func SqliteDriver.prepareStmt(sql: str) -> Ptr
```

Prepare a SQLite statement and return its native `sqlite3_stmt*` pointer.

### `SqliteDriver.acquireCachedEntry`

```up
func SqliteDriver.acquireCachedEntry(sql: str) -> SqliteCachedStmt
```

Look up or compile a cached native `SqliteCachedStmt` with O(1) hot-slot fast path.

### `SqliteDriver.decodeRowValues`

```up
func SqliteDriver.decodeRowValues(stmt: Ptr, colCount: int) -> List<SqlValue>
```

Decode the current stepped row from a native `sqlite3_stmt*` into a List<SqlValue>.

### `SqliteDriver.acquirePrepared`

```up
func SqliteDriver.acquirePrepared(sql: str) -> SqliteCachedStmt
```

Acquire a cached native SQLite statement entry for repeated zero-lookup execution.

Parameters:
- `sql`: Compiled SQL statement.

Returns: Cached SqliteCachedStmt handle owned by this SqliteDriver.

### `SqliteDriver.stepOneIntDirect`

```up
func SqliteDriver.stepOneIntDirect(entry: SqliteCachedStmt, id: int, onRow: (RowReader) -> nil) -> bool
```

Execute a single-integer lookup directly against a pre-resolved SqliteCachedStmt (zero Map lookup, zero SQL string compare).

Parameters:
- `entry`: Pre-resolved SqliteCachedStmt from `acquirePrepared`.
- `id`: 64-bit integer bind value.
- `onRow`: Callback receiving the reusable native SqliteRowReader.

Returns: True when a row matched.

### `SqliteDriver.queryOneInt`

```up
func SqliteDriver.queryOneInt(sql: str, id: int) -> Row?
```

Fast-path single-row lookup by a single 64-bit integer bind parameter (zero ResultSet or param-list allocations).

Parameters:
- `sql`: Compiled SELECT query with one integer placeholder.
- `id`: 64-bit integer bind value.

Returns: First hydrated Row or nil.

### `SqliteDriver.queryOneIntEach`

```up
func SqliteDriver.queryOneIntEach(sql: str, id: int, onRow: (RowReader) -> nil) -> bool
```

Zero-copy single-row lookup by integer primary key streaming directly to `onRow` with zero SqlValue or Row boxing.

Parameters:
- `sql`: Compiled SELECT query with one integer placeholder.
- `id`: 64-bit integer bind value.
- `onRow`: Callback receiving a reusable native SqliteRowReader.

Returns: True when a row was found.

### `SqliteDriver.queryEachInts`

```up
func SqliteDriver.queryEachInts(sql: str, keys: List<int>, startIdx: int, endIdx: int, onRow: (RowReader) -> nil) -> nil
```

Zero-copy streaming query binding a contiguous slice of integer keys directly via `sqlite3_bind_int64` with zero SqlValue boxing.

Parameters:
- `sql`: Compiled SQL query with `endIdx - startIdx` positional placeholders.
- `keys`: Source integer key list.
- `startIdx`: Inclusive start index.
- `endIdx`: Exclusive end index.
- `onRow`: Callback invoked once per result row.

### `SqliteDriver.executeWithBinder`

```up
func SqliteDriver.executeWithBinder(sql: str, bindFn: (StmtBinder) -> nil) -> ExecResult
```

Execute a compiled DML statement directly using the reusable zero-boxing SqliteStmtBinder.

Parameters:
- `sql`: Compiled DML SQL statement.
- `bindFn`: Callback binding parameters directly onto the native `sqlite3_stmt*`.

Returns: ExecResult with affected rows and last insert rowid.

### `SqliteDriver.queryEach`

```up
func SqliteDriver.queryEach(sql: str, params: List<SqlValue>, onRow: (RowReader) -> nil) -> nil
```

Zero-copy streaming query passing each stepped row directly through a reusable native SqliteRowReader.

Parameters:
- `sql`: Parameterized SQL SELECT query.
- `params`: Ordered bound SqlValue list.
- `onRow`: Callback invoked once per result row.

### `SqliteDriver.query`

```up
func SqliteDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a parameterized query returning a populated ResultSet (reusing cached native sqlite3_stmt handles).

### `SqliteDriver.execute`

```up
func SqliteDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a parameterized DML or DDL statement via a zero-row-allocation fast path.

<a id="drivers-sqlite-fts"></a>
## SQLite 3 FTS5 Full-Text Search & PRAGMA Helpers

Parameterized SQLite FTS5 virtual table creation, BM25 relevance search, index rebuild, and WAL/foreign_keys introspection helpers.

### `SqliteDriver.createFts5Table`

```up
func SqliteDriver.createFts5Table(tableName: str, cols: List<str>, tokenizer: str = "unicode61", ifNotExists: bool = true) -> nil
```

Create an FTS5 virtual full-text search table (`CREATE VIRTUAL TABLE ... USING fts5(...)`).

Parameters:
- `tableName`: Physical FTS5 virtual table name.
- `cols`: Ordered list of indexed text column names.
- `tokenizer`: Optional FTS5 tokenizer specification (for example "unicode61" or "porter unicode61").
- `ifNotExists`: Emit `IF NOT EXISTS` (default true).

### `SqliteDriver.fts5Insert`

```up
func SqliteDriver.fts5Insert(tableName: str, cols: List<str>, values: List<SqlValue>) -> ExecResult
```

Insert a document row into an FTS5 virtual table using parameterized placeholders.

Parameters:
- `tableName`: FTS5 virtual table name.
- `cols`: Ordered column names matching `values`.
- `values`: Ordered SqlValue parameters.

Returns: ExecResult with rowid and affected row count.

### `SqliteDriver.fts5Search`

```up
func SqliteDriver.fts5Search(tableName: str, matchQuery: str, limit: int = 50) -> ResultSet
```

Execute a parameterized FTS5 full-text search ordered by BM25 relevance score (`rank`).

Parameters:
- `tableName`: FTS5 virtual table name.
- `matchQuery`: FTS5 MATCH expression (bound safely as a parameter, never interpolated).
- `limit`: Maximum rows to return (default 50).

Returns: ResultSet including `rowid`, all indexed columns, and `rank` (BM25 score).

### `SqliteDriver.fts5Rebuild`

```up
func SqliteDriver.fts5Rebuild(tableName: str) -> nil
```

Rebuild an FTS5 inverted index (`INSERT INTO tbl(tbl) VALUES('rebuild')`).

Parameters:
- `tableName`: FTS5 virtual table name.

### `SqliteDriver.isWalEnabled`

```up
func SqliteDriver.isWalEnabled() -> bool
```

Query SQLite `PRAGMA journal_mode` and return true when WAL mode is active (note: `:memory:` databases always report `memory`).

Returns: True when `journal_mode` is `"wal"`.

### `SqliteDriver.isForeignKeysEnabled`

```up
func SqliteDriver.isForeignKeysEnabled() -> bool
```

Query SQLite `PRAGMA foreign_keys` and return true when foreign key enforcement is enabled.

Returns: True when `foreign_keys` is 1.

<a id="drivers-pg-wire"></a>
## PostgreSQL Wire Protocol v3 Codec & SCRAM-SHA-256

Low-level PostgreSQL v3 message framing, Parse/Bind/Execute/Close encoders, COPY framing, FIPS 180-4 SHA-256/HMAC/PBKDF2 SCRAM auth, and decoders.

### `PG_PROTO_V3`

```up
const PG_PROTO_V3: int = 196608
```

PostgreSQL protocol v3.0 magic number (3 << 16).

### `PG_SSL_CODE`

```up
const PG_SSL_CODE: int = 80877103
```

PostgreSQL SSLRequest magic code (80877103).

### `PgNotification`

```up
class PgNotification
```

PostgreSQL asynchronous LISTEN/NOTIFY message payload.

Fields:
- `backendPid: int`
- `channel: str`
- `payload: str`

### `PgNotification.init`

```up
func PgNotification.init(backendPid: int, channel: str, payload: str) -> PgNotification
```

Create a PgNotification record.

Parameters:
- `backendPid`: PostgreSQL server process ID.
- `channel`: Notification channel name.
- `payload`: Notification text payload.

### `PgFrame`

```up
class PgFrame
```

Decoded PostgreSQL backend wire protocol frame (`1-byte type` + `4-byte BE length` + payload).

Fields:
- `msgType: int`
- `payload: Bytes`

### `PgFrame.init`

```up
func PgFrame.init(msgType: int, payload: Bytes) -> PgFrame
```

Create a PgFrame.

Parameters:
- `msgType`: Single ASCII message-type byte (for example 82='R', 84='T', 68='D', 67='C', 90='Z', 69='E').
- `payload`: Frame body bytes excluding type and 4-byte length header.

### `pgPushBe16`

```up
func pgPushBe16(buf: List<int>, v: int) -> nil
```

Append a big-endian 16-bit integer into a byte list.

### `pgPushBe32`

```up
func pgPushBe32(buf: List<int>, v: int) -> nil
```

Append a big-endian 32-bit integer into a byte list.

### `pgPushStr`

```up
func pgPushStr(buf: List<int>, s: str) -> nil
```

Append raw UTF-8 string bytes into a byte list.

### `pgPushCStr`

```up
func pgPushCStr(buf: List<int>, s: str) -> nil
```

Append a NUL-terminated C string into a byte list.

### `pgListToBytes`

```up
func pgListToBytes(buf: List<int>) -> Bytes
```

Materialize a List<int> byte array into a compact Bytes buffer.

### `pgReadBe32`

```up
func pgReadBe32(b: Bytes, off: int) -> int
```

Read a big-endian signed 32-bit integer from a Bytes buffer at offset `off`.

### `pgReadBe16`

```up
func pgReadBe16(b: Bytes, off: int) -> int
```

Read a big-endian unsigned 16-bit integer from a Bytes buffer at offset `off`.

### `PgCStrResult`

```up
class PgCStrResult
```

Decoded NUL-terminated C string and next byte offset returned by `pgReadCStr`.

Fields:
- `text: str`
- `nextOff: int`

### `PgCStrResult.init`

```up
func PgCStrResult.init(text: str, nextOff: int) -> PgCStrResult
```

Create a PgCStrResult.

Parameters:
- `text`: Decoded string bytes preceding the NUL terminator.
- `nextOff`: Next byte offset in the source buffer immediately after the NUL terminator.

### `pgReadCStr`

```up
func pgReadCStr(b: Bytes, off: int) -> PgCStrResult
```

Read a NUL-terminated string from a Bytes buffer starting at `off` and return a PgCStrResult.

### `pgEncodeStartup`

```up
func pgEncodeStartup(user: str, database: str, appName: str = "up.orm") -> Bytes
```

Encode a PostgreSQL v3 StartupMessage frame.

Parameters:
- `user`: Database user name.
- `database`: Target database name.
- `appName`: Optional application_name parameter.

Returns: Encoded StartupMessage Bytes.

### `pgEncodeSslRequest`

```up
func pgEncodeSslRequest() -> Bytes
```

Encode a PostgreSQL SSLRequest probe packet.

Returns: 8-byte SSLRequest packet.

### `pgWrapBytes`

```up
func pgWrapBytes(msgType: int, body: Bytes) -> Bytes
```

Wrap a typed PostgreSQL frontend message from a Bytes payload (`1-byte type` + `4-byte BE length` + `body`).

### `pgWrapMsg`

```up
func pgWrapMsg(msgType: int, body: List<int>) -> Bytes
```

Wrap a typed PostgreSQL frontend message (`1-byte type` + `4-byte BE length` + `body`).

### `pgEncodePassword`

```up
func pgEncodePassword(secret: str) -> Bytes
```

Encode a PasswordMessage (`'p'`) for cleartext or MD5 authentication.

Parameters:
- `secret`: Cleartext password or `"md5" + hex` hash.

Returns: Encoded wire packet.

### `pgEncodeSaslInitial`

```up
func pgEncodeSaslInitial(mechanism: str, clientFirst: str) -> Bytes
```

Encode a SASLInitialResponse (`'p'`) for SCRAM-SHA-256 authentication.

Parameters:
- `mechanism`: SASL mechanism name (for example "SCRAM-SHA-256").
- `clientFirst`: Initial client-first-message text.

Returns: Encoded wire packet.

### `pgEncodeSaslResponse`

```up
func pgEncodeSaslResponse(clientFinal: str) -> Bytes
```

Encode a SASLResponse (`'p'`) carrying client-final-message for SCRAM-SHA-256.

Parameters:
- `clientFinal`: SCRAM client-final-message text.

Returns: Encoded wire packet.

### `pgEncodeSimpleQuery`

```up
func pgEncodeSimpleQuery(sql: str) -> Bytes
```

Encode a Simple Query (`'Q'`) packet.

Parameters:
- `sql`: SQL statement text.

Returns: Encoded wire packet.

### `pgAppendBindExecSync`

```up
func pgAppendBindExecSync(all: ByteBuf, stmtName: str, params: List<SqlValue>) -> nil
```

Append Bind + Describe Portal + Execute + Sync frames for a prepared statement `stmtName` into `all`.

### `pgEncodeExtendedQuery`

```up
func pgEncodeExtendedQuery(stmtName: str, sql: str, params: List<SqlValue>) -> Bytes
```

Encode a PostgreSQL Extended Query sequence (Parse + Bind + Describe + Execute + Sync).

Parameters:
- `stmtName`: Prepared statement name (empty string for unnamed statement).
- `sql`: Parameterized SQL text (`$1`, `$2`, ...).
- `params`: Ordered SqlValue parameters.

Returns: Concatenated Extended Query wire bytes.

### `pgEncodeBindExecute`

```up
func pgEncodeBindExecute(stmtName: str, params: List<SqlValue>) -> Bytes
```

Encode Bind + Describe + Execute + Sync for an already-parsed server-side prepared statement (skips Parse).

Parameters:
- `stmtName`: Previously parsed statement name.
- `params`: Ordered SqlValue parameters.

Returns: Wire bytes executing the cached prepared statement.

### `pgEncodeCloseStmt`

```up
func pgEncodeCloseStmt(stmtName: str) -> Bytes
```

Encode a Close Statement (`'C'`, `'S'`, stmtName) + Sync wire frame to deallocate a cached server statement.

Parameters:
- `stmtName`: Server-side prepared statement name to close.

Returns: Wire bytes closing the statement.

### `pgEncodeCopyData`

```up
func pgEncodeCopyData(data: str) -> Bytes
```

Encode a COPY data chunk (`'d'`).

Parameters:
- `data`: Raw COPY payload text (for example TSV/CSV lines).

Returns: Encoded CopyData packet.

### `pgEncodeCopyDone`

```up
func pgEncodeCopyDone() -> Bytes
```

Encode a COPY completion packet (`'c'`).

Returns: Encoded CopyDone packet.

### `pgEncodeTerminate`

```up
func pgEncodeTerminate() -> Bytes
```

Encode a Terminate (`'X'`) packet.

Returns: Encoded Terminate packet.

### `pgXorBytes`

```up
func pgXorBytes(a: Bytes, b: Bytes) -> Bytes
```

XOR two equal-length byte buffers and return a new Bytes buffer.

### `pgHexToBytes`

```up
func pgHexToBytes(h: str) -> Bytes
```

Decode a hex string into raw Bytes (100% NUL-byte safe).

### `pgSha256Bytes`

```up
func pgSha256Bytes(msg: Bytes) -> Bytes
```

Compute FIPS 180-4 SHA-256 over arbitrary binary `Bytes` (100% NUL-byte safe).

Parameters:
- `msg`: Arbitrary binary message bytes.

Returns: 32-byte raw SHA-256 digest.

### `pgHmacSha256Raw`

```up
func pgHmacSha256Raw(key: Bytes, msg: Bytes) -> Bytes
```

Compute RFC 2104 HMAC-SHA256 returning raw 32-byte Bytes (100% NUL-byte safe).

Parameters:
- `key`: Secret key bytes.
- `msg`: Message bytes.

Returns: 32-byte HMAC-SHA256 digest.

### `pgScramPbkdf2Sha256`

```up
func pgScramPbkdf2Sha256(password: str, salt: Bytes, iterations: int) -> Bytes
```

Compute PBKDF2-HMAC-SHA256 (32-byte output) for PostgreSQL SCRAM-SHA-256 authentication.

Parameters:
- `password`: User password string.
- `salt`: Raw salt bytes decoded from server-first-message.
- `iterations`: Iteration count from server-first-message.

Returns: 32-byte SaltedPassword Bytes.

### `pgScramClientFinal`

```up
func pgScramClientFinal(clientFirstBare: str, serverFirst: str, password: str) -> str
```

Build SCRAM-SHA-256 client-final-message from server-first-message parameters.

Parameters:
- `clientFirstBare`: Client-first-message-bare (`n=...,r=...`).
- `serverFirst`: Server-first-message (`r=...,s=...,i=...`).
- `password`: User password.

Returns: Client-final-message containing computed proof `p=...`.

### `pgDecodeRowDesc`

```up
func pgDecodeRowDesc(payload: Bytes) -> List<List<str>>
```

Decode a PostgreSQL RowDescription (`'T'`) payload into column names and type OIDs.

Parameters:
- `payload`: RowDescription payload bytes.

Returns: Pair `[colNames, colOidStrs]`.

### `pgDecodeDataRow`

```up
func pgDecodeDataRow(payload: Bytes, colOids: List<str>) -> List<SqlValue>
```

Decode a PostgreSQL DataRow (`'D'`) payload into typed SqlValues using RowDescription OIDs.

Parameters:
- `payload`: DataRow payload bytes.
- `colOids`: List of stringified PostgreSQL type OIDs.

Returns: Ordered list of SqlValues for one row.

### `pgDecodeErrorFields`

```up
func pgDecodeErrorFields(payload: Bytes) -> Map<str, str>
```

Decode a PostgreSQL ErrorResponse (`'E'`) or NoticeResponse (`'N'`) payload into field map.

Parameters:
- `payload`: ErrorResponse payload bytes.

Returns: Map keyed by PostgreSQL field codes (`S`, `C`, `M`, `D`).

### `pgDecodeNotification`

```up
func pgDecodeNotification(payload: Bytes) -> PgNotification
```

Decode a PostgreSQL NotificationResponse (`'A'`) payload into a PgNotification.

Parameters:
- `payload`: NotificationResponse payload bytes.

Returns: Decoded PgNotification.

### `pgParseCommandTag`

```up
func pgParseCommandTag(tag: str) -> int
```

Parse affected row count from a PostgreSQL CommandComplete tag (for example "INSERT 0 3" -> 3).

Parameters:
- `tag`: CommandComplete tag string.

Returns: Parsed integer row count (0 if non-DML).

<a id="drivers-postgres"></a>
## PostgreSQL Wire Protocol v3 Driver

Pure-up TCP Wire Protocol v3 driver with SCRAM-SHA-256 auth, server-side prepared-statement cache, COPY FROM/TO bulk streaming, and LISTEN/NOTIFY.

### `PostgresDriver`

```up
class PostgresDriver
```

Pure-`up` PostgreSQL Wire Protocol v3 driver over native TCP sockets with prepared statement caching, COPY FROM/TO, and LISTEN/NOTIFY.

Fields:
- `dsn: DsnConfig`
- `stream: TcpStream?`
- `opened: bool`
- `readBuf: List<int>`
- `readPos: int`
- `backendPid: int`
- `backendSecret: int`
- `txStatus: int`
- `serverParams: Map<str, str>`
- `notifications: List<PgNotification>`
- `preparedStmts: Map<str, str>`
- `nextStmtId: int`
- `stmtCacheLimit: int`

### `PostgresDriver.init`

```up
func PostgresDriver.init(dsnUri: str, timeoutMs: int = 5000) -> PostgresDriver
```

Open and authenticate a native PostgreSQL v3 wire connection from a DSN URI.

Parameters:
- `dsnUri`: PostgreSQL URI (`postgres://user:pass@host:5432/dbname`).
- `timeoutMs`: Connection and socket read/write timeout in milliseconds.

### `PostgresDriver.dialectKind`

```up
func PostgresDriver.dialectKind() -> int
```

Return DialectKind.Postgres.

### `PostgresDriver.driverName`

```up
func PostgresDriver.driverName() -> str
```

Return "postgres-wire".

### `PostgresDriver.isOpen`

```up
func PostgresDriver.isOpen() -> bool
```

Return true while the TCP wire connection is open.

### `PostgresDriver.ping`

```up
func PostgresDriver.ping() -> bool
```

Send `SELECT 1` over the wire to verify liveness.

### `PostgresDriver.invalidateStmtCache`

```up
func PostgresDriver.invalidateStmtCache() -> nil
```

Deallocate and clear all cached server-side prepared statements (called automatically after DDL).

### `PostgresDriver.close`

```up
func PostgresDriver.close() -> nil
```

Send a Terminate (`'X'`) frame and close the TCP socket cleanly.

### `PostgresDriver.sendBytes`

```up
func PostgresDriver.sendBytes(data: Bytes) -> nil
```

Write raw Bytes completely to the active TCP socket.

### `PostgresDriver.readExact`

```up
func PostgresDriver.readExact(n: int) -> Bytes
```

Read exactly `n` bytes from the buffered TCP stream.

### `PostgresDriver.readFrame`

```up
func PostgresDriver.readFrame() -> PgFrame
```

Read the next framed PostgreSQL backend message (`type` + `len` + `payload`).

### `PostgresDriver.handshake`

```up
func PostgresDriver.handshake() -> nil
```

Perform PostgreSQL Startup + Authentication (Trust, Cleartext, SCRAM-SHA-256) until ReadyForQuery.

### `PostgresDriver.isCacheablePgSql`

```up
func PostgresDriver.isCacheablePgSql(sql: str) -> bool
```

Return true when a parameterized SQL string is eligible for server-side prepared-statement caching.

### `PostgresDriver.query`

```up
func PostgresDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a query using Simple Query (0 params) or Extended Query with server-side prepared-statement caching.

### `PostgresDriver.execute`

```up
func PostgresDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a DML/DDL statement and return affected row metadata.

### `PostgresDriver.copyFromStdin`

```up
func PostgresDriver.copyFromStdin(copySql: str, lines: List<str>) -> int
```

High-throughput bulk load using PostgreSQL `COPY ... FROM STDIN` wire protocol (`'G'` -> `'d'`* -> `'c'`).

Parameters:
- `copySql`: COPY statement ending in `FROM STDIN` (for example `COPY "events" ("name", "val") FROM STDIN`).
- `lines`: Formatted TSV/CSV row lines (each newline-terminated automatically when missing `\n`).

Returns: Total rows copied as reported by PostgreSQL `CommandComplete`.

### `PostgresDriver.copyToStdout`

```up
func PostgresDriver.copyToStdout(copySql: str) -> List<str>
```

High-throughput bulk export using PostgreSQL `COPY ... TO STDOUT` wire protocol (`'H'` -> `'d'`* -> `'c'`).

Parameters:
- `copySql`: COPY statement ending in `TO STDOUT` (for example `COPY "events" TO STDOUT`).

Returns: List of raw CopyData row chunks returned by PostgreSQL.

### `PostgresDriver.listen`

```up
func PostgresDriver.listen(channel: str) -> nil
```

Subscribe to a PostgreSQL LISTEN channel.

Parameters:
- `channel`: Notification channel name.

### `PostgresDriver.unlisten`

```up
func PostgresDriver.unlisten(channel: str) -> nil
```

Unsubscribe from a PostgreSQL LISTEN channel.

Parameters:
- `channel`: Notification channel name (or "*" for `UNLISTEN *`).

### `PostgresDriver.notify`

```up
func PostgresDriver.notify(channel: str, payload: str) -> nil
```

Send a parameterized PostgreSQL NOTIFY event via `pg_notify($1, $2)`.

Parameters:
- `channel`: Target channel name.
- `payload`: Message payload string.

### `PostgresDriver.drainNotifications`

```up
func PostgresDriver.drainNotifications() -> List<PgNotification>
```

Drain and return any queued asynchronous LISTEN/NOTIFY notifications.

Returns: List of received PgNotification messages.

<a id="drivers-mysql"></a>
## MySQL 8 / MariaDB Wire Protocol Driver

Pure-up TCP Wire Protocol driver supporting Handshake v10, caching_sha2_password fast-auth, mysql_native_password, COM_PING, and COM_QUERY.

### `MYSQL_CAP_DEFAULT`

```up
const MYSQL_CAP_DEFAULT: int = 17342984
```

MySQL client capability flags (CLIENT_CONNECT_WITH_DB | CLIENT_PROTOCOL_41 | CLIENT_TRANSACTIONS | CLIENT_SECURE_CONNECTION | CLIENT_PLUGIN_AUTH | CLIENT_DEPRECATE_EOF).

### `MYSQL_COM_QUIT`

```up
const MYSQL_COM_QUIT: int = 1
```

MySQL command byte constants.

### `MYSQL_COM_QUERY`

```up
const MYSQL_COM_QUERY: int = 3
```

MySQL COM_QUERY command byte.

### `MYSQL_COM_PING`

```up
const MYSQL_COM_PING: int = 14
```

MySQL COM_PING command byte.

### `MYSQL_COM_STMT_PREPARE`

```up
const MYSQL_COM_STMT_PREPARE: int = 22
```

MySQL COM_STMT_PREPARE command byte.

### `MYSQL_COM_STMT_EXECUTE`

```up
const MYSQL_COM_STMT_EXECUTE: int = 23
```

MySQL COM_STMT_EXECUTE command byte.

### `MYSQL_COM_STMT_CLOSE`

```up
const MYSQL_COM_STMT_CLOSE: int = 25
```

MySQL COM_STMT_CLOSE command byte.

### `MysqlHandshakeV10`

```up
class MysqlHandshakeV10
```

Parsed MySQL Initial Handshake v10 server greeting.

Fields:
- `protocolVersion: int`
- `serverVersion: str`
- `connectionId: int`
- `capabilities: int`
- `charset: int`
- `statusFlags: int`
- `authPluginName: str`
- `authSalt: Bytes`

### `MysqlHandshakeV10.init`

```up
func MysqlHandshakeV10.init() -> MysqlHandshakeV10
```

Create a MysqlHandshakeV10 descriptor.

### `MysqlPacket`

```up
class MysqlPacket
```

Decoded MySQL wire packet (3-byte LE length + 1-byte seqId + payload).

Fields:
- `seqId: int`
- `payload: Bytes`

### `MysqlPacket.init`

```up
func MysqlPacket.init(seqId: int, payload: Bytes) -> MysqlPacket
```

Create a MysqlPacket.

Parameters:
- `seqId`: Packet sequence ID (0..255).
- `payload`: Packet body bytes.

### `myPushLe16`

```up
func myPushLe16(buf: List<int>, v: int) -> nil
```

Append a little-endian 16-bit integer to a byte list.

### `myPushLe32`

```up
func myPushLe32(buf: List<int>, v: int) -> nil
```

Append a little-endian 32-bit integer to a byte list.

### `myPushLenEncInt`

```up
func myPushLenEncInt(buf: List<int>, v: int) -> nil
```

Append a MySQL length-encoded integer into a byte list.

### `myReadLenEncInt`

```up
func myReadLenEncInt(b: Bytes, off: int) -> List<int>
```

Read a MySQL length-encoded integer from Bytes at `off`, returning `[value, nextOffset]`.

### `myListToBytes`

```up
func myListToBytes(buf: List<int>) -> Bytes
```

Materialize a byte list into Bytes.

### `mysqlFramePacket`

```up
func mysqlFramePacket(seqId: int, payload: Bytes) -> Bytes
```

Wrap a MySQL packet payload with its 3-byte LE length header and 1-byte sequence ID.

Parameters:
- `seqId`: Packet sequence ID.
- `payload`: Raw packet body bytes.

Returns: Framed MySQL wire packet.

### `mySha1Bytes`

```up
func mySha1Bytes(msg: Bytes) -> Bytes
```

Compute FIPS 180-4 SHA-1 over arbitrary binary `Bytes` (100% NUL-byte safe).

Parameters:
- `msg`: Arbitrary binary message bytes.

Returns: 20-byte raw SHA-1 digest.

### `mysqlCachingSha2Scramble`

```up
func mysqlCachingSha2Scramble(password: str, salt: Bytes) -> Bytes
```

Compute MySQL 8 `caching_sha2_password` auth scramble: `XOR(SHA256(pwd), SHA256(SHA256(SHA256(pwd)) || salt))`.

Parameters:
- `password`: Cleartext password string.
- `salt`: 20-byte server nonce from Handshake v10.

Returns: 32-byte scrambled auth token (empty if password is empty).

### `mysqlNativePasswordScramble`

```up
func mysqlNativePasswordScramble(password: str, salt: Bytes) -> Bytes
```

Compute legacy `mysql_native_password` auth scramble: `XOR(SHA1(pwd), SHA1(salt || SHA1(SHA1(pwd))))`.

Parameters:
- `password`: Cleartext password string.
- `salt`: 20-byte server nonce from Handshake v10.

Returns: 20-byte scrambled auth token.

### `mysqlParseHandshakeV10`

```up
func mysqlParseHandshakeV10(payload: Bytes) -> MysqlHandshakeV10
```

Parse a MySQL Initial Handshake v10 payload.

Parameters:
- `payload`: Server greeting packet payload.

Returns: Decoded MysqlHandshakeV10 descriptor.

### `mysqlEncodeHandshakeResponse41`

```up
func mysqlEncodeHandshakeResponse41(user: str, authResp: Bytes, database: str, pluginName: str) -> Bytes
```

Encode a MySQL HandshakeResponse41 packet.

Parameters:
- `user`: Database user.
- `authResp`: Scrambled password token.
- `database`: Target database schema name.
- `pluginName`: Auth plugin name ("caching_sha2_password" or "mysql_native_password").

Returns: Encoded packet body (frame with seqId=1 via `mysqlFramePacket`).

### `mysqlEncodeTextCmd`

```up
func mysqlEncodeTextCmd(cmd: int, sql: str) -> Bytes
```

Encode a `COM_QUERY` or `COM_STMT_PREPARE` command packet.

Parameters:
- `cmd`: Command byte (MYSQL_COM_QUERY or MYSQL_COM_STMT_PREPARE).
- `sql`: SQL statement text.

Returns: Framed MySQL packet with seqId=0.

### `mysqlQuoteValue`

```up
func mysqlQuoteValue(v: SqlValue) -> str
```

Escape a SqlValue literal safely when substituting into a text-protocol statement fallback (handles Decimal, UUID, Timestamp, JSON, Bytes, Bool, Int, Float, Text, Null).

Parameters:
- `v`: Typed SqlValue to encode for MySQL/MariaDB.

Returns: Safely escaped MySQL SQL literal.

### `mysqlDecodeTypedValue`

```up
func mysqlDecodeTypedValue(fieldType: int, raw: str) -> SqlValue
```

Decode a MySQL text-protocol column value using MySQL wire field type codes into a typed SqlValue.

Parameters:
- `fieldType`: MySQL wire field type byte (for example 3=LONG, 8=LONGLONG, 245=JSON, 246=NEWDECIMAL, 252=BLOB).
- `raw`: Raw text representation received over MySQL wire protocol.

Returns: Typed SqlValue.

### `mysqlBindTextParams`

```up
func mysqlBindTextParams(sql: str, params: List<SqlValue>) -> str
```

Bind `?` placeholders for MySQL text protocol fallback while respecting quoted string literals.

### `MysqlDriver`

```up
class MysqlDriver
```

Pure-`up` MySQL 8 / MariaDB native TCP wire protocol driver.

Fields:
- `dsn: DsnConfig`
- `isMariaDb: bool`
- `stream: TcpStream?`
- `opened: bool`
- `readBuf: List<int>`
- `readPos: int`
- `serverVersion: str`

### `MysqlDriver.init`

```up
func MysqlDriver.init(dsnUri: str, isMariaDb: bool = false, timeoutMs: int = 5000) -> MysqlDriver
```

Open and authenticate a MySQL 8 or MariaDB wire connection from a DSN URI.

Parameters:
- `dsnUri`: MySQL URI (`mysql://user:pass@host:3306/dbname`).
- `isMariaDb`: Set true to enable MariaDB dialect (`RETURNING` support).
- `timeoutMs`: Connection and socket timeout in milliseconds.

### `MysqlDriver.dialectKind`

```up
func MysqlDriver.dialectKind() -> int
```

Return DialectKind.MariaDb or DialectKind.Mysql.

### `MysqlDriver.driverName`

```up
func MysqlDriver.driverName() -> str
```

Return "mariadb-wire" or "mysql-wire".

### `MysqlDriver.isOpen`

```up
func MysqlDriver.isOpen() -> bool
```

Return true while socket is open.

### `MysqlDriver.ping`

```up
func MysqlDriver.ping() -> bool
```

Send `COM_PING` to verify MySQL server liveness.

### `MysqlDriver.close`

```up
func MysqlDriver.close() -> nil
```

Send `COM_QUIT` and close the TCP connection.

### `MysqlDriver.sendBytes`

```up
func MysqlDriver.sendBytes(data: Bytes) -> nil
```

Write raw bytes to the TCP socket.

### `MysqlDriver.readExact`

```up
func MysqlDriver.readExact(n: int) -> Bytes
```

Read exactly `n` bytes from the buffered stream.

### `MysqlDriver.readPacket`

```up
func MysqlDriver.readPacket() -> MysqlPacket
```

Read the next framed MySQL packet.

### `MysqlDriver.throwErrPacket`

```up
func MysqlDriver.throwErrPacket(payload: Bytes, sql: str = "") -> nil
```

Decode an ERR packet (`0xFF`) and throw a structured OrmError.

### `MysqlDriver.handshake`

```up
func MysqlDriver.handshake() -> nil
```

Execute MySQL Handshake v10 + authentication negotiation.

### `MysqlDriver.query`

```up
func MysqlDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a query via `COM_QUERY` and decode OK or ResultSet packets.

### `MysqlDriver.execute`

```up
func MysqlDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a DML/DDL statement returning affected rows and `LAST_INSERT_ID()`.

<a id="drivers-mssql"></a>
## MSSQL TDS / ODBC Driver

Microsoft SQL Server TDS 7.4 packet framing utilities and lazy @c.extern ODBC driver.

### `ODBC_LIBS`

```up
const ODBC_LIBS: str = "libodbc.so.2|libodbc.so|libiodbc.dylib|odbc32.dll"
```

Pipe-separated native ODBC driver manager candidates across Linux, macOS, and Windows.

### `TDS_PKT_SQL_BATCH`

```up
const TDS_PKT_SQL_BATCH: int = 1
```

TDS 7.4 packet type constants.

### `TDS_PKT_RPC`

```up
const TDS_PKT_RPC: int = 3
```

TDS 7.4 RPC packet type.

### `TDS_PKT_RESPONSE`

```up
const TDS_PKT_RESPONSE: int = 4
```

TDS 7.4 tabular response packet type.

### `TDS_PKT_LOGIN7`

```up
const TDS_PKT_LOGIN7: int = 16
```

TDS 7.4 Login7 packet type.

### `TDS_PKT_PRELOGIN`

```up
const TDS_PKT_PRELOGIN: int = 18
```

TDS 7.4 Prelogin packet type.

### `SQL_HANDLE_ENV`

```up
const SQL_HANDLE_ENV: int = 1
```

ODBC handle type constants.

### `SQL_HANDLE_DBC`

```up
const SQL_HANDLE_DBC: int = 2
```

ODBC connection handle type.

### `SQL_HANDLE_STMT`

```up
const SQL_HANDLE_STMT: int = 3
```

ODBC statement handle type.

### `SQL_SUCCESS`

```up
const SQL_SUCCESS: int = 0
```

ODBC success return code.

### `SQL_SUCCESS_WITH_INFO`

```up
const SQL_SUCCESS_WITH_INFO: int = 1
```

ODBC success-with-info return code.

### `odbcAllocHandle`

```up
func odbcAllocHandle(handleType: int16, inputHandle: Ptr, outputHandlePtr: Ptr) -> int16
```

C-ABI binding to ODBC `SQLAllocHandle`.

### `odbcSetEnvAttr`

```up
func odbcSetEnvAttr(envHandle: Ptr, attr: int32, valPtr: Ptr, strLen: int32) -> int16
```

C-ABI binding to ODBC `SQLSetEnvAttr`.

### `odbcDriverConnect`

```up
func odbcDriverConnect(dbc: Ptr, hwnd: Ptr, inConnStr: str, inLen: int16, outConnStr: Ptr, outMax: int16, outLenPtr: Ptr, driverCompletion: uint16) -> int16
```

C-ABI binding to ODBC `SQLDriverConnect`.

### `odbcExecDirect`

```up
func odbcExecDirect(stmt: Ptr, sql: str, textLen: int32) -> int16
```

C-ABI binding to ODBC `SQLExecDirect`.

### `odbcFetch`

```up
func odbcFetch(stmt: Ptr) -> int16
```

C-ABI binding to ODBC `SQLFetch`.

### `odbcNumResultCols`

```up
func odbcNumResultCols(stmt: Ptr, colCountPtr: Ptr) -> int16
```

C-ABI binding to ODBC `SQLNumResultCols`.

### `odbcDisconnect`

```up
func odbcDisconnect(dbc: Ptr) -> int16
```

C-ABI binding to ODBC `SQLDisconnect`.

### `odbcFreeHandle`

```up
func odbcFreeHandle(handleType: int16, handle: Ptr) -> int16
```

C-ABI binding to ODBC `SQLFreeHandle`.

### `mssqlOdbcAvailable`

```up
func mssqlOdbcAvailable() -> bool
```

Check whether an ODBC driver manager library is available on the host.

Returns: True when libodbc / libiodbc / odbc32 is loadable.

### `mssqlBuildOdbcConnStr`

```up
func mssqlBuildOdbcConnStr(dsnUri: str, driverName: str = "ODBC Driver 18 for SQL Server") -> str
```

Build an ODBC connection string from an `mssql://` DSN URI.

Parameters:
- `dsnUri`: MSSQL connection URI (`mssql://sa:pass@localhost:1433/appdb`).
- `driverName`: ODBC driver name (default "ODBC Driver 18 for SQL Server").

Returns: Formatted ODBC connection string.

### `mssqlFormatLiteral`

```up
func mssqlFormatLiteral(v: SqlValue) -> str
```

Format a typed SqlValue into a T-SQL literal supporting Decimal, UUID (UNIQUEIDENTIFIER), Timestamp (DATETIME2), Date, Time, JSON (NVARCHAR), Bytes (0x VARBINARY), Bool (BIT), Int, Float, Text, and Null.

Parameters:
- `v`: Typed SqlValue to encode.

Returns: Safely escaped T-SQL literal.

### `mssqlBindSql`

```up
func mssqlBindSql(sql: str, params: List<SqlValue>) -> str
```

Bind `@p1..@pN` or `?` placeholders safely into a T-SQL statement while preserving single-quoted string literals.

Parameters:
- `sql`: Parameterized T-SQL statement.
- `params`: Ordered SqlValue parameters.

Returns: Bound T-SQL statement ready for ODBC or TDS execution.

### `mssqlDecodeValue`

```up
func mssqlDecodeValue(tsqlType: str, raw: str, isNull: bool = false) -> SqlValue
```

Decode a T-SQL column value using its SQL Server type name into a typed SqlValue.

Parameters:
- `tsqlType`: SQL Server type name (for example "BIT", "BIGINT", "DECIMAL", "UNIQUEIDENTIFIER", "DATETIMEOFFSET", "VARBINARY", "NVARCHAR").
- `raw`: Raw string payload.
- `isNull`: True when SQL NULL.

Returns: Typed SqlValue.

### `tdsEncodePacket`

```up
func tdsEncodePacket(pktType: int, packetId: int, payload: Bytes) -> Bytes
```

Encode a TDS 7.4 packet header (8 bytes) + payload.

Parameters:
- `pktType`: TDS packet type (TDS_PKT_PRELOGIN, TDS_PKT_LOGIN7, TDS_PKT_SQL_BATCH, TDS_PKT_RPC).
- `packetId`: 1-based packet sequence counter.
- `payload`: Raw TDS packet body.

Returns: Framed TDS packet bytes.

### `tdsEncodeSqlBatch`

```up
func tdsEncodeSqlBatch(sql: str, packetId: int = 1) -> Bytes
```

Encode a TDS 7.4 SQLBatch packet carrying a UTF-16LE encoded T-SQL statement.

Parameters:
- `sql`: T-SQL statement text.
- `packetId`: Packet sequence counter.

Returns: Framed TDS 7.4 SQLBatch packet bytes.

### `MssqlDriver`

```up
class MssqlDriver
```

Microsoft SQL Server driver backed by lazy ODBC C-ABI bindings, typed T-SQL parameter binding, and TDS 7.4 wire helpers.

Fields:
- `dsn: DsnConfig`
- `connStr: str`
- `envHandle: Ptr`
- `dbcHandle: Ptr`
- `opened: bool`

### `MssqlDriver.init`

```up
func MssqlDriver.init(dsnUri: str) -> MssqlDriver
```

Open a Microsoft SQL Server connection via native ODBC driver manager.

Parameters:
- `dsnUri`: MSSQL URI (`mssql://user:pass@host:1433/dbname`).

### `MssqlDriver.dialectKind`

```up
func MssqlDriver.dialectKind() -> int
```

Return DialectKind.Mssql.

### `MssqlDriver.driverName`

```up
func MssqlDriver.driverName() -> str
```

Return "mssql-odbc".

### `MssqlDriver.isOpen`

```up
func MssqlDriver.isOpen() -> bool
```

Return true while ODBC handles are active.

### `MssqlDriver.ping`

```up
func MssqlDriver.ping() -> bool
```

Execute `SELECT 1` to check liveness.

### `MssqlDriver.close`

```up
func MssqlDriver.close() -> nil
```

Disconnect and free ODBC DBC and ENV handles cleanly.

### `MssqlDriver.query`

```up
func MssqlDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a parameterized query through ODBC with typed T-SQL binding.

### `MssqlDriver.execute`

```up
func MssqlDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a DML/DDL statement through ODBC.

<a id="drivers-oracle"></a>
## Oracle EZConnect / ODPI-C Driver

Oracle EZConnect URI builder and lazy @c.extern ODPI-C / OCI driver.

### `ORACLE_LIBS`

```up
const ORACLE_LIBS: str = "libodpic.so|libodpic.dylib|odpic.dll|libclntsh.so"
```

Pipe-separated native ODPI-C / Oracle Instant Client shared library candidates.

### `odpiContextCreate`

```up
func odpiContextCreate(majorVer: uint32, minorVer: uint32, params: Ptr, ppCtx: Ptr, errInfo: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiContext_createWithParams`.

### `odpiContextDestroy`

```up
func odpiContextDestroy(ctx: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiContext_destroy`.

### `odpiConnCreate`

```up
func odpiConnCreate(ctx: Ptr, user: str, userLen: uint32, pwd: str, pwdLen: uint32, connStr: str, connStrLen: uint32, commonParams: Ptr, createParams: Ptr, ppConn: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiConn_create`.

### `odpiConnPing`

```up
func odpiConnPing(conn: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiConn_ping`.

### `odpiConnCommit`

```up
func odpiConnCommit(conn: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiConn_commit`.

### `odpiConnRollback`

```up
func odpiConnRollback(conn: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiConn_rollback`.

### `odpiConnClose`

```up
func odpiConnClose(conn: Ptr, mode: uint32, tag: Ptr, tagLen: uint32) -> int32
```

C-ABI binding to ODPI-C `dpiConn_close`.

### `odpiConnPrepareStmt`

```up
func odpiConnPrepareStmt(conn: Ptr, scrollable: int32, sql: str, sqlLen: uint32, tag: Ptr, tagLen: uint32, ppStmt: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiConn_prepareStmt`.

### `odpiStmtExecute`

```up
func odpiStmtExecute(stmt: Ptr, mode: uint32, numQueryColsPtr: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiStmt_execute`.

### `odpiStmtRelease`

```up
func odpiStmtRelease(stmt: Ptr) -> int32
```

C-ABI binding to ODPI-C `dpiStmt_release`.

### `oracleIsAvailable`

```up
func oracleIsAvailable() -> bool
```

Check whether ODPI-C / OCI native library is installed on this host.

Returns: True when libodpic or libclntsh is loadable.

### `oracleBuildEzConnect`

```up
func oracleBuildEzConnect(dsnUri: str) -> str
```

Build an Oracle EZConnect connection string (`host:port/service_name`) from an `oracle://` URI.

Parameters:
- `dsnUri`: Oracle connection URI (`oracle://app:secret@db.internal:1521/ORCLPDB1`).

Returns: EZConnect descriptor string.

### `OracleDriver`

```up
class OracleDriver
```

Oracle Database driver backed by lazy ODPI-C / OCI dynamic bindings.

Fields:
- `dsn: DsnConfig`
- `ezConnect: str`
- `ctxHandle: Ptr`
- `connHandle: Ptr`
- `opened: bool`

### `OracleDriver.init`

```up
func OracleDriver.init(dsnUri: str) -> OracleDriver
```

Open an Oracle Database connection via ODPI-C.

Parameters:
- `dsnUri`: Oracle URI (`oracle://user:pass@host:1521/service`).

### `OracleDriver.dialectKind`

```up
func OracleDriver.dialectKind() -> int
```

Return DialectKind.Oracle.

### `OracleDriver.driverName`

```up
func OracleDriver.driverName() -> str
```

Return "oracle-odpi".

### `OracleDriver.isOpen`

```up
func OracleDriver.isOpen() -> bool
```

Return true while the Oracle ODPI-C connection is active.

### `OracleDriver.ping`

```up
func OracleDriver.ping() -> bool
```

Ping the Oracle database server via `dpiConn_ping`.

### `OracleDriver.commit`

```up
func OracleDriver.commit() -> nil
```

Commit the active Oracle transaction via `dpiConn_commit`.

### `OracleDriver.rollback`

```up
func OracleDriver.rollback() -> nil
```

Roll back the active Oracle transaction via `dpiConn_rollback`.

### `OracleDriver.close`

```up
func OracleDriver.close() -> nil
```

Close the Oracle connection and destroy the ODPI-C context cleanly.

### `OracleDriver.query`

```up
func OracleDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Prepare and execute a statement on Oracle via ODPI-C.

### `OracleDriver.execute`

```up
func OracleDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a DML/DDL statement on Oracle.

<a id="drivers-duckdb"></a>
## DuckDB, CockroachDB & LibSQL Drivers

DuckDB @c.extern OLAP driver, CockroachDB driver with SQLSTATE 40001 serializable retry, and LibSQL/Turso driver.

### `DUCKDB_LIBS`

```up
const DUCKDB_LIBS: str = "libduckdb.so|libduckdb.dylib|duckdb.dll"
```

Pipe-separated native DuckDB shared library candidates across Linux, macOS, and Windows.

### `duckOpen`

```up
func duckOpen(path: str, ppDb: Ptr) -> int32
```

C-ABI binding to DuckDB `duckdb_open`.

### `duckConnect`

```up
func duckConnect(db: Ptr, ppConn: Ptr) -> int32
```

C-ABI binding to DuckDB `duckdb_connect`.

### `duckDisconnect`

```up
func duckDisconnect(ppConn: Ptr) -> nil
```

C-ABI binding to DuckDB `duckdb_disconnect`.

### `duckClose`

```up
func duckClose(ppDb: Ptr) -> nil
```

C-ABI binding to DuckDB `duckdb_close`.

### `duckQuery`

```up
func duckQuery(conn: Ptr, sql: str, outRes: Ptr) -> int32
```

C-ABI binding to DuckDB `duckdb_query`.

### `duckDestroyResult`

```up
func duckDestroyResult(outRes: Ptr) -> nil
```

C-ABI binding to DuckDB `duckdb_destroy_result`.

### `duckdbIsAvailable`

```up
func duckdbIsAvailable() -> bool
```

Check whether the native DuckDB C library is available on this host.

Returns: True when libduckdb is loadable.

### `duckdbFormatLiteral`

```up
func duckdbFormatLiteral(v: SqlValue) -> str
```

Format a typed SqlValue into a DuckDB SQL literal supporting Decimal, UUID, Timestamp, Date, Time, JSON, Bytes (BLOB), Bool, Int, Float, Text, and Null.

Parameters:
- `v`: Typed SqlValue to encode.

Returns: Safely escaped DuckDB SQL literal.

### `duckdbBindSql`

```up
func duckdbBindSql(sql: str, params: List<SqlValue>) -> str
```

Bind `$1..$N` or `?` placeholders safely into a DuckDB SQL statement while preserving single-quoted string literals.

Parameters:
- `sql`: Parameterized DuckDB SQL query.
- `params`: Ordered SqlValue parameters.

Returns: Bound SQL statement ready for `duckdb_query`.

### `duckdbDecodeValue`

```up
func duckdbDecodeValue(duckType: str, raw: str, isNull: bool = false) -> SqlValue
```

Decode a DuckDB textual column value using its declared DuckDB SQL type name into a typed SqlValue.

Parameters:
- `duckType`: DuckDB column type name (for example "DECIMAL", "UUID", "TIMESTAMP", "JSON", "BLOB", "BIGINT", "DOUBLE", "BOOLEAN").
- `raw`: Raw string payload (pass "" with isNull=true for SQL NULL).
- `isNull`: True when the cell is SQL NULL.

Returns: Typed SqlValue.

### `DuckDbDriver`

```up
class DuckDbDriver
```

DuckDB OLAP embedded analytical database driver backed by lazy `@c.extern` dynamic loading and full typed value binding.

Fields:
- `path: str`
- `dbHandle: Ptr`
- `connHandle: Ptr`
- `opened: bool`

### `DuckDbDriver.init`

```up
func DuckDbDriver.init(path: str = ":memory:") -> DuckDbDriver
```

Open a DuckDB database (use ":memory:" or "" for an in-memory OLAP instance).

Parameters:
- `path`: File path or ":memory:".

### `DuckDbDriver.dialectKind`

```up
func DuckDbDriver.dialectKind() -> int
```

Return DialectKind.DuckDb.

### `DuckDbDriver.driverName`

```up
func DuckDbDriver.driverName() -> str
```

Return "duckdb".

### `DuckDbDriver.isOpen`

```up
func DuckDbDriver.isOpen() -> bool
```

Return true while open.

### `DuckDbDriver.ping`

```up
func DuckDbDriver.ping() -> bool
```

Execute `SELECT 1` to check DuckDB health.

### `DuckDbDriver.close`

```up
func DuckDbDriver.close() -> nil
```

Disconnect and close DuckDB handles deterministically.

### `DuckDbDriver.query`

```up
func DuckDbDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a parameterized SQL query on DuckDB using full typed literal binding.

### `DuckDbDriver.execute`

```up
func DuckDbDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a DML/DDL statement on DuckDB.

### `CockroachDriver`

```up
class CockroachDriver
```

CockroachDB driver built atop PostgreSQL Wire Protocol v3 with SQLSTATE 40001 serializable retry helper.

Fields:
- `inner: PostgresDriver`
- `maxRetries: int`

### `CockroachDriver.init`

```up
func CockroachDriver.init(dsnUri: str, maxRetries: int = 5) -> CockroachDriver
```

Open a CockroachDB connection over PostgreSQL Wire Protocol v3 (default port 26257).

Parameters:
- `dsnUri`: CockroachDB URI (`postgresql://root@localhost:26257/defaultdb`).
- `maxRetries`: Automatic retry limit on SQLSTATE 40001 serialization conflicts.

### `CockroachDriver.dialectKind`

```up
func CockroachDriver.dialectKind() -> int
```

Return DialectKind.CockroachDb.

### `CockroachDriver.driverName`

```up
func CockroachDriver.driverName() -> str
```

Return "cockroachdb-wire".

### `CockroachDriver.isOpen`

```up
func CockroachDriver.isOpen() -> bool
```

Return true while underlying Postgres wire socket is open.

### `CockroachDriver.ping`

```up
func CockroachDriver.ping() -> bool
```

Ping CockroachDB server.

### `CockroachDriver.invalidateStmtCache`

```up
func CockroachDriver.invalidateStmtCache() -> nil
```

Invalidate cached server prepared statements on the underlying Postgres wire connection.

### `CockroachDriver.close`

```up
func CockroachDriver.close() -> nil
```

Close the CockroachDB wire connection.

### `CockroachDriver.query`

```up
func CockroachDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Query CockroachDB with automatic retry on transient SQLSTATE 40001 serialization failures.

### `CockroachDriver.execute`

```up
func CockroachDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute DML/DDL against CockroachDB with automatic retry on SQLSTATE 40001.

### `LibSqlDriver`

```up
class LibSqlDriver
```

LibSQL / Turso compatible driver supporting local SQLite/LibSQL files and edge dialect semantics.

Fields:
- `inner: SqliteDriver`
- `remoteUrl: str`
- `authToken: str`

### `LibSqlDriver.init`

```up
func LibSqlDriver.init(localPath: str = ":memory:", remoteUrl: str = "", authToken: str = "") -> LibSqlDriver
```

Open a LibSQL / Turso local or embedded-replica connection.

Parameters:
- `localPath`: Local SQLite/LibSQL file path or ":memory:".
- `remoteUrl`: Optional Turso libsql:// or https:// sync endpoint URL.
- `authToken`: Optional Turso bearer auth token.

### `LibSqlDriver.dialectKind`

```up
func LibSqlDriver.dialectKind() -> int
```

Return DialectKind.LibSql.

### `LibSqlDriver.driverName`

```up
func LibSqlDriver.driverName() -> str
```

Return "libsql".

### `LibSqlDriver.isOpen`

```up
func LibSqlDriver.isOpen() -> bool
```

Return true while underlying handle is open.

### `LibSqlDriver.ping`

```up
func LibSqlDriver.ping() -> bool
```

Verify connection health.

### `LibSqlDriver.invalidateStmtCache`

```up
func LibSqlDriver.invalidateStmtCache() -> nil
```

Invalidate cached statements on the underlying SQLite handle.

### `LibSqlDriver.close`

```up
func LibSqlDriver.close() -> nil
```

Close the LibSQL connection cleanly.

### `LibSqlDriver.query`

```up
func LibSqlDriver.query(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute a parameterized query.

### `LibSqlDriver.execute`

```up
func LibSqlDriver.execute(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute a parameterized DML/DDL statement.

<a id="db-observability"></a>
## Query Timeouts, EXPLAIN & Error Diagnostics

Per-query timeout enforcement, EXPLAIN / EXPLAIN ANALYZE plan inspection, and actionable SQL diagnostic error enrichment.

### `enforceDbQueryTimeout`

```up
func enforceDbQueryTimeout(sql: str, elapsedUs: int, timeoutMs: int) -> nil
```

Enforce a query timeout against measured microsecond latency, throwing QueryTimeoutError with an actionable hint on breach.

Parameters:
- `sql`: SQL statement that executed.
- `elapsedUs`: Measured execution duration in microseconds.
- `timeoutMs`: Effective timeout threshold in milliseconds (0 disables enforcement).

### `wrapDbQueryError`

```up
func wrapDbQueryError(e: Error, sql: str, params: List<SqlValue>) -> Error
```

Enrich a raw driver Error with the executed SQL snippet, parameter count, and a targeted fix hint.

Parameters:
- `e`: Original thrown Error.
- `sql`: SQL statement associated with the failure.
- `params`: Bound parameters (used only for safe count context).

Returns: Enriched diagnostic Error.

### `extractDbExplainLines`

```up
func extractDbExplainLines(rs: ResultSet) -> List<str>
```

Format execution plan rows returned by a SQL driver into clean human-readable plan lines.

Parameters:
- `rs`: ResultSet returned by an EXPLAIN / EXPLAIN QUERY PLAN statement.

Returns: List of formatted plan step lines.

### `explainSpecOnRouter`

```up
func explainSpecOnRouter(router: ReplicaRouter, inTx: bool, effSpec: QuerySpec, analyze: bool) -> ExplainPlan
```

Inspect the execution plan (`EXPLAIN` or `EXPLAIN ANALYZE`) for a normalized QuerySpec on `router`.

Parameters:
- `router`: Active ReplicaRouter.
- `inTx`: Whether the caller is inside an active transaction.
- `effSpec`: Effective QuerySpec (already soft-delete filtered).
- `analyze`: When true, runs `EXPLAIN ANALYZE` and captures live timing/row count.

Returns: Structured ExplainPlan.

### `explainRawOnRouter`

```up
func explainRawOnRouter(router: ReplicaRouter, inTx: bool, sql: str, params: List<SqlValue>, analyze: bool) -> ExplainPlan
```

Inspect the execution plan (`EXPLAIN` or `EXPLAIN ANALYZE`) for a parameterized raw SQL statement on `router`.

Parameters:
- `router`: Active ReplicaRouter.
- `inTx`: Whether the caller is inside an active transaction.
- `sql`: Raw SQL SELECT statement with dialect placeholders.
- `params`: Ordered bound SqlValue list (validated against placeholders).
- `analyze`: When true, runs `EXPLAIN ANALYZE` with execution timing.

Returns: Structured ExplainPlan.

<a id="db-client"></a>
## Database Client Core & Soft/Hard Delete

High-level Database facade unifying replica routing, schema sync, query execution, fast PK lookups, raw SQL escape hatches, and soft/hard/force delete.

### `Database`

```up
class Database
```

High-level ORM Database handle unifying multi-DB drivers, schema registry, replica routing, hooks, query logging, and transactions.

Fields:
- `router: ReplicaRouter`
- `schema: SchemaRegistry`
- `hooks: HookRegistry`
- `logger: QueryLogger`
- `stmtCache: PreparedStmtLru`
- `strictLazyMode: bool`
- `inTx: bool`
- `cancelHandle: int`
- `faultKinds: List<int>`
- `faultMessages: List<str>`
- `faultStates: List<str>`
- `sqlTemplates: Map<str, str>`
- `lastPkTable: str`
- `lastPkSql: str`
- `queryTimeoutMs: int`

### `Database.init`

```up
func Database.init(primary: DbDriver, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Construct a Database wrapping a primary DbDriver and optional configuration.

Parameters:
- `primary`: Primary read-write DbDriver.
- `config`: Optional PoolConfig settings (stmt cache capacity, strictLazyMode, queryTimeoutMs).
- `encryptionKey`: Optional secret key for `@encrypted` columns.

### `Database.dialect`

```up
func Database.dialect() -> SqlDialect
```

Return the primary SqlDialect instance.

Returns: Active SqlDialect.

### `Database.dialectKind`

```up
func Database.dialectKind() -> int
```

Return the active DialectKind variant.

Returns: DialectKind enum value.

### `Database.driverName`

```up
func Database.driverName() -> str
```

Return the primary driver name.

Returns: Driver identifier string.

### `Database.addReadReplica`

```up
func Database.addReadReplica(replica: DbDriver) -> nil
```

Attach a read-only replica DbDriver for automatic read/write routing.

Parameters:
- `replica`: Read replica DbDriver.

### `Database.setCancelToken`

```up
func Database.setCancelToken(token: int) -> nil
```

Attach a cooperative cancellation token handle (`cancel.new()` / `cancel.withTimeout(ms)`).

Parameters:
- `token`: Cancel handle (0 to clear).

### `Database.setQueryTimeoutMs`

```up
func Database.setQueryTimeoutMs(ms: int) -> nil
```

Configure the default per-query execution timeout in milliseconds (0 disables timeout enforcement).

Parameters:
- `ms`: Maximum query execution time in milliseconds.

### `Database.queryTimeout`

```up
func Database.queryTimeout() -> int
```

Return the active default per-query timeout in milliseconds.

Returns: Default query timeout in milliseconds (0 when disabled).

### `Database.onSlowQuery`

```up
func Database.onSlowQuery(thresholdMs: int, cb: (SlowQueryEvent) -> nil) -> nil
```

Register a slow-query callback fired whenever a query takes at least `thresholdMs` milliseconds.

Parameters:
- `thresholdMs`: Latency threshold in milliseconds (0 fires on every query).
- `cb`: Callback receiving SlowQueryEvent with redacted parameters.

### `Database.clearSlowQueryHooks`

```up
func Database.clearSlowQueryHooks() -> nil
```

Remove all registered slow-query callbacks.

### `Database.setMaskParams`

```up
func Database.setMaskParams(maskAll: bool) -> nil
```

Enable or disable full parameter redaction in structured query logs and slow-query hooks.

Parameters:
- `maskAll`: True to mask every non-NULL bound parameter as `[REDACTED]`.

### `Database.setMaskSensitiveParams`

```up
func Database.setMaskSensitiveParams(enabled: bool) -> nil
```

Enable or disable automatic sensitive-column parameter masking (password, token, secret, api_key, etc.).

Parameters:
- `enabled`: True to redact sensitive column values automatically.

### `Database.addSensitiveField`

```up
func Database.addSensitiveField(colName: str) -> nil
```

Register an additional sensitive column name or substring whose bound parameters are redacted from logs.

Parameters:
- `colName`: Column name or substring to redact.

### `Database.resolveTimeoutMs`

```up
func Database.resolveTimeoutMs(overrideMs: int) -> int
```

Resolve the effective timeout in milliseconds for a single query (per-query override takes precedence over Database default).

Parameters:
- `overrideMs`: Per-query timeout override (0 inherits Database default).

Returns: Effective timeout in milliseconds (0 disables timeout check).

### `Database.enforceQueryTimeout`

```up
func Database.enforceQueryTimeout(sql: str, elapsedUs: int, timeoutMs: int) -> nil
```

Enforce the configured query timeout against measured execution latency.

Parameters:
- `sql`: SQL statement that executed.
- `elapsedUs`: Measured elapsed latency in microseconds.
- `timeoutMs`: Effective timeout threshold in milliseconds.

### `Database.wrapQueryError`

```up
func Database.wrapQueryError(e: Error, sql: str, params: List<SqlValue>) -> Error
```

Enrich a raw driver Error with the executed SQL snippet, masked parameter count, and actionable fix hint.

Parameters:
- `e`: Original thrown Error.
- `sql`: SQL statement associated with the failure.
- `params`: Bound parameters.

Returns: Enriched diagnostic Error.

### `Database.queueFault`

```up
func Database.queueFault(kind: int, message: str, sqlState: str = "", times: int = 1) -> nil
```

Queue one or more synthetic faults to fire on the next Database operations (used by testing fault injection).

Parameters:
- `kind`: OrmErrorKind to throw.
- `message`: Synthetic error message.
- `sqlState`: Optional ANSI SQLSTATE code.
- `times`: Number of consecutive operations that should fail.

### `Database.clearFaults`

```up
func Database.clearFaults() -> nil
```

Clear any pending synthetic faults queued on this Database.

### `Database.checkCancelled`

```up
func Database.checkCancelled() -> nil
```

Check whether the attached cancellation token or a queued synthetic fault has fired.

### `Database.ping`

```up
func Database.ping() -> bool
```

Ping the primary database connection.

Returns: True when healthy.

### `Database.close`

```up
func Database.close() -> nil
```

Close primary and replica connections deterministically (compatible with `with db as d { ... }`).

### `Database.registerTable`

```up
func Database.registerTable(meta: TableMeta, validate: bool = true) -> nil
```

Register and validate a declarative TableMeta schema.

Parameters:
- `meta`: TableMeta (from `schemaFromTypeInfo(...)` or explicit builder).
- `validate`: Throw SchemaValidationError if invalid (default true).

### `Database.invalidateStmtCache`

```up
func Database.invalidateStmtCache() -> nil
```

Invalidate all cached SQL templates and native driver prepared statements (called automatically after DDL).

### `Database.createTable`

```up
func Database.createTable(meta: TableMeta, ifNotExists: bool = true) -> nil
```

Create a single table (and its declared indexes) in the database.

Parameters:
- `meta`: TableMeta to materialize.
- `ifNotExists`: Emit IF NOT EXISTS (default true).

### `Database.syncSchema`

```up
func Database.syncSchema() -> nil
```

Materialize all registered tables in the database (`CREATE TABLE IF NOT EXISTS`) in foreign-key dependency order.

### `Database.dropTable`

```up
func Database.dropTable(table: str, ifExists: bool = true) -> nil
```

Drop a table by name.

Parameters:
- `table`: Table name.
- `ifExists`: Emit IF EXISTS (default true).

### `Database.applySoftDeleteFilter`

```up
func Database.applySoftDeleteFilter(spec: QuerySpec) -> QuerySpec
```

Apply default `@softDelete` / `@deletedAt` global scope filter (`IS NULL` or `IS NOT NULL` for `onlyTrashed`) to a QuerySpec copy.

### `Database.decryptResultSet`

```up
func Database.decryptResultSet(table: str, rs: ResultSet) -> ResultSet
```

Decrypt any `@encrypted` columns across all rows in a ResultSet.

### `Database.executeQuerySpec`

```up
func Database.executeQuerySpec(spec: QuerySpec) -> ResultSet
```

Execute a QuerySpec IR, routing reads to replicas (unless in transaction or locked), caching prepared SQL, enforcing timeouts, and logging latency.

Parameters:
- `spec`: QuerySpec IR to execute.

Returns: ResultSet.

### `Database.extractExplainLines`

```up
func Database.extractExplainLines(rs: ResultSet) -> List<str>
```

Format execution plan rows returned by a SQL driver into clean human-readable plan lines.

### `Database.explainSpec`

```up
func Database.explainSpec(spec: QuerySpec, analyze: bool = false) -> ExplainPlan
```

Inspect the execution plan (`EXPLAIN` or `EXPLAIN ANALYZE`) for a QuerySpec on the active driver.

Parameters:
- `spec`: QuerySpec IR to explain.
- `analyze`: When true, runs `EXPLAIN ANALYZE` (and captures real execution timing/row count).

Returns: Structured ExplainPlan object.

### `Database.explainRaw`

```up
func Database.explainRaw(sql: str, params: List<SqlValue> = List<SqlValue>(), analyze: bool = false) -> ExplainPlan
```

Inspect the execution plan (`EXPLAIN` or `EXPLAIN ANALYZE`) for a parameterized raw SQL query.

Parameters:
- `sql`: Raw SQL SELECT statement with dialect placeholders.
- `params`: Ordered bound SqlValue list (validated against placeholders).
- `analyze`: When true, runs `EXPLAIN ANALYZE` with execution timing.

Returns: Structured ExplainPlan object.

### `Database.resolvePkSql`

```up
func Database.resolvePkSql(drv: DbDriver, table: str) -> str
```

Resolve or compile the cached primary-key SELECT SQL template for a table on the given driver.

### `Database.findByPk`

```up
func Database.findByPk(table: str, pkVal: SqlValue) -> Row?
```

Look up a single row by primary key using a cached parameterized SQL template and prepared statement.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: Matching Row or nil if not found.

### `Database.findById`

```up
func Database.findById(table: str, id: int) -> Row?
```

Look up a single row by integer primary key ID using a zero-ResultSet native fast path.

Parameters:
- `table`: Target table name.
- `id`: Integer primary key value.

Returns: Matching Row or nil if not found.

### `Database.findByIdEach`

```up
func Database.findByIdEach(table: str, id: int, onRow: (RowReader) -> nil) -> bool
```

Look up a single row by integer primary key ID and stream it directly to `onRow` without ResultSet or SqlValue boxing.

Parameters:
- `table`: Target table name.
- `id`: Integer primary key value.
- `onRow`: Callback receiving a zero-copy RowReader positioned on the matched row.

Returns: True when a row was found.

### `Database.queryEachSpec`

```up
func Database.queryEachSpec(spec: QuerySpec, onRow: (RowReader) -> nil) -> nil
```

Stream all rows matching a QuerySpec directly through a zero-copy RowReader callback.

Parameters:
- `spec`: QuerySpec IR to execute.
- `onRow`: Callback invoked once per result row.

### `Database.preloadIntIn`

```up
func Database.preloadIntIn(table: str, fkCol: str, keys: List<int>, onRow: (RowReader) -> nil, chunkSize: int = 500) -> nil
```

Preload child rows matching an integer foreign-key set via chunked batched `IN (...)` queries and zero-copy RowReader streaming (0 N+1).

Parameters:
- `table`: Child table name.
- `fkCol`: Foreign key column name on the child table.
- `keys`: Ordered list of parent integer keys.
- `onRow`: Callback invoked once per child row.
- `chunkSize`: Maximum keys per `IN (...)` batch (default 500).

### `Database.patchColumnByPk`

```up
func Database.patchColumnByPk(table: str, pkVal: SqlValue, colName: str, val: SqlValue) -> ExecResult
```

Execute a single-column primary-key patch used internally by soft-delete and restore.

### `Database.delete`

```up
func Database.delete(table: str, pkVal: SqlValue) -> ExecResult
```

Delete a row by primary key — automatically performs a soft delete when `@softDelete` / `@deletedAt` is declared on the table.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: ExecResult.

### `Database.hardDelete`

```up
func Database.hardDelete(table: str, pkVal: SqlValue) -> ExecResult
```

Permanently delete a row by primary key even on tables with `@softDelete` / `@deletedAt`.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: ExecResult.

### `Database.forceDelete`

```up
func Database.forceDelete(table: str, pkVal: SqlValue) -> ExecResult
```

Alias for `hardDelete(table, pkVal)` permanently removing a row regardless of `@softDelete` / `@deletedAt`.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: ExecResult.

### `Database.restore`

```up
func Database.restore(table: str, pkVal: SqlValue) -> ExecResult
```

Restore a soft-deleted row by setting its `@softDelete` / `@deletedAt` column back to NULL.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: ExecResult.

### `Database.deleteWhere`

```up
func Database.deleteWhere(table: str, pred: Expr, returningCols: List<str> = List<str>()) -> ExecResult
```

Permanently delete all rows matching a WHERE predicate expression.

Parameters:
- `table`: Target table name.
- `pred`: WHERE predicate Expr.
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult.

### `Database.rawQuery`

```up
func Database.rawQuery(sql: str, params: List<SqlValue>, timeoutMs: int = 0) -> ResultSet
```

Execute a parameterized raw SQL SELECT escape hatch (validates parameter binding count and enforces timeout).

Parameters:
- `sql`: Raw SQL query with dialect placeholders.
- `params`: Ordered bound SqlValue list.
- `timeoutMs`: Optional per-query timeout override in milliseconds (0 inherits Database default).

Returns: ResultSet.

### `Database.rawExec`

```up
func Database.rawExec(sql: str, params: List<SqlValue>, timeoutMs: int = 0) -> ExecResult
```

Execute a parameterized raw SQL DML/DDL escape hatch (validates parameter binding count and enforces timeout).

Parameters:
- `sql`: Raw SQL statement with dialect placeholders.
- `params`: Ordered bound SqlValue list.
- `timeoutMs`: Optional per-query timeout override in milliseconds (0 inherits Database default).

Returns: ExecResult.

<a id="db-open"></a>
## Multi-Database Constructors

Ergonomic constructors for Memory, SQLite, PostgreSQL, MySQL, MariaDB, MSSQL, Oracle, DuckDB, CockroachDB, LibSQL, and custom DbDriver instances.

### `dbMemory`

```up
func dbMemory(config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a pure-`up` zero-dependency In-Memory Database.

Parameters:
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Ready-to-use Database backed by MemoryDriver.

### `dbSqlite`

```up
func dbSqlite(path: str = ":memory:", config: PoolConfig = PoolConfig(), encryptionKey: str = "", enableForeignKeys: bool = true) -> Database
```

Open a native SQLite 3 Database (`:memory:` or file path).

Parameters:
- `path`: SQLite file path or ":memory:".
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.
- `enableForeignKeys`: Enforce PRAGMA foreign_keys = ON on open (default true).

Returns: Ready-to-use Database backed by SqliteDriver.

### `dbPostgres`

```up
func dbPostgres(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a native PostgreSQL Wire Protocol v3 Database.

Parameters:
- `dsnUri`: PostgreSQL URI (`postgres://user:pass@host:5432/db`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by PostgresDriver.

### `dbMysql`

```up
func dbMysql(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a native MySQL 8 Wire Protocol Database.

Parameters:
- `dsnUri`: MySQL URI (`mysql://user:pass@host:3306/db`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by MysqlDriver.

### `dbMariaDb`

```up
func dbMariaDb(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a native MariaDB Wire Protocol Database.

Parameters:
- `dsnUri`: MariaDB URI (`mysql://user:pass@host:3306/db`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by MysqlDriver in MariaDB mode.

### `dbMssql`

```up
func dbMssql(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a Microsoft SQL Server Database via ODBC.

Parameters:
- `dsnUri`: MSSQL URI (`mssql://user:pass@host:1433/db`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by MssqlDriver.

### `dbOracle`

```up
func dbOracle(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open an Oracle Database via ODPI-C / OCI.

Parameters:
- `dsnUri`: Oracle URI (`oracle://user:pass@host:1521/ORCLPDB1`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by OracleDriver.

### `dbDuckDb`

```up
func dbDuckDb(path: str = ":memory:", config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a DuckDB OLAP Database.

Parameters:
- `path`: DuckDB file path or ":memory:".
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by DuckDbDriver.

### `dbCockroach`

```up
func dbCockroach(dsnUri: str, config: PoolConfig = PoolConfig(), encryptionKey: str = "") -> Database
```

Open a CockroachDB Database over PostgreSQL wire v3 with automatic serializable retry.

Parameters:
- `dsnUri`: CockroachDB URI (`postgresql://root@host:26257/defaultdb`).
- `config`: Optional PoolConfig.
- `encryptionKey`: Optional key for `@encrypted` columns.

Returns: Connected Database backed by CockroachDriver.

### `dbLibSql`

```up
func dbLibSql(localPath: str = ":memory:", remoteUrl: str = "", authToken: str = "", config: PoolConfig = PoolConfig()) -> Database
```

Open a LibSQL / Turso Database.

Parameters:
- `localPath`: Local SQLite/LibSQL path or ":memory:".
- `remoteUrl`: Optional Turso sync URL.
- `authToken`: Optional Turso bearer token.
- `config`: Optional PoolConfig.

Returns: Connected Database backed by LibSqlDriver.

### `dbFromDriver`

```up
func dbFromDriver(drv: DbDriver, config: PoolConfig = PoolConfig()) -> Database
```

Wrap any custom DbDriver implementation in a Database handle.

Parameters:
- `drv`: Custom DbDriver instance.
- `config`: Optional PoolConfig.

Returns: Database bound to `drv`.

<a id="db-tx"></a>
## RAII Transactions, Savepoints & Backoff Retry

RAII Transaction and SavepointScope guards with isolation levels and exponential-backoff deadlock / SQLSTATE 40001 / optimistic-lock retry.

### `SavepointScope`

```up
class SavepointScope
```

RAII savepoint guard compatible with `with tx.savepointScope("sp1") as sp { ... }`. Automatically rolls back to the savepoint on scope exit unless `release()` is called.

Fields:
- `driver: DbDriver`
- `name: str`
- `finished: bool`

### `SavepointScope.init`

```up
func SavepointScope.init(driver: DbDriver, name: str) -> SavepointScope
```

Create and immediately start a named savepoint.

Parameters:
- `driver`: Active transaction DbDriver.
- `name`: Savepoint identifier.

### `SavepointScope.release`

```up
func SavepointScope.release() -> nil
```

Release this savepoint and keep its mutations.

### `SavepointScope.rollback`

```up
func SavepointScope.rollback() -> nil
```

Explicitly roll back to this savepoint.

### `SavepointScope.close`

```up
func SavepointScope.close() -> nil
```

RAII cleanup invoked automatically by `with`: rolls back if neither released nor rolled back.

### `Transaction`

```up
class Transaction
```

RAII Transaction handle compatible with `with db.tx() as tx { ...; tx.commit() }`. Rolls back automatically on early return or thrown exception if `commit()` has not been invoked.

Fields:
- `db: Database`
- `isolation: int`
- `committed: bool`
- `rolledBack: bool`

### `Transaction.init`

```up
func Transaction.init(db: Database, isolation: int = IsolationLevel.ReadCommitted) -> Transaction
```

Begin a database transaction on the owning Database's primary connection.

Parameters:
- `db`: Owning Database.
- `isolation`: IsolationLevel variant.

### `Transaction.commit`

```up
func Transaction.commit() -> nil
```

Commit this transaction permanently.

### `Transaction.rollback`

```up
func Transaction.rollback() -> nil
```

Roll back all changes performed in this transaction.

### `Transaction.close`

```up
func Transaction.close() -> nil
```

RAII cleanup invoked automatically at the end of a `with` block: rolls back if uncommitted.

### `Transaction.savepoint`

```up
func Transaction.savepoint(name: str) -> nil
```

Create a named nested savepoint inside this transaction.

Parameters:
- `name`: Savepoint identifier.

### `Transaction.releaseSavepoint`

```up
func Transaction.releaseSavepoint(name: str) -> nil
```

Release a named nested savepoint.

Parameters:
- `name`: Savepoint identifier.

### `Transaction.rollbackTo`

```up
func Transaction.rollbackTo(name: str) -> nil
```

Roll back to a named nested savepoint without aborting the outer transaction.

Parameters:
- `name`: Savepoint identifier.

### `Transaction.savepointScope`

```up
func Transaction.savepointScope(name: str) -> SavepointScope
```

Open a RAII savepoint guard compatible with `with tx.savepointScope("sp1") as sp { ...; sp.release() }`.

Parameters:
- `name`: Savepoint identifier.

Returns: SavepointScope RAII guard.

### `Transaction.delete`

```up
func Transaction.delete(table: str, pkVal: SqlValue) -> ExecResult
```

Delete a row by primary key inside this transaction.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key value.

Returns: ExecResult.

### `Transaction.rawQuery`

```up
func Transaction.rawQuery(sql: str, params: List<SqlValue>) -> ResultSet
```

Execute parameterized raw SQL query inside this transaction.

Parameters:
- `sql`: Raw SQL query with placeholders.
- `params`: Ordered bound SqlValue list.

Returns: ResultSet.

### `Transaction.rawExec`

```up
func Transaction.rawExec(sql: str, params: List<SqlValue>) -> ExecResult
```

Execute parameterized raw SQL DML inside this transaction.

Parameters:
- `sql`: Raw SQL DML/DDL statement with placeholders.
- `params`: Ordered bound SqlValue list.

Returns: ExecResult.

### `isRetryableTxError`

```up
func isRetryableTxError(msg: str) -> bool
```

Return true when a thrown error message represents a transient retryable concurrency conflict (deadlock, SQLSTATE 40001, SQLITE_BUSY, or optimistic lock conflict).

Parameters:
- `msg`: Lowercased or raw error message.

Returns: True when automatic retry is safe and recommended.

### `Database.withRetry`

```up
func Database.withRetry(maxRetries: int, fn: () -> nil) -> int
```

Execute a closure with automatic retry on transient deadlock, serialization failure (SQLSTATE 40001), or optimistic lock conflict.

Parameters:
- `maxRetries`: Maximum number of retries after the initial attempt (default 3).
- `fn`: Work closure to execute (typically wrapping a `with db.tx() as tx { ... }` block).

Returns: Total attempt count performed (1 means succeeded on first try).

### `Database.withRetryBackoff`

```up
func Database.withRetryBackoff(maxRetries: int, baseDelayMs: int, fn: () -> nil) -> int
```

Execute a closure with automatic exponential-backoff retry on transient deadlock, serialization failure (40001), or optimistic lock conflict.

Parameters:
- `maxRetries`: Maximum number of retries after the initial attempt.
- `baseDelayMs`: Base backoff delay in milliseconds (doubled each attempt, capped at 500ms; 0 skips sleeping).
- `fn`: Work closure to execute.

Returns: Total attempt count performed.

### `Database.tx`

```up
func Database.tx(isolation: int = IsolationLevel.ReadCommitted) -> Transaction
```

Start a RAII Transaction compatible with `with db.tx() as tx { ...; tx.commit() }`. Automatically rolls back if the scope exits without calling `tx.commit()`.

Parameters:
- `isolation`: IsolationLevel (default ReadCommitted).

Returns: Active RAII Transaction handle.

### `Database.transaction`

```up
func Database.transaction(fn: (Transaction) -> nil, isolation: int = IsolationLevel.ReadCommitted) -> nil
```

Execute a closure inside a transaction: auto-commits on normal return, auto-rolls back on throw.

Parameters:
- `fn`: Transaction body closure receiving the Transaction handle.
- `isolation`: IsolationLevel (default ReadCommitted).

<a id="db-mutations"></a>
## CRUD, Batch Insert/Update, Upsert & Optimistic Locking

Hook-aware insert, batch insert, zero-boxing StmtBinder DML, portable upsert, optimistic-lock versioned updates, and atomic batchUpdate.

### `Database.insert`

```up
func Database.insert(table: str, values: Map<str, SqlValue>, returningCols: List<str> = List<str>()) -> ExecResult
```

Insert a single row with lifecycle hooks, automatic `@createdAt`/`@updatedAt`/`@version`, and field encryption.

Parameters:
- `table`: Target table name.
- `values`: Column/field value map.
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult with affectedRows, lastInsertId, and optional returning ResultSet.

### `Database.insertBatch`

```up
func Database.insertBatch(table: str, cols: List<str>, rows: List<List<SqlValue>>, batchSize: int = 150) -> int
```

High-throughput batch insert from a fixed column list and typed row value matrix using cached multi-row SQL templates.

Parameters:
- `table`: Target table name.
- `cols`: Ordered physical SQL column names.
- `rows`: Matrix of SqlValue lists matching `cols`.
- `batchSize`: Maximum rows per multi-row INSERT statement (default 150).

Returns: Total inserted row count.

### `Database.insertBatchDirect`

```up
func Database.insertBatchDirect(table: str, cols: List<str>, totalRows: int, chunkSize: int, bindRow: (int, int, StmtBinder) -> nil) -> int
```

Zero-boxing multi-row batch INSERT streaming typed caller records directly into `StmtBinder` (minimal RSS, cached SQL templates).

Parameters:
- `table`: Target table name.
- `cols`: Ordered physical SQL column names.
- `totalRows`: Total number of rows to insert.
- `chunkSize`: Maximum rows per multi-row INSERT statement (default 150).
- `bindRow`: Callback `(rowIndex, baseParamIndex, binder)` binding `len(cols)` parameters starting at 1-based `baseParamIndex`.

Returns: Total inserted row count.

### `Database.upsertDirect`

```up
func Database.upsertDirect(table: str, cols: List<str>, conflictCols: List<str>, updateCols: List<str>, bindFn: (StmtBinder) -> nil) -> ExecResult
```

Zero-boxing positional UPSERT binding values directly into `StmtBinder` with cached SQL template.

Parameters:
- `table`: Target table name.
- `cols`: Ordered physical SQL column names.
- `conflictCols`: Unique/PK columns identifying conflict.
- `updateCols`: Columns updated on conflict.
- `bindFn`: Callback binding `len(cols)` values into `StmtBinder` (1-based).

Returns: ExecResult.

### `Database.updateVersionedDirect`

```up
func Database.updateVersionedDirect(table: str, pkCol: str, verCol: str, cols: List<str>, bindFn: (StmtBinder) -> nil) -> ExecResult
```

Zero-boxing positional PK UPDATE with `@version` optimistic locking binding directly into `StmtBinder`.

Parameters:
- `table`: Target table name.
- `pkCol`: Primary key column name (for example "id").
- `verCol`: Version column name (for example "version").
- `cols`: Columns to update (excluding `verCol`, which is appended automatically).
- `bindFn`: Callback binding `len(cols)` update values, followed by `newVersion`, `pkVal`, and `expectedVersion`.

Returns: ExecResult (throws OptimisticLockError if 0 rows affected).

### `Database.insertMany`

```up
func Database.insertMany(table: str, rows: List<Map<str, SqlValue>>, batchSize: int = 200) -> int
```

Insert many rows using automatic batch chunking for optimal throughput and parameter-limit safety.

Parameters:
- `table`: Target table name.
- `rows`: List of field/column value maps.
- `batchSize`: Maximum rows per INSERT statement (default 200).

Returns: Total inserted row count.

### `Database.upsert`

```up
func Database.upsert(table: str, values: Map<str, SqlValue>, conflictCols: List<str>, updateCols: List<str>, returningCols: List<str> = List<str>()) -> ExecResult
```

Execute a portable UPSERT (`ON CONFLICT`, `ON DUPLICATE KEY UPDATE`, or `MERGE INTO`).

Parameters:
- `table`: Target table name.
- `values`: Column values.
- `conflictCols`: Unique/PK columns identifying conflict.
- `updateCols`: Columns updated on conflict (empty for DO NOTHING).
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult.

### `Database.update`

```up
func Database.update(table: str, pkVal: SqlValue, values: Map<str, SqlValue>, expectedVersion: int = -1, returningCols: List<str> = List<str>()) -> ExecResult
```

Update a row by primary key, automatically enforcing `@version` optimistic locking when `expectedVersion >= 0`.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.
- `values`: Partial column update map.
- `expectedVersion`: Expected `@version` value for optimistic locking (-1 to skip version check).
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult (throws OptimisticLockError when expectedVersion mismatches).

### `Database.batchUpdate`

```up
func Database.batchUpdate(table: str, pkVals: List<SqlValue>, patches: List<Map<str, SqlValue>>) -> int
```

Atomically batch-update multiple rows by primary key inside a single transaction (reusing an active tx if present).

Parameters:
- `table`: Target table name.
- `pkVals`: Ordered list of primary key SqlValues to update.
- `patches`: Ordered list of partial column update maps matching `pkVals`.

Returns: Total affected row count across the batch.

### `Database.upsertCols`

```up
func Database.upsertCols(table: str, cols: List<str>, vals: List<SqlValue>, conflictCols: List<str>, updateCols: List<str>) -> ExecResult
```

High-throughput positional UPSERT skipping intermediate Map construction and caching the compiled SQL template.

Parameters:
- `table`: Target table name.
- `cols`: Ordered physical SQL column names.
- `vals`: Ordered SqlValue list matching `cols`.
- `conflictCols`: Unique/PK columns identifying conflict.
- `updateCols`: Columns updated on conflict.

Returns: ExecResult.

### `Database.updateColsVersioned`

```up
func Database.updateColsVersioned(table: str, pkVal: SqlValue, expectedVersion: int, cols: List<str>, vals: List<SqlValue>) -> ExecResult
```

High-throughput positional PK UPDATE with automatic `@version` optimistic locking and cached SQL templates.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.
- `expectedVersion`: Expected `@version` counter value (auto-incremented by 1 on success).
- `cols`: Ordered column names to update (excluding the version column).
- `vals`: Ordered SqlValue list matching `cols`.

Returns: ExecResult (throws OptimisticLockError on version mismatch).

### `Database.updateWhere`

```up
func Database.updateWhere(table: str, pred: Expr, values: Map<str, SqlValue>, returningCols: List<str> = List<str>()) -> ExecResult
```

Update all rows matching a WHERE predicate expression.

Parameters:
- `table`: Target table name.
- `pred`: WHERE predicate Expr.
- `values`: Partial column update map.
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult.

### `Database.execInsertBuilder`

```up
func Database.execInsertBuilder(b: InsertBuilder) -> ExecResult
```

Execute a fluent InsertBuilder against this Database.

Parameters:
- `b`: InsertBuilder specification.

Returns: ExecResult.

### `Database.execUpsertBuilder`

```up
func Database.execUpsertBuilder(b: UpsertBuilder) -> ExecResult
```

Execute a fluent UpsertBuilder against this Database.

Parameters:
- `b`: UpsertBuilder specification.

Returns: ExecResult.

### `Database.execUpdateBuilder`

```up
func Database.execUpdateBuilder(b: UpdateBuilder) -> ExecResult
```

Execute a fluent UpdateBuilder against this Database.

Parameters:
- `b`: UpdateBuilder specification.

Returns: ExecResult.

### `Database.execDeleteBuilder`

```up
func Database.execDeleteBuilder(b: DeleteBuilder) -> ExecResult
```

Execute a fluent DeleteBuilder against this Database.

Parameters:
- `b`: DeleteBuilder specification.

Returns: ExecResult.

### `Transaction.insert`

```up
func Transaction.insert(table: str, values: Map<str, SqlValue>, returningCols: List<str> = List<str>()) -> ExecResult
```

Insert a row inside this transaction.

Parameters:
- `table`: Target table name.
- `values`: Column values map.
- `returningCols`: Optional RETURNING columns.

Returns: ExecResult.

### `Transaction.upsert`

```up
func Transaction.upsert(table: str, values: Map<str, SqlValue>, conflictCols: List<str>, updateCols: List<str>) -> ExecResult
```

Execute a portable UPSERT inside this transaction.

Parameters:
- `table`: Target table name.
- `values`: Column values map.
- `conflictCols`: Unique/PK conflict columns.
- `updateCols`: Columns updated on conflict.

Returns: ExecResult.

### `Transaction.update`

```up
func Transaction.update(table: str, pkVal: SqlValue, values: Map<str, SqlValue>, expectedVersion: int = -1) -> ExecResult
```

Update a row by primary key inside this transaction.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key value.
- `values`: Column update map.
- `expectedVersion`: Optional expected `@version` counter (-1 to skip).

Returns: ExecResult.

<a id="db-preload"></a>
## Relation Preloader (Batch IN & JOIN) & Nested Writes

N+1-free hasOne/hasMany/belongsTo/manyToMany preloader (Batch IN and single-query LEFT JOIN strategies), multi-level dot paths, and atomic createWithRelations/upsertWithRelations.

### `Database.preloadHasManyOrOne`

```up
func Database.preloadHasManyOrOne(rel: RelationMeta, parents: List<HydratedRow>) -> nil
```

Preload a `hasMany` or `hasOne` relation across parent HydratedRows using chunked `WHERE fk IN (...)` queries (0 N+1).

Parameters:
- `rel`: RelationMeta with kind HasMany or HasOne.
- `parents`: Parent HydratedRows to hydrate in-place.

### `Database.preloadBelongsTo`

```up
func Database.preloadBelongsTo(rel: RelationMeta, parents: List<HydratedRow>) -> nil
```

Preload a `belongsTo` relation across parent HydratedRows using chunked `WHERE pk IN (...)` queries (0 N+1).

Parameters:
- `rel`: RelationMeta with kind BelongsTo.
- `parents`: Child HydratedRows whose owner rows will be hydrated.

### `Database.preloadManyToMany`

```up
func Database.preloadManyToMany(rel: RelationMeta, parents: List<HydratedRow>) -> nil
```

Preload a `manyToMany` relation across parent HydratedRows via batched join-table + target-table `IN` queries (0 N+1).

Parameters:
- `rel`: RelationMeta with kind ManyToMany and configured throughTable.
- `parents`: Parent HydratedRows to hydrate in-place.

### `qualifyParentExpr`

```up
func qualifyParentExpr(expr: Expr, parentTable: str, parentAlias: str) -> Expr
```

Rewrite unqualified or parent-table-qualified column references inside an Expr to `parentAlias` for JOIN preloading.

Parameters:
- `expr`: Source Expr subtree.
- `parentTable`: Physical parent table name.
- `parentAlias`: Active SQL alias for the parent table (`__p` or user alias).

Returns: Cloned Expr with parent column references qualified by `parentAlias`.

### `Database.preloadViaJoin`

```up
func Database.preloadViaJoin(spec: QuerySpec, rel: RelationMeta) -> List<HydratedRow>
```

Eagerly load a single direct relation (`HasOne`, `HasMany`, or `BelongsTo`) via a single SQL `LEFT JOIN` query (`IncludeStrategy.Join`).

Parameters:
- `spec`: Base QuerySpec targeting the parent table.
- `rel`: Declared RelationMeta to join.

Returns: List of HydratedRow objects hydrated in 1 SQL roundtrip.

### `Database.preloadRelationBatch`

```up
func Database.preloadRelationBatch(rel: RelationMeta, parents: List<HydratedRow>) -> nil
```

Preload a single RelationMeta across all parent HydratedRows using chunked batched `IN (...)` queries (0 N+1).

Parameters:
- `rel`: RelationMeta describing the association.
- `parents`: Parent HydratedRows.

### `Database.preloadRelationPath`

```up
func Database.preloadRelationPath(ownerTable: str, parents: List<HydratedRow>, segs: List<str>, depth: int) -> nil
```

Recursively preload a dot-separated relation path across parent HydratedRows using batched `IN` queries at each level (0 N+1).

Parameters:
- `ownerTable`: Physical table name of `parents`.
- `parents`: Parent HydratedRows at the current nesting depth.
- `segs`: Dot-split relation path segments (for example `["orders", "payments"]`).
- `depth`: Current index into `segs`.

### `Database.executeQueryWithRelations`

```up
func Database.executeQueryWithRelations(spec: QuerySpec) -> List<HydratedRow>
```

Execute a QuerySpec and eagerly preload all declared `.include(...)` relations (BatchIn or Join strategy, plus multi-level dot paths) without N+1 queries.

Parameters:
- `spec`: QuerySpec IR with one or more IncludeSpec entries.

Returns: List of HydratedRow objects containing parent rows and attached child/nested rows.

### `Database.lazyLoadRelation`

```up
func Database.lazyLoadRelation(table: str, parentRow: Row, relName: str) -> List<Row>
```

Lazily load a relation for a single parent row — blocked automatically with StrictLazyLoadError when `strictLazyMode == true`.

Parameters:
- `table`: Parent table name.
- `parentRow`: Parent Row.
- `relName`: Relation name.

Returns: List of related rows.

### `Database.writeNestedChildren`

```up
func Database.writeNestedChildren(rel: RelationMeta, parentKey: SqlValue, children: List<Map<str, SqlValue>>) -> nil
```

Insert child rows linked to a newly inserted or upserted parent key according to `rel` (HasOne, HasMany, or ManyToMany).

### `Database.createWithRelations`

```up
func Database.createWithRelations(table: str, parentVals: Map<str, SqlValue>, relName: str, children: List<Map<str, SqlValue>>) -> ExecResult
```

Atomically insert a parent row and nested child rows for a declared relation (`hasOne`, `hasMany`, or `manyToMany`) inside a transaction.

Parameters:
- `table`: Parent table name.
- `parentVals`: Parent column values.
- `relName`: Declared relation name on `table`.
- `children`: Child row value maps (parent foreign key is automatically populated).

Returns: Parent ExecResult (rolls back parent + all children if any insert fails).

### `Database.upsertWithRelations`

```up
func Database.upsertWithRelations(table: str, parentVals: Map<str, SqlValue>, conflictCols: List<str>, updateCols: List<str>, relName: str, children: List<Map<str, SqlValue>>) -> ExecResult
```

Atomically upsert a parent row and synchronize nested child rows for a declared relation inside a transaction.

Parameters:
- `table`: Parent table name.
- `parentVals`: Parent column values.
- `conflictCols`: Unique/PK columns identifying parent conflict.
- `updateCols`: Parent columns updated on conflict.
- `relName`: Declared relation name on `table`.
- `children`: Child row value maps to upsert/attach to the parent.

Returns: Parent ExecResult.

<a id="db-query-handle"></a>
## Fluent DbQuery, QueryableTable, CursorPage, CursorStream & PreparedQuery

Fluent DbQuery and bound QueryableTable (db.table(...).join(...).select(...).execOne()) executors, keyset CursorPage pagination, CursorStream, eachChunk, and PreparedQuery.

### `CursorPage`

```up
class CursorPage
```

Keyset (cursor) pagination page carrying rows, next/prev cursor boundaries, and exact `hasMore`/`hasPrev` flags.

Fields:
- `rows: ResultSet`
- `nextCursor: SqlValue?`
- `prevCursor: SqlValue?`
- `hasMore: bool`
- `hasPrev: bool`

### `CursorPage.init`

```up
func CursorPage.init(rows: ResultSet, nextCursor: SqlValue?, prevCursor: SqlValue?, hasMore: bool, hasPrev: bool) -> CursorPage
```

Construct a CursorPage result.

Parameters:
- `rows`: ResultSet for the requested page.
- `nextCursor`: Cursor value to pass to the next page request (nil if empty).
- `prevCursor`: Cursor value to pass to the previous page request (nil if empty).
- `hasMore`: True when additional rows exist after this page.
- `hasPrev`: True when earlier rows exist before this page.

### `CursorPage.count`

```up
func CursorPage.count() -> int
```

Return the number of rows in this page.

Returns: Row count.

### `CursorPage.isEmpty`

```up
func CursorPage.isEmpty() -> bool
```

Return true when this page contains zero rows.

Returns: True if empty.

### `CursorStream`

```up
class CursorStream
```

Bounded-memory keyset streaming cursor fetching rows in fixed-size batches using `WHERE keyCol > lastCursor LIMIT batchSize`.

Fields:
- `db: Database`
- `baseSpec: QuerySpec`
- `keyCol: str`
- `batchSize: int`
- `desc: bool`
- `cursorVal: SqlValue?`
- `done: bool`
- `totalFetched: int`

### `CursorStream.init`

```up
func CursorStream.init(db: Database, baseSpec: QuerySpec, keyCol: str, batchSize: int = 100, desc: bool = false) -> CursorStream
```

Create a CursorStream over `baseSpec` keyed by a unique monotonic column `keyCol`.

Parameters:
- `db`: Target Database.
- `baseSpec`: Base QuerySpec (filters/projections preserved per batch).
- `keyCol`: Ordered unique cursor column name (for example "id").
- `batchSize`: Maximum rows fetched per batch (minimum 1).
- `desc`: True for descending traversal.

### `CursorStream.isDone`

```up
func CursorStream.isDone() -> bool
```

Return true once all matching rows have been consumed.

Returns: True when exhausted.

### `CursorStream.totalRead`

```up
func CursorStream.totalRead() -> int
```

Return total rows yielded across all `nextBatch()` calls so far.

Returns: Cumulative row count.

### `CursorStream.nextBatch`

```up
func CursorStream.nextBatch() -> ResultSet
```

Fetch the next bounded-memory batch of rows using keyset pagination (O(log N) per batch, constant memory).

Returns: Next ResultSet batch (empty once `isDone() == true`).

### `DbQuery`

```up
class DbQuery
```

Fluent executable query combining QueryBuilder left-to-right chaining with direct Database execution.

Fields:
- `db: Database`
- `qb: QueryBuilder`

### `DbQuery.init`

```up
func DbQuery.init(db: Database, table: str, alias: str = "") -> DbQuery
```

Create a DbQuery bound to a Database and primary table.

Parameters:
- `db`: Target Database.
- `table`: Table name.
- `alias`: Optional table alias.

### `DbQuery.alias`

```up
func DbQuery.alias(a: str) -> DbQuery
```

Assign a primary table alias.

### `DbQuery.fromSubquery`

```up
func DbQuery.fromSubquery(sub: QueryBuilder, aliasName: str) -> DbQuery
```

Replace the FROM source with a derived-table subquery `FROM (sub) AS aliasName`.

### `DbQuery.select`

```up
func DbQuery.select(cols: List<str>) -> DbQuery
```

Project column names.

### `DbQuery.selectExpr`

```up
func DbQuery.selectExpr(expr: Expr) -> DbQuery
```

Project an expression.

### `DbQuery.selectExprs`

```up
func DbQuery.selectExprs(exprs: List<Expr>) -> DbQuery
```

Project multiple expressions in one call.

### `DbQuery.selectSubquery`

```up
func DbQuery.selectSubquery(sub: QueryBuilder, aliasName: str) -> DbQuery
```

Project a scalar subquery.

### `DbQuery.distinct`

```up
func DbQuery.distinct() -> DbQuery
```

Apply DISTINCT.

### `DbQuery.distinctOn`

```up
func DbQuery.distinctOn(cols: List<Expr>) -> DbQuery
```

Apply DISTINCT ON.

### `DbQuery.withCte`

```up
func DbQuery.withCte(name: str, sub: QueryBuilder, cols: List<str> = List<str>()) -> DbQuery
```

Attach a WITH CTE.

### `DbQuery.withRecursive`

```up
func DbQuery.withRecursive(name: str, cols: List<str>, rawBody: str, params: List<SqlValue> = List<SqlValue>()) -> DbQuery
```

Attach a WITH RECURSIVE CTE.

### `DbQuery.join`

```up
func DbQuery.join(table: str, onExpr: Expr, aliasName: str = "") -> DbQuery
```

Append an INNER JOIN.

### `DbQuery.joinEq`

```up
func DbQuery.joinEq(table: str, aliasName: str, leftCol: str, rightCol: str) -> DbQuery
```

Append an equi-join `INNER JOIN table alias ON leftCol = rightCol`.

### `DbQuery.leftJoin`

```up
func DbQuery.leftJoin(table: str, onExpr: Expr, aliasName: str = "") -> DbQuery
```

Append a LEFT JOIN.

### `DbQuery.leftJoinEq`

```up
func DbQuery.leftJoinEq(table: str, aliasName: str, leftCol: str, rightCol: str) -> DbQuery
```

Append a left equi-join `LEFT JOIN table alias ON leftCol = rightCol`.

### `DbQuery.rightJoin`

```up
func DbQuery.rightJoin(table: str, onExpr: Expr, aliasName: str = "") -> DbQuery
```

Append a RIGHT JOIN.

### `DbQuery.fullJoin`

```up
func DbQuery.fullJoin(table: str, onExpr: Expr, aliasName: str = "") -> DbQuery
```

Append a FULL OUTER JOIN.

### `DbQuery.crossJoin`

```up
func DbQuery.crossJoin(table: str, aliasName: str = "") -> DbQuery
```

Append a CROSS JOIN.

### `DbQuery.lateralJoin`

```up
func DbQuery.lateralJoin(sub: QueryBuilder, aliasName: str) -> DbQuery
```

Append a LATERAL JOIN.

### `DbQuery.filter`

```up
func DbQuery.filter(pred: Expr) -> DbQuery
```

Append a WHERE predicate.

### `DbQuery.andWhere`

```up
func DbQuery.andWhere(pred: Expr) -> DbQuery
```

Append an AND WHERE predicate.

### `DbQuery.and`

```up
func DbQuery.and(pred: Expr) -> DbQuery
```

Concise alias for `andWhere(pred)`.

### `DbQuery.orWhere`

```up
func DbQuery.orWhere(pred: Expr) -> DbQuery
```

Combine an OR WHERE predicate.

### `DbQuery.or`

```up
func DbQuery.or(pred: Expr) -> DbQuery
```

Concise alias for `orWhere(pred)`.

### `DbQuery.whereInSubquery`

```up
func DbQuery.whereInSubquery(colName: str, sub: QueryBuilder) -> DbQuery
```

Filter by `col IN (subquery)`.

### `DbQuery.whereNotInSubquery`

```up
func DbQuery.whereNotInSubquery(colName: str, sub: QueryBuilder) -> DbQuery
```

Filter by `col NOT IN (subquery)`.

### `DbQuery.whereExists`

```up
func DbQuery.whereExists(sub: QueryBuilder) -> DbQuery
```

Filter by `EXISTS (subquery)`.

### `DbQuery.whereNotExists`

```up
func DbQuery.whereNotExists(sub: QueryBuilder) -> DbQuery
```

Filter by `NOT EXISTS (subquery)`.

### `DbQuery.groupBy`

```up
func DbQuery.groupBy(cols: List<str>) -> DbQuery
```

Add GROUP BY columns.

### `DbQuery.groupByExpr`

```up
func DbQuery.groupByExpr(expr: Expr) -> DbQuery
```

Add a GROUP BY expression.

### `DbQuery.having`

```up
func DbQuery.having(pred: Expr) -> DbQuery
```

Add a HAVING predicate.

### `DbQuery.orderBy`

```up
func DbQuery.orderBy(colName: str) -> DbQuery
```

Add ascending ORDER BY column.

### `DbQuery.orderByDesc`

```up
func DbQuery.orderByDesc(colName: str) -> DbQuery
```

Add descending ORDER BY column.

### `DbQuery.orderByExpr`

```up
func DbQuery.orderByExpr(expr: Expr, dir: int = SortDir.Asc) -> DbQuery
```

Add ORDER BY expression.

### `DbQuery.orderByExprDesc`

```up
func DbQuery.orderByExprDesc(expr: Expr) -> DbQuery
```

Add descending ORDER BY expression.

### `DbQuery.limit`

```up
func DbQuery.limit(n: int) -> DbQuery
```

Set LIMIT.

### `DbQuery.take`

```up
func DbQuery.take(n: int) -> DbQuery
```

Set LIMIT (alias).

### `DbQuery.offset`

```up
func DbQuery.offset(n: int) -> DbQuery
```

Set OFFSET.

### `DbQuery.skip`

```up
func DbQuery.skip(n: int) -> DbQuery
```

Set OFFSET (alias).

### `DbQuery.paginate`

```up
func DbQuery.paginate(page: int, pageSize: int) -> DbQuery
```

Apply offset pagination.

### `DbQuery.afterCursor`

```up
func DbQuery.afterCursor(keyCol: str, cursorVal: SqlValue?, pageSize: int, desc: bool = false) -> DbQuery
```

Apply forward keyset (cursor) pagination.

### `DbQuery.beforeCursor`

```up
func DbQuery.beforeCursor(keyCol: str, cursorVal: SqlValue?, pageSize: int, desc: bool = false) -> DbQuery
```

Apply backward keyset (cursor) pagination.

### `DbQuery.forUpdate`

```up
func DbQuery.forUpdate() -> DbQuery
```

Lock rows FOR UPDATE.

### `DbQuery.forShare`

```up
func DbQuery.forShare() -> DbQuery
```

Lock rows FOR SHARE.

### `DbQuery.skipLocked`

```up
func DbQuery.skipLocked() -> DbQuery
```

Add SKIP LOCKED.

### `DbQuery.noWait`

```up
func DbQuery.noWait() -> DbQuery
```

Add NOWAIT.

### `DbQuery.include`

```up
func DbQuery.include(relName: str, strategy: int = IncludeStrategy.BatchIn) -> DbQuery
```

Eagerly include a relation.

### `DbQuery.includeJoin`

```up
func DbQuery.includeJoin(relName: str) -> DbQuery
```

Eagerly include a relation using single-query LEFT JOIN strategy.

### `DbQuery.preload`

```up
func DbQuery.preload(relName: str) -> DbQuery
```

Preload a relation using batched `IN`.

### `DbQuery.withTrashed`

```up
func DbQuery.withTrashed() -> DbQuery
```

Include soft-deleted rows.

### `DbQuery.onlyTrashed`

```up
func DbQuery.onlyTrashed() -> DbQuery
```

Return only soft-deleted rows (`deleted_at IS NOT NULL`).

### `DbQuery.timeout`

```up
func DbQuery.timeout(ms: int) -> DbQuery
```

Set a per-query timeout in milliseconds (0 inherits Database default).

### `DbQuery.union`

```up
func DbQuery.union(other: QueryBuilder) -> DbQuery
```

Combine this query with another QueryBuilder via `UNION`.

### `DbQuery.unionAll`

```up
func DbQuery.unionAll(other: QueryBuilder) -> DbQuery
```

Combine this query with another QueryBuilder via `UNION ALL`.

### `DbQuery.intersect`

```up
func DbQuery.intersect(other: QueryBuilder) -> DbQuery
```

Combine this query with another QueryBuilder via `INTERSECT`.

### `DbQuery.except`

```up
func DbQuery.except(other: QueryBuilder) -> DbQuery
```

Combine this query with another QueryBuilder via `EXCEPT`.

### `DbQuery.toSql`

```up
func DbQuery.toSql() -> CompiledSql
```

Compile this query to SQL + bound parameters without executing.

Returns: CompiledSql for the active Database dialect.

### `DbQuery.prepare`

```up
func DbQuery.prepare() -> PreparedQuery
```

Pre-compile this DbQuery into a reusable PreparedQuery handle avoiding AST re-compilation on repeated runs.

Returns: Reusable PreparedQuery bound to this Database.

### `DbQuery.cursorPage`

```up
func DbQuery.cursorPage(keyCol: str, pageSize: int, afterVal: SqlValue? = nil, desc: bool = false) -> CursorPage
```

Execute forward keyset pagination returning a CursorPage with exact `hasMore`, `hasPrev`, `nextCursor`, and `prevCursor`.

Parameters:
- `keyCol`: Ordered unique cursor column name (for example "id").
- `pageSize`: Number of rows per page (minimum 1).
- `afterVal`: Optional cursor from the previous page's `nextCursor` (nil for first page).
- `desc`: True for descending order.

Returns: CursorPage with zero duplicate/skipped rows.

### `DbQuery.cursorPageBefore`

```up
func DbQuery.cursorPageBefore(keyCol: str, pageSize: int, beforeVal: SqlValue?, desc: bool = false) -> CursorPage
```

Execute backward keyset pagination returning rows strictly preceding `beforeVal` restored into forward display order.

Parameters:
- `keyCol`: Ordered unique cursor column name (for example "id").
- `pageSize`: Number of rows per page (minimum 1).
- `beforeVal`: Cursor from the current page's `prevCursor`.
- `desc`: True when overall listing order is descending.

Returns: CursorPage in canonical display order.

### `DbQuery.streamCursor`

```up
func DbQuery.streamCursor(keyCol: str, batchSize: int = 100, desc: bool = false) -> CursorStream
```

Open a bounded-memory CursorStream iterating all matching rows via keyset pagination.

Parameters:
- `keyCol`: Ordered unique cursor column name.
- `batchSize`: Rows per streaming batch (default 100).
- `desc`: True for descending traversal.

Returns: CursorStream iterator.

### `DbQuery.eachChunk`

```up
func DbQuery.eachChunk(chunkSize: int, onChunk: (int, ResultSet) -> nil) -> int
```

Stream large result sets in bounded-memory chunks (`LIMIT chunkSize OFFSET n`) invoking `onChunk` per page.

Parameters:
- `chunkSize`: Maximum rows fetched per chunk (minimum 1).
- `onChunk`: Callback receiving `(chunkIndex, chunkResultSet)` for each non-empty page.

Returns: Total number of rows streamed across all chunks.

### `DbQuery.explain`

```up
func DbQuery.explain() -> ExplainPlan
```

Inspect the database execution plan (`EXPLAIN` / `EXPLAIN QUERY PLAN`) for this query without mutating data.

Returns: Structured ExplainPlan containing scan/index detection and planner lines.

### `DbQuery.explainAnalyze`

```up
func DbQuery.explainAnalyze() -> ExplainPlan
```

Execute `EXPLAIN ANALYZE` (capturing live execution timing and row count) for this query.

Returns: Structured ExplainPlan with actual execution timing.

### `DbQuery.all`

```up
func DbQuery.all() -> ResultSet
```

Execute the query and return the full ResultSet.

Returns: ResultSet.

### `DbQuery.exec`

```up
func DbQuery.exec() -> ResultSet
```

Execute the query and return the full ResultSet (alias for `all()`).

Returns: ResultSet.

### `DbQuery.eachRow`

```up
func DbQuery.eachRow(onRow: (RowReader) -> nil) -> nil
```

Stream every matching row directly through a zero-copy RowReader callback.

Parameters:
- `onRow`: Callback invoked once per result row.

### `DbQuery.allWithRelations`

```up
func DbQuery.allWithRelations() -> List<HydratedRow>
```

Execute the query and eagerly hydrate all requested `.include()`/`.preload()` relations.

Returns: List of HydratedRow objects.

### `DbQuery.first`

```up
func DbQuery.first() -> Row?
```

Execute the query with `LIMIT 1` and return the first Row or nil.

Returns: First Row or nil.

### `DbQuery.execFirst`

```up
func DbQuery.execFirst() -> Row?
```

Execute the query with `LIMIT 1` and return the first Row or nil (alias for `first()`).

Returns: First Row or nil.

### `DbQuery.one`

```up
func DbQuery.one() -> Row
```

Execute the query with `LIMIT 1` and return the single Row or throw NotFoundError.

Returns: First Row.

### `DbQuery.execOne`

```up
func DbQuery.execOne() -> Row
```

Execute the query with `LIMIT 1` and return the single Row or throw NotFoundError (alias for `one()`).

Returns: First Row.

### `DbQuery.count`

```up
func DbQuery.count() -> int
```

Execute a `SELECT COUNT(*)` aggregate using the current filters/joins and return the integer count.

Returns: Matching row count.

### `DbQuery.exists`

```up
func DbQuery.exists() -> bool
```

Return true when at least one row matches the query.

Returns: True if matching rows exist.

### `PreparedQuery`

```up
class PreparedQuery
```

Pre-compiled reusable SQL query handle bound to a Database driver (avoids repeated AST & template compilation in hot loops).

Fields:
- `db: Database`
- `drv: DbDriver`
- `sqliteDrv: SqliteDriver?`
- `sqliteEntry: SqliteCachedStmt?`
- `sql: str`
- `defaultParams: List<SqlValue>`
- `pkTable: str`

### `PreparedQuery.init`

```up
func PreparedQuery.init(db: Database, sql: str, defaultParams: List<SqlValue> = List<SqlValue>(), pkTable: str = "") -> PreparedQuery
```

Construct a PreparedQuery handle.

Parameters:
- `db`: Parent Database instance.
- `sql`: Compiled SQL statement text.
- `defaultParams`: Optional default bound parameters.
- `pkTable`: Optional table name when created via `prepareFindById` (enables MemoryDriver fallback).

### `PreparedQuery.queryOneIntEach`

```up
func PreparedQuery.queryOneIntEach(id: int, onRow: (RowReader) -> nil) -> bool
```

Execute a single-integer-parameter lookup streaming the matched row directly to `onRow` with zero Map or string allocations.

Parameters:
- `id`: 64-bit integer bind value.
- `onRow`: Callback receiving a reusable RowReader.

Returns: True when a row matched.

### `PreparedQuery.eachRow`

```up
func PreparedQuery.eachRow(onRow: (RowReader) -> nil) -> nil
```

Execute the pre-compiled query with its default parameters streaming each row to `onRow`.

Parameters:
- `onRow`: Callback receiving a reusable RowReader per row.

### `PreparedQuery.eachRowWith`

```up
func PreparedQuery.eachRowWith(params: List<SqlValue>, onRow: (RowReader) -> nil) -> nil
```

Execute the pre-compiled query with explicit parameters streaming each row to `onRow`.

Parameters:
- `params`: Ordered bound SqlValue list.
- `onRow`: Callback receiving a reusable RowReader per row.

### `PreparedQuery.all`

```up
func PreparedQuery.all(params: List<SqlValue> = List<SqlValue>()) -> ResultSet
```

Execute the pre-compiled query and return a materialized ResultSet.

Parameters:
- `params`: Ordered bound SqlValue list (defaults to defaultParams when empty).

Returns: ResultSet.

### `QueryableTable`

```up
class QueryableTable
```

Concise fluent table query handle bound to a Database (`db.table("users", "u").join(...).groupBy(...).having(...).select(...).execOne()`).

Fields:
- `db: Database?`
- `builder: QueryBuilder`

### `QueryableTable.init`

```up
func QueryableTable.init(table: str, alias: str = "", db: Database? = nil) -> QueryableTable
```

Create a QueryableTable bound to a table name, optional alias, and optional Database handle.

Parameters:
- `table`: Table name.
- `alias`: Optional table alias.
- `db`: Optional bound Database for direct `.exec()` / `.execOne()` execution.

### `QueryableTable.toQuerySpec`

```up
func QueryableTable.toQuerySpec() -> QuerySpec
```

Return the accumulated QuerySpec IR.

Returns: Underlying QuerySpec.

### `QueryableTable.requireDb`

```up
func QueryableTable.requireDb() -> Database
```

Require a bound Database handle before direct execution.

### `QueryableTable.join`

```up
func QueryableTable.join(table: str, alias: str, leftCol: str, rightCol: str) -> QueryableTable
```

Append an equi-join `INNER JOIN table alias ON leftCol = rightCol`.

### `QueryableTable.joinOn`

```up
func QueryableTable.joinOn(table: str, onExpr: Expr, alias: str = "") -> QueryableTable
```

Append an `INNER JOIN` with a custom `ON` predicate expression.

### `QueryableTable.leftJoin`

```up
func QueryableTable.leftJoin(table: str, alias: str, leftCol: str, rightCol: str) -> QueryableTable
```

Append a left equi-join `LEFT JOIN table alias ON leftCol = rightCol`.

### `QueryableTable.leftJoinOn`

```up
func QueryableTable.leftJoinOn(table: str, onExpr: Expr, alias: str = "") -> QueryableTable
```

Append a `LEFT JOIN` with a custom `ON` predicate expression.

### `QueryableTable.rightJoin`

```up
func QueryableTable.rightJoin(table: str, alias: str, leftCol: str, rightCol: str) -> QueryableTable
```

Append a right equi-join `RIGHT JOIN table alias ON leftCol = rightCol`.

### `QueryableTable.fullJoin`

```up
func QueryableTable.fullJoin(table: str, alias: str, leftCol: str, rightCol: str) -> QueryableTable
```

Append a full outer equi-join `FULL OUTER JOIN table alias ON leftCol = rightCol`.

### `QueryableTable.crossJoin`

```up
func QueryableTable.crossJoin(table: str, alias: str = "") -> QueryableTable
```

Append a `CROSS JOIN table [alias]`.

### `QueryableTable.filter`

```up
func QueryableTable.filter(pred: Expr) -> QueryableTable
```

Append a WHERE filter predicate.

### `QueryableTable.and`

```up
func QueryableTable.and(pred: Expr) -> QueryableTable
```

Append an AND WHERE filter predicate.

### `QueryableTable.or`

```up
func QueryableTable.or(pred: Expr) -> QueryableTable
```

Combine an OR WHERE filter predicate.

### `QueryableTable.groupBy`

```up
func QueryableTable.groupBy(cols: List<str>) -> QueryableTable
```

Add GROUP BY columns.

### `QueryableTable.groupByExpr`

```up
func QueryableTable.groupByExpr(expr: Expr) -> QueryableTable
```

Add a GROUP BY expression.

### `QueryableTable.having`

```up
func QueryableTable.having(pred: Expr) -> QueryableTable
```

Add a HAVING aggregate predicate.

### `QueryableTable.orderBy`

```up
func QueryableTable.orderBy(expr: Expr, desc: bool = false) -> QueryableTable
```

Add an ORDER BY expression (set `desc = true` for descending order).

### `QueryableTable.orderByDesc`

```up
func QueryableTable.orderByDesc(expr: Expr) -> QueryableTable
```

Add a descending ORDER BY expression.

### `QueryableTable.orderByCol`

```up
func QueryableTable.orderByCol(colName: str, desc: bool = false) -> QueryableTable
```

Add an ORDER BY column by name (set `desc = true` for descending order).

### `QueryableTable.distinct`

```up
func QueryableTable.distinct() -> QueryableTable
```

Apply SELECT DISTINCT.

### `QueryableTable.skip`

```up
func QueryableTable.skip(n: int) -> QueryableTable
```

Skip the first `n` rows (`OFFSET n`).

### `QueryableTable.offset`

```up
func QueryableTable.offset(n: int) -> QueryableTable
```

Alias for `skip(n)`.

### `QueryableTable.take`

```up
func QueryableTable.take(n: int) -> QueryableTable
```

Limit the maximum returned rows (`LIMIT n`).

### `QueryableTable.limit`

```up
func QueryableTable.limit(n: int) -> QueryableTable
```

Alias for `take(n)`.

### `QueryableTable.paginate`

```up
func QueryableTable.paginate(page: int, pageSize: int) -> QueryableTable
```

Apply 1-based offset pagination.

### `QueryableTable.select`

```up
func QueryableTable.select(exprs: List<Expr>) -> QueryableTable
```

Project a list of Expr items (`col("u.name").alias("name")`, `fnSum(...)`, etc.).

### `QueryableTable.selectCols`

```up
func QueryableTable.selectCols(cols: List<str>) -> QueryableTable
```

Project column names by string (`["u.id", "u.name"]`).

### `QueryableTable.selectExpr`

```up
func QueryableTable.selectExpr(expr: Expr) -> QueryableTable
```

Append a single Expr projection.

### `QueryableTable.include`

```up
func QueryableTable.include(relName: str, strategy: int = IncludeStrategy.BatchIn) -> QueryableTable
```

Eagerly include a declared relation.

### `QueryableTable.includeJoin`

```up
func QueryableTable.includeJoin(relName: str) -> QueryableTable
```

Eagerly include a relation via single-query LEFT JOIN.

### `QueryableTable.preload`

```up
func QueryableTable.preload(relName: str) -> QueryableTable
```

Preload a relation via batched `IN (...)`.

### `QueryableTable.withTrashed`

```up
func QueryableTable.withTrashed() -> QueryableTable
```

Include soft-deleted rows.

### `QueryableTable.onlyTrashed`

```up
func QueryableTable.onlyTrashed() -> QueryableTable
```

Restrict to soft-deleted rows only.

### `QueryableTable.timeout`

```up
func QueryableTable.timeout(ms: int) -> QueryableTable
```

Set a per-query timeout in milliseconds.

### `QueryableTable.toSql`

```up
func QueryableTable.toSql() -> CompiledSql
```

Compile this query to SQL + bound parameters without executing.

Returns: CompiledSql for the active Database dialect.

### `QueryableTable.explain`

```up
func QueryableTable.explain() -> ExplainPlan
```

Inspect the database execution plan (`EXPLAIN` / `EXPLAIN QUERY PLAN`).

Returns: Structured ExplainPlan.

### `QueryableTable.explainAnalyze`

```up
func QueryableTable.explainAnalyze() -> ExplainPlan
```

Execute `EXPLAIN ANALYZE` capturing live execution timing.

Returns: Structured ExplainPlan.

### `QueryableTable.exec`

```up
func QueryableTable.exec() -> ResultSet
```

Execute the query and return the full ResultSet.

Returns: ResultSet.

### `QueryableTable.all`

```up
func QueryableTable.all() -> ResultSet
```

Execute the query and return the full ResultSet (alias for `exec()`).

Returns: ResultSet.

### `QueryableTable.execOne`

```up
func QueryableTable.execOne() -> Row
```

Execute the query with `LIMIT 1` and return the single Row or throw NotFoundError.

Returns: First Row.

### `QueryableTable.one`

```up
func QueryableTable.one() -> Row
```

Execute the query with `LIMIT 1` and return the single Row or throw NotFoundError (alias for `execOne()`).

Returns: First Row.

### `QueryableTable.execFirst`

```up
func QueryableTable.execFirst() -> Row?
```

Execute the query with `LIMIT 1` and return the first Row or nil.

Returns: First Row or nil.

### `QueryableTable.first`

```up
func QueryableTable.first() -> Row?
```

Execute the query with `LIMIT 1` and return the first Row or nil (alias for `execFirst()`).

Returns: First Row or nil.

### `QueryableTable.count`

```up
func QueryableTable.count() -> int
```

Execute a `SELECT COUNT(*)` aggregate using the current filters/joins.

Returns: Matching row count.

### `QueryableTable.exists`

```up
func QueryableTable.exists() -> bool
```

Return true when at least one row matches the query.

Returns: True if matching rows exist.

### `QueryableTable.eachRow`

```up
func QueryableTable.eachRow(onRow: (RowReader) -> nil) -> nil
```

Stream every matching row directly through a zero-copy RowReader callback.

Parameters:
- `onRow`: Callback invoked once per result row.

### `QueryableTable.allWithRelations`

```up
func QueryableTable.allWithRelations() -> List<HydratedRow>
```

Execute the query and eagerly hydrate all requested `.include()`/`.preload()` relations.

Returns: List of HydratedRow objects.

### `Database.query`

```up
func Database.query(table: str, alias: str = "") -> DbQuery
```

Create a fluent DbQuery bound to this Database for left-to-right chaining.

Parameters:
- `table`: Primary table name.
- `alias`: Optional table alias.

Returns: Fluent DbQuery instance.

### `Database.table`

```up
func Database.table(name: str, alias: str = "") -> QueryableTable
```

Return a concise fluent QueryableTable bound to this Database (`db.table("users", "u").join(...).select(...).execOne()`).

Parameters:
- `name`: Table name.
- `alias`: Optional table alias.

Returns: Bound QueryableTable handle.

### `Database.execQueryable`

```up
func Database.execQueryable(qt: QueryableTable) -> ResultSet
```

Compile and execute a `QueryableTable` pushdown query directly against the database.

Parameters:
- `qt`: QueryableTable carrying accumulated query clauses.

Returns: ResultSet from SQL pushdown execution.

### `Database.prepare`

```up
func Database.prepare(sql: str, defaultParams: List<SqlValue> = List<SqlValue>()) -> PreparedQuery
```

Prepare a reusable compiled query handle for tight-loop execution with zero AST recompilation.

Parameters:
- `sql`: Parameterized SQL query.
- `defaultParams`: Optional default bound parameters.

Returns: PreparedQuery handle bound to this Database.

### `Database.prepareFindById`

```up
func Database.prepareFindById(table: str) -> PreparedQuery
```

Prepare a reusable single-integer primary-key lookup statement for `table` with zero per-call Map or SQL lookup overhead.

Parameters:
- `table`: Target table name.

Returns: PreparedQuery ready for `stmt.queryOneIntEach(id, onRow)`.

### `Transaction.query`

```up
func Transaction.query(table: str, alias: str = "") -> DbQuery
```

Start a fluent DbQuery inside this transaction (always routed to primary).

Parameters:
- `table`: Table name.
- `alias`: Optional alias.

Returns: DbQuery bound to the active transaction.

### `Transaction.table`

```up
func Transaction.table(name: str, alias: str = "") -> QueryableTable
```

Start a concise fluent QueryableTable inside this transaction (always routed to primary).

Parameters:
- `name`: Table name.
- `alias`: Optional alias.

Returns: Bound QueryableTable handle.

### `Transaction.findById`

```up
func Transaction.findById(table: str, id: int) -> Row?
```

Look up a single row by integer primary key inside this transaction.

Parameters:
- `table`: Target table name.
- `id`: Integer primary key value.

Returns: Matching Row or nil.

### `Transaction.findByPk`

```up
func Transaction.findByPk(table: str, pkVal: SqlValue) -> Row?
```

Look up a single row by arbitrary primary key inside this transaction.

Parameters:
- `table`: Target table name.
- `pkVal`: Primary key SqlValue.

Returns: Matching Row or nil.

<a id="pool"></a>
## Connection Pool, Statement LRU & Replica Router

upflow-safe ConnectionPool with RAII PoolLease, proactive healthCheckAll, idle eviction, PreparedStmtLru cache, and read/write ReplicaRouter.

### `PoolConfig`

```up
class PoolConfig
```

Configuration for ConnectionPool sizing, timeouts, health checks, and strict N+1 protection.

Fields:
- `minConns: int`
- `maxConns: int`
- `acquireTimeoutMs: int`
- `idleTimeoutMs: int`
- `healthCheckOnAcquire: bool`
- `stmtCacheCapacity: int`
- `queryTimeoutMs: int`
- `strictLazyMode: bool`

### `PoolConfig.init`

```up
func PoolConfig.init(minConns: int = 1, maxConns: int = 16, acquireTimeoutMs: int = 5000, idleTimeoutMs: int = 300000, healthCheckOnAcquire: bool = true, stmtCacheCapacity: int = 128, queryTimeoutMs: int = 30000, strictLazyMode: bool = false) -> PoolConfig
```

Create a PoolConfig with production-ready defaults.

Parameters:
- `minConns`: Minimum warm connections kept open.
- `maxConns`: Maximum concurrent connections allowed.
- `acquireTimeoutMs`: Timeout waiting for a free connection in milliseconds.
- `idleTimeoutMs`: Idle duration after which excess connections are evicted.
- `healthCheckOnAcquire`: Run `ping()` before handing out a pooled connection.
- `stmtCacheCapacity`: Maximum entries in the Prepared Statement LRU cache.
- `queryTimeoutMs`: Default per-query timeout in milliseconds (0 disables).
- `strictLazyMode`: Block accidental N+1 lazy loading when true.

### `CachedStmtEntry`

```up
class CachedStmtEntry
```

Entry inside the Prepared Statement LRU cache.

Fields:
- `sqlKey: str`
- `stmtName: str`
- `hitCount: int`
- `lastUsedTick: int`

### `CachedStmtEntry.init`

```up
func CachedStmtEntry.init(sqlKey: str, stmtName: str, tick: int) -> CachedStmtEntry
```

Create a CachedStmtEntry.

Parameters:
- `sqlKey`: Parameterized SQL text key.
- `stmtName`: Generated driver statement identifier (for example "up_stmt_1").
- `tick`: Logical access clock tick.

### `PreparedStmtLru`

```up
class PreparedStmtLru
```

Bounded Prepared Statement LRU cache tracking hits, misses, and evictions.

Fields:
- `capacity: int`
- `entries: Map<str, CachedStmtEntry>`
- `tick: int`
- `nextId: int`
- `hits: int`
- `misses: int`
- `evictions: int`

### `PreparedStmtLru.init`

```up
func PreparedStmtLru.init(capacity: int = 128) -> PreparedStmtLru
```

Create a PreparedStmtLru with the specified capacity.

Parameters:
- `capacity`: Maximum cached statements (0 disables caching).

### `PreparedStmtLru.getOrPrepare`

```up
func PreparedStmtLru.getOrPrepare(sql: str) -> str
```

Look up or insert a SQL statement into the LRU cache, returning its prepared statement name.

Parameters:
- `sql`: Parameterized SQL string.

Returns: Stable prepared statement identifier.

### `PreparedStmtLru.size`

```up
func PreparedStmtLru.size() -> int
```

Return current number of cached prepared statements.

Returns: Cache size.

### `PreparedStmtLru.clear`

```up
func PreparedStmtLru.clear() -> nil
```

Clear all cached entries.

### `PoolStats`

```up
class PoolStats
```

Snapshot of ConnectionPool health and utilization metrics.

Fields:
- `totalCreated: int`
- `idleCount: int`
- `activeCount: int`
- `maxConns: int`
- `acquires: int`
- `evictions: int`
- `healthFailures: int`
- `totalCreated: int,`
- `idleCount: int,`
- `activeCount: int,`
- `maxConns: int,`
- `acquires: int,`
- `evictions: int,`
- `healthFailures: int`

### `PoolStats.init`

```up
func PoolStats.init(totalCreated: int, idleCount: int, activeCount: int, maxConns: int, acquires: int, evictions: int, healthFailures: int) -> PoolStats
```

Create a PoolStats record.

### `PooledConn`

```up
class PooledConn
```

Internal pooled connection wrapper with idle timestamp tracking.

Fields:
- `id: int`
- `driver: DbDriver`
- `lastUsedMs: int`

### `PooledConn.init`

```up
func PooledConn.init(id: int, driver: DbDriver) -> PooledConn
```

Wrap a live DbDriver connection.

Parameters:
- `id`: Unique connection ID within the pool.
- `driver`: Underlying DbDriver instance.

### `ConnectionPool`

```up
class ConnectionPool
```

Thread-safe (`upflow`-safe) database connection pool with idle eviction, health checks, and bounded concurrency.

Fields:
- `config: PoolConfig`
- `factory: () -> DbDriver`
- `mu: int`
- `idle: List<PooledConn>`
- `activeCount: int`
- `totalCreated: int`
- `acquires: int`
- `evictions: int`
- `healthFailures: int`
- `closed: bool`

### `ConnectionPool.init`

```up
func ConnectionPool.init(factory: () -> DbDriver, config: PoolConfig = PoolConfig()) -> ConnectionPool
```

Create a ConnectionPool backed by a driver factory closure.

Parameters:
- `factory`: Closure creating a new DbDriver connection on demand.
- `config`: PoolConfig controlling sizing, timeouts, and health checks.

### `ConnectionPool.acquire`

```up
func ConnectionPool.acquire() -> PoolLease
```

Acquire a healthy connection from the pool, waiting up to `acquireTimeoutMs` if saturated.

Returns: RAII PoolLease releasing the connection automatically on `close()`.

### `ConnectionPool.releaseConn`

```up
func ConnectionPool.releaseConn(pc: PooledConn) -> nil
```

Return a leased PooledConn back into the idle pool (or close it if pool is closed/unhealthy).

Parameters:
- `pc`: PooledConn being returned.

### `ConnectionPool.evictIdle`

```up
func ConnectionPool.evictIdle() -> int
```

Evict idle connections exceeding `idleTimeoutMs` while preserving `minConns`.

Returns: Number of evicted connections.

### `ConnectionPool.healthCheckAll`

```up
func ConnectionPool.healthCheckAll() -> int
```

Proactively ping all idle pooled connections, closing dead ones and replenishing up to `minConns`.

Returns: Number of unhealthy idle connections removed.

### `ConnectionPool.stats`

```up
func ConnectionPool.stats() -> PoolStats
```

Return a consistent snapshot of pool statistics.

Returns: PoolStats metrics snapshot.

### `ConnectionPool.close`

```up
func ConnectionPool.close() -> nil
```

Close all idle connections and release the underlying mutex deterministically.

### `PoolLease`

```up
class PoolLease
```

RAII lease over a pooled database connection compatible with `with pool.acquire() as lease { ... }`.

Fields:
- `pool: ConnectionPool`
- `conn: PooledConn`
- `released: bool`

### `PoolLease.init`

```up
func PoolLease.init(pool: ConnectionPool, conn: PooledConn) -> PoolLease
```

Construct a PoolLease bound to its owning pool and connection.

Parameters:
- `pool`: Owning ConnectionPool.
- `conn`: Leased PooledConn.

### `PoolLease.driver`

```up
func PoolLease.driver() -> DbDriver
```

Access the leased DbDriver instance.

Returns: Active DbDriver.

### `PoolLease.close`

```up
func PoolLease.close() -> nil
```

Release the connection back to the pool (idempotent; called automatically by `with`).

### `ReplicaRouter`

```up
class ReplicaRouter
```

Read/Write Replica router directing write queries to primary and read queries round-robin across replicas.

Fields:
- `primary: DbDriver`
- `replicas: List<DbDriver>`
- `rrCursor: int`
- `readCount: int`
- `writeCount: int`

### `ReplicaRouter.init`

```up
func ReplicaRouter.init(primary: DbDriver, replicas: List<DbDriver> = List<DbDriver>()) -> ReplicaRouter
```

Create a ReplicaRouter with a primary writer and optional read replicas.

Parameters:
- `primary`: Primary read-write DbDriver.
- `replicas`: Optional list of read-only replica DbDrivers.

### `ReplicaRouter.addReplica`

```up
func ReplicaRouter.addReplica(replica: DbDriver) -> nil
```

Register an additional read replica driver.

Parameters:
- `replica`: Read-only DbDriver.

### `ReplicaRouter.forWrite`

```up
func ReplicaRouter.forWrite() -> DbDriver
```

Select the writer driver (always primary).

Returns: Primary DbDriver.

### `ReplicaRouter.forRead`

```up
func ReplicaRouter.forRead(forcePrimary: bool = false) -> DbDriver
```

Select a healthy read driver (round-robin across replicas, falling back to primary).

Parameters:
- `forcePrimary`: When true (for example inside a transaction or read-after-write), always return primary.

Returns: Selected DbDriver.

### `ReplicaRouter.closeReplicas`

```up
func ReplicaRouter.closeReplicas() -> nil
```

Close all replica connections (primary is closed by its owner).

<a id="hooks"></a>
## Lifecycle Hooks, Slow-Query Tracing & Masked Logger

before/after Insert/Update/Delete hooks with cancellation plus structured JSON QueryLogger with slow-query callbacks and automatic sensitive parameter masking.

### `MASKED_PARAM_VALUE`

```up
const MASKED_PARAM_VALUE: str = "[REDACTED]"
```

Replacement placeholder emitted when sensitive SQL parameters are redacted from logs.

### `isSensitiveSqlColumn`

```up
func isSensitiveSqlColumn(colName: str, extraSensitive: List<str> = List<str>()) -> bool
```

Return true when a SQL column name matches known sensitive PII/credential patterns or caller-supplied redaction fields.

Parameters:
- `colName`: SQL column or field name (case-insensitive).
- `extraSensitive`: Additional column names configured for redaction.

Returns: True if values bound to this column should be masked.

### `inferColumnBeforePos`

```up
func inferColumnBeforePos(sql: str, pos: int) -> str
```

Extract the preceding SQL identifier token immediately before a byte offset (used to infer sensitive column bindings).

Parameters:
- `sql`: SQL statement text.
- `pos`: Byte offset of a bind placeholder.

Returns: Inferred identifier name, or "" if none could be determined.

### `extractInsertColumns`

```up
func extractInsertColumns(sql: str) -> List<str>
```

Extract column names from an `INSERT INTO tbl (col1, col2, ...) VALUES (...)` header if present.

Parameters:
- `sql`: SQL statement text.

Returns: Ordered list of column names from the INSERT column list (empty if not an INSERT with column list).

### `maskSqlParams`

```up
func maskSqlParams(sql: str, params: List<SqlValue>, maskAll: bool = false, extraSensitive: List<str> = List<str>()) -> List<str>
```

Format SQL bind parameters for safe logging, redacting either all values or values bound to sensitive columns.

Parameters:
- `sql`: Parameterized SQL statement.
- `params`: Ordered bound SqlValue parameters.
- `maskAll`: When true, masks every non-NULL parameter value.
- `extraSensitive`: Additional column names whose bound values must be redacted.

Returns: List of display strings safe to emit into logs and slow-query hooks.

### `SlowQueryEvent`

```up
class SlowQueryEvent
```

Structured event delivered to `onSlowQuery(thresholdMs, cb)` callbacks when query latency exceeds the configured threshold.

Fields:
- `sql: str`
- `params: List<str>`
- `dialect: str`
- `durationUs: int`
- `durationMs: float`
- `thresholdMs: int`
- `rowCount: int`
- `traceId: str`
- `sql: str,`
- `params: List<str>,`
- `dialect: str,`
- `durationUs: int,`
- `thresholdMs: int,`
- `rowCount: int,`

### `SlowQueryEvent.init`

```up
func SlowQueryEvent.init(sql: str, params: List<str>, dialect: str, durationUs: int, thresholdMs: int, rowCount: int, traceId: str = "") -> SlowQueryEvent
```

Create a SlowQueryEvent payload.

Parameters:
- `sql`: Executed SQL statement.
- `params`: Safe (masked) parameter display strings.
- `dialect`: Active dialect name.
- `durationUs`: Measured latency in microseconds.
- `thresholdMs`: Configured slow-query threshold in milliseconds.
- `rowCount`: Returned or affected row count.
- `traceId`: Optional trace correlation ID.

### `SlowQueryEvent.toJson`

```up
func SlowQueryEvent.toJson() -> str
```

Serialize this SlowQueryEvent as a compact JSON line for alerting/telemetry pipelines.

Returns: Compact JSON string.

### `SlowQueryHook`

```up
class SlowQueryHook
```

Registered slow-query observer binding a millisecond latency threshold to a callback closure.

Fields:
- `thresholdMs: int`
- `callback: (SlowQueryEvent) -> nil`

### `SlowQueryHook.init`

```up
func SlowQueryHook.init(thresholdMs: int, callback: (SlowQueryEvent) -> nil) -> SlowQueryHook
```

Construct a SlowQueryHook.

Parameters:
- `thresholdMs`: Latency threshold in milliseconds (0 fires for every query).
- `callback`: Observer closure invoked with SlowQueryEvent.

### `HookEvent`

```up
enum HookEvent
```

Lifecycle hook event types emitted around ORM write operations.

### `hookEventName`

```up
func hookEventName(ev: int) -> str
```

Return the canonical name of a HookEvent variant.

Parameters:
- `ev`: HookEvent enum value.

Returns: Event name string (for example "beforeInsert").

### `HookContext`

```up
class HookContext
```

Mutable hook invocation context passed to lifecycle callbacks.

Fields:
- `event: int`
- `table: str`
- `values: Map<str, SqlValue>`
- `pkValue: SqlValue?`
- `cancelled: bool`
- `cancelReason: str`

### `HookContext.init`

```up
func HookContext.init(event: int, table: str, values: Map<str, SqlValue>, pkValue: SqlValue? = nil) -> HookContext
```

Create a HookContext for a single write operation.

Parameters:
- `event`: HookEvent variant.
- `table`: Target table name.
- `values`: Column value map (mutable by beforeInsert/beforeUpdate hooks).
- `pkValue`: Optional primary key value (set on update/delete or afterInsert).

### `HookContext.cancel`

```up
func HookContext.cancel(reason: str) -> nil
```

Abort the pending write operation from a `before*` hook.

Parameters:
- `reason`: Human-readable cancellation reason.

### `HookEntry`

```up
class HookEntry
```

Registered lifecycle hook entry binding a table/event filter to a callback closure.

Fields:
- `table: str`
- `event: int`
- `callback: (HookContext) -> nil`

### `HookEntry.init`

```up
func HookEntry.init(table: str, event: int, callback: (HookContext) -> nil) -> HookEntry
```

Create a HookEntry.

Parameters:
- `table`: Table name or "*" for all tables.
- `event`: HookEvent variant.
- `callback`: Hook closure receiving HookContext.

### `HookRegistry`

```up
class HookRegistry
```

Registry managing ordered lifecycle hooks for ORM write operations.

Fields:
- `entries: List<HookEntry>`

### `HookRegistry.init`

```up
func HookRegistry.init() -> HookRegistry
```

Create an empty HookRegistry.

### `HookRegistry.on`

```up
func HookRegistry.on(table: str, event: int, cb: (HookContext) -> nil) -> nil
```

Register a callback for a specific table (or "*" for all tables) and HookEvent.

Parameters:
- `table`: Target table name or "*".
- `event`: HookEvent variant.
- `cb`: Callback receiving HookContext.

### `HookRegistry.beforeInsert`

```up
func HookRegistry.beforeInsert(table: str, cb: (HookContext) -> nil) -> nil
```

Register a `beforeInsert` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.afterInsert`

```up
func HookRegistry.afterInsert(table: str, cb: (HookContext) -> nil) -> nil
```

Register an `afterInsert` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.beforeUpdate`

```up
func HookRegistry.beforeUpdate(table: str, cb: (HookContext) -> nil) -> nil
```

Register a `beforeUpdate` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.afterUpdate`

```up
func HookRegistry.afterUpdate(table: str, cb: (HookContext) -> nil) -> nil
```

Register an `afterUpdate` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.beforeDelete`

```up
func HookRegistry.beforeDelete(table: str, cb: (HookContext) -> nil) -> nil
```

Register a `beforeDelete` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.afterDelete`

```up
func HookRegistry.afterDelete(table: str, cb: (HookContext) -> nil) -> nil
```

Register an `afterDelete` hook for a table.

Parameters:
- `table`: Target table name or "*".
- `cb`: Hook callback.

### `HookRegistry.emit`

```up
func HookRegistry.emit(ctx: HookContext) -> nil
```

Dispatch all matching hooks in registration order, stopping early if cancelled.

Parameters:
- `ctx`: HookContext for the active operation.

### `HookRegistry.clear`

```up
func HookRegistry.clear() -> nil
```

Remove all registered hooks.

### `QueryLogEntry`

```up
class QueryLogEntry
```

Structured trace entry captured for every executed SQL query.

Fields:
- `sql: str`
- `params: List<str>`
- `dialect: str`
- `durationUs: int`
- `rowCount: int`
- `ok: bool`
- `errorMsg: str`
- `traceId: str`
- `timestampMs: int`
- `sql: str,`
- `params: List<str>,`
- `dialect: str,`
- `durationUs: int,`
- `rowCount: int,`
- `ok: bool,`

### `QueryLogEntry.init`

```up
func QueryLogEntry.init(sql: str, params: List<str>, dialect: str, durationUs: int, rowCount: int, ok: bool, errorMsg: str = "", traceId: str = "") -> QueryLogEntry
```

Create a QueryLogEntry.

Parameters:
- `sql`: Executed SQL statement.
- `params`: Display representations of bound parameters.
- `dialect`: Dialect name.
- `durationUs`: Execution duration in microseconds.
- `rowCount`: Returned or affected row count.
- `ok`: True when execution succeeded.
- `errorMsg`: Error message when `ok == false`.
- `traceId`: Optional distributed trace correlation ID.

### `QueryLogEntry.toJson`

```up
func QueryLogEntry.toJson() -> str
```

Serialize this QueryLogEntry as a structured JSON log line.

Returns: Compact JSON string.

### `QueryLogger`

```up
class QueryLogger
```

Structured query logger and latency tracer with bounded history, sensitive parameter masking, and slow-query hooks.

Fields:
- `enabled: bool`
- `echoStdout: bool`
- `slowThresholdUs: int`
- `maxEntries: int`
- `entries: List<QueryLogEntry>`
- `totalQueries: int`
- `slowQueries: int`
- `failedQueries: int`
- `currentTraceId: str`
- `maskParams: bool`
- `maskSensitive: bool`
- `sensitiveFields: List<str>`
- `slowHooks: List<SlowQueryHook>`
- `sql: str,`
- `params: List<SqlValue>,`
- `dialect: str,`
- `durationUs: int,`
- `rowCount: int,`
- `ok: bool,`

### `QueryLogger.init`

```up
func QueryLogger.init(enabled: bool = true, maxEntries: int = 512, slowThresholdUs: int = 100000, echoStdout: bool = false) -> QueryLogger
```

Create a QueryLogger.

Parameters:
- `enabled`: Record queries when true.
- `maxEntries`: Maximum retained entries in ring buffer (default 512).
- `slowThresholdUs`: Slow-query alert threshold in microseconds (default 100000 = 100ms).
- `echoStdout`: Print JSON log lines to stdout when true.

### `QueryLogger.setMaskParams`

```up
func QueryLogger.setMaskParams(maskAll: bool) -> nil
```

Enable or disable full parameter redaction (masks every non-NULL bound parameter when true).

Parameters:
- `maskAll`: True to redact all bound parameters in logs and slow-query events.

### `QueryLogger.setMaskSensitive`

```up
func QueryLogger.setMaskSensitive(enabled: bool) -> nil
```

Enable or disable automatic redaction of sensitive columns (password, token, secret, api_key, ssn, etc.).

Parameters:
- `enabled`: True to redact sensitive column bindings (default true).

### `QueryLogger.addSensitiveField`

```up
func QueryLogger.addSensitiveField(fieldName: str) -> nil
```

Register an additional sensitive column or field substring whose bound values will be masked in logs.

Parameters:
- `fieldName`: Column name or substring to redact (for example "tax_id").

### `QueryLogger.onSlowQuery`

```up
func QueryLogger.onSlowQuery(thresholdMs: int, cb: (SlowQueryEvent) -> nil) -> nil
```

Register a slow-query callback invoked whenever a query takes at least `thresholdMs` milliseconds.

Parameters:
- `thresholdMs`: Minimum latency in milliseconds to trigger the callback (0 fires on every query).
- `cb`: Callback receiving SlowQueryEvent with redacted parameters.

### `QueryLogger.clearSlowQueryHooks`

```up
func QueryLogger.clearSlowQueryHooks() -> nil
```

Remove all registered slow-query callbacks.

### `QueryLogger.needsTiming`

```up
func QueryLogger.needsTiming() -> bool
```

Return true when either structured logging or at least one slow-query observer is active.

Returns: True when query timing should be captured.

### `QueryLogger.formatParams`

```up
func QueryLogger.formatParams(sql: str, params: List<SqlValue>) -> List<str>
```

Format bound parameters according to the active redaction policy.

Parameters:
- `sql`: Executed SQL statement.
- `params`: Bound SqlValue list.

Returns: List of display strings safe for logs and diagnostics.

### `QueryLogger.record`

```up
func QueryLogger.record(sql: str, params: List<SqlValue>, dialect: str, durationUs: int, rowCount: int, ok: bool, errorMsg: str = "") -> nil
```

Record a completed query execution and dispatch any matching `onSlowQuery` callbacks.

Parameters:
- `sql`: SQL statement.
- `params`: Bound SqlValue list.
- `dialect`: Dialect name.
- `durationUs`: Execution latency in microseconds.
- `rowCount`: Row count returned or affected.
- `ok`: Execution success flag.
- `errorMsg`: Error message if failed.

### `QueryLogger.last`

```up
func QueryLogger.last() -> QueryLogEntry?
```

Return the most recently recorded QueryLogEntry, or nil if none.

Returns: Latest QueryLogEntry or nil.

### `QueryLogger.clear`

```up
func QueryLogger.clear() -> nil
```

Clear all recorded log entries and reset counters.

<a id="migrations-graph"></a>
## Schema Snapshots & O(T) AST Diff Engine

Normalized SchemaGraph (JSON/TOML) and O(T) merge AST Diff engine with rename detection, destructive safety guards, and Expand-Contract guidance.

### `parseSqlTypeName`

```up
func parseSqlTypeName(name: str) -> int
```

Parse a canonical SqlType name back into a SqlType enum value.

Parameters:
- `name`: Canonical type name string (for example "int64", "str", "timestamptz").

Returns: SqlType enum discriminant.

### `SchemaGraph`

```up
class SchemaGraph
```

Normalized, deterministically ordered database schema snapshot supporting JSON/TOML serialization and O(log N) binary-search table lookup.

Fields:
- `version: str`
- `dialect: int`
- `tables: List<TableMeta>`

### `SchemaGraph.init`

```up
func SchemaGraph.init(version: str = "0.1.0", dialect: int = DialectKind.Sqlite, tables: List<TableMeta> = List<TableMeta>()) -> SchemaGraph
```

Create a SchemaGraph snapshot.

Parameters:
- `version`: Snapshot semantic version or migration tag (for example "20260101_001").
- `dialect`: Target DialectKind variant.
- `tables`: List of TableMeta definitions (sorted deterministically by table name).

### `SchemaGraph.findTable`

```up
func SchemaGraph.findTable(tableName: str) -> TableMeta?
```

Look up a TableMeta by physical SQL table name using O(log N) binary search over sorted tables.

Parameters:
- `tableName`: Physical table name.

Returns: Matching TableMeta or nil.

### `SchemaGraph.tableNames`

```up
func SchemaGraph.tableNames() -> List<str>
```

Return sorted physical table names in this snapshot.

Returns: List of table names.

### `SchemaGraph.toJson`

```up
func SchemaGraph.toJson() -> str
```

Serialize this SchemaGraph into a canonical JSON snapshot string.

Returns: Compact canonical JSON string.

### `SchemaGraph.toToml`

```up
func SchemaGraph.toToml() -> str
```

Serialize this SchemaGraph into human-readable TOML format for version-controlled schema snapshots.

Returns: TOML document string.

### `sortTablesByName`

```up
func sortTablesByName(tables: List<TableMeta>) -> List<TableMeta>
```

Sort a list of TableMeta deterministically by tableName without mutating the caller's list.

Parameters:
- `tables`: Input list of TableMeta.

Returns: Deterministically sorted copy.

### `schemaGraphFromRegistry`

```up
func schemaGraphFromRegistry(reg: SchemaRegistry, version: str = "0.1.0", dialect: int = DialectKind.Sqlite) -> SchemaGraph
```

Build a SchemaGraph snapshot directly from a SchemaRegistry.

Parameters:
- `reg`: SchemaRegistry holding registered models.
- `version`: Snapshot version label.
- `dialect`: DialectKind enum value.

Returns: Normalized SchemaGraph.

### `parseDialectKindName`

```up
func parseDialectKindName(name: str) -> int
```

Parse a DialectKind from its lowercase string name.

Parameters:
- `name`: Dialect name (for example "postgres", "sqlite", "mysql").

Returns: DialectKind enum value.

### `schemaGraphFromJson`

```up
func schemaGraphFromJson(jsonText: str) -> SchemaGraph
```

Deserialize a SchemaGraph snapshot from canonical JSON generated by `SchemaGraph.toJson()`.

Parameters:
- `jsonText`: Canonical JSON snapshot string.

Returns: Reconstructed SchemaGraph.

### `effectiveColType`

```up
func effectiveColType(col: ColumnMeta) -> str
```

Effective normalized column type string for comparison and snapshot output.

Parameters:
- `col`: ColumnMeta to inspect.

Returns: Length-qualified raw SQL type if specified, otherwise canonical sqlTypeName.

### `isNarrowingTypeChange`

```up
func isNarrowingTypeChange(oldCol: ColumnMeta, newCol: ColumnMeta) -> bool
```

Determine whether changing a column's type from `oldCol` to `newCol` risks data loss (narrowing).

Parameters:
- `oldCol`: Previous ColumnMeta.
- `newCol`: Target ColumnMeta.

Returns: True when the type conversion is potentially narrowing or lossy.

### `DiffOpKind`

```up
enum DiffOpKind
```

Schema diff operation kinds produced by the AST Diff engine.

### `diffOpKindName`

```up
func diffOpKindName(kind: int) -> str
```

Return a canonical human-readable name for a DiffOpKind.

Parameters:
- `kind`: DiffOpKind enum value.

Returns: Canonical operation name.

### `SchemaDiffOp`

```up
class SchemaDiffOp
```

Single atomic schema diff operation with destructive-change classification and Expand-Contract guidance.

Fields:
- `kind: int`
- `tableName: str`
- `targetName: str`
- `oldDetail: str`
- `newDetail: str`
- `destructive: bool`
- `warning: str`
- `expandContractGuide: str`
- `kind: int,`
- `tableName: str,`
- `targetName: str,`

### `SchemaDiffOp.init`

```up
func SchemaDiffOp.init(kind: int, tableName: str, targetName: str, oldDetail: str = "", newDetail: str = "", destructive: bool = false, warning: str = "", expandContractGuide: str = "") -> SchemaDiffOp
```

Create a SchemaDiffOp.

Parameters:
- `kind`: DiffOpKind variant.
- `tableName`: Affected table name.
- `targetName`: Column, index, constraint, or renamed-table target name.
- `oldDetail`: Previous schema detail (for reporting/DOWN generation).
- `newDetail`: New schema detail (for reporting/UP generation).
- `destructive`: True when this change can drop data or fail on existing rows.
- `warning`: Human-readable safety warning for destructive operations.
- `expandContractGuide`: Actionable Expand-Contract zero-downtime migration guide.

### `SchemaDiffOp.describe`

```up
func SchemaDiffOp.describe() -> str
```

Format this diff operation as a concise single-line summary.

Returns: Summary string.

### `SchemaDiff`

```up
class SchemaDiff
```

Complete structural diff between two SchemaGraphs with destructive safety enforcement.

Fields:
- `beforeGraph: SchemaGraph`
- `afterGraph: SchemaGraph`
- `ops: List<SchemaDiffOp>`

### `SchemaDiff.init`

```up
func SchemaDiff.init(beforeGraph: SchemaGraph, afterGraph: SchemaGraph, ops: List<SchemaDiffOp>) -> SchemaDiff
```

Create a SchemaDiff between `beforeGraph` and `afterGraph`.

Parameters:
- `beforeGraph`: Baseline SchemaGraph.
- `afterGraph`: Desired target SchemaGraph.
- `ops`: Computed list of SchemaDiffOp items.

### `SchemaDiff.isEmpty`

```up
func SchemaDiff.isEmpty() -> bool
```

Return true when both schemas are structurally identical.

Returns: True if no operations are required.

### `SchemaDiff.destructiveCount`

```up
func SchemaDiff.destructiveCount() -> int
```

Return the number of destructive operations in this diff.

Returns: Count of destructive operations.

### `SchemaDiff.hasDestructive`

```up
func SchemaDiff.hasDestructive() -> bool
```

Return true when at least one destructive operation is present.

Returns: True if destructive changes exist.

### `SchemaDiff.warnings`

```up
func SchemaDiff.warnings() -> List<str>
```

Collect all warning strings from destructive operations.

Returns: List of warning messages including Expand-Contract guidance.

### `SchemaDiff.summary`

```up
func SchemaDiff.summary() -> str
```

Render a multi-line human-readable summary of all diff operations.

Returns: Formatted diff summary.

### `SchemaDiff.assertSafe`

```up
func SchemaDiff.assertSafe(allowDestructive: bool = false) -> nil
```

Enforce the destructive-change safety guard, throwing MigrationError when destructive ops exist and `allowDestructive == false`.

Parameters:
- `allowDestructive`: Set true to explicitly acknowledge and permit destructive DDL.

### `tableColumnSignature`

```up
func tableColumnSignature(t: TableMeta) -> str
```

Build a signature string for a TableMeta's column names/types to detect table renames.

Parameters:
- `t`: TableMeta to fingerprint.

Returns: Canonical column-set signature string.

### `indexSignature`

```up
func indexSignature(idx: IndexMeta) -> str
```

Build a canonical signature string for an IndexMeta.

Parameters:
- `idx`: IndexMeta to fingerprint.

Returns: Canonical index signature string.

### `fkSignature`

```up
func fkSignature(fk: ForeignKeyMeta) -> str
```

Build a canonical signature string for a ForeignKeyMeta.

Parameters:
- `fk`: ForeignKeyMeta to fingerprint.

Returns: Canonical foreign-key signature string.

### `diffTableColumns`

```up
func diffTableColumns(bt: TableMeta, at: TableMeta, ops: List<SchemaDiffOp>) -> nil
```

Compute column additions, type/nullability/default alterations, and drops between two versions of the same table.

Parameters:
- `bt`: Previous TableMeta.
- `at`: Desired TableMeta.
- `ops`: Output SchemaDiffOp accumulator list.

### `diffTableConstraints`

```up
func diffTableConstraints(bt: TableMeta, at: TableMeta, ops: List<SchemaDiffOp>) -> nil
```

Compute index, foreign key, and check constraint differences between two versions of the same table.

Parameters:
- `bt`: Previous TableMeta.
- `at`: Desired TableMeta.
- `ops`: Output SchemaDiffOp accumulator list.

### `diffSchemaGraphs`

```up
func diffSchemaGraphs(before: SchemaGraph, after: SchemaGraph) -> SchemaDiff
```

Compute a precise structural diff between two SchemaGraphs using a sorted O(T) merge walk, classifying destructive changes and detecting table renames.

Parameters:
- `before`: Baseline SchemaGraph (current DB state).
- `after`: Target SchemaGraph (desired model state).

Returns: SchemaDiff containing ordered operations and safety metadata.

<a id="migrations-ddl"></a>
## All-Dialect UP/DOWN DDL Compiler & Checksums

Multi-dialect UP/DOWN DDL compiler (including SQLite 12-step table recreation and PostgreSQL CONCURRENTLY), destructive SQL detection, and SHA-256 checksums.

### `DdlOptions`

```up
class DdlOptions
```

Options controlling dialect-specific DDL emission during schema diff compilation.

Fields:
- `allowDestructive: bool`
- `concurrently: bool`
- `indexMethod: str`

### `DdlOptions.init`

```up
func DdlOptions.init(allowDestructive: bool = false, concurrently: bool = false, indexMethod: str = "") -> DdlOptions
```

Create DdlOptions.

Parameters:
- `allowDestructive`: Permit destructive operations (DROP TABLE/COLUMN, narrowing types, NOT NULL without DEFAULT).
- `concurrently`: Emit `CREATE INDEX CONCURRENTLY` on PostgreSQL/CockroachDB when true.
- `indexMethod`: Optional PostgreSQL index access method (`btree`, `gin`, `hash`).

### `DdlPlan`

```up
class DdlPlan
```

Compiled UP and DOWN DDL migration plan produced for a specific SQL dialect.

Fields:
- `dialect: int`
- `upSql: List<str>`
- `downSql: List<str>`
- `destructive: bool`
- `warnings: List<str>`

### `DdlPlan.init`

```up
func DdlPlan.init(dialect: int, upSql: List<str>, downSql: List<str>, destructive: bool, warnings: List<str>) -> DdlPlan
```

Create a DdlPlan.

Parameters:
- `dialect`: DialectKind enum value.
- `upSql`: Ordered forward DDL statements.
- `downSql`: Ordered rollback DDL statements.
- `destructive`: True when any operation in the plan is destructive.
- `warnings`: Human-readable warning messages.

### `computeMigrationChecksum`

```up
func computeMigrationChecksum(version: str, name: str, upSql: List<str>) -> str
```

Compute the canonical SHA-256 hex checksum of a migration version, name, and ordered UP SQL statements.

Parameters:
- `version`: Migration version identifier.
- `name`: Migration slug name.
- `upSql`: Ordered forward SQL statements.

Returns: 64-character lowercase SHA-256 hex digest.

### `detectDestructiveSql`

```up
func detectDestructiveSql(sql: str) -> str
```

Inspect a raw DDL SQL statement and return a destructive-change warning if it drops tables/columns, truncates data, or alters column types.

Parameters:
- `sql`: Raw DDL statement to inspect.

Returns: Non-empty Expand-Contract warning string when destructive, or "" when safe.

### `compileIndexDdl`

```up
func compileIndexDdl(d: SqlDialect, tableName: str, idx: IndexMeta, opts: DdlOptions) -> str
```

Compile a dialect-specific CREATE INDEX statement supporting PostgreSQL CONCURRENTLY and USING clauses.

Parameters:
- `d`: Target SqlDialect.
- `tableName`: Table name.
- `idx`: IndexMeta definition.
- `opts`: DdlOptions controlling CONCURRENTLY / USING.

Returns: Compiled CREATE INDEX SQL statement.

### `compileDropIndexDdl`

```up
func compileDropIndexDdl(d: SqlDialect, tableName: str, idxName: str, concurrently: bool = false) -> str
```

Compile a dialect-specific DROP INDEX statement.

Parameters:
- `d`: Target SqlDialect.
- `tableName`: Owning table name (required for MySQL/MariaDB/MSSQL).
- `idxName`: Index name.
- `concurrently`: Emit DROP INDEX CONCURRENTLY on PostgreSQL when true.

Returns: Compiled DROP INDEX SQL statement.

### `compileRenameTableDdl`

```up
func compileRenameTableDdl(d: SqlDialect, oldName: str, newName: str) -> str
```

Compile a dialect-specific RENAME TABLE statement.

Parameters:
- `d`: Target SqlDialect.
- `oldName`: Existing table name.
- `newName`: New table name.

Returns: Compiled RENAME TABLE SQL statement.

### `compileSqliteTableRecreation`

```up
func compileSqliteTableRecreation(d: SqlDialect, beforeTbl: TableMeta, afterTbl: TableMeta) -> List<str>
```

Compile a SQLite / LibSQL 12-step table-recreation sequence to work around ALTER TABLE limitations.

Parameters:
- `d`: SQLite/LibSQL SqlDialect.
- `beforeTbl`: Original TableMeta.
- `afterTbl`: Desired TableMeta.

Returns: Ordered list of SQL statements recreating the table while preserving shared column data.

### `compileColumnOpDdl`

```up
func compileColumnOpDdl(op: SchemaDiffOp, diff: SchemaDiff, d: SqlDialect, dialectKind: int, upStmts: List<str>, downStmts: List<str>) -> nil
```

Emit UP and DOWN DDL statements for a column alteration operation (`AddColumn`, `DropColumn`, `AlterColumnType`, `AlterColumnNullable`, `AlterColumnDefault`).

### `compileConstraintOpDdl`

```up
func compileConstraintOpDdl(op: SchemaDiffOp, diff: SchemaDiff, d: SqlDialect, dialectKind: int, opts: DdlOptions, upStmts: List<str>, downStmts: List<str>) -> nil
```

Emit UP and DOWN DDL statements for index, foreign key, and check constraint diff operations.

### `compileDiffDdl`

```up
func compileDiffDdl(diff: SchemaDiff, dialectKind: int, opts: DdlOptions = DdlOptions()) -> DdlPlan
```

Compile a SchemaDiff into dialect-optimal UP and DOWN DDL statements, enforcing destructive safety guards.

Parameters:
- `diff`: SchemaDiff produced by `diffSchemaGraphs`.
- `dialectKind`: Target DialectKind enum value.
- `opts`: DdlOptions controlling safety guards and PostgreSQL index flags.

Returns: Compiled DdlPlan with UP/DOWN SQL lists and warnings.

<a id="migrations-introspect"></a>
## Live Introspection, .up Codegen & ERD Exporters

Live database schema introspection into SchemaGraph, idiomatic .up model reverse-engineering, and Mermaid/Graphviz DOT ERD exporters.

### `snakeToCamel`

```up
func snakeToCamel(snake: str, pascal: bool = false) -> str
```

Convert a snake_case table or column name into PascalCase (for model names) or camelCase (for field names).

Parameters:
- `snake`: Input snake_case string.
- `pascal`: True for PascalCase, false for camelCase.

Returns: Converted identifier string.

### `sqlTypeToUpType`

```up
func sqlTypeToUpType(sqlType: int, nullable: bool = false) -> str
```

Map a canonical SqlType back into an idiomatic `up` field type string.

Parameters:
- `sqlType`: SqlType enum discriminant.
- `nullable`: When true, appends "?" optional suffix.

Returns: `up` type string (for example "int", "str?", "Bytes").

### `introspectionTablesSql`

```up
func introspectionTablesSql(dialectKind: int) -> str
```

Return the dialect-specific SQL query used to list user tables via `information_schema` or system catalogs.

Parameters:
- `dialectKind`: DialectKind enum value.

Returns: Catalog introspection SQL string.

### `introspectDatabase`

```up
func introspectDatabase(db: Database, version: str = "introspected") -> SchemaGraph
```

Introspect a live Database (SQLite/LibSQL catalog PRAGMAs, MemoryDriver metadata, or SQL catalog queries) into a SchemaGraph.

Parameters:
- `db`: Live Database handle.
- `version`: Optional version tag for the returned SchemaGraph.

Returns: Normalized SchemaGraph representing the current database schema.

### `generateUpModels`

```up
func generateUpModels(graph: SchemaGraph) -> str
```

Reverse-engineer idiomatic `up` model classes with `@table`/`@column`/`@id`/`@foreignKey`/`@index` annotations and docstrings from a SchemaGraph.

Parameters:
- `graph`: SchemaGraph to render as `up` source code.

Returns: Valid `up` source code declaring all models in `graph`.

### `exportErdMermaid`

```up
func exportErdMermaid(graph: SchemaGraph) -> str
```

Export a SchemaGraph as a Mermaid Entity-Relationship Diagram (`erDiagram`).

Parameters:
- `graph`: SchemaGraph to visualize.

Returns: Mermaid `erDiagram` markup string.

### `exportErdDot`

```up
func exportErdDot(graph: SchemaGraph) -> str
```

Export a SchemaGraph as a Graphviz DOT Entity-Relationship Diagram (`digraph`).

Parameters:
- `graph`: SchemaGraph to visualize.

Returns: Graphviz DOT source string.

<a id="migrations-migrator"></a>
## Migrator, Distributed Lock, Dry-Run & Auto diffSchema

Versioned Migrator with SHA-256 tamper detection, distributed locking, dry-run SQL previews, rollback/squash, and auto diffSchema migration generation.

### `MIGRATIONS_TABLE`

```up
const MIGRATIONS_TABLE: str = "_up_orm_migrations"
```

Internal migration history table name managed by Migrator.

### `MIGRATION_LOCK_TABLE`

```up
const MIGRATION_LOCK_TABLE: str = "_up_orm_migration_lock"
```

Internal distributed migration lock lease table name managed by Migrator.

### `PG_ADVISORY_LOCK_KEY`

```up
const PG_ADVISORY_LOCK_KEY: int = 738192641
```

Advisory lock key hash used on PostgreSQL and CockroachDB.

### `Migration`

```up
class Migration
```

Declarative versioned database migration containing forward (`upSql`) and rollback (`downSql`) SQL statements.

Fields:
- `version: str`
- `name: str`
- `upSql: List<str>`
- `downSql: List<str>`
- `allowDestructive: bool`
- `version: str,`
- `name: str,`
- `upSql: List<str>,`

### `Migration.init`

```up
func Migration.init(version: str, name: str, upSql: List<str>, downSql: List<str> = List<str>(), allowDestructive: bool = false) -> Migration
```

Construct a versioned Migration.

Parameters:
- `version`: Monotonically sortable version identifier (for example "20260101_001").
- `name`: Short descriptive migration slug (for example "create_users").
- `upSql`: Ordered list of forward DDL/DML SQL statements.
- `downSql`: Ordered list of rollback DDL/DML SQL statements.
- `allowDestructive`: True when this migration explicitly permits destructive changes.

### `Migration.checksum`

```up
func Migration.checksum() -> str
```

Compute the canonical SHA-256 hex checksum of this migration's version, name, and UP SQL statements.

Returns: 64-character lowercase SHA-256 hex digest.

### `migrationFromPlan`

```up
func migrationFromPlan(version: str, name: str, plan: DdlPlan) -> Migration
```

Build a Migration directly from a compiled DdlPlan.

Parameters:
- `version`: Monotonic version identifier.
- `name`: Descriptive migration name.
- `plan`: Compiled DdlPlan from `compileDiffDdl`.

Returns: Ready-to-apply Migration.

### `AppliedMigration`

```up
class AppliedMigration
```

Record of a migration persisted in `_up_orm_migrations`.

Fields:
- `version: str`
- `name: str`
- `checksum: str`
- `appliedAt: int`
- `executionMs: int`

### `AppliedMigration.init`

```up
func AppliedMigration.init(version: str, name: str, checksum: str, appliedAt: int, executionMs: int) -> AppliedMigration
```

Create an AppliedMigration entry.

Parameters:
- `version`: Migration version identifier.
- `name`: Migration descriptive name.
- `checksum`: SHA-256 digest recorded at apply time.
- `appliedAt`: Epoch millisecond timestamp when applied.
- `executionMs`: Execution duration in milliseconds.

### `MigrationStatus`

```up
class MigrationStatus
```

Summary of applied, pending, and checksum-drifted migrations returned by `Migrator.status()`.

Fields:
- `applied: List<AppliedMigration>`
- `pending: List<Migration>`
- `drifted: List<str>`

### `MigrationStatus.init`

```up
func MigrationStatus.init(applied: List<AppliedMigration>, pending: List<Migration>, drifted: List<str>) -> MigrationStatus
```

Create a MigrationStatus snapshot.

Parameters:
- `applied`: Migrations currently recorded in `_up_orm_migrations`.
- `pending`: Migrations registered in code but not yet applied.
- `drifted`: Version IDs whose recorded checksum no longer matches current migration SQL.

### `MigrationStatus.isUpToDate`

```up
func MigrationStatus.isUpToDate() -> bool
```

Return true when all registered migrations are applied and zero checksum drift exists.

Returns: True when database schema is completely up to date and verified.

### `DryRunPreview`

```up
class DryRunPreview
```

Non-mutating `--dry-run` migration SQL preview reporting pending versions, SQL statements, and destructive change warnings.

Fields:
- `pendingVersions: List<str>`
- `statements: List<str>`
- `destructiveStatements: List<str>`
- `warnings: List<str>`
- `hasDestructive: bool`
- `pendingVersions: List<str>,`
- `statements: List<str>,`
- `destructiveStatements: List<str>,`
- `warnings: List<str>`

### `DryRunPreview.init`

```up
func DryRunPreview.init(pendingVersions: List<str>, statements: List<str>, destructiveStatements: List<str>, warnings: List<str>) -> DryRunPreview
```

Create a DryRunPreview summary.

Parameters:
- `pendingVersions`: Ordered pending migration version strings.
- `statements`: All pending UP SQL statements that would execute.
- `destructiveStatements`: Subset of SQL statements flagged as destructive.
- `warnings`: Human-readable destructive pre-warnings and Expand-Contract guidance.

### `DryRunPreview.format`

```up
func DryRunPreview.format() -> str
```

Format the `--dry-run` preview into readable SQL output with destructive annotations.

Returns: Formatted multi-line dry-run preview text.

### `migrationHistoryTableMeta`

```up
func migrationHistoryTableMeta() -> TableMeta
```

Build TableMeta for the internal `_up_orm_migrations` history table.

Returns: TableMeta for `_up_orm_migrations`.

### `migrationLockTableMeta`

```up
func migrationLockTableMeta() -> TableMeta
```

Build TableMeta for the internal `_up_orm_migration_lock` distributed lease table.

Returns: TableMeta for `_up_orm_migration_lock`.

### `MigrationLock`

```up
class MigrationLock
```

Distributed migration lock supporting PostgreSQL advisory locks, MySQL GET_LOCK, and lease-table eviction with stale-lock timeout.

Fields:
- `db: Database`
- `ownerId: str`
- `leaseMs: int`
- `acquired: bool`

### `MigrationLock.init`

```up
func MigrationLock.init(db: Database, ownerId: str = "uporm-runner", leaseMs: int = 30000) -> MigrationLock
```

Create a MigrationLock bound to a Database.

Parameters:
- `db`: Target Database.
- `ownerId`: Unique process/runner owner identifier.
- `leaseMs`: Lock lease TTL in milliseconds before considered stale (default 30000ms).

### `MigrationLock.nativeAcquireSql`

```up
func MigrationLock.nativeAcquireSql(dialectKind: int) -> str
```

Compile the dialect-native advisory lock acquire statement, or empty string when using lease-table locking.

Parameters:
- `dialectKind`: DialectKind enum value.

Returns: Advisory lock SQL statement or "".

### `MigrationLock.nativeReleaseSql`

```up
func MigrationLock.nativeReleaseSql(dialectKind: int) -> str
```

Compile the dialect-native advisory lock release statement, or empty string when using lease-table locking.

Parameters:
- `dialectKind`: DialectKind enum value.

Returns: Advisory unlock SQL statement or "".

### `MigrationLock.acquire`

```up
func MigrationLock.acquire() -> nil
```

Acquire the migration lock, automatically evicting expired stale leases and throwing MigrationError if currently held.

### `MigrationLock.release`

```up
func MigrationLock.release() -> nil
```

Release the migration lock if currently acquired.

### `MigrationLock.close`

```up
func MigrationLock.close() -> nil
```

RAII cleanup invoked automatically by `with lock as lk { ... }`.

### `sortMigrations`

```up
func sortMigrations(items: List<Migration>) -> List<Migration>
```

Sort migrations deterministically by version string ascending.

Parameters:
- `items`: Input migrations list.

Returns: Sorted copy.

### `Migrator`

```up
class Migrator
```

Versioned database migration runner with SHA-256 integrity checks, locking, rollback, squash, introspection, and ERD export.

Fields:
- `db: Database`
- `migrations: List<Migration>`
- `ownerId: str`
- `leaseMs: int`
- `db: Database,`

### `Migrator.init`

```up
func Migrator.init(db: Database, migrations: List<Migration> = List<Migration>(), ownerId: str = "uporm-migrator", leaseMs: int = 30000) -> Migrator
```

Construct a Migrator bound to a Database and ordered list of Migrations.

Parameters:
- `db`: Target Database.
- `migrations`: Registered Migration definitions (automatically sorted by version).
- `ownerId`: Lock owner identifier for distributed locking.
- `leaseMs`: Stale lock timeout in milliseconds (default 30000).

### `Migrator.add`

```up
func Migrator.add(m: Migration) -> Migrator
```

Register an additional Migration and maintain deterministic version ordering.

Parameters:
- `m`: Migration to register.

Returns: Self Migrator for chaining.

### `Migrator.ensureTables`

```up
func Migrator.ensureTables() -> nil
```

Ensure internal `_up_orm_migrations` and `_up_orm_migration_lock` tables exist.

### `Migrator.loadApplied`

```up
func Migrator.loadApplied() -> List<AppliedMigration>
```

Load all applied migration rows from `_up_orm_migrations` ordered by version ascending.

Returns: List of AppliedMigration records.

### `Migrator.status`

```up
func Migrator.status() -> MigrationStatus
```

Inspect applied, pending, and checksum-drifted migrations without mutating the database.

Returns: MigrationStatus summary.

### `Migrator.verify`

```up
func Migrator.verify() -> bool
```

Verify SHA-256 checksum integrity for all applied migrations, throwing MigrationError immediately on tampering.

Returns: True when every applied migration matches its registered checksum.

### `Migrator.plan`

```up
func Migrator.plan() -> List<str>
```

Preview all SQL statements that `migrateUp()` would execute without mutating the database.

Returns: Flat list of pending UP SQL statements.

### `Migrator.dryRun`

```up
func Migrator.dryRun() -> DryRunPreview
```

Build a complete `--dry-run` SQL preview with destructive-change detection and Expand-Contract warnings without mutating the database.

Returns: DryRunPreview containing pending versions, statements, and warnings.

### `Migrator.migrateUpSafe`

```up
func Migrator.migrateUpSafe(allowDestructive: bool = false, dryRun: bool = false) -> DryRunPreview
```

Safely preview or apply pending migrations, blocking destructive SQL unless `allowDestructive` is true or `dryRun` is requested.

Parameters:
- `allowDestructive`: Permit destructive SQL operations when true (default false).
- `dryRun`: When true, return the SQL preview without executing any statements.

Returns: DryRunPreview describing the pending migration plan.

### `Migrator.execStatement`

```up
func Migrator.execStatement(sql: str) -> nil
```

Execute a single DDL/DML migration statement against the underlying database.

### `Migrator.migrateUp`

```up
func Migrator.migrateUp() -> List<AppliedMigration>
```

Apply all pending migrations under a distributed migration lock after verifying existing checksums.

Returns: List of newly AppliedMigration records.

### `Migrator.migrateDown`

```up
func Migrator.migrateDown(steps: int = 1) -> List<str>
```

Roll back the most recently applied `steps` migrations under a distributed migration lock.

Parameters:
- `steps`: Number of applied migrations to revert (default 1).

Returns: List of reverted migration version strings in rollback order.

### `Migrator.migrateTo`

```up
func Migrator.migrateTo(targetVersion: str) -> List<str>
```

Migrate forward or backward to an exact target migration version.

Parameters:
- `targetVersion`: Desired version string (use "" to roll back all migrations).

Returns: List of applied or reverted version identifiers.

### `Migrator.reset`

```up
func Migrator.reset() -> int
```

Roll back all applied migrations and return the count of reverted migrations.

Returns: Number of migrations rolled back.

### `Migrator.squash`

```up
func Migrator.squash(newVersion: str, newName: str) -> Migration
```

Squash all registered migrations into a single consolidated Migration with reversed DOWN statements.

Parameters:
- `newVersion`: Version identifier for the squashed migration.
- `newName`: Descriptive name for the squashed migration.

Returns: Single squashed Migration combining all UP statements in order and DOWN statements in reverse order.

### `Migrator.diff`

```up
func Migrator.diff(target: SchemaGraph, opts: DdlOptions = DdlOptions()) -> DdlPlan
```

Compute a compiled DdlPlan comparing the live introspected database schema against a desired target SchemaGraph.

Parameters:
- `target`: Desired SchemaGraph.
- `opts`: DdlOptions controlling destructive safety and dialect flags.

Returns: Compiled DdlPlan for the active Database dialect.

### `Migrator.diffSchema`

```up
func Migrator.diffSchema(version: str, name: str, opts: DdlOptions = DdlOptions()) -> Migration
```

Introspect the live database, diff against the Database's registered model schemas, and generate an executable UP/DOWN Migration.

Parameters:
- `version`: Monotonic version identifier for the generated migration.
- `name`: Descriptive migration name.
- `opts`: DdlOptions controlling destructive safety guards and dialect index flags.

Returns: Auto-generated Migration containing compiled UP and DOWN SQL statements.

### `Migrator.introspect`

```up
func Migrator.introspect() -> SchemaGraph
```

Introspect the live database and return a normalized SchemaGraph.

Returns: Introspected SchemaGraph.

### `diffSchema`

```up
func diffSchema(db: Database, version: str, name: str, opts: DdlOptions = DdlOptions()) -> Migration
```

Compare a live Database's introspected schema against its registered TableMeta models and generate a dialect-optimal UP/DOWN Migration.

Parameters:
- `db`: Live Database with registered target models in `db.schema`.
- `version`: Monotonic version identifier for the generated migration.
- `name`: Descriptive migration slug.
- `opts`: DdlOptions controlling destructive safety guards and dialect options.

Returns: Ready-to-apply Migration with compiled UP and DOWN DDL statements.

<a id="testing-toolkit"></a>
## Testing Toolkit (Sandbox, Factories, QuerySpy, Faults)

Zero-setup inMemoryDb, IsolatedTx rollback sandbox, deterministic ModelFactory/Seeder/Fixtures, QuerySpy + N+1 detector, Fault Injection, and Migration Roundtrip tester.

### `inMemoryDb`

```up
func inMemoryDb(useSqlite: bool = true, tables: List<TableMeta> = List<TableMeta>(), strictLazyMode: bool = true) -> Database
```

Open a fast zero-setup test Database (SQLite `:memory:` when available and requested, else pure-`up` MemoryDriver), automatically registering and syncing all supplied TableMeta schemas.

Parameters:
- `useSqlite`: Prefer native SQLite `:memory:` when available (default true).
- `tables`: Optional list of TableMeta schemas to register and create immediately.
- `strictLazyMode`: Enable Strict Mode N+1 lazy-load guard (default true).

Returns: Ready-to-use test Database instance.

### `memoryOnlyDb`

```up
func memoryOnlyDb(tables: List<TableMeta> = List<TableMeta>(), strictLazyMode: bool = true) -> Database
```

Open a pure-`up` zero-dependency In-Memory test Database and auto-sync all supplied tables.

Parameters:
- `tables`: Optional list of TableMeta schemas to register and create.
- `strictLazyMode`: Enable Strict Mode N+1 guard (default true).

Returns: Ready-to-use MemoryDriver Database instance.

### `IsolatedTx`

```up
class IsolatedTx
```

Transaction-per-test RAII sandbox (`with isolatedTx(db) as tx { ... }`) that ALWAYS rolls back on scope exit or exception, guaranteeing 0% state pollution between tests.

Fields:
- `db: Database`
- `useSavepoint: bool`
- `spName: str`
- `closed: bool`

### `IsolatedTx.init`

```up
func IsolatedTx.init(db: Database, isolation: int = IsolationLevel.ReadCommitted) -> IsolatedTx
```

Begin an isolated rollback-only transaction or nested savepoint on `db`.

Parameters:
- `db`: Target Database.
- `isolation`: IsolationLevel when starting a top-level transaction.

### `IsolatedTx.rollback`

```up
func IsolatedTx.rollback() -> nil
```

Unconditionally roll back all mutations performed within the test sandbox.

### `IsolatedTx.close`

```up
func IsolatedTx.close() -> nil
```

RAII cleanup invoked automatically on `with` exit or thrown exception.

### `isolatedTx`

```up
func isolatedTx(db: Database, isolation: int = IsolationLevel.ReadCommitted) -> IsolatedTx
```

Create an IsolatedTx RAII sandbox for zero-contamination transaction-per-test execution.

Parameters:
- `db`: Target Database.
- `isolation`: IsolationLevel (default ReadCommitted).

Returns: Active IsolatedTx guard.

### `DeterministicRng`

```up
class DeterministicRng
```

Deterministic linear-congruential PRNG for reproducible test factories and fuzzing.

Fields:
- `state: int`

### `DeterministicRng.init`

```up
func DeterministicRng.init(seed: int = 42) -> DeterministicRng
```

Initialize a DeterministicRng with a fixed seed.

Parameters:
- `seed`: Non-zero integer seed (default 42).

### `DeterministicRng.nextInt`

```up
func DeterministicRng.nextInt() -> int
```

Advance state and return a non-negative 31-bit pseudo-random integer.

Returns: Deterministic pseudo-random integer in `[0, 2147483647)`.

### `DeterministicRng.nextRange`

```up
func DeterministicRng.nextRange(minVal: int, maxVal: int) -> int
```

Return a deterministic integer in `[minVal, maxVal]` inclusive.

Parameters:
- `minVal`: Lower bound.
- `maxVal`: Upper bound.

Returns: Pseudo-random integer in range.

### `DeterministicRng.nextFloat`

```up
func DeterministicRng.nextFloat() -> float
```

Return a deterministic floating-point number in `[0.0, 1.0)`.

Returns: Pseudo-random float.

### `DeterministicRng.pickStr`

```up
func DeterministicRng.pickStr(items: List<str>) -> str
```

Pick a deterministic element from a non-empty string list.

Parameters:
- `items`: Candidate string choices.

Returns: Selected element (or "" if empty).

### `DeterministicRng.nextEmail`

```up
func DeterministicRng.nextEmail(domain: str = "example.test") -> str
```

Generate a deterministic synthetic email address.

Parameters:
- `domain`: Email domain suffix (default "example.test").

Returns: Email string.

### `DeterministicRng.nextUuid`

```up
func DeterministicRng.nextUuid() -> str
```

Generate a deterministic canonical UUID v4-shaped string.

Returns: UUID string (`xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx`).

### `FactoryParentLink`

```up
class FactoryParentLink
```

Parent relation specification attached to a ModelFactory for automatic associated-record creation.

Fields:
- `fkCol: str`
- `parentTable: str`
- `defaults: Map<str, SqlValue>`
- `sequences: Map<str, str>`
- `seqCounter: int`

### `FactoryParentLink.init`

```up
func FactoryParentLink.init(fkCol: str, parentTable: str, defaults: Map<str, SqlValue>, sequences: Map<str, str>) -> FactoryParentLink
```

Link a foreign key column to a parent table factory template.

Parameters:
- `fkCol`: Local foreign key column name (for example "user_id").
- `parentTable`: Target parent SQL table name.
- `defaults`: Default parent column values.
- `sequences`: Parent sequence prefixes keyed by column name.

### `FactoryParentLink.createParent`

```up
func FactoryParentLink.createParent(db: Database) -> int
```

Insert one parent row into `db` and return its generated primary key ID.

Parameters:
- `db`: Target Database.

Returns: Inserted parent primary key ID.

### `ModelFactory`

```up
class ModelFactory
```

Deterministic model factory supporting defaults, sequential values, overrides, parent auto-creation, and bulk `createMany(n)`.

Fields:
- `table: str`
- `rng: DeterministicRng`
- `seqCounter: int`
- `defaults: Map<str, SqlValue>`
- `sequences: Map<str, str>`
- `overrides: Map<str, SqlValue>`
- `parents: List<FactoryParentLink>`

### `ModelFactory.init`

```up
func ModelFactory.init(table: str, seed: int = 42) -> ModelFactory
```

Create a ModelFactory targeting `table` with a deterministic RNG seed.

Parameters:
- `table`: Target SQL table name.
- `seed`: Deterministic RNG seed (default 42).

### `ModelFactory.withSeed`

```up
func ModelFactory.withSeed(seed: int) -> ModelFactory
```

Reset the deterministic seed and sequence counter and return self.

Parameters:
- `seed`: New integer seed.

Returns: Self ModelFactory.

### `ModelFactory.withDefault`

```up
func ModelFactory.withDefault(colName: str, val: SqlValue) -> ModelFactory
```

Define a static default column value and return self.

Parameters:
- `colName`: Column name.
- `val`: Default SqlValue.

Returns: Self ModelFactory.

### `ModelFactory.withSequence`

```up
func ModelFactory.withSequence(colName: str, prefix: str) -> ModelFactory
```

Define a monotonically numbered string column (`prefix + sequenceNumber`) and return self.

Parameters:
- `colName`: Column name.
- `prefix`: Value prefix (for example "user_").

Returns: Self ModelFactory.

### `ModelFactory.withParent`

```up
func ModelFactory.withParent(fkCol: str, parent: ModelFactory) -> ModelFactory
```

Attach a parent ModelFactory so creating this model automatically creates its parent record when `fkCol` is unset.

Parameters:
- `fkCol`: Foreign key column name on this table.
- `parent`: Parent ModelFactory.

Returns: Self ModelFactory.

### `ModelFactory.withOverrides`

```up
func ModelFactory.withOverrides(extra: Map<str, SqlValue>) -> ModelFactory
```

Merge explicit column overrides for subsequent builds/creates and return self.

Parameters:
- `extra`: Map of override column values.

Returns: Self ModelFactory.

### `ModelFactory.clearOverrides`

```up
func ModelFactory.clearOverrides() -> ModelFactory
```

Clear all active column overrides and return self.

Returns: Self ModelFactory.

### `ModelFactory.build`

```up
func ModelFactory.build(extra: Map<str, SqlValue> = Map<str, SqlValue>()) -> Map<str, SqlValue>
```

Build an in-memory row value map without inserting into a database.

Parameters:
- `extra`: Optional per-call overrides.

Returns: Populated Map<str, SqlValue>.

### `ModelFactory.create`

```up
func ModelFactory.create(db: Database, extra: Map<str, SqlValue> = Map<str, SqlValue>()) -> int
```

Insert one generated row (auto-creating linked parent rows when needed) and return the generated primary key ID.

Parameters:
- `db`: Target Database.
- `extra`: Optional per-call overrides.

Returns: Inserted primary key ID (or 0 if non-auto-increment).

### `ModelFactory.createMany`

```up
func ModelFactory.createMany(db: Database, count: int, extra: Map<str, SqlValue> = Map<str, SqlValue>()) -> List<int>
```

Insert `count` generated rows and return their inserted primary key IDs.

Parameters:
- `db`: Target Database.
- `count`: Number of rows to create.
- `extra`: Optional overrides applied to every row.

Returns: List of inserted primary key IDs.

### `SeedStep`

```up
class SeedStep
```

Single named seed step containing a target table and list of rows.

Fields:
- `name: str`
- `table: str`
- `rows: List<Map<str, SqlValue>>`

### `SeedStep.init`

```up
func SeedStep.init(name: str, table: str, rows: List<Map<str, SqlValue>>) -> SeedStep
```

Create a SeedStep.

Parameters:
- `name`: Descriptive step label.
- `table`: Target SQL table name.
- `rows`: Rows to insert during seeding.

### `jsonNodeToSqlValue`

```up
func jsonNodeToSqlValue(j: Json) -> SqlValue
```

Convert a parsed Json node into a typed SqlValue for fixture loading.

Parameters:
- `j`: Json node.

Returns: Equivalent SqlValue.

### `Seeder`

```up
class Seeder
```

Ordered database seeder and JSON fixture loader pipeline for deterministic test setup.

Fields:
- `steps: List<SeedStep>`

### `Seeder.init`

```up
func Seeder.init() -> Seeder
```

Create an empty Seeder pipeline.

### `Seeder.addStep`

```up
func Seeder.addStep(name: str, table: str, rows: List<Map<str, SqlValue>>) -> Seeder
```

Append an explicit seed step and return self for chaining.

Parameters:
- `name`: Step label.
- `table`: Target SQL table name.
- `rows`: List of row maps.

Returns: Self Seeder.

### `Seeder.loadJsonFixtures`

```up
func Seeder.loadJsonFixtures(fixtureJson: str) -> Seeder
```

Parse a JSON fixture document (`[{"table": "users", "rows": [{...}]}]`) and append its steps.

Parameters:
- `fixtureJson`: JSON string containing an array of `{table, rows}` objects.

Returns: Self Seeder.

### `Seeder.run`

```up
func Seeder.run(db: Database) -> int
```

Execute all seed steps sequentially against `db` and return total rows inserted.

Parameters:
- `db`: Target Database.

Returns: Total inserted row count across all steps.

### `normalizeSqlPattern`

```up
func normalizeSqlPattern(sql: str) -> str
```

Normalize a SQL statement into a structural fingerprint for N+1 query pattern detection.

Parameters:
- `sql`: Raw executed SQL statement.

Returns: Normalized SQL pattern with collapsed whitespace and uniform placeholder markers.

### `QuerySpy`

```up
class QuerySpy
```

Scoped query spy (`with spy(db) as s { ... }`) capturing SQL statements, bound parameters, latencies, and enforcing N+1 / parameterization assertions.

Fields:
- `db: Database`
- `startIndex: int`
- `prevEnabled: bool`
- `closed: bool`

### `QuerySpy.init`

```up
func QuerySpy.init(db: Database) -> QuerySpy
```

Attach a QuerySpy to a Database, recording all queries executed from this point onward.

Parameters:
- `db`: Target Database.

### `QuerySpy.records`

```up
func QuerySpy.records() -> List<QueryLogEntry>
```

Return all QueryLogEntry items captured since this spy was created.

Returns: List of captured QueryLogEntry records.

### `QuerySpy.count`

```up
func QuerySpy.count() -> int
```

Return the number of captured SQL statements.

Returns: Query count.

### `QuerySpy.totalDurationUs`

```up
func QuerySpy.totalDurationUs() -> int
```

Return cumulative execution latency in microseconds across all captured statements.

Returns: Total latency in microseconds.

### `QuerySpy.expectQueryCount`

```up
func QuerySpy.expectQueryCount(expected: int) -> nil
```

Assert that exactly `expected` SQL statements were executed.

Parameters:
- `expected`: Exact expected query count.

### `QuerySpy.expectMaxQueries`

```up
func QuerySpy.expectMaxQueries(maxAllowed: int) -> nil
```

Assert that at most `maxAllowed` SQL statements were executed.

Parameters:
- `maxAllowed`: Maximum allowed query count.

### `QuerySpy.expectSqlContains`

```up
func QuerySpy.expectSqlContains(substr: str) -> nil
```

Assert that at least one captured SQL statement contains `substr`.

Parameters:
- `substr`: Expected SQL substring.

### `QuerySpy.expectParameterized`

```up
func QuerySpy.expectParameterized() -> nil
```

Assert that all captured SELECT/UPDATE/DELETE statements with WHERE clauses use parameterized placeholders rather than inline string literals.

### `QuerySpy.expectNoNPlusOne`

```up
func QuerySpy.expectNoNPlusOne(threshold: int = 3) -> nil
```

Assert that no N+1 query pattern occurred (no identical SELECT query shape repeated >= `threshold` times).

Parameters:
- `threshold`: Minimum repeat count considered an N+1 violation (default 3).

### `QuerySpy.expectMaxLatencyMs`

```up
func QuerySpy.expectMaxLatencyMs(maxMs: int) -> nil
```

Assert that no single captured query exceeded `maxMs` milliseconds.

Parameters:
- `maxMs`: Maximum allowed per-query latency in milliseconds.

### `QuerySpy.close`

```up
func QuerySpy.close() -> nil
```

Detach this spy and restore the previous logger enabled flag (called automatically by `with`).

### `spy`

```up
func spy(db: Database) -> QuerySpy
```

Attach a RAII QuerySpy to `db` (`with spy(db) as s { ... }`).

Parameters:
- `db`: Target Database.

Returns: Active QuerySpy instance.

### `DbErrorKind`

```up
enum DbErrorKind
```

Synthetic database error categories supported by `injectError`.

### `injectError`

```up
func injectError(db: Database, kind: int, times: int = 1) -> nil
```

Inject a synthetic transient database fault into `db` for the next `times` operations, automatically recovering afterward.

Parameters:
- `db`: Target Database.
- `kind`: DbErrorKind enum variant.
- `times`: Number of consecutive operations that should fail (default 1).

### `assertMigrationRoundtrip`

```up
func assertMigrationRoundtrip(db: Database, migrations: List<Migration>) -> int
```

Assert a complete migration roundtrip (`migrateUp -> verify -> migrateDown(all) -> migrateUp -> verify`) succeeds cleanly on `db`.

Parameters:
- `db`: Target Database.
- `migrations`: Ordered list of Migration definitions to verify.

Returns: Number of migrations verified in the roundtrip.

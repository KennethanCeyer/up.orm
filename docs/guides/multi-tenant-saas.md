# Multi-Tenant SaaS Patterns

Multi-tenant backends need four guarantees simultaneously: strong tenant isolation (composite keys), field-level encryption at rest (`@encrypted`), optimistic concurrency (`@version`), and predictable pagination under concurrent inserts (keyset/cursor pagination). `up.orm` provides all four as first-class primitives.

## Architecture Overview

1. **Transparent AEAD encryption (`@encrypted`)**: Passing an `encryptionKey` to `dbSqlite(...)` / `dbPostgres(...)` seals `@encrypted` string columns with ChaCha20-Poly1305 AEAD bound to `table.column` AAD (`enc:v1:<nonce>:<ciphertext>`), preventing ciphertext swaps across columns or tables.
2. **Optimistic locking (`@version`)**: Passing `expectedVersion` to `db.update(...)` appends `WHERE id = ? AND version = ?` and atomically increments `version = version + 1`, throwing `OptimisticLockError` on concurrent modification. Wrap critical updates in `db.withRetry(3, ...)` to automatically re-read and retry.
3. **Soft deletes (`@softDelete`)**: `db.delete(...)` sets `deleted_at` without physically removing rows, `db.query(...)` hides soft-deleted rows automatically, and `db.restore(...)` recovers them.
4. **Keyset (cursor) pagination**: `.afterCursor("id", lastId, pageSize)` executes an O(log N) index seek (`WHERE id > ? ORDER BY id ASC LIMIT pageSize`) instead of an O(N) `OFFSET` scan.

## Complete Runnable Example

```up
import {
    ColumnMeta,
    SqlType,
    SqlValue,
    TableMeta,
    col,
    dbSqlite,
    sqlInt,
    sqlStr
} from up.orm

func main() {
    secrets = TableMeta("TenantSecret", "tenant_secrets")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("tenantId", "tenant_id", SqlType.Int64, false))
        .addColumn(ColumnMeta("apiToken", "api_token", SqlType.Str, false).encrypted())
        .addColumn(ColumnMeta("version", "version", SqlType.Int64, false).versioned())
        .addColumn(ColumnMeta("deletedAt", "deleted_at", SqlType.TimestampTz, true).softDelete())

    with dbSqlite(":memory:", encryptionKey = "tenant-master-key-32-bytes-demo!") as db {
        db.createTable(secrets, true)

        row = Map<str, SqlValue>()
        row["tenant_id"] = sqlInt(42)
        row["api_token"] = sqlStr("sk_live_987654321")
        id = db.insert("tenant_secrets", row).lastInsertId

        # Raw column stores authenticated ciphertext, ORM query decrypts transparently
        rawCipher = db.rawQuery("SELECT api_token FROM tenant_secrets WHERE id = ?", [sqlInt(id)]).one().at(0).asStr()
        decrypted = db.query("tenant_secrets").filter(col("id").eqInt(id)).one().getStr("api_token")
        print("Encrypted prefix:", rawCipher.startsWith("enc:v1:"), "| Decrypted:", decrypted)

        # Optimistic locking blocks stale writes
        patch = Map<str, SqlValue>()
        patch["api_token"] = sqlStr("sk_live_rotated")
        _ = db.update("tenant_secrets", sqlInt(id), patch, 1)

        staleBlocked = false
        try {
            _ = db.update("tenant_secrets", sqlInt(id), patch, 1)
        } catch e {
            staleBlocked = e.message().contains("OptimisticLockError")
        }
        print("Stale write blocked:", staleBlocked)

        # Soft delete + restore lifecycle
        _ = db.delete("tenant_secrets", sqlInt(id))
        print("Active after softDelete:", db.query("tenant_secrets").count())
        _ = db.restore("tenant_secrets", sqlInt(id))
        print("Active after restore:", db.query("tenant_secrets").count())
    }
}
```

## Running the Full Multi-Tenant Example

```bash
up run -O3 examples/multi_tenant_saas.up
```

Expected output:

```text
Ciphertext prefix: enc:v1:dcfac | Decrypted: confidential-token-1
Optimistic lock blocked stale write: true
Soft-deleted count: 4 | Restored count: 5
Keyset page1 rows: 2 | page2 starts at id: 3
```

## Security & Operations Checklist

- **Redact sensitive logs**: Enable `db.setMaskSensitiveParams(true)` (default on) and add custom columns via `db.addSensitiveField("api_token")` so query logs emit `[REDACTED]` instead of raw secrets.
- **Composite tenant keys**: For strict tenant boundaries, model composite primary keys with `.compositePrimaryKey(["tenant_id", "sku"])` and composite foreign keys with `.addCompositeForeignKey(...)`.
- **Key rotation**: Store a key version or migrate encrypted columns in bounded chunks using `db.query("tenant_secrets").orderBy("id").eachChunk(200, ...)`.

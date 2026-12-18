# Multi-Tenant SaaS Security and Keyset Pagination

Combine transparent `@encrypted` ChaCha20-Poly1305 AEAD fields, `@version` optimistic locking, `@softDelete` audit retention, and index-friendly keyset cursor pagination (`afterCursor`).

Runnable source: [examples/multi_tenant_saas.up](../../examples/multi_tenant_saas.up).

## Run Locally

```bash
up run -O2 examples/multi_tenant_saas.up
```

## Highlights

- Pass a 32-byte key to `dbSqlite(path, PoolConfig(), encKey)` or `dbMemory(PoolConfig(), encKey)` to encrypt `@encrypted` columns before persistence and decrypt transparently on ORM queries.
- Pass `expectedVersion` to `db.update(table, pk, values, expectedVersion)` so concurrent stale writes raise `OptimisticLockError`.
- Calling `db.delete(table, pk)` on a `@softDelete` table writes `deleted_at` instead of removing the row, and `db.restore(table, pk)` clears it.
- Use `.afterCursor("id", lastId, pageSize, false)` instead of `OFFSET` for constant-time pagination over large tenant tables.

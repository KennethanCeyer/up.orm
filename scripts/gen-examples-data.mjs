#!/usr/bin/env node
/**
 * Generate website/src/data/examples.upx from the 7 runnable programs in examples/*.up.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outPath = path.join(repoRoot, "website", "src", "data", "examples.upx");

const EXAMPLES = [
  {
    id: "quickstart",
    name: "Quick Start & Native upquery Pushdown",
    category: "Core ORM",
    file: "examples/quickstart.up",
    summary: "Declare @table models with compile-time reflection, run a native @upqueryProvider JOIN + GROUP BY + HAVING SQL pushdown, and preload relations with zero N+1 queries.",
    output: [
      "Driver: sqlite3 | Top customer: Alice | Spend: 1250 | Orders: 2",
      "Compiled SQL: SELECT \"u\".\"user_name\", SUM(\"o\".\"total\"), COUNT(*) FROM \"users\" AS \"u\" INNER JOIN \"orders\" AS \"o\" ON \"u\".\"id\" = \"o\".\"user_id\" WHERE \"u\".\"active\" = ? AND \"u\".\"deleted_at\" IS NULL GROUP BY \"u\".\"user_name\" HAVING SUM(\"o\".\"total\") > ? ORDER BY SUM(\"o\".\"total\") DESC LIMIT 10",
      "Preloaded orders for Alice = 2"
    ].join("\n")
  },
  {
    id: "ecommerce-upquery",
    name: "E-Commerce Analytics & SQL vs Memory Parity",
    category: "upquery",
    file: "examples/ecommerce_upquery.up",
    summary: "3-way JOIN + GROUP BY + HAVING + multi-column ORDER BY executed via native upquery SQL pushdown on SQLite 3 and cross-verified row-for-row against in-memory List<T> upquery.",
    output: [
      "SQL pushdown rows: 2 | In-memory parity rows: 2",
      "  Alice orders= 2 total= 1550",
      "  Bob orders= 1 total= 1200"
    ].join("\n")
  },
  {
    id: "multi-tenant-saas",
    name: "Multi-Tenant SaaS (AEAD, @version, Soft Delete, Keyset)",
    category: "Security & Scale",
    file: "examples/multi_tenant_saas.up",
    summary: "Transparent ChaCha20-Poly1305 @encrypted fields, @version optimistic concurrency control, @softDelete + restore lifecycle, and O(log N) keyset cursor pagination.",
    output: [
      "Ciphertext prefix: enc:v1:dcfac | Decrypted: confidential-token-1",
      "Optimistic lock blocked stale write: true",
      "Soft-deleted count: 4 | Restored count: 5",
      "Keyset page1 rows: 2 | page2 starts at id: 3"
    ].join("\n")
  },
  {
    id: "migrations-workflow",
    name: "Schema Diff, Safety Guards, Introspect & ERD",
    category: "Migrations",
    file: "examples/migrations_workflow.up",
    summary: "Diff two SchemaGraph versions, enforce destructive guards with Expand-Contract guidance, run versioned SQLite migrations, introspect live tables, generate .up models, and export Mermaid/DOT ERDs.",
    output: [
      "Destructive safety guard blocked DROP COLUMN: true",
      "Applied migrations: 2 | Total applied: 2 | Pending: 0",
      "PostgreSQL UP DDL count: 2 | SQLite UP DDL count: 6",
      "Introspected tables: 2 | Generated .up lines: 28",
      "Mermaid ERD starts with: erDiagram | DOT starts with: digraph up_orm_erd {"
    ].join("\n")
  },
  {
    id: "testing-cookbook",
    name: "Testing Toolkit (Sandbox, Factories, QuerySpy, Faults)",
    category: "Testing",
    file: "examples/testing_cookbook.up",
    summary: "Zero-setup inMemoryDb, transaction-per-test isolatedTx rollback sandbox, seeded ModelFactory, QuerySpy N+1 assertions, deterministic deadlock fault injection, and migration roundtrip verification.",
    output: [
      "Seeded users: 3",
      "Count after isolatedTx rollback: 3",
      "QuerySpy verified 3 rows in 1 parameterized query",
      "Fault injected deadlock caught: true | Recovered count: 3",
      "Migration roundtrip: PASS"
    ].join("\n")
  },
  {
    id: "multi-db-dialects",
    name: "10-Dialect SQL & Upsert Compilation Matrix",
    category: "Multi-DB",
    file: "examples/multi_db_dialects.up",
    summary: "Compile one QueryBuilder SELECT + STRING_AGG + ILIKE + FOR UPDATE SKIP LOCKED and one UPSERT cleanly across PostgreSQL, SQLite, MySQL, MariaDB, MSSQL, Oracle, DuckDB, CockroachDB, LibSQL, and Memory.",
    output: [
      "[postgres]",
      "  SELECT: SELECT \"u\".\"id\", STRING_AGG(\"u\".\"name\", $1) AS \"names\" FROM \"users\" AS \"u\" WHERE \"u\".\"email\" ILIKE $2 GROUP BY \"u\".\"id\" HAVING COUNT(*) > $3 ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20 FOR UPDATE SKIP LOCKED",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES ($1, $2) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\"",
      "[sqlite]",
      "  SELECT: SELECT \"u\".\"id\", GROUP_CONCAT(\"u\".\"name\", ?) AS \"names\" FROM \"users\" AS \"u\" WHERE LOWER(\"u\".\"email\") LIKE LOWER(?) GROUP BY \"u\".\"id\" HAVING COUNT(*) > ? ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES (?, ?) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\"",
      "[mysql]",
      "  SELECT: SELECT `u`.`id`, GROUP_CONCAT(`u`.`name` SEPARATOR ?) AS `names` FROM `users` AS `u` WHERE LOWER(`u`.`email`) LIKE LOWER(?) GROUP BY `u`.`id` HAVING COUNT(*) > ? ORDER BY `u`.`id` DESC LIMIT 10 OFFSET 20 FOR UPDATE SKIP LOCKED",
      "  UPSERT: INSERT INTO `users` (`email`, `name`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `name` = VALUES(`name`)",
      "[mariadb]",
      "  SELECT: SELECT `u`.`id`, GROUP_CONCAT(`u`.`name` SEPARATOR ?) AS `names` FROM `users` AS `u` WHERE LOWER(`u`.`email`) LIKE LOWER(?) GROUP BY `u`.`id` HAVING COUNT(*) > ? ORDER BY `u`.`id` DESC LIMIT 10 OFFSET 20 FOR UPDATE SKIP LOCKED",
      "  UPSERT: INSERT INTO `users` (`email`, `name`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `name` = VALUES(`name`)",
      "[mssql]",
      "  SELECT: SELECT [u].[id], STRING_AGG([u].[name], @p1) AS [names] FROM [users] AS [u] WITH (UPDLOCK, ROWLOCK, READPAST) WHERE LOWER([u].[email]) LIKE LOWER(@p2) GROUP BY [u].[id] HAVING COUNT(*) > @p3 ORDER BY [u].[id] DESC OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY",
      "  UPSERT: MERGE INTO [users] AS t USING (SELECT @p1 AS [email], @p2 AS [name]) AS s ON (t.[email] = s.[email]) WHEN MATCHED THEN UPDATE SET t.[name] = s.[name] WHEN NOT MATCHED THEN INSERT ([email], [name]) VALUES (s.[email], s.[name]);",
      "[oracle]",
      "  SELECT: SELECT \"u\".\"id\", LISTAGG(\"u\".\"name\", :1) WITHIN GROUP (ORDER BY \"u\".\"name\") AS \"names\" FROM \"users\" AS \"u\" WHERE LOWER(\"u\".\"email\") LIKE LOWER(:2) GROUP BY \"u\".\"id\" HAVING COUNT(*) > :3 ORDER BY \"u\".\"id\" DESC OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY FOR UPDATE SKIP LOCKED",
      "  UPSERT: MERGE INTO \"users\" AS t USING (SELECT :1 AS \"email\", :2 AS \"name\" FROM DUAL) AS s ON (t.\"email\" = s.\"email\") WHEN MATCHED THEN UPDATE SET t.\"name\" = s.\"name\" WHEN NOT MATCHED THEN INSERT (\"email\", \"name\") VALUES (s.\"email\", s.\"name\");",
      "[duckdb]",
      "  SELECT: SELECT \"u\".\"id\", STRING_AGG(\"u\".\"name\", ?) AS \"names\" FROM \"users\" AS \"u\" WHERE \"u\".\"email\" ILIKE ? GROUP BY \"u\".\"id\" HAVING COUNT(*) > ? ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES (?, ?) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\"",
      "[cockroachdb]",
      "  SELECT: SELECT \"u\".\"id\", STRING_AGG(\"u\".\"name\", $1) AS \"names\" FROM \"users\" AS \"u\" WHERE \"u\".\"email\" ILIKE $2 GROUP BY \"u\".\"id\" HAVING COUNT(*) > $3 ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20 FOR UPDATE SKIP LOCKED",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES ($1, $2) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\"",
      "[libsql]",
      "  SELECT: SELECT \"u\".\"id\", GROUP_CONCAT(\"u\".\"name\", ?) AS \"names\" FROM \"users\" AS \"u\" WHERE LOWER(\"u\".\"email\") LIKE LOWER(?) GROUP BY \"u\".\"id\" HAVING COUNT(*) > ? ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES (?, ?) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\"",
      "[memory]",
      "  SELECT: SELECT \"u\".\"id\", GROUP_CONCAT(\"u\".\"name\", ?) AS \"names\" FROM \"users\" AS \"u\" WHERE LOWER(\"u\".\"email\") LIKE LOWER(?) GROUP BY \"u\".\"id\" HAVING COUNT(*) > ? ORDER BY \"u\".\"id\" DESC LIMIT 10 OFFSET 20",
      "  UPSERT: INSERT INTO \"users\" (\"email\", \"name\") VALUES (?, ?) ON CONFLICT (\"email\") DO UPDATE SET \"name\" = EXCLUDED.\"name\""
    ].join("\n")
  },
  {
    id: "updata-uplift-bridge",
    name: "up.data CSV & uplift JSON API Bridge",
    category: "Ecosystem",
    file: "examples/updata_uplift_bridge.up",
    summary: "Stream query results from SQLite into RFC-4180 CSV for up.data analytics and structured JSON API envelopes for uplift HTTP services with zero extra dependencies.",
    output: [
      "CSV rows ready for up.data: 4",
      "uplift JSON response count: 3 | valid JSON: true | csv bytes: 79"
    ].join("\n")
  }
];

const rows = EXAMPLES.map((ex) => {
  const code = fs.readFileSync(path.join(repoRoot, ex.file), "utf8").trimEnd();
  return {
    id: ex.id,
    name: ex.name,
    category: ex.category,
    summary: ex.summary,
    repoPath: ex.file,
    runCmd: `up run -O3 ${ex.file}`,
    githubUrl: `https://github.com/KennethanCeyer/up.orm/blob/main/${ex.file}`,
    output: ex.output,
    code
  };
});

const content = [
  "// AUTO-GENERATED by scripts/gen-examples-data.mjs from examples/*.up. Do not edit by hand.",
  "",
  `export const SHOWCASE_EXAMPLES = ${JSON.stringify(rows, null, 2)}`,
  ""
].join("\n");

const checkMode = process.argv.includes("--check");
if (checkMode) {
  if (!fs.existsSync(outPath) || fs.readFileSync(outPath, "utf8") !== content) {
    console.error("[gen-examples-data] FAIL: website/src/data/examples.upx is out of sync with examples/*.up");
    process.exit(1);
  }
  console.log(`[gen-examples-data] PASS (${rows.length} runnable examples in sync).`);
} else {
  fs.writeFileSync(outPath, content, "utf8");
  console.log(`[gen-examples-data] Generated website/src/data/examples.upx (${rows.length} runnable examples).`);
}

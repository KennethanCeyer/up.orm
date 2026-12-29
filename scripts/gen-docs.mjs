#!/usr/bin/env node
/**
 * Automated recursive docstring extractor and 100% coverage checker for up.orm.
 *
 * Recursively scans all .up modules under src/ and generates:
 *   - docs/REFERENCE.md
 *   - website/src/data/reference.upx
 *
 * Usage:
 *   node scripts/gen-docs.mjs          # regenerate docs and verify 100% coverage
 *   node scripts/gen-docs.mjs --check  # fail if any symbol lacks a docstring or outputs drift
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(repoRoot, "src");
const refMdPath = path.join(repoRoot, "docs", "REFERENCE.md");
const refDir = path.join(repoRoot, "website", "src", "data", "reference");
const refUpxPath = path.join(repoRoot, "website", "src", "data", "reference.upx");
const checkMode = process.argv.includes("--check");

const GROUP_SLUGS = {
  "Core & Types": "core",
  "Schema & Reflection": "schema",
  "Query & upquery": "query",
  "Dialects": "dialects",
  "Drivers": "drivers",
  "Transactions, Pools & Hooks": "runtime",
  "Migrations & ERD": "migrations",
  "Testing Toolkit": "testing"
};

const REFERENCE_GROUPS = [
  "Core & Types",
  "Schema & Reflection",
  "Query & upquery",
  "Dialects",
  "Drivers",
  "Transactions, Pools & Hooks",
  "Migrations & ERD",
  "Testing Toolkit"
];

const MODULE_META = [
  {
    id: "mod",
    group: "Core & Types",
    file: "mod.up",
    title: "Package Entry Point",
    summary: "Unified re-export of all up.orm subsystems and package version metadata."
  },
  {
    id: "types",
    group: "Core & Types",
    file: "types.up",
    title: "Core SQL Types, Values & Cursors",
    summary: "12-kind SqlValue type system, granular OrmError taxonomy, ExplainPlan, IsolationLevel, LockMode, Row, ResultSet columnar cursor, ExecResult, and nested HydratedRow."
  },
  {
    id: "schema-meta",
    group: "Schema & Reflection",
    file: "schema/meta.up",
    title: "Declarative Schema Metadata",
    summary: "TableMeta, ColumnMeta, ForeignKeyMeta, IndexMeta (standard/partial/expression), CheckMeta, RelationMeta, and schema namespace descriptors."
  },
  {
    id: "schema-reflect",
    group: "Schema & Reflection",
    file: "schema/reflect.up",
    title: "Compile-Time @ Annotation Reflection & Validation",
    summary: "Compile-time @table/@column/@id/@deletedAt/@version/@relation reflection via reflect plus SchemaValidationResult rules."
  },
  {
    id: "schema-registry",
    group: "Schema & Reflection",
    file: "schema/registry.up",
    title: "SchemaRegistry & Field Encryption",
    summary: "Central SchemaRegistry, ChaCha20-Poly1305 AEAD @encrypted field sealing/unsealing, and insert/update value normalization."
  },
  {
    id: "query-expr",
    group: "Query & upquery",
    file: "query/expr.up",
    title: "SQL Expression AST & JSON/JSONB Combinators",
    summary: "Compositional Expr AST, binary/unary/aggregate builders, COUNT(DISTINCT), FILTER (WHERE), and dialect-portable JSON/JSONB (->, ->>, @>) helpers."
  },
  {
    id: "query-cte-window",
    group: "Query & upquery",
    file: "query/cte_window.up",
    title: "CTEs, JOIN Specs & Window Functions",
    summary: "JoinSpec, OrderSpec, CteSpec, IncludeSpec, SetOpSpec, and analytical Window function builders (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM, AVG)."
  },
  {
    id: "query-select",
    group: "Query & upquery",
    file: "query/select.up",
    title: "SELECT QuerySpec IR, Fluent QueryBuilder & UpQueryProvider",
    summary: "Dialect-agnostic QuerySpec IR, derived-table subqueries, forward/backward keyset cursor pagination, soft-delete scopes, set operations, and UpQueryProvider."
  },
  {
    id: "query-mutation",
    group: "Query & upquery",
    file: "query/mutation.up",
    title: "Fluent DML Mutation Builders",
    summary: "Dialect-agnostic InsertBuilder, UpsertBuilder, UpdateBuilder, and DeleteBuilder specifications."
  },
  {
    id: "query-eval",
    group: "Query & upquery",
    file: "query/eval.up",
    title: "In-Memory Expression & Aggregate Evaluator",
    summary: "Pure-up SQL expression, LIKE/ILIKE, JSON/JSONB containment, and aggregate group evaluator powering MemoryDriver and upquery parity tests."
  },
  {
    id: "upquery",
    group: "Query & upquery",
    file: "upquery.up",
    title: "Native upquery SQL Pushdown",
    summary: "First-class @upqueryProvider SQL pushdown compiler lowering native up v0.5.14 upquery clauses into parameterized multi-dialect DbQuery pipelines."
  },
  {
    id: "dialect",
    group: "Dialects",
    file: "dialect.up",
    title: "SQL Dialect Compiler Core (SELECT, JSON/JSONB & DDL)",
    summary: "Abstract SqlDialect base class compiling parameterized SELECT, CTE, Derived Tables, JOIN, Window, Subquery, Set Ops, JSON/JSONB, EXPLAIN, and DDL."
  },
  {
    id: "dialect-dml",
    group: "Dialects",
    file: "dialect_dml.up",
    title: "SQL Dialect DML Compiler (INSERT, UPSERT/MERGE, UPDATE, DELETE)",
    summary: "Portable multi-row INSERT, ON CONFLICT / ON DUPLICATE KEY UPDATE / MERGE INTO upserts, UPDATE, DELETE, and mutation builder compilers."
  },
  {
    id: "dialects-sqlite",
    group: "Dialects",
    file: "dialects/sqlite.up",
    title: "SQLite 3 Dialect",
    summary: "SQLite 3 SQL dialect (? placeholders, double-quote escaping, ON CONFLICT, RETURNING, JSON1, EXPLAIN QUERY PLAN)."
  },
  {
    id: "dialects-postgres",
    group: "Dialects",
    file: "dialects/postgres.up",
    title: "PostgreSQL Dialect",
    summary: "PostgreSQL SQL dialect ($1..$n placeholders, DISTINCT ON, ON CONFLICT, RETURNING, JSONB #>>, SKIP LOCKED, EXPLAIN ANALYZE)."
  },
  {
    id: "dialects-mysql",
    group: "Dialects",
    file: "dialects/mysql.up",
    title: "MySQL 8 & MariaDB Dialects",
    summary: "MySQL 8 and MariaDB SQL dialects (? placeholders, backtick quoting, ON DUPLICATE KEY UPDATE, MariaDB RETURNING)."
  },
  {
    id: "dialects-mssql",
    group: "Dialects",
    file: "dialects/mssql.up",
    title: "Microsoft SQL Server Dialect",
    summary: "T-SQL dialect ([ident] quoting, @p1..@pn parameters, OFFSET/FETCH, OUTPUT INSERTED, MERGE INTO, UPDLOCK/READPAST)."
  },
  {
    id: "dialects-oracle",
    group: "Dialects",
    file: "dialects/oracle.up",
    title: "Oracle Database Dialect",
    summary: "Oracle SQL dialect (:1..:n placeholders, FETCH FIRST, MERGE INTO, MINUS, IDENTITY/NUMBER/VARCHAR2/CLOB/RAW)."
  },
  {
    id: "dialects-extras",
    group: "Dialects",
    file: "dialects/extras.up",
    title: "DuckDB, CockroachDB, LibSQL & Memory Dialects",
    summary: "OLAP DuckDB, CockroachDB, LibSQL/Turso, and Pure-up Memory SQL dialects plus unified dialectFor factory."
  },
  {
    id: "driver",
    group: "Drivers",
    file: "driver.up",
    title: "Driver Contract, RowReader, StmtBinder & DSN Parser",
    summary: "Abstract DbDriver interface, zero-copy RowReader, zero-boxing StmtBinder, statement cache invalidation, and URI DSN parser."
  },
  {
    id: "drivers-memory",
    group: "Drivers",
    file: "drivers/memory.up",
    title: "Pure-up In-Memory Driver",
    summary: "Zero-dependency in-memory relational engine with JOIN, GROUP BY, HAVING, Window, CTE, Subquery, Set Ops, composite constraints, and Savepoints."
  },
  {
    id: "drivers-sqlite",
    group: "Drivers",
    file: "drivers/sqlite.up",
    title: "Native SQLite 3 C-ABI Driver",
    summary: "Lazy @c.extern SQLite 3 driver across Linux, macOS, and Windows with WAL, PRAGMA foreign_keys, native prepared-statement LRU cache, zero-copy RowReader, and StmtBinder."
  },
  {
    id: "drivers-sqlite-fts",
    group: "Drivers",
    file: "drivers/sqlite_fts.up",
    title: "SQLite 3 FTS5 Full-Text Search & PRAGMA Helpers",
    summary: "Parameterized SQLite FTS5 virtual table creation, BM25 relevance search, index rebuild, and WAL/foreign_keys introspection helpers."
  },
  {
    id: "drivers-pg-wire",
    group: "Drivers",
    file: "drivers/pg_wire.up",
    title: "PostgreSQL Wire Protocol v3 Codec & SCRAM-SHA-256",
    summary: "Low-level PostgreSQL v3 message framing, Parse/Bind/Execute/Close encoders, COPY framing, FIPS 180-4 SHA-256/HMAC/PBKDF2 SCRAM auth, and decoders."
  },
  {
    id: "drivers-postgres",
    group: "Drivers",
    file: "drivers/postgres.up",
    title: "PostgreSQL Wire Protocol v3 Driver",
    summary: "Pure-up TCP Wire Protocol v3 driver with SCRAM-SHA-256 auth, server-side prepared-statement cache, COPY FROM/TO bulk streaming, and LISTEN/NOTIFY."
  },
  {
    id: "drivers-mysql",
    group: "Drivers",
    file: "drivers/mysql.up",
    title: "MySQL 8 / MariaDB Wire Protocol Driver",
    summary: "Pure-up TCP Wire Protocol driver supporting Handshake v10, caching_sha2_password fast-auth, mysql_native_password, COM_PING, and COM_QUERY."
  },
  {
    id: "drivers-mssql",
    group: "Drivers",
    file: "drivers/mssql.up",
    title: "MSSQL TDS / ODBC Driver",
    summary: "Microsoft SQL Server TDS 7.4 packet framing utilities and lazy @c.extern ODBC driver."
  },
  {
    id: "drivers-oracle",
    group: "Drivers",
    file: "drivers/oracle.up",
    title: "Oracle EZConnect / ODPI-C Driver",
    summary: "Oracle EZConnect URI builder and lazy @c.extern ODPI-C / OCI driver."
  },
  {
    id: "drivers-duckdb",
    group: "Drivers",
    file: "drivers/duckdb.up",
    title: "DuckDB, CockroachDB & LibSQL Drivers",
    summary: "DuckDB @c.extern OLAP driver, CockroachDB driver with SQLSTATE 40001 serializable retry, and LibSQL/Turso driver."
  },
  {
    id: "db-observability",
    group: "Transactions, Pools & Hooks",
    file: "db/observability.up",
    title: "Query Timeouts, EXPLAIN & Error Diagnostics",
    summary: "Per-query timeout enforcement, EXPLAIN / EXPLAIN ANALYZE plan inspection, and actionable SQL diagnostic error enrichment."
  },
  {
    id: "db-client",
    group: "Transactions, Pools & Hooks",
    file: "db/client.up",
    title: "Database Client Core & Soft/Hard Delete",
    summary: "High-level Database facade unifying replica routing, schema sync, query execution, fast PK lookups, raw SQL escape hatches, and soft/hard/force delete."
  },
  {
    id: "db-open",
    group: "Transactions, Pools & Hooks",
    file: "db/open.up",
    title: "Multi-Database Constructors",
    summary: "Ergonomic constructors for Memory, SQLite, PostgreSQL, MySQL, MariaDB, MSSQL, Oracle, DuckDB, CockroachDB, LibSQL, and custom DbDriver instances."
  },
  {
    id: "db-tx",
    group: "Transactions, Pools & Hooks",
    file: "db/tx.up",
    title: "RAII Transactions, Savepoints & Backoff Retry",
    summary: "RAII Transaction and SavepointScope guards with isolation levels and exponential-backoff deadlock / SQLSTATE 40001 / optimistic-lock retry."
  },
  {
    id: "db-mutations",
    group: "Transactions, Pools & Hooks",
    file: "db/mutations.up",
    title: "CRUD, Batch Insert/Update, Upsert & Optimistic Locking",
    summary: "Hook-aware insert, batch insert, zero-boxing StmtBinder DML, portable upsert, optimistic-lock versioned updates, and atomic batchUpdate."
  },
  {
    id: "db-preload",
    group: "Transactions, Pools & Hooks",
    file: "db/preload.up",
    title: "Relation Preloader (Batch IN & JOIN) & Nested Writes",
    summary: "N+1-free hasOne/hasMany/belongsTo/manyToMany preloader (Batch IN and single-query LEFT JOIN strategies), multi-level dot paths, and atomic createWithRelations/upsertWithRelations."
  },
  {
    id: "db-query-handle",
    group: "Transactions, Pools & Hooks",
    file: "db/query_handle.up",
    title: "Fluent DbQuery, QueryableTable, CursorPage, CursorStream & PreparedQuery",
    summary: "Fluent DbQuery and bound QueryableTable (db.table(...).join(...).select(...).execOne()) executors, keyset CursorPage pagination, CursorStream, eachChunk, and PreparedQuery."
  },
  {
    id: "pool",
    group: "Transactions, Pools & Hooks",
    file: "pool.up",
    title: "Connection Pool, Statement LRU & Replica Router",
    summary: "upflow-safe ConnectionPool with RAII PoolLease, proactive healthCheckAll, idle eviction, PreparedStmtLru cache, and read/write ReplicaRouter."
  },
  {
    id: "hooks",
    group: "Transactions, Pools & Hooks",
    file: "hooks.up",
    title: "Lifecycle Hooks, Slow-Query Tracing & Masked Logger",
    summary: "before/after Insert/Update/Delete hooks with cancellation plus structured JSON QueryLogger with slow-query callbacks and automatic sensitive parameter masking."
  },
  {
    id: "migrations-graph",
    group: "Migrations & ERD",
    file: "migrations/graph.up",
    title: "Schema Snapshots & O(T) AST Diff Engine",
    summary: "Normalized SchemaGraph (JSON/TOML) and O(T) merge AST Diff engine with rename detection, destructive safety guards, and Expand-Contract guidance."
  },
  {
    id: "migrations-ddl",
    group: "Migrations & ERD",
    file: "migrations/ddl.up",
    title: "All-Dialect UP/DOWN DDL Compiler & Checksums",
    summary: "Multi-dialect UP/DOWN DDL compiler (including SQLite 12-step table recreation and PostgreSQL CONCURRENTLY), destructive SQL detection, and SHA-256 checksums."
  },
  {
    id: "migrations-introspect",
    group: "Migrations & ERD",
    file: "migrations/introspect.up",
    title: "Live Introspection, .up Codegen & ERD Exporters",
    summary: "Live database schema introspection into SchemaGraph, idiomatic .up model reverse-engineering, and Mermaid/Graphviz DOT ERD exporters."
  },
  {
    id: "migrations-migrator",
    group: "Migrations & ERD",
    file: "migrations/migrator.up",
    title: "Migrator, Distributed Lock, Dry-Run & Auto diffSchema",
    summary: "Versioned Migrator with SHA-256 tamper detection, distributed locking, dry-run SQL previews, rollback/squash, and auto diffSchema migration generation."
  },
  {
    id: "testing-toolkit",
    group: "Testing Toolkit",
    file: "testing/toolkit.up",
    title: "Testing Toolkit (Sandbox, Factories, QuerySpy, Faults)",
    summary: "Zero-setup inMemoryDb, IsolatedTx rollback sandbox, deterministic ModelFactory/Seeder/Fixtures, QuerySpy + N+1 detector, Fault Injection, and Migration Roundtrip tester."
  }
];

function walkUpFiles(dir, prefix = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkUpFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith(".up")) {
      out.push(rel);
    }
  }
  return out.sort();
}

function parseDocLines(rawLines) {
  const lines = rawLines.map((l) => l.replace(/^\s*## ?/, ""));
  const summaryParts = [];
  const params = [];
  let returns = "";
  const exampleLines = [];
  let inExample = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (inExample) {
      exampleLines.push(line.replace(/^  /, ""));
      continue;
    }
    if (trimmed === "Example:" || trimmed === "Examples:") {
      inExample = true;
      continue;
    }
    if (trimmed.startsWith("@param ")) {
      const rest = trimmed.slice(7).trim();
      const sp = rest.indexOf(" ");
      if (sp > 0) {
        params.push({ name: rest.slice(0, sp), desc: rest.slice(sp + 1).trim() });
      } else {
        params.push({ name: rest, desc: "" });
      }
      continue;
    }
    if (trimmed.startsWith("@return ")) {
      returns = trimmed.slice(8).trim();
      continue;
    }
    if (trimmed.length > 0) {
      summaryParts.push(trimmed);
    }
  }

  let example = exampleLines.join("\n").trim();
  if (example.startsWith("```")) {
    example = example.replace(/^```[a-zA-Z0-9_-]*\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
  }
  return {
    summary: summaryParts.join(" "),
    params,
    returns,
    example
  };
}

function parseFuncHeader(lines, startIdx, isMethod) {
  const raw = lines[startIdx];
  const prefix = isMethod
    ? /^\s+(?:(?:pub|abstract|virtual|override)\s+)*func\s+([A-Za-z_][A-Za-z0-9_]*)(?:<[^>]+>)?\s*\(/
    : /^(?:(?:pub|extern)\s+)*func\s+((?:\[*[A-Za-z_][A-Za-z0-9_]*\]*\.)?[A-Za-z_][A-Za-z0-9_.]*)(?:<[^>]+>)?\s*\(/;
  const m = raw.match(prefix);
  if (!m) return null;
  const name = m[1];
  let combined = raw;
  let endIdx = startIdx;
  let openIdx = combined.indexOf("(", m.index + m[0].length - 1);
  let depth = 0;
  let closeIdx = -1;
  while (true) {
    depth = 0;
    closeIdx = -1;
    for (let k = openIdx; k < combined.length; k++) {
      if (combined[k] === "(") depth += 1;
      else if (combined[k] === ")") {
        depth -= 1;
        if (depth === 0) {
          closeIdx = k;
          break;
        }
      }
    }
    if (closeIdx >= 0 || endIdx + 1 >= lines.length) break;
    endIdx += 1;
    combined += " " + lines[endIdx].trim();
  }
  if (closeIdx < 0) return null;
  const paramStr = combined.slice(openIdx + 1, closeIdx).replace(/\s+/g, " ").trim();
  const rest = combined.slice(closeIdx + 1);
  const retMatch = rest.match(/^\s*->\s*([^{=]+)/);
  const retType = retMatch ? retMatch[1].trim() : null;
  return { name, paramStr, retType };
}

function parseModule(meta) {
  const filePath = path.join(srcDir, meta.file);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);

  const symbols = [];
  const missing = [];
  let docBuffer = [];
  let currentClass = null;
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const lineNum = i + 1;

    if (trimmed.startsWith("##")) {
      docBuffer.push(raw);
      continue;
    }

    if (trimmed === "" || trimmed.startsWith("#")) {
      if (trimmed === "") {
        docBuffer = [];
      }
      continue;
    }

    // Preserve docBuffer across @annotations (for example @c.extern(...))
    if (trimmed.startsWith("@")) {
      continue;
    }

    if (braceDepth === 0) {
      const classMatch = raw.match(/^(?:(?:pub|abstract)\s+)*(class|struct|enum)\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
      if (classMatch) {
        const kind = classMatch[1];
        const name = classMatch[2];
        const hasDoc = docBuffer.length > 0;
        const parsed = parseDocLines(docBuffer);
        if (!hasDoc || !parsed.summary) {
          missing.push(`${meta.file}:${lineNum} ${kind} ${name}`);
        }
        const sym = {
          id: `${meta.id}-${name.toLowerCase()}`,
          module: meta.id,
          moduleTitle: meta.title,
          file: `src/${meta.file}`,
          line: lineNum,
          kind,
          name,
          signature: `${kind} ${name}`,
          summary: parsed.summary,
          params: parsed.params,
          returns: parsed.returns,
          example: parsed.example,
          fields: [],
          methods: []
        };
        symbols.push(sym);
        currentClass = sym;
        docBuffer = [];
      } else {
        const constMatch = raw.match(/^(?:pub\s+)?const\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*([^=]+)=\s*(.+)$/);
        if (constMatch) {
          const name = constMatch[1];
          const typeName = constMatch[2].trim();
          const val = constMatch[3].trim();
          const hasDoc = docBuffer.length > 0;
          const parsed = parseDocLines(docBuffer);
          if (!hasDoc || !parsed.summary) {
            missing.push(`${meta.file}:${lineNum} const ${name}`);
          }
          symbols.push({
            id: `${meta.id}-${name.toLowerCase()}`,
            module: meta.id,
            moduleTitle: meta.title,
            file: `src/${meta.file}`,
            line: lineNum,
            kind: "const",
            name,
            signature: `const ${name}: ${typeName} = ${val}`,
            summary: parsed.summary,
            params: parsed.params,
            returns: parsed.returns,
            example: parsed.example
          });
          docBuffer = [];
        } else {
          const funcMatch = parseFuncHeader(lines, i, false);
          if (funcMatch) {
            const name = funcMatch.name;
            const paramStr = funcMatch.paramStr;
            const retType = funcMatch.retType ? funcMatch.retType : "nil";
            const isReceiver = name.includes(".");
            const hasDoc = docBuffer.length > 0;
            const parsed = parseDocLines(docBuffer);
            if (!hasDoc || !parsed.summary) {
              missing.push(`${meta.file}:${lineNum} func ${name}`);
            }
            symbols.push({
              id: `${meta.id}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
              module: meta.id,
              moduleTitle: meta.title,
              file: `src/${meta.file}`,
              line: lineNum,
              kind: isReceiver ? "method" : "func",
              name,
              signature: `func ${name}(${paramStr}) -> ${retType}`,
              summary: parsed.summary,
              params: parsed.params,
              returns: parsed.returns,
              example: parsed.example
            });
            docBuffer = [];
          } else {
            docBuffer = [];
          }
        }
      }
    } else if (braceDepth === 1 && currentClass) {
      const methodMatch = parseFuncHeader(lines, i, true);
      if (methodMatch) {
        const mName = methodMatch.name;
        const paramStr = methodMatch.paramStr;
        const retType = methodMatch.retType ? methodMatch.retType : (mName === "init" ? currentClass.name : "nil");
        const fullName = `${currentClass.name}.${mName}`;
        const hasDoc = docBuffer.length > 0;
        const parsed = parseDocLines(docBuffer);
        if (!hasDoc || !parsed.summary) {
          missing.push(`${meta.file}:${lineNum} method ${fullName}`);
        }
        const mSym = {
          id: `${meta.id}-${fullName.toLowerCase().replaceAll(".", "-")}`,
          module: meta.id,
          moduleTitle: meta.title,
          file: `src/${meta.file}`,
          line: lineNum,
          kind: "method",
          owner: currentClass.name,
          name: fullName,
          shortName: mName,
          signature: `func ${fullName}(${paramStr}) -> ${retType}`,
          summary: parsed.summary,
          params: parsed.params,
          returns: parsed.returns,
          example: parsed.example
        };
        currentClass.methods.push(mSym);
        symbols.push(mSym);
        docBuffer = [];
      } else {
        const fieldMatch = raw.match(/^\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*([A-Za-z0-9_<>, ?()>-]+)$/);
        if (fieldMatch && !trimmed.startsWith("func ") && !trimmed.startsWith("override ") && !trimmed.startsWith("virtual ") && !trimmed.startsWith("abstract ")) {
          currentClass.fields.push({ name: fieldMatch[1], type: fieldMatch[2].trim() });
        }
        docBuffer = [];
      }
    } else {
      docBuffer = [];
    }

    const stripped = raw.replace(/"(?:\\.|[^"\\])*"/g, "").replace(/#.*$/, "");
    for (const ch of stripped) {
      if (ch === "{") braceDepth += 1;
      else if (ch === "}") {
        braceDepth -= 1;
        if (braceDepth <= 0) {
          braceDepth = 0;
          currentClass = null;
        }
      }
    }
  }

  return {
    ...meta,
    symbols,
    missing
  };
}

function generateMarkdown(modules, stats) {
  const out = [];
  out.push("# up.orm API Reference");
  out.push("");
  out.push(
    `Complete API reference for \`up.orm\` covering ${stats.totalSymbols} exported symbols across ${stats.moduleCount} modules.`
  );
  out.push("");
  out.push("## Modules");
  out.push("");
  out.push("| Module | Source | Symbols | Description |");
  out.push("| --- | --- | ---: | --- |");
  for (const m of modules) {
    out.push(`| [${m.title}](#${m.id}) | \`src/${m.file}\` | ${m.symbols.length} | ${m.summary} |`);
  }
  out.push("");

  for (const m of modules) {
    out.push(`<a id="${m.id}"></a>`);
    out.push(`## ${m.title}`);
    out.push("");
    out.push(m.summary);
    out.push("");
    for (const sym of m.symbols) {
      out.push(`### \`${sym.name}\``);
      out.push("");
      out.push("```up");
      out.push(sym.signature);
      out.push("```");
      out.push("");
      out.push(sym.summary);
      out.push("");
      if (sym.fields && sym.fields.length > 0) {
        out.push("Fields:");
        for (const f of sym.fields) {
          out.push(`- \`${f.name}: ${f.type}\``);
        }
        out.push("");
      }
      if (sym.params.length > 0) {
        out.push("Parameters:");
        for (const p of sym.params) {
          out.push(`- \`${p.name}\`: ${p.desc}`);
        }
        out.push("");
      }
      if (sym.returns) {
        out.push(`Returns: ${sym.returns}`);
        out.push("");
      }
      if (sym.example) {
        out.push("```up");
        out.push(sym.example);
        out.push("```");
        out.push("");
      }
    }
  }

  return out.join("\n").trimEnd() + "\n";
}

function generateReferenceBundleFiles(modules, stats) {
  const modSummary = modules.map((m) => ({
    id: m.id,
    group: m.group,
    groupSlug: GROUP_SLUGS[m.group],
    file: `src/${m.file}`,
    title: m.title,
    summary: m.summary,
    count: m.symbols.length
  }));

  const searchItems = [];
  const byGroup = new Map();
  for (const g of REFERENCE_GROUPS) {
    byGroup.set(GROUP_SLUGS[g], {});
  }

  for (const m of modules) {
    const gSlug = GROUP_SLUGS[m.group];
    const modItems = [];
    for (const s of m.symbols) {
      modItems.push({
        id: s.id,
        module: s.module,
        group: m.group,
        moduleTitle: s.moduleTitle,
        file: s.file,
        line: s.line,
        kind: s.kind,
        name: s.name,
        signature: s.signature,
        summary: s.summary,
        params: s.params,
        returns: s.returns,
        example: s.example,
        fields: s.fields || []
      });
      searchItems.push({
        id: s.id,
        module: s.module,
        group: m.group,
        kind: s.kind,
        name: s.name,
        signature: s.signature,
        summary: s.summary
      });
    }
    byGroup.get(gSlug)[m.id] = modItems;
  }

  const files = new Map();
  const groupImports = [];
  const groupSwitch = [];
  for (const g of REFERENCE_GROUPS) {
    const gSlug = GROUP_SLUGS[g];
    const varName = `REF_GROUP_${gSlug.toUpperCase()}`;
    files.set(
      path.join(refDir, `g_${gSlug}.upx`),
      `// AUTO-GENERATED by scripts/gen-docs.mjs for group "${g}". Do not edit by hand.\n\nexport const ${varName} = ${JSON.stringify(byGroup.get(gSlug))}\n`
    );
    groupImports.push(`import { ${varName} } from './reference/g_${gSlug}.upx'`);
    groupSwitch.push(`    if ${varName}[slug] { return ${varName}[slug] }`);
  }

  files.set(
    refUpxPath,
    [
      "// AUTO-GENERATED by scripts/gen-docs.mjs from src/**/*.up docstrings. Do not edit by hand.",
      ...groupImports,
      "",
      `export const REFERENCE_GROUPS = ${JSON.stringify(REFERENCE_GROUPS)}`,
      "",
      `export const REFERENCE_STATS = ${JSON.stringify(stats, null, 4)}`,
      "",
      `export const REFERENCE_MODULES = ${JSON.stringify(modSummary, null, 2)}`,
      "",
      `export const REFERENCE_SEARCH_ITEMS = ${JSON.stringify(searchItems)}`,
      "",
      "export func findReferenceModule(slug) {",
      "    for (let i = 0; i < REFERENCE_MODULES.length; i += 1) {",
      "        if REFERENCE_MODULES[i].id === slug { return REFERENCE_MODULES[i] }",
      "    }",
      "    return REFERENCE_MODULES[0]",
      "}",
      "",
      "export func getModuleSymbols(slug) {",
      ...groupSwitch,
      "    return []",
      "}",
      ""
    ].join("\n")
  );

  return files;
}

function main() {
  const actualFiles = walkUpFiles(srcDir);
  const knownFiles = MODULE_META.map((m) => m.file).sort();
  for (const f of actualFiles) {
    if (!knownFiles.includes(f)) {
      console.error(`[gen-docs] error: src/${f} is not registered in MODULE_META`);
      process.exit(1);
    }
  }
  for (const f of knownFiles) {
    if (!actualFiles.includes(f)) {
      console.error(`[gen-docs] error: registered module src/${f} does not exist`);
      process.exit(1);
    }
  }

  const modules = MODULE_META.map(parseModule);
  const allMissing = modules.flatMap((m) => m.missing);
  const totalSymbols = modules.reduce((acc, m) => acc + m.symbols.length, 0);
  const documentedSymbols = totalSymbols - allMissing.length;
  const coveragePct = totalSymbols === 0 ? 100 : Math.round((documentedSymbols / totalSymbols) * 1000) / 10;

  const stats = {
    moduleCount: modules.length,
    totalSymbols,
    documentedSymbols,
    coveragePct
  };

  if (allMissing.length > 0) {
    console.error(`[gen-docs] FAILED: ${allMissing.length} symbol(s) missing docstrings (${coveragePct}% coverage):`);
    for (const item of allMissing) {
      console.error(`  - ${item}`);
    }
    process.exit(1);
  }

  const mdContent = generateMarkdown(modules, stats);
  const upxFiles = generateReferenceBundleFiles(modules, stats);

  if (checkMode) {
    let drift = false;
    if (!fs.existsSync(refMdPath) || fs.readFileSync(refMdPath, "utf8") !== mdContent) {
      console.error("[gen-docs] FAILED: docs/REFERENCE.md is out of sync with src/**/*.up");
      drift = true;
    }
    for (const [destPath, content] of upxFiles.entries()) {
      if (!fs.existsSync(destPath) || fs.readFileSync(destPath, "utf8") !== content) {
        console.error(`[gen-docs] FAILED: ${path.relative(repoRoot, destPath)} is out of sync with src/**/*.up`);
        drift = true;
      }
    }
    if (drift) {
      console.error("[gen-docs] Run `node scripts/gen-docs.mjs` to regenerate reference files.");
      process.exit(1);
    }
    console.log(
      `[gen-docs] PASS: ${totalSymbols}/${totalSymbols} symbols documented (100% coverage) across ${modules.length} modules; REFERENCE.md and split reference data are in sync.`
    );
    return;
  }

  fs.mkdirSync(path.dirname(refMdPath), { recursive: true });
  fs.mkdirSync(refDir, { recursive: true });
  fs.writeFileSync(refMdPath, mdContent, "utf8");
  for (const [destPath, content] of upxFiles.entries()) {
    fs.writeFileSync(destPath, content, "utf8");
  }
  console.log(
    `[gen-docs] Generated docs/REFERENCE.md and ${upxFiles.size} split reference modules (${totalSymbols} symbols, 100% docstring coverage across ${modules.length} modules).`
  );
}

main();

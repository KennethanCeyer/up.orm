import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { sqliteTable, integer, text, index } from "drizzle-orm/sqlite-core";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { performance } from "node:perf_hooks";

const users = sqliteTable("users", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  region: text("region").notNull(),
  active: integer("active").notNull(),
  version: integer("version").notNull().default(1)
});

const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    amountCents: integer("amount_cents").notNull(),
    status: text("status").notNull(),
    createdDay: integer("created_day").notNull()
  },
  (t) => [index("idx_orders_user_id").on(t.userId)]
);

const payments = sqliteTable(
  "payments",
  {
    id: integer("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id),
    method: text("method").notNull(),
    settledCents: integer("settled_cents").notNull()
  },
  (t) => [index("idx_payments_order_id").on(t.orderId)]
);

const eagerOrders = sqliteTable(
  "eager_orders",
  {
    id: integer("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    amountCents: integer("amount_cents").notNull(),
    status: text("status").notNull()
  },
  (t) => [index("idx_eager_orders_user_id").on(t.userId)]
);

function buildFiftyTables(ver) {
  const out = new Map();
  for (let ti = 0; ti < 50; ti++) {
    const tname = `entity_${ti}`;
    const cols = [
      { name: "id", sqlType: "INTEGER PRIMARY KEY AUTOINCREMENT", nullable: false },
      { name: "tenant_id", sqlType: "INTEGER", nullable: false },
      { name: "code", sqlType: "TEXT UNIQUE", nullable: false },
      { name: "title", sqlType: "TEXT", nullable: false },
      { name: "amount", sqlType: "INTEGER DEFAULT 0", nullable: false },
      { name: "score", sqlType: "REAL", nullable: true },
      { name: "active", sqlType: "INTEGER DEFAULT 1", nullable: false },
      { name: "updated_at", sqlType: "TEXT", nullable: true }
    ];
    const indexes = [{ name: `idx_${tname}_tenant`, cols: ["tenant_id", "active"] }];
    if (ver >= 2 && ti < 10) {
      cols.push({ name: "audit_tag", sqlType: "TEXT", nullable: true });
    }
    if (ver >= 2 && ti >= 10 && ti < 15) {
      indexes.push({ name: `idx_${tname}_code_active`, cols: ["code", "active"] });
    }
    out.set(tname, { name: tname, cols, indexes });
  }
  if (ver >= 2) {
    out.set("audit_events", {
      name: "audit_events",
      cols: [
        { name: "id", sqlType: "INTEGER PRIMARY KEY AUTOINCREMENT", nullable: false },
        { name: "entity_id", sqlType: "INTEGER", nullable: false },
        { name: "payload", sqlType: "TEXT", nullable: false }
      ],
      indexes: [{ name: "idx_audit_entity", cols: ["entity_id"] }]
    });
  }
  return out;
}

function diffAndCompileSqlite(v1, v2) {
  let ops = 0;
  const ddls = [];
  const names = [...v2.keys()].sort();
  for (const tname of names) {
    const t2 = v2.get(tname);
    const t1 = v1.get(tname);
    if (!t1) {
      ops += 1;
      const colSql = t2.cols.map((c) => `"${c.name}" ${c.sqlType}${c.nullable ? "" : " NOT NULL"}`).join(", ");
      ddls.push(`CREATE TABLE "${t2.name}" (${colSql})`);
      for (const idx of t2.indexes) {
        ddls.push(`CREATE INDEX "${idx.name}" ON "${t2.name}" (${idx.cols.map((c) => `"${c}"`).join(", ")})`);
      }
    } else {
      for (const c2 of t2.cols) {
        if (!t1.cols.some((c1) => c1.name === c2.name)) {
          ops += 1;
          ddls.push(`ALTER TABLE "${t2.name}" ADD COLUMN "${c2.name}" ${c2.sqlType}`);
        }
      }
      for (const i2 of t2.indexes) {
        if (!t1.indexes.some((i1) => i1.name === i2.name)) {
          ops += 1;
          ddls.push(`CREATE INDEX "${i2.name}" ON "${t2.name}" (${i2.cols.map((c) => `"${c}"`).join(", ")})`);
        }
      }
    }
  }
  return [ops, ddls.length];
}

const dbPath = process.argv[2] || ":memory:";
const mode = process.argv[3] || "all";

const sqlite = new Database(dbPath);
const db = drizzle(sqlite);

if (mode === "cold") {
  const r = db.get(sql`SELECT 1 AS v`);
  console.log(String(r.v));
  sqlite.close();
  process.exit(0);
}

sqlite.pragma("journal_mode = WAL");
sqlite.pragma("synchronous = NORMAL");
sqlite.pragma("foreign_keys = ON");
sqlite.pragma("cache_size = -16000");
sqlite.pragma("temp_store = MEMORY");
sqlite.pragma("busy_timeout = 5000");

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, region TEXT NOT NULL, active INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1);
  CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL, created_day INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
  CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), method TEXT NOT NULL, settled_cents INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
  CREATE TABLE IF NOT EXISTS eager_orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_eager_orders_user_id ON eager_orders(user_id);
`);

const regions = ["us", "eu", "apac", "latam"];
const statuses = ["paid", "pending", "refunded"];
const methods = ["card", "wire", "wallet"];

// Seed 2,000 users (untimed)
const seedUsers = [];
for (let uid = 1; uid <= 2000; uid++) {
  seedUsers.push({
    id: uid,
    name: `User_${uid}`,
    email: `user${uid}@bench.dev`,
    region: regions[uid % 4],
    active: uid % 5 === 0 ? 0 : 1,
    version: 1
  });
}
db.transaction((tx) => {
  for (let i = 0; i < seedUsers.length; i += 150) {
    tx.insert(users).values(seedUsers.slice(i, i + 150)).run();
  }
});

// Seed 20,000 eager_orders (untimed)
const seedEo = [];
for (let oid = 1; oid <= 20000; oid++) {
  seedEo.push({
    id: oid,
    userId: ((oid - 1) % 2000) + 1,
    amountCents: 500 + ((oid * 29) % 9500),
    status: statuses[oid % 3]
  });
}
db.transaction((tx) => {
  for (let i = 0; i < seedEo.length; i += 200) {
    tx.insert(eagerOrders).values(seedEo.slice(i, i + 200)).run();
  }
});

// --- Workload 1: PK Point Lookup (100,000 ops) ---
const findUserPrep = db
  .select()
  .from(users)
  .where(eq(users.id, sql.placeholder("id")))
  .limit(1)
  .prepare();

const t1 = performance.now();
let w1Checksum = 0;
for (let i = 0; i < 100000; i++) {
  const uid = ((i * 48271 + 17) % 2000) + 1;
  const u = findUserPrep.get({ id: uid });
  w1Checksum += u.id + u.active * 7 + u.name.length + u.version;
}
const w1Ms = performance.now() - t1;

// --- Workload 2: Bulk Insert (50,000 rows, single tx batch) ---
const orderRows = new Array(50000);
for (let i = 0; i < 50000; i++) {
  orderRows[i] = {
    id: i + 1,
    userId: ((i * 7 + 3) % 2000) + 1,
    amountCents: 500 + ((i * 37) % 9500),
    status: statuses[i % 3],
    createdDay: 1 + (i % 365)
  };
}
const t2 = performance.now();
db.transaction((tx) => {
  for (let i = 0; i < orderRows.length; i += 150) {
    tx.insert(orders).values(orderRows.slice(i, i + 150)).run();
  }
});
const w2Ms = performance.now() - t2;
const w2Verify = sqlite.prepare("SELECT COUNT(*) AS cnt, SUM(amount_cents) AS s FROM orders").get();
const w2Checksum = w2Verify.cnt * 1_000_000_000 + w2Verify.s;

// Seed 20,000 payments (untimed)
const payRows = new Array(20000);
for (let i = 0; i < 20000; i++) {
  const pid = i + 1;
  const amt = 500 + ((i * 37) % 9500);
  payRows[i] = {
    id: pid,
    orderId: pid,
    method: methods[pid % 3],
    settledCents: amt - (pid % 100)
  };
}
db.transaction((tx) => {
  for (let i = 0; i < payRows.length; i += 200) {
    tx.insert(payments).values(payRows.slice(i, i + 200)).run();
  }
});

// --- Workload 3: 3-Way JOIN + GROUP BY + HAVING + Aggregation (20 iterations) ---
const t3 = performance.now();
let w3Checksum = 0;
for (let iter = 0; iter < 20; iter++) {
  const rows = db
    .select({
      region: users.region,
      orderCnt: sql`COUNT(${orders.id})`.mapWith(Number),
      grossCents: sql`SUM(${orders.amountCents})`.mapWith(Number),
      settledCents: sql`COALESCE(SUM(${payments.settledCents}), 0)`.mapWith(Number)
    })
    .from(users)
    .innerJoin(orders, eq(users.id, orders.userId))
    .leftJoin(payments, eq(orders.id, payments.orderId))
    .where(eq(users.active, 1))
    .groupBy(users.region)
    .having(sql`SUM(${orders.amountCents}) > 1000000`)
    .orderBy(desc(sql`SUM(${orders.amountCents})`))
    .all();
  let iterSum = rows.length * 1000;
  for (const r of rows) {
    iterSum += r.orderCnt + r.grossCents + r.settledCents;
  }
  w3Checksum = iterSum;
}
const w3Ms = performance.now() - t3;

// --- Workload 4: 1:N Eager Loading Relation Graph (2,000 Users + 20,000 Orders, 0 N+1) ---
const t4 = performance.now();
const allUsers = db.select().from(users).orderBy(asc(users.id)).all();
const grouped = new Map();
for (const u of allUsers) grouped.set(u.id, []);
for (let k = 0; k < allUsers.length; k += 500) {
  const ids = allUsers.slice(k, k + 500).map((u) => u.id);
  const batchOrders = db.select().from(eagerOrders).where(inArray(eagerOrders.userId, ids)).all();
  for (const o of batchOrders) {
    grouped.get(o.userId).push(o);
  }
}
let w4Checksum = 0;
for (const u of allUsers) {
  const os = grouped.get(u.id);
  w4Checksum += u.id + os.length * 13;
  for (const o of os) {
    w4Checksum += o.amountCents;
  }
}
const w4Ms = performance.now() - t4;

// --- Workload 5: Transactional Upsert + Optimistic Lock Update Churn (10,000 ops) ---
const vers = new Int32Array(2001).fill(1);
const t5 = performance.now();
let opIdx = 0;
for (let b = 0; b < 100; b++) {
  db.transaction((tx) => {
    for (let k = 0; k < 50; k++) {
      const uid = (opIdx % 2000) + 1;
      const curVer = vers[uid];
      const actVal = (opIdx + uid) % 2;
      const newName = `User_${uid}_u${opIdx}`;
      tx.insert(users)
        .values({
          id: uid,
          name: newName,
          email: `user${uid}@bench.dev`,
          region: regions[uid % 4],
          active: actVal,
          version: curVer
        })
        .onConflictDoUpdate({
          target: users.id,
          set: { name: newName }
        })
        .run();

      const res = tx
        .update(users)
        .set({ active: actVal, version: curVer + 1 })
        .where(and(eq(users.id, uid), eq(users.version, curVer)))
        .run();
      if (res.changes !== 1) {
        throw new Error(`optimistic lock conflict uid=${uid} ver=${curVer}`);
      }
      vers[uid] = curVer + 1;
      opIdx += 1;
    }
  });
}
const w5Ms = performance.now() - t5;
const w5Verify = sqlite.prepare("SELECT SUM(version) AS vs, SUM(active) AS as_, COUNT(*) AS c FROM users").get();
const w5Checksum = w5Verify.vs * 100000 + w5Verify.as_ * 10 + w5Verify.c;

// --- Workload 6: 50-Table Schema Diff & Migration DDL Planning ---
const t6 = performance.now();
const g1 = buildFiftyTables(1);
const g2 = buildFiftyTables(2);
const [opsCnt, ddlCnt] = diffAndCompileSqlite(g1, g2);
const w6Ms = performance.now() - t6;
const w6Checksum = opsCnt * 1000 + ddlCnt;

sqlite.close();
console.log(
  JSON.stringify({
    engine: "drizzle",
    pk_lookup_ms: Number(w1Ms.toFixed(3)),
    bulk_insert_ms: Number(w2Ms.toFixed(3)),
    join_agg_ms: Number(w3Ms.toFixed(3)),
    eager_load_ms: Number(w4Ms.toFixed(3)),
    upsert_optlock_ms: Number(w5Ms.toFixed(3)),
    schema_diff_ms: Number(w6Ms.toFixed(3)),
    checksums: {
      pk_lookup: w1Checksum,
      bulk_insert: w2Checksum,
      join_agg: w3Checksum,
      eager_load: w4Checksum,
      upsert_optlock: w5Checksum,
      schema_diff: w6Checksum
    }
  })
);

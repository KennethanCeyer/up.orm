use diesel::prelude::*;
use diesel::sql_types::{BigInt, Text};
use diesel::sqlite::SqliteConnection;
use std::collections::HashMap;
use std::env;
use std::time::Instant;

diesel::table! {
    users (id) {
        id -> BigInt,
        name -> Text,
        email -> Text,
        region -> Text,
        active -> BigInt,
        version -> BigInt,
    }
}

diesel::table! {
    orders (id) {
        id -> BigInt,
        user_id -> BigInt,
        amount_cents -> BigInt,
        status -> Text,
        created_day -> BigInt,
    }
}

diesel::table! {
    payments (id) {
        id -> BigInt,
        order_id -> BigInt,
        method -> Text,
        settled_cents -> BigInt,
    }
}

diesel::table! {
    eager_orders (id) {
        id -> BigInt,
        user_id -> BigInt,
        amount_cents -> BigInt,
        status -> Text,
    }
}

diesel::joinable!(orders -> users (user_id));
diesel::joinable!(payments -> orders (order_id));
diesel::joinable!(eager_orders -> users (user_id));
diesel::allow_tables_to_appear_in_same_query!(users, orders, payments, eager_orders);

#[derive(Queryable, Selectable, Identifiable, Insertable, Debug, Clone)]
#[diesel(table_name = users)]
struct User {
    id: i64,
    name: String,
    email: String,
    region: String,
    active: i64,
    version: i64,
}

#[derive(Insertable, Queryable, Debug, Clone)]
#[diesel(table_name = orders)]
struct OrderRow {
    id: i64,
    user_id: i64,
    amount_cents: i64,
    status: String,
    created_day: i64,
}

#[derive(Insertable, Debug, Clone)]
#[diesel(table_name = payments)]
struct PaymentRow {
    id: i64,
    order_id: i64,
    method: String,
    settled_cents: i64,
}

#[derive(Queryable, Selectable, Identifiable, Associations, Insertable, Debug, Clone)]
#[diesel(belongs_to(User))]
#[diesel(table_name = eager_orders)]
struct EagerOrder {
    id: i64,
    user_id: i64,
    amount_cents: i64,
    status: String,
}

#[derive(QueryableByName, Debug)]
struct RegionAgg {
    #[diesel(sql_type = Text)]
    region: String,
    #[diesel(sql_type = BigInt)]
    order_cnt: i64,
    #[diesel(sql_type = BigInt)]
    gross_cents: i64,
    #[diesel(sql_type = BigInt)]
    settled_cents: i64,
}

#[derive(Clone)]
struct ColDef {
    name: String,
    sql_type: String,
    nullable: bool,
}

#[derive(Clone)]
struct IdxDef {
    name: String,
    cols: Vec<String>,
}

#[derive(Clone)]
struct TableDef {
    name: String,
    cols: Vec<ColDef>,
    indexes: Vec<IdxDef>,
}

fn build_fifty_tables(ver: i32) -> HashMap<String, TableDef> {
    let mut map = HashMap::with_capacity(52);
    for ti in 0..50 {
        let tname = format!("entity_{}", ti);
        let mut cols = vec![
            ColDef { name: "id".into(), sql_type: "INTEGER PRIMARY KEY AUTOINCREMENT".into(), nullable: false },
            ColDef { name: "tenant_id".into(), sql_type: "INTEGER".into(), nullable: false },
            ColDef { name: "code".into(), sql_type: "TEXT UNIQUE".into(), nullable: false },
            ColDef { name: "title".into(), sql_type: "TEXT".into(), nullable: false },
            ColDef { name: "amount".into(), sql_type: "INTEGER DEFAULT 0".into(), nullable: false },
            ColDef { name: "score".into(), sql_type: "REAL".into(), nullable: true },
            ColDef { name: "active".into(), sql_type: "INTEGER DEFAULT 1".into(), nullable: false },
            ColDef { name: "updated_at".into(), sql_type: "TEXT".into(), nullable: true },
        ];
        let mut indexes = vec![IdxDef {
            name: format!("idx_{}_tenant", tname),
            cols: vec!["tenant_id".into(), "active".into()],
        }];
        if ver >= 2 && ti < 10 {
            cols.push(ColDef { name: "audit_tag".into(), sql_type: "TEXT".into(), nullable: true });
        }
        if ver >= 2 && (10..15).contains(&ti) {
            indexes.push(IdxDef {
                name: format!("idx_{}_code_active", tname),
                cols: vec!["code".into(), "active".into()],
            });
        }
        map.insert(tname.clone(), TableDef { name: tname, cols, indexes });
    }
    if ver >= 2 {
        map.insert(
            "audit_events".into(),
            TableDef {
                name: "audit_events".into(),
                cols: vec![
                    ColDef { name: "id".into(), sql_type: "INTEGER PRIMARY KEY AUTOINCREMENT".into(), nullable: false },
                    ColDef { name: "entity_id".into(), sql_type: "INTEGER".into(), nullable: false },
                    ColDef { name: "payload".into(), sql_type: "TEXT".into(), nullable: false },
                ],
                indexes: vec![IdxDef {
                    name: "idx_audit_entity".into(),
                    cols: vec!["entity_id".into()],
                }],
            },
        );
    }
    map
}

fn diff_and_compile_sqlite(v1: &HashMap<String, TableDef>, v2: &HashMap<String, TableDef>) -> (usize, usize) {
    let mut ops = 0usize;
    let mut ddls: Vec<String> = Vec::new();
    let mut names: Vec<&String> = v2.keys().collect();
    names.sort();
    for tname in names {
        let t2 = &v2[tname];
        match v1.get(tname) {
            None => {
                ops += 1;
                let col_defs: Vec<String> = t2
                    .cols
                    .iter()
                    .map(|c| {
                        format!(
                            "\"{}\" {}{}",
                            c.name,
                            c.sql_type,
                            if c.nullable { "" } else { " NOT NULL" }
                        )
                    })
                    .collect();
                ddls.push(format!(
                    "CREATE TABLE \"{}\" ({})",
                    t2.name,
                    col_defs.join(", ")
                ));
                for idx in &t2.indexes {
                    ddls.push(format!(
                        "CREATE INDEX \"{}\" ON \"{}\" ({})",
                        idx.name,
                        t2.name,
                        idx.cols
                            .iter()
                            .map(|c| format!("\"{}\"", c))
                            .collect::<Vec<_>>()
                            .join(", ")
                    ));
                }
            }
            Some(t1) => {
                for c2 in &t2.cols {
                    if !t1.cols.iter().any(|c1| c1.name == c2.name) {
                        ops += 1;
                        ddls.push(format!(
                            "ALTER TABLE \"{}\" ADD COLUMN \"{}\" {}",
                            t2.name, c2.name, c2.sql_type
                        ));
                    }
                }
                for i2 in &t2.indexes {
                    if !t1.indexes.iter().any(|i1| i1.name == i2.name) {
                        ops += 1;
                        ddls.push(format!(
                            "CREATE INDEX \"{}\" ON \"{}\" ({})",
                            i2.name,
                            t2.name,
                            i2.cols
                                .iter()
                                .map(|c| format!("\"{}\"", c))
                                .collect::<Vec<_>>()
                                .join(", ")
                        ));
                    }
                }
            }
        }
    }
    (ops, ddls.len())
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let db_path = args.get(1).map(|s| s.as_str()).unwrap_or(":memory:");
    let mode = args.get(2).map(|s| s.as_str()).unwrap_or("all");

    let mut conn = SqliteConnection::establish(db_path).expect("failed to open sqlite db");

    if mode == "cold" {
        let one: i64 = diesel::select(diesel::dsl::sql::<BigInt>("1"))
            .get_result(&mut conn)
            .expect("select 1 failed");
        println!("{}", one);
        return;
    }

    for pragma in [
        "PRAGMA journal_mode = WAL",
        "PRAGMA synchronous = NORMAL",
        "PRAGMA foreign_keys = ON",
        "PRAGMA cache_size = -16000",
        "PRAGMA temp_store = MEMORY",
        "PRAGMA busy_timeout = 5000",
    ] {
        diesel::sql_query(pragma).execute(&mut conn).expect("pragma failed");
    }

    for ddl in [
        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, region TEXT NOT NULL, active INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1)",
        "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL, created_day INTEGER NOT NULL)",
        "CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)",
        "CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), method TEXT NOT NULL, settled_cents INTEGER NOT NULL)",
        "CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id)",
        "CREATE TABLE IF NOT EXISTS eager_orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL)",
        "CREATE INDEX IF NOT EXISTS idx_eager_orders_user_id ON eager_orders(user_id)",
    ] {
        diesel::sql_query(ddl).execute(&mut conn).expect("ddl failed");
    }

    let regions = ["us", "eu", "apac", "latam"];
    let statuses = ["paid", "pending", "refunded"];
    let methods = ["card", "wire", "wallet"];

    // Seed 2,000 users (untimed setup)
    let seed_users: Vec<User> = (1i64..=2000)
        .map(|uid| User {
            id: uid,
            name: format!("User_{}", uid),
            email: format!("user{}@bench.dev", uid),
            region: regions[(uid as usize) % 4].to_string(),
            active: if uid % 5 == 0 { 0 } else { 1 },
            version: 1,
        })
        .collect();
    conn.transaction::<_, diesel::result::Error, _>(|c| {
        for chunk in seed_users.chunks(150) {
            diesel::insert_into(users::table).values(chunk).execute(c)?;
        }
        Ok(())
    })
    .expect("seed users failed");

    // Seed 20,000 eager_orders (untimed setup)
    let seed_eo: Vec<EagerOrder> = (1i64..=20000)
        .map(|oid| EagerOrder {
            id: oid,
            user_id: ((oid - 1) % 2000) + 1,
            amount_cents: 500 + ((oid * 29) % 9500),
            status: statuses[(oid as usize) % 3].to_string(),
        })
        .collect();
    conn.transaction::<_, diesel::result::Error, _>(|c| {
        for chunk in seed_eo.chunks(200) {
            diesel::insert_into(eager_orders::table).values(chunk).execute(c)?;
        }
        Ok(())
    })
    .expect("seed eager_orders failed");

    // --- Workload 1: PK Point Lookup (100,000 ops) ---
    let t1 = Instant::now();
    let mut w1_checksum: i64 = 0;
    for i in 0i64..100000 {
        let uid = ((i * 48271 + 17) % 2000) + 1;
        let u: User = users::table.find(uid).first(&mut conn).expect("find failed");
        w1_checksum += u.id + u.active * 7 + (u.name.len() as i64) + u.version;
    }
    let w1_ms = t1.elapsed().as_secs_f64() * 1000.0;

    // --- Workload 2: Bulk Insert (50,000 rows, single tx batch) ---
    let order_rows: Vec<OrderRow> = (0i64..50000)
        .map(|i| OrderRow {
            id: i + 1,
            user_id: ((i * 7 + 3) % 2000) + 1,
            amount_cents: 500 + ((i * 37) % 9500),
            status: statuses[(i as usize) % 3].to_string(),
            created_day: 1 + (i % 365),
        })
        .collect();
    let t2 = Instant::now();
    conn.transaction::<_, diesel::result::Error, _>(|c| {
        for chunk in order_rows.chunks(150) {
            diesel::insert_into(orders::table).values(chunk).execute(c)?;
        }
        Ok(())
    })
    .expect("bulk insert failed");
    let w2_ms = t2.elapsed().as_secs_f64() * 1000.0;
    let (cnt2, sum2): (i64, Option<i64>) = orders::table
        .select((
            diesel::dsl::count_star(),
            diesel::dsl::sql::<diesel::sql_types::Nullable<BigInt>>("SUM(amount_cents)"),
        ))
        .first(&mut conn)
        .expect("w2 verify failed");
    let w2_checksum = cnt2 * 1_000_000_000 + sum2.unwrap_or(0);

    // Seed 20,000 payments (untimed setup for W3)
    let pay_rows: Vec<PaymentRow> = (1i64..=20000)
        .map(|pid| {
            let amt = 500 + (((pid - 1) * 37) % 9500);
            PaymentRow {
                id: pid,
                order_id: pid,
                method: methods[(pid as usize) % 3].to_string(),
                settled_cents: amt - (pid % 100),
            }
        })
        .collect();
    conn.transaction::<_, diesel::result::Error, _>(|c| {
        for chunk in pay_rows.chunks(200) {
            diesel::insert_into(payments::table).values(chunk).execute(c)?;
        }
        Ok(())
    })
    .expect("seed payments failed");

    // --- Workload 3: 3-Way JOIN + GROUP BY + HAVING + Aggregation (20 iterations) ---
    let t3 = Instant::now();
    let mut w3_checksum: i64 = 0;
    for _ in 0..20 {
        let rows: Vec<RegionAgg> = diesel::sql_query(
            "SELECT u.region AS region, COUNT(o.id) AS order_cnt, SUM(o.amount_cents) AS gross_cents, COALESCE(SUM(p.settled_cents), 0) AS settled_cents \
             FROM users u \
             INNER JOIN orders o ON u.id = o.user_id \
             LEFT JOIN payments p ON o.id = p.order_id \
             WHERE u.active = ? \
             GROUP BY u.region \
             HAVING SUM(o.amount_cents) > ? \
             ORDER BY gross_cents DESC",
        )
        .bind::<BigInt, _>(1i64)
        .bind::<BigInt, _>(1_000_000i64)
        .load(&mut conn)
        .expect("w3 failed");
        let mut iter_sum: i64 = (rows.len() as i64) * 1000;
        for r in &rows {
            let _ = &r.region;
            iter_sum += r.order_cnt + r.gross_cents + r.settled_cents;
        }
        w3_checksum = iter_sum;
    }
    let w3_ms = t3.elapsed().as_secs_f64() * 1000.0;

    // --- Workload 4: 1:N Eager Loading Relation Graph (2,000 Users + 20,000 Orders, 0 N+1) ---
    let t4 = Instant::now();
    let all_users: Vec<User> = users::table.order(users::id.asc()).load(&mut conn).expect("load users failed");
    let mut all_orders: Vec<EagerOrder> = Vec::with_capacity(20000);
    for chunk in all_users.chunks(500) {
        let mut part: Vec<EagerOrder> = EagerOrder::belonging_to(chunk)
            .load(&mut conn)
            .expect("belonging_to failed");
        all_orders.append(&mut part);
    }
    let grouped = all_orders.grouped_by(&all_users);
    let mut w4_checksum: i64 = 0;
    for (u, os) in all_users.iter().zip(grouped.iter()) {
        w4_checksum += u.id + (os.len() as i64) * 13;
        for o in os {
            w4_checksum += o.amount_cents;
        }
    }
    let w4_ms = t4.elapsed().as_secs_f64() * 1000.0;

    // --- Workload 5: Transactional Upsert + Optimistic Lock Update Churn (10,000 ops) ---
    let mut vers = vec![1i64; 2001];
    let t5 = Instant::now();
    let mut op_idx: i64 = 0;
    for _ in 0..100 {
        conn.transaction::<_, diesel::result::Error, _>(|c| {
            for _ in 0..50 {
                let uid = (op_idx % 2000) + 1;
                let cur_ver = vers[uid as usize];
                let act_val = (op_idx + uid) % 2;
                let new_name = format!("User_{}_u{}", uid, op_idx);
                let u_ins = User {
                    id: uid,
                    name: new_name.clone(),
                    email: format!("user{}@bench.dev", uid),
                    region: regions[(uid as usize) % 4].to_string(),
                    active: act_val,
                    version: cur_ver,
                };
                diesel::insert_into(users::table)
                    .values(&u_ins)
                    .on_conflict(users::id)
                    .do_update()
                    .set(users::name.eq(&new_name))
                    .execute(c)?;

                let updated = diesel::update(
                    users::table.filter(users::id.eq(uid).and(users::version.eq(cur_ver))),
                )
                .set((users::active.eq(act_val), users::version.eq(cur_ver + 1)))
                .execute(c)?;
                assert_eq!(updated, 1, "optimistic lock conflict");
                vers[uid as usize] = cur_ver + 1;
                op_idx += 1;
            }
            Ok(())
        })
        .expect("w5 failed");
    }
    let w5_ms = t5.elapsed().as_secs_f64() * 1000.0;
    let (v_sum, a_sum, u_cnt): (Option<i64>, Option<i64>, i64) = users::table
        .select((
            diesel::dsl::sql::<diesel::sql_types::Nullable<BigInt>>("SUM(version)"),
            diesel::dsl::sql::<diesel::sql_types::Nullable<BigInt>>("SUM(active)"),
            diesel::dsl::count_star(),
        ))
        .first(&mut conn)
        .expect("w5 verify failed");
    let w5_checksum = v_sum.unwrap_or(0) * 100_000 + a_sum.unwrap_or(0) * 10 + u_cnt;

    // --- Workload 6: 50-Table Schema Diff & Migration DDL Planning ---
    let t6 = Instant::now();
    let g1 = build_fifty_tables(1);
    let g2 = build_fifty_tables(2);
    let (ops_cnt, ddl_cnt) = diff_and_compile_sqlite(&g1, &g2);
    let w6_ms = t6.elapsed().as_secs_f64() * 1000.0;
    let w6_checksum = (ops_cnt as i64) * 1000 + (ddl_cnt as i64);

    println!(
        "{{\"engine\":\"diesel\",\"pk_lookup_ms\":{:.3},\"bulk_insert_ms\":{:.3},\"join_agg_ms\":{:.3},\"eager_load_ms\":{:.3},\"upsert_optlock_ms\":{:.3},\"schema_diff_ms\":{:.3},\"checksums\":{{\"pk_lookup\":{},\"bulk_insert\":{},\"join_agg\":{},\"eager_load\":{},\"upsert_optlock\":{},\"schema_diff\":{}}}}}",
        w1_ms, w2_ms, w3_ms, w4_ms, w5_ms, w6_ms,
        w1_checksum, w2_checksum, w3_checksum, w4_checksum, w5_checksum, w6_checksum
    );
}

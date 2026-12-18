#!/usr/bin/env python3
import json
import sys
import time
from sqlalchemy import (
    Column,
    Float,
    ForeignKey,
    Index,
    Integer,
    MetaData,
    String,
    Table,
    bindparam,
    create_engine,
    desc,
    func,
    insert,
    select,
    text,
    update,
)
from sqlalchemy.dialects import sqlite as sqlite_dialect
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload
from sqlalchemy.schema import CreateIndex, CreateTable


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False, unique=True)
    region: Mapped[str] = mapped_column(String, nullable=False)
    active: Mapped[int] = mapped_column(Integer, nullable=False)
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    orders: Mapped[list["EagerOrder"]] = relationship(back_populates="user")


class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    amount_cents: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String, nullable=False)
    created_day: Mapped[int] = mapped_column(Integer, nullable=False)


class Payment(Base):
    __tablename__ = "payments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), nullable=False, index=True)
    method: Mapped[str] = mapped_column(String, nullable=False)
    settled_cents: Mapped[int] = mapped_column(Integer, nullable=False)


class EagerOrder(Base):
    __tablename__ = "eager_orders"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    amount_cents: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String, nullable=False)
    user: Mapped["User"] = relationship(back_populates="orders")


def build_fifty_metadata(ver: int) -> MetaData:
    md = MetaData()
    for ti in range(50):
        tname = f"entity_{ti}"
        cols = [
            Column("id", Integer, primary_key=True, autoincrement=True),
            Column("tenant_id", Integer, nullable=False),
            Column("code", String, nullable=False, unique=True),
            Column("title", String, nullable=False),
            Column("amount", Integer, nullable=False, server_default="0"),
            Column("score", Float, nullable=True),
            Column("active", Integer, nullable=False, server_default="1"),
            Column("updated_at", String, nullable=True),
        ]
        if ver >= 2 and ti < 10:
            cols.append(Column("audit_tag", String, nullable=True))
        tbl = Table(tname, md, *cols)
        Index(f"idx_{tname}_tenant", tbl.c.tenant_id, tbl.c.active)
        if ver >= 2 and 10 <= ti < 15:
            Index(f"idx_{tname}_code_active", tbl.c.code, tbl.c.active)
    if ver >= 2:
        ae = Table(
            "audit_events",
            md,
            Column("id", Integer, primary_key=True, autoincrement=True),
            Column("entity_id", Integer, nullable=False),
            Column("payload", String, nullable=False),
        )
        Index("idx_audit_entity", ae.c.entity_id)
    return md


def diff_and_compile_sqlite(m1: MetaData, m2: MetaData):
    dial = sqlite_dialect.dialect()
    ops = 0
    ddls = []
    for tname in sorted(m2.tables.keys()):
        t2 = m2.tables[tname]
        t1 = m1.tables.get(tname)
        if t1 is None:
            ops += 1
            ddls.append(str(CreateTable(t2).compile(dialect=dial)))
            for idx in t2.indexes:
                ddls.append(str(CreateIndex(idx).compile(dialect=dial)))
        else:
            c1_names = {c.name for c in t1.columns}
            for c2 in t2.columns:
                if c2.name not in c1_names:
                    ops += 1
                    ddls.append(
                        f'ALTER TABLE "{t2.name}" ADD COLUMN "{c2.name}" {c2.type.compile(dialect=dial)}'
                    )
            i1_names = {i.name for i in t1.indexes}
            for i2 in t2.indexes:
                if i2.name not in i1_names:
                    ops += 1
                    ddls.append(str(CreateIndex(i2).compile(dialect=dial)))
    return ops, len(ddls)


def main():
    db_path = sys.argv[1] if len(sys.argv) >= 2 else ":memory:"
    mode = sys.argv[2] if len(sys.argv) >= 3 else "all"
    url = "sqlite:///:memory:" if db_path == ":memory:" else f"sqlite:///{db_path}"
    engine = create_engine(url, echo=False)

    if mode == "cold":
        with engine.connect() as conn:
            val = conn.execute(text("SELECT 1")).scalar_one()
            print(val)
        engine.dispose()
        return

    with engine.connect() as conn:
        for p in [
            "PRAGMA journal_mode = WAL",
            "PRAGMA synchronous = NORMAL",
            "PRAGMA foreign_keys = ON",
            "PRAGMA cache_size = -16000",
            "PRAGMA temp_store = MEMORY",
            "PRAGMA busy_timeout = 5000",
        ]:
            conn.execute(text(p))
        conn.commit()

    Base.metadata.create_all(engine)

    regions = ["us", "eu", "apac", "latam"]
    statuses = ["paid", "pending", "refunded"]
    methods = ["card", "wire", "wallet"]

    # Seed 2,000 users (untimed)
    seed_users = [
        {
            "id": uid,
            "name": f"User_{uid}",
            "email": f"user{uid}@bench.dev",
            "region": regions[uid % 4],
            "active": 0 if uid % 5 == 0 else 1,
            "version": 1,
        }
        for uid in range(1, 2001)
    ]
    with Session(engine) as s:
        for i in range(0, len(seed_users), 150):
            s.execute(insert(User), seed_users[i : i + 150])
        s.commit()

    # Seed 20,000 eager_orders (untimed)
    seed_eo = [
        {
            "id": oid,
            "user_id": ((oid - 1) % 2000) + 1,
            "amount_cents": 500 + ((oid * 29) % 9500),
            "status": statuses[oid % 3],
        }
        for oid in range(1, 20001)
    ]
    with Session(engine) as s:
        for i in range(0, len(seed_eo), 200):
            s.execute(insert(EagerOrder), seed_eo[i : i + 200])
        s.commit()

    # --- Workload 1: PK Point Lookup (100,000 ops) ---
    stmt_pk = select(User).where(User.id == bindparam("uid")).limit(1)
    t1 = time.perf_counter()
    w1_checksum = 0
    with Session(engine, autoflush=False) as s:
        for i in range(100000):
            uid = ((i * 48271 + 17) % 2000) + 1
            u = s.scalars(stmt_pk, {"uid": uid}, execution_options={"populate_existing": True}).one()
            w1_checksum += u.id + u.active * 7 + len(u.name) + u.version
    w1_ms = (time.perf_counter() - t1) * 1000.0

    # --- Workload 2: Bulk Insert (50,000 rows, single tx batch) ---
    order_rows = [
        {
            "id": i + 1,
            "user_id": ((i * 7 + 3) % 2000) + 1,
            "amount_cents": 500 + ((i * 37) % 9500),
            "status": statuses[i % 3],
            "created_day": 1 + (i % 365),
        }
        for i in range(50000)
    ]
    t2 = time.perf_counter()
    with Session(engine) as s:
        for i in range(0, len(order_rows), 150):
            s.execute(insert(Order), order_rows[i : i + 150])
        s.commit()
    w2_ms = (time.perf_counter() - t2) * 1000.0
    with engine.connect() as conn:
        cnt2, sum2 = conn.execute(text("SELECT COUNT(*), SUM(amount_cents) FROM orders")).one()
    w2_checksum = int(cnt2) * 1_000_000_000 + int(sum2)

    # Seed 20,000 payments (untimed)
    pay_rows = [
        {
            "id": pid,
            "order_id": pid,
            "method": methods[pid % 3],
            "settled_cents": (500 + (((pid - 1) * 37) % 9500)) - (pid % 100),
        }
        for pid in range(1, 20001)
    ]
    with Session(engine) as s:
        for i in range(0, len(pay_rows), 200):
            s.execute(insert(Payment), pay_rows[i : i + 200])
        s.commit()

    # --- Workload 3: 3-Way JOIN + GROUP BY + HAVING + Aggregation (20 iterations) ---
    agg_stmt = (
        select(
            User.region,
            func.count(Order.id).label("order_cnt"),
            func.sum(Order.amount_cents).label("gross_cents"),
            func.coalesce(func.sum(Payment.settled_cents), 0).label("settled_cents"),
        )
        .join(Order, User.id == Order.user_id)
        .outerjoin(Payment, Order.id == Payment.order_id)
        .where(User.active == 1)
        .group_by(User.region)
        .having(func.sum(Order.amount_cents) > 1_000_000)
        .order_by(desc(func.sum(Order.amount_cents)))
    )
    t3 = time.perf_counter()
    w3_checksum = 0
    with Session(engine) as s:
        for _ in range(20):
            rows = s.execute(agg_stmt).all()
            iter_sum = len(rows) * 1000
            for r in rows:
                iter_sum += int(r[1]) + int(r[2]) + int(r[3])
            w3_checksum = iter_sum
    w3_ms = (time.perf_counter() - t3) * 1000.0

    # --- Workload 4: 1:N Eager Loading Relation Graph (2,000 Users + 20,000 Orders, 0 N+1) ---
    t4 = time.perf_counter()
    with Session(engine) as s:
        all_users = s.scalars(select(User).options(selectinload(User.orders)).order_by(User.id)).all()
        w4_checksum = 0
        for u in all_users:
            w4_checksum += u.id + len(u.orders) * 13
            for o in u.orders:
                w4_checksum += o.amount_cents
    w4_ms = (time.perf_counter() - t4) * 1000.0

    # --- Workload 5: Transactional Upsert + Optimistic Lock Update Churn (10,000 ops) ---
    vers = [1] * 2001
    t5 = time.perf_counter()
    op_idx = 0
    with Session(engine, autoflush=False) as s:
        for _ in range(100):
            with s.begin():
                for _ in range(50):
                    uid = (op_idx % 2000) + 1
                    cur_ver = vers[uid]
                    act_val = (op_idx + uid) % 2
                    new_name = f"User_{uid}_u{op_idx}"
                    ins = sqlite_insert(User).values(
                        id=uid,
                        name=new_name,
                        email=f"user{uid}@bench.dev",
                        region=regions[uid % 4],
                        active=act_val,
                        version=cur_ver,
                    )
                    ins = ins.on_conflict_do_update(index_elements=[User.id], set_={"name": new_name})
                    s.execute(ins)

                    res = s.execute(
                        update(User)
                        .where(User.id == uid, User.version == cur_ver)
                        .values(active=act_val, version=cur_ver + 1)
                    )
                    if res.rowcount != 1:
                        raise RuntimeError(f"optimistic lock conflict uid={uid} ver={cur_ver}")
                    vers[uid] = cur_ver + 1
                    op_idx += 1
    w5_ms = (time.perf_counter() - t5) * 1000.0
    with engine.connect() as conn:
        v_sum, a_sum, u_cnt = conn.execute(text("SELECT SUM(version), SUM(active), COUNT(*) FROM users")).one()
    w5_checksum = int(v_sum) * 100_000 + int(a_sum) * 10 + int(u_cnt)

    # --- Workload 6: 50-Table Schema Diff & Migration DDL Planning ---
    t6 = time.perf_counter()
    m1 = build_fifty_metadata(1)
    m2 = build_fifty_metadata(2)
    ops_cnt, ddl_cnt = diff_and_compile_sqlite(m1, m2)
    w6_ms = (time.perf_counter() - t6) * 1000.0
    w6_checksum = ops_cnt * 1000 + ddl_cnt

    engine.dispose()
    print(
        json.dumps(
            {
                "engine": "sqlalchemy",
                "pk_lookup_ms": round(w1_ms, 3),
                "bulk_insert_ms": round(w2_ms, 3),
                "join_agg_ms": round(w3_ms, 3),
                "eager_load_ms": round(w4_ms, 3),
                "upsert_optlock_ms": round(w5_ms, 3),
                "schema_diff_ms": round(w6_ms, 3),
                "checksums": {
                    "pk_lookup": w1_checksum,
                    "bulk_insert": w2_checksum,
                    "join_agg": w3_checksum,
                    "eager_load": w4_checksum,
                    "upsert_optlock": w5_checksum,
                    "schema_diff": w6_checksum,
                },
            }
        )
    )


if __name__ == "__main__":
    main()

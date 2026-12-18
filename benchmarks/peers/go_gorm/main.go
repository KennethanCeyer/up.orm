package main

import (
	"encoding/json"
	"fmt"
	"os"
	"sort"
	"strings"
	"time"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
	"gorm.io/gorm/logger"
)

type User struct {
	ID      int64        `gorm:"primaryKey;autoIncrement:false;column:id"`
	Name    string       `gorm:"not null;column:name"`
	Email   string       `gorm:"not null;uniqueIndex;column:email"`
	Region  string       `gorm:"not null;column:region"`
	Active  int64        `gorm:"not null;column:active"`
	Version int64        `gorm:"not null;default:1;column:version"`
	Orders  []EagerOrder `gorm:"foreignKey:UserID;references:ID"`
}

func (User) TableName() string { return "users" }

type Order struct {
	ID          int64  `gorm:"primaryKey;autoIncrement:false;column:id"`
	UserID      int64  `gorm:"not null;index:idx_orders_user_id;column:user_id"`
	AmountCents int64  `gorm:"not null;column:amount_cents"`
	Status      string `gorm:"not null;column:status"`
	CreatedDay  int64  `gorm:"not null;column:created_day"`
}

func (Order) TableName() string { return "orders" }

type Payment struct {
	ID           int64  `gorm:"primaryKey;autoIncrement:false;column:id"`
	OrderID      int64  `gorm:"not null;index:idx_payments_order_id;column:order_id"`
	Method       string `gorm:"not null;column:method"`
	SettledCents int64  `gorm:"not null;column:settled_cents"`
}

func (Payment) TableName() string { return "payments" }

type EagerOrder struct {
	ID          int64  `gorm:"primaryKey;autoIncrement:false;column:id"`
	UserID      int64  `gorm:"not null;index:idx_eager_orders_user_id;column:user_id"`
	AmountCents int64  `gorm:"not null;column:amount_cents"`
	Status      string `gorm:"not null;column:status"`
}

func (EagerOrder) TableName() string { return "eager_orders" }

type RegionAgg struct {
	Region       string `gorm:"column:region"`
	OrderCnt     int64  `gorm:"column:order_cnt"`
	GrossCents   int64  `gorm:"column:gross_cents"`
	SettledCents int64  `gorm:"column:settled_cents"`
}

type colDef struct {
	Name     string
	SqlType  string
	Nullable bool
}

type idxDef struct {
	Name string
	Cols []string
}

type tableDef struct {
	Name    string
	Cols    []colDef
	Indexes []idxDef
}

func buildFiftyTables(ver int) map[string]tableDef {
	m := make(map[string]tableDef, 52)
	for ti := 0; ti < 50; ti++ {
		tname := fmt.Sprintf("entity_%d", ti)
		cols := []colDef{
			{"id", "INTEGER PRIMARY KEY AUTOINCREMENT", false},
			{"tenant_id", "INTEGER", false},
			{"code", "TEXT UNIQUE", false},
			{"title", "TEXT", false},
			{"amount", "INTEGER DEFAULT 0", false},
			{"score", "REAL", true},
			{"active", "INTEGER DEFAULT 1", false},
			{"updated_at", "TEXT", true},
		}
		idxs := []idxDef{
			{fmt.Sprintf("idx_%s_tenant", tname), []string{"tenant_id", "active"}},
		}
		if ver >= 2 && ti < 10 {
			cols = append(cols, colDef{"audit_tag", "TEXT", true})
		}
		if ver >= 2 && ti >= 10 && ti < 15 {
			idxs = append(idxs, idxDef{fmt.Sprintf("idx_%s_code_active", tname), []string{"code", "active"}})
		}
		m[tname] = tableDef{Name: tname, Cols: cols, Indexes: idxs}
	}
	if ver >= 2 {
		m["audit_events"] = tableDef{
			Name: "audit_events",
			Cols: []colDef{
				{"id", "INTEGER PRIMARY KEY AUTOINCREMENT", false},
				{"entity_id", "INTEGER", false},
				{"payload", "TEXT", false},
			},
			Indexes: []idxDef{
				{"idx_audit_entity", []string{"entity_id"}},
			},
		}
	}
	return m
}

func diffAndCompileSqlite(v1, v2 map[string]tableDef) (int64, int64) {
	names := make([]string, 0, len(v2))
	for k := range v2 {
		names = append(names, k)
	}
	sort.Strings(names)
	var ops int64
	ddls := make([]string, 0, 32)
	for _, tname := range names {
		t2 := v2[tname]
		t1, ok := v1[tname]
		if !ok {
			ops++
			parts := make([]string, 0, len(t2.Cols))
			for _, c := range t2.Cols {
				nn := ""
				if !c.Nullable {
					nn = " NOT NULL"
				}
				parts = append(parts, fmt.Sprintf("\"%s\" %s%s", c.Name, c.SqlType, nn))
			}
			ddls = append(ddls, fmt.Sprintf("CREATE TABLE \"%s\" (%s)", t2.Name, strings.Join(parts, ", ")))
			for _, idx := range t2.Indexes {
				quoted := make([]string, len(idx.Cols))
				for i, c := range idx.Cols {
					quoted[i] = fmt.Sprintf("\"%s\"", c)
				}
				ddls = append(ddls, fmt.Sprintf("CREATE INDEX \"%s\" ON \"%s\" (%s)", idx.Name, t2.Name, strings.Join(quoted, ", ")))
			}
		} else {
			for _, c2 := range t2.Cols {
				found := false
				for _, c1 := range t1.Cols {
					if c1.Name == c2.Name {
						found = true
						break
					}
				}
				if !found {
					ops++
					ddls = append(ddls, fmt.Sprintf("ALTER TABLE \"%s\" ADD COLUMN \"%s\" %s", t2.Name, c2.Name, c2.SqlType))
				}
			}
			for _, i2 := range t2.Indexes {
				found := false
				for _, i1 := range t1.Indexes {
					if i1.Name == i2.Name {
						found = true
						break
					}
				}
				if !found {
					ops++
					quoted := make([]string, len(i2.Cols))
					for i, c := range i2.Cols {
						quoted[i] = fmt.Sprintf("\"%s\"", c)
					}
					ddls = append(ddls, fmt.Sprintf("CREATE INDEX \"%s\" ON \"%s\" (%s)", i2.Name, t2.Name, strings.Join(quoted, ", ")))
				}
			}
		}
	}
	return ops, int64(len(ddls))
}

func must(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	dbPath := ":memory:"
	mode := "all"
	if len(os.Args) >= 2 {
		dbPath = os.Args[1]
	}
	if len(os.Args) >= 3 {
		mode = os.Args[2]
	}

	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger:                 logger.Default.LogMode(logger.Silent),
		PrepareStmt:            false,
		SkipDefaultTransaction: true,
	})
	must(err)
	sqlDB, err := db.DB()
	must(err)
	sqlDB.SetMaxOpenConns(1)
	readDB := db.Session(&gorm.Session{PrepareStmt: true})

	if mode == "cold" {
		var one int64
		must(db.Raw("SELECT 1").Scan(&one).Error)
		fmt.Println(one)
		return
	}

	for _, p := range []string{
		"PRAGMA journal_mode = WAL",
		"PRAGMA synchronous = NORMAL",
		"PRAGMA foreign_keys = ON",
		"PRAGMA cache_size = -16000",
		"PRAGMA temp_store = MEMORY",
		"PRAGMA busy_timeout = 5000",
	} {
		must(db.Exec(p).Error)
	}

	for _, ddl := range []string{
		"CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, region TEXT NOT NULL, active INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1)",
		"CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL, created_day INTEGER NOT NULL)",
		"CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)",
		"CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), method TEXT NOT NULL, settled_cents INTEGER NOT NULL)",
		"CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id)",
		"CREATE TABLE IF NOT EXISTS eager_orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), amount_cents INTEGER NOT NULL, status TEXT NOT NULL)",
		"CREATE INDEX IF NOT EXISTS idx_eager_orders_user_id ON eager_orders(user_id)",
	} {
		must(db.Exec(ddl).Error)
	}

	regions := []string{"us", "eu", "apac", "latam"}
	statuses := []string{"paid", "pending", "refunded"}
	methods := []string{"card", "wire", "wallet"}

	seedUsers := make([]User, 2000)
	for i := 0; i < 2000; i++ {
		uid := int64(i + 1)
		act := int64(1)
		if uid%5 == 0 {
			act = 0
		}
		seedUsers[i] = User{
			ID:      uid,
			Name:    fmt.Sprintf("User_%d", uid),
			Email:   fmt.Sprintf("user%d@bench.dev", uid),
			Region:  regions[uid%4],
			Active:  act,
			Version: 1,
		}
	}
	must(db.Transaction(func(tx *gorm.DB) error {
		for i := 0; i < len(seedUsers); i += 150 {
			end := i + 150
			if end > len(seedUsers) {
				end = len(seedUsers)
			}
			batch := seedUsers[i:end]
			if err := tx.Create(&batch).Error; err != nil {
				return err
			}
		}
		return nil
	}))

	seedEo := make([]EagerOrder, 20000)
	for i := 0; i < 20000; i++ {
		oid := int64(i + 1)
		seedEo[i] = EagerOrder{
			ID:          oid,
			UserID:      ((oid - 1) % 2000) + 1,
			AmountCents: 500 + ((oid * 29) % 9500),
			Status:      statuses[oid%3],
		}
	}
	must(db.Transaction(func(tx *gorm.DB) error {
		for i := 0; i < len(seedEo); i += 200 {
			end := i + 200
			if end > len(seedEo) {
				end = len(seedEo)
			}
			batch := seedEo[i:end]
			if err := tx.Create(&batch).Error; err != nil {
				return err
			}
		}
		return nil
	}))

	// --- Workload 1: PK Point Lookup (100,000 ops) ---
	t1 := time.Now()
	var w1Checksum int64
	for i := int64(0); i < 100000; i++ {
		uid := ((i*48271 + 17) % 2000) + 1
		var u User
		must(readDB.First(&u, uid).Error)
		w1Checksum += u.ID + u.Active*7 + int64(len(u.Name)) + u.Version
	}
	w1Ms := float64(time.Since(t1).Nanoseconds()) / 1e6

	// --- Workload 2: Bulk Insert (50,000 rows, single tx batch) ---
	orderRows := make([]Order, 50000)
	for i := int64(0); i < 50000; i++ {
		orderRows[i] = Order{
			ID:          i + 1,
			UserID:      ((i*7 + 3) % 2000) + 1,
			AmountCents: 500 + ((i * 37) % 9500),
			Status:      statuses[i%3],
			CreatedDay:  1 + (i % 365),
		}
	}
	t2 := time.Now()
	must(db.Transaction(func(tx *gorm.DB) error {
		for i := 0; i < len(orderRows); i += 150 {
			end := i + 150
			if end > len(orderRows) {
				end = len(orderRows)
			}
			batch := orderRows[i:end]
			if err := tx.Create(&batch).Error; err != nil {
				return err
			}
		}
		return nil
	}))
	w2Ms := float64(time.Since(t2).Nanoseconds()) / 1e6
	var w2Row struct {
		Cnt int64
		Sum int64
	}
	must(db.Raw("SELECT COUNT(*) AS cnt, SUM(amount_cents) AS sum FROM orders").Scan(&w2Row).Error)
	w2Checksum := w2Row.Cnt*1_000_000_000 + w2Row.Sum

	// Seed 20,000 payments (untimed setup)
	payRows := make([]Payment, 20000)
	for i := int64(0); i < 20000; i++ {
		pid := i + 1
		amt := 500 + ((i * 37) % 9500)
		payRows[i] = Payment{
			ID:           pid,
			OrderID:      pid,
			Method:       methods[pid%3],
			SettledCents: amt - (pid % 100),
		}
	}
	must(db.Transaction(func(tx *gorm.DB) error {
		for i := 0; i < len(payRows); i += 200 {
			end := i + 200
			if end > len(payRows) {
				end = len(payRows)
			}
			batch := payRows[i:end]
			if err := tx.Create(&batch).Error; err != nil {
				return err
			}
		}
		return nil
	}))

	// --- Workload 3: 3-Way JOIN + GROUP BY + HAVING + Aggregation (20 iterations) ---
	t3 := time.Now()
	var w3Checksum int64
	for iter := 0; iter < 20; iter++ {
		var rows []RegionAgg
		must(readDB.Table("users u").
			Select("u.region AS region, COUNT(o.id) AS order_cnt, SUM(o.amount_cents) AS gross_cents, COALESCE(SUM(p.settled_cents), 0) AS settled_cents").
			Joins("INNER JOIN orders o ON u.id = o.user_id").
			Joins("LEFT JOIN payments p ON o.id = p.order_id").
			Where("u.active = ?", 1).
			Group("u.region").
			Having("SUM(o.amount_cents) > ?", 1000000).
			Order("gross_cents DESC").
			Scan(&rows).Error)
		iterSum := int64(len(rows)) * 1000
		for _, r := range rows {
			iterSum += r.OrderCnt + r.GrossCents + r.SettledCents
		}
		w3Checksum = iterSum
	}
	w3Ms := float64(time.Since(t3).Nanoseconds()) / 1e6

	// --- Workload 4: 1:N Eager Loading Relation Graph (2,000 Users + 20,000 Orders, 0 N+1) ---
	t4 := time.Now()
	var loadedUsers []User
	must(readDB.Preload("Orders").Order("id ASC").Find(&loadedUsers).Error)
	var w4Checksum int64
	for _, u := range loadedUsers {
		w4Checksum += u.ID + int64(len(u.Orders))*13
		for _, o := range u.Orders {
			w4Checksum += o.AmountCents
		}
	}
	w4Ms := float64(time.Since(t4).Nanoseconds()) / 1e6

	// --- Workload 5: Transactional Upsert + Optimistic Lock Update Churn (10,000 ops) ---
	vers := make([]int64, 2001)
	for i := range vers {
		vers[i] = 1
	}
	t5 := time.Now()
	var opIdx int64
	for b := 0; b < 100; b++ {
		must(db.Transaction(func(tx *gorm.DB) error {
			for k := 0; k < 50; k++ {
				uid := (opIdx % 2000) + 1
				curVer := vers[uid]
				actVal := (opIdx + uid) % 2
				u := User{
					ID:      uid,
					Name:    fmt.Sprintf("User_%d_u%d", uid, opIdx),
					Email:   fmt.Sprintf("user%d@bench.dev", uid),
					Region:  regions[uid%4],
					Active:  actVal,
					Version: curVer,
				}
				if err := tx.Clauses(clause.OnConflict{
					Columns:   []clause.Column{{Name: "id"}},
					DoUpdates: clause.AssignmentColumns([]string{"name"}),
				}).Create(&u).Error; err != nil {
					return err
				}
				res := tx.Model(&User{}).
					Where("id = ? AND version = ?", uid, curVer).
					Updates(map[string]any{"active": actVal, "version": curVer + 1})
				if res.Error != nil {
					return res.Error
				}
				if res.RowsAffected != 1 {
					return fmt.Errorf("optimistic lock conflict uid=%d ver=%d", uid, curVer)
				}
				vers[uid] = curVer + 1
				opIdx++
			}
			return nil
		}))
	}
	w5Ms := float64(time.Since(t5).Nanoseconds()) / 1e6
	var w5Row struct {
		VSum int64
		ASum int64
		Cnt  int64
	}
	must(db.Raw("SELECT SUM(version) AS v_sum, SUM(active) AS a_sum, COUNT(*) AS cnt FROM users").Scan(&w5Row).Error)
	w5Checksum := w5Row.VSum*100000 + w5Row.ASum*10 + w5Row.Cnt

	// --- Workload 6: 50-Table Schema Diff & Migration DDL Planning ---
	t6 := time.Now()
	g1 := buildFiftyTables(1)
	g2 := buildFiftyTables(2)
	opsCnt, ddlCnt := diffAndCompileSqlite(g1, g2)
	w6Ms := float64(time.Since(t6).Nanoseconds()) / 1e6
	w6Checksum := opsCnt*1000 + ddlCnt

	payload := map[string]any{
		"engine":            "gorm",
		"pk_lookup_ms":      w1Ms,
		"bulk_insert_ms":    w2Ms,
		"join_agg_ms":       w3Ms,
		"eager_load_ms":     w4Ms,
		"upsert_optlock_ms": w5Ms,
		"schema_diff_ms":    w6Ms,
		"checksums": map[string]int64{
			"pk_lookup":      w1Checksum,
			"bulk_insert":    w2Checksum,
			"join_agg":       w3Checksum,
			"eager_load":     w4Checksum,
			"upsert_optlock": w5Checksum,
			"schema_diff":    w6Checksum,
		},
	}
	raw, err := json.Marshal(payload)
	must(err)
	fmt.Println(string(raw))
}

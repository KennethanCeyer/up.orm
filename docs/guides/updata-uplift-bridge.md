# Bridging `up.orm` with `up.data` Analytics and `uplift` HTTP APIs

Because `up.orm` shares `up`'s zero-GC memory model and standard `json` / `StrBuf` primitives, query results bridge cleanly into `up.data` columnar analytics (CSV/JSON interchange) and `uplift` REST API handlers without intermediate ORM-specific serializers.

## End-to-End Flow

1. **Query with `up.orm`**: Run a parameterized aggregate or filtered query returning a `ResultSet` (or stream rows directly through `eachRow(RowReader)` for large exports).
2. **Columnar CSV export for `up.data`**: Iterate `rs.columns` and `rs.rows` into a `StrBuf` (or stream chunks via `eachChunk(500, ...)` to keep RSS flat on multi-million-row tables).
3. **JSON API payload for `uplift`**: Serialize each `Row` into a `json.object()` inside a `json.array()` for zero-boilerplate REST responses.

## Complete Runnable Example

```up
import json
import {
    ColumnMeta,
    ResultSet,
    SqlType,
    SqlValue,
    TableMeta,
    dbSqlite,
    sqlFloat,
    sqlInt,
    sqlStr
} from up.orm

func resultSetToCsv(rs: ResultSet) -> str {
    sb = StrBuf()
    for ci in range(len(rs.columns)) {
        if ci > 0 { sb.append(",") }
        sb.append(rs.columns[ci])
    }
    sb.append("\n")
    for ri in range(rs.rowCount()) {
        row = rs.rows[ri]
        for ci in range(row.len()) {
            if ci > 0 { sb.append(",") }
            sb.append(row.at(ci).toDisplay())
        }
        sb.append("\n")
    }
    return sb.str()
}

func resultSetToApiJson(rs: ResultSet) -> str {
    arr = json.array()
    for ri in range(rs.rowCount()) {
        row = rs.rows[ri]
        obj = json.object()
        for ci in range(len(rs.columns)) {
            _ = obj.setStr(rs.columns[ci], row.at(ci).toDisplay())
        }
        _ = arr.push(obj)
    }
    root = json.object()
    _ = root.setInt("count", rs.rowCount())
    _ = root.set("data", arr)
    return root.stringify()
}

func main() {
    metrics = TableMeta("Metric", "metrics")
        .addColumn(ColumnMeta("id", "id", SqlType.Int64, false).primaryKey(true))
        .addColumn(ColumnMeta("service", "service", SqlType.Str, false))
        .addColumn(ColumnMeta("latencyMs", "latency_ms", SqlType.Float64, false))

    with dbSqlite(":memory:") as db {
        db.createTable(metrics, true)
        rows = List<Map<str, SqlValue>>()
        for item in [("api", 4.2), ("auth", 1.8), ("billing", 7.5)] {
            m = Map<str, SqlValue>()
            m["service"] = sqlStr(item.0)
            m["latency_ms"] = sqlFloat(item.1)
            rows.push(m)
        }
        _ = db.insertMany("metrics", rows)

        rs = db.query("metrics").select(["service", "latency_ms"]).orderBy("id").all()
        csv = resultSetToCsv(rs)
        apiPayload = resultSetToApiJson(rs)
        parsed = json.parse(apiPayload)
        print("CSV lines:", len(csv.trim().split("\n")), "| JSON count:", parsed.get("count").asInt())
    }
}
```

## Running the Full Bridge Example

```bash
up run -O3 examples/updata_uplift_bridge.up
```

Expected output:

```text
CSV rows ready for up.data: 4
uplift JSON response count: 3 | valid JSON: true | csv bytes: 79
```

## Streaming Large Exports

For tables with hundreds of thousands of rows, prefer `.eachChunk(500, func(idx, chunk) { ... })` or `.eachRow(func(r: RowReader) { ... })` so your HTTP handler or ETL pipeline streams directly to disk/socket with bounded memory instead of materializing the full `ResultSet`.

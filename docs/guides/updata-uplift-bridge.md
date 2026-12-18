# Bridging `up.orm` to `up.data` and `uplift`

Stream query results out of `up.orm` directly into columnar CSV payloads for `up.data` DataFrames or zero-copy JSON responses for `uplift` HTTP APIs using `RowReader`.

Runnable source: [examples/updata_uplift_bridge.up](../../examples/updata_uplift_bridge.up).

## Run Locally

```bash
up run -O2 examples/updata_uplift_bridge.up
```

## Zero-Copy Streaming Pattern

`db.query("sales").filter(...).eachRow((reader: RowReader) => { ... })` reads typed integers, floats, booleans, and strings straight from `sqlite3_column_*` without allocating intermediate `Row` maps or boxed `SqlValue` objects.

#!/usr/bin/env node
/**
 * Generates flat monochrome Light & Dark SVG diagrams for up.orm docs:
 *  - docs/assets/erd_dark.svg, docs/assets/erd_light.svg
 *  - docs/assets/diff_dark.svg, docs/assets/diff_light.svg
 *  - mirrored into website/public/assets/
 *
 * Strictly adheres to the up ecosystem monochrome design system (zero drop shadows,
 * sharp 1px borders, Roboto Mono + Gilroy/sans typography).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkMode = process.argv.includes("--check");

const THEMES = {
  dark: {
    bg: "#000000",
    surface: "#111111",
    surfaceAlt: "#1a1a1a",
    border: "#262626",
    borderStrong: "#3f3f46",
    text: "#ffffff",
    textMuted: "#a1a1aa",
    textSubtle: "#71717a",
    badgeBg: "#1a1a1a",
    badgeBorder: "#3f3f46",
    badgePkBg: "#ffffff",
    badgePkText: "#000000",
    line: "#71717a",
    lineAccent: "#ffffff",
    addBg: "#1a1a1a",
    addBorder: "#52525b",
    addText: "#ffffff",
    warnBg: "#000000",
    warnBorder: "#a1a1aa",
    warnText: "#ffffff"
  },
  light: {
    bg: "#ffffff",
    surface: "#fafafa",
    surfaceAlt: "#f4f4f5",
    border: "#eaeaea",
    borderStrong: "#d4d4d8",
    text: "#101216",
    textMuted: "#52525b",
    textSubtle: "#71717a",
    badgeBg: "#f4f4f5",
    badgeBorder: "#d4d4d8",
    badgePkBg: "#101216",
    badgePkText: "#ffffff",
    line: "#a1a1aa",
    lineAccent: "#101216",
    addBg: "#f4f4f5",
    addBorder: "#d4d4d8",
    addText: "#101216",
    warnBg: "#ffffff",
    warnBorder: "#52525b",
    warnText: "#101216"
  }
};

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderEntityBox(t, x, y, w, name, subtitle, cols) {
  const headerH = 38;
  const rowH = 24;
  const h = headerH + cols.length * rowH + 10;
  let out = `<g transform="translate(${x}, ${y})">\n`;
  out += `  <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>\n`;
  out += `  <path d="M0 8 Q0 0 8 0 L${w - 8} 0 Q${w} 0 ${w} 8 L${w} ${headerH} L0 ${headerH} Z" fill="${t.surfaceAlt}"/>\n`;
  out += `  <line x1="0" y1="${headerH}" x2="${w}" y2="${headerH}" stroke="${t.border}" stroke-width="1"/>\n`;
  out += `  <text x="14" y="23" font-family="'Roboto Mono', ui-monospace, monospace" font-size="13" font-weight="700" fill="${t.text}">${esc(name)}</text>\n`;
  out += `  <text x="${w - 14}" y="23" text-anchor="end" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textSubtle}">${esc(subtitle)}</text>\n`;

  cols.forEach((c, idx) => {
    const ry = headerH + 20 + idx * rowH;
    const isPk = c.key === "PK";
    if (c.key) {
      const bx = 12;
      const by = ry - 11;
      const bw = 26;
      const bh = 15;
      out += `  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="${isPk ? t.badgePkBg : t.badgeBg}" stroke="${isPk ? t.badgePkBg : t.badgeBorder}" stroke-width="1"/>\n`;
      out += `  <text x="${bx + bw / 2}" y="${ry}" text-anchor="middle" font-family="'Roboto Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" fill="${isPk ? t.badgePkText : t.textMuted}">${esc(c.key)}</text>\n`;
    }
    out += `  <text x="${c.key ? 46 : 14}" y="${ry}" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11.5" fill="${t.text}">${esc(c.name)}</text>\n`;
    out += `  <text x="${w - 14}" y="${ry}" text-anchor="end" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textMuted}">${esc(c.type)}</text>\n`;
  });

  out += `</g>\n`;
  return { svg: out, h };
}

function renderErdSvg(mode) {
  const t = THEMES[mode];
  const W = 920;
  const H = 500;

  const tenants = renderEntityBox(t, 32, 64, 240, "tenants", "@table", [
    { key: "PK", name: "id", type: "int64" },
    { key: "UK", name: "slug", type: "varchar(64)" },
    { key: "", name: "plan", type: "varchar(32)" },
    { key: "", name: "created_at", type: "timestamptz" }
  ]);

  const users = renderEntityBox(t, 340, 56, 250, "users", "@softDelete", [
    { key: "PK", name: "id", type: "int64" },
    { key: "FK", name: "tenant_id", type: "int64" },
    { key: "UK", name: "email", type: "varchar(180)" },
    { key: "", name: "user_name", type: "varchar(120)" },
    { key: "", name: "deleted_at", type: "timestamptz?" }
  ]);

  const orders = renderEntityBox(t, 648, 56, 240, "orders", "@version", [
    { key: "PK", name: "id", type: "int64" },
    { key: "FK", name: "user_id", type: "int64" },
    { key: "", name: "status", type: "varchar(24)" },
    { key: "", name: "total", type: "float64" },
    { key: "", name: "version", type: "int64" }
  ]);

  const products = renderEntityBox(t, 32, 276, 240, "products", "composite PK", [
    { key: "PK", name: "tenant_id", type: "int64" },
    { key: "PK", name: "sku", type: "varchar(64)" },
    { key: "", name: "title", type: "varchar(160)" },
    { key: "", name: "price_cents", type: "int64" }
  ]);

  const orderItems = renderEntityBox(t, 340, 276, 250, "order_items", "N:M join", [
    { key: "PK", name: "order_id", type: "int64" },
    { key: "PK", name: "sku", type: "varchar(64)" },
    { key: "FK", name: "tenant_id", type: "int64" },
    { key: "", name: "qty", type: "int64" },
    { key: "", name: "unit_cents", type: "int64" }
  ]);

  const payments = renderEntityBox(t, 648, 286, 240, "payments", "@encrypted", [
    { key: "PK", name: "id", type: "int64" },
    { key: "FK", name: "order_id", type: "int64" },
    { key: "", name: "card_token", type: "aead_blob" },
    { key: "", name: "settled_at", type: "timestamptz?" }
  ]);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="up.orm generated Entity-Relationship Diagram showing tenants, users, orders, products, order_items, and payments">
  <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>

  <!-- Header bar -->
  <text x="32" y="34" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="0.06em" fill="${t.textMuted}">UP.ORM / AUTO-GENERATED SCHEMA ERD (EXPORTED FROM SCHEMAGRAPH)</text>
  <text x="${W - 32}" y="34" text-anchor="end" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textSubtle}">6 tables · 6 foreign keys · Mermaid &amp; DOT</text>

  <!-- Relationship connectors with crow's-foot markers -->
  <g fill="none" stroke="${t.line}" stroke-width="1.4" stroke-linecap="round">
    <!-- tenants (id) 1:N users (tenant_id) -->
    <path d="M 272 114 L 340 130"/>
    <line x1="280" y1="108" x2="280" y2="120"/>
    <path d="M 328 124 L 340 130 L 328 136"/>

    <!-- users (id) 1:N orders (user_id) -->
    <path d="M 590 108 L 648 130"/>
    <line x1="598" y1="102" x2="598" y2="114"/>
    <path d="M 636 124 L 648 130 L 636 136"/>

    <!-- tenants (id) 1:N products (tenant_id) -->
    <path d="M 152 210 L 152 276"/>
    <line x1="146" y1="218" x2="158" y2="218"/>
    <path d="M 146 264 L 152 276 L 158 264"/>

    <!-- products (tenant_id, sku) 1:N order_items -->
    <path d="M 272 340 L 340 350"/>
    <line x1="280" y1="334" x2="280" y2="346"/>
    <path d="M 328 344 L 340 350 L 328 356"/>

    <!-- orders (id) 1:N order_items (order_id) -->
    <path d="M 648 188 C 618 188, 622 326, 590 326"/>
    <line x1="640" y1="182" x2="640" y2="194"/>
    <path d="M 602 320 L 590 326 L 602 332"/>

    <!-- orders (id) 1:N payments (order_id) -->
    <path d="M 768 224 L 768 286"/>
    <line x1="762" y1="232" x2="774" y2="232"/>
    <path d="M 762 274 L 768 286 L 774 274"/>
  </g>

  <!-- Cardinality labels -->
  <g font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.textSubtle}">
    <text x="306" y="112" text-anchor="middle">1 : N</text>
    <text x="619" y="108" text-anchor="middle">1 : N</text>
    <text x="164" y="246">CASCADE</text>
    <text x="306" y="335" text-anchor="middle">comp. FK</text>
    <text x="780" y="258">1 : N</text>
  </g>

  <!-- Entities -->
  ${tenants.svg}
  ${users.svg}
  ${orders.svg}
  ${products.svg}
  ${orderItems.svg}
  ${payments.svg}

  <!-- Legend footer -->
  <line x1="32" y1="458" x2="${W - 32}" y2="458" stroke="${t.border}" stroke-width="1"/>
  <rect x="32" y="470" width="24" height="15" rx="3" fill="${t.badgePkBg}"/>
  <text x="44" y="481" text-anchor="middle" font-family="'Roboto Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" fill="${t.badgePkText}">PK</text>
  <text x="64" y="481" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">Primary Key</text>

  <rect x="164" y="470" width="24" height="15" rx="3" fill="${t.badgeBg}" stroke="${t.badgeBorder}" stroke-width="1"/>
  <text x="176" y="481" text-anchor="middle" font-family="'Roboto Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" fill="${t.textMuted}">FK</text>
  <text x="196" y="481" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">Foreign Key</text>

  <rect x="296" y="470" width="24" height="15" rx="3" fill="${t.badgeBg}" stroke="${t.badgeBorder}" stroke-width="1"/>
  <text x="308" y="481" text-anchor="middle" font-family="'Roboto Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" fill="${t.textMuted}">UK</text>
  <text x="328" y="481" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">Unique Constraint</text>

  <text x="${W - 32}" y="481" text-anchor="end" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textSubtle}">exportErdMermaid(graph) · exportErdDot(graph)</text>
</svg>
`;
}

function renderDiffSvg(mode) {
  const t = THEMES[mode];
  const W = 920;
  const H = 360;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="up.orm Schema Diff and Safety Guard pipeline from Live DB introspection and Model SchemaGraph to dialect DDL">
  <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>

  <text x="32" y="34" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="0.06em" fill="${t.textMuted}">UP.ORM / DECLARATIVE SCHEMA DIFF &amp; EXPAND-CONTRACT SAFETY PIPELINE</text>
  <text x="${W - 32}" y="34" text-anchor="end" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textSubtle}">O(T) AST Diff · SHA-256 Tamper Check</text>

  <!-- Step 1: Inputs -->
  <g transform="translate(32, 62)">
    <rect x="0" y="0" width="210" height="114" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="14" y="24" font-family="'Roboto Mono', ui-monospace, monospace" font-size="12" font-weight="700" fill="${t.text}">1A. Live DB Snapshot</text>
    <text x="14" y="44" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textSubtle}">introspectDatabase(db)</text>
    <line x1="14" y1="56" x2="196" y2="56" stroke="${t.border}" stroke-width="1"/>
    <text x="14" y="74" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">users(id, email)</text>
    <text x="14" y="94" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">orders(id, user_id, total)</text>
  </g>

  <g transform="translate(32, 198)">
    <rect x="0" y="0" width="210" height="122" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="14" y="24" font-family="'Roboto Mono', ui-monospace, monospace" font-size="12" font-weight="700" fill="${t.text}">1B. Model SchemaGraph</text>
    <text x="14" y="44" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textSubtle}">schemaGraphFromRegistry()</text>
    <line x1="14" y1="56" x2="196" y2="56" stroke="${t.border}" stroke-width="1"/>
    <text x="14" y="74" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.text}">users(id, email, +plan)</text>
    <text x="14" y="94" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.text}">+ idx_users_plan</text>
    <text x="14" y="112" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11" fill="${t.textMuted}">orders(id, user_id, total)</text>
  </g>

  <!-- Arrows 1 -> 2 -->
  <g fill="none" stroke="${t.line}" stroke-width="1.4">
    <path d="M 242 119 C 272 119, 268 174, 298 174"/>
    <path d="M 242 259 C 272 259, 268 206, 298 206"/>
    <path d="M 290 169 L 298 174 L 290 179"/>
    <path d="M 290 201 L 298 206 L 290 211"/>
  </g>

  <!-- Step 2: AST Diff & Guard -->
  <g transform="translate(298, 92)">
    <rect x="0" y="0" width="268" height="200" rx="8" fill="${t.surface}" stroke="${t.borderStrong}" stroke-width="1.2"/>
    <text x="16" y="26" font-family="'Roboto Mono', ui-monospace, monospace" font-size="12" font-weight="700" fill="${t.text}">2. diffSchemaGraphs(v1, v2)</text>
    <text x="16" y="44" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textSubtle}">Sorted merge · Rename detection</text>
    <line x1="16" y1="56" x2="252" y2="56" stroke="${t.border}" stroke-width="1"/>

    <rect x="16" y="68" width="236" height="48" rx="6" fill="${t.addBg}" stroke="${t.addBorder}" stroke-width="1"/>
    <text x="26" y="88" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${t.addText}">SAFE ADDITIVE OPS</text>
    <text x="26" y="106" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.text}">+ ADD COLUMN plan DEFAULT 'free'</text>

    <rect x="16" y="128" width="236" height="56" rx="6" fill="${t.warnBg}" stroke="${t.warnBorder}" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="26" y="148" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${t.warnText}">DESTRUCTIVE GUARD</text>
    <text x="26" y="165" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.textMuted}">Blocks DROP / narrowing / NOT NULL</text>
    <text x="26" y="179" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.textMuted}">unless allowDestructive = true</text>
  </g>

  <!-- Arrow 2 -> 3 -->
  <g fill="none" stroke="${t.lineAccent}" stroke-width="1.5">
    <path d="M 566 192 L 618 192"/>
    <path d="M 610 187 L 618 192 L 610 197"/>
  </g>

  <!-- Step 3: Dialect DDL + Runner -->
  <g transform="translate(618, 62)">
    <rect x="0" y="0" width="270" height="258" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="26" font-family="'Roboto Mono', ui-monospace, monospace" font-size="12" font-weight="700" fill="${t.text}">3. compileDiffDdl &amp; Migrator</text>
    <text x="16" y="44" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" fill="${t.textSubtle}">10 Dialects · UP &amp; DOWN SQL</text>
    <line x1="16" y1="56" x2="254" y2="56" stroke="${t.border}" stroke-width="1"/>

    <text x="16" y="78" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${t.textMuted}">PostgreSQL</text>
    <text x="16" y="95" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.text}">ALTER TABLE "users" ADD COLUMN ...</text>
    <text x="16" y="111" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.text}">CREATE INDEX CONCURRENTLY ...</text>

    <line x1="16" y1="126" x2="254" y2="126" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="146" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${t.textMuted}">SQLite 3</text>
    <text x="16" y="163" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.text}">12-step table recreation on</text>
    <text x="16" y="179" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.text}">type / constraint changes</text>

    <line x1="16" y1="194" x2="254" y2="194" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="214" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${t.textMuted}">Migrator Guarantees</text>
    <text x="16" y="232" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.textMuted}">· Distributed lock + stale lease</text>
    <text x="16" y="248" font-family="'Roboto Mono', ui-monospace, monospace" font-size="10" fill="${t.textMuted}">· SHA-256 verify() + --dry-run</text>
  </g>
</svg>
`;
}

const outputs = [
  { rel: "docs/assets/erd_dark.svg", content: renderErdSvg("dark") },
  { rel: "docs/assets/erd_light.svg", content: renderErdSvg("light") },
  { rel: "website/public/assets/erd_dark.svg", content: renderErdSvg("dark") },
  { rel: "website/public/assets/erd_light.svg", content: renderErdSvg("light") },
  { rel: "docs/assets/diff_dark.svg", content: renderDiffSvg("dark") },
  { rel: "docs/assets/diff_light.svg", content: renderDiffSvg("light") },
  { rel: "website/public/assets/diff_dark.svg", content: renderDiffSvg("dark") },
  { rel: "website/public/assets/diff_light.svg", content: renderDiffSvg("light") }
];

let drifted = [];
for (const item of outputs) {
  const full = path.join(repoRoot, item.rel);
  if (checkMode) {
    if (!fs.existsSync(full) || fs.readFileSync(full, "utf8") !== item.content) {
      drifted.push(item.rel);
    }
  } else {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, item.content, "utf8");
  }
}

if (checkMode) {
  if (drifted.length > 0) {
    console.error("[gen-erd-assets] DRIFT detected:", drifted.join(", "));
    process.exit(1);
  }
  console.log(`[gen-erd-assets] PASS (${outputs.length} ERD/Diff SVG assets in sync)`);
} else {
  console.log(`[gen-erd-assets] Generated ${outputs.length} ERD/Diff SVG assets.`);
}

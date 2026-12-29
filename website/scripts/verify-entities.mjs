import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => ent.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

const RAW_ENTITY_RE = /&(amp|lt|gt|quot|apos|nbsp|mdash|ndash|times|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;
const DOUBLE_ESCAPED_HTML_RE = /&amp;(amp|lt|gt|quot|apos|nbsp|mdash|ndash|times|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;
const SINGLE_ESCAPER_LIT_RE = /^["']&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27);["']$/;

const failures = [];

function reportMatches(filePath, content, regex, label) {
  for (const m of content.matchAll(regex)) {
    const idx = m.index ?? 0;
    const before = content.slice(0, idx);
    const line = before.split("\n").length;
    const snippet = content
      .slice(Math.max(0, idx - 30), Math.min(content.length, idx + m[0].length + 30))
      .replaceAll("\n", " ");
    failures.push(`${path.relative(rootDir, filePath)}:${line} [${label}] "${m[0]}" in "...${snippet}..."`);
  }
}

// 1. Authored .upx files must not contain any raw HTML entities
for (const f of walkFiles(srcDir, [".upx"])) {
  reportMatches(f, fs.readFileSync(f, "utf8"), RAW_ENTITY_RE, "source-entity");
}

// 2. Built client JS bundles must contain zero double-escaped entities and zero UI strings with raw HTML entities
// (ignoring single-entity HTML escaper lookup constants like "&amp;" used inside @kennethanceyer/termrec-player)
const jsFiles = walkFiles(distDir, [".js"]);
if (jsFiles.length === 0) {
  failures.push("dist/: no built .js bundles found");
}
for (const f of jsFiles) {
  const content = fs.readFileSync(f, "utf8");
  reportMatches(f, content, DOUBLE_ESCAPED_HTML_RE, "js-double-escaped-entity");
  const strLitRe = /"(?:[^"\\\n\r]|\\.)*"|'(?:[^'\\\n\r]|\\.)*'/g;
  let sm;
  while ((sm = strLitRe.exec(content)) !== null) {
    const lit = sm[0];
    if (SINGLE_ESCAPER_LIT_RE.test(lit)) continue;
    RAW_ENTITY_RE.lastIndex = 0;
    if (RAW_ENTITY_RE.test(lit)) {
      const line = content.slice(0, sm.index).split("\n").length;
      failures.push(`${path.relative(rootDir, f)}:${line} [js-bundle-entity] in ${lit.slice(0, 80)}`);
    }
  }
}

// 3. Built SSR HTML pages must contain zero double-escaped HTML entities and zero literal entities inside <script> blocks
const htmlFiles = walkFiles(distDir, [".html"]);
if (htmlFiles.length === 0) {
  failures.push("dist/: no built .html files found");
}
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, "utf8");
  reportMatches(f, html, DOUBLE_ESCAPED_HTML_RE, "html-double-escaped-entity");
  for (const sm of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const body = sm[1] ?? "";
    for (const em of body.matchAll(RAW_ENTITY_RE)) {
      const idx = (sm.index ?? 0) + (em.index ?? 0);
      const line = html.slice(0, idx).split("\n").length;
      failures.push(`${path.relative(rootDir, f)}:${line} [html-script-entity] "${em[0]}"`);
    }
  }
}

if (failures.length > 0) {
  console.error(`[verify-entities] FAILED with ${failures.length} issue(s):`);
  for (const msg of failures.slice(0, 50)) {
    console.error("  - " + msg);
  }
  process.exit(1);
}

console.log(
  `[verify-entities] OK: scanned ${walkFiles(srcDir, [".upx"]).length} .upx files, ${jsFiles.length} .js bundles, and ${htmlFiles.length} .html pages — 0 literal/double-escaped HTML entities.`
);

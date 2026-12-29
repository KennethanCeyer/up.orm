#!/usr/bin/env node
/**
 * 100% Per-Snippet Compile, Execute & Output Parity Verifier for up.orm.
 *
 * Covers EVERY `.up` snippet (zero skips) across:
 *   1. README.md
 *   2. docs/ markdown files (excluding auto-generated signature blocks in docs/REFERENCE.md)
 *   3. examples/ standalone .up programs
 *   4. website/src/data/examples.upx (Home & Examples showcase programs + output parity)
 *   5. website/src/data/docs.upx & website/src/data/docs/ (all 19 docs chapters)
 *   6. website/src/data/guides.upx (all 7 cookbook guides)
 *   7. website/src/data/orm_playground_engine.upx (all 12 playground presets)
 *   8. website/src/data/reference/ (all reference symbol Example: blocks)
 *
 * Modes:
 *   node scripts/verify-doc-snippets.mjs                  # CI gate: compile + run 100%, assert exit 0 & output parity
 *   node scripts/verify-doc-snippets.mjs --write-outputs  # regenerate website/src/data/verified_outputs.upx from real runs
 *   node scripts/verify-doc-snippets.mjs --filter <sub?>  # run subset locally (never used in CI)
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const upBin = process.env.UP_BIN || "up";
const verifiedOutputsPath = path.join(repoRoot, "website", "src", "data", "verified_outputs.upx");
const writeOutputs = process.argv.includes("--write-outputs");

/**
 * Deterministic 64-bit (2x32-bit FNV-1a) key shared verbatim with website/src/data/verified_outputs.upx.
 */
function snippetHash(rawCode) {
  const s = String(rawCode || "").replace(/\r\n/g, "\n").trim();
  let h1 = 0x811c9dc5 >>> 0;
  let h2 = 0x9e3779b9 >>> 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + ((i * 31) & 0xff)) & 0xff;
    h2 = Math.imul(h2, 0x01000193) >>> 0;
  }
  return "s_" + h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

function normalizeOutputForParity(txt) {
  return String(txt || "")
    .replace(/\r\n/g, "\n")
    .trimEnd()
    .replace(/enc:v1:[0-9a-f]{5}/g, "enc:v1:<nonce>")
    .replace(/\b\d+\s*us\b/g, "<N>us");
}

function walkFiles(dir, ext, excludeNames = []) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkFiles(full, ext, excludeNames));
    } else if (ent.isFile() && ent.name.endsWith(ext) && !excludeNames.includes(ent.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

function unescapeTemplateLiteral(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "\\" && i + 1 < raw.length) {
      const n = raw[i + 1];
      if (n === "n") { out += "\n"; i += 1; }
      else if (n === "r") { out += "\r"; i += 1; }
      else if (n === "t") { out += "\t"; i += 1; }
      else { out += n; i += 1; }
    } else {
      out += raw[i];
    }
  }
  return out;
}

function extractMarkdownUpSnippets(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  const snippets = [];
  const re = /```up\s*\n([\s\S]*?)```/g;
  let idx = 0;
  for (const m of text.matchAll(re)) {
    idx += 1;
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
      code: m[1].trim(),
      isWebsite: false,
      expectedOutput: null
    });
  }
  return snippets;
}

function extractStandaloneExamples() {
  const files = walkFiles(path.join(repoRoot, "examples"), ".up");
  return files.map((filePath) => ({
    label: path.relative(repoRoot, filePath),
    code: fs.readFileSync(filePath, "utf8").trim(),
    isWebsite: false,
    expectedOutput: null
  }));
}

function extractWebsiteExamples() {
  const filePath = path.join(repoRoot, "website", "src", "data", "examples.upx");
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  const m = text.match(/export const SHOWCASE_EXAMPLES = (\[[\s\S]*\])\s*$/);
  if (!m) {
    throw new Error("Could not parse SHOWCASE_EXAMPLES from website/src/data/examples.upx");
  }
  const items = JSON.parse(m[1]);
  return items.map((ex) => ({
    label: `website/src/data/examples.upx#${ex.id}`,
    code: String(ex.code || "").trim(),
    isWebsite: true,
    expectedOutput: typeof ex.output === "string" ? ex.output : null
  }));
}

function extractUpxDataSnippets(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  const snippets = [];
  const re = /codeLang:\s*"up",\s*\n(?:\s*(?:runnable|presetId|actionLabel):[^\n]*\n)*\s*code:\s*`([\s\S]*?)`/g;
  let idx = 0;
  for (const m of text.matchAll(re)) {
    idx += 1;
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
      code: unescapeTemplateLiteral(m[1]).trim(),
      isWebsite: true,
      expectedOutput: null
    });
  }
  return snippets;
}

function extractPlaygroundPresets() {
  const filePath = path.join(repoRoot, "website", "src", "data", "orm_playground_engine.upx");
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  const snippets = [];
  const re = /id:\s*"([^"]+)",\s*\n\s*label:[\s\S]*?\n\s*code:\s*`([\s\S]*?)`/g;
  for (const m of text.matchAll(re)) {
    snippets.push({
      label: `website/src/data/orm_playground_engine.upx#${m[1]}`,
      code: unescapeTemplateLiteral(m[2]).trim(),
      isWebsite: true,
      expectedOutput: null
    });
  }
  return snippets;
}

function extractReferenceExamples() {
  const refDir = path.join(repoRoot, "website", "src", "data", "reference");
  const files = walkFiles(refDir, ".upx");
  const snippets = [];
  for (const filePath of files) {
    const text = fs.readFileSync(filePath, "utf8");
    const m = text.match(/export const \w+ = (\{[\s\S]*\})\s*$/);
    if (!m) continue;
    const obj = JSON.parse(m[1]);
    for (const [modId, syms] of Object.entries(obj)) {
      for (const sym of syms) {
        if (sym.example && sym.example.trim()) {
          snippets.push({
            label: `website/src/data/reference/${path.basename(filePath)}#${modId}.${sym.name}`,
            code: sym.example.trim(),
            isWebsite: true,
            expectedOutput: null
          });
        }
      }
    }
  }
  return snippets;
}

function loadVerifiedOutputsMap() {
  if (!fs.existsSync(verifiedOutputsPath)) return {};
  const text = fs.readFileSync(verifiedOutputsPath, "utf8");
  const m = text.match(/export const VERIFIED_SNIPPET_OUTPUTS = (\{[\s\S]*?\n\})/);
  if (!m) return {};
  return JSON.parse(m[1]);
}

function writeVerifiedOutputsFile(outputsByHash) {
  const sorted = {};
  for (const k of Object.keys(outputsByHash).sort()) {
    sorted[k] = outputsByHash[k];
  }
  const content = [
    "// AUTO-GENERATED by scripts/verify-doc-snippets.mjs --write-outputs from real `up build -O0` executions.",
    "// Verified against 100% of website `.up` snippets in CI.",
    "",
    `export const VERIFIED_SNIPPET_OUTPUTS = ${JSON.stringify(sorted, null, 4)}`,
    "",
    "export func snippetOutputKey(rawCode) {",
    "    const s = String(rawCode || \"\").replace(/\\r\\n/g, \"\\n\").trim()",
    "    let h1 = 0x811c9dc5 >>> 0",
    "    let h2 = 0x9e3779b9 >>> 0",
    "    for (let i = 0; i < s.length; i += 1) {",
    "        const c = s.charCodeAt(i)",
    "        h1 = h1 ^ c",
    "        h1 = Math.imul(h1, 0x01000193) >>> 0",
    "        h2 = h2 ^ ((c + ((i * 31) & 0xff)) & 0xff)",
    "        h2 = Math.imul(h2, 0x01000193) >>> 0",
    "    }",
    "    return \"s_\" + h1.toString(16).padStart(8, \"0\") + h2.toString(16).padStart(8, \"0\")",
    "}",
    "",
    "export func lookupVerifiedOutput(rawCode) {",
    "    const key = snippetOutputKey(rawCode)",
    "    const val = VERIFIED_SNIPPET_OUTPUTS[key]",
    "    return typeof val === \"string\" ? val : \"\"",
    "}",
    ""
  ].join("\n");
  fs.writeFileSync(verifiedOutputsPath, content, "utf8");
}

async function main() {
  const filterIdx = process.argv.indexOf("--filter");
  const filterSub = filterIdx >= 0 && process.argv[filterIdx + 1] ? process.argv[filterIdx + 1] : "";

  let snippets = [
    ...extractMarkdownUpSnippets(path.join(repoRoot, "README.md")),
    ...walkFiles(path.join(repoRoot, "docs"), ".md", ["REFERENCE.md"]).flatMap(extractMarkdownUpSnippets),
    ...extractStandaloneExamples(),
    ...extractWebsiteExamples(),
    ...extractUpxDataSnippets(path.join(repoRoot, "website", "src", "data", "docs.upx")),
    ...walkFiles(path.join(repoRoot, "website", "src", "data", "docs"), ".upx").flatMap(extractUpxDataSnippets),
    ...extractUpxDataSnippets(path.join(repoRoot, "website", "src", "data", "guides.upx")),
    ...extractPlaygroundPresets(),
    ...extractReferenceExamples()
  ];

  if (filterSub) {
    snippets = snippets.filter((s) => s.label.includes(filterSub));
  }

  if (snippets.length === 0) {
    console.error("[verify-doc-snippets] FAILED: no .up snippets found");
    process.exit(1);
  }

  // Zero-skip enforcement: every extracted `.up` snippet MUST be a complete runnable program
  const nonRunnable = snippets.filter((s) => !s.code.includes("func main("));
  if (nonRunnable.length > 0) {
    console.error(`[verify-doc-snippets] FAILED: ${nonRunnable.length} non-runnable .up snippet(s) missing func main() (zero skips allowed):`);
    for (const s of nonRunnable) console.error(`  - ${s.label}`);
    process.exit(1);
  }

  // Deduplicate identical code strings for faster build/run, while asserting every snippet entry individually
  const uniqueByHash = new Map();
  for (const s of snippets) {
    const h = snippetHash(s.code);
    s.hash = h;
    if (!uniqueByHash.has(h)) {
      uniqueByHash.set(h, { hash: h, code: s.code, labels: [s.label], stdout: null, error: null });
    } else {
      uniqueByHash.get(h).labels.push(s.label);
    }
  }

  const uniqueList = Array.from(uniqueByHash.values());
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uporm-doc-snippets-"));
  const concurrency = Math.max(1, Number(process.env.UP_SNIPPET_JOBS || Math.min(4, os.cpus().length)));
  let nextIdx = 0;

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= uniqueList.length) return;
      const u = uniqueList[i];
      const adapted = u.code.replace(/\bfrom up\.orm\b/g, "from src.mod");
      const srcFile = path.join(repoRoot, `.tmp_doc_snippet_${process.pid}_${i}.up`);
      const binFile = path.join(tmpDir, `snippet_${i}`);
      fs.writeFileSync(srcFile, adapted + "\n", "utf8");
      try {
        await execFileAsync(upBin, ["build", "-O0", "-o", binFile, srcFile], {
          cwd: repoRoot,
          encoding: "utf8",
          maxBuffer: 4 * 1024 * 1024
        });
        const runRes = await execFileAsync(binFile, [], {
          cwd: repoRoot,
          encoding: "utf8",
          timeout: 15000,
          maxBuffer: 4 * 1024 * 1024
        });
        u.stdout = String(runRes.stdout || "").replace(/\r\n/g, "\n").trimEnd();
        console.log(`[verify-doc-snippets] OK   ${u.labels.join(", ")}`);
      } catch (err) {
        const msg = (err.stderr || err.stdout || err.message || String(err)).toString().trim();
        u.error = msg;
        console.error(`[verify-doc-snippets] FAIL ${u.labels.join(", ")}`);
      } finally {
        fs.rmSync(srcFile, { force: true });
      }
    }
  }

  try {
    const workers = [];
    for (let w = 0; w < concurrency; w++) workers.push(worker());
    await Promise.all(workers);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const failures = [];
  const recordedOutputs = writeOutputs ? {} : loadVerifiedOutputsMap();

  for (const s of snippets) {
    const u = uniqueByHash.get(s.hash);
    if (u.error != null) {
      failures.push(`${s.label}:\n${u.error}`);
      continue;
    }
    const actualNorm = normalizeOutputForParity(u.stdout);

    if (s.expectedOutput != null) {
      const expectedNorm = normalizeOutputForParity(s.expectedOutput);
      if (actualNorm !== expectedNorm) {
        failures.push(
          `${s.label}: output parity mismatch!\n  Expected:\n${s.expectedOutput}\n  Actual:\n${u.stdout}`
        );
      }
    }

    if (s.isWebsite) {
      if (writeOutputs) {
        recordedOutputs[s.hash] = u.stdout;
      } else if (!filterSub) {
        if (typeof recordedOutputs[s.hash] !== "string") {
          failures.push(`${s.label}: missing verified output entry (${s.hash}) in website/src/data/verified_outputs.upx (run with --write-outputs)`);
        } else {
          const savedNorm = normalizeOutputForParity(recordedOutputs[s.hash]);
          if (actualNorm !== savedNorm) {
            failures.push(
              `${s.label}: verified_outputs.upx parity mismatch (${s.hash})!\n  Recorded:\n${recordedOutputs[s.hash]}\n  Actual:\n${u.stdout}`
            );
          }
        }
      }
    }
  }

  if (failures.length > 0) {
    console.error(`\n[verify-doc-snippets] FAILED (${failures.length}/${snippets.length} broken):`);
    for (const f of failures) console.error(f + "\n");
    process.exit(1);
  }

  if (writeOutputs) {
    writeVerifiedOutputsFile(recordedOutputs);
    console.log(`[verify-doc-snippets] Wrote ${Object.keys(recordedOutputs).length} verified website snippet outputs to website/src/data/verified_outputs.upx`);
  }

  console.log(
    `[verify-doc-snippets] PASS: ${snippets.length}/${snippets.length} snippets (${uniqueList.length} unique programs, 0 skips, 100% output parity) compiled and executed cleanly.`
  );
}

main().catch((e) => {
  console.error("[verify-doc-snippets] fatal:", e);
  process.exit(1);
});

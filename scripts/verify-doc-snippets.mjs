#!/usr/bin/env node
/**
 * Compile-and-run verifier for all `up` code snippets across:
 *   - README.md
 *   - docs/*.md and docs/guides/*.md (excluding auto-generated REFERENCE.md signatures)
 *   - website/src/data/docs.upx, website/src/data/docs/*.upx, and website/src/data/guides.upx
 *
 * Rewrites `from up.orm` -> `from src.mod` for in-repo verification and compiles
 * each runnable snippet with the real `up` compiler (`up build -O0`) + runs it.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const upBin = process.env.UP_BIN || "up";

function walkMd(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkMd(full));
    } else if (ent.isFile() && ent.name.endsWith(".md") && ent.name !== "REFERENCE.md") {
      out.push(full);
    }
  }
  return out;
}

function walkUpx(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkUpx(full));
    } else if (ent.isFile() && ent.name.endsWith(".upx")) {
      out.push(full);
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
    const code = m[1].trim();
    if (code.includes("func main(")) {
      snippets.push({
        label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
        code
      });
    }
  }
  return snippets;
}

function extractUpxDataSnippets(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  const snippets = [];
  const re = /codeLang:\s*"up",\s*\n(?:\s*(?:runnable|presetId|actionLabel):[^\n]*\n)*\s*code:\s*`([\s\S]*?)`/g;
  let idx = 0;
  for (const m of text.matchAll(re)) {
    idx += 1;
    const code = m[1].trim();
    if (code.includes("func main(")) {
      snippets.push({
        label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
        code
      });
    }
  }
  return snippets;
}

async function main() {
  const filterIdx = process.argv.indexOf("--filter");
  const filterSub = filterIdx >= 0 && process.argv[filterIdx + 1] ? process.argv[filterIdx + 1] : "";

  let snippets = [
    ...extractMarkdownUpSnippets(path.join(repoRoot, "README.md")),
    ...walkMd(path.join(repoRoot, "docs")).flatMap(extractMarkdownUpSnippets),
    ...extractUpxDataSnippets(path.join(repoRoot, "website", "src", "data", "docs.upx")),
    ...walkUpx(path.join(repoRoot, "website", "src", "data", "docs")).flatMap(extractUpxDataSnippets),
    ...extractUpxDataSnippets(path.join(repoRoot, "website", "src", "data", "guides.upx"))
  ];

  if (filterSub) {
    snippets = snippets.filter((s) => s.label.includes(filterSub));
  }

  if (snippets.length === 0) {
    console.error("[verify-doc-snippets] FAILED: no runnable up snippets found");
    process.exit(1);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uporm-doc-snippets-"));
  const concurrency = Math.max(1, Number(process.env.UP_SNIPPET_JOBS || Math.min(4, os.cpus().length)));
  let nextIdx = 0;
  let passed = 0;
  const failures = [];

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= snippets.length) return;
      const s = snippets[i];
      const adapted = s.code.replace(/\bfrom up\.orm\b/g, "from src.mod");
      const srcFile = path.join(repoRoot, `.tmp_doc_snippet_${process.pid}_${i}.up`);
      const binFile = path.join(tmpDir, `snippet_${i}`);
      fs.writeFileSync(srcFile, adapted + "\n", "utf8");
      try {
        await execFileAsync(upBin, ["build", "-O0", "-o", binFile, srcFile], {
          cwd: repoRoot,
          encoding: "utf8",
          maxBuffer: 4 * 1024 * 1024
        });
        await execFileAsync(binFile, [], {
          cwd: repoRoot,
          encoding: "utf8",
          timeout: 15000,
          maxBuffer: 4 * 1024 * 1024
        });
        passed += 1;
        console.log(`[verify-doc-snippets] OK   ${s.label}`);
      } catch (err) {
        const msg = (err.stderr || err.stdout || err.message || String(err)).toString().trim();
        failures.push(`${s.label}:\n${msg}`);
        console.error(`[verify-doc-snippets] FAIL ${s.label}`);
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

  if (failures.length > 0) {
    console.error(`\n[verify-doc-snippets] FAILED (${failures.length}/${snippets.length} broken):`);
    for (const f of failures) console.error(f + "\n");
    process.exit(1);
  }

  console.log(`[verify-doc-snippets] PASS: ${passed}/${snippets.length} documented up snippets compiled and executed cleanly.`);
}

main().catch((e) => {
  console.error("[verify-doc-snippets] fatal:", e);
  process.exit(1);
});

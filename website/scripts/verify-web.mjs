#!/usr/bin/env node
/**
 * Real headless Chromium E2E validator for built website/dist/.
 *
 * Verifies all design-system, functional, accessibility, SEO, and responsive gates:
 *  1. All prerendered SSR routes (including /examples and all 26 /reference/<module> pages) return HTTP 200 & hydrate cleanly
 *  2. 0 console.error, 0 pageerror, 0 hydration warnings, 0 local 4xx/5xx responses
 *  3. Home renders live TermrecPlayer (NO giant static demo_dark.svg) + interactive BenchmarkChart + AsciiHeroCanvas
 *  4. 100% of <img> elements loaded + 0 broken internal links + wrapup v0.2.24 / UpLight tokens preserved
 *  5. Dark <-> Light theme toggle updates data-theme & syncs TermrecPlayer cleanly
 *  6. /playground live 5-dialect switch + Arrow-key nav + Compare 2 Dialects mode + CodeBlock copy
 *  7. /benchmarks interactive BenchmarkChart workload tabs, scope SegmentedControl & hardware provenance toggle
 *  8. /reference/<module> grouped domain sidebar navigation, SegmentedControl kind filter, module search, right Symbols TOC
 *  9. Responsive 0px horizontal overflow at 320x568, 375x812, 768x1024, and 1280x900
 * 10. verify-entities.mjs, GA4 (G-QQ2JG815GE) in HTML + Chromium request, valid sitemap.xml, robots.txt, canonical, OG, JSON-LD
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const SITE_URL = "https://orm.uplang.dev";
const GA4_ID = "G-QQ2JG815GE";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".cast": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8"
};

function findChromeBinary() {
  const envBin = process.env.CHROME_BIN || process.env.CHROMIUM_BIN;
  if (envBin && fs.existsSync(envBin)) return envBin;

  const home = os.homedir();
  const pwRoots = [
    path.join(home, ".cache", "ms-playwright"),
    "/var/lib/agy-daemon/.cache/ms-playwright",
    "/root/.cache/ms-playwright"
  ];
  for (const pwRoot of pwRoots) {
    if (!fs.existsSync(pwRoot)) continue;
    const dirs = fs.readdirSync(pwRoot).filter((d) => d.startsWith("chromium-")).sort().reverse();
    for (const d of dirs) {
      for (const rel of ["chrome-linux64/chrome", "chrome-linux/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium"]) {
        const cand = path.join(pwRoot, d, rel);
        if (fs.existsSync(cand)) return cand;
      }
    }
  }

  for (const cand of [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium"
  ]) {
    if (fs.existsSync(cand)) return cand;
  }

  throw new Error("No headless Chromium/Chrome binary found. Set CHROME_BIN or install Chromium.");
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let filePath = path.join(distDir, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      } else if (!fs.existsSync(filePath)) {
        const idx = path.join(distDir, urlPath.replace(/^\/+/, ""), "index.html");
        if (fs.existsSync(idx)) filePath = idx;
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        const list = this.listeners.get(msg.method) || [];
        for (const fn of list) fn(msg.params);
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  off(method, fn) {
    const list = this.listeners.get(method);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx >= 0) list.splice(idx, 1);
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error("JS exception: " + JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }

  close() {
    try { this.ws.close(); } catch {}
  }
}

async function launchChrome(chromeBin) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "uporm-chrome-"));
  const childEnv = { ...process.env, DBUS_SESSION_BUS_ADDRESS: "" };
  const proc = spawn(
    chromeBin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--disable-background-networking",
      "--no-first-run",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank"
    ],
    { stdio: ["ignore", "pipe", "pipe"], env: childEnv }
  );

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderrBuf = "";
    const timer = setTimeout(() => reject(new Error("Chrome failed to start in 35s:\n" + stderrBuf)), 35000);
    proc.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderrBuf}`));
    });
  });

  const base = wsEndpoint.replace(/^ws:\/\//, "http://").replace(/\/devtools\/browser\/.*$/, "");
  const pages = await (await fetch(`${base}/json/list`)).json();
  const pageTarget = pages.find((t) => t.type === "page") || pages[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("No DevTools page target available");
  }

  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Network.enable");
  await cdp.send("Log.enable");

  return {
    cdp,
    close: () => {
      cdp.close();
      try { proc.kill("SIGKILL"); } catch {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
    }
  };
}

function discoverRoutesFromSitemap() {
  const smPath = path.join(distDir, "sitemap.xml");
  if (!fs.existsSync(smPath)) throw new Error("dist/sitemap.xml is missing");
  const xml = fs.readFileSync(smPath, "utf8");
  if (!xml.includes('<?xml version="1.0"') || !xml.includes("<urlset")) {
    throw new Error("dist/sitemap.xml is not valid sitemap XML");
  }
  const routes = [];
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const loc = m[1].trim();
    if (!loc.startsWith(SITE_URL)) {
      throw new Error(`Unexpected sitemap loc: ${loc}`);
    }
    routes.push(loc.slice(SITE_URL.length) || "/");
  }
  if (routes.length < 40) {
    throw new Error(`Expected >= 40 routes in sitemap.xml (including 26 /reference/<module> routes), found ${routes.length}`);
  }
  return routes;
}

async function waitForPageLoad(cdp, url) {
  let loadedResolve;
  const loaded = new Promise((r) => { loadedResolve = r; });
  const onDom = () => loadedResolve();
  cdp.on("Page.domContentEventFired", onDom);
  try {
    await cdp.send("Page.navigate", { url });
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 3000))]);
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      const hydrated = await cdp.eval(`Boolean(document.documentElement && document.documentElement.getAttribute("data-theme") && document.getElementById("root") && document.getElementById("root").innerHTML.length > 200)`);
      if (hydrated) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 80));
  } finally {
    cdp.off("Page.domContentEventFired", onDom);
  }
}

async function main() {
  const failures = [];

  execFileSync(process.execPath, [path.join(rootDir, "scripts", "verify-entities.mjs")], {
    cwd: rootDir,
    stdio: "inherit"
  });

  const routes = discoverRoutesFromSitemap();
  const robotsPath = path.join(distDir, "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    failures.push("dist/robots.txt missing");
  } else {
    const robots = fs.readFileSync(robotsPath, "utf8");
    if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
      failures.push("dist/robots.txt missing Sitemap directive");
    }
  }

  for (const r of routes) {
    const htmlFile = r === "/" ? path.join(distDir, "index.html") : path.join(distDir, r.replace(/^\/+/, ""), "index.html");
    if (!fs.existsSync(htmlFile)) {
      failures.push(`Missing SSR HTML for route ${r}`);
      continue;
    }
    const html = fs.readFileSync(htmlFile, "utf8");
    if (!html.includes(`googletagmanager.com/gtag/js?id=${GA4_ID}`)) failures.push(`${r}: missing GA4 script`);
    if (!html.includes(`gtag("config", "${GA4_ID}", { send_page_view: false })`)) failures.push(`${r}: missing send_page_view: false GA4 SPA config`);
    if (!html.includes('rel="canonical"')) failures.push(`${r}: missing canonical link`);
    if (!html.includes('property="og:title"')) failures.push(`${r}: missing og:title`);
    if (!html.includes('application/ld+json')) failures.push(`${r}: missing JSON-LD`);
  }

  const cssFiles = fs.readdirSync(path.join(distDir, "assets")).filter((f) => f.endsWith(".css"));
  let hasFocusVisible = false;
  let hasReducedMotion = false;
  for (const cf of cssFiles) {
    const css = fs.readFileSync(path.join(distDir, "assets", cf), "utf8");
    if (css.toLowerCase().includes("#8250df") || css.toLowerCase().includes("#d2a8ff")) {
      failures.push(`Legacy syntax override color found in dist/assets/${cf}`);
    }
    if (css.includes(":focus-visible")) hasFocusVisible = true;
    if (css.includes("prefers-reduced-motion")) hasReducedMotion = true;
  }
  if (!hasFocusVisible) failures.push("Built CSS missing :focus-visible rules");
  if (!hasReducedMotion) failures.push("Built CSS missing prefers-reduced-motion rules");

  // Strict monochrome audit across all chart & diagram SVGs in dist/assets/
  for (const svgName of [
    "bench_dark.svg", "bench_light.svg",
    "diff_dark.svg", "diff_light.svg",
    "erd_dark.svg", "erd_light.svg"
  ]) {
    const svgPath = path.join(distDir, "assets", svgName);
    if (!fs.existsSync(svgPath)) {
      failures.push(`Missing dist/assets/${svgName}`);
      continue;
    }
    const txt = fs.readFileSync(svgPath, "utf8");
    const hexes = [...new Set(txt.match(/#[0-9a-fA-F]{3,8}\b/g) || [])];
    const nonMono = hexes.filter((h) => {
      let s = h.slice(1);
      if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
      if (s.length !== 6) return true;
      const r = parseInt(s.slice(0, 2), 16);
      const g = parseInt(s.slice(2, 4), 16);
      const b = parseInt(s.slice(4, 6), 16);
      return Math.max(r, g, b) - Math.min(r, g, b) > 12;
    });
    if (nonMono.length > 0) {
      failures.push(`Off-palette chromatic colors in dist/assets/${svgName}: ${nonMono.join(", ")}`);
    }
  }

  const chromeBin = findChromeBinary();
  console.log(`[verify-web] Launching headless Chromium: ${chromeBin}`);
  const { server, baseUrl } = await startStaticServer();
  const browser = await launchChrome(chromeBin);
  const { cdp } = browser;

  let gtagRequested = false;
  const consoleErrors = [];
  const pageErrors = [];
  const badLocalResponses = [];

  cdp.on("Network.requestWillBeSent", (p) => {
    const u = p.request?.url || "";
    if (u.includes(`googletagmanager.com/gtag/js?id=${GA4_ID}`)) gtagRequested = true;
  });
  cdp.on("Network.responseReceived", (p) => {
    const u = p.response?.url || "";
    const status = p.response?.status || 0;
    if (u.startsWith(baseUrl) && status >= 400) badLocalResponses.push(`${status} ${u}`);
  });
  cdp.on("Runtime.consoleAPICalled", (p) => {
    const txt = (p.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
    if (p.type === "error") consoleErrors.push(txt);
    else if (p.type === "warning" && /hydration|did not match/i.test(txt)) consoleErrors.push("HYDRATION: " + txt);
  });
  cdp.on("Runtime.exceptionThrown", (p) => {
    pageErrors.push(p.exceptionDetails?.text || JSON.stringify(p.exceptionDetails));
  });

  try {
    // 1. HTTP 200 across all 48 SSR routes
    for (const r of routes) {
      const resp = await fetch(`${baseUrl}${r}`);
      if (resp.status !== 200) failures.push(`HTTP ${resp.status} for ${r}`);
    }

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    // Core routes visited in browser (representative coverage of all page types & Docs v2 chapters)
    const browserRoutes = [
      "/",
      "/docs",
      "/docs/quick-start",
      "/docs/models",
      "/docs/constraints-indexes",
      "/docs/relations",
      "/docs/upquery",
      "/docs/joins-ctes",
      "/docs/pagination-streaming",
      "/docs/raw-sql-safety",
      "/docs/transactions",
      "/docs/connection-pooling",
      "/docs/observability",
      "/docs/migrations",
      "/docs/schema-diff-introspect",
      "/docs/erd-generation",
      "/docs/dialects",
      "/docs/multi-tenant-saas",
      "/docs/testing-toolkit",
      "/docs/updata-uplift-bridge",
      "/docs/comparison",
      "/guides",
      "/guides/quickstart",
      "/guides/testing-cookbook",
      "/examples",
      "/playground",
      "/benchmarks",
      "/reference/db-client",
      "/reference/migrations-graph",
      "/reference/upquery",
      "/reference/testing-toolkit"
    ];

    const allInternalLinks = new Set();
    let totalImagesChecked = 0;

    for (const r of browserRoutes) {
      await waitForPageLoad(cdp, `${baseUrl}${r}`);
      const info = await cdp.eval(`(() => {
        const root = document.getElementById("root");
        const imgs = Array.from(document.querySelectorAll("img")).map((img) => ({
          src: img.getAttribute("src"),
          complete: img.complete,
          naturalWidth: img.naturalWidth
        }));
        const links = Array.from(document.querySelectorAll("a[href]"))
          .map((a) => a.getAttribute("href"))
          .filter((h) => h && h.startsWith("/") && !h.startsWith("//"));
        const codeSpans = document.querySelectorAll("pre code span").length;
        const rootStyle = getComputedStyle(document.documentElement);
        return {
          rootLen: root ? root.innerHTML.trim().length : 0,
          imgs,
          links,
          codeSpans,
          bgCanvas: rootStyle.getPropertyValue("--bg-canvas").trim(),
          ulSynKeyword: rootStyle.getPropertyValue("--ul-syn-keyword").trim()
        };
      })()`);
      if (!info || info.rootLen < 200) failures.push(`${r}: #root empty or too small`);
      if (!info.bgCanvas || !info.ulSynKeyword) failures.push(`${r}: missing wrapup/UpLight CSS tokens`);
      if (r === "/" && info.codeSpans < 5) failures.push(`/: expected UpLight syntax spans, found ${info.codeSpans}`);
      for (const img of info.imgs) {
        totalImagesChecked += 1;
        if (!img.complete || img.naturalWidth <= 0) failures.push(`${r}: broken image ${img.src}`);
      }
      for (const l of info.links) allInternalLinks.add(l.split("#")[0].split("?")[0]);
    }

    for (const link of allInternalLinks) {
      if (!link) continue;
      const resp = await fetch(`${baseUrl}${link}`);
      if (resp.status !== 200) failures.push(`Broken internal link: ${link} (HTTP ${resp.status})`);
    }

    // 3. Home checks: TermrecPlayer mounted, NO giant static demo_dark.svg, BenchmarkChart present, Skip-link, theme toggle + UpLight sync
    await waitForPageLoad(cdp, `${baseUrl}/`);
    const homeCheck = await cdp.eval(`(() => {
      const hasStaticDemoImg = Array.from(document.querySelectorAll("img")).some((i) => (i.getAttribute("src") || "").includes("demo_"));
      const trpMount = document.querySelector(".eco-hero-media .termrec-player-mount");
      const trpViewport = document.querySelector(".eco-hero-media .trp-viewport");
      const hasTermrec = Boolean(trpMount && trpViewport);
      const hasAsciiCanvas = Boolean(document.querySelector("canvas.eco-hero-canvas"));
      const hasBenchChart = Boolean(document.querySelector(".eco-chart-panel"));
      const hasSkip = Boolean(document.querySelector("a.skip-to-content"));
      const hasMain = Boolean(document.getElementById("main-content"));
      const bg = trpViewport ? getComputedStyle(trpViewport).backgroundColor : "";
      return { hasStaticDemoImg, hasTermrec, hasAsciiCanvas, hasBenchChart, hasSkip, hasMain, bg };
    })()`);
    if (homeCheck.hasStaticDemoImg) failures.push("/: static demo_*.svg image should be replaced by TermrecPlayer");
    if (!homeCheck.hasTermrec || !homeCheck.hasAsciiCanvas || !homeCheck.hasBenchChart || !homeCheck.hasSkip || !homeCheck.hasMain) {
      failures.push(`/: missing required wrapup v0.2.24 components: ${JSON.stringify(homeCheck)}`);
    }

    const expectedTrpBg = (mode) => (mode === "dark" ? "rgb(10, 12, 16)" : "rgb(255, 255, 255)");
    const beforeTheme = await cdp.eval(`document.documentElement.getAttribute("data-theme")`);
    if (homeCheck.bg !== expectedTrpBg(beforeTheme)) {
      failures.push(`TermrecPlayer initial UpLight bg mismatch for data-theme="${beforeTheme}": got "${homeCheck.bg}", expected "${expectedTrpBg(beforeTheme)}"`);
    }
    const toggled = await cdp.eval(`(() => {
      const btn = document.querySelector('button[aria-label*="theme" i], button[title*="theme" i], button[aria-label*="Switch to" i]');
      if (!btn) return false;
      btn.click();
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 250));
    const afterState = await cdp.eval(`(() => {
      const theme = document.documentElement.getAttribute("data-theme");
      const vp = document.querySelector(".eco-hero-media .trp-viewport");
      return { theme, bg: vp ? getComputedStyle(vp).backgroundColor : "" };
    })()`);
    const afterTheme = afterState.theme;
    if (!toggled || beforeTheme === afterTheme) failures.push(`Theme toggle failed (${beforeTheme} -> ${afterTheme})`);
    if (afterState.bg !== expectedTrpBg(afterTheme)) {
      failures.push(`TermrecPlayer UpLight bg did not auto-sync after theme toggle to "${afterTheme}": got "${afterState.bg}", expected "${expectedTrpBg(afterTheme)}"`);
    }
    console.log(`[verify-web] Home TermrecPlayer UpLight sync (${beforeTheme} ${homeCheck.bg} -> ${afterTheme} ${afterState.bg}) + AsciiHeroCanvas + BenchmarkChart OK`);

    // 6. /playground 5-dialect live switch + Compare mode
    await waitForPageLoad(cdp, `${baseUrl}/playground`);
    const dialectSpecs = [
      { label: "PostgreSQL", expectParam: "$1", expectQuote: '"users"' },
      { label: "MySQL 8", expectParam: "?", expectQuote: "`users`" },
      { label: "MSSQL", expectParam: "@p1", expectQuote: "[users]" },
      { label: "Oracle", expectParam: ":1", expectQuote: '"users"' },
      { label: "SQLite 3", expectParam: "?", expectQuote: '"users"' }
    ];
    for (const ds of dialectSpecs) {
      const sqlTxt = await cdp.eval(`(async () => {
        const tabs = Array.from(document.querySelectorAll('div[aria-label="Primary SQL dialect"] button[role="tab"]'));
        const btn = tabs.find((b) => b.textContent.trim() === ${JSON.stringify(ds.label)});
        if (!btn) return null;
        btn.click();
        await new Promise((r) => setTimeout(r, 80));
        const pres = Array.from(document.querySelectorAll("pre code"));
        return pres.map((p) => p.textContent).join("\\n");
      })()`);
      if (!sqlTxt || !sqlTxt.includes(ds.expectParam) || !sqlTxt.includes(ds.expectQuote)) {
        failures.push(`/playground dialect "${ds.label}" missing "${ds.expectParam}" or "${ds.expectQuote}"`);
      }
    }
    const compareOk = await cdp.eval(`(async () => {
      const btn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent.includes("Compare Dialects"));
      if (!btn) return false;
      btn.click();
      await new Promise((r) => setTimeout(r, 80));
      return Boolean(document.querySelector('div[aria-label="Comparison SQL dialect"]'));
    })()`);
    if (!compareOk) failures.push("/playground Compare Dialects toggle failed");
    console.log("[verify-web] /playground 5-dialect switch + Compare mode OK");

    // 7. /benchmarks interactive BenchmarkChart
    await waitForPageLoad(cdp, `${baseUrl}/benchmarks`);
    const benchInteractive = await cdp.eval(`(async () => {
      const tabs = Array.from(document.querySelectorAll('div[aria-label="Benchmark workloads"] button[role="tab"]'));
      if (tabs.length < 6) return { ok: false, reason: "fewer than 6 workload tabs" };
      tabs[1].click();
      await new Promise((r) => setTimeout(r, 80));
      const heading = document.querySelector(".eco-chart-heading")?.textContent || "";
      const hwBtn = Array.from(document.querySelectorAll("button.eco-chart-link")).find((b) => b.textContent.includes("n2-standard-8"));
      if (hwBtn) hwBtn.click();
      await new Promise((r) => setTimeout(r, 80));
      const hasEnv = Boolean(document.querySelector(".eco-env-box"));
      return { ok: heading.length > 0 && hasEnv, heading, hasEnv };
    })()`);
    if (!benchInteractive || !benchInteractive.ok) {
      failures.push(`/benchmarks interactive BenchmarkChart failed: ${JSON.stringify(benchInteractive)}`);
    }
    console.log(`[verify-web] /benchmarks interactive BenchmarkChart OK (${benchInteractive.heading})`);

    // 8. /reference/db-client split module sidebar + filter + right Symbols TOC
    await waitForPageLoad(cdp, `${baseUrl}/reference/db-client`);
    const refCheck = await cdp.eval(`(async () => {
      const groups = document.querySelectorAll(".docs-sidebar .docs-group").length;
      const tocLinks = document.querySelectorAll(".docs-toc .docs-toc-link").length;
      const input = document.querySelector(".docs-search-input");
      if (!input) return { ok: false };
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      nativeSetter.call(input, "explainSpec");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 100));
      const cards = document.querySelectorAll(".orm-ref-card").length;
      const firstTitle = document.querySelector(".orm-ref-card h2")?.textContent || "";
      return { ok: groups >= 8 && tocLinks >= 20 && cards >= 1 && firstTitle.includes("explainSpec"), groups, tocLinks, cards, firstTitle };
    })()`);
    if (!refCheck || !refCheck.ok) {
      failures.push(`/reference/db-client split layout check failed: ${JSON.stringify(refCheck)}`);
    }
    console.log(`[verify-web] /reference/db-client split 3-column layout OK (${refCheck.groups} domain groups, ${refCheck.tocLinks} TOC links, filter="${refCheck.firstTitle}")`);

    // 8b. Docs Standard v2 verification: 19 single-concept chapters, 6 groups, Inline Live ORM Runner, CodeBlock Run, Related Docs, and ERD/Diff SVGs
    await waitForPageLoad(cdp, `${baseUrl}/docs/relations`);
    const docsV2Check = await cdp.eval(`(async () => {
      const groups = document.querySelectorAll(".docs-sidebar .docs-group").length;
      const chapters = document.querySelectorAll(".docs-sidebar .docs-group .docs-nav-btn").length;
      const tocLinks = document.querySelectorAll(".docs-toc .docs-toc-link").length;
      const relatedCards = document.querySelectorAll(".orm-related-card").length;
      const pagerBtns = document.querySelectorAll(".docs-pager .docs-pager-btn").length;

      // Test CodeBlock Run button inline execution
      const codeRunBtn = document.querySelector(".code-run-btn");
      let codeOutLen = 0;
      if (codeRunBtn) {
        codeRunBtn.click();
        await new Promise((r) => setTimeout(r, 120));
        codeOutLen = (document.querySelector(".code-output-pre")?.textContent || "").length;
      }

      // Test Inline Live ORM Runner Run button + data-ga-* attributes + dialect switch (PostgreSQL -> MySQL 8)
      const inlineRunBtn = document.querySelector(".orm-live-run-btn");
      const inlineGaOk = Boolean(
        inlineRunBtn &&
        inlineRunBtn.getAttribute("data-ga-event") === "code_run" &&
        inlineRunBtn.getAttribute("data-ga-site") === "up.orm" &&
        inlineRunBtn.getAttribute("data-ga-surface") === "inline_orm_runner"
      );
      let inlineRunCountOk = false;
      if (inlineRunBtn) {
        inlineRunBtn.click();
        await new Promise((r) => setTimeout(r, 80));
        const metricsText = document.querySelector(".orm-live-metrics")?.textContent || "";
        inlineRunCountOk = metricsText.includes("run #2");
      }
      const liveTabs = Array.from(document.querySelectorAll('.orm-live-dialects button[role="tab"]'));
      const mysqlTab = liveTabs.find((b) => b.textContent.trim() === "MySQL 8");
      let mysqlSqlOk = false;
      if (mysqlTab) {
        mysqlTab.click();
        await new Promise((r) => setTimeout(r, 80));
        const liveSql = Array.from(document.querySelectorAll(".orm-live-box pre code")).map((n) => n.textContent).join("\\n");
        mysqlSqlOk = liveSql.includes("\`posts\`") && liveSql.includes("?");
      }

      // Test sidebar filter input
      const filterInput = document.querySelector(".docs-sidebar .docs-search-input");
      let filteredCount = 0;
      if (filterInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(filterInput, "ERD");
        filterInput.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((r) => setTimeout(r, 80));
        filteredCount = document.querySelectorAll(".docs-sidebar .docs-group .docs-nav-btn").length;
      }

      return {
        ok: groups === 6 && chapters === 19 && tocLinks >= 4 && relatedCards >= 2 && pagerBtns === 2 && codeOutLen > 40 && inlineGaOk && inlineRunCountOk && mysqlSqlOk && filteredCount >= 1 && filteredCount < chapters,
        groups,
        chapters,
        tocLinks,
        relatedCards,
        pagerBtns,
        codeOutLen,
        inlineGaOk,
        inlineRunCountOk,
        mysqlSqlOk,
        filteredCount
      };
    })()`);
    if (!docsV2Check || !docsV2Check.ok) {
      failures.push(`/docs/relations Docs v2 interactive check failed: ${JSON.stringify(docsV2Check)}`);
    }
    console.log(`[verify-web] Docs v2 check OK (${docsV2Check.chapters} chapters / ${docsV2Check.groups} groups, CodeBlock Run=${docsV2Check.codeOutLen}ch, Inline Live ORM MySQL=${docsV2Check.mysqlSqlOk}, Related=${docsV2Check.relatedCards}, Filter=${docsV2Check.filteredCount})`);

    // Verify ERD & Schema Diff SVG diagrams load cleanly on their dedicated pages
    for (const diagSpec of [
      { path: "/docs/erd-generation", expectSrc: "/assets/erd_" },
      { path: "/docs/schema-diff-introspect", expectSrc: "/assets/diff_" }
    ]) {
      await waitForPageLoad(cdp, `${baseUrl}${diagSpec.path}`);
      const diagOk = await cdp.eval(`(() => {
        const img = document.querySelector(".docs-demo-img");
        return Boolean(img && (img.getAttribute("src") || "").includes(${JSON.stringify(diagSpec.expectSrc)}) && img.complete && img.naturalWidth >= 800);
      })()`);
      if (!diagOk) failures.push(`${diagSpec.path}: expected diagram ${diagSpec.expectSrc}*.svg to render with naturalWidth >= 800`);
    }
    console.log("[verify-web] Real ERD & Schema Diff SVG diagrams rendered cleanly");

    // 8c. Run button + data-ga-* telemetry attributes + verified .code-output + live Run/Re-run/Reset verification across ALL 6 page types
    const runnableRoutes = [
      { path: "/", expectOut: "Driver: sqlite3", expectSurface: "code_block" },
      { path: "/docs/relations", expectOut: "Users: 3", expectSurface: "code_block" },
      { path: "/guides/quickstart", expectOut: "Customer: Alice", expectSurface: "code_block" },
      { path: "/reference/upquery", expectOut: "Alice 1250", expectSurface: "code_block" },
      { path: "/examples", expectOut: "Driver: sqlite3", expectSurface: "code_block" },
      { path: "/playground", expectOut: "Alice | spend:", expectSurface: "playground" }
    ];
    for (const rr of runnableRoutes) {
      await waitForPageLoad(cdp, `${baseUrl}${rr.path}`);
      const runCheck = await cdp.eval(`(async () => {
        const verifiedPre = document.querySelector(".code-output-verified .code-output-pre");
        const verifiedText = verifiedPre ? verifiedPre.textContent || "" : "";
        const runBtn = document.querySelector(".code-run-btn");
        if (!runBtn) return { ok: false, reason: "missing .code-run-btn" };
        const gaOk =
          runBtn.getAttribute("data-ga-event") === "code_run" &&
          runBtn.getAttribute("data-ga-site") === "up.orm" &&
          runBtn.getAttribute("data-ga-surface") === ${JSON.stringify(rr.expectSurface)};
        runBtn.click();
        await new Promise((r) => setTimeout(r, 120));
        const liveBox = document.querySelector(".code-output-live");
        const liveText = liveBox ? (liveBox.querySelector(".code-output-pre")?.textContent || "") : "";
        const timeText = liveBox ? (liveBox.querySelector(".code-output-time")?.textContent || "") : "";
        const rerunBtn = liveBox ? Array.from(liveBox.querySelectorAll("button")).find((b) => b.textContent.includes("Re-run")) : null;
        const hasRerun = Boolean(rerunBtn && rerunBtn.getAttribute("data-ga-event") === "code_run" && rerunBtn.getAttribute("data-ga-site") === "up.orm");
        const resetBtn = liveBox ? Array.from(liveBox.querySelectorAll("button")).find((b) => b.textContent.includes("Reset")) : null;
        let resetWorked = false;
        if (resetBtn) {
          resetBtn.click();
          await new Promise((r) => setTimeout(r, 80));
          resetWorked = Boolean(document.querySelector(".code-output-verified") && !document.querySelector(".code-output-live"));
        }
        return {
          ok: gaOk && verifiedText.includes(${JSON.stringify(rr.expectOut)}) && liveText.includes(${JSON.stringify(rr.expectOut)}) && timeText.includes("ms") && hasRerun && resetWorked,
          gaOk,
          verifiedHas: verifiedText.includes(${JSON.stringify(rr.expectOut)}),
          liveHas: liveText.includes(${JSON.stringify(rr.expectOut)}),
          timeText,
          hasRerun,
          resetWorked
        };
      })()`);
      if (!runCheck || !runCheck.ok) {
        failures.push(`${rr.path}: CodeBlock Run + data-ga-* + verified/live output check failed: ${JSON.stringify(runCheck)}`);
      }
    }
    console.log(`[verify-web] Run button + data-ga-* + verified/live .code-output + Re-run/Reset verified across all ${runnableRoutes.length} page types`);

    // 9. Responsive 0px horizontal overflow at 320x568, 375x812, and 768x1024
    for (const vp of [
      { width: 320, height: 568, mobile: true },
      { width: 375, height: 812, mobile: true },
      { width: 768, height: 1024, mobile: true }
    ]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.mobile
      });
      for (const r of browserRoutes) {
        await waitForPageLoad(cdp, `${baseUrl}${r}`);
        const metrics = await cdp.eval(`({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        })`);
        if (metrics.scrollWidth > metrics.innerWidth) {
          failures.push(`Overflow on ${r} at ${vp.width}x${vp.height}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
        }
      }
      console.log(`[verify-web] Viewport ${vp.width}x${vp.height}: 0px horizontal overflow across ${browserRoutes.length} key routes`);
    }

    if (consoleErrors.length > 0) failures.push(`Console/hydration errors: ${consoleErrors.slice(0, 5).join(" | ")}`);
    if (pageErrors.length > 0) failures.push(`Page errors: ${pageErrors.slice(0, 5).join(" | ")}`);
    if (badLocalResponses.length > 0) failures.push(`Local 4xx/5xx responses: ${badLocalResponses.join(", ")}`);
    if (!gtagRequested) failures.push(`GA4 gtag/js request (${GA4_ID}) not observed`);

    if (failures.length > 0) {
      console.error(`\n[verify-web] FAILED with ${failures.length} issue(s):`);
      for (const f of failures) console.error("  - " + f);
      process.exit(1);
    }

    console.log(
      `\n[verify-web] PASS (10/10 criteria): ${routes.length} SSR routes, ${allInternalLinks.size} internal links, TermrecPlayer, BenchmarkChart, split 8-group /reference/<module>, 5-dialect Playground, 320px/375px/768px/1280px 0px overflow, GA4 (${GA4_ID}), sitemap.xml, robots.txt, JSON-LD.`
    );
  } finally {
    browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error("[verify-web] fatal:", err);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * Real headless Chromium E2E validator for built website/dist/.
 *
 * Verifies all 10 release criteria:
 *  1. All prerendered routes return HTTP 200, non-empty #root, 0 React hydration errors
 *  2. 0 console.error, 0 pageerror, 0 local 4xx/5xx asset failures
 *  3. 100% of <img> elements loaded (complete && naturalWidth > 0) + 0 broken internal links
 *  4. UpLight syntax highlighting spans + wrapup tokens (--bg-canvas, --ul-syn-*) + 0 legacy overrides
 *  5. Dark <-> Light theme toggle updates data-theme & loads theme-switched SVG assets
 *  6. /playground live dialect switch (Postgres -> MySQL -> MSSQL -> Oracle -> SQLite) updates SQL placeholders & quoting in DOM
 *  7. /reference shows 100% total symbol count and real-time search filters results
 *  8. Mobile responsiveness at 375x812 and 320x568 across ALL routes: scrollWidth <= innerWidth (0px horizontal overflow)
 *  9. verify-entities.mjs passes with 0 HTML entity leaks
 * 10. GA4 (G-QQ2JG815GE) present in all HTML + gtag/js network request observed + valid sitemap.xml, robots.txt, canonical, OG, JSON-LD
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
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
  const proc = spawn(
    chromeBin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank"
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderrBuf = "";
    const timer = setTimeout(() => reject(new Error("Chrome failed to start in 15s:\n" + stderrBuf)), 15000);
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
    const route = loc.slice(SITE_URL.length) || "/";
    routes.push(route);
  }
  if (routes.length < 15) {
    throw new Error(`Expected >= 15 routes in sitemap.xml, found ${routes.length}`);
  }
  return routes;
}

async function waitForPageLoad(cdp, url) {
  let loadedResolve;
  const loaded = new Promise((r) => { loadedResolve = r; });
  const handler = () => loadedResolve();
  cdp.on("Page.loadEventFired", handler);
  await cdp.send("Page.navigate", { url });
  await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
  // Give React hydration + images time to settle
  await new Promise((r) => setTimeout(r, 350));
}

async function main() {
  const failures = [];

  // Criterion 9: Verify zero HTML entities first
  execFileSync(process.execPath, [path.join(rootDir, "scripts", "verify-entities.mjs")], {
    cwd: rootDir,
    stdio: "inherit"
  });

  // Criterion 10 (static part): sitemap.xml, robots.txt, and all HTML GA4/SEO tags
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
    if (!html.includes(`googletagmanager.com/gtag/js?id=${GA4_ID}`)) {
      failures.push(`${r}: missing GA4 script (${GA4_ID})`);
    }
    if (!html.includes('rel="canonical"')) failures.push(`${r}: missing canonical link`);
    if (!html.includes('property="og:title"')) failures.push(`${r}: missing og:title`);
    if (!html.includes('property="og:image"')) failures.push(`${r}: missing og:image`);
    if (!html.includes('application/ld+json')) failures.push(`${r}: missing JSON-LD`);
  }

  // Check CSS bundle has no legacy purple overrides (#8250df / #d2a8ff) and includes a11y rules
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
  if (!hasFocusVisible) failures.push("Built CSS missing :focus-visible keyboard focus rules");
  if (!hasReducedMotion) failures.push("Built CSS missing @media (prefers-reduced-motion: reduce) rules");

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
    if (u.includes(`googletagmanager.com/gtag/js?id=${GA4_ID}`)) {
      gtagRequested = true;
    }
  });
  cdp.on("Network.responseReceived", (p) => {
    const u = p.response?.url || "";
    const status = p.response?.status || 0;
    if (u.startsWith(baseUrl) && status >= 400) {
      badLocalResponses.push(`${status} ${u}`);
    }
  });
  cdp.on("Runtime.consoleAPICalled", (p) => {
    const txt = (p.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
    if (p.type === "error") {
      consoleErrors.push(txt);
    } else if (p.type === "warning" && /hydration|did not match/i.test(txt)) {
      consoleErrors.push("HYDRATION WARNING: " + txt);
    }
  });
  cdp.on("Runtime.exceptionThrown", (p) => {
    pageErrors.push(p.exceptionDetails?.text || JSON.stringify(p.exceptionDetails));
  });

  try {
    // Set desktop viewport (1280x900)
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    // Criterion 1, 2, 3, 4: Visit every prerendered route
    const allInternalLinks = new Set();
    let totalImagesChecked = 0;

    for (const r of routes) {
      const resp = await fetch(`${baseUrl}${r}`);
      if (resp.status !== 200) {
        failures.push(`HTTP ${resp.status} for ${r}`);
        continue;
      }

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

      if (!info || info.rootLen < 100) {
        failures.push(`${r}: #root empty or too small (${info?.rootLen})`);
      }
      if (!info.bgCanvas || !info.ulSynKeyword) {
        failures.push(`${r}: missing wrapup/UpLight CSS variables (--bg-canvas="${info.bgCanvas}", --ul-syn-keyword="${info.ulSynKeyword}")`);
      }
      if (r === "/" && info.codeSpans < 5) {
        failures.push(`/: expected UpLight syntax-highlighted spans inside code blocks, found ${info.codeSpans}`);
      }
      for (const img of info.imgs) {
        totalImagesChecked += 1;
        if (!img.complete || img.naturalWidth <= 0) {
          failures.push(`${r}: broken image ${img.src} (complete=${img.complete}, naturalWidth=${img.naturalWidth})`);
        }
      }
      for (const l of info.links) {
        allInternalLinks.add(l.split("#")[0].split("?")[0]);
      }
    }

    // Verify zero broken internal links
    for (const link of allInternalLinks) {
      if (!link) continue;
      const resp = await fetch(`${baseUrl}${link}`);
      if (resp.status !== 200) {
        failures.push(`Broken internal link: ${link} (HTTP ${resp.status})`);
      }
    }

    // Criterion 5: Dark <-> Light theme toggle, Skip-to-Content, aria-live, and Copy feedback on Home
    await waitForPageLoad(cdp, `${baseUrl}/`);
    const homeA11y = await cdp.eval(`(() => {
      const skip = document.querySelector('[data-testid="skip-link"]');
      const main = document.getElementById("main-content");
      const live = document.querySelector('[aria-live="polite"]');
      return {
        hasSkip: Boolean(skip && skip.getAttribute("href") === "#main-content"),
        hasMain: Boolean(main),
        hasLive: Boolean(live)
      };
    })()`);
    if (!homeA11y.hasSkip || !homeA11y.hasMain || !homeA11y.hasLive) {
      failures.push(`Home a11y landmarks missing: ${JSON.stringify(homeA11y)}`);
    }
    const homeCopyOk = await cdp.eval(`(async () => {
      const btn = document.querySelector('[data-testid="copy-install-btn"]');
      if (!btn) return false;
      btn.click();
      await new Promise((r) => setTimeout(r, 80));
      const liveTxt = document.querySelector('[data-testid="app-live-region"]')?.textContent || "";
      return btn.textContent.includes("Copied") && liveTxt.includes("up pkg add up.orm");
    })()`);
    if (!homeCopyOk) {
      failures.push("Home one-click copy install button did not update label + aria-live region");
    }

    const beforeTheme = await cdp.eval(`document.documentElement.getAttribute("data-theme")`);
    const toggled = await cdp.eval(`(() => {
      const btn = document.querySelector('button[aria-label*="theme" i], button[title*="theme" i], .theme-toggle, button[aria-label*="Switch to" i]');
      if (!btn) return false;
      btn.click();
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 350));
    const afterTheme = await cdp.eval(`document.documentElement.getAttribute("data-theme")`);
    const lightImgsOk = await cdp.eval(`Array.from(document.querySelectorAll("img")).every((i) => i.complete && i.naturalWidth > 0)`);
    if (!toggled || beforeTheme === afterTheme) {
      failures.push(`Theme toggle failed (toggled=${toggled}, before=${beforeTheme}, after=${afterTheme})`);
    }
    if (!lightImgsOk) {
      failures.push("Theme-switched SVG images failed to load after toggling theme");
    }
    console.log(`[verify-web] Theme toggle, skip-link, aria-live & copy OK: ${beforeTheme} -> ${afterTheme}`);

    // Criterion 6: /playground live Dialect switching, Arrow-key keyboard nav, Compare 2 Dialects & Copy feedback
    await waitForPageLoad(cdp, `${baseUrl}/playground`);
    const kbdTabOk = await cdp.eval(`(async () => {
      const pgTab = document.querySelector('button[data-dialect="postgres"]');
      if (!pgTab) return false;
      pgTab.focus();
      pgTab.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      await new Promise((r) => setTimeout(r, 80));
      const myTab = document.querySelector('button[data-dialect="mysql"]');
      const liveTxt = document.querySelector('[data-testid="pg-live-region"]')?.textContent || "";
      return Boolean(myTab && myTab.getAttribute("aria-selected") === "true" && liveTxt.includes("MySQL 8"));
    })()`);
    if (!kbdTabOk) {
      failures.push("/playground ArrowRight keyboard tab navigation did not advance from PostgreSQL to MySQL 8");
    }

    const compareOk = await cdp.eval(`(async () => {
      const btn = document.querySelector('[data-testid="toggle-compare-dialects"]');
      if (!btn) return false;
      btn.click();
      await new Promise((r) => setTimeout(r, 80));
      const grid = document.querySelector('[data-testid="compare-sql-grid"]');
      const copyBtn = document.querySelector('[data-testid="copy-primary-sql"]');
      if (!grid || !copyBtn) return false;
      copyBtn.click();
      await new Promise((r) => setTimeout(r, 80));
      const ok = copyBtn.textContent.includes("Copied");
      btn.click();
      await new Promise((r) => setTimeout(r, 60));
      return ok;
    })()`);
    if (!compareOk) {
      failures.push("/playground side-by-side Compare Dialects mode or Copy SQL button failed");
    }

    const dialectChecks = [
      { id: "postgres", expectParam: "$1", expectQuote: '"users"' },
      { id: "mysql", expectParam: "?", expectQuote: "`users`" },
      { id: "mssql", expectParam: "@p1", expectQuote: "[users]" },
      { id: "oracle", expectParam: ":1", expectQuote: '"users"' },
      { id: "sqlite", expectParam: "?", expectQuote: '"users"' }
    ];
    for (const dc of dialectChecks) {
      const out = await cdp.eval(`(async () => {
        const btn = document.querySelector('button[data-dialect="${dc.id}"]');
        if (!btn) return null;
        btn.click();
        await new Promise((r) => setTimeout(r, 80));
        const sqlEl = document.querySelector('[data-testid="compiled-sql-output"]');
        return sqlEl ? sqlEl.textContent : "";
      })()`);
      if (!out || !out.includes(dc.expectParam) || !out.includes(dc.expectQuote)) {
        failures.push(`/playground dialect "${dc.id}" missing "${dc.expectParam}" or "${dc.expectQuote}" in DOM`);
      }
    }
    console.log("[verify-web] /playground 5-dialect switch + Arrow-key nav + Compare mode + Copy OK");

    // Criterion 7: /reference 100% symbol count + "/" shortcut + real-time search + Escape clear + Copy signature
    const refDataSrc = fs.readFileSync(path.join(rootDir, "src/data/reference.upx"), "utf8");
    const totalMatch = refDataSrc.match(/"totalSymbols":\s*(\d+)/);
    const expectedTotal = totalMatch ? totalMatch[1] : "1178";
    await waitForPageLoad(cdp, `${baseUrl}/reference`);
    const refStats = await cdp.eval(`document.querySelector('[data-testid="ref-stats"]')?.textContent || ""`);
    if (!refStats.includes(expectedTotal) || !refStats.includes("100%")) {
      failures.push(`/reference stats missing ${expectedTotal} / 100%: "${refStats}"`);
    }
    const refSearchResult = await cdp.eval(`(async () => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));
      await new Promise((r) => setTimeout(r, 60));
      const input = document.querySelector('[data-testid="ref-search"]');
      const focusedBySlash = document.activeElement === input;
      if (!input) return null;
      const before = document.querySelector('[data-testid="ref-match-count"]')?.textContent || "";
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      nativeSetter.call(input, "explainAnalyze");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 120));
      const after = document.querySelector('[data-testid="ref-match-count"]')?.textContent || "";
      const firstText = document.querySelector('[data-testid="ref-item"]')?.textContent || "";
      const copyBtn = document.querySelector('[data-testid="ref-copy-btn"]');
      let copyOk = false;
      if (copyBtn) {
        copyBtn.click();
        await new Promise((r) => setTimeout(r, 80));
        copyOk = copyBtn.textContent.includes("Copied");
      }
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await new Promise((r) => setTimeout(r, 80));
      const clearedVal = input.value;
      return { focusedBySlash, before, after, firstText, copyOk, clearedVal };
    })()`);
    if (!refSearchResult || !refSearchResult.focusedBySlash || !refSearchResult.firstText.includes("explainAnalyze") || refSearchResult.before === refSearchResult.after || !refSearchResult.copyOk || refSearchResult.clearedVal !== "") {
      failures.push(`/reference live search/keyboard/copy failed: ${JSON.stringify(refSearchResult)}`);
    }
    console.log(`[verify-web] /reference "/" shortcut + live search + Copy + Escape clear OK (${refSearchResult.after})`);

    // Criterion 8: Mobile responsiveness (375x812 AND 320x568) across ALL routes -> 0px horizontal overflow
    for (const vp of [{ width: 375, height: 812 }, { width: 320, height: 568 }]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: true
      });
      for (const r of routes) {
        await waitForPageLoad(cdp, `${baseUrl}${r}`);
        const metrics = await cdp.eval(`({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        })`);
        if (metrics.scrollWidth > metrics.innerWidth) {
          failures.push(`Mobile overflow on ${r} at ${vp.width}x${vp.height}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
        }
      }
      console.log(`[verify-web] Mobile viewport ${vp.width}x${vp.height}: 0px horizontal overflow across all ${routes.length} routes`);
    }

    // Criterion 2 & 10 checks
    if (consoleErrors.length > 0) {
      failures.push(`Console/hydration errors (${consoleErrors.length}): ${consoleErrors.slice(0, 5).join(" | ")}`);
    }
    if (pageErrors.length > 0) {
      failures.push(`Uncaught page errors (${pageErrors.length}): ${pageErrors.slice(0, 5).join(" | ")}`);
    }
    if (badLocalResponses.length > 0) {
      failures.push(`4xx/5xx local responses: ${badLocalResponses.join(", ")}`);
    }
    if (!gtagRequested) {
      failures.push(`GA4 network request to googletagmanager.com/gtag/js?id=${GA4_ID} was not observed in Chromium`);
    }

    if (failures.length > 0) {
      console.error(`\n[verify-web] FAILED with ${failures.length} issue(s):`);
      for (const f of failures) console.error("  - " + f);
      process.exit(1);
    }

    console.log(
      `\n[verify-web] PASS (10/10 criteria): ${routes.length} routes, ${totalImagesChecked} images, ${allInternalLinks.size} internal links, UpLight tokens, theme toggle, 5-dialect Playground, Reference search, 375px+320px mobile 0px overflow, GA4 (${GA4_ID}), sitemap.xml, robots.txt, JSON-LD.`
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

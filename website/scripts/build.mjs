import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, ".ssr");
const cacheDir = path.join(rootDir, ".cache");
const SITE_URL = "https://orm.uplang.dev";

function uptransAssetName() {
  if (process.platform === "win32") return "uptrans-windows-x86_64.exe";
  if (process.platform === "darwin") return process.arch === "arm64" ? "uptrans-darwin-aarch64" : "uptrans-darwin-x86_64";
  return process.arch === "arm64" ? "uptrans-linux-aarch64" : "uptrans-linux-x86_64";
}

function isExecutable(p) {
  try {
    fs.accessSync(p, process.platform === "win32" ? fs.constants.F_OK : fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function assertUptransVersion(bin) {
  const out = execFileSync(bin, ["--version"], { encoding: "utf8" }).trim();
  const m = out.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!m) {
    throw new Error(`Unable to parse uptrans version from "${out}"`);
  }
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = Number(m[3]);
  if (major === 0 && (minor < 3 || (minor === 3 && patch < 9))) {
    throw new Error(`uptrans >= 0.3.9 required to preserve GA4 gtag scripts and prevent JSX HTML entity regressions, found: ${out}`);
  }
}

async function resolveBundler() {
  const isWin = process.platform === "win32";
  const binName = isWin ? "uptrans.exe" : "uptrans";
  const candidates = [
    process.env.UPTRANS_BIN,
    path.join(os.homedir(), ".local", "bin", binName),
    isWin && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "up", "bin", binName) : null,
    path.join(cacheDir, binName),
    isWin ? null : "/usr/local/bin/uptrans"
  ].filter(Boolean);
  for (const c of candidates) {
    if (isExecutable(c)) {
      assertUptransVersion(c);
      return c;
    }
  }
  try {
    const found = execFileSync(isWin ? "where" : "which", [binName], { encoding: "utf8" }).split(/\r?\n/)[0].trim();
    if (found && isExecutable(found)) {
      assertUptransVersion(found);
      return found;
    }
  } catch {}
  fs.mkdirSync(cacheDir, { recursive: true });
  const target = path.join(cacheDir, binName);
  const resp = await fetch(`https://github.com/KennethanCeyer/uptrans/releases/download/v0.3.18/${uptransAssetName()}`, {
    redirect: "follow"
  });
  if (!resp.ok) throw new Error("Failed to download uptrans: " + resp.status);
  fs.writeFileSync(target, Buffer.from(await resp.arrayBuffer()), { mode: 0o755 });
  fs.chmodSync(target, 0o755);
  assertUptransVersion(target);
  return target;
}

function escapeAttr(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildBreadcrumbList(route, meta) {
  const items = [
    { "@type": "ListItem", position: 1, name: "up.orm", item: `${SITE_URL}/` }
  ];
  if (route !== "/") {
    const parts = route.replace(/^\/+/, "").split("/");
    let accum = "";
    for (let i = 0; i < parts.length; i++) {
      accum += "/" + parts[i];
      items.push({
        "@type": "ListItem",
        position: i + 2,
        name: i === parts.length - 1 ? meta.title.split(" | ")[0] : parts[i],
        item: `${SITE_URL}${accum}`
      });
    }
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items
  };
}

function injectSeo(templateHtml, route, ssrHtml, meta) {
  const canonical = `${SITE_URL}${route === "/" ? "/" : route}`;
  const mainLd = {
    "@context": "https://schema.org",
    "@type": route === "/" ? "SoftwareApplication" : "TechArticle",
    name: meta.title,
    headline: meta.title,
    description: meta.description,
    url: canonical,
    image: `${SITE_URL}/og-image.png`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    codeRepository: "https://github.com/KennethanCeyer/up.orm"
  };
  const breadcrumbLd = buildBreadcrumbList(route, meta);

  let html = templateHtml;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(meta.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    "<!--SEO_EXTRA-->",
    `<script type="application/ld+json">${JSON.stringify(mainLd)}</script>\n  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>`
  );
  html = html.replace("<!--SSR_OUTLET-->", ssrHtml);
  return html;
}

async function main() {
  const bin = await resolveBundler();
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`[build] bundling client app with ${bin}`);
  execFileSync(
    bin,
    [
      "web",
      "bundle",
      "src/main.upx",
      "-o",
      "dist",
      "--minify",
      "--sourcemap",
      "--html",
      "index.html",
      "--public-dir",
      "public"
    ],
    { cwd: rootDir, stdio: "inherit" }
  );

  console.log("[build] emitting SSR modules via emit-js");
  execFileSync(bin, ["emit-js", "src", "-o", ".ssr"], {
    cwd: rootDir,
    stdio: "inherit"
  });

  const ssrMod = await import(pathToFileURL(path.join(ssrDir, "ssr.js")).href);
  const routes = ssrMod.getPrerenderRoutes();
  const baseHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

  for (const r of routes) {
    const rendered = ssrMod.renderRoute(r.path);
    const fullHtml = injectSeo(baseHtml, r.path, rendered, r);
    const outFile =
      r.path === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, r.path.replace(/^\/+/, ""), "index.html");
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, "utf8");
  }

  fs.copyFileSync(path.join(distDir, "index.html"), path.join(distDir, "404.html"));

  const today = new Date().toISOString().slice(0, 10);
  const sitemapUrls = routes
    .map((r) => {
      const loc = `${SITE_URL}${r.path === "/" ? "/" : r.path}`;
      const prio = r.path === "/" ? "1.0" : r.path.startsWith("/docs") || r.path.startsWith("/guides") ? "0.8" : "0.9";
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${prio}</priority>\n  </url>`;
    })
    .join("\n");
  fs.writeFileSync(
    path.join(distDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
    "utf8"
  );

  console.log(`[build] pre-rendered ${routes.length} SSR routes + sitemap.xml into dist/`);
}

main().catch((e) => {
  console.error("[build] fatal:", e);
  process.exit(1);
});

// Petit serveur et navigateur pour les essais d'écran et de son.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const root = join(dirname(fileURLToPath(import.meta.url)), "..", ".."),
  dist = join(root, "web/dist"),
  { chromium } = createRequire(join(root, "web/package.json"))(
    "playwright-core",
  ),
  T = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".wasm": "application/wasm",
    ".webmanifest": "application/manifest+json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff2": "font/woff2",
  };
export async function serve(base = "") {
  const s = createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
    if (base && !p.startsWith(base)) {
      r.writeHead(404);
      return r.end();
    }
    p = join(
      dist,
      p.slice(base.length).replace(/\/$/, "/index.html") || "/index.html",
    );
    if (!p.startsWith(dist) || !existsSync(p)) {
      r.writeHead(404);
      return r.end();
    }
    r.writeHead(200, {
      "content-type": T[extname(p)] ?? "application/octet-stream",
    });
    r.end(readFileSync(p));
  });
  await new Promise((ok) => s.listen(0, ok));
  return {
    url: `http://localhost:${s.address().port}${base}/`,
    close: () => s.close(),
  };
}
/** Navigateur indiqué par CHROMIUM, sinon déjà présent sur la machine, sinon celui de Playwright. */
const found = () => {
  const d = "/opt/pw-browsers";
  if (process.env.CHROMIUM) return process.env.CHROMIUM;
  if (existsSync(d))
    for (const n of readdirSync(d)) {
      const x = join(d, n, "chrome-linux64/chrome");
      if (/^chromium-\d+$/.test(n) && existsSync(x)) return x;
    }
};
export const launch = () =>
  chromium.launch({
    executablePath: found(),
    args: [
      "--autoplay-policy=no-user-gesture-required",
      "--no-sandbox",
      "--mute-audio",
    ],
  });
export const PHONE = {
  portrait: { width: 390, height: 844 },
  paysage: { width: 844, height: 390 },
  petit: { width: 375, height: 667 },
  max: { width: 440, height: 956 },
  tablette: { width: 1180, height: 820 },
};
export async function open(browser, url, size = "portrait", errors = []) {
  const c = await browser.newContext({
      viewport: PHONE[size],
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      locale: "fr-FR",
      acceptDownloads: true,
    }),
    p = await c.newPage();
  p.on("pageerror", (e) => errors.push("page : " + e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push("console : " + m.text());
  });
  await p.goto(url);
  return p;
}
export const power = async (p) => {
  await p.getByRole("button", { name: "Allumer" }).click();
  await p.locator(".power").waitFor({ state: "detached", timeout: 20000 });
  await p.waitForFunction(
    () => !/Chargement/.test(document.body.innerText),
    null,
    { timeout: 40000 },
  );
};

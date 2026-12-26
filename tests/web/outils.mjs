// Petit serveur et navigateur pour les essais d'écran et de son.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'),
  dist = join(root, 'web/dist'),
  { chromium } = createRequire(join(root, 'web/package.json'))('playwright-core'),
  T = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.wasm': 'application/wasm',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  };
export async function serve(base = '') {
  const s = createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (base && !p.startsWith(base)) {
      r.writeHead(404);
      return r.end();
    }
    p = join(dist, p.slice(base.length).replace(/\/$/, '/index.html') || '/index.html');
    if (!p.startsWith(dist) || !existsSync(p)) {
      r.writeHead(404);
      return r.end();
    }
    r.writeHead(200, {
      'content-type': T[extname(p)] ?? 'application/octet-stream',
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
  const d = '/opt/pw-browsers';
  if (process.env.CHROMIUM) return process.env.CHROMIUM;
  if (existsSync(d))
    for (const n of readdirSync(d)) {
      const x = join(d, n, 'chrome-linux64/chrome');
      if (/^chromium-\d+$/.test(n) && existsSync(x)) return x;
    }
};
export const launch = () =>
  chromium.launch({
    executablePath: found(),
    args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--mute-audio'],
  });
/** Reproduit la règle d'iOS : la sortie audio naît fermée et ne s'ouvre que pendant un toucher. */
export const likeIOS = () => {
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(o) {
      super(o);
      (window.__ctx ??= []).push(this);
      void super.suspend();
    }
    resume() {
      return navigator.userActivation.isActive ? super.resume() : new Promise(() => {});
    }
  };
};
export const PHONE = {
  portrait: { width: 390, height: 844 },
  paysage: { width: 844, height: 390 },
  petit: { width: 375, height: 667 },
  max: { width: 440, height: 956 },
  tablette: { width: 1180, height: 820 },
};
export const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 26_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Mobile/15E148 Safari/604.1';
export async function open(browser, url, size = 'portrait', errors = [], init = null, userAgent = undefined) {
  const c = await browser.newContext({
      userAgent,
      viewport: PHONE[size],
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      locale: 'fr-FR',
      acceptDownloads: true,
    }),
    p = await c.newPage();
  if (init) await p.addInitScript(init);
  p.on('pageerror', (e) => errors.push('page : ' + e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push('console : ' + m.text());
  });
  await p.goto(url);
  return p;
}
/** Le premier toucher ouvre le son ; il se fait ici sur la rosace, qui ne joue rien. */
export const power = async (p) => {
  await p.waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 40000 });
  await p.locator('.affiche .dial').click();
  await p.waitForFunction(() => window.__orgue.son().marche === 'on', null, { timeout: 20000 });
};
/** Retient dans la page la plus forte crête depuis la dernière remise à zéro. */
export const ecoute = (p) =>
  p.evaluate(() => {
    window.__top = 0;
    window.__v ??= setInterval(() => (window.__top = Math.max(window.__top, window.__orgue?.raw[11] ?? 0)), 4);
  });
/** Le rythme tourne et s'entend : rend la crête, ou 0 si rien ne vient à temps. */
export const entend = async (p, ms = 6000) => {
  await p.evaluate(() => (window.__top = 0));
  await p
    .waitForFunction(() => window.__orgue.raw[0] === 1 && !window.__orgue.son().attente && window.__top > 0.02, null, { timeout: ms, polling: 25 })
    .catch(() => {});
  return p.evaluate(() => (window.__orgue.raw[0] === 1 && window.__top > 0.02 ? window.__top : 0));
};

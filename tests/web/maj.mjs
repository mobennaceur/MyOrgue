// Nouvelle version : une page déjà installée doit l'annoncer, puis l'ouvrir, même si le navigateur garde encore les anciens fichiers.
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './outils.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url)),
  A = join(root, 'web/dist'),
  B = join(root, 'build/maj');
rmSync(B, { recursive: true, force: true });
mkdirSync(join(root, 'build'), { recursive: true });
cpSync(A, B, { recursive: true });
writeFileSync(join(B, 'index.html'), readFileSync(join(B, 'index.html'), 'utf8').replace('<head>', '<head><meta name="essai" content="nouvelle">'));
writeFileSync(join(B, 'sw.js'), readFileSync(join(B, 'sw.js'), 'utf8').replace(/const V = '\w+'/, "const V = 'essai'"));
let dist = A,
  bad = 0;
const T = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.wasm': 'application/wasm',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
  },
  ok = (n, c, i = '') => {
    console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
    bad += c ? 0 : 1;
  },
  s = createServer((q, r) => {
    const p = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!existsSync(p)) return r.writeHead(404).end();
    // même durée de garde que GitHub Pages
    r.writeHead(200, { 'content-type': T[extname(p)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' });
    r.end(readFileSync(p));
  });
await new Promise((f) => s.listen(0, f));
const b = await launch(),
  c = await b.newContext({ viewport: { width: 428, height: 832 }, hasTouch: true, isMobile: true, locale: 'fr-FR' }),
  p = await c.newPage(),
  neuve = () => p.evaluate(() => !!document.querySelector('meta[name=essai]'));
await p.goto(`http://localhost:${s.address().port}/`);
await p.waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 40000 });
await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
ok('version d’avant gardée dans l’appareil', !(await neuve()));
dist = B;
await p.reload();
await p.locator('.toast.news').waitFor({ timeout: 20000 });
ok('la nouvelle version est annoncée', true);
await p.locator('.toast.news button').click();
await p.waitForFunction(() => document.querySelector('meta[name=essai]') && window.__orgue?.son().pret, null, { timeout: 20000 }).catch(() => {});
ok('« L’ouvrir » ouvre bien la nouvelle version', await neuve());
await c.setOffline(true);
await p.reload();
await p.waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 20000 }).catch(() => {});
ok('elle s’ouvre aussi sans réseau', await neuve());
await b.close();
s.close();
rmSync(B, { recursive: true, force: true });
console.log(bad ? `${bad} essai(s) raté(s)` : 'mise à jour : tout est bon');
process.exit(bad ? 1 : 0);

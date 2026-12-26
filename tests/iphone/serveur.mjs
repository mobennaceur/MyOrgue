// Serveur de l'essai Safari. Il sert MyOrgue de deux façons, seul à son adresse et dans un cadre réglé comme celui de l'aperçu Claude,
// et note ce que la page constate : niveau du son, état de la sortie audio, gestes reçus.
//   node serveur.mjs web/dist rapport.jsonl [ancienne/dist]
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
const [dist, out, old] = process.argv.slice(2),
  CUT = '/tmp/orgue-coupe', // l'essai crée ce fichier pour simuler la perte du réseau
  T = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.wasm': 'application/wasm',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  },
  // relevés sur le lecteur d'aperçus : ni micro ni lecture automatique, page isolée
  FRAME = {
    'content-security-policy':
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; form-action 'self'; frame-src 'self' blob: data:; object-src 'none'; base-uri 'self'; sandbox allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups",
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), display-capture=(), midi=(), autoplay=()',
    'cross-origin-resource-policy': 'same-origin',
  },
  probe = (name) => `<script>(() => {
  const send = (k, x) => fetch('_rapport', { method: 'POST', body: JSON.stringify({ page: '${name}', k, at: Date.now(), ...x }) }).catch(() => {}), AC = window.AudioContext, all = [];
  window.AudioContext = class extends AC { constructor(o) { super(o); all.push(this); } };
  for (const g of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(g, (e) => send('geste', { g, actif: navigator.userActivation?.isActive }), { capture: true, passive: true });
  addEventListener('error', (e) => send('erreur', { m: [e.message, e.filename, e.lineno, e.error?.stack?.slice(0, 300)].join(' ') })); addEventListener('unhandledrejection', (e) => send('erreur', { m: String(e.reason?.message ?? e.reason) }));
  let top = 0; setInterval(() => (top = Math.max(top, window.__orgue?.raw[11] ?? 0)), 12);
  const mesure = (v) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;width:0;height:' + v; document.documentElement.append(d); const h = d.offsetHeight; d.remove(); return h; };
  setInterval(async () => { const o = window.__orgue, c = all.at(-1), n = {}; try { for (const k of await caches.keys()) n[k.replace(/-[0-9a-f]+$/, '')] = (await (await caches.open(k)).keys()).length; } catch {}
    send('etat', { crete: +top.toFixed(4), joue: o?.raw[0], son: o?.son?.(), ctx: c && [c.state, +c.currentTime.toFixed(2), c.sampleRate], reglage: navigator.audioSession?.type, seul: navigator.standalone, taille: [innerWidth, innerHeight, screen.width, screen.height], unites: document.body && ['100%', '100vh', '100svh', '100lvh', '100dvh', 'env(safe-area-inset-top)', 'env(safe-area-inset-bottom)'].map(mesure), message: document.querySelector('.power, .toast')?.innerText, vue: document.visibilityState, gardes: n }); top = 0; }, 400);
})()</script>`;
writeFileSync(out, '');
function site(port, root, name, { base = '/', head = {} } = {}) {
  createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (q.method === 'POST') {
      let b = '';
      q.on('data', (d) => (b += d)).on('end', () => {
        appendFileSync(out, b + '\n');
        r.writeHead(204).end();
      });
      return;
    }
    if (existsSync(CUT)) return q.socket.destroy();
    let p = path.startsWith(base) ? join(root, path.slice(base.length) || 'index.html') : '';
    if (!p || !p.startsWith(root) || !existsSync(p)) return r.writeHead(404, head).end();
    let d = readFileSync(p);
    if (p.endsWith('index.html')) d = String(d).replace('<head>', '<head>' + probe(name));
    r.writeHead(200, { 'content-type': T[extname(p)] ?? 'application/octet-stream', 'cache-control': 'max-age=0', ...head }).end(d);
  }).listen(port, '0.0.0.0', () => console.log(name, port));
}
const shell = (port, to) =>
  createServer((q, r) => {
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(
      `<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Cadre</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe title="Page" allow="fullscreen; clipboard-write; gamepad; xr-spatial-tracking; screen-wake-lock; autoplay" sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock" referrerpolicy="no-referrer" src="http://127.0.0.1:${to}/"></iframe>`,
    );
  }).listen(port, '0.0.0.0', () => console.log('cadre', port));
site(8110, dist, 'seule', { base: '/MyOrgue/' });
site(8112, dist, 'cadre', { head: FRAME });
shell(8111, 8112);
if (old) {
  site(8114, old, 'avant', { head: FRAME });
  shell(8113, 8114);
}

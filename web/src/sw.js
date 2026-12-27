/* Hors ligne : l'application est gardée à l'installation. Les banques de sons le sont dès leur première lecture, ou toutes ensemble à la demande.
   Les fichiers sont redemandés au serveur : gardés dix minutes par le navigateur, ceux d'avant passeraient sinon pour la nouvelle version. */
const V = '__VERSION__', SHELL = 'myorgue-' + V, BANK = 'myorgue-sons-__BANK__', FILES = __FILES__, SOUNDS = __SOUNDS__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('myorgue-') && n !== SHELL && n !== BANK).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => {
  if (e.data !== 'sons') return;
  e.waitUntil((async () => {
    const c = await caches.open(BANK); let n = 0;
    for (const f of SOUNDS) { if (!(await c.match(f))) await c.add(f).catch(() => {}); if (await c.match(f)) n++; e.source?.postMessage({ sons: n, sur: SOUNDS.length }); }
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/bank/')) { e.respondWith(caches.open(BANK).then(async (c) => (await c.match(e.request)) ?? fetch(e.request).then((r) => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? (e.request.mode === 'navigate' ? caches.match('./').then((x) => x ?? fetch(e.request)) : fetch(e.request))));
});

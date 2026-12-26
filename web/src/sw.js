/* Hors ligne : l'application est gardée à l'installation, les banques de sons dès leur première lecture. */
const V = '__VERSION__', SHELL = 'myorgue-' + V, BANK = 'myorgue-sons-__BANK__', FILES = __FILES__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('myorgue-') && n !== SHELL && n !== BANK).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/bank/')) { e.respondWith(caches.open(BANK).then(async (c) => (await c.match(e.request)) ?? fetch(e.request).then((r) => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? (e.request.mode === 'navigate' ? caches.match('./').then((x) => x ?? fetch(e.request)) : fetch(e.request))));
});

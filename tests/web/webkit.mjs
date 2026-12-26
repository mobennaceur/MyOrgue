// Essai court dans WebKit, le moteur de Safari. Lancé par GitHub Actions ; n'arrête pas la construction, car WebKit sous Linux n'est pas tout à fait Safari.
import { createRequire } from 'node:module';
import { serve } from './outils.mjs';
const { webkit, devices } = createRequire(new URL('../../web/package.json', import.meta.url))('playwright-core');
let bad = 0;
const ok = (n, c, i = '') => {
  console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
  bad += c ? 0 : 1;
};
const s = await serve(),
  b = await webkit.launch(),
  p = await (await b.newContext({ ...devices['iPhone 15'], locale: 'fr-FR' })).newPage(),
  err = [];
p.on('pageerror', (e) => err.push(e.message));
p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
await p.goto(s.url);
// sur un téléphone, la page propose d'abord l'installation
await p.getByRole('button', { name: 'Jouer ici sans installer' }).tap();
const pret = await p
  .waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 40000 })
  .then(() => true)
  .catch(() => false);
ok('moteur et sons prêts', pret, JSON.stringify(await p.evaluate(() => window.__orgue?.son())));
const zone = p.locator('.affiche .dial');
await zone.tap();
const on = await p
  .waitForFunction(() => window.__orgue.son().marche === 'on', null, { timeout: 25000 })
  .then(() => true)
  .catch(() => false);
ok('un toucher ouvre le son', on, JSON.stringify(await p.evaluate(() => window.__orgue?.son())));
if (on) {
  const raw = (i) => p.evaluate((k) => window.__orgue.raw[k], i),
    k = await p.locator('canvas.keys').boundingBox();
  // délai entre la touche et le son, puis horloge du son comparée à celle de la page : un trou s'y verrait
  await p.evaluate(() => {
    const m = (window.__m = { t: 0, at: 0, top: 0, trou: 0 });
    let c0 = 0,
      p0 = 0;
    addEventListener('pointerdown', () => (m.t = performance.now()), true);
    setInterval(() => {
      const v = window.__orgue.raw[11],
        c = window.__orgue.son().horloge,
        n = performance.now();
      if (m.t && !m.at && v > 0.02) m.at = n;
      if (m.t) m.top = Math.max(m.top, v);
      if (p0) m.trou = Math.max(m.trou, (n - p0) / 1000 - (c - c0));
      if (!p0 || c - c0 > (n - p0) / 1000) [c0, p0] = [c, n];
    }, 5);
  });
  await p.mouse.move(k.x + k.width * 0.6, k.y + k.height * 0.85);
  await p.mouse.down();
  await p.waitForFunction(() => window.__m.top > 0.05, null, { timeout: 3000 }).catch(() => {});
  await p.mouse.up();
  const m = await p.evaluate(() => window.__m);
  ok(
    'une touche donne du son',
    m.top > 0.05,
    `${Math.round(m.at - m.t)} ms après, crête ${m.top.toFixed(3)}, retard de l'horloge du son ${Math.round(m.trou * 1000)} ms`,
  );
  await p.getByRole('button', { name: 'Lecture', exact: true }).tap();
  await p.waitForTimeout(1500);
  ok('le rythme joue', (await raw(0)) === 1 && (await raw(11)) > 0.02);
  await p.getByRole('button', { name: 'Arrêt', exact: true }).tap();
  ok('sauvegarde locale', await p.evaluate(async () => (await indexedDB.databases?.())?.some((d) => d.name === 'myorgue') ?? true));
}
ok('aucune erreur dans la page', err.length === 0, err.slice(0, 5));
await b.close();
s.close();
process.exit(bad ? 1 : 0);

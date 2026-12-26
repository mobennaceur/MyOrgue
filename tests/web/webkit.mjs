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
const zone = p.locator('.screen .dial');
await zone.tap();
const on = await p
  .waitForFunction(() => window.__orgue.son().marche === 'on', null, { timeout: 25000 })
  .then(() => true)
  .catch(() => false);
ok('un toucher ouvre le son', on, JSON.stringify(await p.evaluate(() => window.__orgue?.son())));
if (on) {
  const raw = (i) => p.evaluate((k) => window.__orgue.raw[k], i),
    k = await p.locator('canvas.keys').boundingBox();
  await p.mouse.move(k.x + k.width * 0.6, k.y + k.height * 0.85);
  await p.mouse.down();
  await p.waitForTimeout(250);
  ok('une touche donne du son', (await raw(11)) > 0.02, (await raw(11)).toFixed(3));
  await p.mouse.up();
  await p.getByRole('button', { name: 'Départ', exact: true }).tap();
  await p.waitForTimeout(1500);
  ok('le rythme joue', (await raw(0)) === 1 && (await raw(11)) > 0.02);
  await p.getByRole('button', { name: 'Arrêt', exact: true }).tap();
  ok('sauvegarde locale', await p.evaluate(async () => (await indexedDB.databases?.())?.some((d) => d.name === 'myorgue') ?? true));
}
ok('aucune erreur dans la page', err.length === 0, err.slice(0, 5));
await b.close();
s.close();
process.exit(bad ? 1 : 0);

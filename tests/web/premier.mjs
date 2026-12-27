// Le premier toucher doit donner du son, même quand la sortie audio reste fermée jusque-là, comme sur iPhone.
import { IPHONE, launch, likeIOS, open, serve } from './outils.mjs';
let bad = 0;
const ok = (n, c, i = '') => {
    console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
    bad += c ? 0 : 1;
  },
  s = await serve(),
  b = await launch(),
  err = [],
  son = (p) => p.evaluate(() => window.__orgue.son()),
  raw = (p, i) => p.evaluate((k) => window.__orgue.raw[k], i);
async function fresh(prime = true) {
  const p = await open(b, s.url, 'portrait', err, likeIOS),
    cdp = await p.context().newCDPSession(p);
  if (prime) await p.waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 30000 });
  await p.evaluate(() => {
    const m = (window.__m = { top: 0, at: 0, t: 0 });
    addEventListener('touchend', () => (m.t ||= performance.now()), true);
    setInterval(() => {
      const v = window.__orgue?.raw[11] ?? 0;
      if (v > 0.02 && !m.at) m.at = performance.now();
      m.top = Math.max(m.top, v);
    }, 4);
  });
  const tap = async (l, fx = 0.5, fy = 0.5, ms = 70) => {
    const r = await l.boundingBox(),
      q = { x: r.x + r.width * fx, y: r.y + r.height * fy };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] });
    await p.waitForTimeout(ms);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  return { p, tap, keys: p.locator('canvas.keys') };
}
{
  const { p, tap, keys } = await fresh();
  ok('moteur et sons prêts sans toucher, sortie encore fermée', (await son(p)).etat === 'suspended' && (await son(p)).attente === 0);
  await tap(keys, 0.6, 0.85);
  await p.waitForTimeout(1200);
  const m = await p.evaluate(() => window.__m);
  ok('la première touche s’entend', m.at > 0 && m.top > 0.05, `${Math.round(m.at - m.t)} ms après le doigt levé, crête ${m.top.toFixed(2)}`);
  ok('puis elle se tait', (await p.evaluate(() => [28, 29, 30, 31, 32, 33].every((i) => window.__orgue.raw[i] === 0))) === true);
  await tap(keys, 0.7, 0.85, 200);
  ok('la suivante aussi', (await raw(p, 11)) > 0.01 && (await son(p)).marche === 'on');
  await p.context().close();
}
{
  const { p, tap } = await fresh();
  await tap(p.getByRole('button', { name: 'Lecture', exact: true }));
  await p.waitForTimeout(900);
  ok('premier toucher sur Lecture : le rythme joue', (await raw(p, 0)) === 1 && (await p.evaluate(() => window.__m.top)) > 0.05);
  await p.context().close();
}
{
  const { p, tap, keys } = await fresh(false);
  await keys.waitFor();
  await tap(keys, 0.6, 0.85);
  await p.waitForFunction(() => window.__m.top > 0.05, null, { timeout: 15000 }).catch(() => {});
  ok('toucher donné avant la fin du chargement : la note vient dès que le son est là', (await p.evaluate(() => window.__m.top)) > 0.05);
  await p.context().close();
}
{
  const { p, tap, keys } = await fresh();
  await tap(p.locator('.affiche .dial'));
  await p.waitForFunction(() => window.__orgue.son().marche === 'on');
  // iOS coupe la sortie : un appel, un autre lecteur
  await p.evaluate(() => {
    for (const c of window.__ctx) void Object.getPrototypeOf(Object.getPrototypeOf(c)).suspend.call(c);
  });
  await p.waitForTimeout(300);
  ok(
    'sortie coupée par le téléphone : l’écran le dit',
    (await son(p)).marche === 'asleep' && /Son en pause/.test(await p.locator('.affiche').innerText()),
  );
  await p.evaluate(() => (window.__m.top = 0));
  await tap(keys, 0.6, 0.85);
  await p.waitForTimeout(900);
  ok('un toucher rend le son, et la note', (await son(p)).marche === 'on' && (await p.evaluate(() => window.__m.top)) > 0.05);
  await p.context().close();
}
{
  // téléphone très occupé à l'ouverture : le moteur ne répond pas au premier essai
  const muet = () => {
      const N = window.AudioWorkletNode;
      let n = 0;
      window.AudioWorkletNode = class extends N {
        constructor(...a) {
          super(...a);
          if (!n++) Object.defineProperty(this, 'port', { value: new MessageChannel().port1 });
        }
      };
    },
    p = await open(b, s.url, 'portrait', err, { content: `(${likeIOS})();(${muet})()` }),
    t = Date.now(),
    r = await p
      .waitForFunction(() => window.__orgue?.son().pret, null, { timeout: 30000 })
      .then(() => true)
      .catch(() => false);
  ok(
    'moteur sans réponse à l’ouverture : il est relancé avant tout toucher',
    r && (await son(p)).marche === 'off',
    `${Math.round((Date.now() - t) / 1000)} s`,
  );
  const k = await p.locator('canvas.keys').boundingBox();
  await p.touchscreen.tap(k.x + k.width * 0.6, k.y + k.height * 0.85);
  await p.waitForFunction(() => window.__orgue.raw[11] > 0.02, null, { timeout: 5000 }).catch(() => {});
  ok('et la première touche s’entend', (await raw(p, 11)) > 0.005);
  await p.context().close();
}
{
  // un appel en cours : iOS garde la sortie fermée, même pendant un toucher
  const { p, tap, keys } = await fresh();
  await p.evaluate(() => {
    for (const c of window.__ctx) c.resume = () => new Promise(() => {});
  });
  await tap(keys, 0.6, 0.85);
  await p.waitForTimeout(1700);
  ok(
    'son refusé par le téléphone : un message l’explique',
    /refuse le son/.test(
      await p
        .locator('.toast')
        .innerText()
        .catch(() => ''),
    ) && (await son(p)).marche === 'off',
  );
  await p.evaluate(() => {
    for (const c of window.__ctx) delete c.resume;
  });
  await tap(keys, 0.6, 0.85);
  await p.waitForTimeout(700);
  ok('l’appel fini, le toucher suivant joue et le message disparaît', (await son(p)).marche === 'on' && (await p.locator('.toast').count()) === 0);
  await p.context().close();
}
// iPhone : la page propose l'installation, puis le bouton Silence doit rester sans effet, que la sortie s'ouvre au toucher ou toute seule
for (const [how, init] of [
  ['au toucher', likeIOS],
  ['toute seule', null],
]) {
  const p = await open(b, s.url, 'portrait', err, init, IPHONE);
  await p.getByRole('heading', { name: 'Installez MyOrgue sur l’iPhone' }).waitFor();
  ok(`sortie ouverte ${how} : rien n'est chargé tant que l'installation est proposée`, (await son(p)).pret === false);
  await p.getByRole('button', { name: 'Jouer ici sans installer' }).tap();
  await p.waitForFunction(() => window.__orgue.son().pret, null, { timeout: 30000 });
  const k = await p.locator('canvas.keys').boundingBox();
  await p.touchscreen.tap(k.x + k.width * 0.6, k.y + k.height * 0.85);
  await p.waitForFunction(() => window.__orgue.raw[11] > 0.02, null, { timeout: 5000 }).catch(() => {});
  ok(
    `sortie ouverte ${how} : la touche s'entend et le bouton Silence est sans effet`,
    (await raw(p, 11)) > 0.005 && (await son(p)).silence === 'boucle',
    (await son(p)).silence,
  );
  await p.context().close();
}
ok('aucune erreur dans la page', err.length === 0, err.slice(0, 4));
await b.close();
s.close();
console.log(bad ? `${bad} essai(s) raté(s)` : 'premier toucher : tout est bon');
process.exit(bad ? 1 : 0);

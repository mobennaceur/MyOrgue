// Parcours complet dans un vrai navigateur : chaque bouton essayé doit agir sur le moteur, pas seulement sur l'écran.
import { readFileSync } from 'node:fs';
import { launch, open, power, serve } from './outils.mjs';
let bad = 0;
const ok = (n, c, i = '') => {
    console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
    bad += c ? 0 : 1;
  },
  s = await serve(),
  b = await launch(),
  err = [],
  p = await open(b, s.url, 'portrait', err),
  cdp = await p.context().newCDPSession(p);
const st = (i) => p.evaluate((k) => window.__orgue.raw[k], i),
  wait = (ms) => p.waitForTimeout(ms),
  go = (n) => p.getByRole('button', { name: n, exact: true }).first().click(),
  page = (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).click();
const ST = {
  PLAYING: 0,
  SECTION: 1,
  NEXT: 2,
  BPM: 6,
  ROOT: 7,
  VOICES: 9,
  SYNC: 10,
  PEAK: 11,
  SONG: 14,
  AUDIO: 16,
  KEYS: 28,
};
const touch = (type, points) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y, id]) => ({ x, y, id })),
    }),
  box = async (l) => {
    const r = await l.boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
await power(p);
const keys = p.locator('canvas.keys'),
  kb = await keys.boundingBox(),
  kx = (i) => kb.x + (kb.width / 14) * (i + 0.5),
  ky = kb.y + kb.height * 0.85;
// ----- jeu -----
await touch('touchStart', [[kx(8), ky, 1]]);
await wait(180);
ok('une touche donne du son', (await st(ST.PEAK)) > 0.02, (await st(ST.PEAK)).toFixed(3));
await touch('touchStart', [
  [kx(8), ky, 1],
  [kx(10), ky, 2],
  [kx(12), ky, 3],
]);
await wait(150);
ok('trois doigts, trois notes', (await st(ST.VOICES)) >= 3, `${await st(ST.VOICES)} voix`);
const [bx, by] = await box(p.getByRole('button', { name: 'Variation B' }));
await touch('touchStart', [
  [kx(8), ky, 1],
  [kx(10), ky, 2],
  [kx(12), ky, 3],
  [bx, by, 4],
]);
await wait(80);
await touch('touchEnd', [
  [kx(8), ky, 1],
  [kx(10), ky, 2],
  [kx(12), ky, 3],
]);
ok(
  'un bouton répond pendant que trois touches sont tenues',
  (await p.getByRole('button', { name: 'Variation B' }).getAttribute('aria-pressed')) === 'true',
);
await touch('touchEnd', []);
await wait(1500);
ok('relâchement : plus aucune touche tenue', (await st(ST.KEYS + 2)) === 0);
await touch('touchStart', [[kx(7), ky, 1]]);
await touch('touchMove', [[kx(9), ky, 1]]);
await wait(90);
const k1 = await p.evaluate(() => [0, 1, 2, 3, 4, 5].reduce((n, w) => n + window.__orgue.raw[28 + w].toString(2).replace(/0/g, '').length, 0));
ok('glisser change de note sans en laisser derrière', k1 === 1, `${k1} touche`);
await touch('touchEnd', []);
// ----- arrangeur -----
await go('Variation A');
await go('Départ');
await wait(400);
ok('Départ', (await st(ST.PLAYING)) === 1);
await go('Variation C');
await wait(100);
ok('variation C demandée sans couper', (await st(ST.PLAYING)) === 1 && (await st(ST.NEXT)) === 3);
await wait(2800);
ok('variation C en cours', (await st(ST.SECTION)) === 3);
await go('Break');
await wait(100);
ok('Break', (await st(ST.SECTION)) === 9);
await go('Tempo plus');
ok('Tempo plus', Math.round(await st(ST.BPM)) >= 96);
await go('Fill in, relance');
await wait(80);
ok('Fill In', [5, 6, 7, 8, 9].includes(await st(ST.SECTION)));
await wait(2600);
await go('Ending, fin du morceau');
await wait(9500);
ok('Fin arrête le rythme', (await st(ST.PLAYING)) === 0);
await go('Sync start, départ synchronisé');
await wait(120);
ok('Synchro attend', (await st(ST.SYNC)) === 1);
await touch('touchStart', [[kx(1), ky, 1]]);
await wait(200);
ok('Synchro part à la première touche', (await st(ST.PLAYING)) === 1);
ok('l’accord suit la main gauche', (await st(ST.ROOT)) === 2, 'fondamentale ' + (await st(ST.ROOT)));
await touch('touchEnd', []);
await go('Arrêt');
// ----- quarts de ton, transposition -----
const q = () => p.evaluate(() => window.__orgue.cents());
const [mx, my] = await box(p.getByRole('button', { name: /^Mi, / }));
await p.touchscreen.tap(mx, my);
await wait(60);
ok('bouton ¼ : le mi remonte', (await q())[4] === 0);
await p.touchscreen.tap(mx, my);
await wait(60);
ok('bouton ¼ : le mi redescend de 50 cents', (await q())[4] === -50);
await go('Transposition plus');
ok('Transposition', (await p.evaluate(() => window.__orgue.panel().trans)) === 1);
await go('Remettre la transposition à zéro');
// ----- mémoires -----
await p.getByRole('button', { name: /^Mémoires/ }).click();
await go('Enregistrer');
await p.getByRole('button', { name: /^Mémoire 1,/ }).click();
await go('Fermer');
await page('Rythmes');
await p.getByRole('button', { name: /^Khaliji/ }).click();
await p.getByRole('button', { name: /^Samri سامري/ }).click();
await wait(200);
ok('Samri choisi', (await p.evaluate(() => window.__orgue.panel().style)) === 'samri');
await page('Panneau principal');
await p.getByRole('button', { name: /^Mémoires/ }).click();
await p.getByRole('button', { name: /^Mémoire 1,/ }).click();
await wait(150);
ok('la mémoire rappelle le rythme', (await p.evaluate(() => window.__orgue.panel().style)) === 'maqsum');
await go('Fermer');
// ----- voix -----
await p.getByRole('button', { name: /^Voix/ }).click();
await p.getByRole('button', { name: /^Oud عود/ }).click();
await wait(900);
await go('Fermer');
await touch('touchStart', [[kx(8), ky, 1]]);
await wait(120);
ok('l’oud sonne', (await st(ST.PEAK)) > 0.02, (await st(ST.PEAK)).toFixed(3));
await touch('touchEnd', []);
await wait(300);
// ----- enregistrement -----
await go('Enregistrer la performance');
await go('Départ');
await wait(2600);
await go('Arrêt');
await wait(200);
await go('Arrêter l’enregistrement');
await wait(1200);
await page('Bibliothèque musicale');
await go('Prises');
await p
  .getByRole('button', { name: /^Prise 1/ })
  .first()
  .click();
const d1 = p.waitForEvent('download');
await p.evaluate(() => {
  navigator.canShare = undefined;
});
await go('WAV');
const w = readFileSync(await (await d1).path());
let pk = 0;
for (let i = 44; i + 1 < w.length; i += 2) pk = Math.max(pk, Math.abs(w.readInt16LE(i)));
const secs = (w.length - 44) / 4 / w.readUInt32LE(24);
ok('la prise WAV contient le son joué', pk > 1500 && secs > 2.4 && secs < 6, `${secs.toFixed(1)} s, crête ${pk}`);
const d2 = p.waitForEvent('download');
await go('MIDI');
const mid = readFileSync(await (await d2).path());
ok('la prise MIDI est un fichier MIDI', mid.toString('latin1', 0, 4) === 'MThd' && mid.length > 300, `${mid.length} octets`);
// ----- import -----
await go('Fichiers');
const imp = async (name, mimeType, buffer) => {
  const c = p.waitForEvent('filechooser');
  await p.getByRole('button', { name: 'Importer MIDI ou audio' }).click();
  await (await c).setFiles({ name, mimeType, buffer });
  await wait(1500);
};
await imp('Essai.mid', 'audio/midi', mid);
await go('Lire le fichier MIDI');
await wait(700);
ok('le fichier MIDI importé joue', (await st(ST.SONG)) === 1 && (await st(ST.PEAK)) > 0.01, (await st(ST.PEAK)).toFixed(3));
await p.getByRole('region', { name: 'Fichier MIDI' }).getByRole('button', { name: 'Arrêter' }).click();
await imp('Prise.wav', 'audio/wav', w);
await go('Lire le fichier audio');
await wait(500);
ok('le fichier audio importé joue', (await st(ST.AUDIO)) === 1);
await p.getByRole('region', { name: 'Fichier audio' }).getByRole('button', { name: 'Pause' }).click();
// ----- morceau et mode oud -----
await p.locator('.page').getByRole('button', { name: 'Morceaux', exact: true }).click();
await go('Jouer Fête au village');
await wait(900);
ok('un accompagnement de la bibliothèque joue', (await st(ST.PLAYING)) === 1 && /Introduction/.test(await p.locator('.screen').innerText()));
await go('Jouer Printemps revenu');
await wait(6200);
ok(
  'un morceau en remplace un autre sans perdre son plan',
  (await st(0)) === 1 && (await st(19)) >= 2 && /Printemps revenu/.test(await p.locator('.screen').innerText()),
  `mesure ${await st(19)}`,
);
await p.getByRole('button', { name: 'Arrêter Printemps revenu' }).click();
await wait(300);
await page('Accompagnement pour l’oud');
await go('Lancer l’accompagnement');
await wait(700);
ok('mode Oud', (await st(ST.PLAYING)) === 1);
await go('Sans');
await wait(100);
ok('sans percussion', (await p.evaluate(() => window.__orgue.panel().perc)) === 0);
await go('Arrêter l’accompagnement');
await wait(300);
await page('Panneau principal');
await wait(200);
ok(
  'en quittant le mode Oud, les percussions reviennent',
  (await p.evaluate(() => window.__orgue.panel())).perc === 2 && !(await p.evaluate(() => window.__orgue.panel().tracks.oud.mute)),
);

// ----- export hors ligne -----
await page('Rythmes');
await p.getByRole('button', { name: /^Oriental et Levant/ }).click();
await p.getByRole('button', { name: /^Malfouf/ }).click();
const d3 = p.waitForEvent('download', { timeout: 60000 });
await p.getByRole('button', { name: 'MIDI', exact: true }).click();
const sty = readFileSync(await (await d3).path());
ok(
  'export MIDI d’un rythme, sections repérées',
  sty.includes(Buffer.from('Variation A')) && sty.includes(Buffer.from('Ending')) && sty.length > 2000,
  `${sty.length} octets`,
);
// ----- rythme personnel -----
await p.getByRole('button', { name: 'Modifier une copie' }).click();
await wait(200);
const cell = p.getByRole('button', { name: /^Darbouka, pas 2,/ }).first(),
  was = await cell.innerText();
await cell.click();
await wait(150);
ok('éditeur : une case change la frappe', (await cell.innerText()) !== was);
await go('Écouter');
await wait(400);
ok('éditeur : le rythme joue', (await st(ST.PLAYING)) === 1);
await go('Fermer');
await go('Arrêt');
// ----- reprise et hors ligne -----
await wait(700);
await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => 1), new Promise((r) => setTimeout(r, 15000))]));
await wait(1500);
await p.context().setOffline(true);
await p.reload();
await power(p);
ok(
  'hors ligne : l’application démarre et retrouve les réglages',
  /copie/.test(await p.locator('.screen').innerText()),
  (await p.locator('.screen').innerText()).split('\n')[0],
);
const kb2 = await keys.boundingBox();
await touch('touchStart', [[kb2.x + kb2.width * 0.6, kb2.y + kb2.height * 0.85, 1]]);
await wait(150);
ok('hors ligne : du son', (await st(ST.PEAK)) > 0.01);
await touch('touchEnd', []);
ok('aucune erreur dans la page', err.filter((e) => !/ERR_INTERNET|Failed to load resource/.test(e)).length === 0, err.slice(0, 5));
await b.close();
s.close();
console.log(bad ? `${bad} essai(s) raté(s)` : 'interface : tout est bon');
process.exit(bad ? 1 : 0);

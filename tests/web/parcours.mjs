// Parcours complet dans un vrai navigateur : chaque commande essayée doit agir sur le moteur, pas seulement sur l'écran.
import { readFileSync } from 'node:fs';
import { ecoute, entend, launch, open, power, serve } from './outils.mjs';
let bad = 0;
const ok = (n, c, i = '') => {
    console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
    bad += c ? 0 : 1;
  },
  s = await serve(),
  b = await launch(),
  err = [],
  p = await open(b, s.url, 'max', err),
  cdp = await p.context().newCDPSession(p);
const st = (i) => p.evaluate((k) => window.__orgue.raw[k], i),
  wait = (ms) => p.waitForTimeout(ms),
  go = (n, exact = true) => p.getByRole('button', { name: n, exact }).first().click(),
  onglet = (n) => p.locator('.tabs').getByRole('button', { name: n, exact: true }).click(),
  plus = async (n) => {
    await onglet('Plus');
    await p.locator('.lien', { has: p.locator('b', { hasText: new RegExp('^' + n + '$') }) }).click();
  },
  fermer = () => p.locator('.sheet header').getByRole('button', { name: 'Fermer' }).click(),
  pan = () => p.evaluate(() => window.__orgue.panel()),
  presse = async (n) => (await p.getByRole('button', { name: n, exact: true }).first().getAttribute('aria-pressed')) === 'true',
  fichier = async (f, ms = 90000) => {
    const d = p.waitForEvent('download', { timeout: ms });
    await f();
    return readFileSync(await (await d).path());
  },
  crete = (w) => {
    let k = 0;
    for (let i = 44; i + 1 < w.length; i += 2) k = Math.max(k, Math.abs(w.readInt16LE(i)));
    return k;
  };
const ST = { PLAYING: 0, SECTION: 1, NEXT: 2, BAR: 3, BPM: 6, ROOT: 7, VOICES: 9, SYNC: 10, PEAK: 11, SONG: 14, AUDIO: 16, PAUSED: 26, KEYS: 28 };
const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) }),
  box = async (l) => {
    const r = await l.boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
await p.evaluate(() => {
  navigator.canShare = undefined;
});
await power(p);
await ecoute(p);
const keys = p.locator('canvas.keys'),
  kb = await keys.boundingBox(),
  kx = (i) => kb.x + (kb.width / 14) * (i + 0.5),
  ky = kb.y + kb.height * 0.85;
const son = async (x = 8, ms = 180) => {
  await p.evaluate(() => (window.__top = 0));
  await touch('touchStart', [[kx(x), ky, 1]]);
  await wait(ms);
  await touch('touchEnd', []);
  return p.evaluate(() => window.__top);
};
// ----- clavier -----
ok('une touche donne du son', (await son()) > 0.02);
await touch('touchStart', [[kx(8), ky, 1]]);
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
ok('un bouton répond pendant que trois touches sont tenues', await presse('Variation B'));
await touch('touchEnd', []);
await wait(1500);
ok('relâchement : plus aucune touche tenue', (await st(ST.KEYS + 2)) === 0);
await touch('touchStart', [[kx(7), ky, 1]]);
await touch('touchMove', [[kx(9), ky, 1]]);
await wait(90);
const k1 = await p.evaluate(() => [0, 1, 2, 3, 4, 5].reduce((n, w) => n + window.__orgue.raw[28 + w].toString(2).replace(/0/g, '').length, 0));
ok('glisser change de note sans en laisser derrière', k1 === 1, `${k1} touche`);
await touch('touchEnd', []);
// ----- lecture, pause, arrêt -----
await go('Variation A');
ok('Arrêt est inactif quand rien ne joue', await p.getByRole('button', { name: 'Arrêt', exact: true }).isDisabled());
await go('Lecture');
ok('Lecture', (await entend(p)) > 0.02);
await wait(1300);
await go('Pause');
await wait(150);
const m0 = [await st(ST.BAR), await st(4)];
await wait(1500);
ok('Pause : la mesure ne bouge plus', (await st(ST.PAUSED)) === 1 && (await st(ST.BAR)) === m0[0] && (await st(4)) === m0[1], `mesure ${m0[0] + 1}`);
await p.evaluate(() => (window.__top = 0));
await wait(400);
ok('Pause : l’orchestre se tait', (await p.evaluate(() => window.__top)) < 0.01);
ok('Pause : le clavier joue encore', (await son()) > 0.02);
await go('Reprendre');
await wait(300);
ok('Reprendre', (await st(ST.PAUSED)) === 0 && (await st(ST.PLAYING)) === 1 && (await st(ST.BAR)) >= m0[0] && (await entend(p)) > 0.02);
await go('Arrêt');
await wait(200);
ok('Arrêt', (await st(ST.PLAYING)) === 0);
// ----- variations -----
await go('Lecture');
await wait(400);
await go('Variation C');
await wait(100);
ok('variation C demandée sans couper', (await st(ST.PLAYING)) === 1 && (await st(ST.NEXT)) === 3);
await wait(2800);
ok('variation C en cours', (await st(ST.SECTION)) === 3);
await go('Relance');
await wait(120);
ok('Relance', [5, 6, 7, 8].includes(await st(ST.SECTION)) || [5, 6, 7, 8].includes(await st(ST.NEXT)));
await wait(2600);
// ----- accords à un doigt -----
for (const [n, r] of [
  ['Accord Fa', 5],
  ['Accord Sol', 7],
  ['Accord Do', 0],
]) {
  await go(n);
  await wait(120);
  ok(n, (await st(ST.ROOT)) === r, 'fondamentale ' + (await st(ST.ROOT)));
}
await go('Fin 1');
await p.waitForFunction(() => window.__orgue.raw[0] === 0, null, { timeout: 12000 }).catch(() => {});
ok('Fin conclut puis arrête', (await st(ST.PLAYING)) === 0);
// ----- trois intros, trois fins, break, volumes -----
for (const [k, intro, fin] of [
  [1, 0, 10],
  [2, 11, 13],
  [3, 12, 14],
]) {
  await go('Intro ' + k);
  await wait(80);
  ok(`Intro ${k} : armée à l’arrêt, bouton allumé`, (await st(27)) === intro && (await st(ST.PLAYING)) === 0 && (await presse('Intro ' + k)));
  await go('Lecture');
  await p.waitForFunction(() => window.__orgue.raw[0] === 1, null, { timeout: 9000 }).catch(() => {});
  await wait(200);
  ok(`Intro ${k} : elle joue`, (await st(ST.SECTION)) === intro && (await entend(p)) > 0.02);
  await p.waitForFunction(() => window.__orgue.raw[1] >= 1 && window.__orgue.raw[1] <= 4, null, { timeout: 30000 }).catch(() => {});
  ok(`Intro ${k} : puis la variation`, [1, 2, 3, 4].includes(await st(ST.SECTION)));
  if (k === 2) {
    await go('Break');
    await wait(120);
    ok('Break', (await st(ST.SECTION)) === 9);
    await wait(2700);
  }
  await go('Fin ' + k);
  await p.waitForFunction((n) => window.__orgue.raw[1] === n, fin, { timeout: 12000 }).catch(() => {});
  ok(`Fin ${k} : elle joue`, (await st(ST.SECTION)) === fin && (await st(ST.PLAYING)) === 1);
  await p.waitForFunction(() => window.__orgue.raw[0] === 0, null, { timeout: 30000 }).catch(() => {});
  ok(`Fin ${k} : elle arrête le rythme`, (await st(ST.PLAYING)) === 0);
}
{
  const vu = (i) => p.evaluate((k) => window.__orgue.raw[34 + k], i),
    regle = (n, v) =>
      p.getByRole('slider', { name: 'Volume ' + n, exact: true }).evaluate((e, x) => {
        e.value = String(x);
        e.dispatchEvent(new Event('input', { bubbles: true }));
      }, v);
  await go('Lecture');
  await entend(p);
  await wait(600);
  let a = 0;
  for (let i = 0; i < 20; i++) (a = Math.max(a, await vu(1))), await wait(40);
  await regle('Percussions', 0);
  await wait(1500);
  let z = 0;
  for (let i = 0; i < 20; i++) (z = Math.max(z, await vu(1))), await wait(40);
  ok('volume des percussions à zéro : elles se taisent, la basse reste', a > 0.05 && z < 0.002 && (await vu(2)) >= 0 && (await entend(p)) > 0.01, `${a.toFixed(2)} puis ${z.toFixed(3)}`);
  await regle('Percussions', 1);
  await go('Volumes de l’orchestre');
  ok('volumes : un curseur par section', (await p.locator('.sheet .volumes .slider').count()) === 7);
  await fermer();
  await go('Arrêt');
}
// ----- rythme, son, maqâm -----
const avant = (await pan()).style;
await go('Rythme suivant');
const apres = (await pan()).style;
await go('Rythme précédent');
ok('flèches du rythme', apres !== avant && (await pan()).style === avant, `${avant}, ${apres}`);
await p.locator('.choix-c').nth(0).click();
await p.locator('.sheet .colle').getByRole('button', { name: 'Khaliji', exact: true }).click();
await p
  .locator('.sheet .cases')
  .getByRole('button', { name: /^Samri\s+\d/ })
  .first()
  .click();
ok('choix rapide d’un rythme', (await pan()).style === 'samri', (await pan()).style);
await p.locator('.sheet .colle').getByRole('button', { name: 'Tunisien', exact: true }).click();
await p
  .locator('.sheet')
  .getByRole('button', { name: /^Fazzani/ })
  .first()
  .click();
const V = p.locator('.sheet .chips').last().getByRole('button');
await V.nth(1).click();
ok('variante choisie depuis l’écran Jouer', /^tn_fazzani~/.test((await pan()).style), (await pan()).style);
await fermer();
await go('Lecture');
ok('la variante joue', (await entend(p)) > 0.02);
await go('Arrêt');
await p.locator('.choix-c').nth(1).click();
await p
  .locator('.sheet')
  .getByRole('button', { name: /^Oud عود/ })
  .click();
await wait(900);
await fermer();
ok('l’oud choisi sonne', (await pan()).parts.main.v === 'oud' && (await son()) > 0.02);
await p.locator('.choix-c').nth(2).click();
await p
  .locator('.sheet')
  .getByRole('button', { name: /^Bayati بياتي$/ })
  .click();
await p.locator('.sheet .tonics').getByRole('button', { name: 'Ré', exact: true }).click();
await fermer();
const c0 = await p.evaluate(() => window.__orgue.cents());
ok(
  'bayati sur ré : le mi baisse d’un quart de ton',
  (await pan()).maqam === 'bayati' && (await pan()).tonic === 2 && Math.abs(c0[4] + 50) < 12,
  `mi à ${Math.round(c0[4])} cents`,
);
// ----- tempo -----
const t0 = (await pan()).bpm;
await go('Tempo plus');
ok('Tempo plus', (await pan()).bpm === t0 + 1);
await p.locator('.tempo input').evaluate((e) => {
  e.value = '150';
  e.dispatchEvent(new Event('input', { bubbles: true }));
});
ok('curseur du tempo', (await pan()).bpm === 150);
for (let i = 0; i < 5; i++) {
  await go('Tap Tempo : touchez en rythme pour donner le tempo');
  await wait(430);
}
ok('tempo touché en rythme', (await pan()).bpm > 95 && (await pan()).bpm < 145, String((await pan()).bpm));
// ----- arrangeur -----
await go('Lecture');
await wait(400);
await go('Autres réglages de l’arrangeur');
await p.locator('.sheet').getByRole('button', { name: 'Sans', exact: true }).click();
ok('percussions coupées', (await pan()).perc === 0);
await p.locator('.sheet').getByRole('button', { name: 'Percussions', exact: true }).click();
const conseil = p.locator('.sheet h3', { hasText: 'Sons conseillés' }).locator('+ .chips').getByRole('button').nth(1);
await conseil.click();
ok('son conseillé', (await conseil.getAttribute('aria-pressed')) === 'true' && (await pan()).parts.main.v !== 'oud', (await pan()).parts.main.v);
await go('Transposition plus');
await go('Octave plus');
ok('transposition et octave', (await pan()).trans === 1 && (await pan()).oct === 1);
await go('Remettre la transposition à zéro');
await go('Remettre l’octave à zéro');
await fermer();
await go('Arrêt');
await go('Accords joués à la main gauche, sur le clavier');
await go('Sync Start : le rythme part avec l’accord ou la première touche');
await wait(150);
ok('Sync Start : prêt', (await st(ST.SYNC)) === 1 && (await pan()).chord === 1);
await touch('touchStart', [[kx(1), ky, 1]]);
await wait(200);
ok(
  'Sync Start : la main gauche lance le rythme et choisit l’accord',
  (await st(ST.PLAYING)) === 1 && (await st(ST.ROOT)) === 2,
  'fondamentale ' + (await st(ST.ROOT)),
);
await touch('touchEnd', []);
await go('Arrêt');
await go('Accords joués à la main gauche, sur le clavier');
ok('accords au clavier : le bouton rend le clavier à la mélodie', (await pan()).chord === 0);
await go('Autres réglages de l’arrangeur');
await p
  .locator('.sheet')
  .getByRole('switch', { name: /^Décompte/ })
  .click();
await fermer();
await go('Lecture');
await wait(250);
ok('décompte d’une mesure', /Décompte/.test(await p.locator('.affiche').innerText()) && (await st(ST.PLAYING)) === 0);
ok('puis le rythme part', (await entend(p, 5000)) > 0.02);
await go('Arrêt');
await go('Autres réglages de l’arrangeur');
await p
  .locator('.sheet')
  .getByRole('switch', { name: /^Décompte/ })
  .click();
await fermer();
// ----- rythme occidental : accords nommés, gamme tempérée, enchaînement avec d'autres instruments -----
{
  const maq = (await pan()).maqam;
  await p.locator('.choix-c').nth(0).click();
  await p.locator('.sheet .colle').getByRole('button', { name: 'Occidental', exact: true }).click();
  await p.locator('.sheet .cases').getByRole('button', { name: /^Pop guitare étouffée/ }).first().click();
  await fermer();
  await wait(100);
  ok('rythme pop : la gamme passe en majeur, sans quart de ton', maq === 'bayati' && (await pan()).maqam === 'ajam' && (await p.evaluate(() => window.__orgue.cents())).every((c) => Math.abs(c) < 25));
  ok('les touches d’accord portent leur nom', /Do.*Rém.*Mim.*Fa.*Sol.*Lam/s.test(await p.locator('.accords').innerText()));
  await go('Lecture');
  ok('le rythme pop joue', (await entend(p, 9000)) > 0.02);
  await go('Accord Lam');
  await wait(150);
  ok('accord de la mineur', (await st(ST.ROOT)) === 9 && (await st(8)) === 4 && /Accord Lam/.test(await p.locator('.affiche').innerText()));
  await p.evaluate(() => (window.__trou = 0, window.__t0 = performance.now(), window.__dernier = performance.now(), window.__s = setInterval(() => { const n = performance.now(); if (window.__orgue.raw[11] > 0.02) window.__dernier = n; else window.__trou = Math.max(window.__trou, n - window.__dernier); }, 8)));
  await go('Rythme suivant');
  await p.waitForFunction(() => window.__orgue.raw[21] !== undefined && !window.__orgue.son().attente, null, { timeout: 9000 }).catch(() => {});
  await wait(3500);
  const trou = await p.evaluate(() => (clearInterval(window.__s), Math.round(window.__trou)));
  ok('changer de rythme en jouant : la musique ne s’arrête pas', (await pan()).style === 'pop_8' && (await st(ST.PLAYING)) === 1 && trou < 900, `plus long creux ${trou} ms`);
  await go('Arrêt');
  await p.locator('.choix-c').nth(0).click();
  await p.locator('.sheet .colle').getByRole('button', { name: 'Khaliji', exact: true }).click();
  await p.locator('.sheet .cases').getByRole('button', { name: /^Samri\s+\d/ }).first().click();
  await fermer();
  ok('retour à un rythme oriental : le maqâm revient', (await pan()).maqam === 'bayati' && (await pan()).tonic === 2);
}
// ----- quarts de ton, sustain -----
await go('Quarts de ton et molette');
const q = () => p.evaluate(() => window.__orgue.cents()),
  la = p.locator('.dock').getByRole('button', { name: /^La, / }),
  l0 = (await q())[9];
await la.tap();
await wait(60);
ok('bouton de quart de ton : le la baisse de 50 cents', l0 === 0 && (await q())[9] === -50);
await la.tap();
await wait(60);
ok('puis revient', (await q())[9] === 0);
await go('Sustain');
await son();
await wait(300);
ok('sustain : la note reste', (await st(ST.VOICES)) > 0);
await go('Sustain');
await go('Moins');
// ----- mémoires -----
await plus('Mémoires');
await go('Enregistrer');
await p.getByRole('button', { name: /^Mémoire 1,/ }).click();
await fermer();
const garde = (await pan()).style;
await onglet('Jouer');
await go('Rythme suivant');
await p.locator('.choix-c').nth(2).click();
await p
  .locator('.sheet')
  .getByRole('button', { name: /^Hijaz حجاز/ })
  .click();
await fermer();
await plus('Mémoires');
await p.getByRole('button', { name: /^Mémoire 1,/ }).click();
await wait(150);
ok('une mémoire rappelle rythme et maqâm', (await pan()).style === garde && (await pan()).maqam === 'bayati');
await fermer();
// ----- bibliothèque de rythmes -----
await onglet('Rythmes');
const R = p.locator('.biblio');
await R.getByRole('searchbox').fill('dabké');
ok('recherche d’un rythme', (await p.locator('.rythme').count()) > 2, `${await p.locator('.rythme').count()} dabkés`);
await R.getByRole('searchbox').fill('');
await p.getByRole('tab', { name: /Égyptien$/ }).click();
await p.locator('.rythme .ecoute').first().click();
ok('écoute avec l’orchestre', (await entend(p, 9000)) > 0.02 && (await pan()).acmp === true);
await go('Percussions');
ok('écoute d’un rythme : percussions seules', (await entend(p)) > 0.02 && (await pan()).acmp === false);
await p.locator('.rythme .fav').first().click();
await p.getByRole('tab', { name: /Favoris$/ }).click();
ok('favori', (await p.locator('.rythme').count()) === 1);
await p.locator('.rythme .rythme-nom').first().click();
await go('Jouer avec ce rythme');
await wait(150);
ok(
  '« Jouer avec ce rythme » ramène à l’orgue, orchestre compris',
  (await p.evaluate(() => window.__orgue.page())) === 'main' && (await pan()).acmp === true,
);
await go('Arrêt');
await onglet('Rythmes');
await p.getByRole('tab', { name: /Oriental$/ }).click();
await p
  .locator('.rythme-nom', { hasText: /^Malfouf/ })
  .first()
  .click();
const mid1 = await fichier(() => p.locator('.detail').getByRole('button', { name: 'MIDI', exact: true }).click());
ok(
  'export MIDI d’un rythme, sections repérées',
  mid1.includes(Buffer.from('Variation A')) && mid1.includes(Buffer.from('Fin')) && mid1.length > 2000,
  `${mid1.length} octets`,
);
const wav1 = await fichier(() => p.locator('.detail').getByRole('button', { name: 'WAV', exact: true }).click());
ok('export audio d’un rythme', crete(wav1) > 3000 && wav1.length > 1e6, `${((wav1.length - 44) / 4 / wav1.readUInt32LE(24)).toFixed(1)} s`);
await go('Modifier une copie');
await wait(200);
const cell = p.getByRole('button', { name: /^Darbouka, pas 2,/ }).first(),
  was = await cell.innerText();
await cell.click();
await wait(150);
ok('éditeur : une case change la frappe', (await cell.innerText()) !== was);
await p.locator('.sheet').getByRole('button', { name: 'Écouter', exact: true }).first().click();
ok('éditeur : le rythme joue', (await entend(p)) > 0.02);
await fermer();
await p.locator('.barre').getByRole('button', { name: 'Arrêt' }).click();
await p.getByRole('tab', { name: /Mes rythmes$/ }).click();
ok('le rythme créé est rangé dans Mes rythmes', (await p.locator('.rythme').count()) === 1);
// ----- répertoire -----
// l'extrait officiel vient d'Internet : ici, un son d'essai le remplace
const essai = Buffer.alloc(44 + 8000 * 2 * 6);
essai.write('RIFF', 0);
essai.writeUInt32LE(essai.length - 8, 4);
essai.write('WAVEfmt ', 8);
essai.writeUInt32LE(16, 16);
essai.writeUInt16LE(1, 20);
essai.writeUInt16LE(1, 22);
essai.writeUInt32LE(8000, 24);
essai.writeUInt32LE(16000, 28);
essai.writeUInt16LE(2, 32);
essai.writeUInt16LE(16, 34);
essai.write('data', 36);
essai.writeUInt32LE(essai.length - 44, 40);
for (let i = 0; i < 48000; i++) essai.writeInt16LE(Math.sin(i / 6) * 9000, 44 + i * 2);
await p.context().route(/audio-ssl\.itunes\.apple\.com/, (r) => r.fulfill({ status: 200, contentType: 'audio/wav', body: essai }));
await p
  .context()
  .route(/toolbox\.marketingtools\.apple\.com/, (r) =>
    r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="40"/>' }),
  );
await onglet('Répertoire');
for (const v of ['Styles', 'Rythmes', 'Maqâms']) {
  await p.locator('.biblio .seg').getByRole('button', { name: v, exact: true }).click();
  ok(
    'répertoire classé par ' + v.toLowerCase(),
    (await p.locator('.biblio h2.groupe').count()) > 3 && (await p.locator('.chanson').count()) >= 70,
    `${await p.locator('.biblio h2.groupe').count()} groupes`,
  );
}
await p.locator('.biblio .seg').getByRole('button', { name: 'Artistes', exact: true }).click();
await R.getByRole('searchbox').fill('عمري');
ok('recherche en arabe', (await p.locator('.chanson').count()) >= 1);
await p.locator('.chanson-nom').first().click();
await p.locator('.fiche').getByRole('button', { name: 'Jouer l’accompagnement original' }).click();
ok('fiche : l’accompagnement joue', (await entend(p, 9000)) > 0.02 && (await st(19)) >= 0);
await p.locator('.fiche').getByRole('button', { name: 'Écouter l’extrait officiel de l’original' }).click();
await p.waitForFunction(() => window.__orgue.extrait()?.t > 0.5, null, { timeout: 8000 }).catch(() => {});
ok('l’extrait officiel joue et l’orgue se tait', (await p.evaluate(() => window.__orgue.extrait()?.etat)) === 'joue' && (await st(ST.PLAYING)) === 0);
await p.locator('.barre').getByRole('button', { name: 'Lecture' }).click();
await wait(400);
ok('relancer l’orgue arrête l’extrait', (await p.evaluate(() => window.__orgue.extrait())) === null && (await entend(p, 6000)) > 0.02);
ok('lien vers la chanson entière', /^https:\/\/music\.apple\.com\//.test(await p.locator('.fiche .badge').getAttribute('href')));
await p.locator('.fiche .rythme .ecoute').first().click();
ok('fiche : le rythme seul s’écoute', (await entend(p)) > 0.02 && (await pan()).acmp === false);
await p.locator('.fiche select').first().selectOption('saidi');
await wait(200);
ok('un rythme corrigé change la fiche', /Saidi/.test(await p.locator('.fiche .rythmes').innerText()));
await go('Revenir à la fiche d’origine');
await wait(150);
ok('retour à la fiche d’origine', !/Saidi/.test(await p.locator('.fiche .rythmes').innerText()));
await go('L’ouvrir sur l’orgue');
await wait(200);
ok('la chanson s’ouvre sur l’orgue, à l’arrêt', (await p.locator('.affiche-morceau').count()) === 1 && (await st(ST.PLAYING)) === 0);
await go('Lecture');
ok(
  'Lecture joue la chanson ouverte',
  (await entend(p, 9000)) > 0.02 && /mesure \d+ sur \d+/.test(await p.locator('.affiche').innerText()),
  (await p.locator('.affiche-ligne').innerText()).split('\n')[0],
);
await p.locator('.affiche .timeline button').nth(3).click();
await wait(500);
ok('la frise lance une partie', (await entend(p, 6000)) > 0.02);
await go('Fermer le morceau');
await wait(200);
ok('fermer la chanson rend le rythme et l’orgue', (await p.locator('.affiche-morceau').count()) === 0 && (await st(ST.PLAYING)) === 0);
// composer
await onglet('Répertoire');
await R.getByRole('searchbox').fill('baïd annak');
await p.locator('.chanson-nom').first().click();
await go('Composer à partir de ce plan');
await wait(200);
const parties = await p.locator('.sheet .plan').count();
ok(
  'composer : le plan de la chanson s’ouvre dans l’éditeur',
  parties > 6,
  `${parties} parties, ${await p.locator('.sheet .editor > .tools').count()} lignes de réglage`,
);
await p.locator('.sheet input').first().fill('Mon essai');
await p.locator('.sheet input').first().blur();
await p.locator('.sheet').getByRole('button', { name: 'Descendre' }).first().click();
await p.locator('.sheet .timeline button').first().click();
ok('composer : le morceau modifié joue', (await entend(p, 9000)) > 0.02 && /Mon essai/.test(await p.locator('.barre-nom').innerText()));
await fermer();
await p.locator('.barre').getByRole('button', { name: 'Arrêt' }).click();
await R.getByRole('searchbox').fill('');
await p.locator('.biblio .seg').getByRole('button', { name: 'Mes morceaux', exact: true }).click();
ok('le morceau est gardé', /Mon essai/.test(await p.locator('.biblio').innerText()));
await p
  .locator('.biblio .list')
  .getByRole('button', { name: /^Mon essai/ })
  .first()
  .click();
const mid2 = await fichier(() => p.locator('.biblio').getByRole('button', { name: 'MIDI', exact: true }).first().click());
ok('export MIDI du morceau', mid2.toString('latin1', 0, 4) === 'MThd' && mid2.length > 3000, `${mid2.length} octets`);
// ----- enregistrement -----
await onglet('Jouer');
await go('Enregistrer');
await go('Lecture');
await wait(1500);
await son(9, 300);
await wait(900);
await go('Arrêt');
await wait(200);
await go('Arrêter l’enregistrement');
await wait(1200);
await plus('Enregistrements, fichiers et projets');
await go('Prises');
await p
  .getByRole('button', { name: /^Prise 1/ })
  .first()
  .click();
const w = await fichier(() => go('WAV')),
  secs = (w.length - 44) / 4 / w.readUInt32LE(24);
ok('la prise WAV contient le son joué', crete(w) > 1500 && secs > 2.4 && secs < 7, `${secs.toFixed(1)} s, crête ${crete(w)}`);
const mid = await fichier(() => go('MIDI'));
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
ok('le fichier MIDI importé joue', (await st(ST.SONG)) === 1 && (await st(ST.PEAK)) > 0.005, (await st(ST.PEAK)).toFixed(3));
await p.getByRole('region', { name: 'Fichier MIDI' }).getByRole('button', { name: 'Arrêter' }).click();
await imp('Prise.wav', 'audio/wav', w);
await go('Lire le fichier audio');
await wait(500);
ok('le fichier audio importé joue', (await st(ST.AUDIO)) === 1);
await p.getByRole('region', { name: 'Fichier audio' }).getByRole('button', { name: 'Pause' }).click();
// ----- projets -----
await go('Projets');
await p.locator('.under input[name=n]').fill('Projet essai');
await p.locator('.under form').getByRole('button').click();
await wait(500);
ok('projet gardé', /Projet essai/.test(await p.locator('.under').innerText()));
// ----- mode oud -----
await plus('Accompagner mon oud');
await go('Lancer l’accompagnement');
ok('mode Oud', (await entend(p, 6000)) > 0.02);
await p.locator('.under').getByRole('button', { name: 'Sans', exact: true }).first().click();
await wait(100);
ok('sans percussion', (await pan()).perc === 0);
await go('Bourdon');
await wait(200);
ok('bourdon', (await pan()).drone === true);
await go('Arrêter l’accompagnement');
await wait(300);
await onglet('Jouer');
await wait(200);
ok('en quittant le mode Oud, les percussions reviennent', (await pan()).perc === 2 && !(await pan()).tracks.oud.mute);
// ----- maqâms, sons superposés, mixage, effets -----
await plus('Maqâms et quarts de ton');
await p.evaluate(() => (window.__top = 0));
await p.locator('.under').getByRole('button', { name: 'Écouter', exact: true }).first().click();
await wait(900);
ok('la gamme s’écoute', (await p.evaluate(() => window.__top)) > 0.02);
await p
  .locator('.under')
  .getByRole('button', { name: /^Hijaz حجاز/ })
  .click();
ok('maqâm choisi', (await pan()).maqam === 'hijaz');
await plus('Sons superposés et toucher');
await p.locator('.under').getByRole('switch', { name: 'Deuxième son' }).click();
ok('deuxième son superposé', (await pan()).parts.dual.on === true);
await p.locator('.under').getByRole('switch', { name: 'Deuxième son' }).click();
await plus('Mixage');
await go('Couper Basse');
ok('mixage : basse coupée', (await pan()).tracks.bass.mute === true);
await go('Couper Basse');
const tirettes = await p.locator('.mixer-page .strip:not(.mine):not(.out) .strip-name b').allInnerTexts();
ok('mixage : seulement les pistes du rythme', tirettes.length > 2 && !tirettes.some((x) => /Nappes|Bourdon/.test(x)), tirettes.join(', '));
await go('Petit ensemble', false);
await wait(100);
const type = (await pan()).tracks;
ok('mixage type : batterie coupée, phrases déplacées', type.drums.mute === true && type.oud.vol > 0 && type.strings.vol > 0 && type.oud.vol !== type.strings.vol);
await go('Revenir au mixage du rythme');
await wait(100);
const retour = (await pan()).tracks;
ok('mixage du rythme rétabli', !retour.drums.mute && retour.oud.vol === null && retour.strings.vol === null);
await plus('Effets');
await go('Mosquée');
await wait(100);
ok('réverbération', JSON.stringify(await pan()).length > 0 && (await presse('Mosquée')));
await go('Salle');
await fermer();
await plus('Réglages');
ok('réglages', /MyOrgue 3\.1\.0/.test(await p.locator('.under').innerText()));
// ----- reprise et hors ligne -----
await onglet('Jouer');
await p.locator('.choix-c').nth(0).click();
await p.locator('.sheet .colle').getByRole('button', { name: 'Libanais', exact: true }).click();
await p.locator('.sheet .cases').getByRole('button').first().click();
const dernier = (await pan()).style;
await fermer();
await wait(900);
await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => 1), new Promise((r) => setTimeout(r, 15000))]));
await wait(1500);
await p.context().setOffline(true);
await p.reload();
await power(p);
ok('hors ligne : l’application démarre et retrouve les réglages', (await pan()).style === dernier, (await pan()).style);
await ecoute(p);
await go('Lecture');
ok('hors ligne : le rythme joue', (await entend(p)) > 0.02);
ok('hors ligne : le clavier joue', (await son()) > 0.01);
await go('Arrêt');
ok('aucune erreur dans la page', err.filter((e) => !/ERR_INTERNET|Failed to load resource/.test(e)).length === 0, err.slice(0, 5));
await p.context().close();
// ----- ordinateur : clavier et raccourcis -----
{
  const e2 = [],
    o = await (await b.newContext({ viewport: { width: 1440, height: 860 }, locale: 'fr-FR' })).newPage();
  o.on('pageerror', (e) => e2.push(e.message));
  await o.goto(s.url);
  await power(o);
  await ecoute(o);
  const r = (i) => o.evaluate((k) => window.__orgue.raw[k], i);
  await o.keyboard.down('KeyD');
  await o.waitForTimeout(200);
  ok('ordinateur : une touche du clavier joue une note', (await o.evaluate(() => window.__top)) > 0.02);
  await o.keyboard.up('KeyD');
  await o.keyboard.press('Space');
  ok('Espace lance', (await entend(o)) > 0.02);
  await o.keyboard.press('Digit2');
  ok('2 : variation B', (await o.evaluate(() => window.__orgue.panel().variation)) === 2);
  await o.keyboard.press('Space');
  await o.waitForTimeout(150);
  ok('Espace met en pause', (await r(ST.PAUSED)) === 1);
  const b0 = await o.evaluate(() => window.__orgue.panel().bpm);
  await o.keyboard.press('ArrowUp');
  ok('flèche haut : tempo', (await o.evaluate(() => window.__orgue.panel().bpm)) === b0 + 1);
  await o.keyboard.press('Escape');
  await o.waitForTimeout(150);
  ok('Échap arrête', (await r(ST.PLAYING)) === 0);
  await o.locator('canvas.keys').click({ position: { x: 700, y: 180 } });
  ok('la souris joue le clavier', (await o.evaluate(() => window.__top)) > 0.02);
  ok('ordinateur : aucune erreur', e2.length === 0, e2.slice(0, 3));
}
await b.close();
s.close();
console.log(bad ? `${bad} essai(s) raté(s)` : 'interface : tout est bon');
process.exit(bad ? 1 : 0);

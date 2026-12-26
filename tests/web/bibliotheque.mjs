// Bibliothèques, une ligne après l'autre : chaque rythme, chaque variante et chaque chanson est touché, et doit s'entendre.
import { ecoute, entend, launch, open, power, serve } from './outils.mjs';
let bad = 0;
const ok = (n, c, i = '') => {
    console.log((c ? 'ok   ' : 'RATÉ ') + n, i);
    bad += c ? 0 : 1;
  },
  court = !!process.env.COURT,
  s = await serve(),
  b = await launch(),
  err = [],
  p = await open(b, s.url, 'max', err),
  onglet = (n) => p.locator('.tabs').getByRole('button', { name: n, exact: true }).click(),
  panneau = () => p.evaluate(() => window.__orgue.panel());
// le bouton officiel d'Apple vient d'Internet : une image vide le remplace ici
await p
  .context()
  .route(/toolbox\.marketingtools\.apple\.com/, (r) =>
    r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="40"/>' }),
  );
await power(p);
await ecoute(p);
// ----- rythmes -----
await onglet('Rythmes');
const familles = ['Tunisien', 'Oriental', 'Libanais', 'Syrien', 'Égyptien', 'Khaliji', 'Libyen'];
ok(
  'familles dans l’ordre demandé',
  JSON.stringify((await p.locator('.familles b').allInnerTexts()).slice(0, 7)) === JSON.stringify(familles),
  (await p.locator('.familles b').allInnerTexts()).join(', '),
);
const page = await p.locator('body').innerText();
ok('aucune famille algérienne ou marocaine', !/alg[ée]ri|maroc/i.test(page));
let total = 0,
  nv = 0;
for (const f of familles) {
  await p.getByRole('tab', { name: new RegExp(f + '$') }).click();
  const L = p.locator('.rythme'),
    n = await L.count(),
    dit = +(await p.locator('.biblio > .note').innerText()).match(/(\d+) rythmes/)[1],
    muets = [],
    sans = [];
  for (let i = 0; i < n; i += court ? 5 : 1) {
    const l = L.nth(i),
      nom = await l.locator('.rythme-nom b').innerText();
    if ((await l.locator('.frappes .d, .frappes .k').count()) < 2) sans.push(nom);
    await l.locator('.ecoute').click();
    if (!(await entend(p))) muets.push(nom);
    total++;
    // variantes
    await l.locator('.rythme-nom').click();
    const V = l.locator('.detail .chips').first().getByRole('button'),
      titre = await l.locator('.detail h3').allInnerTexts();
    if (titre.includes('Variantes'))
      for (let k = 1; k < (await V.count()); k++) {
        await V.nth(k).click();
        const son = await entend(p),
          st = (await panneau()).style;
        if (!son || !st.includes('~')) muets.push(nom + ' ' + st);
        nv++;
      }
    await l.locator('.rythme-nom').click();
  }
  ok(`${f} : ${n} rythmes s’entendent`, n === dit && !muets.length && !sans.length, [...muets, ...sans.map((x) => x + ' sans frappes')].join(', '));
}
await p.locator('.barre').getByRole('button', { name: 'Arrêt' }).click();
console.log(`     ${total} rythmes et ${nv} variantes écoutés`);
// ----- répertoire -----
await onglet('Répertoire');
const A = p.locator('.artiste'),
  na = await A.count();
ok('six artistes', na === 6, (await p.locator('.artiste b').allInnerTexts()).join(', '));
let ch = 0;
for (let a = 0; a < na; a++) {
  await A.nth(a).click();
  const nom = await p.locator('.artiste-tete h2').innerText(),
    C = p.locator('.chansons .chanson'),
    n = await C.count(),
    pb = [];
  for (let i = 0; i < n; i += court ? 4 : 1) {
    const c = C.nth(i),
      t = await c.locator('b').innerText();
    await c.locator('.ecoute').click();
    const son = await entend(p, 9000),
      barre = await p.locator('.barre-nom b').innerText();
    if (!son || barre !== t) pb.push(`${t} : ${son ? 'titre ' + barre : 'muet'}`);
    await c.locator('.chanson-nom').click();
    const P = p.locator('.structure li'),
      np = await P.count();
    if (np < 4) pb.push(`${t} : ${np} parties`);
    if (!(await p.locator('.fiche .rythme').count())) pb.push(t + ' : aucun rythme');
    // une partie au milieu : le plan reprend là
    const k = Math.floor(np / 2);
    await P.nth(k).getByRole('button').click();
    const joue = await entend(p, 9000);
    await p.waitForTimeout(120);
    if (!joue || !(await P.nth(k).evaluate((e) => e.classList.contains('now')))) pb.push(`${t} : la partie ${k + 1} ne part pas`);
    await p.getByRole('button', { name: 'Fermer', exact: true }).click();
    ch++;
  }
  ok(`${nom} : ${n} chansons, accompagnement, rythmes et plan`, n > 5 && !pb.length, pb.join(' | '));
  await p.locator('.retour').getByRole('button').click();
}
console.log(`     ${ch} chansons jouées`);
ok('aucune erreur dans la page', err.length === 0, err.slice(0, 5));
await b.close();
s.close();
console.log(bad ? `${bad} essai(s) raté(s)` : 'bibliothèques : tout s’entend');
process.exit(bad ? 1 : 0);

// Écrit docs/rythmes.md et docs/repertoire.md à partir des bibliothèques : node --no-warnings tools/listes.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GENRES, refsDe, REFS, REGIONS, STYLES, styleById } from '../web/src/music/styles/index.ts';
import { ARTISTES, FICHES, FORMES, REFERENCES } from '../web/src/music/repertoire.ts';
import { maqamById } from '../web/src/music/maqam.ts';
const E = JSON.parse(readFileSync(new URL('../web/src/music/extraits.json', import.meta.url), 'utf8')),
  R = REGIONS.filter((r) => r.id !== 'perso'),
  nv = STYLES.reduce((n, s) => n + (s.vars?.length ?? 0), 0);
const ARABES = ['tunisie', 'charki', 'liban', 'cham', 'egypte', 'khaliji', 'libye'],
  arabes = STYLES.filter((s) => ARABES.includes(s.region) || s.id.startsWith('mariage')),
  deux = arabes.filter((s) => refsDe(s.id).length > 1).length;
let t = `# Les rythmes

${STYLES.length} rythmes et ${nv} variantes, rangés dans l'ordre demandé.

Les ${arabes.length} rythmes arabes ont chacun une source : une notation publiée, ou une mesure faite sur un enregistrement. ${deux} en ont au moins deux qui concordent. Un rythme dont les frappes n'étaient confirmées nulle part a été retiré.

L'orchestration, les ornements, les relances et les variations A à D sont de MyOrgue. Les rythmes occidentaux, latins et les danses suivent les modèles courants de leur genre.

Dans les frappes : D doum, T tak, S طقّ (frappe claquée), K ka, point silence, minuscule frappe légère.
`;
for (const r of R) {
  t += `\n## ${r.fr} (${r.ar})\n`;
  for (const g of GENRES.filter((x) => x.region === r.id)) {
    t += `\n**${g.fr}**\n\n`;
    for (const s of STYLES.filter((x) => x.region === r.id && x.genre === g.fr)) {
      const L = refsDe(s.id);
      t += `- ${s.fr} (${s.ar}), ${s.meter}${L.length ? `, \`${s.base}\`` : ''}, ${s.bpm[0]} à ${s.bpm[1]}${L.length ? ` ; d'après ${L.map((x) => x.court).join(', ')}` : ''}${s.vars?.length ? ` ; variantes : ${s.vars.map((v) => v.fr).join(', ')}` : ''}\n`;
    }
  }
}
t += `
## Comment les rythmes tunisiens ont été vérifiés

Les dix rythmes notés par Nasreddine Chebli sont aussi joués par lui : chaque démonstration a été repliée sur sa mesure pour relever la place, la force et le timbre de chaque frappe, puis comparée à MyOrgue. Le fazzani a été vérifié de la même façon sur un enregistrement de fête, « Lelliri yamma ». La darbouka tunisienne de MyOrgue a été réaccordée sur ces mesures : doum à 116 Hz, tak sans grave, frappes légères onze décibels sous les fortes. Aucun de ces enregistrements n'est dans l'application ni dans le dépôt.

Le stambeli suit les durées mesurées par Richard Jankowsky : ses coups ne tombent ni en trois ni en quatre parts égales.

## Rythmes retirés faute de notation vérifiable

- **Tunisie** : khafif, souga, harbi, abyat, manoubia, mashad, tawq du msaddar et « chaabi tunisien moderne ». Les frappes de certains n'étaient données que par un recueil étranger, sans rien de tunisien pour les confirmer. Le jerbi manque aussi : lui et la souga existent bien (enregistrements d'Aisha Ali à Sfax, 1973 et 1977), mais aucune notation sûre n'a été trouvée.
- **Libye** : tripolitain, marskawi, danse tripolitaine, reggae libyen, malouf libyen. Une thèse de l'université du Soudan sur les percussions de Tripoli en note la plupart, frappe par frappe (https://repository.sustech.edu/handle/123456789/25910) ; ce dépôt ne répondait pas le 27 décembre 2026.
- **Liban, Syrie, Égypte** : dalouna, hawwara, dabké baalbakiyé, zaffé libanaise, dabké houranaise, arada, qudud, wahda alépine, rawan, sankin, mahragan. Le masmoudi saghir est le baladi joué lentement : il ne fait plus doublon.
- **Maroc et Algérie** : familles retirées. Le raï reste employé dans les chansons de Khaled.

## Sources

${Object.values(REFS)
  .map((x) => `- ${x.fr}${x.lien ? ` : ${x.lien}` : ''}`)
  .join('\n')}
- Mohamed Khmakhem, formes chantées de la musique populaire tunisienne, revue الثقافة الشعبية n° 23, 2013 : emplois, instruments et modes
- Aisha Ali, « Tunisian Rhythms », enregistrements de terrain, Sfax, 1973 et 1977 : liste des rythmes joués, https://aishaali.com/product/tunisian-rhythms/
`;
t += `
## Corriger un rythme

Dans l'application : page **Rythmes**, ouvrir le rythme, **Modifier une copie**. Dans le code : \`web/src/music/styles/\`, puis \`node --no-warnings --test tests/web/musique.test.mjs\` et \`node --no-warnings tools/listes.mjs\`.
`;
writeFileSync(new URL('../docs/rythmes.md', import.meta.url), t);
let u = `# Le répertoire

${FICHES.length} chansons, ${Object.keys(E).length} avec un extrait officiel de 30 secondes.

Aucun enregistrement n'est copié. L'extrait est lu en direct chez Apple, avec le lien vers la chanson entière. L'accompagnement est écrit pour MyOrgue sur le maqâm, les rythmes et le plan de la chanson : sa mélodie n'est pas celle de l'original.

« proposé » signale un rythme ou un maqâm qu'aucune source consultée ne donne : il se corrige à l'écoute, en bas de la fiche.
`;
for (const a of ARTISTES) {
  u += `\n## ${a.fr} (${a.ar})\n\n`;
  for (const f of FICHES.filter((x) => x.artiste === a.id))
    u += `- ${f.fr} (${f.ar})${f.annee ? ', ' + f.annee : ''} : ${maqamById(f.maqam).fr}${f.sur.maqam === 'doc' ? '' : ' (proposé)'}, ${f.rythmes.map((x) => styleById(x).fr).join(' et ')}${f.sur.rythme === 'doc' ? '' : ' (proposé)'}, ${FORMES[f.forme].fr.toLowerCase()}${E[f.id] ? '' : ', sans extrait'}\n`;
}
u += `\n## Sources\n\n${Object.values(REFERENCES)
  .map((x) => '- ' + x)
  .join('\n')}\n`;
writeFileSync(new URL('../docs/repertoire.md', import.meta.url), u);
// Compte rendu du contrôle individuel, s'il vient d'être fait : python3 tests/native/rythmes.py
const C = new URL('../build/controle.json', import.meta.url);
if (existsSync(C)) {
  const M = JSON.parse(readFileSync(C, 'utf8')),
    pc = (x) => Math.round(x * 100) + ' %',
    fr = (x) => String(x).replace('.', ','),
    n = STYLES.filter((s) => M[s.id]);
  let v = `# Contrôle des rythmes, un par un

${n.length} rythmes joués par le vrai moteur, avec les sons livrés : ${n.filter((s) => !M[s.id].defauts.length).length} sans défaut. Mesures refaites par \`python3 tests/native/rythmes.py\`, puis \`node --no-warnings tools/listes.mjs\`.

Pour chaque rythme, le contrôle vérifie que :

- les quinze sections sonnent, sans saturation ;
- chaque intro mène à une variation, chaque fin s'arrête seule, sur la tonique ;
- après une fin ou un arrêt, le son retombe sous −66 dB, sans souffle ni note restée ;
- les accords successifs sont suivis (Fa, Sol7, Lam, Rém, Si♭ dans les rythmes tonals, trois degrés du maqâm dans les autres), la basse disant la fondamentale ;
- les passages A, B, C, D puis A se font en mesure, relances comprises, sans trou ;
- rien ne sature au tempo le plus lent ni au plus rapide.

Lecture du tableau : **notes** par mesure dans les variations A, B, C et D ; **écart** entre A et B, B et C, C et D (0 % : identiques) ; **tenue**, la plus longue note, en mesures ; **voix** jouées en même temps, au plus. Ces mesures ne disent pas si un rythme est beau : cela se juge à l'écoute.
`;
  for (const r of R) {
    const L = n.filter((s) => s.region === r.id);
    if (!L.length) continue;
    v += `\n## ${r.fr}\n\n| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |\n| --- | --- | --- | --- | --- | --- | --- |\n`;
    for (const s of L) {
      const m = M[s.id];
      v += `| ${s.fr} | ${s.bpm[0]} à ${s.bpm[1]} | ${m.densite.join(', ')} | ${m.ecarts.map(pc).join(', ')} | ${fr(m.tenue)} | ${Math.max(m.lent[1], m.rapide[1])} | ${m.defauts.length ? m.defauts.join(' ; ') : 'conforme'} |\n`;
    }
  }
  writeFileSync(new URL('../docs/controle-rythmes.md', import.meta.url), v);
}
console.log(STYLES.length, 'rythmes,', FICHES.length, 'chansons');

// Écrit docs/rythmes.md et docs/repertoire.md à partir des bibliothèques : node --no-warnings tools/listes.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GENRES, REGIONS, SOURCES, STYLES, styleById } from '../web/src/music/styles/index.ts';
import { ARTISTES, FICHES, FORMES, REFERENCES } from '../web/src/music/repertoire.ts';
import { maqamById } from '../web/src/music/maqam.ts';
const E = JSON.parse(readFileSync(new URL('../web/src/music/extraits.json', import.meta.url), 'utf8')),
  R = REGIONS.filter((r) => r.id !== 'perso'),
  de = (s) => STYLES.filter((x) => x.src === s).length,
  nv = STYLES.reduce((n, s) => n + (s.vars?.length ?? 0), 0);
let t = `# Les rythmes

${STYLES.length} rythmes et ${nv} variantes, rangés dans l'ordre demandé. Pour chacun : le nom, la mesure, le degré de certitude et les variantes.

- **Documenté** (${de('doc')}) : ${SOURCES.doc.about.toLowerCase()}
- **Mètre documenté** (${de('metre')}) : ${SOURCES.metre.about.toLowerCase()}
- **À valider** (${de('oreille')}) : ${SOURCES.oreille.about.toLowerCase()}

L'orchestration, les relances et les variations A à D sont de MyOrgue. Les frappes viennent surtout du livre « The Percussion Ensemble of the Arabian Peninsula », du recueil PDD, de MaqamWorld, de mawsouaa.tn, de M. Frishkopf (université d'Alberta) et de la thèse de M. J. Dashti (Sheffield, 2025).
`;
const S = { doc: 'documenté', metre: 'mètre documenté', oreille: 'à valider', perso: '' };
for (const r of R) {
  t += `\n## ${r.fr} (${r.ar})\n`;
  for (const g of GENRES.filter((x) => x.region === r.id)) {
    t += `\n**${g.fr}**\n\n`;
    for (const s of STYLES.filter((x) => x.region === r.id && x.genre === g.fr))
      t += `- ${s.fr} (${s.ar}), ${s.meter}, ${S[s.src]}${s.vars?.length ? ` ; variantes : ${s.vars.map((v) => v.fr).join(', ')}` : ''}\n`;
  }
}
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

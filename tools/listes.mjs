// Écrit docs/rythmes.md et docs/repertoire.md à partir des bibliothèques : node --no-warnings tools/listes.mjs
import { readFileSync, writeFileSync } from 'node:fs';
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
console.log(STYLES.length, 'rythmes,', FICHES.length, 'chansons');

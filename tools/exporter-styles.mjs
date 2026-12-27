// Écrit chaque rythme et chaque morceau sous la forme lue par le moteur, pour les essais et mesures en Python.
import { mkdirSync, writeFileSync } from 'node:fs';
import { STYLES } from '../web/src/music/styles/index.ts';
import { compile, pack, toQuarter } from '../web/src/music/compile.ts';
import { maqamCommands, pistesDe, styleCommands } from '../web/src/music/panel.ts';
import { maqamById } from '../web/src/music/maqam.ts';
import { VOICES } from '../web/src/music/voices.ts';
import { chartOf, PIECES, pieceSeconds, pieceStyles } from '../web/src/music/pieces.ts';
import { FICHES, pieceDe } from '../web/src/music/repertoire.ts';
const out = new URL('../build/styles/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const s of STYLES) writeFileSync(new URL(s.id + '.ost', out), pack(s));
const pieces = [...PIECES, ...FICHES.map(pieceDe)].map((p) => {
  const m = maqamById(p.maqam);
  return {
    id: p.id,
    fiche: !!p.fiche,
    bars: p.plan.reduce((n, x) => n + x.roots.length, 0),
    seconds: pieceSeconds(p),
    chart: [...chartOf(p, 0)],
    tune: maqamCommands(m, p.tonic, 'egal'),
    styles: pieceStyles(p).map(({ s, bpm, maqam, tonic }, i) => {
      writeFileSync(new URL(`m-${p.id}-${i}.ost`, out), pack(s));
      const n = maqamById(maqam ?? p.maqam);
      return { q: toQuarter(s, bpm), cmds: styleCommands(s), tune: maqamCommands(n, tonic ?? p.tonic, 'egal') };
    }),
  };
});
writeFileSync(
  new URL('index.json', out),
  JSON.stringify({
    voices: VOICES,
    pieces,
    styles: STYLES.map((s) => {
      const m = maqamById(s.maqam ?? 'rast');
      return {
        id: s.id,
        fr: s.fr,
        region: s.region,
        num: s.num,
        beat: s.beat,
        q: toQuarter(s, s.bpm[2]),
        bars: compile(s).bars,
        bpm: s.bpm,
        harm: s.harm ?? 'modal',
        pistes: pistesDe(s),
        cmds: [...styleCommands(s), ...maqamCommands(m, m.home, 'egal')],
      };
    }),
  }),
);
console.log(STYLES.length, 'rythmes,', PIECES.length, 'morceaux,', FICHES.length, 'fiches du répertoire');

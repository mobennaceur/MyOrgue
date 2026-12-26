/* Passage de l'état du panneau aux commandes du moteur. Utilisé par l'application et par les outils d'essai : le même réglage partout. */
import * as O from '../engine/ops.ts';
import { TRACKS, type Style, type Track } from './compile.ts';
import { type Maqam, type System, tune } from './maqam.ts';
import { voice } from './voices.ts';
import niveaux from './styles/niveaux.json' with { type: 'json' };
export type Cmd = [op: number, a?: number, b?: number, c?: number, d?: number];
export const PART: Record<Track | 'main' | 'dual' | 'layer' | 'left', number> = {
  drums: O.OP_DRUMS,
  perc: O.OP_PERC,
  bass: O.OP_BASS,
  oud: O.OP_OUD,
  strings: O.OP_STRINGS,
  pads: O.OP_PADS,
  lead: O.OP_LEAD,
  chords: O.OP_CHORDS,
  piano: O.OP_PIANO,
  back: O.OP_BACK,
  main: O.OP_MAIN,
  dual: O.OP_DUAL,
  layer: O.OP_LAYER,
  left: O.OP_LEFT,
};
/** Niveaux de départ des pistes, mesurés : l'accompagnement entier et une voix de la main droite ont la même force, le limiteur ne travaille que sur les pointes. */
export const LEVEL: Record<string, number> = {
  drums: 0.65,
  perc: 0.68,
  bass: 0.65,
  oud: 0.53,
  strings: 0.52,
  pads: 0.4,
  lead: 0.53,
  chords: 0.48,
  piano: 0.47,
  back: 0.36,
  main: 0.95,
  dual: 0.76,
  layer: 0.68,
  left: 0.58,
};
const PAN: Partial<Record<Track, number>> = { oud: -0.22, strings: 0.2, chords: 0.28, piano: -0.3, lead: 0.12, pads: 0 };
export function voiceCommands(part: number, id: string): Cmd[] {
  const v = voice(id);
  return [
    [O.CMD_PART_PROG, part, v.n],
    [O.CMD_CH_PARAM, part, O.CH_REV, v.rev],
    [O.CMD_CH_PARAM, part, O.CH_CHO, v.cho],
    [O.CMD_CH_PARAM, part, O.CH_DLY, v.dly],
    [O.CMD_CH_PARAM, part, O.CH_ROTARY, v.rotary ? 1 : 0],
  ];
}
export function styleVoices(s: Style): Record<Track, string> {
  return Object.fromEntries(TRACKS.map((t) => [t, t === 'drums' || t === 'perc' ? 'percussions' : (s.prog[t] ?? 'pad_chaud')])) as Record<
    Track,
    string
  >;
}
/** Niveau d'une piste pour ce rythme : réglage commun, correction mesurée, puis réglage propre au rythme. */
export const trackLevel = (s: Style, t: Track): number =>
  Math.min(1, LEVEL[t] * ((niveaux as Record<string, Partial<Record<Track, number>>>)[(s.de ?? s.id).split('~')[0]]?.[t] ?? 1) * (s.vol?.[t] ?? 1));
export function styleCommands(s: Style): Cmd[] {
  const V = styleVoices(s);
  return TRACKS.flatMap(
    (t) =>
      [
        ...voiceCommands(PART[t], V[t]),
        [O.CMD_CH_PARAM, PART[t], O.CH_VOL, trackLevel(s, t)],
        [O.CMD_CH_PARAM, PART[t], O.CH_PAN, PAN[t] ?? 0],
      ] as Cmd[],
  );
}
/** custom : écarts en cents réglés à la main, par touche ; absent = réglage du maqâm. */
export function maqamCommands(m: Maqam, tonic: number, system: System, custom?: Partial<Record<number, number>>): Cmd[] {
  const t = tune(m, tonic, system),
    table = t.table.map((c, i) => custom?.[i] ?? c);
  return [
    ...table.map((c, i) => [O.CMD_CENTS, i, c] as Cmd),
    ...t.deg.map((d, i) => [O.CMD_DEGREE, i, d] as Cmd),
    [O.CMD_TONIC, tonic, m.ghammaz - 1, 1],
  ];
}

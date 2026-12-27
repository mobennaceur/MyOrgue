/* Le panneau : tout ce qui règle l'instrument, sous une forme simple à enregistrer. Une mémoire (registration) est une copie du panneau.
   commands() en déduit la liste complète des commandes du moteur ; seules celles qui changent sont envoyées. */
import * as O from '../engine/ops.ts';
import { TRACKS, type Style, type Track, toQuarter } from '../music/compile.ts';
import { maqamById, type System, tune } from '../music/maqam.ts';
import { LEVEL, PAN, PART, pistesDe, styleVoices, trackLevel } from '../music/panel.ts';
import { voice } from '../music/voices.ts';
export type PartId = 'main' | 'dual' | 'layer' | 'left';
export const PARTS: PartId[] = ['main', 'dual', 'layer', 'left'];
/** null = valeur d'origine de la voix ou du rythme. */
export interface Sound {
  vol: number | null;
  pan: number | null;
  low: number;
  mid: number;
  high: number;
  rev: number | null;
  cho: number | null;
  dly: number | null;
}
export interface PartState extends Sound {
  v: string;
  on: boolean;
  oct: number;
  atk: number;
  rel: number;
  cut: number;
  reso: number;
  det: number;
  vib: number;
  scale: boolean;
}
export interface TrackState extends Sound {
  v: string | null;
  mute: boolean;
  solo: boolean;
}
/** Les cinq volumes de l'accompagnement, tels qu'on les règle en jouant. */
export type Rayon = 'batterie' | 'percussions' | 'basse' | 'accords' | 'phrases';
export const RAYONS: Record<Rayon, Track[]> = {
  batterie: ['drums'],
  percussions: ['perc'],
  basse: ['bass'],
  accords: ['chords', 'piano', 'pads'],
  phrases: ['oud', 'strings', 'lead'],
};
const rayonDe = (t: Track): Rayon | undefined => (Object.keys(RAYONS) as Rayon[]).find((r) => RAYONS[r].includes(t));
/** Génération des réglages : change quand les sons ou l'équilibre d'origine changent. */
export const GEN = 3;
export interface Panel {
  gen: number;
  style: string;
  bpm: number;
  lock: boolean;
  keepMix: boolean;
  variation: number;
  autofill: boolean;
  acmp: boolean;
  chord: number;
  hold: boolean;
  harm: number;
  human: number;
  perc: number;
  drone: boolean;
  droneVol: number;
  parts: Record<PartId, PartState>;
  /** Le son de la main droite suit le rythme, comme les réglages à une touche d'un arrangeur. S'arrête dès qu'un son est choisi à la main. */
  assorti: boolean;
  tracks: Record<Track, TrackState>;
  split: number;
  splitOn: boolean;
  trans: number;
  oct: number;
  bend: number;
  vel: number;
  velFixed: number;
  firdash: boolean;
  maqam: string;
  tonic: number;
  sys: System;
  custom: Record<string, number>;
  scale: boolean;
  a4: number;
  fx: {
    rev: number;
    revT: number;
    revTone: number;
    revL: number;
    choR: number;
    choD: number;
    choL: number;
    dlyB: number;
    dlyF: number;
    dlyL: number;
    eq: number[];
    fast: boolean;
  };
  master: number;
  acc: number;
  /** Volume de chaque section de l'orchestre ; 1 = équilibre d'origine. Garde sa valeur d'un rythme à l'autre. */
  mix: Record<Rayon, number>;
  metro: boolean;
  metroVol: number;
  count: number;
}
const S: Sound = { vol: null, pan: null, low: 0, mid: 0, high: 0, rev: null, cho: null, dly: null };
export const partState = (v: string, on: boolean, x: Partial<PartState> = {}): PartState => ({
  ...S,
  v,
  on,
  oct: 0,
  atk: 0,
  rel: 0,
  cut: 0,
  reso: 0,
  det: 0,
  vib: 1,
  scale: true,
  ...x,
});
export const trackState = (): TrackState => ({ ...S, v: null, mute: false, solo: false });
export const defaults = (): Panel => ({
  gen: GEN,
  style: 'maqsum',
  bpm: 96,
  lock: false,
  keepMix: false,
  variation: 1,
  autofill: true,
  acmp: true,
  chord: 0,
  hold: true,
  harm: 0,
  human: 0.5,
  perc: 2,
  drone: false,
  droneVol: 0.5,
  parts: {
    main: partState('accordeon', true),
    dual: partState('violon', false),
    layer: partState('cordes', false),
    left: partState('cordes', false),
  },
  assorti: true,
  tracks: Object.fromEntries(TRACKS.map((t) => [t, trackState()])) as Record<Track, TrackState>,
  split: 54,
  splitOn: false,
  trans: 0,
  oct: 0,
  bend: 2,
  vel: 0.8,
  velFixed: 0,
  firdash: false,
  maqam: 'nahawand',
  tonic: 0,
  sys: 'egal',
  custom: {},
  scale: true,
  a4: 440,
  fx: {
    rev: 1,
    revT: 1.1,
    revTone: 0.5,
    revL: 0.8,
    choR: 0.6,
    choD: 0.5,
    choL: 1,
    dlyB: 0.75,
    dlyF: 0.35,
    dlyL: 0.8,
    eq: [0, 0, 0, 0, 0],
    fast: false,
  },
  master: 1,
  acc: 1,
  mix: { batterie: 1, percussions: 1, basse: 1, accords: 1, phrases: 1 },
  metro: false,
  metroVol: 0.6,
  count: 0,
});
/** Complète un panneau enregistré par une version antérieure. Avant la version 3, une nappe tenait sous la main gauche et une longue réverbération couvrait tout : ces réglages repartent de zéro. */
export function restore(raw: unknown): Panel {
  const d = defaults(),
    r = { ...((raw ?? {}) as Partial<Panel>) };
  if (raw && r.gen !== GEN) {
    delete r.fx;
    delete r.tracks;
    r.parts = Object.fromEntries(PARTS.map((k) => [k, { ...d.parts[k], ...(k === 'left' ? {} : { v: r.parts?.[k]?.v ?? d.parts[k].v, on: r.parts?.[k]?.on ?? d.parts[k].on, oct: r.parts?.[k]?.oct ?? 0 }) }])) as Panel['parts'];
    // l'orgue de synthèse était le son de départ : il laisse la place à l'instrument du rythme, un son choisi à la main reste
    r.assorti = r.parts.main.v === 'org_cairo';
    if (r.assorti) r.parts.main.v = d.parts.main.v;
    r.keepMix = false;
    r.drone = false;
    r.gen = GEN;
  }
  const out = { ...d, ...r } as Panel;
  out.parts = Object.fromEntries(PARTS.map((k) => [k, { ...d.parts[k], ...(r.parts?.[k] ?? {}) }])) as Panel['parts'];
  out.tracks = Object.fromEntries(TRACKS.map((k) => [k, { ...d.tracks[k], ...(r.tracks?.[k] ?? {}) }])) as Panel['tracks'];
  out.fx = { ...d.fx, ...(r.fx ?? {}) };
  out.mix = { ...d.mix, ...(r.mix ?? {}) };
  if (!Array.isArray(out.fx.eq) || out.fx.eq.length !== 5) out.fx.eq = d.fx.eq;
  for (const k of PARTS) out.parts[k].v = voice(out.parts[k].v).id;
  out.maqam = maqamById(out.maqam).id;
  return out;
}
export type Cmd = [op: number, a: number, b: number, c: number, d: number];
export const centsTable = (p: Panel): number[] => tune(maqamById(p.maqam), p.tonic, p.sys).table.map((c, i) => p.custom[i] ?? c);
export const trackVoice = (p: Panel, s: Style, t: Track): string => p.tracks[t].v ?? styleVoices(s)[t];
export const volOf = (p: Panel, s: Style, k: Track | PartId): number =>
  k in p.parts ? (p.parts[k as PartId].vol ?? LEVEL[k]) : (p.tracks[k as Track].vol ?? trackLevel(s, k as Track));
export const panOf = (p: Panel, k: Track | PartId): number =>
  k in p.parts ? (p.parts[k as PartId].pan ?? 0) : (p.tracks[k as Track].pan ?? PAN[k as Track] ?? 0);
export const soundOf = (p: Panel, k: Track | PartId): Sound => (k in p.parts ? p.parts[k as PartId] : p.tracks[k as Track]);
/** Clés commençant par « tr: » : elles dépendent du rythme et partent avec lui au premier temps. */
export function commands(p: Panel, s: Style): Map<string, Cmd> {
  const m = new Map<string, Cmd>(),
    put = (k: string, op: number, a = 0, b = 0, c = 0, d = 0) => m.set(k, [op, a, b, c, d]),
    M = maqamById(p.maqam),
    t = tune(M, p.tonic, p.sys),
    cents = centsTable(p);
  cents.forEach((c, i) => put('ct' + i, O.CMD_CENTS, i, c));
  t.deg.forEach((d, i) => put('dg' + i, O.CMD_DEGREE, i, d));
  put('tonic', O.CMD_TONIC, p.tonic, M.ghammaz - 1, 1);
  put('scale', O.CMD_SCALE_ON, +p.scale);
  put('a4', O.CMD_A4, p.a4);
  put('split', O.CMD_SPLIT, p.split, +p.splitOn);
  put('chord', O.CMD_CHORD_MODE, p.acmp ? p.chord : 0, +p.hold);
  put('acmp', O.CMD_ACMP, +p.acmp);
  put('trans', O.CMD_TRANSPOSE, p.trans);
  put('bend', O.CMD_BEND_RANGE, p.bend);
  put('vel', O.CMD_VEL, p.vel, p.velFixed);
  put('fird', O.CMD_FIRDASH, +p.firdash);
  put('auto', O.CMD_AUTOFILL, +p.autofill);
  put('human', O.CMD_HUMAN, p.human);
  put('metro', O.CMD_METRO, +p.metro, p.metroVol);
  put('meter', O.CMD_METER, s.num, s.beat);
  put('count', O.CMD_COUNT_IN, p.count);
  const channel = (pre: string, ch: number, v: string, x: Sound, vol: number, pan: number) => {
    const V = voice(v);
    put(pre + 'pr', O.CMD_PART_PROG, ch, V.n);
    const c = (k: string, i: number, n: number) => put(pre + k, O.CMD_CH_PARAM, ch, i, n);
    c('vol', O.CH_VOL, vol);
    c('pan', O.CH_PAN, pan);
    c('low', O.CH_LOW, x.low);
    c('mid', O.CH_MID, x.mid);
    c('hig', O.CH_HIGH, x.high);
    c('rev', O.CH_REV, x.rev ?? V.rev);
    c('cho', O.CH_CHO, x.cho ?? V.cho);
    c('dly', O.CH_DLY, x.dly ?? V.dly);
    if (ch >= O.OP_MAIN) c('rot', O.CH_ROTARY, V.rotary ? 1 : 0);
  };
  for (const k of PARTS) {
    const q = p.parts[k],
      n = PART[k],
      pre = 'pt:' + k + ':',
      V = voice(q.v),
      pp = (x: string, i: number, v: number) => put(pre + x, O.CMD_PART_PARAM, n, i, v);
    channel(pre, n, q.v, q, volOf(p, s, k), panOf(p, k));
    pp('oct', O.PT_OCTAVE, q.oct + (V.octave ?? 0) + (k === 'left' ? 0 : p.oct));
    pp('atk', O.PT_ATTACK, q.atk);
    pp('rel', O.PT_RELEASE, q.rel);
    pp('cut', O.PT_CUTOFF, q.cut);
    pp('res', O.PT_RESO, q.reso);
    pp('det', O.PT_DETUNE, q.det);
    pp('vib', O.PT_VIB, q.vib);
    pp('sca', O.PT_SCALE, +q.scale);
    put(pre + 'on', O.CMD_PART_ON, n, +q.on);
  }
  // réglage 0 : chaque rythme choisit son harmonie, tonale en Occident, tirée du maqâm ailleurs
  put('tr:harm', O.CMD_HARMONY, p.harm === 0 && s.harm === 'tonal' ? 2 : p.harm);
  for (const k of TRACKS) {
    const q = p.tracks[k],
      n = PART[k],
      pre = 'tr:' + k + ':';
    channel(pre, n, trackVoice(p, s, k), q, Math.min(1.3, volOf(p, s, k) * p.acc * (p.mix[rayonDe(k)!] ?? 1)), panOf(p, k));
    const drum = k === 'drums' || k === 'perc';
    put(pre + 'on', O.CMD_TRACK, n, drum && (p.perc === 0 || (p.perc === 1 && k === 'drums')) ? 0 : 1);
    put(pre + 'mu', O.CMD_CH_PARAM, n, O.CH_MUTE, +q.mute);
    put(pre + 'so', O.CMD_CH_PARAM, n, O.CH_SOLO, +q.solo);
  }
  put('thin', O.CMD_PERC_THIN, p.perc === 1 ? 0.66 : 0, p.perc === 1 ? 0.72 : 1);
  const f = p.fx;
  put('rv', O.CMD_REVERB, f.rev, f.revT, f.revTone, f.revL);
  put('cr', O.CMD_CHORUS, f.choR, f.choD, f.choL);
  put('dl', O.CMD_DELAY, f.dlyB, f.dlyF, f.dlyL);
  f.eq.forEach((g, i) => put('eq' + i, O.CMD_MASTER_EQ, i, g));
  put('rt', O.CMD_ROTARY, +f.fast);
  put('master', O.CMD_MASTER, p.master);
  put('drone', O.CMD_DRONE, +p.drone, M.ghammaz - 1, p.droneVol);
  put('tempo', O.CMD_TEMPO, toQuarter(s, p.bpm));
  return m;
}
/** Voix nécessaires au panneau. */
export const voicesOf = (p: Panel, s: Style): string[] => [
  ...new Set([...PARTS.filter((k) => p.parts[k].on).map((k) => p.parts[k].v), ...pistesDe(s).map((t) => trackVoice(p, s, t)), ...(p.drone ? [trackVoice(p, s, 'back')] : [])]),
];

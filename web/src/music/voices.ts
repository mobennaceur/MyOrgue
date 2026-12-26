/* Les voix de MyOrgue. Le numéro d'une voix est sa place dans la liste : ne jamais réordonner, ajouter à la fin.
   pack : enregistrements ou notes modélisées (public/bank) ; sans pack : synthèse en temps réel. */
import * as O from '../engine/ops.ts';
import gains from './gains.json' with { type: 'json' };
export type Family = 'oriental' | 'orgue' | 'clavier' | 'cordes' | 'synthe' | 'basse' | 'rythme' | 'perso';
export type Origin = 'enregistré' | 'modélisé' | 'synthèse' | 'importé';
export interface Voice {
  id: string;
  n: number;
  fr: string;
  ar?: string;
  family: Family;
  origin: Origin;
  about: string;
  pack?: string;
  p: number[];
  rev: number;
  cho: number;
  dly: number;
  rotary?: boolean;
  octave?: number;
  lo?: number;
  hi?: number;
  tag?: string;
}
export const FAMILIES: { id: Family; fr: string; ar: string }[] = [
  { id: 'oriental', fr: 'Oriental', ar: 'شرقي' },
  { id: 'orgue', fr: 'Orgues', ar: 'أورغ' },
  { id: 'clavier', fr: 'Claviers', ar: 'بيانو' },
  { id: 'cordes', fr: 'Cordes et voix', ar: 'وتريات' },
  { id: 'synthe', fr: 'Synthés', ar: 'سنث' },
  { id: 'basse', fr: 'Basses', ar: 'باص' },
  { id: 'perso', fr: 'Mes banques', ar: 'بنوكي' },
];
const KEY = {
  gain: O.PG_GAIN,
  attack: O.PG_ATTACK,
  decay: O.PG_DECAY,
  sustain: O.PG_SUSTAIN,
  release: O.PG_RELEASE,
  cutoff: O.PG_CUTOFF,
  reso: O.PG_RESO,
  track: O.PG_KEYTRACK,
  velCut: O.PG_VEL_CUT,
  envCut: O.PG_ENV_CUT,
  fAttack: O.PG_FATTACK,
  fDecay: O.PG_FDECAY,
  fSustain: O.PG_FSUSTAIN,
  vel: O.PG_VEL,
  vibRate: O.PG_VIB_RATE,
  vib: O.PG_VIB_DEPTH,
  vibDelay: O.PG_VIB_DELAY,
  vibFade: O.PG_VIB_FADE,
  mono: O.PG_MONO,
  glide: O.PG_GLIDE,
  scoop: O.PG_SCOOP,
  scoopT: O.PG_SCOOP_T,
  w1: O.PG_W1,
  s1: O.PG_S1,
  l1: O.PG_L1,
  w2: O.PG_W2,
  s2: O.PG_S2,
  d2: O.PG_D2,
  l2: O.PG_L2,
  w3: O.PG_W3,
  s3: O.PG_S3,
  d3: O.PG_D3,
  l3: O.PG_L3,
  noise: O.PG_NOISE,
  noiseF: O.PG_NOISE_F,
  uni: O.PG_UNI,
  uniDet: O.PG_UNI_DET,
  uniWidth: O.PG_UNI_WIDTH,
  fm: O.PG_FM,
  fmDecay: O.PG_FM_DECAY,
  click: O.PG_CLICK,
  perc: O.PG_PERC,
  percH: O.PG_PERC_H,
  percT: O.PG_PERC_T,
  tremR: O.PG_TREM_R,
  trem: O.PG_TREM_D,
  pluck: O.PG_PLUCK,
  type: O.PG_TYPE,
  poles: O.PG_POLES,
};
export type Params = Partial<Record<keyof typeof KEY, number>> & { bars?: string };
const W = {
  sine: 1,
  tri: 2,
  saw: 3,
  square: 4,
  pulse: 5,
  thin: 6,
  bars: 7,
  reed: 8,
  flute: 9,
  reedTab: 10,
  string: 11,
  vox: 12,
  wood: 13,
  zokra: 14,
};
export function params(p: Params): number[] {
  const a = new Array(O.PG_COUNT).fill(0);
  Object.assign(a, {
    [O.PG_GAIN]: 1,
    [O.PG_ATTACK]: 0.002,
    [O.PG_SUSTAIN]: 1,
    [O.PG_RELEASE]: 0.15,
    [O.PG_CUTOFF]: 20000,
    [O.PG_RESO]: 0.08,
    [O.PG_VEL]: 0.7,
    [O.PG_VIB_RATE]: 5.4,
    [O.PG_UNI]: 1,
    [O.PG_POLES]: 2,
    [O.PG_FSUSTAIN]: 1,
  });
  for (const [k, v] of Object.entries(p)) if (k !== 'bars') a[(KEY as Record<string, number>)[k]] = v as number;
  if (p.bars)
    [...p.bars.replace(/\s/g, '')].forEach((c, i) => {
      a[O.PG_BAR1 + i] = +c;
    });
  return a;
}
const list: Voice[] = [];
type Extra = {
  pack?: string;
  rev?: number;
  cho?: number;
  dly?: number;
  rotary?: boolean;
  octave?: number;
  lo?: number;
  hi?: number;
  ar?: string;
  tag?: string;
  origin?: Origin;
};
function V(id: string, fr: string, family: Family, about: string, p: Params, x: Extra = {}) {
  const g = (gains as Record<string, number>)[id] ?? 1;
  list.push({
    id,
    n: list.length,
    fr,
    ar: x.ar,
    family,
    origin: x.origin ?? (x.pack ? 'enregistré' : 'synthèse'),
    about,
    pack: x.pack,
    p: params({ ...p, gain: (p.gain ?? 1) * g }),
    rev: x.rev ?? 0.2,
    cho: x.cho ?? 0,
    dly: x.dly ?? 0,
    rotary: x.rotary,
    octave: x.octave,
    lo: x.lo,
    hi: x.hi,
    tag: x.tag,
  });
}
const M: Origin = 'modélisé',
  PL = { pluck: 1, decay: 0 };

V(
  'percussions',
  'Percussions et batterie',
  'rythme',
  'Darbouka, daf, cymbalettes, mains : enregistrements VCSL (CC0), complétés par des frappes modélisées. Batterie : FluidR3 (MIT).',
  { type: 9, vel: 0.92, release: 0.4 },
  { pack: 'percussions', rev: 0.1 },
);
// ----- instruments orientaux -----
V(
  'oud',
  'Oud',
  'oriental',
  'Modèle de l’oud de Mizan, calibré sur trois ouds réels.',
  { ...PL, release: 0.28, vel: 0.72 },
  { pack: 'oud', origin: M, ar: 'عود', rev: 0.2 },
);
V(
  'qanun',
  'Qanun',
  'oriental',
  'Trois cordes de nylon par note, chevalet sur peau. Réglage d’auteur.',
  { ...PL, release: 0.7, vel: 0.7 },
  { pack: 'qanun', origin: M, ar: 'قانون', rev: 0.24 },
);
V(
  'nay',
  'Nay arabe',
  'oriental',
  'Souffle et harmoniques selon le registre. Réglage d’auteur.',
  { attack: 0.03, release: 0.12, vel: 0.5, vib: 11, vibRate: 5.1, vibDelay: 0.28, vibFade: 0.5, mono: 1, glide: 0.045, scoop: -0.5, scoopT: 0.035 },
  { pack: 'nay', origin: M, ar: 'ناي', rev: 0.34, dly: 0.08 },
);
V(
  'ney',
  'Ney turc',
  'oriental',
  'Registre grave, plus soufflé que le nay arabe. Réglage d’auteur.',
  { attack: 0.05, release: 0.18, vel: 0.5, vib: 14, vibRate: 4.6, vibDelay: 0.35, vibFade: 0.7, mono: 1, glide: 0.07, scoop: -0.8, scoopT: 0.05 },
  { pack: 'ney', origin: M, ar: 'ناي تركي', rev: 0.42, dly: 0.08 },
);
V(
  'violon',
  'Violon oriental',
  'oriental',
  'Violon solo enregistré, VSCO 2 CE (CC0), joué lié avec portamento.',
  { attack: 0.035, release: 0.16, vel: 0.55, mono: 1, glide: 0.055, scoop: -0.35, scoopT: 0.03 },
  { pack: 'violon', ar: 'كمان', rev: 0.28 },
);
V(
  'kamanja',
  'Kamanja',
  'oriental',
  'Violon enregistré (CC0) lu une quarte plus bas : caisse d’alto tenu à la verticale, comme au Maghreb.',
  { attack: 0.04, release: 0.16, vel: 0.55, mono: 1, glide: 0.07, scoop: -0.5, scoopT: 0.04 },
  { pack: 'kamanja', ar: 'كمنجة', rev: 0.24 },
);
V(
  'mizmar',
  'Mizmar',
  'oriental',
  'Anche double, formants serrés. Réglage d’auteur.',
  { attack: 0.012, release: 0.07, vel: 0.35, vib: 6, vibRate: 5.6, vibDelay: 0.2, vibFade: 0.4, mono: 1, glide: 0.03, scoop: -0.7, scoopT: 0.025 },
  { pack: 'mizmar', origin: M, ar: 'مزمار', rev: 0.16 },
);
V(
  'zurna',
  'Zurna',
  'oriental',
  'Anche double, plus aiguë et plus nasale que le mizmar. Réglage d’auteur.',
  { attack: 0.01, release: 0.06, vel: 0.35, vib: 7, vibRate: 6, vibDelay: 0.2, vibFade: 0.4, mono: 1, glide: 0.025, scoop: -0.6, scoopT: 0.02 },
  { pack: 'zurna', origin: M, ar: 'زورنا', rev: 0.16 },
);
V(
  'accordeon',
  'Accordéon oriental',
  'oriental',
  'Accordéon enregistré, FluidR3 (MIT), accordé au quart de ton.',
  { attack: 0.018, release: 0.09, vel: 0.45, cutoff: 9000, velCut: 0.8 },
  { pack: 'accordeon', ar: 'أكورديون', rev: 0.2, cho: 0.08 },
);
V(
  'syn_oriental',
  'Synthé oriental',
  'oriental',
  'Solo de clavier des orchestres arabes modernes : dents de scie, portamento, vibrato tardif.',
  {
    w1: W.saw,
    l1: 0.6,
    w2: W.saw,
    l2: 0.5,
    d2: 9,
    w3: W.square,
    s3: -12,
    l3: 0.2,
    attack: 0.012,
    release: 0.14,
    cutoff: 2300,
    reso: 0.22,
    track: 0.5,
    velCut: 0.9,
    envCut: 1.1,
    fDecay: 0.7,
    fSustain: 0.25,
    mono: 1,
    glide: 0.06,
    vib: 16,
    vibRate: 5.7,
    vibDelay: 0.25,
    vibFade: 0.35,
    vel: 0.5,
    poles: 4,
  },
  { ar: 'سنث شرقي', rev: 0.22, dly: 0.2, cho: 0.1 },
);
V(
  'org_cairo',
  'Orgue oriental',
  'oriental',
  'Orgue à transistors des orchestres du Caire des années 70 : jeux d’anche, vibrato rapide.',
  {
    w1: W.reedTab,
    l1: 0.52,
    w2: W.string,
    s2: 12,
    l2: 0.2,
    w3: W.flute,
    l3: 0.4,
    attack: 0.004,
    release: 0.05,
    cutoff: 6800,
    vib: 13,
    vibRate: 6.3,
    vibFade: 0.02,
    vel: 0.15,
    click: 0.1,
  },
  { ar: 'أورغ شرقي', rev: 0.2, dly: 0.12 },
);
V(
  'buzuq',
  'Buzuq',
  'oriental',
  'Long manche, choeurs métalliques. Réglage d’auteur.',
  { ...PL, release: 0.3, vel: 0.7 },
  { pack: 'buzuq', origin: M, ar: 'بزق', rev: 0.18 },
);
V(
  'saz',
  'Saz',
  'oriental',
  'Cordes fines, corde d’octave au grave. Réglage d’auteur.',
  { ...PL, release: 0.3, vel: 0.7 },
  { pack: 'saz', origin: M, ar: 'ساز', rev: 0.18 },
);
V(
  'mezoued',
  'Mezoued',
  'oriental',
  'Cornemuse tunisienne : deux chalumeaux presque à l’unisson, jeu continu.',
  {
    w1: W.zokra,
    l1: 0.55,
    w2: W.zokra,
    d2: 11,
    l2: 0.5,
    attack: 0.01,
    release: 0.035,
    cutoff: 7600,
    vel: 0.05,
    noise: 0.012,
    noiseF: 5,
    mono: 1,
    glide: 0.012,
    scoop: -0.4,
    scoopT: 0.015,
    vib: 3,
    vibRate: 5.2,
  },
  { ar: 'مزود', rev: 0.14, lo: 55, hi: 84 },
);
V(
  'firqa',
  'Violons de l’orchestre',
  'cordes',
  'Pupitre de violons enregistré, VSCO 2 CE (CC0), jeu lié à l’unisson.',
  { attack: 0.07, release: 0.22, vel: 0.5, mono: 1, glide: 0.06, scoop: -0.25, scoopT: 0.04 },
  { pack: 'firqa', ar: 'كمنجات الفرقة', rev: 0.32 },
);
// ----- claviers -----
V(
  'piano',
  'Grand piano',
  'clavier',
  'Steinway B enregistré, VCSL (CC0), deux intensités.',
  { decay: 0, release: 0.3, vel: 0.85, velCut: 0.7, cutoff: 15000 },
  { pack: 'piano', ar: 'بيانو كبير', rev: 0.18 },
);
V(
  'droit',
  'Piano acoustique',
  'clavier',
  'Piano droit Knight enregistré, VCSL (CC0).',
  { decay: 0, release: 0.25, vel: 0.85, velCut: 1.2, cutoff: 14000 },
  { pack: 'droit', ar: 'بيانو', rev: 0.14 },
);
V(
  'rhodes',
  'Piano électrique',
  'clavier',
  'Piano à lames enregistré, FluidR3 (MIT).',
  { decay: 0, release: 0.22, vel: 0.85, velCut: 1.2, cutoff: 9000 },
  { pack: 'rhodes', ar: 'بيانو كهربائي', rev: 0.2, cho: 0.35 },
);
V(
  'guitare',
  'Guitare nylon',
  'clavier',
  'Guitare classique enregistrée, FluidR3 (MIT).',
  { ...PL, release: 0.3, vel: 0.75 },
  { pack: 'guitare', ar: 'جيتار', rev: 0.2 },
);
// ----- cordes, voix, vents -----
V(
  'cordes',
  'Strings',
  'cordes',
  'Violoncelles, altos et violons enregistrés, VSCO 2 CE (CC0).',
  { attack: 0.14, release: 0.45, vel: 0.5 },
  { pack: 'cordes', ar: 'وتريات', rev: 0.35 },
);
V(
  'choeur',
  'Choeurs',
  'cordes',
  'Choeur mixte enregistré, FluidR3 (MIT).',
  { attack: 0.12, release: 0.5, vel: 0.5 },
  { pack: 'choeur', ar: 'كورال', rev: 0.38 },
);
V(
  'flute',
  'Flûte',
  'cordes',
  'Flûte traversière enregistrée, VSCO 2 CE (CC0).',
  { attack: 0.03, release: 0.12, vel: 0.5, mono: 1, glide: 0.03 },
  { pack: 'flute', ar: 'فلوت', rev: 0.3 },
);
// ----- synthés -----
V(
  'pad_chaud',
  'Pad chaud',
  'synthe',
  'Nappe large et sombre.',
  {
    w1: W.saw,
    l1: 0.5,
    w2: W.tri,
    s2: -12,
    l2: 0.35,
    attack: 0.45,
    release: 1.1,
    cutoff: 1500,
    reso: 0.12,
    track: 0.35,
    uni: 5,
    uniDet: 13,
    uniWidth: 0.85,
    vel: 0.4,
    poles: 4,
  },
  { ar: 'باد دافئ', rev: 0.42, cho: 0.2 },
);
V(
  'pad_cristal',
  'Pad cristal',
  'synthe',
  'Nappe claire et vibrante.',
  {
    w1: W.sine,
    l1: 0.6,
    fm: 1.1,
    s2: 24,
    w2: W.sine,
    l2: 0.3,
    fmDecay: 3,
    w3: W.tri,
    s3: 12,
    d3: 6,
    l3: 0.18,
    attack: 0.25,
    release: 1.4,
    uni: 3,
    uniDet: 7,
    uniWidth: 0.9,
    vel: 0.5,
  },
  { ar: 'باد كريستال', rev: 0.5, dly: 0.15 },
);
V(
  'pad_voix',
  'Pad voix',
  'synthe',
  'Nappe vocale de synthèse.',
  {
    w1: W.vox,
    l1: 0.8,
    attack: 0.35,
    release: 1.1,
    cutoff: 3200,
    uni: 5,
    uniDet: 11,
    uniWidth: 0.8,
    vib: 6,
    vibRate: 4.8,
    vibDelay: 0.5,
    vibFade: 0.8,
    vel: 0.4,
  },
  { ar: 'باد أصوات', rev: 0.46, cho: 0.2 },
);
V(
  'syn_brass',
  'Synth brass',
  'synthe',
  'Cuivres synthétiques, attaque du filtre.',
  {
    w1: W.saw,
    l1: 0.6,
    w2: W.saw,
    d2: -11,
    l2: 0.55,
    w3: W.saw,
    s3: 12,
    d3: 5,
    l3: 0.15,
    attack: 0.02,
    release: 0.16,
    cutoff: 700,
    reso: 0.12,
    track: 0.4,
    envCut: 2.6,
    velCut: 1,
    fAttack: 0.05,
    fDecay: 0.5,
    fSustain: 0.55,
    vel: 0.6,
    poles: 4,
  },
  { ar: 'نحاس سنث', rev: 0.2, cho: 0.15 },
);
V(
  'syn_lead',
  'Synth lead',
  'synthe',
  'Solo moderne, tranchant.',
  {
    w1: W.saw,
    l1: 0.55,
    w2: W.square,
    d2: 7,
    l2: 0.4,
    attack: 0.004,
    release: 0.12,
    cutoff: 4200,
    reso: 0.25,
    track: 0.4,
    velCut: 0.8,
    mono: 1,
    glide: 0.04,
    vib: 18,
    vibRate: 6,
    vibDelay: 0.3,
    vibFade: 0.3,
    vel: 0.4,
    poles: 4,
  },
  { ar: 'سنث ليد', rev: 0.18, dly: 0.25 },
);
// ----- presets d'orgue -----
V(
  'org_tarab',
  'Orgue Tarab',
  'orgue',
  'Jeux de flûte ronds, vibrato lent : accompagne une voix.',
  { w1: W.bars, l1: 0.9, bars: '008 532 000', attack: 0.012, release: 0.09, vib: 9, vibRate: 5.7, vibFade: 0.1, vel: 0.2 },
  { ar: 'أورغ طرب', rev: 0.3, cho: 0.25 },
);
V(
  'org_chaabi',
  'Orgue Chaabi',
  'orgue',
  'Plein et percussif, pour les mariages.',
  {
    w1: W.bars,
    l1: 0.8,
    bars: '058 856 345',
    w2: W.reedTab,
    l2: 0.15,
    attack: 0.002,
    release: 0.04,
    perc: 0.35,
    percH: 3,
    percT: 0.35,
    click: 0.22,
    vel: 0.15,
  },
  { ar: 'أورغ شعبي', rev: 0.14, cho: 0.1, dly: 0.12 },
);
V(
  'org_khaliji',
  'Orgue Khaliji',
  'orgue',
  'Timbre fin et large des claviers du Golfe.',
  {
    w1: W.thin,
    l1: 0.5,
    w2: W.string,
    d2: 8,
    l2: 0.42,
    w3: W.flute,
    s3: 12,
    l3: 0.25,
    attack: 0.006,
    release: 0.1,
    cutoff: 5200,
    vib: 8,
    vibRate: 5.9,
    vibDelay: 0.15,
    vibFade: 0.2,
    vel: 0.3,
  },
  { ar: 'أورغ خليجي', rev: 0.26, cho: 0.35, dly: 0.14 },
);
V(
  'org_rai',
  'Orgue Raï',
  'orgue',
  'Anches désaccordées des synthés d’Oran.',
  {
    w1: W.reed,
    l1: 0.5,
    w2: W.reed,
    d2: 14,
    l2: 0.45,
    w3: W.square,
    s3: 12,
    l3: 0.12,
    attack: 0.006,
    release: 0.06,
    cutoff: 5600,
    reso: 0.15,
    vib: 7,
    vibRate: 6,
    vibDelay: 0.2,
    vibFade: 0.2,
    vel: 0.25,
  },
  { ar: 'أورغ راي', rev: 0.18, cho: 0.15, dly: 0.18 },
);
V(
  'org_zaffa',
  'Orgue Zaffa',
  'orgue',
  'Grand jeu pour les entrées et les refrains.',
  { w1: W.bars, l1: 0.75, bars: '788 888 678', w2: W.string, l2: 0.18, d2: 6, attack: 0.004, release: 0.07, vel: 0.15 },
  { ar: 'أورغ زفة', rev: 0.3, cho: 0.35 },
);
V(
  'org_rotary',
  'Orgue Rotary',
  'orgue',
  'Roue phonique, percussion et cabine tournante.',
  { w1: W.bars, l1: 0.95, bars: '888 000 000', attack: 0.002, release: 0.05, perc: 0.4, percH: 3, percT: 0.45, click: 0.3, vel: 0.1 },
  { ar: 'أورغ روتاري', rev: 0.16, rotary: true },
);
V(
  'org_solo',
  'Orgue Solo',
  'orgue',
  'Une note à la fois, glissée : phrases au quart de ton.',
  {
    w1: W.reedTab,
    l1: 0.5,
    w2: W.flute,
    s2: -12,
    l2: 0.45,
    w3: W.flute,
    s3: 12,
    l3: 0.18,
    attack: 0.006,
    release: 0.06,
    cutoff: 6000,
    mono: 1,
    glide: 0.055,
    vib: 12,
    vibRate: 6.1,
    vibDelay: 0.12,
    vibFade: 0.2,
    vel: 0.2,
  },
  { ar: 'أورغ صولو', rev: 0.22, dly: 0.18 },
);
// ----- basses et bourdon -----
V(
  'contrebasse',
  'Contrebasse',
  'basse',
  'Contrebasse pincée enregistrée, VSCO 2 CE (CC0).',
  { decay: 0, release: 0.16, vel: 0.75, cutoff: 5000 },
  { pack: 'contrebasse', ar: 'كونترباص', rev: 0.08 },
);
V(
  'basse',
  'Basse électrique',
  'basse',
  'Basse aux doigts enregistrée, FluidR3 (MIT).',
  { decay: 0, release: 0.08, vel: 0.75 },
  { pack: 'basse', ar: 'باص', rev: 0.04 },
);
V(
  'basse_syn',
  'Basse synthé',
  'basse',
  'Basse ronde des productions modernes.',
  {
    w1: W.saw,
    l1: 0.5,
    w2: W.square,
    s2: -12,
    l2: 0.35,
    w3: W.sine,
    l3: 0.4,
    attack: 0.003,
    decay: 1.2,
    sustain: 0.55,
    release: 0.07,
    cutoff: 320,
    reso: 0.2,
    track: 0.5,
    envCut: 2.2,
    velCut: 0.8,
    fDecay: 0.28,
    fSustain: 0.15,
    vel: 0.6,
    poles: 4,
  },
  { ar: 'باص سنث', rev: 0.03 },
);
V(
  'bourdon',
  'Bourdon',
  'cordes',
  'Tenue continue pour improviser un taqsim.',
  {
    w1: W.string,
    l1: 0.3,
    w2: W.flute,
    l2: 0.5,
    d2: 3,
    w3: W.reed,
    s3: 0,
    d3: -4,
    l3: 0.16,
    attack: 1.1,
    release: 1.6,
    cutoff: 1500,
    track: 0.3,
    uni: 3,
    uniDet: 5,
    uniWidth: 0.7,
    trem: 0.1,
    tremR: 0.23,
    vel: 0.4,
  },
  { ar: 'قرار', rev: 0.45, cho: 0.15 },
);
export const VOICES: readonly Voice[] = list;
export const voice = (id: string): Voice => list.find((v) => v.id === id) ?? list[1];
export const voiceByN = (n: number): Voice | undefined => list.find((v) => v.n === n);
/** Premier numéro réservé aux banques SoundFont importées. */
export const USER_FIRST = 200;
export function addUserVoices(names: string[], first: number, bank: string): Voice[] {
  const made = names.map((fr, i): Voice => ({
    id: `sf:${bank}:${i}`,
    n: first + i,
    fr: fr.trim() || 'Son ' + (i + 1),
    family: 'perso',
    origin: 'importé',
    about: 'Banque SoundFont importée : ' + bank,
    p: [],
    rev: 0.18,
    cho: 0,
    dly: 0,
  }));
  for (const v of made) {
    const i = list.findIndex((x) => x.id === v.id);
    if (i >= 0) list[i] = v;
    else list.push(v);
  }
  return made;
}
export function removeUserVoices(bank: string) {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].id.startsWith(`sf:${bank}:`)) list.splice(i, 1);
}

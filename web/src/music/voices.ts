/* Les voix de MyOrgue. Le numéro d'une voix est sa place dans la liste : ne jamais réordonner, ajouter à la fin.
   pack : enregistrements ou notes modélisées (public/bank) ; sans pack : synthèse en temps réel. */
import * as O from '../engine/ops.ts';
import gains from './gains.json' with { type: 'json' };
export type Family = 'oriental' | 'orgue' | 'clavier' | 'guitare' | 'cordes' | 'vent' | 'synthe' | 'basse' | 'rythme' | 'perso';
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
  { id: 'guitare', fr: 'Guitares', ar: 'جيتار' },
  { id: 'cordes', fr: 'Cordes et voix', ar: 'وتريات' },
  { id: 'vent', fr: 'Vents et cuivres', ar: 'هوائيات' },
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
const PL = { pluck: 1, decay: 0 };

V(
  'percussions',
  'Percussions',
  'rythme',
  'Darbouka, dohola, riq, bendir, mazhar, tabl, qraqeb, mains, congas, bongos, timbales, claves : frappes enregistrées (FreePats, VCSL, Virtuosity Drums, CC0 ; P. J. Cohen, musicbrain, Metzik, CC BY 4.0).',
  { type: 9, gain: 2, vel: 0.9, release: 0.4 },
  { pack: 'percussions', rev: 0.1 },
);
// ----- instruments orientaux -----
V(
  'oud',
  'Oud',
  'oriental',
  'Cordes de nylon enregistrées au plectre (Meta Open Sound, CC0), doublées comme un choeur d’oud ; caisse et extinction réglées sur trois ouds mesurés. Aucun oud entier, note par note, n’existe sous licence libre.',
  { ...PL, release: 0.16, vel: 0.72 },
  { pack: 'oud', ar: 'عود', rev: 0.14 },
);
V(
  'qanun',
  'Qanun',
  'oriental',
  'Qanun enregistré note par note (Barış Bozkurt, CC0).',
  { ...PL, release: 0.5, vel: 0.7 },
  { pack: 'qanun', ar: 'قانون', rev: 0.16 },
);
V(
  'nay',
  'Nay arabe',
  'oriental',
  'Nay enregistré (avnonsen, CC0 ; ajaysm, CC BY 4.0).',
  { attack: 0.03, release: 0.12, vel: 0.5, vib: 7, vibRate: 5.1, vibDelay: 0.28, vibFade: 0.5, mono: 1, glide: 0.045, scoop: -0.5, scoopT: 0.035 },
  { pack: 'nay', ar: 'ناي', rev: 0.24, dly: 0.05 },
);
V(
  'ney',
  'Ney turc',
  'oriental',
  'Le même nay enregistré, joué plus grave et plus lié.',
  { attack: 0.06, release: 0.2, vel: 0.5, vib: 10, vibRate: 4.6, vibDelay: 0.35, vibFade: 0.7, mono: 1, glide: 0.07, scoop: -0.8, scoopT: 0.05, cutoff: 5200 },
  { pack: 'nay', ar: 'ناي تركي', rev: 0.3, dly: 0.05 },
);
V(
  'violon',
  'Violon oriental',
  'oriental',
  'Violon solo enregistré, VSCO 2 CE (CC0), joué lié avec portamento.',
  { attack: 0.012, release: 0.16, vel: 0.55, mono: 1, glide: 0.055, scoop: -0.35, scoopT: 0.03 },
  { pack: 'violon', ar: 'كمان', rev: 0.28 },
);
V(
  'kamanja',
  'Kamanja',
  'oriental',
  'Violon enregistré (VSCO 2 CE, CC0), timbre serré de la kamanja tenue à la verticale, comme au Maghreb.',
  { attack: 0.014, release: 0.16, vel: 0.55, mono: 1, glide: 0.07, scoop: -0.5, scoopT: 0.04 },
  { pack: 'kamanja', ar: 'كمنجة', rev: 0.24 },
);
V(
  'mizmar',
  'Mizmar',
  'oriental',
  'Chalumeau à anche double enregistré (cornemuse de R. Dubois, FreePats, CC0), deux instruments à l’unisson.',
  { attack: 0.008, release: 0.05, vel: 0.35, vib: 6, vibRate: 5.6, vibDelay: 0.2, vibFade: 0.4, mono: 1, glide: 0.03, scoop: -0.7, scoopT: 0.025 },
  { pack: 'mizmar', ar: 'مزمار', rev: 0.12 },
);
V(
  'zurna',
  'Zurna',
  'oriental',
  'Même chalumeau enregistré, joué seul, plus brillant.',
  { attack: 0.006, release: 0.05, vel: 0.35, vib: 7, vibRate: 6, vibDelay: 0.2, vibFade: 0.4, mono: 1, glide: 0.025, scoop: -0.6, scoopT: 0.02 },
  { pack: 'zurna', ar: 'زورنا', rev: 0.12 },
);
V(
  'accordeon',
  'Accordéon oriental',
  'oriental',
  'Accordéon enregistré à l’Ircam (TinySOL, CC BY 4.0), deux anches légèrement désaccordées.',
  { attack: 0.006, release: 0.07, vel: 0.5 },
  { pack: 'accordeon', ar: 'أكورديون', rev: 0.12 },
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
  'Cordes d’acier enregistrées (Meta Open Sound, CC0), doublées en choeurs ; caisse de petit luth.',
  { ...PL, release: 0.14, vel: 0.7 },
  { pack: 'buzuq', ar: 'بزق', rev: 0.12 },
);
V(
  'saz',
  'Saz',
  'oriental',
  'Cordes d’acier enregistrées (Meta Open Sound, CC0), corde d’octave dans le grave.',
  { ...PL, release: 0.16, vel: 0.7 },
  { pack: 'saz', ar: 'ساز', rev: 0.12 },
);
V(
  'mezoued',
  'Mezoued',
  'oriental',
  'Deux chalumeaux de cornemuse enregistrés presque à l’unisson (FreePats, CC0), jeu continu.',
  { attack: 0.004, release: 0.03, vel: 0.05, vib: 3, vibRate: 5.8, vibDelay: 0.3, vibFade: 0.4, mono: 1, glide: 0.012, scoop: -0.4, scoopT: 0.015 },
  { pack: 'mezoued', ar: 'مزود', rev: 0.08 },
);
V(
  'firqa',
  'Violons de l’orchestre',
  'cordes',
  'Pupitre de violons enregistré (VSCO 2 CE, CC0), jeu lié à l’unisson.',
  { attack: 0.016, release: 0.16, vel: 0.55, mono: 1, glide: 0.05, scoop: -0.25, scoopT: 0.04 },
  { pack: 'firqa', ar: 'كمنجات الفرقة', rev: 0.2 },
);
// ----- claviers -----
V(
  'piano',
  'Grand piano',
  'clavier',
  'Yamaha C5 enregistré (Salamander, Alexander Holm, CC BY 3.0), quatre intensités.',
  { decay: 0, release: 0.2, vel: 0.85 },
  { pack: 'piano', ar: 'بيانو كبير', rev: 0.1 },
);
V(
  'droit',
  'Piano acoustique',
  'clavier',
  'Piano droit Knight enregistré (VCSL, CC0).',
  { decay: 0, release: 0.2, vel: 0.85, velCut: 1, cutoff: 15000 },
  { pack: 'droit', ar: 'بيانو', rev: 0.08 },
);
V(
  'rhodes',
  'Piano électrique',
  'clavier',
  'Rhodes Mark I enregistré (Jeff Learman, CC BY 4.0), trois intensités.',
  { decay: 0, release: 0.14, vel: 0.8 },
  { pack: 'rhodes', ar: 'بيانو كهربائي', rev: 0.1, cho: 0.2 },
);
V(
  'guitare',
  'Guitare nylon',
  'guitare',
  'Guitare classique enregistrée en studio, aux doigts puis au plectre (Meta Open Sound, CC0).',
  { ...PL, release: 0.14, vel: 0.75 },
  { pack: 'guitare', ar: 'جيتار', rev: 0.1 },
);
// ----- cordes, voix, vents -----
V(
  'cordes',
  'Ensemble de cordes',
  'cordes',
  'Violoncelles, altos et violons enregistrés (VSCO 2 CE, CC0).',
  { attack: 0.03, release: 0.26, vel: 0.6 },
  { pack: 'cordes', ar: 'وتريات', rev: 0.2 },
);
V(
  'choeur',
  'Choeurs',
  'cordes',
  'Choeur mixte enregistré (FluidR3, MIT).',
  { attack: 0.04, release: 0.4, vel: 0.5 },
  { pack: 'choeur', ar: 'كورال', rev: 0.26 },
);
V(
  'flute',
  'Flûte',
  'vent',
  'Flûte traversière enregistrée à l’Ircam (TinySOL, CC BY 4.0).',
  { attack: 0.012, release: 0.09, vel: 0.55, vib: 5, vibRate: 5, vibDelay: 0.3, vibFade: 0.5, mono: 1, glide: 0.03 },
  { pack: 'flute', ar: 'فلوت', rev: 0.2 },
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
  'Contrebasse pincée enregistrée (Karoryfer, CC0), deux forces, deux prises par note.',
  { decay: 0, release: 0.12, vel: 0.75 },
  { pack: 'contrebasse', ar: 'كونترباص', rev: 0.03 },
);
V(
  'basse',
  'Basse électrique',
  'basse',
  'Basse jouée aux doigts, enregistrée en studio (Meta Open Sound, CC0), passée dans un ampli.',
  { decay: 0, release: 0.06, vel: 0.7 },
  { pack: 'basse', ar: 'باص', rev: 0.01 },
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
// ----- version 3 : ajoutées à la fin, les numéros déjà enregistrés dans les morceaux ne changent pas -----
V(
  'kit_studio',
  'Batterie studio',
  'rythme',
  'Yamaha Recording Custom enregistrée à plusieurs micros (Naked Drums, Wilkinson Audio, CC BY 4.0).',
  { type: 9, gain: 2, vel: 0.9, release: 0.4 },
  { pack: 'kit_studio', rev: 0.12 },
);
V(
  'kit_rock',
  'Batterie rock',
  'rythme',
  'La même batterie, micros d’ambiance ouverts (Naked Drums, Wilkinson Audio, CC BY 4.0).',
  { type: 9, gain: 2, vel: 0.88, release: 0.4 },
  { pack: 'kit_rock', rev: 0.15 },
);
V(
  'kit_danse',
  'Batterie danse',
  'rythme',
  'Grosse caisse courte, caisse claire doublée de vraies mains (Naked Drums, CC BY 4.0 ; Body Percussion, CC0).',
  { type: 9, gain: 2, vel: 0.85, release: 0.4 },
  { pack: 'kit_danse', rev: 0.1 },
);
V(
  'kit_jazz',
  'Batterie jazz',
  'rythme',
  'Batterie de jazz enregistrée (Virtuosity Drums, Versilian Studios et Karoryfer, CC0).',
  { type: 9, gain: 2, vel: 0.92, release: 0.4 },
  { pack: 'kit_jazz', rev: 0.16 },
);
V(
  'kit_balais',
  'Batterie aux balais',
  'rythme',
  'Caisse claire aux balais (Swirly Drums, Karoryfer, CC0) et batterie de jazz (Virtuosity Drums, CC0).',
  { type: 9, gain: 2, vel: 0.92, release: 0.4 },
  { pack: 'kit_balais', rev: 0.16 },
);
V(
  'guitare_folk',
  'Guitare folk',
  'guitare',
  'Guitare à cordes d’acier enregistrée en studio, trois forces (Meta Open Sound, CC0).',
  { ...PL, release: 0.12, vel: 0.75 },
  { pack: 'guitare_folk', ar: 'جيتار فولك', rev: 0.1 },
);
V(
  'guitare_claire',
  'Guitare électrique claire',
  'guitare',
  'Guitare électrique enregistrée en direct, passée dans un ampli propre (Karoryfer, CC0).',
  { ...PL, release: 0.08, vel: 0.75 },
  { pack: 'guitare_claire', ar: 'جيتار كهربائي', rev: 0.1, cho: 0.12 },
);
V(
  'guitare_etouffee',
  'Guitare étouffée',
  'guitare',
  'Cordes étouffées de la paume, quatre prises par note (Karoryfer, CC0).',
  { ...PL, release: 0.05, vel: 0.7 },
  { pack: 'guitare_etouffee', ar: 'جيتار مكتوم', rev: 0.09 },
);
V(
  'guitare_saturee',
  'Guitare saturée',
  'guitare',
  'Guitare électrique saturée enregistrée note par note (FreePats, CC0).',
  { ...PL, release: 0.07, vel: 0.45 },
  { pack: 'guitare_saturee', ar: 'جيتار روك', rev: 0.08 },
);
V(
  'guitare_rock',
  'Guitare rock étouffée',
  'guitare',
  'Cordes étouffées passées dans un ampli saturé (Karoryfer, CC0).',
  { ...PL, release: 0.05, vel: 0.5 },
  { pack: 'guitare_rock', ar: 'جيتار روك مكتوم', rev: 0.05 },
);
V(
  'basse_mediator',
  'Basse au médiator',
  'basse',
  'Basse jouée au médiator, enregistrée en studio (Meta Open Sound, CC0).',
  { decay: 0, release: 0.05, vel: 0.65 },
  { pack: 'basse_mediator', ar: 'باص بالريشة', rev: 0.01 },
);
V(
  'basse_ronde',
  'Basse ronde',
  'basse',
  'Basse au son mat des années 60 (Meta Open Sound, CC0).',
  { decay: 0, release: 0.07, vel: 0.7 },
  { pack: 'basse_ronde', ar: 'باص دافئ', rev: 0.02 },
);
V(
  'guembri',
  'Guembri',
  'basse',
  'Grande lyre basse pincée aux doigts (Horse Pulse, Karoryfer, CC0), jouée une neuvième plus bas : le son sourd et court du guembri.',
  { decay: 0, release: 0.1, vel: 0.7 },
  { pack: 'guembri', ar: 'كمبري', rev: 0.03 },
);
V(
  'vibraphone',
  'Vibraphone',
  'clavier',
  'Vibraphone enregistré, mailloches dures (VCSL, CC0).',
  { decay: 0, release: 0.35, vel: 0.8, trem: 0.14, tremR: 5 },
  { pack: 'vibraphone', ar: 'فيبرافون', rev: 0.16 },
);
V(
  'banjo',
  'Banjo',
  'guitare',
  'Banjo enregistré (Ganjo, CC0).',
  { ...PL, release: 0.12, vel: 0.7 },
  { pack: 'banjo', ar: 'بانجو', rev: 0.08 },
);
V(
  'harmonica',
  'Harmonica',
  'vent',
  'Hohner Special 20 enregistré (VCSL, CC0).',
  { attack: 0.01, release: 0.07, vel: 0.5, mono: 1, glide: 0.03, scoop: -0.6, scoopT: 0.04 },
  { pack: 'harmonica', ar: 'هارمونيكا', rev: 0.14 },
);
V(
  'mandole',
  'Mandole algérien',
  'oriental',
  'Cordes d’acier enregistrées (Meta Open Sound, CC0), doublées en choeurs graves : l’instrument du chaâbi d’Alger.',
  { ...PL, release: 0.16, vel: 0.72 },
  { pack: 'mandole', ar: 'مندول', rev: 0.1 },
);
V(
  'ghaita',
  'Ghaita',
  'oriental',
  'Deux chalumeaux à anche double enregistrés, joués ensemble comme au Maghreb (FreePats, CC0).',
  { attack: 0.006, release: 0.04, vel: 0.3, vib: 5, vibRate: 5.8, vibDelay: 0.25, vibFade: 0.4, mono: 1, glide: 0.02, scoop: -0.6, scoopT: 0.02 },
  { pack: 'ghaita', ar: 'غيطة', rev: 0.1 },
);
V(
  'cordes_courtes',
  'Cordes détachées',
  'cordes',
  'Coups d’archet courts enregistrés, deux prises par note (VSCO 2 CE, CC0).',
  { decay: 0, release: 0.12, vel: 0.65 },
  { pack: 'cordes_courtes', ar: 'وتريات قصيرة', rev: 0.18 },
);
V(
  'cordes_pincees',
  'Cordes pincées',
  'cordes',
  'Pizzicatos d’orchestre enregistrés (VSCO 2 CE, CC0).',
  { decay: 0, release: 0.2, vel: 0.7 },
  { pack: 'cordes_pincees', ar: 'بيتزيكاتو', rev: 0.18 },
);
V(
  'accordeon_sec',
  'Accordéon de concert',
  'vent',
  'Accordéon enregistré à l’Ircam (TinySOL, CC BY 4.0), deux registres sans trémolo : tango, valse.',
  { attack: 0.005, release: 0.06, vel: 0.55 },
  { pack: 'accordeon_sec', ar: 'أكورديون كلاسيكي', rev: 0.12 },
);
V(
  'trompette',
  'Trompette',
  'vent',
  'Trompette enregistrée à l’Ircam (TinySOL, CC BY 4.0), deux nuances.',
  { attack: 0.008, release: 0.07, vel: 0.6, vib: 5, vibRate: 5.2, vibDelay: 0.35, vibFade: 0.4, mono: 1, glide: 0.025, scoop: -0.3, scoopT: 0.03 },
  { pack: 'trompette', ar: 'ترومبيت', rev: 0.18 },
);
V(
  'trombone',
  'Trombone',
  'vent',
  'Trombone enregistré à l’Ircam (TinySOL, CC BY 4.0), deux nuances.',
  { attack: 0.01, release: 0.08, vel: 0.6, mono: 1, glide: 0.04 },
  { pack: 'trombone', ar: 'ترومبون', rev: 0.18 },
);
V(
  'saxophone',
  'Saxophone alto',
  'vent',
  'Saxophone alto enregistré à l’Ircam (TinySOL, CC BY 4.0), deux nuances.',
  { attack: 0.01, release: 0.08, vel: 0.6, vib: 9, vibRate: 5, vibDelay: 0.3, vibFade: 0.5, mono: 1, glide: 0.035, scoop: -0.5, scoopT: 0.04 },
  { pack: 'saxophone', ar: 'ساكسفون', rev: 0.18 },
);
V(
  'saxo_tenor',
  'Saxophone ténor',
  'vent',
  'Saxophone ténor enregistré avec vibrato (VCSL, CC0).',
  { attack: 0.01, release: 0.09, vel: 0.6, mono: 1, glide: 0.035, scoop: -0.5, scoopT: 0.04 },
  { pack: 'saxo_tenor', ar: 'ساكسفون تينور', rev: 0.18 },
);
V(
  'clarinette',
  'Clarinette',
  'vent',
  'Clarinette enregistrée à l’Ircam (TinySOL, CC BY 4.0), deux nuances.',
  { attack: 0.012, release: 0.07, vel: 0.6, vib: 4, vibRate: 5, vibDelay: 0.35, vibFade: 0.5, mono: 1, glide: 0.03 },
  { pack: 'clarinette', ar: 'كلارينيت', rev: 0.18 },
);
V(
  'cuivres',
  'Section de cuivres',
  'vent',
  'Deux trompettes, saxophone et trombone enregistrés à l’Ircam (TinySOL, CC BY 4.0), réunis en pupitre.',
  { attack: 0.01, release: 0.08, vel: 0.65 },
  { pack: 'cuivres', ar: 'نحاسيات', rev: 0.14 },
);
V(
  'cuivres_courts',
  'Cuivres piqués',
  'vent',
  'Le même pupitre en notes brèves.',
  { decay: 0, release: 0.06, vel: 0.65 },
  { pack: 'cuivres_courts', ar: 'نحاسيات قصيرة', rev: 0.14 },
);
V(
  'tuba',
  'Tuba',
  'basse',
  'Tuba basse enregistré à l’Ircam (TinySOL, CC BY 4.0), deux nuances : la basse des fanfares.',
  { attack: 0.008, release: 0.07, vel: 0.6, mono: 1 },
  { pack: 'tuba', ar: 'توبا', rev: 0.14 },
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

/* Orchestration des rythmes orientaux. À partir des frappes d'un rythme, écrit quinze sections : intros 1 à 3, variations A à D, quatre relances, break, fins 1 à 3.
   Règles suivies : la basse s'appuie sur les doums, les accords répondent sur les taks, chaque instrument joue des notes brèves et laisse de la place,
   aucune nappe et aucune tenue de fond. Les frappes viennent de la source citée par le rythme ; l'accompagnement placé autour est original. */
import { KITS, type Region, type Sec, type Source, type Style, type Track, type Voicing } from '../compile.ts';
export interface Variante {
  id: string;
  fr: string;
  ar?: string;
  /** Frappes, une ou plusieurs mesures. */
  f: string;
  /** Autres lignes de percussion, à la place de celles du rythme. */
  plus?: string;
  jeu?: Jeu;
}
/** Un tambour et sa mesure : base, ornée, riche, dernière mesure d'une phrase. « entree » : variation où il commence à jouer. */
export type Tambour = [kit: string, entree: 'A' | 'B' | 'C' | 'D', base: string, ornee: string, riche: string, fin: string];
/** Percussions écrites frappe par frappe : le premier tambour mène, chacun garde sa ligne d'une section à l'autre. */
export interface Jeu {
  tambours: Tambour[];
  /** Quatre relances du premier tambour, de la plus courte à la plus longue. */
  relances: [string, string, string, string];
}
export interface Recette {
  id: string;
  fr: string;
  ar: string;
  region: Region;
  meter: string;
  num: number;
  beat: number;
  steps: number;
  bpm: [number, number, number];
  src: Source;
  about: string;
  maqam: string;
  ens: keyof typeof ENSEMBLES;
  f: string;
  kit?: string;
  /** « cl ..X...X. » ou « C: cl ..X...X. » pour entrer plus tard. Une ligne par percussion. */
  plus?: string;
  swing?: number;
  light?: string;
  vars?: Variante[];
  phr?: Partial<Record<Sec, string>>;
  /** Percussions écrites à la main, section par section ; elles remplacent celles que l'orchestre écrirait. */
  main?: Partial<Record<Sec, string>>;
  jeu?: Jeu;
}
type Basse = 'ronde' | 'appui' | 'pop' | 'marche' | 'guembri' | 'sourde';
type Accords = 'taks' | 'contre' | 'gratte' | 'arpege' | 'plaque' | 'qanun';
type Riff = 'pedale' | 'danse' | 'golfe' | 'octaves';
type Air = 'tarab' | 'fete' | 'golfe' | 'chant' | 'maghreb';
interface Ensemble {
  prog: Partial<Record<Track, string>>;
  ots: string[];
  /** Percussion principale, celle qui tient le temps, percussion grave, métaux de la variation D. */
  kit: string;
  temps?: string;
  bas?: string;
  metal?: string;
  /** Second tambour de la variation D, qui répond dans les silences du premier. */
  second?: string;
  /** Batterie d'accompagnement : son du kit et manière de jouer. */
  batterie?: 'leger' | 'pop' | 'danse';
  son?: string;
  bs?: Basse;
  ch?: Accords;
  pn?: Accords;
  ou?: Riff;
  st?: boolean;
  ld?: boolean;
  air: Air;
  voic?: Partial<Record<Track, Voicing>>;
  floor?: Partial<Record<Track, number>>;
  vol?: Partial<Record<Track, number>>;
  /** Basse et accords gardent la même manière dans toutes les variations. */
  fixe?: true;
}
const E = <T extends Record<string, Ensemble>>(x: T): T => x;
export const ENSEMBLES = E({
  tarab: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'firqa', lead: 'nay', chords: 'qanun' }, ots: ['violon', 'oud', 'nay', 'org_cairo'], kit: 'tb', temps: 'rq', bas: 'do', metal: 'sg', bs: 'ronde', ch: 'qanun', ou: 'pedale', st: true, ld: true, air: 'tarab', floor: { strings: 60, chords: 62 } },
  takht: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon', lead: 'nay', chords: 'qanun' }, ots: ['oud', 'qanun', 'nay', 'violon'], kit: 'tb', temps: 'rq', bas: 'df', bs: 'ronde', ch: 'qanun', ou: 'octaves', st: true, ld: true, second: 'df', air: 'tarab', floor: { strings: 60, chords: 62 } },
  danse: { prog: { bass: 'basse', oud: 'qanun', strings: 'firqa', lead: 'nay', chords: 'accordeon' }, ots: ['accordeon', 'org_cairo', 'violon', 'mizmar'], kit: 'tb', temps: 'rq', bas: 'do', metal: 'sg', bs: 'appui', ch: 'taks', ou: 'danse', st: true, ld: true, air: 'fete', floor: { oud: 60, strings: 60 } },
  dabke: { prog: { bass: 'basse_mediator', oud: 'buzuq', lead: 'zurna', chords: 'accordeon' }, ots: ['zurna', 'org_chaabi', 'buzuq', 'mizmar'], kit: 'tb', temps: 'cl', bas: 'tl', batterie: 'danse', son: 'kit_danse', bs: 'marche', ch: 'contre', ou: 'danse', ld: true, air: 'fete', floor: { oud: 55, lead: 65 } },
  rahbani: { prog: { bass: 'contrebasse', oud: 'buzuq', strings: 'cordes_courtes', lead: 'nay', chords: 'accordeon', piano: 'piano' }, ots: ['buzuq', 'nay', 'violon', 'piano'], kit: 'tb', temps: 'rq', bas: 'do', bs: 'ronde', ch: 'taks', pn: 'plaque', ou: 'octaves', st: true, ld: true, air: 'chant', floor: { oud: 55, strings: 60 } },
  liban: { prog: { bass: 'basse', oud: 'buzuq', strings: 'firqa', lead: 'accordeon', chords: 'guitare_folk', piano: 'piano' }, ots: ['org_cairo', 'buzuq', 'violon', 'piano'], kit: 'tb', temps: 'sh', batterie: 'pop', son: 'kit_studio', bs: 'pop', ch: 'gratte', pn: 'plaque', ou: 'danse', st: true, ld: true, air: 'chant', voic: { chords: 'guitare' }, floor: { chords: 40, oud: 55, strings: 60 } },
  saidi: { prog: { bass: 'basse_ronde', oud: 'oud', strings: 'kamanja', lead: 'mizmar', chords: 'accordeon' }, ots: ['mizmar', 'kamanja', 'org_chaabi', 'oud'], kit: 'tb', temps: 'rq', bas: 'tl', metal: 'sg', bs: 'appui', ch: 'contre', ou: 'pedale', st: true, ld: true, air: 'fete', floor: { strings: 60, lead: 65 } },
  nubie: { prog: { bass: 'basse_ronde', oud: 'oud', lead: 'flute', chords: 'guitare' }, ots: ['oud', 'flute', 'org_rotary', 'guitare'], kit: 'df', temps: 'cl', bas: 'tl', bs: 'guembri', ch: 'gratte', ou: 'danse', ld: true, second: 'tb', air: 'fete', voic: { chords: 'guitare' }, floor: { chords: 40 } },
  chaabi: { prog: { bass: 'basse', oud: 'qanun', strings: 'firqa', lead: 'mizmar', chords: 'accordeon', piano: 'guitare_claire' }, ots: ['org_chaabi', 'accordeon', 'mizmar', 'violon'], kit: 'tb', temps: 'rq', batterie: 'danse', son: 'kit_danse', bs: 'pop', ch: 'contre', pn: 'taks', ou: 'danse', st: true, ld: true, air: 'fete', voic: { piano: 'guitare' }, floor: { oud: 60, piano: 45, strings: 60, lead: 65 } },
  khaliji: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'firqa', lead: 'violon', chords: 'qanun' }, ots: ['oud', 'violon', 'org_khaliji', 'nay'], kit: 'tr', temps: 'cl', bas: 'bh', bs: 'appui', ch: 'qanun', ou: 'golfe', st: true, ld: true, second: 'mr', air: 'golfe', floor: { strings: 60, chords: 62 } },
  golfe: { prog: { bass: 'basse', oud: 'oud', strings: 'cordes_courtes', lead: 'violon', chords: 'guitare', piano: 'piano' }, ots: ['org_khaliji', 'oud', 'violon', 'piano'], kit: 'tb', temps: 'cl', bas: 'bh', batterie: 'pop', son: 'kit_studio', bs: 'pop', ch: 'gratte', pn: 'plaque', ou: 'golfe', st: true, ld: true, air: 'golfe', voic: { chords: 'guitare' }, floor: { chords: 40, strings: 60 } },
  choeur: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon' }, ots: ['oud', 'violon', 'nay', 'org_khaliji'], kit: 'tr', temps: 'cl', bas: 'bh', bs: 'sourde', ou: 'golfe', st: true, second: 'mr', air: 'golfe', floor: { strings: 60 } },
  mer: { prog: { bass: 'contrebasse', oud: 'oud', lead: 'zurna' }, ots: ['zurna', 'mizmar', 'oud', 'org_khaliji'], kit: 'bh', temps: 'cl', bs: 'sourde', ou: 'golfe', ld: true, second: 'sg', air: 'golfe', floor: { lead: 65 } },
  habban: { prog: { bass: 'contrebasse', oud: 'oud', lead: 'mezoued' }, ots: ['mezoued', 'zurna', 'oud', 'org_khaliji'], kit: 'bh', temps: 'cl', bs: 'sourde', ou: 'golfe', ld: true, second: 'mr', air: 'golfe', floor: { lead: 65 } },
  mezoued: { prog: { bass: 'basse', lead: 'mezoued', chords: 'accordeon' }, ots: ['mezoued', 'org_chaabi', 'kamanja', 'accordeon'], kit: 'dt', bas: 'bn', bs: 'ronde', ch: 'taks', ld: true, fixe: true, air: 'maghreb', floor: { lead: 65 } },
  malouf: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'kamanja', lead: 'nay', chords: 'qanun' }, ots: ['oud', 'kamanja', 'nay', 'qanun'], kit: 'dt', bas: 'nq', bs: 'ronde', ch: 'qanun', ou: 'octaves', st: true, ld: true, fixe: true, air: 'maghreb', floor: { strings: 60, chords: 62 } },
  soufi: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'kamanja', lead: 'nay' }, ots: ['nay', 'oud', 'kamanja', 'choeur'], kit: 'bn', temps: 'cl', bas: 'df', bs: 'sourde', ou: 'octaves', st: true, ld: true, second: 'nq', air: 'maghreb', floor: { strings: 60 } },
  bolero: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon', lead: 'nay', chords: 'guitare', piano: 'accordeon' }, ots: ['oud', 'violon', 'guitare', 'accordeon'], kit: 'tb', temps: 'mc', bs: 'ronde', ch: 'arpege', pn: 'taks', ou: 'octaves', st: true, ld: true, second: 'bg', air: 'tarab', voic: { chords: 'guitare' }, floor: { chords: 40, strings: 60 } },
  valse: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'firqa', lead: 'nay', chords: 'accordeon', piano: 'piano' }, ots: ['violon', 'accordeon', 'piano', 'nay'], kit: 'tb', temps: 'rq', bs: 'ronde', ch: 'contre', pn: 'plaque', ou: 'octaves', st: true, ld: true, air: 'chant', floor: { strings: 60 } },
  rai: { prog: { bass: 'basse', oud: 'guitare_claire', strings: 'violon', lead: 'accordeon', chords: 'guitare_claire', piano: 'piano' }, ots: ['org_rai', 'accordeon', 'trompette', 'violon'], kit: 'tb', temps: 'cl', batterie: 'danse', son: 'kit_danse', bs: 'pop', ch: 'gratte', pn: 'plaque', ou: 'danse', st: true, ld: true, air: 'maghreb', voic: { chords: 'guitare' }, floor: { chords: 45, oud: 52, strings: 60 } },
  libye: { prog: { bass: 'basse', oud: 'oud', lead: 'accordeon', chords: 'guitare_claire' }, ots: ['accordeon', 'org_chaabi', 'zurna', 'mezoued'], kit: 'dt', bas: 'bn', bs: 'pop', ch: 'gratte', ou: 'octaves', ld: true, fixe: true, air: 'fete', voic: { chords: 'guitare' }, floor: { chords: 45, lead: 62 } },
  /* Autres formations : chaque rythme proche d'un autre reçoit la sienne, avec ses instruments et sa manière de jouer. */
  tarab_guitare: { prog: { bass: 'contrebasse', oud: 'qanun', strings: 'firqa', lead: 'accordeon', chords: 'guitare_claire' }, ots: ['accordeon', 'violon', 'org_cairo', 'guitare_claire'], kit: 'tb', temps: 'rq', bas: 'do', metal: 'sg', bs: 'ronde', ch: 'arpege', ou: 'danse', st: true, ld: true, air: 'chant', voic: { chords: 'guitare' }, floor: { oud: 60, strings: 60, chords: 45, lead: 60 } },
  tarab_oud: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'cordes', lead: 'violon' }, ots: ['oud', 'violon', 'nay', 'qanun'], kit: 'tb', temps: 'rq', bas: 'df', bs: 'ronde', ou: 'octaves', st: true, ld: true, second: 'df', air: 'tarab', floor: { strings: 55, lead: 60 } },
  tarab_danse: { prog: { bass: 'basse', oud: 'oud', strings: 'firqa', lead: 'violon', chords: 'qanun' }, ots: ['violon', 'qanun', 'org_cairo', 'oud'], kit: 'tb', temps: 'rq', bas: 'do', metal: 'sg', bs: 'appui', ch: 'qanun', ou: 'pedale', st: true, ld: true, air: 'fete', floor: { strings: 60, chords: 62, lead: 62 } },
  baladi_sax: { prog: { bass: 'basse_ronde', lead: 'saxophone', chords: 'accordeon' }, ots: ['accordeon', 'saxophone', 'org_chaabi', 'mizmar'], kit: 'tb', temps: 'rq', bas: 'do', metal: 'sg', bs: 'appui', ch: 'taks', ld: true, second: 'df', air: 'fete', floor: { lead: 58 } },
  roman: { prog: { bass: 'basse', oud: 'saz', strings: 'kamanja', lead: 'clarinette', chords: 'accordeon' }, ots: ['clarinette', 'saz', 'kamanja', 'accordeon'], kit: 'tb', temps: 'cl', bas: 'df', bs: 'pop', ch: 'contre', ou: 'danse', st: true, ld: true, second: 'rq', air: 'chant', floor: { oud: 52, strings: 60, lead: 60 } },
  turc: { prog: { bass: 'contrebasse', oud: 'saz', strings: 'kamanja', lead: 'clarinette' }, ots: ['saz', 'clarinette', 'kamanja', 'nay'], kit: 'tb', temps: 'df', bs: 'appui', ou: 'danse', st: true, ld: true, second: 'sg', air: 'chant', floor: { oud: 52, strings: 60, lead: 60 } },
  irak: { prog: { bass: 'contrebasse', oud: 'qanun', strings: 'kamanja', lead: 'nay' }, ots: ['kamanja', 'qanun', 'oud', 'nay'], kit: 'tb', temps: 'rq', bas: 'nq', bs: 'appui', ou: 'danse', st: true, ld: true, second: 'df', air: 'chant', floor: { oud: 60, strings: 60 } },
  takht_riq: { prog: { bass: 'contrebasse', oud: 'qanun', strings: 'kamanja', lead: 'nay' }, ots: ['qanun', 'oud', 'nay', 'kamanja'], kit: 'rq', bas: 'df', bs: 'ronde', ou: 'danse', st: true, ld: true, second: 'tb', air: 'chant', floor: { oud: 60, strings: 60 } },
  takht_daf: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon', lead: 'qanun' }, ots: ['violon', 'oud', 'qanun', 'nay'], kit: 'df', temps: 'rq', bs: 'ronde', ou: 'pedale', st: true, ld: true, second: 'nq', air: 'chant', floor: { strings: 60, lead: 67 } },
  longa: { prog: { bass: 'contrebasse', oud: 'qanun', strings: 'violon', lead: 'accordeon', chords: 'guitare' }, ots: ['violon', 'accordeon', 'qanun', 'oud'], kit: 'tb', temps: 'rq', bs: 'marche', ch: 'contre', ou: 'danse', st: true, ld: true, air: 'chant', voic: { chords: 'guitare' }, floor: { oud: 60, strings: 60, chords: 45, lead: 62 } },
  nawari: { prog: { bass: 'basse', oud: 'buzuq', lead: 'mizmar' }, ots: ['mizmar', 'buzuq', 'org_chaabi', 'zurna'], kit: 'tl', temps: 'cl', bas: 'tb', batterie: 'danse', son: 'kit_danse', bs: 'pop', ou: 'pedale', ld: true, air: 'fete', floor: { oud: 55, lead: 65 } },
  joubi: { prog: { bass: 'basse', strings: 'kamanja', lead: 'ghaita', chords: 'accordeon' }, ots: ['org_chaabi', 'kamanja', 'ghaita', 'accordeon'], kit: 'dt', temps: 'cl', bas: 'tl', batterie: 'leger', son: 'kit_danse', bs: 'pop', ch: 'taks', st: true, ld: true, air: 'maghreb', floor: { strings: 60, lead: 65 } },
  zaffe: { prog: { bass: 'basse_mediator', lead: 'zurna', chords: 'accordeon', strings: 'firqa' }, ots: ['zurna', 'org_zaffa', 'mizmar', 'accordeon'], kit: 'tl', temps: 'mz', bas: 'tb', batterie: 'pop', son: 'kit_rock', bs: 'appui', ch: 'contre', st: true, ld: true, air: 'fete', floor: { strings: 60, lead: 65 } },
  yemen: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon' }, ots: ['oud', 'violon', 'nay', 'mizmar'], kit: 'tr', temps: 'sg', bas: 'mr', bs: 'sourde', ou: 'octaves', st: true, second: 'cl', air: 'golfe', floor: { strings: 60 } },
  hadrami: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'violon', lead: 'flute' }, ots: ['flute', 'oud', 'violon', 'accordeon'], kit: 'mr', temps: 'cl', bas: 'bh', bs: 'appui', ou: 'danse', st: true, ld: true, second: 'tr', air: 'golfe', floor: { strings: 60 } },
  janoub: { prog: { bass: 'contrebasse', oud: 'oud', lead: 'flute' }, ots: ['flute', 'oud', 'mizmar', 'violon'], kit: 'tl', temps: 'cl', bas: 'df', bs: 'sourde', ou: 'danse', ld: true, second: 'tr', air: 'golfe' },
  najd: { prog: { bass: 'contrebasse', oud: 'oud', strings: 'kamanja' }, ots: ['kamanja', 'oud', 'violon', 'nay'], kit: 'tr', temps: 'tr', bas: 'bh', bs: 'sourde', ou: 'pedale', st: true, second: 'cl', air: 'golfe', floor: { strings: 60 } },
  ardah: { prog: { bass: 'contrebasse', oud: 'oud' }, ots: ['oud', 'mizmar', 'violon', 'org_khaliji'], kit: 'bh', temps: 'sg', bas: 'do', bs: 'sourde', ou: 'pedale', second: 'tr', air: 'golfe' },
  bahri: { prog: { bass: 'contrebasse', strings: 'violon', oud: 'oud' }, ots: ['violon', 'oud', 'nay', 'org_khaliji'], kit: 'mr', temps: 'cl', bas: 'bh', bs: 'sourde', ou: 'octaves', st: true, second: 'sg', air: 'golfe', floor: { strings: 60 } },
  rboukh: { prog: { bass: 'basse_mediator', lead: 'mezoued', chords: 'guitare_claire' }, ots: ['mezoued', 'org_chaabi', 'ghaita', 'accordeon'], kit: 'dt', bas: 'bn', bs: 'ronde', ch: 'taks', ld: true, fixe: true, air: 'maghreb', voic: { chords: 'guitare' }, floor: { chords: 45, lead: 65 } },
  zokra: { prog: { bass: 'basse_ronde', lead: 'ghaita' }, ots: ['ghaita', 'mezoued', 'zurna', 'org_chaabi'], kit: 'tl', bas: 'dt', bs: 'ronde', ld: true, fixe: true, air: 'fete', floor: { lead: 65 } },
  bedoui: { prog: { bass: 'contrebasse', lead: 'flute' }, ots: ['flute', 'mezoued', 'kamanja', 'ghaita'], kit: 'bn', bas: 'dt', bs: 'sourde', ld: true, fixe: true, air: 'maghreb' },
  malouf_nouba: { prog: { bass: 'contrebasse', oud: 'qanun', strings: 'violon', lead: 'nay' }, ots: ['violon', 'qanun', 'oud', 'nay'], kit: 'dt', bas: 'nq', bs: 'ronde', ou: 'octaves', st: true, ld: true, fixe: true, air: 'chant', floor: { oud: 60, strings: 60 } },
  issaouia: { prog: { bass: 'contrebasse', lead: 'ghaita' }, ots: ['ghaita', 'nay', 'choeur', 'mezoued'], kit: 'bn', bas: 'tl', bs: 'sourde', ld: true, fixe: true, air: 'maghreb', floor: { lead: 65 } },
});
/* Réponses d'une demi-mesure, en degrés : quatre, trois ou deux croches. Chaque rythme d'une sous-famille reçoit la suivante, jamais la même que son voisin. */
const AIRS: Record<Air, string[]> = {
  tarab: ['5 4 3 2', "1' 7 6 5", '3 4 5 6', '4 3 2 3', "6 5 4 5", '2 3 4 2'],
  fete: ["1' 1' 7 5", '5 5 4 3', '3 2 1 5,', '1 2 3 5', "5 6 7 1'", '4 4 3 2'],
  golfe: ['3 3 2 1', '5 4 4 3', '1 2 2 3', '4 3 2 2', '5 5 3 2'],
  chant: ['3 4 5 3', '5 3 2 1', "1' 7 5 6", '2 3 5 4', '6 5 3 2'],
  maghreb: ["5 4 5 1'", '3 4 3 1', "1' 7 1' 5", '4 5 4 2', '2 1 2 5,'],
};
/* Phrases d'introduction et de fin, sur quatre mesures : question, suite, reprise, conclusion sur la fondamentale. */
const CHANTS: Record<Air, string[][]> = {
  tarab: [
    ['5 5 6 5 4', '4 4 5 4 3', '3 3 4 3 2', '2 3 2 1'],
    ["1' 7 6 5 6", '5 6 5 4 5', '4 5 4 3 4', '3 2 7, 1'],
    ['1 2 3 4 5', '5 4 3 4 3', '4 3 2 3 2', '3 2 2 1'],
    ['3 4 5 4 3', '2 3 4 3 2', '5 4 3 2 3', '2 1 7, 1'],
  ],
  fete: [
    ['1 1 3 2 1', '2 2 4 3 2', '3 3 5 4 3', '4 3 2 1'],
    ["5 6 7 1' 7", '6 5 4 5 6', '5 4 3 4 5', '4 3 2 1'],
    ['5 3 4 5 5', '4 2 3 4 4', '3 1 2 3 3', '2 7, 1 1'],
    ["1' 1' 7 6 5", '6 6 5 4 3', '5 5 4 3 2', '3 2 1 1'],
  ],
  golfe: [
    ['3 3 2 1 2', '3 4 3 2 3', '4 4 3 2 1', '2 3 2 1'],
    ['5 4 5 4 3', '4 3 4 3 2', '3 2 3 2 1', '7, 1 2 1'],
    ['1 2 3 3 2', '2 3 4 4 3', '5 4 3 2 3', '2 2 1 1'],
  ],
  chant: [
    ['3 2 1 2 3', '4 3 2 3 4', '5 4 3 4 2', '3 2 7, 1'],
    ['5 3 4 5 6', '5 4 3 2 3', '4 3 2 1 2', '1 7, 2 1'],
    ["1' 7 1' 6 5", '4 5 6 5 4', '3 4 5 4 3', '2 3 2 1'],
  ],
  maghreb: [
    ["5 5 4 5 1'", "7 1' 7 5 4", '5 4 3 4 2', '3 2 1 1'],
    ['1 3 4 5 4', '3 4 5 4 3', '2 3 4 3 2', '1 2 7, 1'],
    ['4 4 5 4 2', '3 3 4 3 1', '2 2 3 2 7,', '1 2 1 1'],
  ],
};
/* Lignes de guembri et de basse pentatonique, en croches, par nombre de croches dans la mesure. */
const GUEMBRI: Record<number, string[]> = {
  4: ['1:1 1:1 5,:1 7,:1', '1:1 3:1 1:1 7,:1'],
  6: ['1:2 1:1 5,:1 7,:1 1:1', '1:1 3:1 1:1 7,:1 5,:1 7,:1'],
  8: ['1:2 1:1 3:1 1:1 7,:1 5,:1 7,:1', '1:1 1:1 r:1 1:1 5,:1 7,:1 1:2'],
  12: ['1:2 1:1 5,:1 7,:1 1:1 1:2 3:1 1:1 7,:1 5,:1', '1:1 3:1 1:1 7,:1 5,:1 7,:1 1:2 1:1 5,:1 7,:1 1:1'],
};
export const net = (s: string): string => s.replace(/[\s|]/g, '');
export const mesures = (f: string, n: number): string[] => net(f).match(new RegExp(`.{${n}}`, 'g')) ?? [];
const forte = (c: string) => /[DTSK]/.test(c);
/** Frappes légères dans les silences. 1 : levées ; 2 : remplissage ; 3 : remplissage avec doublures en fin de mesure. */
export function orne(bar: string, niveau: 0 | 1 | 2 | 3): string {
  if (!niveau) return bar;
  const a = [...bar];
  for (let i = 0; i < a.length;) {
    if (a[i] !== '.') {
      i++;
      continue;
    }
    let j = i;
    while (j < a.length && a[j] === '.') j++;
    const L = j - i;
    if (niveau === 1) {
      if (L >= 3) {
        a[j - 2] = 't';
        a[j - 1] = 'k';
      } else if (L === 2) a[j - 1] = 'k';
    } else {
      for (let p = j - 1, k = true; p >= i + (L > 3 ? 1 : 0); p--, k = !k) a[p] = k ? 'k' : 't';
      if (niveau === 3 && j === a.length && L >= 1) a[j - 1] = '=';
    }
    i = j;
  }
  return a.join('');
}
/** Frappes légères posées juste après une frappe forte : le tambour se répond, au lieu de prendre son élan. */
export function echo(bar: string): string {
  const a = [...bar];
  for (let i = 0; i < a.length; i++) {
    if (!forte(bar[i])) continue;
    let L = 0;
    while (i + 1 + L < a.length && bar[i + 1 + L] === '.') L++;
    if (L >= 2) a[i + 1] = 'k';
    if (L >= 4) a[i + 2] = 't';
  }
  return a.join('');
}
export interface Mesure {
  n: number;
  /** Pas par temps et par croche. */
  spb: number;
  croche: number;
}
export const metrique = (r: { num: number; beat: number; steps: number }): Mesure => {
  const spb = r.steps / r.num,
    w = r.beat / spb;
  return { n: r.steps, spb, croche: Math.max(1, Math.round(240 / w)) };
};
/** Écrit des notes à des places données : silence avant, durée jusqu'à la suivante, plafonnée. */
function pose(places: { at: number; d: string; max?: number }[], n: number, max: number): string {
  const out: string[] = [],
    P = places.filter((p, i, a) => p.at >= 0 && p.at < n && a.findIndex((q) => q.at === p.at) === i).sort((a, b) => a.at - b.at);
  let t = 0;
  P.forEach((p, i) => {
    if (p.at > t) out.push(`r:${p.at - t}`);
    const d = Math.min((P[i + 1]?.at ?? n) - p.at, p.max ?? max);
    out.push(`${p.d}:${d}`);
    t = p.at + d;
  });
  if (t < n) out.push(`r:${n - t}`);
  return out.join(' ');
}
const frappes = (bar: string, q: RegExp): number[] => [...bar].map((c, i) => (q.test(c) ? i : -1)).filter((i) => i >= 0),
  espacees = (L: number[], ecart: number): number[] => L.reduce<number[]>((a, p) => (a.length && p - a[a.length - 1] < ecart ? a : [...a, p]), []),
  joint = (x: string[]) => x.join(' | ');
type Place = { at: number; d: string; max?: number };
/** Basse : toujours calée sur les doums. niv 0 à 3 : appuis seuls, puis reprise sur le tak, puis notes de passage. */
function ligneBasse(regle: Basse, bar: string, m: Mesure, niv: number, i: number, N: number): string {
  const D = espacees(frappes(bar, /D/), m.croche),
    T = espacees(frappes(bar, /[TSK]/), m.croche),
    dernier = i === N - 1,
    L: Place[] = [],
    libre = (at: number) => at < m.n && !L.some((p) => Math.abs(p.at - at) < m.croche),
    fin = m.n - m.croche;
  if (regle === 'guembri') {
    const K = GUEMBRI[m.n / m.croche];
    if (K) return K[(i + (niv > 1 ? 1 : 0)) % K.length].replace(/:(\d+)/g, (_, d) => ':' + +d * m.croche);
  }
  if (!D.length) D.push(0);
  if (regle === 'marche') {
    for (let at = 0, k = 0; at < m.n; at += m.spb, k++) L.push({ at, d: k % 2 ? '5,' : k && k % 4 === 0 ? "1" : '1', max: Math.max(m.croche, Math.round(m.spb * 0.75)) });
    if (niv >= 2 && libre(fin)) L.push({ at: fin, d: dernier ? '7,' : '5,', max: m.croche });
    return pose(L, m.n, m.spb);
  }
  D.slice(0, 5).forEach((at, k) => L.push({ at, d: k === 0 ? '1' : k % 2 ? (at - D[k - 1] <= m.croche * 1.5 ? '1' : '5,') : '1' }));
  if (regle === 'sourde') return pose(L, m.n, m.spb);
  const t = T[T.length - 1];
  if (regle === 'ronde') {
    if (niv >= 1 && t !== undefined && libre(t) && t > D[D.length - 1]) L.push({ at: t, d: '5,', max: m.spb });
    if (niv >= 2 && dernier && libre(fin)) L.push({ at: fin, d: '7,', max: m.croche });
    return pose(L, m.n, m.spb * 2);
  }
  if (regle === 'appui') {
    if (niv >= 1 && t !== undefined && libre(t)) L.push({ at: t, d: '5,', max: m.spb });
    if (niv >= 2) for (const p of T) if (libre(p)) L.push({ at: p, d: "1'.", max: m.croche });
    if (niv >= 3 && dernier) for (const [k, d] of [[2, '6,'], [1, '7,']] as const) if (libre(m.n - k * m.croche)) L.push({ at: m.n - k * m.croche, d, max: m.croche });
    return pose(L, m.n, Math.round(m.spb * 1.5));
  }
  // pop : la basse électrique relance chaque appui par une croche
  for (const p of D) if (p + m.croche < m.n && libre(p + m.croche) && niv >= 1) L.push({ at: p + m.croche, d: '1?.', max: m.croche });
  if (t !== undefined && libre(t)) L.push({ at: t, d: '5,', max: m.spb });
  if (niv >= 2) for (const p of T) if (libre(p)) L.push({ at: p, d: "1'.", max: m.croche });
  if (niv >= 3 && dernier && libre(fin)) L.push({ at: fin, d: '7,', max: m.croche });
  return pose(L, m.n, m.spb);
}
/** Accords et broderies d'accompagnement. */
function ligneAccords(regle: Accords, bar: string, m: Mesure, niv: number, i: number, N: number, vite: boolean): string {
  const T = espacees(frappes(bar, /[TSK]/), m.croche),
    D = espacees(frappes(bar, /D/), m.croche),
    L: Place[] = [],
    ternaire = m.spb === 3 || m.spb === 6;
  switch (regle) {
    case 'taks':
      for (const at of T.length ? T : [m.spb]) L.push({ at, d: niv >= 2 ? 'C3!.' : 'C3.' });
      return pose(L, m.n, m.croche);
    case 'contre':
      for (let b = 0; b < m.n; b += m.spb)
        if (ternaire) {
          L.push({ at: b + m.croche, d: 'C3?.' }, { at: b + 2 * m.croche, d: 'C3.' });
        } else if (m.spb >= 2 * m.croche) L.push({ at: b + m.croche, d: b % (2 * m.spb) ? 'C3.' : 'C3?.' });
      if (!L.length) for (const at of T) L.push({ at, d: 'C3.' });
      return pose(L, m.n, m.croche);
    case 'gratte': // le bras du guitariste bat les croches : vers le bas sur les doums, vers le haut sur les taks, cordes étouffées entre les deux
      for (let at = 0; at < m.n; at += m.croche) {
        const c = bar[at];
        if (c === 'D') L.push({ at, d: at === 0 ? 'C!/' : 'C/', max: m.spb });
        else if (forte(c)) L.push({ at, d: 'C\\.', max: m.croche });
        else if (niv >= 2 && !vite) L.push({ at, d: 'x', max: m.croche });
      }
      for (const at of [...D, ...T]) if (at % m.croche && !L.some((p) => Math.abs(p.at - at) < 1)) L.push({ at, d: 'C4\\.', max: 1 });
      return pose(L, m.n, m.spb);
    case 'arpege': {
      const o = ternaire ? (niv === 2 ? ['c1', 'c4', 'c3', 'c5', 'c3', 'c4'] : ['c1', 'c3', 'c4', 'c5', 'c4', 'c3']) : niv === 2 ? ['c1', 'c4', 'c3', 'c5', 'c4', 'c3', 'c5', 'c4'] : ['c1', 'c3', 'c4', 'c3', 'c5', 'c3', 'c4', 'c3'];
      for (let at = 0, k = 0; at < m.n; at += m.croche, k++) L.push({ at, d: o[k % o.length] + (k ? '?' : ''), max: m.croche * 2 });
      return pose(L, m.n, m.croche * 2);
    }
    case 'plaque': // piano : accord posé avec la basse, puis réponse sur le dernier tak
      L.push({ at: D[0] ?? 0, d: 'C3?', max: m.spb });
      if (T.length && niv >= 2) L.push({ at: T[T.length - 1], d: 'C3.', max: m.croche });
      return pose(L, m.n, m.spb);
    default: { // qanun : octaves brisées, accentuées sur les frappes fortes ; une descente termine la phrase
      const pas = vite || m.croche < 2 ? m.croche : m.croche / 2,
        o = niv === 2 ? ["1'", '5', '3', '5'] : ['1', '5', "1'", '5'],
        run = niv >= 3 && i === N - 1 ? m.n - Math.min(m.n / 2, 8 * pas) : m.n;
      for (let at = 0, k = 0; at < run; at += pas, k++) {
        const c = bar[at];
        if (niv < 2 && at % m.croche && !forte(c)) continue;
        if (niv < 1 && !forte(c)) continue;
        L.push({ at, d: o[k % 4] + (forte(c) ? '' : '?'), max: pas });
      }
      ["1'", '7', '6', '5', '4', '3', '2', '1'].forEach((d, k) => run + k * pas < m.n && L.push({ at: run + k * pas, d, max: pas }));
      return pose(L, m.n, pas);
    }
  }
}
/** Oud, buzuq ou qanun grave : un motif court qui répète la fondamentale et s'accroche aux frappes. */
function ligneRiff(regle: Riff, bar: string, m: Mesure, niv: number, i: number, tour: number, vite: boolean): string {
  const S = espacees(frappes(bar, /[DTSK]/), m.croche),
    L: Place[] = [];
  if (regle === 'octaves') {
    // variation C : l'octave se brise, le grave puis sa réponse une croche plus loin
    if (niv === 2) {
      S.slice(0, 6).forEach((at, k) => {
        L.push({ at, d: bar[at] === 'D' ? '1,' : k % 2 ? '5' : "1'", max: m.croche });
        if (bar[at] === 'D' && at + m.croche < m.n && !S.some((x) => Math.abs(x - at - m.croche) < m.croche)) L.push({ at: at + m.croche, d: '1?', max: m.croche });
      });
      return pose(L, m.n, m.spb);
    }
    S.slice(0, niv ? 6 : 3).forEach((at, k) => L.push({ at, d: niv >= 3 ? (bar[at] === 'D' ? '(1, 1)' : k % 2 ? '(5, 1)' : '(5, 5)') : bar[at] === 'D' ? '1,' : k % 2 ? (niv >= 2 ? "1'" : '1') : '5,' }));
    return pose(L, m.n, m.spb);
  }
  if (regle === 'pedale') {
    for (let at = 0; at < m.n; at += m.croche) {
      const c = bar[at];
      if (c === 'D') L.push({ at, d: '1,!' });
      else if (!niv && frappes(bar, /D/).length) continue;
      else if (forte(c)) L.push({ at, d: niv >= 3 ? '(1 5)' : niv === 2 && L.length % 3 === 2 ? '5' : '1' });
      else if (niv >= 1 && !vite) L.push({ at, d: niv === 2 ? ((at / m.croche) % 2 ? '1?' : '5?') : niv > 2 && (at / m.croche) % 4 === 3 ? '7,?' : '5,?' });
    }
    return pose(L, m.n, m.croche);
  }
  if (regle === 'golfe') {
    for (let at = 0; at < m.n; at += m.croche) {
      const c = bar[at];
      // variation A : les doums et la dernière frappe claire, rien d'autre
      if (!niv && c !== 'D' && at !== Math.max(...S)) continue;
      if (forte(c)) L.push({ at, d: c === 'D' ? (niv >= 3 ? '(1, 5,)!' : '1,!') : niv >= 3 ? '(1 5)' : niv === 2 && L.length % 2 ? '5' : '1' });
      else if (niv >= 2) L.push({ at, d: niv >= 3 && (at / m.croche) % 2 ? '5,?' : niv === 2 && (at / m.croche) % 2 ? '1?' : '1,?' });
    }
    if (niv >= 1 && i % 2) {
      const f = m.n - Math.min(m.n / 2, 3 * m.croche);
      for (let k = L.length - 1; k >= 0; k--) if (L[k].at >= f) L.splice(k, 1);
      ['3', '2', '1'].forEach((d, k) => f + k * m.croche < m.n && L.push({ at: f + k * m.croche, d }));
    }
    return pose(L, m.n, m.croche);
  }
  // danse : une cellule de quatre à six notes posée sur les frappes fortes, qui change toutes les deux mesures
  const C = [
      ['1', '1', '3', '2', '1', '7,'],
      ['1', '5,', '1', '2', '3', '1'],
      ['1', '1', '5,', '7,', '1', '2'],
      ['1', '3', '2', '1', '7,', '1'],
    ],
    c = C[(tour + (i >> 1)) % C.length];
  S.slice(0, niv ? 6 : Math.min(3, Math.ceil(S.length / 2))).forEach((at, k) => L.push({ at, d: c[k % c.length] + (bar[at] === 'D' ? '!' : '') }));
  return pose(L, m.n, m.croche);
}
/** Place une phrase sur la mesure : notes espacées régulièrement, chacune posée sur une frappe ou sur un temps. */
export function chante(degres: string[], bar: string, m: Mesure, art = '', de = 0): string {
  const S = new Set(frappes(bar, /[DTSK]/).filter((p) => p % m.croche === 0));
  for (let t = 0; t < m.n; t += m.spb) S.add(t);
  const C = [...S].filter((p) => p >= de).sort((x, y) => x - y),
    N = Math.min(degres.length, C.length),
    P: number[] = [];
  for (let k = 0; k < N; k++) {
    const but = de + (k * (m.n - de)) / N,
      libre = C.filter((p) => p > (P[k - 1] ?? -1) && C.length - C.indexOf(p) >= N - k);
    P.push(libre.reduce((x, y) => (Math.abs(y - but) < Math.abs(x - but) ? y : x)));
  }
  return pose(
    P.map((at, i) => ({ at, d: degres[N === 1 ? 0 : Math.round((i * (degres.length - 1)) / (N - 1))] + art })),
    m.n,
    m.n,
  );
}
/** Réponse dans la seconde moitié de la mesure ; la note de repos tombe au début de la mesure suivante. */
function reponse(air: string, m: Mesure, i: number, quand: (i: number) => boolean, N: number, art = ''): string {
  const d = air.split(' '),
    L: Place[] = [],
    // un grand cycle tient en une mesure : la phrase est posée au milieu, puis reprise à la fin
    long = N === 1 && m.n / m.croche >= 12,
    creux = Math.min(m.n / 2, 4 * m.croche),
    nb = Math.max(1, Math.round(creux / m.croche)),
    de = m.n - nb * m.croche,
    suite = nb >= 4 ? d : nb === 3 ? [d[0], d[1], d[3]] : nb === 2 ? [d[0], d[3]] : [d[3]];
  if (quand((i + N - 1) % N)) L.push({ at: 0, d: '1.', max: m.spb });
  if (long && quand(i)) {
    const mi = Math.floor(m.n / 2 / m.spb) * m.spb - nb * m.croche;
    if (mi >= m.spb) [...suite].slice(0, nb).forEach((x, k) => L.push({ at: mi + k * m.croche, d: x + art, max: m.croche }));
    L.push({ at: mi + nb * m.croche, d: '1.', max: m.spb });
  }
  if (quand(i)) suite.slice(0, nb).forEach((x, k) => L.push({ at: de + k * m.croche, d: x + art, max: m.croche }));
  return L.length ? pose(L, m.n, m.croche) : `r:${m.n}`;
}
function roulement(n: number, m: Mesure, kit: string): string {
  const t = m.spb === 3 || m.spb === 6 ? 'T=kT=kT=T=TS' : m.spb >= 4 ? 'T=TkT=TkT=T=T=TS' : 'TkT=T=TS';
  return t
    .repeat(Math.ceil(n / t.length))
    .slice(-n)
    .replace(/S/g, kit === 'tb' || kit === 'dt' ? 'S' : 'T');
}
const riq = (bar: string, m: Mesure, fort: boolean, roule = false): string =>
  [...bar].map((c, i) => (/[TSK]/.test(c) ? 'J' : c === 'D' ? 'j' : i % m.croche === 0 || (roule && i % m.spb === m.spb - 1) ? 'i' : fort && i === m.n - 1 ? 'j' : '.')).join('');
const parBeat = (bar: string, m: Mesure, a: string, b: string): string =>
  [...bar].map((_, i) => (i % m.spb === 0 ? a : i % m.croche === 0 ? b : '.')).join('');
function tempsDe(kit: string, bar: string, m: Mesure, fort: boolean, roule = false): string {
  if (kit === 'rq') return riq(bar, m, fort, roule);
  // « roule » : les mains se partagent en deux groupes, les métaux et les cadres ajoutent la double croche qui mène au temps
  if (kit === 'cl') return [...bar].map((c, i) => (/[TS]/.test(c) ? (fort ? 'X' : 'x') : roule && i % m.spb === m.croche && m.spb > m.croche && !forte(c) ? 'Y' : '.')).join('');
  const leve = (i: number) => roule && m.croche > 1 && i % m.spb === m.spb - 1;
  if (kit === 'qr') return [...parBeat(bar, m, 'O', 'x')].map((c, i) => (c === '.' && leve(i) ? 'x' : c)).join('');
  // un tambour sur cadre double les frappes fortes et marque les croches du bout des doigts
  if (KITS[kit].map.D) return [...bar].map((c, i) => (c === 'D' ? (fort ? 'D' : 'd') : /[TSK]/.test(c) ? (fort ? 'T' : 't') : roule ? (i % m.spb === m.croche || leve(i) ? 't' : '.') : i % m.croche === 0 ? 't' : '.')).join('');
  return [...parBeat(bar, m, 'X', 'x')].map((c, i) => (c === '.' && leve(i) ? 'x' : c)).join('');
}
/** Remplace une frappe que ce tambour n'a pas par la plus proche : claqué, puis tak ; ka léger, puis tak léger. */
const PROCHE: Record<string, string> = { S: 'TX', s: 'tx', P: 'TX', p: 'tx', K: 'TX', k: 'tx', A: 'TX', m: 'tx', e: 'dox', D: 'OX', d: 'ox', T: 'XO', t: 'xo', '=': 'T' };
export const adapte = (ligne: string): string => {
  const g = ligne.match(/^(\w\w\d?)\s+([^:\[]*)$/),
    M = g && KITS[g[1].slice(0, 2)]?.map;
  if (!g || !M) return ligne;
  return `${g[1]} ${g[2].replace(/[A-Za-z]/g, (c) => (M[c] ? c : ([...(PROCHE[c] ?? '')].find((x) => M[x]) ?? '.'))).replace(/=/g, M.t || M.T || M.j ? '=' : 'X').replace(/~/g, M.t || M.T || M.j ? '~' : 'X')}`;
};
/** Second tambour : il parle dans les silences du premier et le relance par deux frappes légères. */
function replique(bar: string, m: Mesure, k: string, fort: boolean): string {
  if (k === 'sg') return [...bar].map((c, p) => (c === 'D' ? 'O' : /[TS]/.test(c) ? 'X' : p % m.croche === 0 ? 'x' : '.')).join('');
  if (k === 'cl' || k === 'rq') return [...bar].map((_, p) => (p % m.spb === m.croche && m.spb > m.croche ? (k === 'cl' ? 'Y' : 'J') : fort && p % m.spb === 0 && p >= m.n / 2 ? (k === 'cl' ? 'X' : 'j') : '.')).join('');
  if (k === 'bg') return [...bar].map((c, p) => (p % m.croche ? (fort ? 'h' : '.') : forte(c) ? 'H' : 'l')).join('');
  const a: string[] = [...bar].map((c, p) => (p % m.croche === 0 && !forte(c) ? 'T' : '.'));
  for (let p = 1; p < a.length; p++) if (forte(bar[p]) && a[p - 1] === '.' && !forte(bar[p - 1])) a[p - 1] = 'k';
  if (!a.some((c) => c !== '.')) for (let p = m.croche; p < a.length; p += 2 * m.croche) a[p] = 'k'; // rythme sans silence : une ombre légère sur les contretemps
  if (fort) for (let q = a.length - m.croche * 2; q < a.length; q += m.croche) if (q >= 0) a[q] = '=';
  return a.join('');
}
/** Percussion grave : les doums, et le dernier tak. */
function grave(bar: string): string {
  const T = frappes(bar, /T/),
    fin = T[T.length - 1];
  return [...bar].map((c, i) => (c === 'D' ? 'D' : i === fin ? 'T' : '.')).join('');
}
/** Batterie : grosse caisse sur les doums, caisse claire sur le dernier tak, charleston en croches. Rend une ligne par élément. */
function batterie(genre: 'leger' | 'pop' | 'danse', bar: string, m: Mesure, niv: number, n: string): string[] {
  const T = espacees(frappes(bar, /[TS]/), m.croche),
    D = espacees(frappes(bar, /D/), m.croche),
    clair = T[T.length - 1],
    seconde = T.length > 1 ? T[0] : undefined,
    vide = () => Array<string>(m.n).fill('.'),
    pied = vide(),
    main = vide(),
    char = vide();
  D.forEach((p, k) => (pied[p] = k ? 'k' : 'K'));
  if (genre === 'danse') for (let t = 0; t < m.n; t += m.spb) pied[t] = 'K';
  if (clair !== undefined) main[clair] = genre === 'danse' ? 'S' : niv >= 1 ? 'S' : 'R';
  if (seconde !== undefined && niv >= 1) main[seconde] = genre === 'danse' ? 'C' : 's';
  // charleston fermé, puis entrouvert avec une levée en fin de mesure, puis cymbale ride
  const [fort, faible] = genre === 'danse' ? ['h', 'g'] : ([['h', 'g'], ['h', 'g'], ['j', 'h'], ['r', 'u']] as const)[niv];
  for (let t = 0; t < m.n; t += m.croche) char[t] = t % m.spb ? faible : fort;
  if (genre === 'danse') for (let t = m.spb / 2; t < m.n; t += m.spb) if (Number.isInteger(t) && m.spb % 2 === 0) char[t] = niv >= 2 ? 'H' : 'j';
  if (genre === 'danse' && niv >= 3 && m.croche > 1) for (let t = 1; t < m.n; t += 2) char[t] = 'g';
  if (genre !== 'danse' && niv >= 2) char[m.n - m.croche] = 'H';
  // la caisse claire se prépare d'une frappe effleurée
  if (niv >= 2) for (const t of [clair, seconde]) if (t !== undefined && t > 0 && main[t - 1] === '.' && pied[t - 1] === '.') main[t - 1] = 'x';
  return [`kt1${n} ${pied.join('')}`, `kt2${n} ${main.join('')}`, `kt3${n} ${char.join('')}`];
}
const plusDe = (txt: string | undefined): Record<'A' | 'B' | 'C' | 'D', [string, string][]> => {
  const out = { A: [], B: [], C: [], D: [] } as Record<'A' | 'B' | 'C' | 'D', [string, string][]>;
  for (const l of (txt ?? '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)) {
    const g = l.match(/^(?:([A-D]):\s*)?(\w\w\d?)\s+(.+)$/);
    if (!g) throw new Error('ligne de percussion illisible : ' + l);
    out[(g[1] ?? 'A') as 'A'].push([g[2], g[3]]);
  }
  return out;
};
/** Mesures d'une variation : quatre pour les cycles courts, une pour les grands cycles. */
export const longueur = (r: { num: number; beat: number; steps: number; f: string }): number => {
  const q = (r.num * r.beat) / 480,
    nb = mesures(r.f, r.steps).length,
    but = q >= 10 ? 1 : q > 6 ? 2 : 4;
  return nb * Math.max(1, Math.ceil(but / nb));
};
const recettes = new Map<string, Recette>();
const rang = new Map<string, number>(); // place du rythme dans son ensemble : règle le choix des réponses
export function orchestre(r: Recette): Style {
  const O = ENSEMBLES[r.ens] as Ensemble,
    m = metrique(r),
    kit = r.kit ?? O.kit,
    b = mesures(r.f, m.n);
  if (!b.length || net(r.f).length % m.n) throw new Error(`${r.id} : ${net(r.f).length} pas pour des mesures de ${m.n}`);
  recettes.set(r.id, r);
  const cle = r.id.split('~')[0];
  if (!rang.has(cle)) rang.set(cle, [...rang.keys()].filter((k) => recettes.get(k)?.ens === r.ens).length);
  const tour = rang.get(cle)!,
    N = longueur(r),
    bar = (i: number) => b[i % b.length],
    air = AIRS[O.air][tour % AIRS[O.air].length],
    air2 = AIRS[O.air][(tour + 2) % AIRS[O.air].length],
    chant = CHANTS[O.air][tour % CHANTS[O.air].length].map((x) => x.split(' ')),
    lent = (r.bpm[2] * r.beat) / 480 < 92,
    vite = ((r.bpm[2] / 60) * m.spb) / m.croche > 6.2,
    P = plusDe(r.plus),
    dits = new Set(Object.values(P).flatMap((x) => x.map(([k]) => {
      // une seconde ligne du même tambour effacerait la mesure de base
      if (k === kit) throw new Error(`${r.id} : « plus » réécrit le tambour principal ${kit}`);
      return k.slice(0, 2);
    }))),
    fois = (fn: (i: number) => string, n = N) => joint(Array.from({ length: n }, (_, i) => fn(i))),
    temps = O.temps && !dits.has(O.temps) && kit !== O.temps ? O.temps : '',
    bas = O.bas && !dits.has(O.bas) && kit !== O.bas ? O.bas : '',
    reste = Math.min(m.n / 2, m.spb * 2),
    debut = m.n - reste,
    dernier = bar(N - 1),
    coups = espacees(
      frappes(b[0], /[DTSK]/).filter((p) => p % m.croche === 0),
      m.croche,
    ).filter((p) => p < Math.max(m.spb + 1, Math.ceil(m.n / 2))),
    kitDe = (niv: number, fn: (i: number) => string, n = N): string[] => {
      if (!O.batterie) return [];
      const L = Array.from({ length: n }, (_, i) => batterie(O.batterie!, fn(i), m, niv, ''));
      return [0, 1, 2].map((k) => `${L[0][k].split(' ')[0]} ${joint(L.map((x) => x[k].split(' ')[1]))}`);
    },
    tk = (niv: 0 | 1 | 2 | 3, fin: 0 | 1 | 2 | 3) => `${kit} ${fois((i) => orne(bar(i), i === N - 1 ? fin : niv === 1 && i % 2 && orne(bar(i), 1) === bar(i) ? 2 : niv))}`,
    // variation C : l'écho ; si les frappes n'en laissent pas la place, le remplissage passe sur l'autre mesure
    reponds = (i: number) => (echo(bar(i)) === bar(i) && i % 2 === 0 ? orne(bar(i), 2) : echo(bar(i))),
    // la variation A se passe du dernier tambour quand l'ensemble en compte au moins trois
    seulsA = P.A.length > 1 ? P.A.slice(0, -1) : P.A,
    // percussions d'une section : écrites à la main si le rythme les donne, sinon composées
    // écrites pareilles en A et en B, elles laissent leur dernier tambour attendre la variation B
    pareilles = r.main?.A !== undefined && r.main.A === r.main.B,
    perc = (s: Sec, faites: string[]): string[] => {
      const j = joue(s);
      if (j) return j;
      if (r.main?.[s] === undefined) return faites;
      const L = r.main[s]!.split('\n'),
        a = (k: string) => L.some((l) => l.startsWith(k));
      if (s === 'A' && pareilles && L.length > 1) return L.slice(0, -1);
      // écrites pareilles en B et en C, ou en C et en D : un second tambour ou des mains viennent répondre
      if ((s === 'C' && r.main.C === r.main.B) || (s === 'D' && r.main.D === r.main.C)) {
        const k = [O.second, 'cl', 'rq', 'sg'].find((x) => x && !a(x));
        if (k) return [...L, `${k} ${fois((i) => replique(bar(i), m, k, s === 'D' || i === N - 1))}`];
      }
      return L;
    },
    // autre manière : les accords quittent les taks pour les contretemps, ou l'inverse ; la basse sourde ou ronde se met à répondre
    autre = { bs: { sourde: 'ronde', ronde: 'appui' } as Partial<Record<Basse, Basse>>, ch: { taks: 'contre', contre: 'taks' } as Partial<Record<Accords, Accords>> },
    mel = (niv: number, x: { bs?: boolean; ou?: boolean; ch?: boolean; pn?: boolean }, autrement = false): string[] => {
      const change = autrement && !O.fixe,
        B = O.bs && ((change && autre.bs[O.bs]) || O.bs),
        [C, P] = [O.ch, O.pn].map((a) => a && ((change && autre.ch[a]) || a));
      return [
        ...(B && x.bs !== false ? [`bs ${fois((i) => ligneBasse(B, bar(i), m, niv, i, N))}`] : []),
        ...(O.ou && x.ou ? [`ou ${fois((i) => ligneRiff(O.ou!, bar(i), m, niv, i, tour + (change ? 1 : 0), vite))}`] : []),
        ...(C && x.ch ? [`ch ${fois((i) => ligneAccords(C, bar(i), m, niv, i, N, vite))}`] : []),
        ...(P && x.pn ? [`pn ${fois((i) => ligneAccords(P, bar(i), m, niv, i, N, vite))}`] : []),
      ];
    },
    voixAir = O.st ? 'st' : 'ld',
    unSur2 = (i: number) => N === 1 || i % 2 === 1,
    unSur4 = (i: number) => i === N - 1,
    fige = (d: string) =>
      pose(
        coups.map((at) => ({ at, d, max: m.croche })),
        m.n,
        m.croche,
      ),
    seul = [...b[0]].map((c, i) => (coups.includes(i) ? c : '.')).join(''),
    coup = 'D' + '.'.repeat(m.n - 1),
    kitFin = (l: string) => (O.batterie ? [`kt1 ${l}`] : []),
    NI = Math.min(4, Math.max(2, N)),
    court = m.n > 24,
    ni = court ? 1 : NI,
    seg = (i: number, n: number) => (n === 1 ? chant[3] : n === 2 ? chant[i ? 3 : 0] : chant[i % 4]),
    art = lent ? '~' : '';
  const monte = (n: number) =>
    pose(
      [{ at: 0, d: '1', max: m.spb }, ...[3, 2, 1].map((k) => ({ at: m.n - k * m.croche, d: ['7,', '6,', '5,'][k - 1], max: m.croche }))].filter((p) => p.at === 0 || p.at >= n),
      m.n,
      m.spb,
    );
  /** Percussions d'une section d'après le jeu de chaque tambour ; rien si le rythme n'en donne pas. */
  function joue(s: Sec): string[] | null {
    const J = r.jeu,
      V = ['A', 'B', 'C', 'D'],
      rien = '.'.repeat(m.n),
      demie = Math.min(m.n, Math.max(m.spb, Math.round(m.n / 2 / m.spb) * m.spb));
    if (!J || s === 'K') return null;
    const L: string[] = [];
    J.tambours.forEach(([k, entree, base, ornee, riche, fin], rg) => {
      const e = V.indexOf(entree),
        v = V.indexOf(s),
        ligne = (x: string[]) => L.push(`${k} ${joint(x)}`),
        debutDe = (x: string) => x.slice(0, demie) + rien.slice(demie);
      if (v >= 0) {
        if (e > v) return;
        // A : la base. B : ornée. C : le premier tambour alterne orné et riche, les autres restent ornés. D : tous riches.
        const n = v === 3 ? riche : [base, ornee, ornee][v - e],
          dernier = v >= 2 ? fin : rg ? n : [ornee, riche][v];
        ligne(Array.from({ length: N }, (_, i) => (N > 1 && i === N - 1 ? dernier : v === 2 && !rg && i % 2 ? riche : n)));
        return;
      }
      if (e) return;
      const coupD = k === 'cl' ? 'X' + rien.slice(1) : coup;
      if (s === 'I') ligne(court ? [ornee] : [base, rg ? base : fin]);
      else if (s === 'I2') ligne(Array.from({ length: ni }, (_, i) => (i === ni - 1 ? fin : ornee)));
      else if (s === 'I3') ligne(Array.from({ length: ni }, (_, i) => (ni > 1 && i < ni / 2 ? rien : i === ni - 1 ? fin : ornee)));
      else if (s === 'F') ligne([rg ? debutDe(base) : J.relances[0]]);
      else if (s === 'F2') ligne([rg ? debutDe(base) : J.relances[1]]);
      else if (s === 'F3') ligne([rg ? coupD : J.relances[2]]);
      else if (s === 'F4') ligne([rg ? coupD : seul.slice(0, demie) + J.relances[3].slice(demie)]);
      else if (s === 'E') ligne([rg ? base : J.relances[0], coupD]);
      else if (s === 'E2') ligne([ornee, rg ? base : J.relances[0], coupD]);
      else if (s === 'E3') ligne([ornee, rg ? base : J.relances[1], rg && k === 'cl' ? rien : seul, coupD]);
    });
    return L;
  }
  const relance = (sec: Sec, part: number, f: string, k: string): string => {
    // part : longueur du roulement, en pas ; avant lui, le rythme continue
    const d = Math.max(0, m.n - part);
    return [
      ...perc(sec, [
        `${kit} ${orne(dernier, 1).slice(0, d) + f.slice(-part)}`,
        ...(temps === 'rq' ? [`rq ${riq(dernier, m, true)}`] : []),
        ...(O.batterie ? [`kt1 ${k}`] : []),
      ]),
      `bs ${monte(d)}`,
      ...(O.ch && d > 0
        ? [
            `ch ${pose(
              espacees(frappes(dernier, /[TSK]/), m.croche)
                .filter((p) => p < d)
                .map((at) => ({ at, d: O.ch === 'gratte' ? 'C\\.' : O.ch === 'qanun' ? '1' : 'C3.', max: m.croche })),
              m.n,
              m.croche,
            )}`,
          ]
        : []),
    ].join('\n');
  };
  const demi = Math.min(m.n, Math.max(m.spb, Math.round(m.n / 2 / m.spb) * m.spb)),
    fills = (n: number): string => {
      // toms de la batterie sur les dernières doubles croches, terminés par la caisse claire
      const a = Array<string>(m.n).fill('.');
      const s = 'NNMMlLSS',
        pas = Math.max(1, m.croche / 2);
      a[0] = 'K';
      for (let p = m.n - n, k = 0; p < m.n; p += pas, k++) a[p] = s[Math.min(7, Math.floor((k * 8 * pas) / n))];
      return a.join('');
    };
  const sec: Partial<Record<Sec, string>> = {
    // intro 1 : les percussions seules, qui appellent la première mesure
    I: [
      ...perc('I', [`${kit} ${court ? orne(b[0], 2) : joint([orne(bar(0), 1), orne(bar(1), 2).slice(0, debut) + roulement(reste, m, kit)])}`, ...(bas ? [`${bas} ${court ? grave(b[0]) : joint([grave(bar(0)), coup])}`] : [])]),
      `bs ${court || r.main?.I !== undefined || r.jeu ? `r:${m.n}` : joint([`r:${m.n}`, monte(debut).replace(/^1:/, 'r:')])}`,
    ].join('\n'),
    // intro 2 : l'orchestre expose une phrase
    I2: [
      ...perc('I2', [
        `${kit} ${fois((i) => orne(bar(i), i === ni - 1 ? 3 : 1), ni)}`,
        ...(temps ? [`${temps} ${fois((i) => tempsDe(temps, bar(i), m, i === ni - 1), ni)}`] : []),
        ...kitDe(1, bar, ni),
      ]),
      ...(O.bs ? [`bs ${fois((i) => ligneBasse(O.bs!, bar(i), m, 1, i, ni), ni)}`] : []),
      ...(O.ch ? [`ch ${fois((i) => ligneAccords(O.ch!, bar(i), m, 1, i, ni, vite), ni)}`] : []),
      `${voixAir} ${fois((i) => chante(seg(i, ni), bar(i), m, art), ni)}`,
      ...(O.ou ? [`ou ${fois((i) => chante(seg(i, ni), bar(i), m), ni)}`] : []),
    ].join('\n'),
    // intro 3 : un instrument seul, puis tout le monde
    I3: [
      ...perc('I3', [
        `${kit} ${fois((i) => (i < ni / 2 && ni > 1 ? '.'.repeat(m.n) : i === ni - 1 ? orne(bar(i), 1).slice(0, debut) + roulement(reste, m, kit) : orne(bar(i), 1)), ni)}`,
        `${temps || 'cl'} ${fois((i) => tempsDe(temps || 'cl', bar(i), m, i >= ni / 2), ni)}`,
      ]),
      ...(O.bs ? [`bs ${fois((i) => (i < ni / 2 && ni > 1 ? pose([{ at: 0, d: '1', max: m.spb }], m.n, m.spb) : ligneBasse(O.bs!, bar(i), m, 2, i, ni)), ni)}`] : []),
      `${O.ou ? 'ou' : 'ld'} ${fois((i) => chante(CHANTS[O.air][(tour + 1) % CHANTS[O.air].length][ni === 1 ? 3 : ni === 2 ? (i ? 3 : 0) : i % 4].split(' '), bar(i), m, '^'), ni)}`,
      ...(ni > 1 && (O.ou || O.st) ? [`${voixAir} ${fois((i) => (i < ni / 2 ? `r:${m.n}` : chante(CHANTS[O.air][(tour + 1) % CHANTS[O.air].length][i % 4 === 3 || i === ni - 1 ? 3 : 2].split(' '), bar(i), m, art)), ni)}`] : []),
    ].join('\n'),
    A: [
      ...perc('A', [tk(0, 1), ...seulsA.map(([k, l]) => `${k} ${l}`), ...(temps && (O.ch || O.batterie) ? [`${temps} ${fois((i) => tempsDe(temps, bar(i), m, i === N - 1))}`] : [])]),
      ...(r.main || r.jeu ? [] : kitDe(0, bar)),
      ...mel(0, { ou: true, pn: !O.ou }),
    ].join('\n'),
    B: [
      ...perc('B', [
        tk(1, 2),
        ...[...P.A, ...P.B].map(([k, l]) => `${k} ${l}`),
        ...(temps ? [`${temps} ${fois((i) => tempsDe(temps, bar(i), m, i === N - 1))}`] : []),
        ...(bas ? [`${bas} ${fois((i) => grave(bar(i)))}`] : []),
      ]),
      ...(r.main || r.jeu ? [] : kitDe(1, bar)),
      ...mel(1, { ou: true, ch: true }),
    ].join('\n'),
    C: [
      ...perc('C', [
        // un grand cycle tient en une mesure : l'écho dans la première moitié, le remplissage dans la seconde
        `${kit} ${N === 1 ? echo(b[0]).slice(0, m.n / 2) + orne(b[0], 3).slice(m.n / 2) : fois((i) => (i === N - 1 ? orne(bar(i), 3) : reponds(i)))}`,
        ...[...P.A, ...P.B, ...P.C].map(([k, l]) => `${k} ${l}`),
        ...(temps ? [`${temps} ${fois((i) => tempsDe(temps, bar(i), m, true, true))}`] : []),
        ...(bas ? [`${bas} ${fois((i) => grave(bar(i)))}`] : []),
      ]),
      ...(r.main || r.jeu ? [] : kitDe(2, bar)),
      ...mel(2, { ou: true, ch: true, pn: true }, true),
      `${voixAir} ${fois((i) => reponse(air, m, i, unSur2, N))}`,
    ].join('\n'),
    D: [
      ...perc('D', [
        tk(2, 3),
        ...[...P.A, ...P.B, ...P.C, ...P.D].map(([k, l]) => `${k} ${l}`),
        ...(temps ? [`${temps} ${fois((i) => tempsDe(temps, bar(i), m, true))}`] : []),
        ...(bas ? [`${bas} ${fois((i) => grave(bar(i)))}`] : []),
        ...(O.second && !dits.has(O.second) && kit !== O.second ? [`${O.second} ${fois((i) => replique(bar(i), m, O.second!, i === N - 1))}`] : []),
        ...(O.metal && !dits.has(O.metal)
          ? [`${O.metal} ${fois((i) => [...bar(i)].map((c, p) => (c === 'D' ? 'O' : /[TS]/.test(c) ? 'X' : p % m.spb === 0 ? 'o' : '.')).join(''))}`]
          : []),
      ]),
      ...(r.main || r.jeu ? [] : kitDe(3, bar)),
      ...mel(3, { ou: true, ch: true, pn: true }),
      `${voixAir} ${fois((i) => reponse(O.fixe || (O.st && O.ld) ? air2 : air, m, i, O.st && O.ld ? (k) => k % 2 === 1 && !unSur4(k) : unSur2, N))}`,
      ...(O.st && O.ld ? [`ld ${fois((i) => reponse(air, m, i, unSur4, N, '^'))}`] : []),
    ].join('\n'),
    F: r.main?.F !== undefined ? [...r.main.F.split('\n'), `bs ${monte(debut)}`].join('\n') : relance('F', Math.max(m.croche * 2, m.spb), roulement(m.n, m, kit), fills(m.spb)),
    F2: relance('F2', demi, roulement(m.n, m, kit), fills(demi)),
    F3: relance('F3', m.n, [...roulement(m.n, m, kit)].map((c, i) => (i % m.spb === 0 && i < debut ? 'D' : c)).join(''), fills(m.n)),
    F4: [
      // la quatrième relance arrête l'orchestre sur deux accords, puis la percussion répond seule
      ...perc('F4', [
        `${kit} ${seul.slice(0, demi) + roulement(m.n, m, kit).slice(-(m.n - demi || 0) || m.n).slice(0, m.n - demi)}`,
        ...(bas ? [`${bas} ${seul.slice(0, demi).replace(/[TSK]/g, 'T') + '.'.repeat(m.n - demi)}`] : []),
      ]),
      `bs ${pose(
        coups.filter((p) => p < demi).map((at) => ({ at, d: '1', max: m.croche })),
        m.n,
        m.croche,
      )}`,
      ...(O.ch
        ? [
            `ch ${pose(
              coups.filter((p) => p < demi).map((at) => ({ at, d: O.ch === 'gratte' ? 'C!/.' : O.ch === 'qanun' ? "1'!" : 'C3!.', max: m.croche })),
              m.n,
              m.croche,
            )}`,
          ]
        : []),
    ].join('\n'),
    K: [
      ...perc('K', [`${kit} ${seul}`, ...(bas ? [`${bas} ${seul.replace(/[TSK]/g, 'T')}`] : []), ...kitFin(seul.replace(/[TSK]/g, 'S').replace(/D/g, 'K'))]),
      `bs ${fige('1')}`,
      ...(O.st ? [`st ${fige('1.')}`] : []),
      ...(O.ou ? [`ou ${fige('1')}`] : []),
      ...(O.ch ? [`ch ${fige(O.ch === 'gratte' ? 'C!/.' : O.ch === 'qanun' ? "1'!" : 'C3!.')}`] : []),
    ].join('\n'),
    // fin 1 : une mesure et le dernier coup
    E: [
      ...perc('E', [
        `${kit} ${joint([orne(b[0], 1).slice(0, debut) + roulement(reste, m, kit), coup])}`,
        ...(bas ? [`${bas} ${joint([grave(b[0]), coup])}`] : []),
        ...kitFin(joint([fills(reste), 'Z' + '.'.repeat(m.n - 1)])),
      ]),
      `bs ${joint([monte(debut), `1:${m.spb} r:${m.n - m.spb}`])}`,
      ...(O.ou ? [`ou ${joint([ligneRiff(O.ou, b[0], m, 1, 0, tour, vite), `1,!:${m.spb} r:${m.n - m.spb}`])}`] : []),
      ...(O.ch ? [`ch ${joint([ligneAccords(O.ch, b[0], m, 1, 0, 2, vite), `${O.ch === 'gratte' ? 'C!/' : O.ch === 'qanun' ? "(1 5 1')" : 'C3!.'}:${m.spb} r:${m.n - m.spb}`])}`] : []),
    ].join('\n'),
    // fin 2 : la phrase se conclut
    E2: [
      ...perc('E2', [
        `${kit} ${joint([orne(b[0], 1), orne(bar(1), 2).slice(0, debut) + roulement(reste, m, kit), coup])}`,
        ...(temps === 'rq' ? [`rq ${joint([riq(b[0], m, true), riq(bar(1), m, true), 'J' + '.'.repeat(m.n - 1)])}`] : []),
        ...(bas ? [`${bas} ${joint([grave(b[0]), grave(bar(1)), coup])}`] : []),
        ...kitFin(joint([seul.replace(/[TSK]/g, 'S').replace(/D/g, 'K'), fills(reste), 'Z' + '.'.repeat(m.n - 1)])),
      ]),
      `bs ${joint([ligneBasse(O.bs ?? 'sourde', b[0], m, 1, 0, 2), monte(debut), `1:${m.spb} r:${m.n - m.spb}`])}`,
      `${voixAir} ${joint([chante(chant[2], b[0], m, art), chante(chant[3], bar(1), m, art), `1:${m.spb} r:${m.n - m.spb}`])}`,
      ...(O.ou ? [`ou ${joint([chante(chant[2], b[0], m), chante(chant[3], bar(1), m), `1,!:${m.spb} r:${m.n - m.spb}`])}`] : []),
      ...(O.ch ? [`ch ${joint([`r:${m.n}`, `r:${m.n}`, `${O.ch === 'gratte' ? 'C!/' : O.ch === 'qanun' ? "(1 5 1')" : 'C3!.'}:${m.spb} r:${m.n - m.spb}`])}`] : []),
    ].join('\n'),
    // fin 3 : quatre mesures, appel et réponse, trois coups pour finir
    E3: [
      ...perc('E3', [
        `${kit} ${joint([orne(b[0], 1), orne(bar(1), 2), seul, coup])}`,
        ...(temps === 'rq' ? [`rq ${joint([riq(b[0], m, true), riq(bar(1), m, true), '.'.repeat(m.n), 'J' + '.'.repeat(m.n - 1)])}`] : []),
        ...(bas ? [`${bas} ${joint([grave(b[0]), grave(bar(1)), seul.replace(/[TSK]/g, 'T'), coup])}`] : []),
        ...kitFin(joint([seul.replace(/[TSK]/g, 'S').replace(/D/g, 'K'), fills(reste), seul.replace(/[TSK]/g, 'S').replace(/D/g, 'K'), 'Z' + '.'.repeat(m.n - 1)])),
      ]),
      `bs ${joint([ligneBasse(O.bs ?? 'sourde', b[0], m, 1, 0, 2), monte(debut), fige('1'), `1:${m.spb} r:${m.n - m.spb}`])}`,
      `${voixAir} ${joint([chante(chant[0], b[0], m, art), chante(chant[2], bar(1), m, art), fige('5.'), `1:${m.spb} r:${m.n - m.spb}`])}`,
      ...(O.ou ? [`ou ${joint([ligneRiff(O.ou, b[0], m, 1, 0, tour, vite), chante(chant[3], bar(1), m), fige('1'), `1,!:${m.spb} r:${m.n - m.spb}`])}`] : []),
      ...(O.ch ? [`ch ${joint([ligneAccords(O.ch, b[0], m, 1, 0, 4, vite), ligneAccords(O.ch, bar(1), m, 1, 1, 4, vite), fige(O.ch === 'gratte' ? 'C!/.' : O.ch === 'qanun' ? "1'!" : 'C3!.'), `${O.ch === 'gratte' ? 'C!/' : O.ch === 'qanun' ? "(1 5 1')" : 'C3!.'}:${m.spb} r:${m.n - m.spb}`])}`] : []),
    ].join('\n'),
  };
  for (const [k, v] of Object.entries(r.phr ?? {})) sec[k as Sec] = `${sec[k as Sec]}\n${v}`;
  for (const k of Object.keys(sec) as Sec[]) sec[k] = sec[k]!.split('\n').map(adapte).join('\n');
  return {
    id: r.id,
    fr: r.fr,
    ar: r.ar,
    region: r.region,
    meter: r.meter,
    num: r.num,
    beat: r.beat,
    steps: r.steps,
    bpm: r.bpm,
    src: r.src,
    about: r.about,
    swing: r.swing,
    light: r.light,
    prog: O.prog,
    kit: O.son,
    voic: O.voic,
    floor: O.floor,
    vol: O.vol,
    ots: O.ots,
    maqam: r.maqam,
    sec,
    base: joint(b),
    vars: r.vars,
  };
}
const orientales = 'tb dt rq df mz bn sg cl mr tr qr nq sh do tl bh ta'.split(' ');
/** Percussions d'une section écrite à la main, reprises comprises : l'orchestre écrit le reste autour d'elles. */
export function percussionsDe(st: Style, lignes: (s: Style, k: Sec) => [string, string][]): Partial<Record<Sec, string>> {
  const out: Partial<Record<Sec, string>> = {};
  for (const k of ['I', 'A', 'B', 'C', 'D', 'F', 'K'] as const) {
    const L = lignes(st, k).filter(([a]) => orientales.includes(a.slice(0, 2)) || a.startsWith('kt'));
    if (L.length) out[k] = L.map(([a, b]) => `${a} ${b}`).join('\n');
  }
  return out;
}
/** Réponses propres à une chanson du répertoire : autre phrase aux cordes, autre conclusion. */
export function phrasesDe(st: Style, cle: string): Partial<Record<Sec, string>> {
  const r = recettes.get(st.id) ?? recettes.get(st.id.split('~')[0]);
  if (!r) return {};
  const O = ENSEMBLES[r.ens] as Ensemble,
    m = metrique(st),
    N = longueur({ ...st, f: st.base ?? r.f }),
    n = [...cle].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
    A = AIRS[O.air],
    v = O.st ? 'st' : 'ld',
    un = (i: number) => N === 1 || i % 2 === 1;
  return { C: `${v} ${joint(Array.from({ length: N }, (_, i) => reponse(A[n % A.length], m, i, un, N)))}` };
}
/** Variantes écrites entièrement à la main, par identifiant complet. */
export const variantesEcrites = new Map<string, Style>();
/** Une variante du rythme : autres frappes, même orchestre. */
export function varier(st: Style, v: Variante): Style {
  const faite = variantesEcrites.get(`${st.id}~${v.id}`);
  if (faite) return { ...st, sec: faite.sec, id: faite.id, bpm: faite.bpm, fr: `${st.fr} : ${v.fr}`, ar: v.ar ?? st.ar, base: faite.base, vars: st.vars };
  const r = recettes.get(st.id),
    n = metrique(st).n;
  if (!r) throw new Error(`${st.id} : variante sans recette`);
  if (net(v.f).length % n) throw new Error(`${st.id}~${v.id} : ${net(v.f).length} pas pour des mesures de ${n}`);
  const x = orchestre({ ...r, id: `${st.id}~${v.id}`, f: v.f, plus: v.plus ?? r.plus, main: undefined, jeu: v.jeu });
  return { ...st, sec: x.sec, id: x.id, fr: `${st.fr} : ${v.fr}`, ar: v.ar ?? st.ar, base: x.base, vars: st.vars };
}

/* Compose un rythme complet à partir de ses frappes : onze sections et dix pistes, écrites dans la langue de compile.ts.
   Les frappes de base et les lignes de percussion viennent de la source citée ; l'accompagnement placé autour est original et se cale sur elles. */
import type { Region, Sec, Source, Style, Track } from '../compile.ts';
export interface Variante {
  id: string;
  fr: string;
  ar?: string;
  /** Frappes, une ou plusieurs mesures. */
  f: string;
  /** Autres lignes de percussion, à la place de celles du rythme. */
  plus?: string;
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
}
type Prog = Partial<Record<Track, string>>;
interface Ensemble {
  prog: Prog;
  ots: string[];
  kit: string;
  /** Percussion qui tient le temps, percussion grave, métaux de la variation D. */
  temps?: string;
  bas?: string;
  metal?: string;
  /** Voix écrites : basse, oud, cordes, nappe, réponse, accords. */
  voix: string;
}
const base = { bass: 'contrebasse', oud: 'oud', strings: 'firqa', pads: 'cordes', back: 'bourdon' };
export const ENSEMBLES = {
  tarab: {
    prog: { ...base, lead: 'nay', chords: 'qanun', piano: 'accordeon' },
    ots: ['violon', 'oud', 'org_cairo', 'nay'],
    kit: 'tb',
    temps: 'rq',
    bas: 'do',
    metal: 'sg',
    voix: 'bs ou st pd ld ch',
  },
  takht: {
    prog: { ...base, strings: 'kamanja', lead: 'nay', chords: 'qanun', piano: 'kamanja' },
    ots: ['oud', 'qanun', 'nay', 'violon'],
    kit: 'tb',
    temps: 'rq',
    bas: 'df',
    voix: 'bs ou st pd ld ch',
  },
  danse: {
    prog: { ...base, bass: 'basse', lead: 'org_cairo', chords: 'accordeon', piano: 'qanun' },
    ots: ['org_cairo', 'accordeon', 'violon', 'mizmar'],
    kit: 'tb',
    temps: 'rq',
    bas: 'do',
    metal: 'sg',
    voix: 'bs ou st pd ld ch',
  },
  dabke: {
    prog: {
      bass: 'basse',
      oud: 'buzuq',
      strings: 'cordes',
      pads: 'pad_chaud',
      lead: 'zurna',
      chords: 'org_chaabi',
      piano: 'accordeon',
      back: 'bourdon',
    },
    ots: ['zurna', 'org_chaabi', 'buzuq', 'mizmar'],
    kit: 'tb',
    temps: 'cl',
    bas: 'tl',
    voix: 'bs ou pd ld ch',
  },
  rahbani: {
    prog: { ...base, oud: 'buzuq', lead: 'nay', chords: 'accordeon', piano: 'piano' },
    ots: ['buzuq', 'nay', 'violon', 'piano'],
    kit: 'tb',
    temps: 'rq',
    bas: 'do',
    voix: 'bs ou st pd ld ch',
  },
  liban: {
    prog: {
      bass: 'basse',
      oud: 'buzuq',
      strings: 'cordes',
      pads: 'pad_chaud',
      lead: 'org_cairo',
      chords: 'guitare',
      piano: 'piano',
      back: 'pad_voix',
    },
    ots: ['org_cairo', 'buzuq', 'violon', 'piano'],
    kit: 'tb',
    temps: 'sh',
    bas: 'kt',
    voix: 'bs ou st pd ld ch',
  },
  saidi: {
    prog: { ...base, strings: 'kamanja', lead: 'mizmar', chords: 'org_chaabi', piano: 'accordeon' },
    ots: ['mizmar', 'kamanja', 'org_chaabi', 'oud'],
    kit: 'tb',
    temps: 'rq',
    bas: 'tl',
    metal: 'sg',
    voix: 'bs ou st ld ch',
  },
  nubie: {
    prog: { ...base, bass: 'basse', strings: 'cordes', lead: 'flute', chords: 'oud', piano: 'guitare' },
    ots: ['oud', 'flute', 'org_rotary', 'guitare'],
    kit: 'df',
    temps: 'cl',
    bas: 'tl',
    voix: 'bs ou st pd ld',
  },
  khaliji: {
    prog: { ...base, lead: 'violon', chords: 'qanun', piano: 'org_khaliji' },
    ots: ['oud', 'violon', 'org_khaliji', 'nay'],
    kit: 'tr',
    temps: 'cl',
    bas: 'bh',
    voix: 'bs ou st pd ld ch',
  },
  golfe: {
    prog: {
      bass: 'basse',
      oud: 'oud',
      strings: 'cordes',
      pads: 'pad_chaud',
      lead: 'org_khaliji',
      chords: 'guitare',
      piano: 'piano',
      back: 'pad_voix',
    },
    ots: ['org_khaliji', 'oud', 'violon', 'piano'],
    kit: 'tb',
    temps: 'cl',
    bas: 'bh',
    voix: 'bs ou st pd ld ch',
  },
  choeur: {
    prog: { ...base, strings: 'choeur', pads: 'choeur', lead: 'violon', chords: 'oud', piano: 'org_khaliji' },
    ots: ['oud', 'violon', 'nay', 'org_khaliji'],
    kit: 'tr',
    temps: 'cl',
    bas: 'bh',
    voix: 'bs ou st pd',
  },
  mer: {
    prog: { ...base, strings: 'choeur', pads: 'choeur', lead: 'zurna', chords: 'org_khaliji', piano: 'org_khaliji' },
    ots: ['zurna', 'mizmar', 'oud', 'org_khaliji'],
    kit: 'bh',
    temps: 'cl',
    voix: 'bs st pd ld',
  },
  habban: {
    prog: { ...base, strings: 'choeur', pads: 'choeur', lead: 'mezoued', chords: 'org_khaliji', piano: 'org_khaliji' },
    ots: ['mezoued', 'zurna', 'oud', 'org_khaliji'],
    kit: 'bh',
    temps: 'cl',
    voix: 'bs st pd ld',
  },
  mezoued: {
    prog: {
      bass: 'basse',
      oud: 'oud',
      strings: 'kamanja',
      pads: 'pad_chaud',
      lead: 'mezoued',
      chords: 'org_chaabi',
      piano: 'org_rai',
      back: 'bourdon',
    },
    ots: ['mezoued', 'org_chaabi', 'kamanja', 'zurna'],
    kit: 'dt',
    temps: 'cl',
    bas: 'bn',
    voix: 'bs ou st pd ld ch',
  },
  malouf: {
    prog: { ...base, strings: 'kamanja', lead: 'nay', chords: 'qanun', piano: 'kamanja' },
    ots: ['oud', 'kamanja', 'nay', 'qanun'],
    kit: 'dt',
    temps: 'rq',
    bas: 'nq',
    voix: 'bs ou st pd ld ch',
  },
  soufi: {
    prog: { ...base, strings: 'choeur', pads: 'choeur', lead: 'nay', chords: 'oud', piano: 'kamanja' },
    ots: ['nay', 'oud', 'kamanja', 'choeur'],
    kit: 'bn',
    temps: 'cl',
    bas: 'df',
    voix: 'bs st pd ld',
  },
  stambeli: {
    prog: { ...base, bass: 'basse', strings: 'choeur', pads: 'choeur', lead: 'nay', chords: 'oud', piano: 'oud' },
    ots: ['oud', 'nay', 'choeur', 'basse'],
    kit: 'bn',
    temps: 'qr',
    voix: 'bs st pd',
  },
} satisfies Record<string, Ensemble>;
/* Lignes mélodiques originales, en degrés du maqâm : question sur deux mesures, réponse sur deux mesures. */
const CHANTS: string[][] = [
  ['5 5 6 5 4', '4 4 5 4 3', '3 3 4 3 2', '2 3 2 1 1'],
  ['1 2 3 4 5', '5 4 3 4 3', '4 3 2 3 2', '3 2 1 2 1'],
  ['3 4 5 4 3', '4 5 6 5 4', '5 4 3 2 3', '2 1 2 1 1'],
  ["1' 7 6 5 6", '5 6 5 4 5', '4 5 4 3 4', '3 2 1 7, 1'],
  ['1 1 3 2 1', '2 2 4 3 2', '3 3 5 4 3', '4 3 2 2 1'],
  ['5 3 4 5 6', '5 4 3 2 3', '4 3 2 1 2', '1 7, 1 2 1'],
  ['3 2 1 2 3', '4 3 2 3 4', '5 4 3 4 2', '3 2 7, 1 1'],
  ["5 6 7 1' 7", '6 5 4 5 6', '5 4 3 4 5', '4 3 2 3 1'],
];
const REPONSES = ["5' 4' 3' 2'", "3' 2' 1' 7", "1' 2' 3' 1'", "5 6 7 1'", "2' 3' 2' 1'", "4' 3' 2' 1'"];
export const net = (s: string): string => s.replace(/[\s|]/g, '');
const mesures = (f: string, n: number): string[] => net(f).match(new RegExp(`.{${n}}`, 'g')) ?? [];
const graine = (id: string): number => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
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
interface Mesure {
  n: number;
  /** Pas par temps et par croche. */
  spb: number;
  croche: number;
}
const metrique = (r: { num: number; beat: number; steps: number }): Mesure => {
  const spb = r.steps / r.num,
    w = r.beat / spb;
  return { n: r.steps, spb, croche: Math.max(1, Math.round(240 / w)) };
};
/** Écrit des notes à des places données : silence avant, durée jusqu'à la suivante, plafonnée. */
function pose(places: { at: number; d: string }[], n: number, max: number, art = ''): string {
  const out: string[] = [];
  let t = 0;
  places.forEach((p, i) => {
    if (p.at > t) out.push(`r:${p.at - t}`);
    const fin = places[i + 1]?.at ?? n,
      d = Math.min(fin - p.at, max);
    out.push(`${p.d}${art}:${d}`);
    t = p.at + d;
  });
  if (t < n) out.push(`r:${n - t}`);
  return out.join(' ');
}
const frappes = (bar: string, q: RegExp): number[] => [...bar].map((c, i) => (q.test(c) ? i : -1)).filter((i) => i >= 0);
function basse(bar: string, m: Mesure, i: number, n: number): string {
  let D = frappes(bar, /D/).filter((p, k, a) => !k || p - a[k - 1] >= m.croche);
  const T = frappes(bar, /[TSK]/);
  if (!D.length) D = [0];
  const P = D.slice(0, 4).map((at, k) => ({ at, d: k % 2 ? '5,' : '1' }));
  if (P.length < 3 && T.length) {
    const at = T[T.length - 1];
    if (at - P[P.length - 1].at >= m.croche) P.push({ at, d: i === n - 1 && n > 1 ? '7,' : '5,' });
  }
  return pose(P, m.n, m.spb * 2);
}
function piqueOud(bar: string, m: Mesure): string {
  const S = frappes(bar, /[DTSK]/).slice(0, 8);
  return pose(
    S.map((at, k) => ({ at, d: bar[at] === 'D' ? (k ? '1,' : '1') : k % 3 === 2 ? '1' : '5,' })),
    m.n,
    m.spb,
  );
}
function riffOud(bar: string, m: Mesure, vite: boolean): string {
  if (vite) return piqueOud(bar, m);
  const P: { at: number; d: string }[] = [];
  for (let at = 0, k = 0; at < m.n; at += m.croche, k++) {
    const c = bar[at];
    P.push({ at, d: c === 'D' ? '1!' : forte(c) ? '5,' : k % 2 ? '1,?' : '1?' });
  }
  return pose(P, m.n, m.croche);
}
const accords = (bar: string, m: Mesure): string => {
  const T = frappes(bar, /[TSK]/).filter((p, k, a) => !k || p - a[k - 1] >= m.croche);
  return pose(
    (T.length ? T : [m.spb]).map((at) => ({ at, d: 'C.' })),
    m.n,
    m.croche,
  );
};
/** Répartit une suite de degrés sur la mesure : notes espacées régulièrement, chacune posée sur une frappe ou sur un temps. */
function chante(degres: string[], bar: string, m: Mesure, art = '', de = 0): string {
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
    P.map((at, i) => ({ at, d: degres[N === 1 ? 0 : Math.round((i * (degres.length - 1)) / (N - 1))] })),
    m.n,
    m.n,
    art,
  );
}
function roulement(n: number, m: Mesure, kit: string): string {
  const t = m.spb === 3 || m.spb === 6 ? 'T=kT=kT=T=TS' : m.spb >= 4 ? 'T=TkT=TkT=T=T=TS' : 'TkT=T=TS';
  return t
    .repeat(Math.ceil(n / t.length))
    .slice(-n)
    .replace(/S/g, kit === 'tb' || kit === 'dt' ? 'S' : 'T');
}
const riq = (bar: string, m: Mesure, fort: boolean): string =>
  [...bar].map((c, i) => (/[TSK]/.test(c) ? 'J' : c === 'D' ? 'j' : i % m.croche === 0 ? 'i' : fort && i === m.n - 1 ? 'j' : '.')).join('');
const parBeat = (bar: string, m: Mesure, a: string, b: string): string =>
  [...bar].map((_, i) => (i % m.spb === 0 ? a : i % m.croche === 0 ? b : '.')).join('');
function tempsDe(kit: string, bar: string, m: Mesure, fort: boolean): string {
  if (kit === 'rq') return riq(bar, m, fort);
  if (kit === 'cl') return [...bar].map((c) => (/[TS]/.test(c) ? (fort ? 'X' : 'x') : '.')).join('');
  if (kit === 'qr') return parBeat(bar, m, 'O', 'x');
  return parBeat(bar, m, 'X', 'x');
}
/** Percussion grave : les doums, et le dernier tak. */
function grave(kit: string, bar: string): string {
  const T = frappes(bar, /T/),
    fin = T[T.length - 1];
  if (kit === 'kt') return [...bar].map((c, i) => (c === 'D' ? 'K' : i === fin ? 'C' : '.')).join('');
  return [...bar].map((c, i) => (c === 'D' ? 'D' : i === fin ? 'T' : '.')).join('');
}
const joint = (x: string[]) => x.join(' | ');
function plusDe(txt: string | undefined): Record<'A' | 'B' | 'C' | 'D', [string, string][]> {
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
}
/** Lignes de la percussion principale et de la basse pour les variations A à D. */
function coeur(f: string, m: Mesure, kit: string, mes: number): Record<'A' | 'B' | 'C' | 'D', { k: string; bs: string }> {
  const b = mesures(f, m.n),
    N = Math.max(mes, b.length),
    tour = (niv: 0 | 1 | 2 | 3, fin: 0 | 1 | 2 | 3) => joint(Array.from({ length: N }, (_, i) => orne(b[i % b.length], i === N - 1 ? fin : niv))),
    bs = joint(Array.from({ length: N }, (_, i) => basse(b[i % b.length], m, i, N)));
  return {
    A: { k: `${kit} ${tour(0, 1)}`, bs },
    B: { k: `${kit} ${tour(1, 2)}`, bs },
    C: { k: `${kit} ${tour(1, 3)}`, bs },
    D: { k: `${kit} ${tour(2, 3)}`, bs },
  };
}
/** Mesures d'une variation : quatre pour les cycles courts, une pour les grands cycles. */
const longueur = (r: { num: number; beat: number; steps: number; f: string }): number => {
  const q = (r.num * r.beat) / 480,
    nb = mesures(r.f, r.steps).length,
    but = q >= 10 ? 1 : q > 6 ? 2 : 4;
  return nb * Math.max(1, Math.ceil(but / nb));
};
export function fabrique(r: Recette): Style {
  const E = ENSEMBLES[r.ens] as Ensemble,
    m = metrique(r),
    kit = r.kit ?? E.kit,
    b = mesures(r.f, m.n);
  if (!b.length || net(r.f).length % m.n) throw new Error(`${r.id} : ${net(r.f).length} pas pour des mesures de ${m.n}`);
  const N = longueur(r),
    bar = (i: number) => b[i % b.length],
    h = graine(r.id),
    chant = CHANTS[h % CHANTS.length],
    rep = REPONSES[(h >>> 5) % REPONSES.length],
    lent = (r.bpm[2] * r.beat) / 480 < 96 ? '~' : '',
    vite = ((r.bpm[2] / 60) * m.spb) / m.croche > 6.5,
    voix = new Set(E.voix.split(' ')),
    P = plusDe(r.plus),
    dits = new Set(Object.values(P).flatMap((x) => x.map(([k]) => k.slice(0, 2)))),
    C = coeur(r.f, m, kit, N),
    tour = (fn: (i: number) => string) => joint(Array.from({ length: N }, (_, i) => fn(i))),
    segments = Array.from({ length: N }, (_, i) =>
      chant.slice(Math.floor((i * 4) / N), Math.max(Math.floor((i * 4) / N) + 1, Math.floor(((i + 1) * 4) / N))).flatMap((x) => x.split(' ')),
    ),
    dit = (sec: 'A' | 'B' | 'C' | 'D') => P[sec].map(([k, l]) => `${k} ${l}`),
    temps = E.temps && !dits.has(E.temps) && kit !== E.temps ? E.temps : '',
    bas = E.bas && !dits.has(E.bas) && kit !== E.bas ? E.bas : '',
    demi = Math.max(m.spb, Math.ceil(m.n / 2 / m.spb) * m.spb),
    reste = m.n - Math.min(demi, m.n - Math.min(m.n / 2, m.spb * 2)),
    debut = m.n - reste,
    coups = frappes(b[0], /[DTSK]/)
      .filter((p) => p % m.croche === 0 && p < Math.max(m.spb + 1, Math.ceil(m.n / 2)))
      .slice(0, 4),
    fige = (d: string, art = '') =>
      pose(
        coups.map((at) => ({ at, d })),
        m.n,
        m.croche,
        art,
      ),
    seul = [...b[0]].map((c, i) => (coups.includes(i) ? c : '.')).join(''),
    final = 'D' + '.'.repeat(m.n - 1),
    dernier = bar(N - 1);
  const sec: Partial<Record<Sec, string>> = {
    I: [
      `${kit} ${joint(N === 1 ? [orne(b[0], 1)] : [b[0], orne(bar(1), 2)])}`,
      ...(bas ? [`${bas} ${grave(bas, b[0])}`] : []),
      `bs ${joint(N === 1 ? [pose([{ at: 0, d: '1' }], m.n, m.spb * 2)] : [`r:${m.n}`, basse(bar(1), m, 0, 1)])}`,
      `${voix.has('st') ? 'st' : 'ld'} ${joint([...(N === 1 ? [] : [`r:${m.n}`]), chante(chant[3].split(' '), N === 1 ? b[0] : bar(1), m, lent)])}`,
      ...(voix.has('ou') ? [`ou ${joint([...(N === 1 ? [] : [`r:${m.n}`]), chante(chant[3].split(' '), N === 1 ? b[0] : bar(1), m)])}`] : []),
    ].join('\n'),
    A: [
      C.A.k,
      `bs ${C.A.bs}`,
      ...dit('A'),
      ...(temps ? [`${temps} ${tour((i) => tempsDe(temps, bar(i), m, i === N - 1))}`] : []),
      ...(voix.has('pd') ? [`pd ${voix.has('ch') ? 'C?' : '1?'}:${m.n}`] : []),
      ...(voix.has('ou') ? [`ou ${tour((i) => (i % 2 && N > 1 ? chante(segments[i].slice(-3), bar(i), m, '?') : piqueOud(bar(i), m)))}`] : []),
    ].join('\n'),
    B: [
      '+A',
      C.B.k,
      ...dit('B'),
      ...(bas ? [`${bas} ${tour((i) => grave(bas, bar(i)))}`] : []),
      ...(voix.has('ch') ? [`ch ${tour((i) => accords(bar(i), m))}`] : []),
      ...(voix.has('ou') ? [`ou ${tour((i) => (i === N - 1 ? chante(segments[i], bar(i), m) : riffOud(bar(i), m, vite)))}`] : []),
    ].join('\n'),
    C: [
      '+B',
      C.C.k,
      ...dit('C'),
      ...(voix.has('st') ? [`st ${tour((i) => chante(segments[i], bar(i), m, lent))}`] : [`ld ${tour((i) => chante(segments[i], bar(i), m, lent))}`]),
    ].join('\n'),
    D: [
      '+C',
      C.D.k,
      ...dit('D'),
      ...(E.metal && !dits.has(E.metal)
        ? [`${E.metal} ${tour((i) => [...bar(i)].map((c, p) => (c === 'D' ? 'O' : /[TS]/.test(c) ? 'X' : p % m.spb === 0 ? 'o' : '.')).join(''))}`]
        : []),
      ...(voix.has('ld') && voix.has('st')
        ? [`ld ${tour((i) => (i % 2 || N === 1 ? chante(rep.split(' '), '.'.repeat(debut) + bar(i).slice(debut), m, '~', debut) : `r:${m.n}`))}`]
        : []),
    ].join('\n'),
    F: [
      `${kit} ${orne(dernier, 1).slice(0, debut) + roulement(reste, m, kit)}`,
      ...(temps === 'rq' ? [`rq ${riq(dernier, m, true)}`] : []),
      `bs ${pose([{ at: 0, d: '1' }, ...[3, 2, 1].filter((k) => m.n - k * m.croche >= debut).map((k) => ({ at: m.n - k * m.croche, d: ['7,', '6,', '5,'][k - 1] }))], m.n, m.spb * 2)}`,
    ].join('\n'),
    F3: [
      `${kit} ${[...roulement(m.n, m, kit)].map((c, i) => (i % m.spb === 0 && i < debut ? 'D' : c)).join('')}`,
      ...(bas ? [`${bas} ${[...'.'.repeat(m.n)].map((_, i) => (i % m.spb === 0 ? (bas === 'kt' ? 'K' : 'D') : '.')).join('')}`] : []),
      `bs ${pose([{ at: 0, d: '1' }, ...[3, 2, 1].filter((k) => m.n - k * m.croche >= debut).map((k) => ({ at: m.n - k * m.croche, d: ['7,', '6,', '5,'][k - 1] }))], m.n, m.spb * 2)}`,
    ].join('\n'),
    K: [
      `${kit} ${seul}`,
      ...(bas ? [`${bas} ${seul.replace(/[TSK]/g, bas === 'kt' ? 'C' : 'T').replace(/D/g, bas === 'kt' ? 'K' : 'D')}`] : []),
      `bs ${fige('1')}`,
      ...(voix.has('st') ? [`st ${fige('1')}`] : []),
      ...(voix.has('ou') ? [`ou ${fige('1')}`] : []),
    ].join('\n'),
    E: [
      `${kit} ${joint([orne(b[0], 2), final])}`,
      ...(temps === 'rq' ? [`rq ${joint([riq(b[0], m, true), 'J' + '.'.repeat(m.n - 1)])}`] : []),
      ...(bas ? [`${bas} ${joint([grave(bas, b[0]), (bas === 'kt' ? 'K' : 'D') + '.'.repeat(m.n - 1)])}`] : []),
      `bs ${joint([basse(b[0], m, 0, 1), `1:${m.n}`])}`,
      `${voix.has('st') ? 'st' : 'ld'} ${joint([chante(chant[3].split(' '), b[0], m, lent), `1:${m.n}`])}`,
      ...(voix.has('ou') ? [`ou ${joint([chante(chant[3].split(' '), b[0], m), `1,:${m.n}`])}`] : []),
      ...(voix.has('pd') ? [`pd ${voix.has('ch') ? 'C' : '1'}:${m.n}`] : []),
    ].join('\n'),
  };
  for (const [k, v] of Object.entries(r.phr ?? {})) sec[k as Sec] = `${sec[k as Sec]}\n${v}`;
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
    prog: E.prog,
    ots: E.ots,
    maqam: r.maqam,
    sec,
    base: joint(b),
    vars: r.vars,
  };
}
/** Mélodies originales posées sur un rythme, pour les accompagnements du répertoire : les cordes en C, la réponse en D. */
export function phrasesDe(st: Style, cle: string): Partial<Record<Sec, string>> {
  const m = metrique(st),
    f = net(st.base ?? ''),
    b = f && f.length % m.n === 0 ? mesures(f, m.n) : ['D' + '.'.repeat(m.n - 1)],
    N = longueur({ ...st, f: b.join('') }),
    h = graine(cle),
    chant = CHANTS[h % CHANTS.length],
    rep = REPONSES[(h >>> 5) % REPONSES.length].split(' '),
    lent = (st.bpm[2] * st.beat) / 480 < 96 ? '~' : '',
    debut = m.n - Math.max(m.spb, Math.floor(m.n / 2 / m.spb) * m.spb),
    de = (i: number) => {
      const x = Math.floor((i * 4) / N);
      return chant.slice(x, Math.max(x + 1, Math.floor(((i + 1) * 4) / N))).flatMap((y) => y.split(' '));
    };
  return {
    C: `st ${joint(Array.from({ length: N }, (_, i) => chante(de(i), b[i % b.length], m, lent)))}`,
    D: `ld ${joint(Array.from({ length: N }, (_, i) => (i % 2 || N === 1 ? chante(rep, b[i % b.length], m, '~', debut) : `r:${m.n}`)))}`,
  };
}
/** Une variante du rythme : autres frappes, autre basse, même orchestre. */
export function varier(st: Style, v: Variante): Style {
  const m = metrique(st),
    f = net(v.f);
  if (f.length % m.n) throw new Error(`${st.id}~${v.id} : ${f.length} pas pour des mesures de ${m.n}`);
  const texte = Object.values(st.sec).join('\n'),
    kit =
      ['tb', 'dt', 'tr', 'bn', 'mr', 'bh', 'tl', 'df', 'mz'].find((k) => new RegExp(`^\\s*${k}\\s`, 'm').test(st.sec.A ?? '')) ??
      (/^\s*tb\s/m.test(texte) ? 'tb' : 'dt'),
    bas = ['do', 'tl', 'bh', 'nq', 'bn'].find((k) => k !== kit && new RegExp(`^\\s*${k}\\s`, 'm').test(texte)),
    aRiq = /^\s*rq\s/m.test(texte),
    b = mesures(f, m.n),
    mes = longueur({ ...st, f }),
    C = coeur(f, m, kit, mes),
    P = plusDe(v.plus),
    sec = { ...st.sec },
    dits = new Set(Object.values(P).flatMap((x) => x.map(([k]) => k.slice(0, 2)))),
    autres = ['tb', 'dt', 'tr', 'bn', 'mr', 'bh', 'tl', 'df', 'mz', 'nq', 'do', 'rq', 'cl'].join(' ');
  for (const s of ['A', 'B', 'C', 'D'] as const) {
    if (sec[s] === undefined) continue;
    sec[s] = [
      sec[s],
      `-${autres}`,
      C[s].k,
      `bs ${C[s].bs}`,
      ...(aRiq && !dits.has('rq') ? [`rq ${joint(b.map((x) => riq(x, m, false)))}`] : []),
      ...(bas && s !== 'A' && !dits.has(bas) ? [`${bas} ${joint(b.map((x) => grave(bas, x)))}`] : []),
      ...(['A', 'B', 'C', 'D'] as const).filter((x) => x <= s).flatMap((x) => P[x].map(([k, l]) => `${k} ${l}`)),
    ].join('\n');
  }
  return { ...st, id: `${st.id}~${v.id}`, fr: `${st.fr} : ${v.fr}`, ar: v.ar ?? st.ar, sec, base: joint(mesures(f, m.n)), vars: st.vars };
}

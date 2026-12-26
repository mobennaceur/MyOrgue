/* Traduit l'écriture compacte des rythmes en séquences de notes pour le moteur, et en fichiers MIDI standard.
   Percussions : une lettre par pas. Mélodies : « degré:durée » en pas, degrés du maqâm comptés depuis la fondamentale de l'accord (ou depuis la tonique après @). */
export type Region = 'tunisie' | 'charki' | 'liban' | 'cham' | 'egypte' | 'khaliji' | 'libye' | 'perso';
/** doc : frappes notées dans une source ; metre : mètre et tempo documentés, frappes reconstituées ; oreille : version d'auteur à valider par un musicien. */
export type Source = 'doc' | 'metre' | 'oreille' | 'perso';
export const TRACKS = ['drums', 'perc', 'bass', 'oud', 'strings', 'pads', 'lead', 'chords', 'piano', 'back'] as const;
export type Track = (typeof TRACKS)[number];
export const SECTIONS = ['I', 'A', 'B', 'C', 'D', 'F', 'F2', 'F3', 'F4', 'K', 'E'] as const;
export type Sec = (typeof SECTIONS)[number];
export interface Style {
  id: string;
  fr: string;
  ar: string;
  region: Region;
  num: number;
  beat: number;
  steps: number;
  bpm: [number, number, number];
  src: Source;
  about: string;
  swing?: number;
  prog: Partial<Record<Track, string>>;
  vol?: Partial<Record<Track, number>>;
  ots: string[];
  maqam?: string;
  sec: Partial<Record<Sec, string>>;
  meter: string;
  light?: string;
  /** Rythme d'origine, pour un rythme propre à un morceau. */
  de?: string;
  /** Sous-famille, frappes de base et variantes (voir styles/fabrique.ts). */
  genre?: string;
  base?: string;
  vars?: { id: string; fr: string; ar?: string; f: string; plus?: string }[];
}
export interface Note {
  t: number;
  d: number;
  kind: number;
  note: number;
  alt: number;
  vel: number;
  art: number;
}
export type Compiled = { bars: number[]; tracks: Note[][][] };
export const PPQ = 480,
  K_DRUM = 0,
  K_ROOT = 1,
  K_TONIC = 2,
  K_CHORD = 3,
  K_STAB = 4,
  LEGATO = 1,
  TREMOLO = 2,
  STRUM = 4,
  GRACE = 8,
  GHAMMAZ = 60;
type Hit = [key: number, vel: number];
const dtk = (d: number, t: number, k: number, x: Record<string, Hit> = {}): Record<string, Hit> => ({
  D: [d, 108],
  T: [t, 100],
  K: [k, 88],
  d: [d, 64],
  t: [t, 58],
  k: [k, 50],
  ...x,
});
export const KITS: Record<string, { track: Track; name: string; map: Record<string, Hit> }> = {
  tb: { track: 'perc', name: 'Darbouka', map: dtk(0, 1, 2, { S: [3, 106], s: [3, 72], P: [4, 96], p: [4, 66] }) },
  dt: { track: 'perc', name: 'Darbouka tunisienne', map: dtk(8, 9, 10, { S: [3, 100] }) },
  rq: { track: 'perc', name: 'Riq', map: dtk(12, 13, 14, { J: [15, 96], j: [16, 74], i: [16, 48], R: [17, 80] }) },
  df: { track: 'perc', name: 'Daf', map: dtk(20, 21, 22) },
  mz: { track: 'perc', name: 'Mazhar', map: dtk(23, 24, 24) },
  bn: { track: 'perc', name: 'Bendir', map: dtk(26, 27, 28) },
  sg: { track: 'perc', name: 'Sagat', map: { O: [84, 92], o: [84, 60], X: [85, 88], x: [85, 56] } },
  cl: { track: 'perc', name: 'Claquements', map: { X: [86, 96], x: [86, 66], Y: [87, 90], y: [87, 60], Z: [88, 92], z: [88, 62] } },
  mr: { track: 'perc', name: 'Mirwas', map: dtk(90, 91, 92) },
  tr: { track: 'perc', name: 'Tar khaliji', map: dtk(94, 95, 96) },
  qr: { track: 'perc', name: 'Qraqeb', map: { O: [100, 88], o: [100, 62], X: [101, 84], x: [101, 58] } },
  nq: { track: 'perc', name: 'Naqqarat', map: { D: [104, 98], d: [104, 62], T: [105, 92], t: [105, 58] } },
  sh: { track: 'perc', name: 'Shaker', map: { X: [106, 80], x: [106, 54], O: [107, 70], o: [107, 46] } },
  do: { track: 'drums', name: 'Dohola', map: dtk(6, 7, 7) },
  tl: { track: 'drums', name: 'Tabl baladi', map: dtk(30, 31, 32) },
  bh: { track: 'drums', name: 'Tabl bahri', map: dtk(98, 99, 99) },
  kt: {
    track: 'drums',
    name: 'Batterie',
    map: {
      K: [36, 108],
      k: [36, 72],
      S: [38, 104],
      s: [38, 60],
      R: [37, 92],
      C: [39, 100],
      c: [39, 66],
      h: [42, 72],
      g: [42, 46],
      H: [46, 84],
      P: [44, 70],
      Z: [49, 96],
      r: [51, 74],
      B: [53, 80],
      L: [41, 100],
      M: [45, 98],
      N: [48, 96],
    },
  },
};
const MELO: Record<string, { track: Track; vel: number; gate: number }> = {
  bs: { track: 'bass', vel: 100, gate: 0.9 },
  ou: { track: 'oud', vel: 92, gate: 1 },
  st: { track: 'strings', vel: 84, gate: 0.98 },
  pd: { track: 'pads', vel: 78, gate: 1 },
  ld: { track: 'lead', vel: 90, gate: 0.96 },
  ch: { track: 'chords', vel: 80, gate: 0.8 },
  pn: { track: 'piano', vel: 82, gate: 0.95 },
  bk: { track: 'back', vel: 76, gate: 1 },
};
/** Plancher des hauteurs de chaque piste : la fondamentale se place dans l'octave qui commence là. */
export const FLOOR: Record<Track, number> = {
  drums: 0,
  perc: 0,
  bass: 29,
  oud: 43,
  strings: 55,
  pads: 52,
  lead: 62,
  chords: 57,
  piano: 48,
  back: 45,
};
export class StyleError extends Error {}
const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
/** Réunit les lignes d'une section, avec reprise d'une autre (« +A ») et retrait d'une voix (« -st »). */
function gather(st: Style, sec: Sec, seen: Sec[] = []): Map<string, string> {
  const src = st.sec[sec];
  if (src === undefined) throw new StyleError(`${st.id} : section ${sec} absente`);
  if (seen.includes(sec)) throw new StyleError(`${st.id} : reprise en boucle ${sec}`);
  const out = new Map<string, string>();
  for (const l of lines(src)) {
    if (l[0] === '+') for (const x of l.slice(1).split(/\s+/)) gather(st, x as Sec, [...seen, sec]).forEach((v, k) => out.set(k, v));
    else if (l[0] === '-') for (const x of l.slice(1).split(/\s+/)) out.delete(x);
    else {
      const m = l.match(/^(\w\w\d?@?)\s+(.*)$/);
      if (!m) throw new StyleError(`${st.id} ${sec} : ligne illisible « ${l} »`);
      out.set(m[1], m[2]);
    }
  }
  return out;
}
/** Lignes complètes d'une section, reprises comprises : base de l'éditeur de rythmes. */
export const linesOf = (st: Style, sec: Sec): [string, string][] => (st.sec[sec] === undefined ? [] : [...gather(st, sec)]);
const stepTicks = (st: Style) => (st.num * st.beat) / st.steps,
  at = (st: Style, i: number) => {
    const w = stepTicks(st),
      sw = st.swing ?? 0.5;
    return Math.round(i % 2 && sw !== 0.5 ? (i - 1) * w + 2 * w * sw : i * w);
  };
function drumLine(st: Style, where: string, kit: string, s: string): { notes: Note[]; steps: number } {
  const K = KITS[kit.slice(0, 2)],
    notes: Note[] = [],
    w = stepTicks(st),
    g = s.replace(/[\s|]/g, '');
  if (g.length % st.steps) throw new StyleError(`${where} ${kit} : ${g.length} pas, il en faut un multiple de ${st.steps}`);
  const put = (t: number, [k, v]: Hit, f = 1) =>
    notes.push({ t: Math.round(t), d: 60, kind: K_DRUM, note: k, alt: 0, vel: Math.min(127, Math.round(v * f)), art: 0 });
  [...g].forEach((c, i) => {
    if (c === '.' || c === '_') return;
    const T = at(st, i),
      accent = i % (st.steps / st.num) === 0 ? 1 : 0.94,
      t = K.map.t ?? K.map.T ?? K.map.j,
      k = K.map.k ?? t;
    if (c === '=') {
      put(T, k, 0.95);
      put(T + w / 2, t, 1.05);
    } else if (c === '~') {
      put(T, t, 0.85);
      put(T + w / 3, k, 0.8);
      put(T + (2 * w) / 3, t, 1);
    } else {
      const h = K.map[c];
      if (!h) throw new StyleError(`${where} ${kit} : frappe inconnue « ${c} »`);
      put(T, h, accent);
    }
  });
  return { notes, steps: g.length };
}
function meloLine(st: Style, where: string, name: string, s: string): { notes: Note[]; steps: number } {
  const L = MELO[name.slice(0, 2)],
    tonic = name.includes('@'),
    notes: Note[] = [];
  let i = 0;
  for (const tok of s.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
    const m = tok.match(/^(r|C\d?|c-?\d|g|\d\d?)([,']*)([#b]?)([!?~%/^.]*):(\d+(?:\.\d+)?)([!?~%/^.]*)$/);
    if (!m) throw new StyleError(`${where} ${name} : note illisible « ${tok} »`);
    const [, what, oct, acc, m1, dur, m2] = m,
      mods = m1 + m2,
      n = +dur,
      t0 = at(st, Math.floor(i)) + (i % 1) * stepTicks(st),
      t1 = at(st, Math.floor(i + n)) + ((i + n) % 1) * stepTicks(st);
    i += n;
    if (what === 'r') continue;
    const up = [...oct].reduce((a, c) => a + (c === "'" ? 1 : -1), 0),
      vel = L.vel + (mods.match(/!/g)?.length ?? 0) * 16 - (mods.match(/\?/g)?.length ?? 0) * 22,
      art =
        (mods.includes('~') ? LEGATO : 0) | (mods.includes('%') ? TREMOLO : 0) | (mods.includes('/') ? STRUM : 0) | (mods.includes('^') ? GRACE : 0),
      gate = mods.includes('.') ? 0.45 : L.gate,
      base = {
        t: Math.round(t0),
        d: Math.max(30, Math.round((t1 - t0) * gate)),
        alt: acc === '#' ? 1 : acc === 'b' ? -1 : 0,
        vel: Math.max(20, Math.min(127, vel)),
        art,
      };
    if (what[0] === 'C') notes.push({ ...base, kind: K_STAB, note: what[1] ? +what[1] : 0 });
    else if (what[0] === 'c') notes.push({ ...base, kind: K_CHORD, note: +what.slice(1) - 1 + up * 3 });
    else notes.push({ ...base, kind: tonic ? K_TONIC : K_ROOT, note: what === 'g' ? GHAMMAZ + up : +what - 1 + up * 7 });
  }
  if (Math.abs(i / st.steps - Math.round(i / st.steps)) > 1e-6)
    throw new StyleError(`${where} ${name} : ${i} pas, il en faut un multiple de ${st.steps}`);
  return { notes, steps: Math.round(i) };
}
export function compileSection(st: Style, sec: Sec): { bars: number; tracks: Note[][] } {
  const got = [...gather(st, sec)].map(([k, v]) => ({
      k,
      ...(KITS[k.slice(0, 2)]
        ? drumLine(st, `${st.id} ${sec}`, k, v)
        : MELO[k.slice(0, 2)]
          ? meloLine(st, `${st.id} ${sec}`, k, v)
          : (() => {
              throw new StyleError(`${st.id} ${sec} : voix inconnue « ${k} »`);
            })()),
    })),
    bars = Math.max(1, ...got.map((g) => g.steps / st.steps)),
    len = bars * st.num * st.beat,
    tracks: Note[][] = TRACKS.map(() => []);
  for (const g of got) {
    const own = (g.steps / st.steps) * st.num * st.beat,
      tr = TRACKS.indexOf((KITS[g.k.slice(0, 2)] ?? MELO[g.k.slice(0, 2)]).track);
    if (bars % (g.steps / st.steps)) throw new StyleError(`${st.id} ${sec} ${g.k} : ${g.steps / st.steps} mesures dans une section de ${bars}`);
    for (let t = 0; t < len; t += own) for (const n of g.notes) tracks[tr].push({ ...n, t: n.t + t });
  }
  tracks.forEach((t) => t.sort((a, b) => a.t - b.t || a.note - b.note));
  return { bars, tracks };
}
const cache = new Map<string, Compiled>();
export function compile(st: Style): Compiled {
  const key = st.region === 'perso' ? '' : st.id;
  if (key && cache.has(key)) return cache.get(key)!;
  const out: Compiled = { bars: [], tracks: [] };
  for (const s of SECTIONS) {
    if (st.sec[s] === undefined) {
      out.bars.push(0);
      out.tracks.push(TRACKS.map(() => []));
    } else {
      const c = compileSection(st, s);
      out.bars.push(c.bars);
      out.tracks.push(c.tracks);
    }
  }
  if (key) cache.set(key, out);
  return out;
}
/** Forme binaire lue par le moteur (voir Style dans core/src/engine.h). */
export function pack(st: Style): Uint8Array {
  const c = compile(st),
    total = c.tracks.flat().reduce((s, t) => s + t.length, 0),
    b = new ArrayBuffer(284 + total * 12),
    v = new DataView(b),
    u = new Uint8Array(b);
  u.set([79, 83, 84, 49]);
  v.setUint16(4, st.num, true);
  v.setUint16(6, st.beat, true);
  v.setFloat32(8, st.bpm[2] * (st.beat / PPQ), true);
  c.bars.forEach((n, i) => {
    u[12 + i] = n;
  });
  TRACKS.forEach((t, i) => {
    u[24 + i * 4] = FLOOR[t];
    u[25 + i * 4] = 127;
  });
  let p = 284;
  c.tracks.forEach((sec, i) =>
    sec.forEach((t, j) => {
      v.setUint16(64 + (i * 10 + j) * 2, t.length, true);
      for (const n of t) {
        v.setUint32(p, n.t, true);
        v.setUint16(p + 4, n.d, true);
        v.setInt8(p + 6, n.note > 127 ? n.note - 256 : n.note);
        v.setInt8(p + 7, n.alt);
        u[p + 8] = n.vel;
        u[p + 9] = n.kind;
        u[p + 10] = n.art;
        p += 12;
      }
    }),
  );
  return u;
}
/** Le tempo affiché compte les temps du rythme ; le moteur compte des noires. */
export const toQuarter = (st: Style, bpm: number): number => (bpm * st.beat) / PPQ;
export const fromQuarter = (st: Style, q: number): number => (q * PPQ) / st.beat;

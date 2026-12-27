/* Traduit l'écriture compacte des rythmes en séquences de notes pour le moteur, et en fichiers MIDI standard.
   Percussions : une lettre par pas.
   Mélodies : « degré:durée » en pas, degrés comptés depuis la fondamentale de l'accord joué (ou depuis la tonique du maqâm après @).
     C = accord entier, C3 = ses trois premières notes, c2 = sa deuxième note, (1 3 5) = ces degrés ensemble, x et X = cordes étouffées grattées.
     hm 1:16 6m:16 4:16 5 7:16 / 1:16 b6:16 b3:16 b7:16 : suite d'accords d'une intro ou d'une fin, en majeur puis en mineur.
     ' et , : octaves ; # et b : altérations ; 3m, 7m, 3M : intervalle imposé ; ! fort ; ? doux ; . bref ; _ tenu jusqu'au bout ; ~ lié ; % trémolo ; / gratté vers le bas ; \\ vers le haut ; ^ petite note.
   Motifs : [spec|spec|…] puis une lettre par pas : a joue la première, b la deuxième… ; majuscule = accent ; « - » prolonge ; « . » silence. */
export type Region = 'tunisie' | 'charki' | 'liban' | 'cham' | 'egypte' | 'khaliji' | 'libye' | 'occident' | 'latin' | 'fete' | 'perso';
/** doc : frappes notées dans une source ; metre : mètre et tempo documentés, frappes reconstituées ; oreille : version d'auteur à valider par un musicien. */
/** doc : frappes publiées ou mesurées (styles/sources.ts) ; usage : modèle courant de la musique occidentale, latine ou de danse. */
export type Source = 'doc' | 'usage' | 'perso';
export const TRACKS = ['drums', 'perc', 'bass', 'oud', 'strings', 'pads', 'lead', 'chords', 'piano', 'back'] as const;
export type Track = (typeof TRACKS)[number];
/** Dans l'ordre des SEC_* du moteur : les nouvelles sections sont à la fin. */
export const SECTIONS = ['I', 'A', 'B', 'C', 'D', 'F', 'F2', 'F3', 'F4', 'K', 'E', 'I2', 'I3', 'E2', 'E3'] as const;
export type Sec = (typeof SECTIONS)[number];
/** serré : dans une octave ; guitare : six cordes ; puissance : quintes ; large ; jazz : sans fondamentale. */
export type Voicing = 'serre' | 'guitare' | 'puissance' | 'large' | 'jazz';
export const VOICINGS: Voicing[] = ['serre', 'guitare', 'puissance', 'large', 'jazz'];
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
  /** Batterie du rythme (kit_studio par défaut). */
  kit?: string;
  /** Harmonie : accords tonals (occident) ou intervalles du maqâm (par défaut). */
  harm?: 'tonal' | 'modal';
  /** Disposition des accords par piste, et note la plus grave de chaque piste. */
  voic?: Partial<Record<Track, Voicing>>;
  floor?: Partial<Record<Track, number>>;
  ots: string[];
  maqam?: string;
  sec: Partial<Record<Sec, string>>;
  meter: string;
  light?: string;
  /** Rythme d'origine, pour un rythme propre à un morceau. */
  de?: string;
  /** Sous-famille, frappes de base et variantes (voir styles/orchestre.ts). */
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
  /** Écart entre deux cordes d'un accord gratté, en millisecondes. */
  ms?: number;
}
export type Compiled = { bars: number[]; tracks: Note[][][] };
export const PPQ = 480,
  K_DRUM = 0,
  K_ROOT = 1,
  K_TONIC = 2,
  K_CHORD = 3,
  K_STAB = 4,
  K_SET = 5,
  LEGATO = 1,
  TREMOLO = 2,
  STRUM = 4,
  GRACE = 8,
  UP = 16,
  GHAMMAZ = 60;
type Hit = [key: number, vel: number];
const dtk = (d: number, t: number, k: number, x: Record<string, Hit> = {}): Record<string, Hit> => ({
  D: [d, 108],
  T: [t, 100],
  K: [k, 84],
  // frappes légères : onze à douze décibels sous les fortes, l'écart mesuré chez les percussionnistes ; le rythme de base reste au premier plan
  d: [d, 48],
  t: [t, 36],
  k: [k, 30],
  ...x,
});
export const KITS: Record<string, { track: Track; name: string; map: Record<string, Hit> }> = {
  tb: { track: 'perc', name: 'Darbouka', map: dtk(0, 1, 2, { S: [3, 106], s: [3, 58], P: [4, 96], p: [4, 54] }) },
  // e, m : doum et tak moyens ; A : tak le plus appuyé de la mesure ; S : طقّ, la frappe claquée
  dt: { track: 'perc', name: 'Darbouka tunisienne', map: dtk(8, 9, 10, { e: [8, 82], m: [9, 72], A: [9, 118], S: [11, 108], s: [11, 58] }) },
  rq: { track: 'perc', name: 'Riq', map: dtk(12, 13, 14, { J: [15, 96], j: [16, 74], i: [16, 48], R: [17, 80] }) },
  df: { track: 'perc', name: 'Daf', map: dtk(20, 21, 22) },
  mz: { track: 'perc', name: 'Mazhar', map: dtk(23, 24, 24) },
  bn: { track: 'perc', name: 'Bendir', map: dtk(26, 27, 28, { e: [26, 82], m: [27, 72], A: [27, 116], S: [29, 112], s: [29, 58] }) },
  sg: { track: 'perc', name: 'Sagat', map: { O: [84, 92], o: [84, 60], X: [85, 88], x: [85, 56] } },
  cl: { track: 'perc', name: 'Claquements', map: { X: [86, 96], x: [86, 66], Y: [87, 90], y: [87, 60], Z: [88, 92], z: [88, 62] } },
  mr: { track: 'perc', name: 'Mirwas', map: dtk(90, 91, 92) },
  tr: { track: 'perc', name: 'Tar khaliji', map: dtk(94, 95, 96) },
  qr: { track: 'perc', name: 'Chqacheq', map: { O: [100, 112], o: [100, 84], X: [101, 104], x: [101, 78] } },
  nq: { track: 'perc', name: 'Naqqarat', map: { D: [104, 98], d: [104, 46], T: [105, 92], t: [105, 40], K: [105, 74], k: [105, 32] } },
  sh: { track: 'perc', name: 'Shaker', map: { X: [106, 80], x: [106, 54], O: [107, 70], o: [107, 46] } },
  do: { track: 'perc', name: 'Dohola', map: dtk(6, 7, 7) },
  tl: { track: 'perc', name: 'Tabl baladi', map: dtk(30, 31, 32) },
  bh: { track: 'perc', name: 'Tabl bahri', map: dtk(98, 99, 99) },
  ta: { track: 'perc', name: 'Taarija', map: { D: [109, 96], d: [109, 64], T: [110, 92], t: [110, 60], K: [110, 80], k: [110, 48] } },
  cg: { track: 'perc', name: 'Congas', map: { O: [63, 100], o: [63, 72], S: [59, 104], s: [59, 74], M: [62, 84], m: [62, 58], T: [64, 100], t: [64, 74], h: [57, 50] } },
  bg: { track: 'perc', name: 'Bongos', map: { H: [60, 98], h: [60, 60], L: [61, 98], l: [61, 64], m: [58, 48] } },
  tp: { track: 'perc', name: 'Timbales', map: { H: [65, 100], h: [65, 66], L: [66, 100], l: [66, 66], R: [73, 92], r: [73, 60] } },
  cb: { track: 'perc', name: 'Cloche', map: { X: [56, 96], x: [56, 64], m: [55, 70], B: [80, 92], b: [80, 62] } },
  cv: { track: 'perc', name: 'Claves', map: { X: [75, 96], x: [75, 72] } },
  gu: { track: 'perc', name: 'Güiro', map: { L: [74, 88], s: [79, 66], S: [79, 86] } },
  mc: { track: 'perc', name: 'Maracas', map: { X: [70, 88], x: [70, 58], o: [71, 50] } },
  ca: { track: 'perc', name: 'Cabasa', map: { X: [69, 88], x: [69, 58] } },
  ag: { track: 'perc', name: 'Agogo', map: { H: [67, 88], h: [67, 62], L: [68, 88], l: [68, 62] } },
  tg: { track: 'perc', name: 'Triangle', map: { O: [81, 84], o: [81, 60], x: [82, 62] } },
  tm: { track: 'perc', name: 'Tambourin', map: { X: [54, 90], x: [54, 58] } },
  cj: { track: 'perc', name: 'Cajon', map: { B: [40, 100], b: [40, 66], S: [41, 98], s: [41, 56] } },
  cs: { track: 'perc', name: 'Castagnettes', map: { X: [42, 90], x: [42, 58] } },
  pa: { track: 'perc', name: 'Palmas', map: { X: [43, 92], x: [43, 62] } },
  gc: { track: 'perc', name: 'Grosse caisse de fanfare', map: { B: [44, 104], b: [45, 84] } },
  wb: { track: 'perc', name: 'Blocs', map: { H: [76, 88], h: [76, 60], L: [77, 88], l: [77, 60] } },
  sf: { track: 'perc', name: 'Sifflet', map: { X: [72, 84], x: [72, 60], L: [78, 80] } },
  vb: { track: 'perc', name: 'Vibraslap', map: { X: [83, 84] } },
  kt: {
    track: 'drums',
    name: 'Batterie',
    map: {
      K: [36, 108],
      k: [36, 76],
      n: [35, 92],
      S: [38, 106],
      s: [38, 66],
      x: [38, 34],
      Q: [40, 104],
      q: [40, 62],
      R: [37, 94],
      p: [37, 62],
      C: [39, 100],
      c: [39, 66],
      j: [42, 98],
      h: [42, 74],
      g: [42, 48],
      Y: [60, 94],
      y: [60, 68],
      H: [46, 90],
      P: [44, 76],
      Z: [49, 100],
      A: [57, 96],
      U: [55, 88],
      r: [51, 78],
      u: [51, 52],
      B: [53, 84],
      b: [56, 82],
      w: [59, 72],
      O: [54, 84],
      o: [54, 54],
      L: [41, 102],
      l: [43, 98],
      M: [45, 100],
      N: [48, 98],
      T: [50, 98],
      t: [48, 64],
    },
  },
};
const MELO: Record<string, { track: Track; vel: number; gate: number }> = {
  bs: { track: 'bass', vel: 100, gate: 0.9 },
  ou: { track: 'oud', vel: 92, gate: 1 },
  st: { track: 'strings', vel: 84, gate: 0.98 },
  pd: { track: 'pads', vel: 78, gate: 1 },
  ld: { track: 'lead', vel: 90, gate: 0.96 },
  ch: { track: 'chords', vel: 84, gate: 0.86 },
  pn: { track: 'piano', vel: 84, gate: 0.95 },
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
      // dans un roulement les deux mains frappent à mi-force, jamais effleurées
      mi = (h: Hit | undefined, v: number): Hit | undefined => h && [h[0], Math.max(h[1], v)],
      t = mi(K.map.t ?? K.map.T ?? K.map.j, 66)!,
      k = mi(K.map.k, 58) ?? t;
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
/** Une note écrite, sans sa durée : « C3!/ », « 5,? », « (1 3 5). ». */
interface Mot {
  notes: { kind: number; note: number; alt: number }[];
  vel: number;
  art: number;
  gate: number;
  ms?: number;
}
const MODS = '[!?~%/\\\\^._]*';
function mot(where: string, tok: string, tonic: boolean, L: { vel: number; gate: number }): Mot | null {
  const g = tok.match(new RegExp(`^(r|x|X|C\\d?|c-?\\d|g|\\d\\d?|\\([^)]*\\))([,']*)([#bmM]?)(${MODS})$`));
  if (!g) throw new StyleError(`${where} : note illisible « ${tok} »`);
  const [, what, oct, acc, mods] = g;
  if (what === 'r') return null;
  const up = [...oct].reduce((a, c) => a + (c === "'" ? 1 : -1), 0),
    nb = (c: string) => mods.split(c).length - 1,
    alt = acc === '#' ? 1 : acc === 'b' ? -1 : 0,
    // 3m, 7m, 3M… : intervalle mineur ou majeur imposé, que l'accord le contienne ou non
    fixe = (d: number, q: string) => 20 + (q === 'm' ? [0, 1, 3, 5, 6, 8, 10] : [0, 2, 4, 5, 7, 9, 11])[(d - 1) % 7],
    deg = (d: number, o: number, a: number, q = '') =>
      q === 'm' || q === 'M' ? { kind: K_ROOT, note: (o + Math.floor((d - 1) / 7)) * 7, alt: fixe(d, q) } : { kind: tonic ? K_TONIC : K_ROOT, note: d - 1 + o * 7, alt: a },
    out: Mot = {
      notes: [],
      vel: Math.max(18, Math.min(127, L.vel + nb('!') * 16 - nb('?') * 20)),
      art: (nb('~') ? LEGATO : 0) | (nb('%') ? TREMOLO : 0) | (nb('/') ? STRUM : 0) | (nb('\\') ? STRUM | UP : 0) | (nb('^') ? GRACE : 0),
      gate: nb('.') > 1 ? 0.28 : nb('.') ? 0.48 : nb('_') ? 1 : L.gate,
      ms: nb('/') + nb('\\') > 1 ? 26 : undefined,
    };
  if (what === 'x' || what === 'X') out.notes.push({ kind: K_DRUM, note: what === 'X' ? 13 : 12, alt: 0 });
  else if (what[0] === '(')
    for (const w of what.slice(1, -1).split(/\s+/).filter(Boolean)) {
      const q = w.match(/^(\d\d?)([,']*)([#bmM]?)$/);
      if (!q) throw new StyleError(`${where} : note illisible « ${w} » dans ${what}`);
      out.notes.push(deg(+q[1], up + [...q[2]].reduce((a, c) => a + (c === "'" ? 1 : -1), 0), alt + (q[3] === '#' ? 1 : q[3] === 'b' ? -1 : 0), q[3]));
    }
  else if (what[0] === 'C') out.notes.push({ kind: K_STAB, note: what[1] ? +what[1] : 0, alt });
  else if (what[0] === 'c') out.notes.push({ kind: K_CHORD, note: +what.slice(1) - 1 + up * 3, alt });
  else if (what === 'g') out.notes.push({ kind: tonic ? K_TONIC : K_ROOT, note: GHAMMAZ + up, alt });
  else out.notes.push(deg(+what, up, alt, acc));
  return out;
}
function meloLine(st: Style, where: string, name: string, s: string): { notes: Note[]; steps: number } {
  const L = MELO[name.slice(0, 2)],
    tonic = name.includes('@'),
    notes: Note[] = [],
    ici = `${where} ${name}`,
    tick = (i: number) => at(st, Math.floor(i)) + (i % 1) * stepTicks(st),
    joue = (m: Mot, i: number, n: number, accent = 0) => {
      const t0 = tick(i),
        t1 = tick(i + n);
      m.notes.forEach((q, k) =>
        notes.push({
          ...q,
          t: Math.round(t0) + (m.art & STRUM && m.notes.length > 1 ? Math.round(k * 10) : 0),
          d: Math.max(30, Math.round((t1 - t0) * m.gate)),
          vel: Math.max(18, Math.min(127, m.vel + accent)),
          art: m.notes.length > 1 ? m.art & ~STRUM & ~UP : m.art,
          ms: m.ms,
        }),
      );
    };
  let i = 0;
  const motif = s.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (motif) {
    const specs = motif[1].split('|').map((x) => mot(ici, x.trim(), tonic, L)),
      g = motif[2].replace(/[\s|]/g, '');
    for (let k = 0; k < g.length; k++) {
      const c = g[k];
      if (c === '.' || c === '-') continue;
      const n = c.toLowerCase().charCodeAt(0) - 97,
        m = specs[n];
      if (n < 0 || n >= specs.length) throw new StyleError(`${ici} : lettre « ${c} » sans note`);
      let len = 1;
      while (g[k + len] === '-') len++;
      if (m) joue(m, k, len, c !== c.toLowerCase() ? 14 : 0);
    }
    i = g.length;
  } else
    for (const tok of s
      .replace(/\([^)]*\)/g, (x) => x.replace(/\s+/g, '§'))
      .replace(/\|/g, ' ')
      .split(/\s+/)
      .filter(Boolean)) {
      const g = tok.replace(/§/g, ' ').match(new RegExp(`^(.+?):(\\d+(?:\\.\\d+)?)(${MODS})$`));
      if (!g) throw new StyleError(`${ici} : note illisible « ${tok} »`);
      const m = mot(ici, g[1] + g[3], tonic, L),
        n = +g[2];
      if (m) joue(m, i, n);
      i += n;
    }
  if (Math.abs(i / st.steps - Math.round(i / st.steps)) > 1e-6)
    throw new StyleError(`${where} ${name} : ${i} pas, il en faut un multiple de ${st.steps}`);
  return { notes, steps: Math.round(i) };
}
/* Numéros des accords dans core/src/theory.h. */
const TYPES: Record<string, number> = { '': 3, m: 4, '7': 5, m7: 6, maj7: 7, '6': 8, m6: 9, sus4: 10, sus2: 11, dim: 12, m7b5: 13, aug: 14, dim7: 16, '7sus4': 17, '9': 18, m9: 19, maj9: 20, '7b9': 25 };
const DEMI = [0, 2, 4, 5, 7, 9, 11];
/** Suite d'accords d'une intro ou d'une fin, comptée depuis l'accord joué. Deux suites si l'accord joué est majeur ou mineur ; « 1 » seul garde l'accord joué. */
function harmLine(st: Style, where: string, s: string): { notes: Note[]; steps: number } {
  const lire = (x: string) => {
      const out: { at: number; up: number; type: number }[] = [];
      let i = 0;
      for (const tok of x.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
        const g = tok.match(/^([#b]?)([1-7])([^:]*):(\d+)$/);
        if (!g || (g[3] && TYPES[g[3]] === undefined)) throw new StyleError(`${where} hm : accord illisible « ${tok} »`);
        const up = (DEMI[+g[2] - 1] + (g[1] === 'b' ? -1 : g[1] === '#' ? 1 : 0) + 12) % 12;
        out.push({ at: i, up, type: up === 0 && !g[3] ? 0 : TYPES[g[3]] });
        i += +g[4];
      }
      return { out, n: i };
    },
    [a, b] = s.split('/'),
    M = lire(a),
    N = b ? lire(b) : M;
  if (M.n % st.steps || M.n !== N.n || M.out.length !== N.out.length) throw new StyleError(`${where} hm : ${M.n} et ${N.n} pas, ${M.out.length} et ${N.out.length} accords`);
  return {
    steps: M.n,
    notes: M.out.map((q, k) => ({ t: at(st, q.at), d: 30, kind: K_SET, note: q.up, alt: q.type, vel: N.out[k].up, art: N.out[k].type })),
  };
}
export function compileSection(st: Style, sec: Sec): { bars: number; tracks: Note[][] } {
  const got = [...gather(st, sec)].map(([k, v]) => ({
      k,
      ...(k === 'hm'
        ? harmLine(st, `${st.id} ${sec}`, v)
        : KITS[k.slice(0, 2)]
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
      tr = g.k === 'hm' ? 0 : TRACKS.indexOf((KITS[g.k.slice(0, 2)] ?? MELO[g.k.slice(0, 2)]).track);
    if (bars % (g.steps / st.steps)) throw new StyleError(`${st.id} ${sec} ${g.k} : ${g.steps / st.steps} mesures dans une section de ${bars}`);
    for (let t = 0; t < len; t += own) for (const n of g.notes) tracks[tr].push({ ...n, t: n.t + t });
  }
  // un changement d'accord passe avant les notes du même instant
  tracks.forEach((t) => t.sort((a, b) => a.t - b.t || +(b.kind === K_SET) - +(a.kind === K_SET) || a.note - b.note));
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
/* Forme binaire lue par le moteur (styleFrom dans core/src/engine.cpp) : en-tête, mesures par section, pistes, nombre de notes, notes. */
const PISTES = 12 + SECTIONS.length + 1,
  COMPTES = PISTES + TRACKS.length * 4,
  EVENTS = COMPTES + SECTIONS.length * TRACKS.length * 2;
export function pack(st: Style): Uint8Array {
  const c = compile(st),
    total = c.tracks.flat().reduce((s, t) => s + t.length, 0),
    b = new ArrayBuffer(EVENTS + total * 12),
    v = new DataView(b),
    u = new Uint8Array(b);
  u.set([79, 83, 84, 50]);
  v.setUint16(4, st.num, true);
  v.setUint16(6, st.beat, true);
  v.setFloat32(8, st.bpm[2] * (st.beat / PPQ), true);
  c.bars.forEach((n, i) => {
    u[12 + i] = n;
  });
  TRACKS.forEach((t, i) => {
    u[PISTES + i * 4] = st.floor?.[t] ?? FLOOR[t];
    u[PISTES + 1 + i * 4] = 127;
    u[PISTES + 2 + i * 4] = Math.max(0, VOICINGS.indexOf(st.voic?.[t] ?? 'serre'));
  });
  let p = EVENTS;
  c.tracks.forEach((sec, i) =>
    sec.forEach((t, j) => {
      v.setUint16(COMPTES + (i * TRACKS.length + j) * 2, t.length, true);
      for (const n of t) {
        v.setUint32(p, n.t, true);
        v.setUint16(p + 4, n.d, true);
        v.setInt8(p + 6, n.note > 127 ? n.note - 256 : n.note);
        v.setInt8(p + 7, n.alt);
        u[p + 8] = n.vel;
        u[p + 9] = n.kind;
        u[p + 10] = n.art;
        u[p + 11] = n.ms ?? 0;
        p += 12;
      }
    }),
  );
  return u;
}
/** Le tempo affiché compte les temps du rythme ; le moteur compte des noires. */
export const toQuarter = (st: Style, bpm: number): number => (bpm * st.beat) / PPQ;
export const fromQuarter = (st: Style, q: number): number => (q * PPQ) / st.beat;

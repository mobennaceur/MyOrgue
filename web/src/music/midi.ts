/* Fichiers MIDI standard : lecture, écriture, et conversion avec le format du moteur. */
import * as O from '../engine/ops.ts';
import { voice } from './voices.ts';
export interface MidiEvent {
  tick: number;
  st: number;
  a: number;
  b: number;
  ch: number;
}
export interface MidiChannel {
  ch: number;
  name: string;
  program: number;
  notes: number;
  lo: number;
  hi: number;
}
export interface MidiSong {
  ppq: number;
  events: MidiEvent[];
  channels: MidiChannel[];
  ticks: number;
  seconds: number;
  bpm: number;
  title: string;
  meter: [number, number];
  cents?: number[];
}
export class MidiError extends Error {}
export function readMidi(data: ArrayBuffer): MidiSong {
  const v = new DataView(data),
    u = new Uint8Array(data);
  let p = 0;
  const tag = () => String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]);
  if (u.length < 14) throw new MidiError('fichier trop court');
  if (tag() === 'RIFF') {
    for (p = 12; p + 4 < u.length && tag() !== 'MThd'; p++);
  }
  if (tag() !== 'MThd') throw new MidiError('ce fichier n’est pas un fichier MIDI');
  const nTracks = v.getUint16(p + 10),
    div = v.getUint16(p + 12),
    smpte = div & 0x8000,
    ppq = smpte ? 480 : div,
    scale = smpte ? (480 * 2) / ((256 - (div >> 8)) * (div & 255)) : 1;
  p += 8 + v.getUint32(p + 4);
  const events: MidiEvent[] = [],
    names: string[] = new Array(16).fill('');
  let title = '',
    meter: [number, number] = [4, 4],
    cents: number[] | undefined;
  for (let t = 0; t < nTracks && p + 8 <= u.length; t++) {
    if (tag() !== 'MTrk') {
      p += 8 + v.getUint32(p + 4);
      t--;
      continue;
    }
    const end = Math.min(u.length, p + 8 + v.getUint32(p + 4));
    p += 8;
    let tick = 0,
      run = 0,
      name = '';
    const seen = new Set<number>(),
      num = () => {
        let n = 0,
          c = 0;
        do {
          c = u[p++];
          n = (n << 7) | (c & 127);
        } while (c & 128 && p < end);
        return n;
      };
    while (p < end) {
      tick += num();
      let s = u[p];
      if (s & 0x80) p++;
      else s = run;
      const T = Math.round(tick * scale);
      if (s === 0xff) {
        const k = u[p++],
          n = num(),
          text = () => {
            try {
              return new TextDecoder('utf-8', { fatal: true }).decode(u.subarray(p, p + n));
            } catch {
              return new TextDecoder('windows-1252').decode(u.subarray(p, p + n));
            }
          };
        if (k === 0x51 && n >= 3) events.push({ tick: T, st: 0xff, a: u[p], b: u[p + 1], ch: u[p + 2] });
        else if (k === 3) {
          name = text().trim();
          if (t === 0 && !title) title = name;
        } else if (k === 0x58 && events.length === 0) meter = [u[p], 1 << u[p + 1]];
        else if (k === 0x2f) {
          p += n;
          break;
        }
        p += n;
        run = 0;
      } else if (s === 0xf0 || s === 0xf7) {
        const n = num();
        if (n >= 20 && (u[p] === 0x7e || u[p] === 0x7f) && u[p + 2] === 8 && (u[p + 3] === 8 || u[p + 3] === 9)) {
          const two = u[p + 3] === 9,
            q = p + 7;
          cents = Array.from({ length: 12 }, (_, i) => (two ? (((u[q + i * 2] << 7) | u[q + i * 2 + 1]) - 8192) / 81.92 : u[q + i] - 64));
        }
        p += n;
        run = 0;
      } else if (s >= 0x80 && s < 0xf0) {
        run = s;
        const hi = s & 0xf0,
          one = hi === 0xc0 || hi === 0xd0,
          a = u[p++],
          b = one ? 0 : u[p++],
          ch = s & 15;
        if (hi !== 0xa0 && hi !== 0xd0) events.push({ tick: T, st: hi, a, b, ch });
        if (hi === 0x90 && b) seen.add(ch);
      } else p++;
    }
    p = end;
    for (const c of seen) if (!names[c]) names[c] = name;
  }
  events.forEach((e, i) => ((e as any).i = i));
  events.sort((a, b) => a.tick - b.tick || rank(a) - rank(b) || (a as any).i - (b as any).i);
  if (!events.some((e) => e.st === 0x90 && e.b)) throw new MidiError('ce fichier ne contient aucune note');
  const ch = new Map<number, MidiChannel>(),
    prog = new Array(16).fill(0);
  let seconds = 0,
    last = 0,
    us = 500000,
    bpm = 0;
  for (const e of events) {
    seconds += ((e.tick - last) * us) / ppq / 1e6;
    last = e.tick;
    if (e.st === 0xff) {
      us = (e.a << 16) | (e.b << 8) | e.ch;
      bpm ||= 6e7 / us;
    } else if (e.st === 0xc0) prog[e.ch] = e.a;
    else if (e.st === 0x90 && e.b) {
      const c = ch.get(e.ch) ?? { ch: e.ch, name: names[e.ch], program: prog[e.ch], notes: 0, lo: 127, hi: 0 };
      c.notes++;
      c.lo = Math.min(c.lo, e.a);
      c.hi = Math.max(c.hi, e.a);
      ch.set(e.ch, c);
    }
  }
  return { ppq, events, channels: [...ch.values()].sort((a, b) => a.ch - b.ch), ticks: last, seconds, bpm: bpm || 120, title, meter, cents };
}
const rank = (e: MidiEvent) =>
  e.st === 0xff ? 0 : e.st === 0xc0 || e.st === 0xb0 ? 1 : e.st === 0x80 || (e.st === 0x90 && !e.b) ? 2 : e.st === 0xe0 ? 3 : 4;
/** Sons General MIDI joués par les voix de MyOrgue. */
const GM: [number, string, number][] = [
  [3, 'piano', O.OP_PIANO],
  [4, 'droit', O.OP_PIANO],
  [6, 'rhodes', O.OP_PIANO],
  [8, 'cordes_pincees', O.OP_CHORDS],
  [14, 'vibraphone', O.OP_CHORDS],
  [16, 'qanun', O.OP_CHORDS],
  [19, 'org_rotary', O.OP_CHORDS],
  [21, 'org_tarab', O.OP_CHORDS],
  [22, 'accordeon', O.OP_LEAD],
  [23, 'harmonica', O.OP_LEAD],
  [24, 'accordeon_sec', O.OP_LEAD],
  [25, 'guitare', O.OP_CHORDS],
  [26, 'guitare_folk', O.OP_CHORDS],
  [28, 'guitare_claire', O.OP_CHORDS],
  [29, 'guitare_etouffee', O.OP_CHORDS],
  [32, 'guitare_saturee', O.OP_CHORDS],
  [33, 'contrebasse', O.OP_BASS],
  [34, 'basse', O.OP_BASS],
  [35, 'basse_mediator', O.OP_BASS],
  [36, 'basse_ronde', O.OP_BASS],
  [38, 'basse', O.OP_BASS],
  [40, 'basse_syn', O.OP_BASS],
  [42, 'violon', O.OP_LEAD],
  [43, 'cordes', O.OP_STRINGS],
  [44, 'contrebasse', O.OP_BASS],
  [45, 'cordes', O.OP_STRINGS],
  [46, 'cordes_pincees', O.OP_STRINGS],
  [47, 'qanun', O.OP_CHORDS],
  [48, 'cordes_courtes', O.OP_STRINGS],
  [50, 'firqa', O.OP_STRINGS],
  [52, 'cordes', O.OP_STRINGS],
  [55, 'choeur', O.OP_PADS],
  [56, 'cordes_courtes', O.OP_STRINGS],
  [57, 'trompette', O.OP_LEAD],
  [58, 'trombone', O.OP_LEAD],
  [59, 'tuba', O.OP_BASS],
  [60, 'trompette', O.OP_LEAD],
  [62, 'cuivres', O.OP_STRINGS],
  [64, 'syn_brass', O.OP_STRINGS],
  [66, 'saxophone', O.OP_LEAD],
  [68, 'saxo_tenor', O.OP_LEAD],
  [70, 'clarinette', O.OP_LEAD],
  [72, 'clarinette', O.OP_LEAD],
  [75, 'flute', O.OP_LEAD],
  [80, 'nay', O.OP_LEAD],
  [88, 'syn_lead', O.OP_LEAD],
  [96, 'pad_chaud', O.OP_PADS],
  [104, 'pad_cristal', O.OP_PADS],
  [105, 'saz', O.OP_OUD],
  [106, 'banjo', O.OP_OUD],
  [107, 'buzuq', O.OP_OUD],
  [109, 'qanun', O.OP_CHORDS],
  [110, 'mezoued', O.OP_LEAD],
  [111, 'kamanja', O.OP_LEAD],
  [112, 'zurna', O.OP_LEAD],
  [128, 'pad_cristal', O.OP_CHORDS],
];
export const fromGm = (program: number): { voice: string; track: number } => {
  const g = GM.find(([to]) => program < to) ?? GM[0];
  return { voice: g[1], track: g[2] };
};
const TO_GM: Record<string, number> = {
  oud: 24,
  qanun: 107,
  nay: 75,
  ney: 77,
  violon: 40,
  kamanja: 110,
  mizmar: 68,
  zurna: 111,
  accordeon: 21,
  buzuq: 105,
  saz: 104,
  mezoued: 109,
  firqa: 48,
  cordes: 48,
  choeur: 52,
  flute: 73,
  piano: 0,
  droit: 1,
  rhodes: 4,
  guitare: 24,
  guitare_folk: 25,
  guitare_claire: 27,
  guitare_etouffee: 28,
  guitare_saturee: 30,
  guitare_rock: 30,
  contrebasse: 32,
  basse: 33,
  basse_mediator: 34,
  basse_ronde: 35,
  guembri: 43,
  vibraphone: 11,
  banjo: 105,
  harmonica: 22,
  mandole: 25,
  ghaita: 111,
  cordes_courtes: 48,
  cordes_pincees: 45,
  accordeon_sec: 23,
  trompette: 56,
  trombone: 57,
  tuba: 58,
  saxophone: 65,
  saxo_tenor: 66,
  clarinette: 71,
  cuivres: 61,
  cuivres_courts: 61,
  basse_syn: 38,
  syn_brass: 62,
  syn_lead: 81,
  syn_oriental: 80,
  pad_chaud: 89,
  pad_cristal: 98,
  pad_voix: 91,
  bourdon: 89,
  org_rotary: 18,
};
export const toGm = (id: string): number => TO_GM[id] ?? (id.startsWith('org_') ? 16 : 80);
export interface SongTrack {
  ch: number;
  voice: string;
  track: number;
  mute: boolean;
  drums: boolean;
  name: string;
  notes: number;
  /** Canal d'origine, quand la piste en a été séparée. */
  de?: number;
}
/** Dans un fichier General MIDI, congas, bongos et autres petites percussions partagent le canal de la batterie : elles ont ici leur propre piste. */
const petite = (key: number) => key >= 60;
export const songTracks = (m: MidiSong): SongTrack[] => {
  const pris = new Set(m.channels.map((c) => c.ch)),
    libre = Array.from({ length: 16 }, (_, i) => i).find((c) => c !== 9 && !pris.has(c)),
    base = { mute: false };
  return m.channels.flatMap((c): SongTrack[] => {
    if (c.ch !== 9) return [{ ...base, ch: c.ch, drums: false, name: c.name || 'Canal ' + (c.ch + 1), notes: c.notes, ...fromGm(c.program) }];
    const n = m.events.filter((e) => e.st === 0x90 && e.b && e.ch === 9 && petite(e.a)).length,
      kit: SongTrack = { ...base, ch: 9, drums: true, name: c.name || 'Batterie', notes: c.notes - (libre === undefined ? 0 : n), voice: 'kit_studio', track: O.OP_DRUMS };
    if (!n || libre === undefined) return [kit];
    return [kit, { ...base, ch: libre, de: 9, drums: true, name: 'Percussions', notes: n, voice: 'percussions', track: O.OP_PERC }];
  });
};
/** Forme binaire « OSG1 » lue par le moteur. Les changements de programme du fichier sont remplacés par les voix choisies. */
export function packSong(events: MidiEvent[], ppq: number, tracks: { ch: number; voice: string; de?: number }[]): ArrayBuffer {
  const part = tracks.find((t) => t.de === 9)?.ch,
    list: MidiEvent[] = [
      ...tracks.map((t) => {
        const n = voice(t.voice).n;
        return { tick: 0, st: 0xc0, a: n & 127, b: n >> 7, ch: t.ch };
      }),
      ...events
        .filter((e) => e.st !== 0xc0)
        .map((e) => (part !== undefined && e.ch === 9 && (e.st === 0x90 || e.st === 0x80) && petite(e.a) ? { ...e, ch: part } : e)),
    ],
    b = new ArrayBuffer(12 + list.length * 8),
    v = new DataView(b);
  new Uint8Array(b).set([79, 83, 71, 49]);
  v.setUint32(4, list.length, true);
  v.setFloat32(8, ppq, true);
  list.forEach((e, i) => {
    const p = 12 + i * 8;
    v.setUint32(p, e.tick, true);
    v.setUint8(p + 4, e.st);
    v.setUint8(p + 5, e.a);
    v.setUint8(p + 6, e.b);
    v.setUint8(p + 7, e.ch);
  });
  return b;
}
// ----- écriture -----
export interface OutTrack {
  name: string;
  ch: number;
  gm?: number;
  notes: { t: number; d: number; key: number; vel: number; cents: number }[];
}
const vlq = (n: number) => {
    const o = [n & 127];
    while ((n >>= 7)) o.unshift((n & 127) | 128);
    return o;
  },
  text = (k: number, s: string) => {
    const b = [...new TextEncoder().encode(s)];
    return [0xff, k, ...vlq(b.length), ...b];
  };
/** Écrit un fichier de format 1. Les quarts de ton sont portés deux fois : molette de hauteur sur chaque canal, et message d'accordage universel relu par MyOrgue. */
export function writeMidi(
  tracks: OutTrack[],
  o: {
    ppq?: number;
    title: string;
    tempo: { t: number; bpm: number }[];
    meter?: [number, number];
    markers?: { t: number; text: string }[];
    cents?: number[];
  },
): Uint8Array<ArrayBuffer> {
  const ppq = o.ppq ?? 480,
    chunk = (ev: { t: number; r: number; b: number[] }[]) => {
      ev.sort((a, b) => a.t - b.t || a.r - b.r);
      const out: number[] = [];
      let last = 0;
      for (const e of ev) {
        out.push(...vlq(Math.max(0, e.t - last)), ...e.b);
        last = e.t;
      }
      out.push(0, 0xff, 0x2f, 0);
      const n = out.length;
      return [0x4d, 0x54, 0x72, 0x6b, (n >> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255, ...out];
    };
  const head: { t: number; r: number; b: number[] }[] = [
    { t: 0, r: 0, b: text(3, o.title) },
    { t: 0, r: 0, b: [0xff, 0x58, 4, o.meter?.[0] ?? 4, Math.log2(o.meter?.[1] ?? 4), 24, 8] },
  ];
  for (const x of o.tempo) {
    const us = Math.round(6e7 / x.bpm);
    head.push({ t: Math.round(x.t), r: 1, b: [0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255] });
  }
  for (const m of o.markers ?? []) head.push({ t: Math.round(m.t), r: 2, b: text(6, m.text) });
  if (o.cents?.some((c) => c)) {
    const body = [
      0x7e,
      0x7f,
      8,
      9,
      3,
      0x7f,
      0x7f,
      ...o.cents.flatMap((c) => {
        const n = Math.max(0, Math.min(16383, Math.round(8192 + c * 81.92)));
        return [n >> 7, n & 127];
      }),
      0xf7,
    ];
    head.push({ t: 0, r: 3, b: [0xf0, ...vlq(body.length), ...body] });
  }
  const out = [chunk(head)];
  for (const tr of tracks) {
    if (!tr.notes.length) continue;
    const ev: { t: number; r: number; b: number[] }[] = [{ t: 0, r: 0, b: text(3, tr.name) }],
      c = tr.ch;
    if (tr.gm !== undefined && c !== 9) ev.push({ t: 0, r: 1, b: [0xc0 | c, tr.gm] });
    if (c !== 9)
      for (const [a, b] of [
        [101, 0],
        [100, 0],
        [6, 2],
        [38, 0],
      ])
        ev.push({ t: 0, r: 1, b: [0xb0 | c, a, b] });
    let bend = 0;
    for (const n of [...tr.notes].sort((a, b) => a.t - b.t)) {
      const t = Math.max(0, Math.round(n.t)),
        k = Math.max(0, Math.min(127, n.key));
      if (c !== 9 && Math.abs(n.cents - bend) > 0.5) {
        bend = n.cents;
        const w = Math.max(0, Math.min(16383, Math.round(8192 + bend * 40.96)));
        ev.push({ t, r: 3, b: [0xe0 | c, w & 127, w >> 7] });
      }
      ev.push({ t, r: 4, b: [0x90 | c, k, Math.max(1, Math.min(127, n.vel))] });
      ev.push({ t: Math.max(t + 1, Math.round(n.t + n.d)), r: 2, b: [0x80 | c, k, 0] });
    }
    out.push(chunk(ev));
  }
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, out.length, ppq >> 8, ppq & 255, ...out.flat()]);
}
/** Frappes de MyOrgue vers la carte General MIDI, pour rester audibles dans un autre logiciel. */
const HIT: Record<number, number> = {
  0: 64,
  1: 62,
  2: 63,
  3: 62,
  4: 63,
  6: 64,
  7: 63,
  8: 64,
  9: 62,
  10: 63,
  12: 54,
  13: 54,
  14: 54,
  15: 54,
  16: 54,
  17: 54,
  20: 36,
  21: 54,
  22: 54,
  23: 36,
  24: 54,
  26: 64,
  27: 62,
  28: 63,
  30: 41,
  31: 37,
  32: 37,
  84: 81,
  85: 80,
  86: 39,
  87: 39,
  88: 39,
  90: 61,
  91: 60,
  92: 60,
  94: 64,
  95: 62,
  96: 63,
  98: 41,
  99: 45,
  100: 76,
  101: 77,
  104: 61,
  105: 60,
  106: 70,
  107: 69,
  109: 61,
  110: 60,
  40: 64,
  41: 62,
  42: 75,
  43: 39,
  44: 36,
  45: 35,
};
/** kit : la touche vient de la batterie, qui suit déjà la carte General MIDI, sauf son charleston entrouvert. */
export const gmHit = (k: number, kit = false): number => (kit ? (k === 60 ? 46 : k) : (HIT[k] ?? k));
/** Notes relevées par le moteur : {temps, tic, piste, touche, cents, vélocité}. */
export function pairNotes(rec: Float32Array): {
  tracks: Map<number, OutTrack['notes']>;
  tempo: { t: number; bpm: number }[];
  t0: number;
  end: number;
} {
  const n = rec.length / 6,
    open = new Map<number, OutTrack['notes'][number][]>(),
    tracks = new Map<number, OutTrack['notes']>(),
    tempo: { t: number; bpm: number }[] = [];
  if (!n) return { tracks, tempo: [{ t: 0, bpm: 120 }], t0: 0, end: 0 };
  const t0 = rec[1];
  let ps = rec[0],
    pt = rec[1],
    end = 0;
  for (let i = 0; i < n; i++) {
    const [s, tick, part, key, cents, vel] = rec.subarray(i * 6, i * 6 + 6),
      t = tick - t0;
    if (s - ps > 0.4) {
      const bpm = Math.round((((tick - pt) / 480) * 600) / (s - ps)) / 10;
      if (bpm > 10 && Math.abs((tempo.at(-1)?.bpm ?? 0) - bpm) > 0.6) tempo.push({ t: tempo.length ? pt - t0 : 0, bpm });
      ps = s;
      pt = tick;
    }
    end = Math.max(end, t);
    const id = part * 256 + key;
    if (vel > 0) {
      const note = { t, d: part < 2 ? 60 : 0, key, vel: Math.round(vel * 127), cents: Math.round(cents * 10) / 10 };
      let a = tracks.get(part);
      if (!a) tracks.set(part, (a = []));
      a.push(note);
      if (part >= 2) {
        const o = open.get(id);
        if (o) o.push(note);
        else open.set(id, [note]);
      }
    } else {
      const o = open.get(id)?.shift();
      if (o) o.d = Math.max(10, t - o.t);
    }
  }
  open.forEach((o) =>
    o.forEach((x) => {
      x.d = Math.max(60, end - x.t);
    }),
  );
  return { tracks, tempo: tempo.length ? tempo : [{ t: 0, bpm: 120 }], t0, end };
}
/** En-tête WAV 16 bits stéréo. */
export function wavHeader(frames: number, rate: number): Uint8Array<ArrayBuffer> {
  const b = new ArrayBuffer(44),
    v = new DataView(b),
    s = (p: number, t: string) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
  s(0, 'RIFF');
  v.setUint32(4, 36 + frames * 4, true);
  s(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  s(36, 'data');
  v.setUint32(40, frames * 4, true);
  return new Uint8Array(b);
}

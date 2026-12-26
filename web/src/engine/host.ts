/* Relie le panneau au moteur : n'envoie que ce qui change, charge les sons à la demande et sait tout rejouer si iOS coupe le moteur. */
import { batch, signal } from '@preact/signals';
import { pack, type Style } from '../music/compile.ts';
import { voice, voiceByN } from '../music/voices.ts';
import { type Cmd, commands, type Panel, voicesOf } from '../state/panel.ts';
import { AppLink, isApp } from './ios.ts';
import { type Events, type Link } from './link.ts';
import * as O from './ops.ts';
import { WebLink } from './web.ts';
export type Power = 'off' | 'starting' | 'on' | 'asleep';
export const power = signal<Power>('off'),
  problem = signal(''),
  loading = signal<string[]>([]),
  midiPorts = signal<string[]>([]),
  latency = signal(0),
  rate = signal(48000);
/** Dernier état brut du moteur, lu par les dessins animés sans passer par Preact. */
export const raw = new Float32Array(64);
export const playing = signal(false),
  section = signal(1),
  next = signal(-1),
  bar = signal(0),
  bars = signal(1),
  beat = signal(0),
  root = signal(0),
  chord = signal(0),
  degree = signal(0),
  sync = signal(false),
  counting = signal(0),
  songOn = signal(false),
  audioOn = signal(false),
  chartPos = signal(0),
  liveStyle = signal('');
export let link: Link | null = null;
const sent = new Map<string, Cmd>(),
  have = new Set<number>(),
  asked = new Set<string>(),
  slots: string[] = new Array(8).fill('');
let slot = 0,
  styleKey = '',
  last: { p: Panel; s: Style } | null = null,
  pieces: { s: Style; bpm: number }[] = [];
export const listeners = {
  notes: new Set<(n: Float32Array) => void>(),
  tape: new Set<(a: Int16Array) => void>(),
  tapeEnd: new Set<(i?: { file: string; seconds: number; url?: string }) => void>(),
  ready: new Set<() => void | Promise<void>>(),
  stopped: new Set<() => void>(),
};
const same = (a: Cmd | undefined, b: Cmd) => !!a && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4];
const events: Events = {
  state(s) {
    raw.set(s as any);
    const was = playing.peek();
    batch(() => {
      playing.value = s[O.ST_PLAYING] > 0;
      section.value = s[O.ST_SECTION];
      next.value = s[O.ST_NEXT];
      bar.value = s[O.ST_BAR];
      bars.value = s[O.ST_BARS];
      beat.value = Math.floor(s[O.ST_BEAT] + 0.001);
      root.value = s[O.ST_ROOT];
      chord.value = s[O.ST_CHORD];
      degree.value = s[O.ST_DEGREE];
      sync.value = s[O.ST_SYNC] > 0;
      counting.value = s[O.ST_COUNTING];
      songOn.value = s[O.ST_SONG_ON] > 0;
      audioOn.value = s[O.ST_AUDIO_ON] > 0;
      chartPos.value = s[O.ST_CHART_POS];
      liveStyle.value = slots[s[O.ST_STYLE]] ?? '';
    });
    if (was && !playing.peek()) listeners.stopped.forEach((f) => f());
  },
  notes: (n) => listeners.notes.forEach((f) => f(n)),
  tape: (a) => listeners.tape.forEach((f) => f(a)),
  tapeEnd: (i) => listeners.tapeEnd.forEach((f) => f(i)),
  error: (m) => {
    problem.value = m;
  },
  midi: (p) => {
    midiPorts.value = p;
  },
  loaded(n) {
    have.add(n);
    const id = voiceByN(n)?.id;
    loading.value = loading.value.filter((x) => x !== id);
  },
  lost() {
    if (power.peek() === 'on') power.value = 'asleep';
  },
};
/** À appeler depuis un toucher : iOS n'autorise le son qu'à ce moment-là. */
export async function start(): Promise<void> {
  if (power.peek() === 'starting') return;
  const woke = link && power.peek() === 'asleep' ? await link.wake().catch(() => false) : false;
  if (woke) {
    power.value = 'on';
    return;
  }
  link?.close();
  power.value = 'starting';
  problem.value = '';
  sent.clear();
  have.clear();
  asked.clear();
  slots.fill('');
  slot = 0;
  styleKey = '';
  loading.value = [];
  try {
    const l: Link = isApp() ? new AppLink(events) : new WebLink(events);
    link = l;
    await l.open();
    latency.value = l.latency;
    rate.value = l.rate;
    power.value = 'on';
    if (last) push(last.p, last.s);
    if (pieces.length) loadPieces(pieces);
    for (const f of listeners.ready) await f();
  } catch (e) {
    link?.close();
    link = null;
    power.value = 'off';
    problem.value = String((e as Error).message ?? e);
  }
}
export async function check(): Promise<void> {
  if (power.peek() === 'on' && link && !(await link.wake().catch(() => false))) power.value = 'asleep';
}
let started = -1e9;
/** Un départ vient d'être demandé : l'arrêt annoncé juste après concerne le morceau précédent. */
export const recentStart = (): boolean => performance.now() - started < 400;
export const send = (...c: number[][]): void => {
  if (c.some((x) => x[0] === O.CMD_START)) started = performance.now();
  if (link && power.peek() === 'on') link.cmds(c.flatMap((x) => [x[0], x[1] ?? 0, x[2] ?? 0, x[3] ?? 0, x[4] ?? 0]));
};
export const keyDown = (k: number, v: number): void => send([O.CMD_KEY_DOWN, k, v]);
export const keyUp = (k: number): void => send([O.CMD_KEY_UP, k]);
export function need(ids: string[]): void {
  if (!link || power.peek() !== 'on') return;
  for (const id of ids) {
    if (asked.has(id)) continue;
    const v = voice(id);
    if (v.id !== id) continue;
    asked.add(id);
    if (v.family === 'perso') continue;
    if (!v.pack) {
      link.synth(v.n, v.p);
      have.add(v.n);
      continue;
    }
    loading.value = [...loading.value, id];
    const l = link;
    l.pack(v.n, v.pack, v.p).catch((e) => {
      if (link !== l) return;
      asked.delete(id);
      loading.value = loading.value.filter((x) => x !== id);
      problem.value = `« ${v.fr} » n’a pas pu être chargé. ${navigator.onLine === false ? 'Vous êtes hors ligne : ouvrez une fois l’application avec Internet pour garder les sons.' : String(e.message ?? e)}`;
    });
  }
}
const styled = (k: string) => k.startsWith('tr:') || k === 'tempo' || k === 'meter',
  flat = (m: Map<string, Cmd>) => [...m].filter(([k]) => styled(k)).flatMap(([, c]) => c);
/** Compare le panneau à ce que le moteur connaît déjà et envoie la différence. */
export function push(p: Panel, s: Style): void {
  last = { p, s };
  if (!link || power.peek() !== 'on') return;
  const now = commands(p, s),
    key = s.id + '|' + JSON.stringify(s.region === 'perso' ? s.sec : 0) + s.num + s.beat,
    out: Cmd[] = [],
    moved = key !== styleKey;
  let touched = false;
  need(voicesOf(p, s));
  if (moved) {
    const run = playing.peek(),
      to = run ? (slot + 1) % 4 : slot;
    try {
      link.style(to, pack(s));
    } catch (e) {
      problem.value = String((e as Error).message);
      return;
    }
    link.setup(to, flat(now));
    slot = to;
    slots[to] = s.id;
    styleKey = key;
    for (const [k, c] of now) if (styled(k)) sent.set(k, c);
  }
  for (const [k, c] of now)
    if (!same(sent.get(k), c)) {
      sent.set(k, c);
      out.push(c);
      touched ||= styled(k);
    }
  if (out.length) link.cmds(out.flat());
  if (moved && !pieces.length) link.cmds([O.CMD_STYLE, slot, 0, 0, 0]);
  if (touched && !moved) link.setup(slot, flat(now));
  if (touched) pieces.forEach((q, i) => link!.setup(4 + i, flat(commands({ ...p, bpm: q.bpm }, q.s))));
}
/** Morceau à plusieurs rythmes : chacun est prêt dans sa case (4 à 7), avec ses instruments et son tempo. */
export function loadPieces(list: { s: Style; bpm: number }[]): void {
  pieces = list;
  const p = last?.p;
  if (!link || !p || power.peek() !== 'on') return;
  list.forEach(({ s, bpm }, i) => {
    const q = { ...p, bpm };
    link!.style(4 + i, pack(s));
    link!.setup(4 + i, flat(commands(q, s)));
    slots[4 + i] = s.id;
    need(voicesOf(q, s));
  });
  if (list.length) send([O.CMD_STYLE, 4]);
}
/** Fin du morceau : le rythme du panneau reprend sa place, avec ses propres sons. */
export function leavePieces(): void {
  if (!pieces.length) return;
  pieces = [];
  send([O.CMD_CHART, 0], [O.CMD_STYLE, slot]);
}
export const inPiece = (): boolean => pieces.length > 0;
/** Relance un essai de chargement après une coupure réseau. */
export const retry = (): void => {
  if (last) need(voicesOf(last.p, last.s));
};

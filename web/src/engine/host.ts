/* Relie le panneau au moteur : le prépare avant le premier toucher, n'envoie que ce qui change, charge les sons à la demande et sait tout rejouer si iOS coupe le moteur. */
import { batch, signal } from '@preact/signals';
import { pack, type Style } from '../music/compile.ts';
import { voice, voiceByN } from '../music/voices.ts';
import { type Cmd, commands, type Panel, voicesOf } from '../state/panel.ts';
import { AppLink, isApp } from './ios.ts';
import { type Events, type Link } from './link.ts';
import * as O from './ops.ts';
import { WebLink } from './web.ts';
/** off : aucun toucher encore. asleep : iOS a coupé le son, un toucher le rend. */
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
  paused = signal(false),
  liveSlot = signal(0),
  section = signal(1),
  next = signal(-1),
  /** Intro choisie à l'arrêt : elle partira avec la lecture. */
  armed = signal(-1),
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
/** Rythme d'un morceau : ses instruments, son tempo et, s'il module, son maqâm. */
export interface Slot {
  s: Style;
  bpm: number;
  maqam?: string;
  tonic?: number;
}
export let link: Link | null = null;
const sent = new Map<string, Cmd>(),
  have = new Set<number>(),
  asked = new Set<string>(),
  slots: string[] = new Array(12).fill('');
let slot = 0,
  styleKey = '',
  last: { p: Panel; s: Style } | null = null,
  pieces: Slot[] = [],
  road: Uint8Array | null = null, // grille d'accords en place
  up = false, // le moteur reçoit réglages et sons, même tant qu'iOS retient la sortie
  building: Promise<void> | null = null,
  rising: Promise<void> | null = null,
  first: { k: number; v: number; at: number } | null = null;
const early: number[] = [], // commandes données avant que le son sorte
  down = new Map<number, number>(); // touches tenues pendant l'attente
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
      paused.value = s[O.ST_PAUSED] > 0;
      liveSlot.value = s[O.ST_STYLE];
      section.value = s[O.ST_SECTION];
      next.value = s[O.ST_NEXT];
      armed.value = s[O.ST_ARMED];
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
    allege();
    if (retenu && !enRoute().length) reprendre();
  },
  lost() {
    if (power.peek() === 'on') power.value = 'asleep';
  },
  back() {
    if (power.peek() === 'asleep') void start();
  },
};
/** Mémoire occupée par chaque banque ouverte, et dernier rythme qui s'en est servi : au-delà du plafond, la plus ancienne est rendue. */
const poids = new Map<number, number>(),
  usage = new Map<number, number>(),
  PLAFOND = 150e6;
let horloge = 0;
const voulus = (): Set<number> => new Set(last ? [...voicesOf(last.p, last.s), ...pieces.flatMap((q) => voicesOf(last!.p, q.s))].map((id) => voice(id).n) : []);
function allege(): void {
  let total = [...poids.values()].reduce((a, b) => a + b, 0);
  if (total <= PLAFOND || !link?.unload) return;
  const garde = voulus();
  for (const n of [...poids.keys()].sort((a, b) => (usage.get(a) ?? 0) - (usage.get(b) ?? 0))) {
    if (total <= PLAFOND) return;
    if (garde.has(n) || !have.has(n)) continue;
    link.unload(n);
    total -= poids.get(n)!;
    poids.delete(n);
    have.delete(n);
    const id = voiceByN(n)?.id;
    if (id) asked.delete(id);
  }
}
/** Sons du rythme choisi qui ne sont pas encore arrivés. */
const enRoute = (s?: Style): string[] =>
  last
    ? voicesOf(last.p, s ?? pieces[0]?.s ?? last.s).filter((id) => {
        const v = voice(id);
        return v.family !== 'perso' && asked.has(id) && !have.has(v.n);
      })
    : [];
/* Un départ ou un changement de rythme attend ses sons quelques instants : sinon la première mesure partirait sans batterie. */
let retenu: { cmds: number[][]; minuteur: number } | null = null;
function retenir(cmds: number[][]): void {
  if (retenu) clearTimeout(retenu.minuteur);
  retenu = { cmds: [...(retenu?.cmds ?? []), ...cmds], minuteur: setTimeout(reprendre, 6000) as unknown as number };
}
function reprendre(): void {
  const q = retenu;
  if (!q) return;
  clearTimeout(q.minuteur);
  retenu = null;
  force = true;
  if (last) push(last.p, last.s);
  force = false;
  if (q.cmds.length) send(...q.cmds);
}
let force = false;
function drop(): void {
  link?.close();
  link = null;
  up = false;
}
async function build(): Promise<void> {
  if (up) return;
  sent.clear();
  have.clear();
  asked.clear();
  poids.clear();
  if (retenu) clearTimeout(retenu.minuteur);
  retenu = null;
  slots.fill('');
  slot = 0;
  styleKey = '';
  loading.value = [];
  const l: Link = (link ??= isApp() ? new AppLink(events) : new WebLink(events));
  try {
    await l.open();
    if (link !== l) throw new Error();
    rate.value = l.rate;
    up = true;
    if (last) push(last.p, last.s);
    if (pieces.length) loadPieces(pieces);
    if (road) l.chart(road);
    for (const f of listeners.ready) await f();
  } catch (e) {
    if (link && link !== l) return build(); // remplacé entre-temps par un neuf
    drop();
    throw e;
  }
}
/** Charge le moteur et les sons sans attendre de toucher : le premier donne alors tout de suite une note. */
export const prepare = (): Promise<void> => (building ??= build().finally(() => (building = null)));
/** Avant tout toucher, un téléphone très occupé peut laisser le moteur sans réponse : la préparation recommence alors d'elle-même. */
export async function warm(): Promise<void> {
  for (let k = 0; k < 6 && !up && power.peek() === 'off'; k++) {
    if (
      await prepare().then(
        () => true,
        () => false,
      )
    )
      return;
    await new Promise((r) => setTimeout(r, 800 * (k + 1)));
  }
}
/** Le moteur a reçu ses réglages : il ne manque plus que le toucher. */
export const primed = (): boolean => up;
/** Le moteur, prêt à recevoir un fichier ou une banque. */
export async function engine(): Promise<Link> {
  if (!up) await prepare();
  if (!link) throw new Error('le moteur audio n’est pas prêt');
  return link;
}
/** Chaque toucher de l'écran passe d'abord ici, dans le toucher même : c'est le seul moment où iOS ouvre la sortie audio. */
export function touch(): void {
  if (power.peek() === 'on') return link?.unlock?.();
  try {
    if (link?.stuck) drop();
    if (!isApp()) (link ??= new WebLink(events)).unlock!();
  } catch (e) {
    problem.value = String((e as Error).message ?? e);
    return;
  }
  void start((navigator as any).userActivation?.isActive !== false);
}
/** Met le son en marche et vérifie qu'il sort. `asked` : un vrai toucher l'a demandé, un refus doit donc s'expliquer. */
export const start = (asked = false): Promise<void> => (rising ??= rise(asked).finally(() => (rising = null)));
async function rise(asked: boolean): Promise<void> {
  const was = power.peek();
  power.value = 'starting';
  try {
    await prepare();
    if (await link!.wake()) {
      latency.value = link!.latency;
      if (was !== 'on') problem.value = '';
      power.value = 'on';
      flush();
      return;
    }
    power.value = was === 'starting' ? 'off' : was;
    if (link?.stuck) problem.value = 'iOS n’a pas ouvert la sortie audio. Touchez encore une fois.';
    else if (asked)
      problem.value =
        'Le téléphone refuse le son pour l’instant. Si un appel ou une autre application l’occupe, terminez-le puis touchez le clavier.';
  } catch (e) {
    power.value = 'off';
    problem.value = String((e as Error).message ?? e);
  }
}
/** Le son vient de s'ouvrir : ce qui a été touché pendant l'attente se joue maintenant. */
function flush(): void {
  const q = early.splice(0),
    f = first;
  first = null;
  for (let i = 0; i < q.length; i += 5) if (q[i] === O.CMD_START) started = performance.now();
  link!.cmds(q);
  for (const [k, v] of down) link!.cmds([O.CMD_KEY_DOWN, k, v, 0, 0]);
  if (!f || down.size || performance.now() - f.at > 6000) return;
  const play = () => {
      link?.cmds([O.CMD_KEY_DOWN, f.k, f.v, 0, 0]);
      setTimeout(() => down.has(f.k) || link?.cmds([O.CMD_KEY_UP, f.k, 0, 0, 0]), 420);
    },
    end = performance.now() + 8000,
    wait = () => {
      if (!last || have.has(voice(last.p.parts.main.v).n)) play();
      else if (performance.now() < end) setTimeout(wait, 40);
    };
  wait();
}
/** Remplace le moteur par un neuf ; réglages et sons reviennent seuls. À appeler depuis un toucher. */
export function restart(): void {
  drop();
  power.value = 'off';
  touch();
}
/** Au retour dans l'application : iOS a pu couper la sortie sans le dire. */
export async function check(): Promise<void> {
  if (rising || !up || power.peek() === 'off') return;
  if (!(await link!.wake().catch(() => false))) power.value = 'asleep';
  else if (power.peek() !== 'on') await start();
}
let started = -1e9;
/** Un départ vient d'être demandé : l'arrêt annoncé juste après concerne le morceau précédent. */
export const recentStart = (): boolean => performance.now() - started < 400;
export const send = (...c: number[][]): void => {
  if (c.some((x) => x[0] === O.CMD_STOP) && retenu) {
    clearTimeout(retenu.minuteur);
    retenu = null;
  }
  if (c.some((x) => x[0] === O.CMD_START)) {
    started = performance.now();
    if (!force && link && up && power.peek() === 'on' && !playing.peek() && enRoute().length) return retenir(c);
  }
  const flat = c.flatMap((x) => [x[0], x[1] ?? 0, x[2] ?? 0, x[3] ?? 0, x[4] ?? 0]);
  if (link && power.peek() === 'on') return link.cmds(flat);
  early.push(...flat);
  if (early.length > 1500) early.splice(0, early.length - 1500);
};
export function keyDown(k: number, v: number): void {
  if (power.peek() === 'on') return send([O.CMD_KEY_DOWN, k, v]);
  down.set(k, v);
  first = { k, v, at: performance.now() };
}
export function keyUp(k: number): void {
  down.delete(k);
  if (power.peek() === 'on') send([O.CMD_KEY_UP, k]);
}
export function chart(b: Uint8Array): void {
  road = b;
  if (up) link!.chart(b);
}
export function need(ids: string[]): void {
  if (!link || !up) return;
  horloge++;
  for (const id of ids) {
    const v = voice(id);
    usage.set(v.n, horloge);
    if (asked.has(id)) continue;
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
    l.pack(v.n, v.pack, v.p).then((octets) => link === l && octets && poids.set(v.n, octets)).catch((e) => {
      if (link !== l) return;
      asked.delete(id);
      loading.value = loading.value.filter((x) => x !== id);
      problem.value = `« ${v.fr} » n’a pas pu être chargé. ${navigator.onLine === false ? 'Vous êtes hors ligne : ouvrez une fois l’application avec Internet pour garder les sons.' : String(e.message ?? e)}`;
    });
  }
}
const styled = (k: string) => k.startsWith('tr:') || k === 'tempo' || k === 'meter',
  modal = (k: string) => /^(ct|dg)\d|^tonic$/.test(k),
  flat = (m: Map<string, Cmd>, withMaqam = false) => [...m].filter(([k]) => styled(k) || (withMaqam && modal(k))).flatMap(([, c]) => c);
/** Réglages d'une case de morceau : ils partent avec le rythme, au premier temps, maqâm compris. */
export const slotSetup = (p: Panel, q: Slot): number[] =>
  flat(commands({ ...p, bpm: q.bpm, ...(q.maqam ? { maqam: q.maqam, tonic: q.tonic ?? p.tonic, custom: {} } : {}) }, q.s), !!q.maqam);
/** Compare le panneau à ce que le moteur connaît déjà et envoie la différence. */
export function push(p: Panel, s: Style): void {
  last = { p, s };
  if (!link || !up) return;
  const now = commands(p, s),
    key = s.id + '|' + JSON.stringify(s.region === 'perso' ? s.sec : 0) + s.num + s.beat,
    out: Cmd[] = [],
    moved = key !== styleKey;
  let touched = false;
  need(voicesOf(p, s));
  // le rythme joue : le suivant n'entre qu'avec tous ses instruments
  if (moved && !force && playing.peek() && !pieces.length && enRoute(s).length) {
    if (!retenu) retenir([]);
    for (const [k, c] of now)
      if (!styled(k) && !same(sent.get(k), c)) {
        sent.set(k, c);
        out.push(c);
      }
    if (out.length) link.cmds(out.flat());
    return;
  }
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
  if (touched) pieces.forEach((q, i) => link!.setup(4 + i, slotSetup(p, q)));
}
/** Morceau à plusieurs rythmes : chacun est prêt dans sa case (4 à 11), avec ses instruments, son tempo et son maqâm. */
export function loadPieces(list: Slot[]): void {
  pieces = list.slice(0, 8);
  const p = last?.p;
  if (!link || !p || !up) return;
  pieces.forEach((q, i) => {
    link!.style(4 + i, pack(q.s));
    link!.setup(4 + i, slotSetup(p, q));
    slots[4 + i] = q.s.id;
    need(voicesOf({ ...p, bpm: q.bpm }, q.s));
  });
  if (pieces.length) send([O.CMD_STYLE, 4]);
}
/** Fin du morceau : le rythme et le maqâm du panneau reprennent leur place. */
export function leavePieces(): void {
  if (!pieces.length) return;
  const module = pieces.some((q) => q.maqam);
  pieces = [];
  send([O.CMD_CHART, 0], [O.CMD_STYLE, slot]);
  if (module) {
    for (const k of [...sent.keys()]) if (modal(k)) sent.delete(k);
    if (last) push(last.p, last.s);
  }
}
export const inPiece = (): boolean => pieces.length > 0;
/** Relance un essai de chargement après une coupure réseau. */
export const retry = (): void => {
  if (last) need(voicesOf(last.p, last.s));
};

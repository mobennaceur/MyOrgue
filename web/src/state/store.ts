/* État de l'application et actions des boutons. Chaque bouton de l'écran appelle une fonction d'ici, et chacune agit sur le moteur. */
import { batch, computed, effect, signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { compile, type Style, type Track, TRACKS } from '../music/compile.ts';
import { maqamById, type System, tune } from '../music/maqam.ts';
import { chartOf, type Piece, PIECES, pieceStyles } from '../music/pieces.ts';
import { corrige, type Correction, type Fiche, ficheById, pieceDe } from '../music/repertoire.ts';
import { REGIONS, styleById, STYLES } from '../music/styles/index.ts';
import { voice } from '../music/voices.ts';
import * as db from './db.ts';
import { centsTable, defaults, type Panel, type PartId, type PartState, partState, restore, type TrackState, trackState } from './panel.ts';
export type Page = 'main' | 'styles' | 'repertoire' | 'plus' | 'keyboard' | 'maqam' | 'oud' | 'library' | 'mixer' | 'settings';
export interface Reg {
  name: string;
  panel: Panel;
}
export interface Prefs {
  keys: number;
  labels: 'aucun' | 'do' | 'toutes';
  glide: boolean;
  dock: boolean;
  dockWide: boolean;
  from: number;
  tapVel: boolean;
  ribbon: boolean;
  region: string;
  oudDb: number;
  /** Outils du clavier : quarts de ton, molette, sustain, firdash. */
  outils: boolean;
  /** Accords à un doigt au-dessus du clavier. */
  accords: boolean;
  /** Écoute d'un rythme dans la bibliothèque : percussions seules ou orchestre. */
  ecoute: 'percussions' | 'orchestre';
  v: number;
}
export interface OudMode {
  intensity: number;
  follow: boolean;
  path: string;
  grow: boolean;
  intro: boolean;
  parts: Record<'bass' | 'pads' | 'strings' | 'chords' | 'oud' | 'lead', boolean>;
}
export const panel = signal<Panel>(defaults()),
  own = signal<Style[]>([]),
  ownPieces = signal<Piece[]>([]),
  regs = signal<(Reg | null)[]>(new Array(32).fill(null)),
  regBank = signal(0),
  regLast = signal(-1),
  page = signal<Page>('main'),
  sheet = signal<string>(''),
  toast = signal(''),
  piece = signal<Piece | null>(null),
  ready = signal(false),
  favs = signal<string[]>([]),
  /** Rythmes et maqâms corrigés à l'oreille, par chanson. */
  corrections = signal<Record<string, Correction>>({});
export const prefs = signal<Prefs>({
  keys: 0,
  labels: 'do',
  glide: true,
  dock: true,
  dockWide: false,
  from: 48,
  tapVel: true,
  ribbon: true,
  region: 'tunisie',
  oudDb: 0,
  outils: false,
  accords: true,
  ecoute: 'orchestre',
  v: 3,
});
export const oud = signal<OudMode>({
  intensity: 2,
  follow: false,
  path: '',
  grow: false,
  intro: true,
  parts: { bass: true, pads: true, strings: true, chords: true, oud: false, lead: false },
});
export function findStyle(id: string): Style {
  if (id.startsWith('m:')) {
    const [, pid, i] = id.split(':'),
      f = pid.startsWith('f-') ? ficheById(pid.slice(2)) : undefined,
      p = f ? pieceDe(corrige(f, corrections.value[f.id])) : [...ownPieces.value, ...PIECES].find((x) => x.id === pid);
    if (p) return pieceStyles(p, own.value)[+i]?.s ?? styleById('maqsum');
  }
  return styleById(id, own.value);
}
export const style = computed<Style>(() => findStyle(panel.value.style)),
  /** Case du morceau en cours quand elle amène son propre maqâm. */
  module = computed(() => {
    const x = H.playing.value && H.liveSlot.value >= 4 ? piece.value?.styles[H.liveSlot.value - 4] : undefined;
    return x?.maqam ? { maqam: x.maqam, tonic: x.tonic ?? maqamById(x.maqam).home } : null;
  }),
  /** Maqâm, tonique et accordage que l'on entend à cet instant. */
  maqam = computed(() => maqamById(module.value?.maqam ?? panel.value.maqam)),
  tonic = computed(() => module.value?.tonic ?? panel.value.tonic),
  cents = computed(() => centsTable(module.value ? { ...panel.value, ...module.value, custom: {} } : panel.value));
export const edit = (f: (p: Panel) => void): void => {
  const p = structuredClone(panel.peek());
  f(p);
  panel.value = p;
};
export const setPrefs = (x: Partial<Prefs>): void => {
  prefs.value = { ...prefs.value, ...x };
};
let toastT = 0;
export const say = (m: string, ms = 2600): void => {
  toast.value = m;
  clearTimeout(toastT);
  toastT = setTimeout(() => (toast.value = ''), ms) as unknown as number;
};
// ----- mise en route et sauvegarde -----
export async function boot(): Promise<void> {
  const [p, o, op, r, pr, od, f, ob, co] = await Promise.all([
    db.get('panel'),
    db.get<Style[]>('styles'),
    db.get<Piece[]>('pieces'),
    db.get<(Reg | null)[]>('regs'),
    db.get<Prefs>('prefs'),
    db.get<OudMode>('oud'),
    db.get<string[]>('favs'),
    db.get<Before | null>('oudBefore'),
    db.get<Record<string, Correction>>('corrections'),
  ]);
  batch(() => {
    own.value = (o ?? []).filter(sound);
    ownPieces.value = op ?? [];
    if (p) {
      const q = restore(p);
      if (ob) unapply(q, ob);
      // jusqu'à la version 1, la main gauche choisissait les accords ; ils ont maintenant leurs propres touches
      if (pr && !pr.v) q.chord = 0;
      if (!sameStyle(q.style)) q.style = 'maqsum';
      if (q.assorti) q.parts.main.v = findStyle(q.style).ots[0] ?? q.parts.main.v;
      panel.value = q;
    }
    if (r) regs.value = [...r.map((x) => x && { ...x, panel: restore(x.panel) }), ...new Array(32).fill(null)].slice(0, 32);
    if (pr) prefs.value = { ...prefs.value, ...pr, ...(pr.v ? {} : { region: 'tunisie' }), ...(pr.v >= 3 ? {} : { ecoute: 'orchestre' as const, v: 3 }) };
    // une famille retirée depuis ramène à la première
    if (prefs.value.region !== 'favoris' && !REGIONS.some((r) => r.id === prefs.value.region)) prefs.value = { ...prefs.value, region: 'tunisie' };
    if (co) corrections.value = co;
    if (od) oud.value = { ...oud.value, ...od, parts: { ...oud.value.parts, ...od.parts } };
    if (f) favs.value = f;
    ready.value = true;
  });
  const later = (k: string, get: () => unknown) => {
    let t = 0,
      first = true;
    effect(() => {
      const v = get();
      if (first) {
        first = false;
        return;
      }
      clearTimeout(t);
      t = setTimeout(() => void db.set(k, v), 400) as unknown as number;
    });
  };
  later('panel', () => panel.value);
  later('styles', () => own.value);
  later('pieces', () => ownPieces.value);
  later('regs', () => regs.value);
  later('prefs', () => prefs.value);
  later('oud', () => oud.value);
  later('favs', () => favs.value);
  later('corrections', () => corrections.value);
  effect(() => H.push(panel.value, style.value));
  H.listeners.stopped.add(() => {
    if (H.recentStart()) return;
    if (page.peek() !== 'oud') oudLeave();
    if (H.inPiece())
      setTimeout(() => {
        if (!H.playing.peek()) H.leavePieces();
      }, 60);
    H.send([O.CMD_CHART, 0]);
  });
}
const sound = (s: Style) => {
  try {
    compile(s);
    return true;
  } catch {
    return false;
  }
};
// ----- transport -----
export const playStop = (): void => {
  if (H.playing.peek() || H.counting.peek()) stop();
  else H.send([O.CMD_START]);
};
export const stop = (): void => {
  H.send([O.CMD_STOP]);
};
/** Un seul bouton : lecture, pause, reprise au même endroit. Avec un morceau ouvert, il joue le morceau. */
export function playPause(): void {
  if (H.counting.peek()) return stop();
  if (H.playing.peek()) return H.send([O.CMD_PAUSE, +!H.paused.peek()]);
  const p = piece.peek();
  if (p) void openPiece(p, true, depart.peek());
  else H.send([O.CMD_START]);
}
/** Partie du morceau par laquelle commencer. */
export const depart = signal(0);
export function quitterMorceau(): void {
  stop();
  piece.value = null;
  depart.value = 0;
  const id = panel.peek().style.startsWith('m:') ? (findStyle(panel.peek().style).de ?? 'maqsum') : panel.peek().style;
  pickStyle(styleById(id).id === id && !id.startsWith('scene') ? id : 'maqsum');
}
/** Variation A à D, intro 1 à 3, relance, break ou fin 1 à 3. */
export function go(sec: number): void {
  if (sec >= O.SEC_A && sec <= O.SEC_D && panel.peek().variation !== sec) panel.value = { ...panel.peek(), variation: sec };
  const intro = INTROS.indexOf(sec);
  if (intro >= 0 && !H.playing.peek() && H.armed.peek() !== sec) say(`Intro ${intro + 1} prête : touchez Lecture.`);
  H.send([O.CMD_SECTION, sec]);
}
export const INTROS = [O.SEC_INTRO, O.SEC_INTRO2, O.SEC_INTRO3],
  FINS = [O.SEC_ENDING, O.SEC_ENDING2, O.SEC_ENDING3];
export const syncStart = (): void => {
  const on = !H.sync.peek();
  H.send([O.CMD_SYNC, +on]);
  if (on) say('Le rythme partira à la première touche.');
};
export const tempo = (bpm: number): void => {
  const s = style.peek(),
    v = Math.round(Math.max(20, Math.min(300, bpm)));
  if (H.inPiece()) say('Le tempo du morceau change aussi.');
  edit((p) => {
    p.bpm = v;
  });
  void s;
};
let taps: number[] = [];
export function tap(): void {
  const t = performance.now();
  if (taps.length && t - taps[taps.length - 1] > 2200) taps = [];
  taps.push(t);
  taps = taps.slice(-6);
  if (taps.length > 2) tempo(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
}
/* Un piano et une guitare d'accords n'ont pas de quarts de ton : un rythme tonal passe en majeur, et le maqâm revient avec le prochain rythme oriental. */
let maqamAvant: { maqam: string; tonic: number } | null = null;
function accorde(p: Panel, s: Style): void {
  if (s.harm === 'tonal') {
    if (!tune(maqamById(p.maqam), p.tonic, p.sys).table.some((c) => Math.abs(c) > 20)) return;
    maqamAvant = { maqam: p.maqam, tonic: p.tonic };
    p.maqam = 'ajam';
    p.tonic = 0;
    p.custom = {};
  } else if (maqamAvant) {
    if (p.maqam === 'ajam') Object.assign(p, maqamAvant, { custom: {} });
    maqamAvant = null;
  }
}
export function pickStyle(id: string): void {
  if (!oudOn()) before = null;
  const s = findStyle(id);
  piece.value = null;
  if (H.inPiece()) H.leavePieces();
  H.send([O.CMD_CHART, 0]);
  edit((p) => {
    p.style = s.id;
    accorde(p, s);
    if (p.assorti && s.ots[0]) p.parts.main = { ...p.parts.main, ...fresh(), v: s.ots[0] };
    if (!p.lock) p.bpm = s.bpm[2];
    if (!p.keepMix) for (const t of TRACKS) p.tracks[t] = { ...trackState(), mute: p.tracks[t].mute && oudOn(), solo: false };
  });
}
/** Rythme voisin dans la même famille, pour les flèches de l'écran Jouer. */
export function voisin(d: number): void {
  const s = style.peek(),
    base = s.region === 'perso' ? s : styleById((s.de ?? s.id).split('~')[0]),
    L = s.region === 'perso' ? own.peek() : STYLES.filter((x) => x.region === base.region),
    i = L.findIndex((x) => x.id === base.id);
  if (L.length) pickStyle(L[(i + d + L.length) % L.length].id);
}
/** Écoute immédiate d'un rythme depuis la bibliothèque. */
export const ecoute = signal('');
let acmpAvant: boolean | null = null;
export function ecouter(id: string): void {
  if (H.playing.peek() && ecoute.peek() === id) {
    stop();
    ecoute.value = '';
    return;
  }
  stop();
  if (acmpAvant === null) acmpAvant = panel.peek().acmp;
  pickStyle(id);
  edit((p) => {
    // un tango ou un swing manouche n'a pas de percussion : l'orchestre est tout le rythme
    p.acmp = prefs.peek().ecoute === 'orchestre' || findStyle(id).harm === 'tonal';
    p.bpm = findStyle(id).bpm[2];
    p.variation = O.SEC_A;
    if (p.perc === 0) p.perc = 2;
  });
  ecoute.value = id;
  H.send([O.CMD_SECTION, O.SEC_A], [O.CMD_START]);
}
/** Fin de l'écoute : l'orchestre revient. */
export function finEcoute(): void {
  ecoute.value = '';
  if (acmpAvant === null) return;
  const v = acmpAvant;
  acmpAvant = null;
  edit((p) => {
    p.acmp = v;
  });
}
const oudOn = () => page.peek() === 'oud';
export function oneTouch(i: number): void {
  const s = style.peek(),
    v = s.ots[i];
  if (!v) return;
  edit((p) => {
    p.parts.main = { ...p.parts.main, ...fresh(), v, on: true };
    p.assorti = false;
    p.parts.dual.on = false;
    if (i === 3 && s.ots[0]) {
      p.parts.dual = { ...p.parts.dual, ...fresh(), v: s.ots[0], on: true };
    }
    p.parts.layer.on = false;
  });
  say(i === 3 ? `${voice(v).fr} et ${voice(s.ots[0]).fr}` : voice(v).fr);
}
const fresh = (): Partial<PartState> => ({
  vol: null,
  pan: null,
  atk: 0,
  rel: 0,
  cut: 0,
  reso: 0,
  det: 0,
  rev: null,
  cho: null,
  dly: null,
  low: 0,
  mid: 0,
  high: 0,
  oct: 0,
  vib: 1,
});
export const setPart = (k: PartId, x: Partial<PartState>): void =>
  edit((p) => {
    p.parts[k] = { ...p.parts[k], ...x };
  });
export const setTrack = (k: Track, x: Partial<TrackState>): void =>
  edit((p) => {
    p.tracks[k] = { ...p.tracks[k], ...x };
  });
export const pickVoice = (k: PartId, id: string): void =>
  edit((p) => {
    p.parts[k] = { ...p.parts[k], ...fresh(), v: id, on: true };
    if (k === 'main') p.assorti = false;
  });
// ----- accordage -----
export function setMaqam(id: string, tonic?: number): void {
  const m = maqamById(id);
  edit((p) => {
    p.maqam = id;
    p.tonic = tonic ?? m.home;
    p.custom = {};
    p.scale = true;
  });
}
export const setTonic = (t: number): void =>
  edit((p) => {
    p.tonic = ((t % 12) + 12) % 12;
    p.custom = {};
  });
export const setSystem = (s: System): void =>
  edit((p) => {
    p.sys = s;
    p.custom = {};
  });
/** Bouton de quart de ton : abaisse la note de 50 cents, ou la remet au tempérament. */
export function quarter(pc: number): void {
  const now = cents.peek()[pc];
  edit((p) => {
    p.custom = { ...p.custom, [pc]: Math.abs(now) > 20 ? 0 : -50 };
    p.scale = true;
  });
}
export const setCents = (pc: number, c: number): void =>
  edit((p) => {
    p.custom = { ...p.custom, [pc]: Math.round(c) };
    p.scale = true;
  });
// ----- mémoires -----
export function saveReg(i: number, name?: string): void {
  const p = structuredClone(panel.peek()),
    s = style.peek(),
    r = [...regs.peek()];
  r[i] = { name: name || `${voice(p.parts.main.v).fr}, ${s.fr}`, panel: p };
  regs.value = r;
  regLast.value = i;
  say(`Mémoire ${(i % 8) + 1} enregistrée`);
}
export function loadReg(i: number): void {
  const r = regs.peek()[i];
  if (!r) return say('Mémoire vide. Appuyez sur Enregistrer puis sur ce numéro.');
  piece.value = null;
  if (H.inPiece()) H.leavePieces();
  regLast.value = i;
  const p = restore(r.panel);
  if (!sameStyle(p.style)) p.style = 'maqsum';
  panel.value = p;
  H.send([O.CMD_SECTION, p.variation]);
}
function sameStyle(id: string): boolean {
  return id.startsWith('m:') || styleById(id, own.peek()).id === id;
}
export const clearReg = (i: number): void => {
  const r = [...regs.peek()];
  r[i] = null;
  regs.value = r;
};
// ----- morceaux -----
export async function openPiece(p: Piece, play = true, from = 0): Promise<void> {
  const st = pieceStyles(p, own.peek());
  finEcoute();
  H.send([O.CMD_STOP]);
  piece.value = p;
  depart.value = 0;
  const lead = p.lead;
  edit((q) => {
    q.style = st[0].s.id;
    q.bpm = p.bpm;
    q.maqam = maqamById(p.maqam).id;
    q.tonic = p.tonic;
    q.custom = {};
    q.scale = true;
    q.perc = 2;
    q.drone = false;
    q.acmp = true;
    q.parts.main = { ...q.parts.main, ...fresh(), v: lead, on: true };
    q.parts.dual.on = q.parts.layer.on = false;
    if (!q.keepMix) for (const t of TRACKS) q.tracks[t] = trackState();
  });
  H.loadPieces(st);
  const c = chartOf(p),
    at = p.plan.slice(0, from).reduce((n, x) => n + x.roots.length, 0);
  H.chart(c.slice(at * 4));
  pieceFrom.value = at;
  if (!play) {
    H.send([O.CMD_CHART, 0]);
    return;
  }
  H.send([O.CMD_CHART, 1], [O.CMD_START]);
}
/** Accompagnement original d'une chanson du répertoire, avec les corrections de l'utilisateur. */
export const ficheEnCours = (f: Fiche): Fiche => corrige(f, corrections.value[f.id]);
export const jouerFiche = (f: Fiche, play = true, from = 0): Promise<void> => openPiece(pieceDe(ficheEnCours(f)), play, from);
export function corriger(id: string, x: Correction | null): void {
  const c = { ...corrections.peek() };
  if (x) c[id] = { ...c[id], ...x };
  else delete c[id];
  corrections.value = c;
}
export const pieceFrom = signal(0);
export function replay(): void {
  const p = piece.peek();
  if (p) void openPiece(p);
}
// ----- mode Oud -----
export const oudPath = computed(() => oud.value.path || maqam.value.path.join(''));
type Before = { mute: Record<string, boolean>; perc: number; drone: boolean };
let before: Before | null = null;
const unapply = (p: Panel, b: Before) => {
  for (const t of TRACKS) p.tracks[t] = { ...p.tracks[t], mute: b.mute[t] ?? false };
  p.perc = b.perc;
  p.drone = b.drone;
};
/** Entrée dans le mode Oud : le mixage en cours est mis de côté, il reviendra à la sortie. */
export function oudEnter(): void {
  if (!before) {
    const p = panel.peek();
    before = { mute: Object.fromEntries(TRACKS.map((t) => [t, p.tracks[t].mute])), perc: p.perc, drone: p.drone };
    void db.set('oudBefore', before);
  }
  oudApply();
}
export function oudApply(): void {
  const o = oud.peek();
  edit((p) => {
    for (const [k, on] of Object.entries(o.parts)) p.tracks[k as Track] = { ...p.tracks[k as Track], mute: !on };
    p.tracks.piano = { ...p.tracks.piano, mute: !o.parts.chords };
    p.tracks.back = { ...p.tracks.back, mute: !p.drone };
    p.acmp = true;
  });
}
export function oudChart(): void {
  const o = oud.peek(),
    r = [...(o.path || maqam.peek().path.join(''))].map(Number);
  if (o.follow || !r.length) {
    H.send([O.CMD_CHART, 0]);
    return;
  }
  const secs = o.grow ? [1, 2, 3, 4, 3, 2] : [255],
    b: number[] = [];
  for (const s of secs) r.forEach((d, i) => b.push(i === 0 ? s : 255, d - 1, o.grow && i === r.length - 1 ? 1 : 0, 255));
  H.chart(new Uint8Array(b));
  H.send([O.CMD_CHART, 2]);
}
export function oudStart(): void {
  oudEnter();
  piece.value = null;
  if (H.inPiece()) H.leavePieces();
  oudApply();
  oudIntensity(oud.peek().intensity);
  oudChart();
  if (oud.peek().intro && H.next.peek() !== O.SEC_INTRO) H.send([O.CMD_SECTION, O.SEC_INTRO]);
  H.send([O.CMD_START]);
}
const LEVELS = [0, 1, 1, 2, 3, 4];
export function oudIntensity(n: number): void {
  oud.value = { ...oud.peek(), intensity: n };
  const v = LEVELS[n];
  edit((p) => {
    p.variation = v;
    p.tracks.strings = { ...p.tracks.strings, mute: n < 2 || !oud.peek().parts.strings };
    p.tracks.chords = { ...p.tracks.chords, mute: n < 2 || !oud.peek().parts.chords };
  });
  H.send([O.CMD_SECTION, v]);
}
export const setOud = (x: Partial<OudMode>): void => {
  oud.value = { ...oud.peek(), ...x };
  oudApply();
  if (H.playing.peek() && ('path' in x || 'follow' in x || 'grow' in x)) oudChart();
};
/** Sortie du mode Oud : percussions, bourdon et pistes coupées retrouvent leur état d'avant. */
export function oudLeave(): void {
  if (!before) return;
  const b = before;
  before = null;
  void db.set('oudBefore', null);
  H.send([O.CMD_CHART, 0]);
  edit((p) => unapply(p, b));
}
export const toggleFav = (id: string): void => {
  favs.value = favs.peek().includes(id) ? favs.peek().filter((x) => x !== id) : [id, ...favs.peek()];
};
export { partState };

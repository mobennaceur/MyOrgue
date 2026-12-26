/* Enregistrement d'une performance : le son (WAV) et les notes (MIDI) en même temps. Export d'un accompagnement sans le jouer. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import { fetchAsset } from '../engine/link.ts';
import * as O from '../engine/ops.ts';
import { renderOffline } from '../engine/web.ts';
import { pack as packStyle, type Style, TRACKS, toQuarter } from '../music/compile.ts';
import { gmHit, type OutTrack, pairNotes, toGm, wavHeader, writeMidi } from '../music/midi.ts';
import { voice } from '../music/voices.ts';
import * as db from './db.ts';
import { centsTable, commands, type Panel, PARTS, trackVoice, voicesOf } from './panel.ts';
import { cents, findStyle, panel, piece, say, style } from './store.ts';
export interface Take {
  seconds: number;
  rate: number;
  notes: Float32Array;
  panel: Panel;
  file?: string;
  url?: string;
}
export const recording = signal(false),
  recSeconds = signal(0),
  takes = signal<db.Item[]>([]),
  busy = signal<{ label: string; p: number } | null>(null);
let parts: Blob[] = [],
  chunk: Int16Array[] = [],
  frames = 0,
  held = 0,
  notes: Float32Array[] = [],
  t0 = 0,
  snapshot: Panel | null = null,
  timer = 0;
const flush = () => {
  if (chunk.length) {
    parts.push(new Blob(chunk as unknown as BlobPart[]));
    chunk = [];
    held = 0;
  }
};
H.listeners.tape.add((a) => {
  if (!recording.peek() && !closing) return;
  chunk.push(a);
  frames += a.length / 2;
  held += a.length;
  if (held > 1.5e6) flush();
});
H.listeners.notes.add((n) => {
  if (recording.peek() || closing) notes.push(n);
});
let closing: ((i?: { file: string; seconds: number; url?: string }) => void) | null = null;
H.listeners.tapeEnd.add((i) => closing?.(i));
export function startRec(): void {
  if (recording.peek() || !H.link) return;
  parts = [];
  chunk = [];
  notes = [];
  frames = held = 0;
  snapshot = structuredClone(panel.peek());
  recording.value = true;
  recSeconds.value = 0;
  t0 = performance.now();
  H.send([O.CMD_REC, 1]);
  H.link.tape(true);
  timer = setInterval(() => {
    recSeconds.value = (performance.now() - t0) / 1000;
    if (recSeconds.value > 3600) void stopRec();
  }, 250) as unknown as number;
}
export async function stopRec(): Promise<void> {
  if (!recording.peek() || !H.link) return;
  clearInterval(timer);
  const info = await new Promise<{ file: string; seconds: number; url?: string } | undefined>((ok) => {
    closing = ok;
    recording.value = false;
    H.link!.tape(false);
    setTimeout(() => ok(undefined), 4000);
  });
  H.send([O.CMD_REC, 0]);
  await new Promise((r) => setTimeout(r, 80));
  closing = null;
  flush();
  const all = join(notes),
    rate = H.rate.peek(),
    seconds = info?.seconds ?? frames / rate;
  if (seconds < 0.3) {
    say('Rien n’a été enregistré.');
    return;
  }
  const s = findStyle(snapshot!.style),
    n = (await db.items()).filter((x) => x.kind === 'take').length + 1,
    wav = info ? undefined : new Blob([wavHeader(frames, rate), ...parts], { type: 'audio/wav' }),
    take: Take = { seconds, rate, notes: all, panel: snapshot!, file: info?.file, url: info?.url };
  parts = [];
  notes = [];
  try {
    await db.keep({
      id: db.uid(),
      kind: 'take',
      name: `Prise ${n}, ${s.fr}`,
      date: Date.now(),
      size: wav?.size ?? Math.round(seconds * rate * 4),
      data: take,
      blob: wav,
    });
    await refresh();
    say('Prise enregistrée. Elle est dans Morceaux, onglet Prises.');
  } catch (e) {
    say(String((e as Error).message), 6000);
  }
}
const join = (a: Float32Array[]) => {
  const o = new Float32Array(a.reduce((s, x) => s + x.length, 0));
  let p = 0;
  for (const x of a) {
    o.set(x, p);
    p += x.length;
  }
  return o;
};
export const refresh = async (): Promise<void> => {
  takes.value = await db.items();
};
const NAMES = [
    'Batterie',
    'Percussions',
    'Basse',
    'Oud',
    'Cordes',
    'Nappes',
    'Mélodie',
    'Accords',
    'Piano',
    'Fond',
    'Main droite',
    'Deuxième voix',
    'Couche',
    'Main gauche',
  ],
  CHAN = [9, 9, 1, 2, 3, 4, 5, 6, 7, 8, 0, 10, 11, 12];
/** Fichier MIDI d'une suite de notes relevées par le moteur. */
export function midiOf(rec: Float32Array, p: Panel, s: Style, title: string, markers: { t: number; text: string }[] = []): Uint8Array<ArrayBuffer> {
  const r = pairNotes(rec),
    tr: OutTrack[] = [];
  for (const [part, list] of [...r.tracks].sort((a, b) => a[0] - b[0])) {
    if (part > 13) continue;
    const v = part < 10 ? trackVoice(p, s, TRACKS[part]) : p.parts[PARTS[part - 10]].v;
    tr.push({
      name: NAMES[part] + (part > 1 ? ' : ' + voice(v).fr : ''),
      ch: CHAN[part],
      gm: part > 1 ? toGm(v) : undefined,
      notes: part < 2 ? list.map((n) => ({ ...n, key: gmHit(n.key) })) : list.map((n) => ({ ...n, key: n.key + p.trans })),
    });
  }
  const table = centsTable(p);
  return writeMidi(tr, {
    title,
    tempo: r.tempo,
    meter: s.beat === 720 ? [s.num * 3, 8] : s.beat === 240 ? [s.num, 8] : s.beat === 960 ? [s.num, 2] : [s.num, 4],
    markers,
    cents: p.scale ? table.map((_, i) => table[(((i - p.trans) % 12) + 12) % 12]) : undefined,
  });
}
/** Rend un parcours de mesures sans le jouer : son et notes. */
export async function bounce(
  label: string,
  styles: { s: Style; bpm: number }[],
  chart: Uint8Array,
  seconds: number,
): Promise<{ wav: Blob; notes: Float32Array; p: Panel }> {
  const p = structuredClone(panel.peek()),
    rate = 48000;
  p.metro = false;
  p.count = 0;
  busy.value = { label, p: 0 };
  try {
    const all = [...new Set(styles.flatMap(({ s }) => voicesOf(p, s)))],
      ids = all.filter((id) => voice(id).family !== 'perso');
    if (ids.length < all.length) say('Les sons de vos banques importées ne sont pas repris dans cet export.', 5000);
    const voices = await Promise.all(
      ids.map(async (id) => {
        const v = voice(id);
        return { prog: v.n, params: new Float32Array(v.p), pack: v.pack ? await fetchAsset(`bank/${v.pack}.obk`) : undefined };
      }),
    );
    const job = {
      rate,
      seconds: seconds + 8,
      voices,
      styles: styles.map(({ s, bpm }, i) => {
        const c = commands({ ...p, bpm }, s);
        return {
          slot: i,
          buf: packStyle(s).slice().buffer as ArrayBuffer,
          setup: new Float32Array([...c].filter(([k]) => k.startsWith('tr:') || k === 'tempo' || k === 'meter').flatMap(([, x]) => x)),
        };
      }),
      chart: chart.slice().buffer as ArrayBuffer,
      script: [
        { at: 0, c: [...commands({ ...p, bpm: styles[0].bpm }, styles[0].s).values()].flat() },
        { at: 0.05, c: [O.CMD_STYLE, 0, 0, 0, 0, O.CMD_CHART, 1, 0, 0, 0, O.CMD_START, 0, 0, 0, 0] },
      ],
      stop: 'ending' as const,
    };
    const r = await renderOffline(job, (x) => (busy.value = { label, p: x }));
    return { wav: new Blob([wavHeader(r.pcm.length / 2, rate), r.pcm], { type: 'audio/wav' }), notes: r.notes, p };
  } finally {
    busy.value = null;
  }
}
export const midiBlob = (u: Uint8Array<ArrayBuffer>): Blob => new Blob([u], { type: 'audio/midi' });
export { cents, piece, style, toQuarter };

/* Fil de travail : décompresse les banques de sons et rend un accompagnement hors ligne (WAV et notes), sans toucher au son en cours. */
import * as O from './ops.ts';
import { Core } from './wasm.ts';
export interface RenderJob {
  rate: number;
  seconds: number;
  voices: { prog: number; params: Float32Array; pack?: ArrayBuffer }[];
  styles: { slot: number; buf: ArrayBuffer; setup: Float32Array }[];
  chart?: ArrayBuffer;
  song?: ArrayBuffer;
  script: { at: number; c: number[] }[];
  stop: 'time' | 'ending';
}
let bytes: ArrayBuffer | null = null,
  core: Core | null = null;
function render(job: RenderJob, progress: (p: number) => void): { pcm: Int16Array<ArrayBuffer>; notes: Float32Array<ArrayBuffer> } {
  const c = new Core(bytes!, job.rate),
    x = c.x,
    N = 512,
    l = x.alloc(N * 4),
    r = x.alloc(N * 4),
    rec = x.alloc(24 * 2048),
    st = x.state(c.e),
    flush = () => x.render(c.e, l, r, 32);
  for (const v of job.voices) {
    if (v.pack) {
      const e = c.expand(v.pack);
      x.pack(c.e, v.prog, c.copy(e), e.byteLength, c.put(v.params));
    } else x.synth(c.e, v.prog, c.put(v.params));
    flush();
  }
  for (const s of job.styles) {
    x.style(c.e, s.slot, c.put(s.buf), s.buf.byteLength);
    x.setup(c.e, s.slot, c.put(s.setup), s.setup.length / 5);
  }
  if (job.chart) x.chart(c.e, c.put(job.chart), job.chart.byteLength / 4);
  if (job.song) x.song(c.e, c.put(job.song), job.song.byteLength);
  flush();
  x.cmd(c.e, O.CMD_REC, 1, 0, 0, 0);
  const max = Math.ceil(job.seconds * job.rate),
    pcm = new Int16Array(max * 2),
    notes: Float32Array[] = [];
  let at = 0,
    k = 0,
    started = false,
    tail = -1;
  while (at < max) {
    while (k < job.script.length && job.script[k].at * job.rate <= at) c.cmds(job.script[k++].c);
    const n = Math.min(N, max - at);
    x.render(c.e, l, r, n);
    const L = c.f32(l, n),
      R = c.f32(r, n);
    for (let i = 0; i < n; i++) {
      pcm[(at + i) * 2] = Math.max(-1, Math.min(1, L[i])) * 32767;
      pcm[(at + i) * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767;
    }
    at += n;
    const got = x.drain(c.e, rec, 2048);
    if (got) notes.push(c.f32(rec, got * 6).slice());
    const s = c.f32(st, 64),
      on = s[O.ST_PLAYING] > 0 || s[O.ST_SONG_ON] > 0;
    started ||= on;
    if (job.stop === 'ending' && started && !on && k >= job.script.length) {
      if (tail < 0) tail = at + job.rate * 2.5;
      if (at >= tail) break;
    }
    if ((at / N) % 64 === 0) progress(at / max);
  }
  const all = new Float32Array(notes.reduce((s, a) => s + a.length, 0));
  let p = 0;
  for (const a of notes) {
    all.set(a, p);
    p += a.length;
  }
  return { pcm: pcm.slice(0, at * 2), notes: all };
}
self.onmessage = (m: MessageEvent) => {
  const { id, t } = m.data;
  try {
    if (t === 'wasm') {
      bytes = m.data.bytes;
      return;
    }
    if (t === 'expand') {
      core ??= new Core(bytes!);
      const buf = core.expand(m.data.buf);
      (self as unknown as Worker).postMessage({ id, buf }, [buf]);
      return;
    }
    if (t === 'render') {
      const r = render(m.data.job, (progress) => (self as unknown as Worker).postMessage({ id, progress }));
      (self as unknown as Worker).postMessage({ id, ...r }, [r.pcm.buffer, r.notes.buffer]);
    }
  } catch (e) {
    (self as unknown as Worker).postMessage({ id, error: String((e as Error)?.message ?? e) });
  }
};

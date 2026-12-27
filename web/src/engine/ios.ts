/* Moteur natif de l'application iPhone : les messages vont à Swift, qui pilote la même bibliothèque C++. */
import { type Events, type Link } from './link.ts';
const post = (m: unknown[]) => (window as any).webkit.messageHandlers.orgue.postMessage(m);
export const isApp = (): boolean => typeof window !== 'undefined' && !!(window as any).webkit?.messageHandlers?.orgue;
export const b64 = (d: ArrayBuffer | ArrayBufferView): string => {
  const u = d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
  let s = '';
  for (let i = 0; i < u.length; i += 8190) s += btoa(String.fromCharCode(...u.subarray(i, i + 8190)));
  return s;
};
let seq = 0;
const asks = new Map<number, { ok(v: any): void; no(e: Error): void }>();
export const ask = <T>(...m: unknown[]): Promise<T> =>
  new Promise((ok, no) => {
    const id = ++seq;
    asks.set(id, { ok, no });
    post(['ask', id, ...m]);
  });
/** Envoi d'un gros bloc en morceaux ; rend l'identifiant sous lequel Swift l'a réuni. */
export async function blob(d: ArrayBuffer | ArrayBufferView): Promise<number> {
  const u = d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength),
    id = ++seq,
    N = 8190 * 128;
  for (let i = 0; i < u.length; i += N) {
    post(['blob', id, b64(u.subarray(i, i + N))]);
    if (i % (N * 8) === 0) await new Promise((r) => setTimeout(r));
  }
  return id;
}
export class AppLink implements Link {
  kind = 'ios' as const;
  rate = 48000;
  latency = 0;
  on: Events;
  constructor(on: Events) {
    this.on = on;
    (window as any).orgueApp = {
      state: (s: number[]) => this.on.state(s),
      notes: (n: number[]) => this.on.notes(new Float32Array(n)),
      loaded: (p: number) => this.on.loaded(p),
      error: (e: string) => this.on.error(e),
      lost: () => this.on.lost(),
      midi: (p: string[]) => this.on.midi?.(p),
      tape: (i: { file: string; seconds: number; url?: string }) => this.on.tapeEnd(i),
      reply: (id: number, v: any, error?: string) => {
        const a = asks.get(id);
        asks.delete(id);
        error ? a?.no(new Error(error)) : a?.ok(v);
      },
    };
  }
  async open() {
    const r = await ask<{ rate: number; latency: number }>('open');
    this.rate = r.rate;
    this.latency = r.latency;
  }
  close() {
    post(['close']);
  }
  wake() {
    return ask<boolean>('wake');
  }
  cmds(flat: number[]) {
    if (flat.length) post(['c', flat]);
  }
  async pack(prog: number, name: string, params: number[]) {
    const n = await ask<number>('pack', prog, name, params);
    this.on.loaded(prog);
    return typeof n === 'number' && n > 1 ? n : 0;
  }
  unload(prog: number) {
    post(['unload', prog]);
  }
  synth(prog: number, params: number[]) {
    post(['synth', prog, params]);
  }
  style(slot: number, b: Uint8Array) {
    post(['style', slot, b64(b)]);
  }
  setup(slot: number, flat: number[]) {
    post(['setup', slot, flat]);
  }
  chart(b: Uint8Array) {
    post(['chart', b64(b)]);
  }
  async song(b: ArrayBuffer) {
    await ask('song', await blob(b));
  }
  async audio(pcm: Int16Array<ArrayBuffer> | null, rate: number) {
    await ask('audio', pcm ? await blob(pcm) : 0, rate);
  }
  async sf2(first: number, b: ArrayBuffer) {
    return (await ask<string>('sf2', first, await blob(b))).split('\n').filter(Boolean);
  }
  tape(on: boolean) {
    post(['tape', on]);
  }
  midi(b: number[]) {
    post(['midi', b]);
  }
}

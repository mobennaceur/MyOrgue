/* Moteur dans le navigateur : AudioWorklet pour le son, fil de travail pour la décompression. */
import * as O from './ops.ts';
import { assets, type Events, fetchAsset, forget, type Link } from './link.ts';
import { type RenderJob } from './worker.ts';
let worker: Worker | null = null,
  seq = 0;
const waiting = new Map<number, { ok(v: any): void; no(e: Error): void; progress?: (p: number) => void }>();
async function hand(): Promise<Worker> {
  if (worker) return worker;
  const bytes = await fetchAsset('orgue.wasm');
  if (worker) return worker;
  worker = new Worker(assets('worker.js'));
  worker.onmessage = (m) => {
    const w = waiting.get(m.data.id);
    if (!w) return;
    if (m.data.progress !== undefined) return w.progress?.(m.data.progress);
    waiting.delete(m.data.id);
    m.data.error ? w.no(new Error(m.data.error)) : w.ok(m.data);
  };
  worker.postMessage({ t: 'wasm', bytes: bytes.slice(0) });
  return worker;
}
export async function task<T>(msg: object, move: Transferable[] = [], progress?: (p: number) => void): Promise<T> {
  const w = await hand(),
    id = ++seq;
  return new Promise<T>((ok, no) => {
    waiting.set(id, { ok, no, progress });
    w.postMessage({ ...msg, id }, move);
  });
}
export const renderOffline = (job: RenderJob, progress?: (p: number) => void) =>
  task<{ pcm: Int16Array<ArrayBuffer>; notes: Float32Array }>({ t: 'render', job }, [], progress);
export class WebLink implements Link {
  kind = 'web' as const;
  rate = 48000;
  latency = 0;
  on: Events;
  ctx: AudioContext | null = null;
  node: AudioWorkletNode | null = null;
  private asks = new Map<number, (v: any) => void>();
  constructor(on: Events) {
    this.on = on;
  }
  async open() {
    try {
      (navigator as any).audioSession && ((navigator as any).audioSession.type = 'playback');
    } catch {
      /* réglage absent sur ce navigateur */
    }
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC?.prototype || !('audioWorklet' in AC.prototype))
      throw new Error('Ce navigateur ne propose pas le traitement audio nécessaire. Mettez iOS à jour (14.5 ou plus récent).');
    const ctx: AudioContext = (this.ctx = new AC({ latencyHint: 'interactive' })),
      resume = ctx.resume().catch(() => {});
    const [bytes] = await Promise.all([
      fetchAsset('orgue.wasm'),
      ctx.audioWorklet.addModule(assets('worklet.js')),
      Promise.race([resume, new Promise((r) => setTimeout(r, 1500))]),
    ]);
    this.rate = ctx.sampleRate;
    const node = (this.node = new AudioWorkletNode(ctx, 'orgue', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { wasm: bytes.slice(0) },
    }));
    await new Promise<void>((ok, no) => {
      const t = setTimeout(() => no(new Error('Le moteur audio ne répond pas.')), 12000);
      node.onprocessorerror = () => {
        clearTimeout(t);
        no(new Error('Le moteur audio n’a pas démarré.'));
        this.on.error('Le moteur audio s’est arrêté.');
        this.on.lost();
      };
      node.port.onmessage = (m) => {
        if (m.data.ready) {
          clearTimeout(t);
          ok();
        } else this.receive(m.data);
      };
    });
    node.connect(ctx.destination);
    this.latency = (ctx.baseLatency ?? 0) + ((ctx as any).outputLatency ?? 0);
    ctx.onstatechange = () => {
      if (ctx.state !== 'running' && this.ctx === ctx) this.on.lost();
    };
  }
  private receive(m: any) {
    if (m.s) this.on.state(m.s);
    else if (m.n) this.on.notes(m.n);
    else if (m.a) this.on.tape(new Int16Array(m.a));
    else if (m.end) this.on.tapeEnd();
    else if (m.loaded !== undefined) {
      if (m.v) this.on.error('Un son n’a pas pu être chargé (' + m.v + ').');
      this.on.loaded(m.loaded);
    } else if (m.id !== undefined) {
      this.asks.get(m.id)?.(m);
      this.asks.delete(m.id);
    } else if (m.error) this.on.error(m.error);
  }
  close() {
    const c = this.ctx;
    this.ctx = null;
    this.node?.port.postMessage({ t: 'bye' });
    this.node?.disconnect();
    this.node = null;
    if (c) {
      c.onstatechange = null;
      c.close().catch(() => {});
    }
  }
  /** Après un passage en arrière-plan, iOS peut laisser un contexte « en marche » mais muet : on vérifie que l'horloge avance. */
  async wake() {
    const c = this.ctx;
    if (!c) return false;
    if (c.state !== 'running') await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 600))]);
    if ((c.state as string) !== 'running') return false;
    const t = c.currentTime;
    await new Promise((r) => setTimeout(r, 260));
    return c.currentTime > t;
  }
  private send(m: any, move: Transferable[] = []) {
    this.node?.port.postMessage(m, move);
  }
  private ask<T>(m: any, move: Transferable[] = []) {
    const id = ++seq;
    return new Promise<T>((ok) => {
      this.asks.set(id, ok);
      this.send({ ...m, id }, move);
    });
  }
  cmds(flat: number[]) {
    if (flat.length) this.send({ c: flat });
  }
  async pack(prog: number, name: string, params: number[]) {
    const path = `bank/${name}.obk`,
      raw = await fetchAsset(path),
      r = await task<{ buf: ArrayBuffer }>({ t: 'expand', buf: raw });
    forget(path);
    const p = new Float32Array(params).buffer;
    this.send({ t: 'pack', prog, params: p, buf: r.buf }, [r.buf, p]);
  }
  synth(prog: number, params: number[]) {
    this.send({ t: 'synth', prog, params: new Float32Array(params).buffer });
  }
  style(slot: number, b: Uint8Array) {
    this.send({ t: 'style', slot, buf: b.slice().buffer });
  }
  setup(slot: number, flat: number[]) {
    this.send({ t: 'setup', slot, buf: new Float32Array(flat).buffer });
  }
  chart(b: Uint8Array) {
    this.send({ t: 'chart', buf: b.slice().buffer });
  }
  async song(b: ArrayBuffer) {
    const r = await this.ask<{ v: number }>({ t: 'song', buf: b });
    if (r.v) throw new Error('fichier MIDI refusé par le moteur (' + r.v + ')');
  }
  async audio(pcm: Int16Array<ArrayBuffer> | null, rate: number) {
    const buf = pcm ? pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength) : new ArrayBuffer(0),
      r = await this.ask<{ v: number }>({ t: 'audio', buf, rate }, [buf]);
    if (r.v) throw new Error('mémoire insuffisante pour ce fichier audio');
  }
  async sf2(first: number, b: ArrayBuffer) {
    const r = await this.ask<{ v: number; names: string }>({ t: 'sf2', first, max: 128, buf: b }, [b]);
    if (r.v <= 0) throw new Error('banque SoundFont illisible');
    return r.names.split('\n').filter(Boolean).slice(0, r.v);
  }
  tape(on: boolean) {
    this.send({ t: 'tape', on, op: O.CMD_TAPE });
  }
  midi(b: number[]) {
    this.send({ t: 'midi', buf: new Uint8Array(b).buffer });
  }
}

/* Moteur dans le navigateur : AudioWorklet pour le son, fil de travail pour la décompression. */
import * as O from './ops.ts';
import { assets, type Events, fetchAsset, forget, type Link } from './link.ts';
import { wavHeader } from '../music/midi.ts';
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
const nav = navigator as any;
/** iPhone et iPad, y compris l'iPad qui se présente comme un Mac. */
export const onIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let hush: HTMLAudioElement | null = null;
/**
 * Fait passer MyOrgue pour un lecteur de musique. Sans cela, le bouton Silence de l'iPhone coupe le son d'une page.
 * Le réglage prévu par iOS reste sans effet dans une page encadrée, comme l'aperçu : dix secondes de silence jouées en boucle le remplacent.
 */
function loud(): void {
  try {
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* réglage absent sur ce navigateur */
  }
  if (!onIOS || nav.audioSession?.type === 'playback') return;
  if (!hush) {
    hush = new Audio(URL.createObjectURL(new Blob([wavHeader(80000, 8000), new Uint8Array(320000)], { type: 'audio/wav' })));
    hush.loop = true;
    document.addEventListener('visibilitychange', () => (document.hidden ? hush!.pause() : void hush!.play().catch(() => {})));
  }
  if (hush.paused) hush.play().catch(() => {});
}
/** Ce qui protège du bouton Silence, pour le contrôle du son des réglages. */
export const shield = (): 'réglage' | 'boucle' | 'aucune' =>
  nav.audioSession?.type === 'playback' ? 'réglage' : hush && !hush.paused ? 'boucle' : 'aucune';
let patience = 12000; // attente du moteur, allongée à chaque refus : un appareil lent finit par répondre
const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export class WebLink implements Link {
  kind = 'web' as const;
  rate = 48000;
  latency = 0;
  stuck = false;
  on: Events;
  ctx: AudioContext | null;
  node: AudioWorkletNode | null = null;
  private asks = new Map<number, (v: any) => void>();
  constructor(on: Events) {
    this.on = on;
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC?.prototype || !('audioWorklet' in AC.prototype))
      throw new Error('Ce navigateur ne propose pas le traitement audio nécessaire. Mettez iOS à jour (16.4 ou plus récent).');
    this.ctx = new AC({ latencyHint: 'interactive' });
  }
  unlock() {
    const c = this.ctx;
    if (!c) return;
    // même si la sortie est déjà ouverte : iOS peut l'avoir ouverte seul, et le bouton Silence la couperait
    if (shield() === 'aucune') loud();
    if (c.state !== 'running') c.resume().catch(() => {});
  }
  rest() {
    void this.ctx?.suspend().catch(() => {});
  }
  async open() {
    const ctx = this.ctx!,
      [bytes] = await Promise.all([fetchAsset('orgue.wasm'), ctx.audioWorklet.addModule(assets('worklet.js'))]);
    if (this.ctx !== ctx) throw new Error('Le moteur audio a été fermé.');
    this.rate = ctx.sampleRate;
    const node = (this.node = new AudioWorkletNode(ctx, 'orgue', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { wasm: bytes.slice(0) },
    }));
    await new Promise<void>((ok, no) => {
      const t = setTimeout(() => {
        patience = Math.min(40000, patience * 1.6);
        no(new Error('Le moteur audio ne répond pas. Touchez encore une fois.'));
      }, patience);
      node.onprocessorerror = () => {
        clearTimeout(t);
        no(new Error('Le moteur audio n’a pas démarré.'));
        this.stuck = true;
        this.on.error('Le moteur audio s’est arrêté. Touchez l’écran pour le relancer.');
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
    ctx.onstatechange = () => {
      if (this.ctx === ctx) ctx.state === 'running' ? this.on.back() : this.on.lost();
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
  /** Après un appel ou un passage en arrière-plan, iOS peut laisser une sortie « en marche » mais muette : on vérifie que l'horloge avance. */
  async wake() {
    const c = this.ctx;
    if (!c || this.stuck) return false;
    if (c.state !== 'running') await Promise.race([c.resume().catch(() => {}), nap(1200)]);
    if ((c.state as string) !== 'running') return false;
    const t = c.currentTime,
      end = performance.now() + 3000;
    while (c.currentTime === t) {
      if (performance.now() > end) {
        this.stuck = true;
        return false;
      }
      await nap(10);
    }
    this.latency = (c.baseLatency ?? 0) + ((c as any).outputLatency ?? 0);
    return true;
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
    const p = new Float32Array(params).buffer,
      n = r.buf.byteLength;
    this.send({ t: 'pack', prog, params: p, buf: r.buf }, [r.buf, p]);
    return n;
  }
  unload(prog: number) {
    this.send({ t: 'unload', prog });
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

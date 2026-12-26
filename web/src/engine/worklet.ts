/* Fil audio du navigateur : fait tourner le moteur et échange avec l'interface par messages. */
import { Core } from './wasm.ts';
type Load = { prog: number; params: ArrayBuffer; buf: ArrayBuffer; at: number; p: number };
const SLICE = 196608; // octets copiés par bloc audio pendant un chargement : le son en cours ne bronche pas
class Orgue extends AudioWorkletProcessor {
  core: Core;
  l: number;
  r: number;
  st: number;
  rec: number;
  tap: number;
  loads: Load[] = [];
  tick = 0;
  every: number;
  tape = false;
  dead = false;
  live = false; // vrai dès que la sortie audio tourne ; iOS la retient jusqu'au premier toucher
  // vues réutilisées : en créer deux par bloc ferait travailler le ramasse-miettes dans le fil audio
  vl = new Float32Array(0);
  vr = new Float32Array(0);
  constructor(o: AudioWorkletNodeOptions) {
    super();
    const c = (this.core = new Core(o.processorOptions.wasm, sampleRate));
    this.l = c.x.alloc(2048);
    this.r = c.x.alloc(2048);
    this.st = c.x.state(c.e);
    this.rec = c.x.alloc(24 * 1024);
    this.tap = c.x.alloc(4 * 8192);
    this.every = Math.max(1, Math.round((sampleRate * 0.028) / 128));
    this.port.onmessage = (m) => {
      this.on(m.data);
      if (!this.live) this.settle();
    };
    this.port.postMessage({ ready: 1 });
  }
  /** Sortie encore fermée : le moteur avance à vide pour ranger réglages et sons. Le premier toucher les trouve prêts. */
  settle() {
    while (this.loads.length) this.load(1 << 30);
    this.core.x.render(this.core.e, this.l, this.r, 128);
  }
  /** Copie une partie de la banque en attente, puis la confie au moteur quand elle est entière. */
  load(most: number) {
    const c = this.core,
      q = this.loads[0];
    if (!q) return;
    const k = Math.min(most, q.buf.byteLength - q.at);
    c.u8(q.p + q.at, k).set(new Uint8Array(q.buf, q.at, k));
    q.at += k;
    if (q.at < q.buf.byteLength) return;
    this.loads.shift();
    const v = c.x.pack(c.e, q.prog, q.p, q.buf.byteLength, c.put(q.params));
    this.port.postMessage({ loaded: q.prog, v });
  }
  on(m: any) {
    const c = this.core,
      x = c.x,
      e = c.e;
    if (m.c) return c.cmds(m.c);
    switch (m.t) {
      case 'pack':
        this.loads.push({ prog: m.prog, params: m.params, buf: m.buf, at: 0, p: x.alloc(m.buf.byteLength + 64) });
        break;
      case 'synth':
        x.synth(e, m.prog, c.put(m.params));
        break;
      case 'unload':
        x.unload(e, m.prog);
        break;
      case 'style': {
        const r = x.style(e, m.slot, c.put(m.buf), m.buf.byteLength);
        if (r) this.port.postMessage({ error: 'rythme refusé (' + r + ')' });
        break;
      }
      case 'setup':
        x.setup(e, m.slot, c.put(m.buf), m.buf.byteLength / 20);
        break;
      case 'chart':
        x.chart(e, c.put(m.buf), m.buf.byteLength / 4);
        break;
      case 'song':
        this.port.postMessage({ id: m.id, v: x.song(e, c.put(m.buf), m.buf.byteLength) });
        break;
      case 'audio': {
        const p = m.buf.byteLength ? c.copy(m.buf) : 0;
        this.port.postMessage({ id: m.id, v: x.audio(e, p, m.buf.byteLength / 4, m.rate) });
        if (p) x.release(p);
        break;
      }
      case 'sf2': {
        const p = c.copy(m.buf),
          names = x.alloc(65536),
          n = x.sf2(e, m.first, m.max, p, m.buf.byteLength, names, 65536);
        let s = '';
        if (n > 0) {
          const u = c.u8(names, 65536);
          for (let i = 0; i < 65536 && u[i]; i++) s += String.fromCharCode(u[i]);
        }
        x.release(p);
        x.release(names);
        this.port.postMessage({ id: m.id, v: n, names: s });
        break;
      }
      case 'midi':
        x.midi(e, c.put(m.buf), m.buf.byteLength);
        break;
      case 'tape':
        this.tape = m.on;
        x.cmd(e, m.op, m.on ? 1 : 0, 0, 0, 0);
        if (!m.on) this.flush(true);
        break;
      case 'bye':
        this.dead = true;
        break;
    }
  }
  flush(all = false) {
    const c = this.core;
    for (let k = 0; k < (all ? 40 : 1); k++) {
      const n = c.x.tape(c.e, this.tap, 8192);
      if (!n) break;
      const a = c.x.memory.buffer.slice(this.tap, this.tap + n * 4) as ArrayBuffer;
      this.port.postMessage({ a }, [a]);
    }
    if (all) this.port.postMessage({ end: 1 });
  }
  process(_: Float32Array[][], out: Float32Array[][]) {
    const c = this.core,
      [L, R] = out[0],
      n = L.length;
    this.live = true;
    c.x.render(c.e, this.l, this.r, n);
    if (this.vl.buffer !== c.x.memory.buffer || this.vl.length !== n) {
      this.vl = c.f32(this.l, n);
      this.vr = c.f32(this.r, n);
    }
    L.set(this.vl);
    R?.set(this.vr);
    this.load(SLICE);
    if (++this.tick >= this.every) {
      this.tick = 0;
      const s = c.f32(this.st, 64).slice();
      this.port.postMessage({ s }, [s.buffer]);
      const k = c.x.drain(c.e, this.rec, 1024);
      if (k) {
        const v = c.f32(this.rec, k * 6).slice();
        this.port.postMessage({ n: v }, [v.buffer]);
      }
      if (this.tape) this.flush();
    }
    return !this.dead;
  }
}
registerProcessor('orgue', Orgue);

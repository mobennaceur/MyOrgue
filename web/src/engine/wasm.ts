/* Le moteur compilé en WebAssembly : un exemplaire dans le fil audio, un autre dans le fil de travail (décompression, rendu hors ligne). */
export interface Exports {
  memory: WebAssembly.Memory;
  _initialize(): void;
  alloc(n: number): number;
  release(p: number): void;
  create(rate: number): number;
  render(e: number, l: number, r: number, n: number): void;
  cmd(e: number, op: number, a: number, b: number, c: number, d: number): void;
  midi(e: number, p: number, n: number): void;
  pack(e: number, prog: number, p: number, n: number, params: number): number;
  expand(p: number, n: number, out: number, size: number): number;
  synth(e: number, prog: number, p: number): number;
  unload(e: number, prog: number): number;
  style(e: number, slot: number, p: number, n: number): number;
  setup(e: number, slot: number, p: number, n: number): number;
  chart(e: number, p: number, n: number): number;
  song(e: number, p: number, n: number): number;
  audio(e: number, p: number, frames: number, rate: number): number;
  sf2(e: number, first: number, max: number, p: number, n: number, names: number, size: number): number;
  state(e: number): number;
  drain(e: number, out: number, n: number): number;
  tape(e: number, out: number, n: number): number;
}
const nothing = { fd_close: () => 0, fd_seek: () => 8, fd_write: () => 8 };
export class Core {
  x: Exports;
  e = 0;
  private scratch = 0;
  private room = 0;
  constructor(bytes: BufferSource, rate = 0) {
    this.x = new WebAssembly.Instance(new WebAssembly.Module(bytes), { wasi_snapshot_preview1: nothing }).exports as unknown as Exports;
    this.x._initialize();
    if (rate) this.e = this.x.create(rate);
  }
  u8 = (p: number, n: number) => new Uint8Array(this.x.memory.buffer, p, n);
  f32 = (p: number, n: number) => new Float32Array(this.x.memory.buffer, p, n);
  /** Zone de passage réutilisée pour les petits envois. */
  put(d: ArrayBuffer | ArrayBufferView): number {
    const u = d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    if (u.length > this.room) {
      if (this.scratch) this.x.release(this.scratch);
      this.room = Math.max(u.length, 65536);
      this.scratch = this.x.alloc(this.room);
    }
    this.u8(this.scratch, u.length).set(u);
    return this.scratch;
  }
  copy(d: ArrayBuffer): number {
    const p = this.x.alloc(d.byteLength + 64);
    if (p) this.u8(p, d.byteLength).set(new Uint8Array(d));
    return p;
  }
  cmds(c: ArrayLike<number>) {
    for (let i = 0; i + 4 < c.length; i += 5) this.x.cmd(this.e, c[i], c[i + 1], c[i + 2], c[i + 3], c[i + 4]);
  }
  expand(d: ArrayBuffer): ArrayBuffer {
    const p = this.copy(d),
      h = this.x.alloc(8),
      r = this.x.expand(p, d.byteLength, h, h + 4);
    this.x.release(p);
    if (r) {
      this.x.release(h);
      throw new Error('banque illisible (' + r + ')');
    }
    const [at, n] = new Uint32Array(this.x.memory.buffer, h, 2),
      out = this.x.memory.buffer.slice(at, at + n) as ArrayBuffer;
    this.x.release(at);
    this.x.release(h);
    return out;
  }
}

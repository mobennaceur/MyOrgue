/* Ce que l'interface attend du moteur, qu'il tourne dans le navigateur ou dans l'application iPhone. */
export interface Events {
  state(s: ArrayLike<number>): void;
  notes(n: Float32Array): void;
  tape(frames: Int16Array): void;
  tapeEnd(info?: { file: string; seconds: number; url?: string }): void;
  loaded(prog: number): void;
  error(message: string): void;
  /** iOS a coupé la sortie audio. */
  lost(): void;
  /** iOS l'a rendue de lui-même, après un appel par exemple. */
  back(): void;
  midi?(ports: string[]): void;
}
export interface Link {
  kind: 'web' | 'ios';
  rate: number;
  latency: number;
  on: Events;
  /** Prépare le moteur. Dans le navigateur, le son attend encore un toucher. */
  open(): Promise<void>;
  close(): void;
  /** À appeler dans le toucher même : iOS n'ouvre la sortie audio qu'à ce moment-là. */
  unlock?(): void;
  /** Vrai quand le son sort pour de bon. */
  wake(): Promise<boolean>;
  /** Ferme la sortie sans rien perdre, quand plus rien ne joue hors de l'écran. */
  rest?(): void;
  /** La sortie se dit ouverte mais son horloge est arrêtée : il en faut une neuve. */
  stuck?: boolean;
  cmds(flat: number[]): void;
  /** Charge une banque ; rend la place qu'elle prend en mémoire, en octets, quand elle est connue. */
  pack(prog: number, name: string, params: number[]): Promise<number>;
  /** Rend la mémoire d'une banque dont plus rien ne se sert. */
  unload?(prog: number): void;
  synth(prog: number, params: number[]): void;
  style(slot: number, b: Uint8Array): void;
  setup(slot: number, flat: number[]): void;
  chart(b: Uint8Array): void;
  song(b: ArrayBuffer): Promise<void>;
  audio(pcm: Int16Array<ArrayBuffer> | null, rate: number): Promise<void>;
  sf2(first: number, b: ArrayBuffer): Promise<string[]>;
  tape(on: boolean): void;
  midi(b: number[]): void;
}
export const assets = (path: string): string => new URL(path, document.baseURI).href;
const shelf = new Map<string, Promise<ArrayBuffer>>();
/** Fichier de l'application, gardé en mémoire pendant la lecture en cours. */
export function fetchAsset(path: string): Promise<ArrayBuffer> {
  let p = shelf.get(path);
  if (!p) {
    p = fetch(assets(path)).then((r) => {
      if (!r.ok) throw new Error(`${path} : ${r.status}`);
      return r.arrayBuffer();
    });
    p.catch(() => shelf.delete(path));
    shelf.set(path, p);
  }
  return p;
}
export const forget = (path: string) => shelf.delete(path);

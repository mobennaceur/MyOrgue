/* Clavier de 61 touches : dessin sur canevas, plusieurs doigts, glissé d'une touche à l'autre. */
import { signal, useSignalEffect } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { ARABIC, isQuarter, SOLFEGE } from '../music/maqam.ts';
import { cents, maqam, panel, prefs, quarter, setPrefs, tonic as toniqueEnCours } from '../state/store.ts';
import { cx } from './bits.tsx';
export const LOW = 36,
  HIGH = 96;
const BLACK = [1, 3, 6, 8, 10],
  isBlack = (k: number) => BLACK.includes(k % 12),
  WHITES = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).filter((k) => !isBlack(k)),
  whiteIndex = (k: number) => WHITES.indexOf(isBlack(k) ? k - 1 : k);
/** Touches tenues à l'écran ; un réglage en cours (point de partage) peut les intercepter. */
export const held = new Map<number, number>();
let catcher: ((k: number) => void) | null = null;
export const catchKey = (f: ((k: number) => void) | null): void => {
  catcher = f;
};
export const autoKeys = (w: number): number => (w > 620 ? 36 : w > 480 ? 21 : 14);
/** Lettres du clavier de l'ordinateur, montrées sur les touches d'un grand écran. AZERTY par défaut ; chaque frappe corrige. */
export const lettres = signal<{ base: number; vu: boolean; noms: Record<string, string> }>({
  base: 60,
  vu: false,
  noms: {
    KeyA: 'Q',
    KeyW: 'Z',
    KeyS: 'S',
    KeyE: 'E',
    KeyD: 'D',
    KeyF: 'F',
    KeyT: 'T',
    KeyG: 'G',
    KeyY: 'Y',
    KeyH: 'H',
    KeyU: 'U',
    KeyJ: 'J',
    KeyK: 'K',
    KeyO: 'O',
    KeyL: 'L',
    KeyP: 'P',
    Semicolon: 'M',
    Quote: 'ù',
  },
});
const RANGEE = [
  'KeyA',
  'KeyW',
  'KeyS',
  'KeyE',
  'KeyD',
  'KeyF',
  'KeyT',
  'KeyG',
  'KeyY',
  'KeyH',
  'KeyU',
  'KeyJ',
  'KeyK',
  'KeyO',
  'KeyL',
  'KeyP',
  'Semicolon',
  'Quote',
];
void (navigator as any).keyboard
  ?.getLayoutMap?.()
  .then((m: Map<string, string>) => {
    const noms = { ...lettres.peek().noms };
    for (const c of RANGEE) if (m.get(c)) noms[c] = m.get(c)!.toUpperCase();
    lettres.value = { ...lettres.peek(), noms };
  })
  .catch(() => {});
const souris = matchMedia('(hover: hover) and (pointer: fine)');
/** Largeur de l'écran, suivie pour choisir combien de touches montrer. */
export const screenW = signal(innerWidth);
addEventListener('resize', () => (screenW.value = innerWidth));
interface Geo {
  w: number;
  h: number;
  kw: number;
  first: number;
  n: number;
  bw: number;
  bh: number;
}
const geo = (w: number, h: number): Geo => {
  const n = Math.min(36, prefs.value.keys || autoKeys(w)),
    first = Math.max(0, Math.min(36 - n, whiteIndex(prefs.value.from)));
  const kw = w / n;
  return { w, h, kw, first, n, bw: kw * 0.62, bh: h * 0.62 };
};
const xOf = (g: Geo, k: number) =>
    isBlack(k) ? (whiteIndex(k) - g.first + 1) * g.kw - g.bw / 2 + SHIFT[k % 12] * g.kw : (whiteIndex(k) - g.first) * g.kw,
  SHIFT: Record<number, number> = { 1: -0.08, 3: 0.08, 6: -0.1, 8: 0, 10: 0.1 };
function keyAt(g: Geo, x: number, y: number): number {
  const i = Math.max(0, Math.min(g.n - 1, Math.floor(x / g.kw))),
    w = WHITES[g.first + i];
  if (y < g.bh)
    for (const b of [w - 1, w + 1])
      if (b >= LOW && b <= HIGH && isBlack(b)) {
        const bx = xOf(g, b),
          pad = g.kw < 30 ? 2 : 0;
        if (x >= bx - pad && x <= bx + g.bw + pad) return b;
      }
  return w;
}
export function Keys() {
  const ref = useRef<HTMLCanvasElement>(null),
    base = useRef<HTMLCanvasElement | null>(null),
    state = useRef({ g: geo(300, 120), dpr: 1, frame: 0 });
  const paintBase = () => {
    const c = ref.current;
    if (!c) return;
    const w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(3, devicePixelRatio || 1),
      g = geo(w, h),
      p = panel.value,
      ct = cents.value,
      m = maqam.value;
    state.current.g = g;
    state.current.dpr = dpr;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const b = (base.current ??= document.createElement('canvas'));
    b.width = c.width;
    b.height = c.height;
    const x = b.getContext('2d')!;
    x.scale(dpr, dpr);
    x.fillStyle = '#071316';
    x.fillRect(0, 0, w, h);
    const zone = p.acmp && p.chord === 1,
      tonic = toniqueEnCours.value;
    for (let i = 0; i < g.n; i++) {
      const k = WHITES[g.first + i],
        X = i * g.kw,
        left = k < p.split && (zone || p.splitOn);
      const f = x.createLinearGradient(0, 0, 0, h);
      f.addColorStop(0, left ? '#CBD3CC' : '#DDD5C8');
      f.addColorStop(0.12, left ? '#DDE4DC' : '#F6EFE3');
      f.addColorStop(0.93, left ? '#D3DCD5' : '#EFE6D7');
      f.addColorStop(1, left ? '#AFBDB6' : '#CDBFA8');
      x.fillStyle = f;
      round(x, X + 0.6, 0, g.kw - 1.2, h - 1, Math.min(5, g.kw * 0.16));
      x.fill();
      label(x, k, X, g.kw, h, ct, tonic, false);
    }
    for (let k = WHITES[g.first] - 1; k <= (WHITES[g.first + g.n - 1] ?? HIGH) + 1; k++)
      if (k >= LOW && k <= HIGH && isBlack(k)) {
        const X = xOf(g, k);
        x.fillStyle = 'rgba(4,14,16,.45)';
        round(x, X - 1, 0, g.bw + 3, g.bh + 3, 4);
        x.fill();
        const f = x.createLinearGradient(0, 0, 0, g.bh);
        f.addColorStop(0, '#0B1719');
        f.addColorStop(0.86, '#1B2E33');
        f.addColorStop(0.9, '#31494F');
        f.addColorStop(1, '#14252A');
        x.fillStyle = f;
        round(x, X, 0, g.bw, g.bh, Math.min(4, g.bw * 0.2));
        x.fill();
        label(x, k, X, g.bw, g.bh, ct, tonic, true);
      }
    void m;
    paint();
  };
  const label = (x: CanvasRenderingContext2D, k: number, X: number, w: number, h: number, ct: number[], tonic: number, black: boolean) => {
    const pc = k % 12,
      q = panel.value.scale && Math.abs(ct[pc]) > 4,
      L = prefs.value.labels,
      cxm = X + w / 2;
    if (q) {
      x.fillStyle = isQuarter(ct[pc]) ? '#C9713D' : '#5E9C93';
      const s = Math.min(5, w * 0.22);
      x.beginPath();
      x.moveTo(cxm, h - 11 - s);
      x.lineTo(cxm + s, h - 11);
      x.lineTo(cxm, h - 11 + s);
      x.lineTo(cxm - s, h - 11);
      x.fill();
    } else if (pc === tonic) {
      x.fillStyle = '#B98325';
      x.beginPath();
      x.arc(cxm, h - 11, Math.min(3.4, w * 0.16), 0, 7);
      x.fill();
    }
    const aide = (souris.matches && innerWidth > 900) || lettres.value.vu ? lettres.value.noms[RANGEE[k - lettres.value.base]] : undefined;
    if (aide && w > 13) {
      x.fillStyle = black ? '#9DBEBA' : '#7A6A4E';
      x.font = `600 ${Math.min(13, w * 0.5)}px "Readex Pro Variable", sans-serif`;
      x.textAlign = 'center';
      x.fillText(aide, cxm, black ? h - 22 : h - 40);
    }
    if (L === 'aucun' || black || w < 17 || (L === 'do' && pc !== 0)) return;
    x.fillStyle = '#44585B';
    x.font = `500 ${Math.min(12, w * 0.4)}px "Readex Pro Variable", sans-serif`;
    x.textAlign = 'center';
    x.fillText(SOLFEGE[pc] + (pc === 0 ? String(k / 12 - 2) : ''), cxm, h - 23);
  };
  const paint = () => {
    const c = ref.current,
      b = base.current;
    if (!c || !b) return;
    const x = c.getContext('2d')!,
      { g, dpr } = state.current;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(b, 0, 0);
    x.scale(dpr, dpr);
    const on = new Set<number>(held.values());
    for (let w = 0; w < 6; w++) {
      const m = H.raw[O.ST_KEYS + w];
      if (m) for (let i = 0; i < 24; i++) if (m & (1 << i)) on.add(w * 24 + i);
    }
    if (!on.size) return;
    const vis = (k: number) => k >= LOW && k <= HIGH && whiteIndex(k) >= g.first - 1 && whiteIndex(k) < g.first + g.n;
    for (const k of on)
      if (vis(k) && !isBlack(k)) {
        const X = (whiteIndex(k) - g.first) * g.kw;
        x.fillStyle = 'rgba(224,166,62,.78)';
        round(x, X + 0.6, 0, g.kw - 1.2, g.h - 1, Math.min(5, g.kw * 0.16));
        x.fill();
      }
    for (let k = LOW; k <= HIGH; k++)
      if (isBlack(k) && vis(k) && [k - 1, k + 1, k].some((n) => on.has(n))) {
        const X = xOf(g, k);
        x.drawImage(b, (X - 1) * dpr, 0, (g.bw + 3) * dpr, (g.bh + 3) * dpr, X - 1, 0, g.bw + 3, g.bh + 3);
        if (on.has(k)) {
          x.fillStyle = 'rgba(224,166,62,.82)';
          round(x, X, 0, g.bw, g.bh, Math.min(4, g.bw * 0.2));
          x.fill();
        }
      }
  };
  useSignalEffect(() => {
    void panel.value;
    void prefs.value;
    void cents.value;
    void lettres.value;
    void toniqueEnCours.value;
    paintBase();
  });
  useEffect(() => {
    const c = ref.current!,
      ro = new ResizeObserver(paintBase);
    ro.observe(c);
    document.fonts?.ready.then(paintBase);
    let last = '';
    const loop = () => {
      state.current.frame = requestAnimationFrame(loop);
      const now = [0, 1, 2, 3, 4, 5].map((i) => H.raw[O.ST_KEYS + i]).join() + [...held.values()].join();
      if (now !== last) {
        last = now;
        paint();
      }
    };
    loop();
    const at = (e: PointerEvent) => {
      const r = c.getBoundingClientRect(),
        g = state.current.g,
        y = e.clientY - r.top,
        k = keyAt(g, e.clientX - r.left, y),
        v = prefs.peek().tapVel ? 0.42 + 0.56 * Math.max(0, Math.min(1, y / (isBlack(k) ? g.bh : g.h))) : 0.85;
      return { k, v };
    };
    const down = (e: PointerEvent) => {
        if (e.button) return;
        e.preventDefault();
        c.setPointerCapture?.(e.pointerId);
        const { k, v } = at(e);
        if (catcher) {
          const f = catcher;
          catcher = null;
          f(k);
          return;
        }
        held.set(e.pointerId, k);
        H.keyDown(k, v);
      },
      move = (e: PointerEvent) => {
        const old = held.get(e.pointerId);
        if (old === undefined || !prefs.peek().glide) return;
        const { k, v } = at(e);
        if (k === old) return;
        held.set(e.pointerId, k);
        if (![...held].some(([id, x]) => id !== e.pointerId && x === k)) H.keyDown(k, v);
        if (![...held.values()].includes(old)) H.keyUp(old);
      },
      up = (e: PointerEvent) => {
        const k = held.get(e.pointerId);
        if (k === undefined) return;
        held.delete(e.pointerId);
        if (![...held.values()].includes(k)) H.keyUp(k);
      },
      stop = (e: Event) => e.preventDefault();
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('touchstart', stop, { passive: false });
    c.addEventListener('contextmenu', stop);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(state.current.frame);
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      for (const k of held.values()) H.keyUp(k);
      held.clear();
    };
  }, []);
  return <canvas ref={ref} class="keys" role="img" aria-label="Clavier de 61 touches, à jouer avec les doigts ou un clavier MIDI" />;
}
function round(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(a + w, b);
  x.lineTo(a + w, b + h - r);
  x.arcTo(a + w, b + h, a + w - r, b + h, r);
  x.lineTo(a + r, b + h);
  x.arcTo(a, b + h, a, b + h - r, r);
  x.closePath();
}
/** Réduction des 61 touches : on fait glisser la fenêtre pour choisir la partie visible. */
export function MiniMap() {
  const ref = useRef<HTMLDivElement>(null),
    n = prefs.value.keys || autoKeys(screenW.value - (prefs.value.outils ? 50 : 0)),
    first = Math.max(0, Math.min(36 - n, whiteIndex(prefs.value.from)));
  if (n >= 36) return null;
  const set = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect(),
      i = Math.round(((e.clientX - r.left) / r.width) * 36 - n / 2);
    setPrefs({ from: WHITES[Math.max(0, Math.min(36 - n, i))] });
  };
  return (
    <div
      ref={ref}
      class="minimap"
      role="slider"
      aria-label="Partie visible du clavier"
      aria-valuemin={0}
      aria-valuemax={36 - n}
      aria-valuenow={first}
      tabIndex={0}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) setPrefs({ from: WHITES[Math.max(0, Math.min(36 - n, first + d))] });
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) set(e);
      }}
    >
      <i style={{ left: (first / 36) * 100 + '%', width: (n / 36) * 100 + '%' }} />
    </div>
  );
}
/** Manette : glisser à gauche ou à droite courbe la note, vers le haut ajoute du vibrato. */
export function Stick() {
  const ref = useRef<HTMLElement>(null),
    from = useRef({ x: 0, y: 0, on: false }),
    set = (dx: number, dy: number) => {
      const b = Math.max(-1, Math.min(1, dx / 42)),
        m = Math.max(0, Math.min(1, -dy / 70));
      H.send([O.CMD_BEND, Math.abs(b) < 0.06 ? 0 : b], [O.CMD_MOD, m < 0.08 ? 0 : m]);
      if (ref.current) ref.current.style.transform = `translate(${b * 11}px, ${-m * 26}px)`;
    };
  return (
    <div
      class="stick"
      role="group"
      aria-label="Pitch bend et modulation"
      onPointerDown={(e) => {
        e.preventDefault();
        from.current = { x: e.clientX, y: e.clientY, on: true };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (from.current.on) set(e.clientX - from.current.x, e.clientY - from.current.y);
      }}
      onPointerUp={() => {
        from.current.on = false;
        set(0, 0);
      }}
      onPointerCancel={() => {
        from.current.on = false;
        set(0, 0);
      }}
    >
      <i ref={ref as any} />
    </div>
  );
}
/** Les douze boutons de quart de ton, incrustés dans la marqueterie au-dessus des touches. */
export function Quarters() {
  const c = cents.value,
    on = panel.value.scale,
    t = toniqueEnCours.value;
  return (
    <div class="quarters" role="group" aria-label="Quarts de ton">
      {SOLFEGE.map((n, i) => {
        const q = on && Math.abs(c[i]) > 4;
        return (
          <button
            type="button"
            key={n}
            class={cx(BLACK.includes(i) && 'dark', q && 'on', i === t && 'tonic')}
            aria-pressed={q}
            aria-label={`${n}, ${q ? Math.round(c[i]) + ' cents' : 'tempéré'}`}
            title={ARABIC[i]}
            onPointerDown={() => quarter(i)}
            onClick={(e) => e.detail === 0 && quarter(i)}
          >
            <i />
            <span>{n}</span>
            <small>{q ? (c[i] > 0 ? '+' : '−') + Math.abs(Math.round(c[i])) : '¼'}</small>
          </button>
        );
      })}
    </div>
  );
}

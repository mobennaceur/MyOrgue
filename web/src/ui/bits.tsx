import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
export const cx = (...a: (string | false | null | undefined)[]): string => a.filter(Boolean).join(' ');
/** Touche d'instrument : réagit dès que le doigt se pose, même quand d'autres doigts tiennent des notes. */
export function Pad(p: {
  on?: boolean;
  tone?: 'jade' | 'grenat' | 'laiton';
  tap: () => void;
  up?: () => void;
  children: ComponentChildren;
  label?: string;
  cls?: string;
  off?: boolean;
  blink?: boolean;
}) {
  return (
    <button
      type="button"
      class={cx('pad', p.tone, p.on && 'on', p.blink && 'blink', p.cls)}
      aria-pressed={p.on}
      aria-label={p.label}
      disabled={p.off}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        p.tap();
      }}
      onPointerUp={() => p.up?.()}
      onPointerCancel={() => p.up?.()}
      onClick={(e) => {
        if (e.detail === 0) {
          p.tap();
          p.up?.();
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {p.children}
    </button>
  );
}
/** Bouton ordinaire, sûr dans une liste qui défile. */
export const Btn = (p: { onClick: () => void; children: ComponentChildren; cls?: string; on?: boolean; label?: string; off?: boolean }) => (
  <button type="button" class={cx('btn', p.on && 'on', p.cls)} aria-pressed={p.on} aria-label={p.label} disabled={p.off} onClick={p.onClick}>
    {p.children}
  </button>
);
export const Seg = <T extends string | number>(p: { value: T; options: readonly (readonly [T, string])[]; set: (v: T) => void; label: string }) => (
  <div class="seg" role="group" aria-label={p.label}>
    {p.options.map(([v, t]) => (
      <button type="button" key={String(v)} class={cx(p.value === v && 'on')} aria-pressed={p.value === v} onClick={() => p.set(v)}>
        {t}
      </button>
    ))}
  </div>
);
export const Switch = (p: { on: boolean; set: (v: boolean) => void; children: ComponentChildren; hint?: string }) => (
  <button type="button" role="switch" class={cx('switch', p.on && 'on')} aria-checked={p.on} onClick={() => p.set(!p.on)}>
    <span class="switch-text">
      {p.children}
      {p.hint && <small>{p.hint}</small>}
    </span>
    <i />
  </button>
);
export function Slider(p: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  set: (v: number) => void;
  show?: (v: number) => string;
  reset?: number;
}) {
  const f = ((p.value - p.min) / (p.max - p.min)) * 100,
    zero = p.min < 0 && p.max > 0 ? (-p.min / (p.max - p.min)) * 100 : 0;
  return (
    <label class="slider">
      <span>{p.label}</span>
      <output
        onClick={(e) => {
          if (p.reset !== undefined) {
            e.preventDefault();
            p.set(p.reset);
          }
        }}
      >
        {p.show ? p.show(p.value) : String(p.value)}
      </output>
      <input
        type="range"
        min={p.min}
        max={p.max}
        step={p.step ?? 0.01}
        value={p.value}
        style={{ '--a': Math.min(f, zero) + '%', '--b': Math.max(f, zero) + '%' }}
        onInput={(e) => p.set(+e.currentTarget.value)}
        onDblClick={() => p.reset !== undefined && p.set(p.reset)}
      />
    </label>
  );
}
export function Stepper(p: {
  label: string;
  short?: string;
  value: string;
  down: () => void;
  up: () => void;
  tap?: () => void;
  cls?: string;
  tapLabel?: string;
}) {
  const t = useRef(0),
    hold = (f: () => void) => {
      f();
      clearTimeout(t.current);
      const again = (ms: number) => {
        t.current = setTimeout(() => {
          f();
          again(Math.max(45, ms * 0.8));
        }, ms) as unknown as number;
      };
      again(420);
    },
    end = () => clearTimeout(t.current);
  return (
    <div class={cx('stepper', p.cls)} role="group" aria-label={p.label}>
      <Pad label={p.label + ' moins'} tap={() => hold(p.down)} up={end}>
        −
      </Pad>
      {p.tap ? (
        <button
          type="button"
          class="stepper-mid"
          aria-label={p.tapLabel ?? p.label}
          onPointerDown={p.tap}
          onClick={(e) => e.detail === 0 && p.tap!()}
        >
          <b>{p.value}</b>
          <small>{p.short ?? p.label}</small>
        </button>
      ) : (
        <div class="stepper-mid">
          <b>{p.value}</b>
          <small>{p.short ?? p.label}</small>
        </div>
      )}
      <Pad label={p.label + ' plus'} tap={() => hold(p.up)} up={end}>
        +
      </Pad>
    </div>
  );
}
/** Curseur vertical de la table de mixage. */
export function Fader(p: { value: number; set: (v: number) => void; label: string; meter?: preact.Ref<HTMLElement>; reset?: number }) {
  const ref = useRef<HTMLDivElement>(null),
    from = useRef({ y: 0, v: 0, t: 0 }),
    move = (e: PointerEvent) => {
      const h = ref.current!.clientHeight - 34;
      p.set(Math.max(0, Math.min(1, from.current.v + (from.current.y - e.clientY) / h)));
    };
  return (
    <div
      ref={ref}
      class="fader"
      role="slider"
      tabIndex={0}
      aria-label={p.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p.value * 100)}
      aria-orientation="vertical"
      onPointerDown={(e) => {
        const now = performance.now();
        if (now - from.current.t < 300 && p.reset !== undefined) {
          p.set(p.reset);
          from.current.t = 0;
          return;
        }
        from.current = { y: e.clientY, v: p.value, t: now };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowUp' ? 0.02 : e.key === 'ArrowDown' ? -0.02 : 0;
        if (d) {
          e.preventDefault();
          p.set(Math.max(0, Math.min(1, p.value + d)));
        }
      }}
    >
      <i class="fader-meter" ref={p.meter as any} />
      <b style={{ bottom: `calc(${p.value} * (100% - 34px))` }} />
    </div>
  );
}
const I: Record<string, string> = {
  main: 'M3 5h18v14H3zM8 5v14M13 5v14M18 5v14M7 5v8h2V5M12 5v8h2V5',
  keyboard: 'M3 5h18v14H3zM8 5v14M13 5v14M18 5v14M7 5v8h2V5M12 5v8h2V5',
  styles: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3.5 2M12 3v1.5M21 12h-1.5M12 21v-1.5M3 12h1.5',
  maqam: 'M4 18h3v-3h3v-4h3V9h3V5h4M4 21h16',
  oud: 'M12 2h1v7.2c3.3.5 5.8 3 5.8 6.3 0 3.6-2.9 6-6.3 6s-6.3-2.4-6.3-6c0-3.300 2.500-5.800 5.800-6.300zM12.500 13.500a1.800 1.800 0 1 0 .01 0',
  library: 'M4 5h10M4 10h10M4 15h6M17 5v11.500a2.500 2.500 0 1 1-2-2.400',
  mixer: 'M6 3v18M12 3v18M18 3v18M4 15h4M10 8h4M16 12h4',
  settings:
    'M12 8.500a3.500 3.500 0 1 0 .01 0M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100',
  close: 'M6 6l12 12M18 6L6 18',
  star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z',
  edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v8h14v-8',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  plus: 'M12 5v14M5 12h14',
  play: 'M8 5l11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  pause: 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z',
  prev: 'M14.500 6l-6 6 6 6',
  next: 'M9.500 6l6 6-6 6',
  back: 'M14.500 6l-6 6 6 6',
  search: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L20 20',
  repertoire: 'M4 5h16M4 10h10M4 15h7M17 11v6.500a2.300 2.300 0 1 1-1.800-2.200M17 11l3-1',
  plus4: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  ear: 'M7 10a5 5 0 0 1 10 0c0 3-3 4-3.500 6.500-.4 2-1.500 3-3 3a2.500 2.500 0 0 1-2.500-2.500M10 10.500a2 2 0 1 1 3.500 1.300c-.8.800-1.500 1.200-1.500 2.200',
  out: 'M13 4h7v7M20 4l-9 9M17 14v6H4V7h6',
  keys: 'M3 6h18v12H3zM9 6v7M15 6v7',
  copy: 'M8 8h11v12H8zM5 16V4h11',
  save: 'M12 4v10M8 10.500l4 4 4-4M5 19h14',
  more: 'M5 10a2 2 0 1 0 .01 0zM12 10a2 2 0 1 0 .01 0zM19 10a2 2 0 1 0 .01 0z',
  addbox: 'M5 4h14v16H5zM12 8v8M8 12h8',
};
export const Icon = (p: { n: keyof typeof I | string; fill?: boolean }) => (
  <svg class={cx('icon', p.fill && 'fill')} viewBox="0 0 24 24" aria-hidden="true">
    <path d={I[p.n] ?? ''} />
  </svg>
);
export const Ar = (p: { children: ComponentChildren; cls?: string }) => (
  <span class={cx('ar', p.cls)} lang="ar" dir="rtl">
    {p.children}
  </span>
);

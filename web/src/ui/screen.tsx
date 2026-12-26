/* La rosace, comme celle d'un oud, montre le cycle du rythme : grands points pour les doums, losanges pour les taks. */
import { useSignalEffect } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { compile, type Style } from '../music/compile.ts';
import { findStyle, panel, piece, pieceFrom, style } from '../state/store.ts';
const KITS: [number, number][] = [
    [0, 4],
    [8, 10],
    [94, 96],
    [90, 92],
    [20, 22],
    [26, 28],
    [104, 105],
    [30, 32],
    [98, 99],
    [6, 7],
    [12, 17],
    [36, 40],
  ],
  DOUM = [0, 6, 8, 12, 20, 23, 26, 30, 36, 90, 94, 98, 104],
  KA = [2, 10, 14, 22, 28, 32, 92, 96];
export interface Stroke {
  at: number;
  kind: 0 | 1 | 2;
  vel: number;
}
/** Frappes du tambour principal pour une mesure. */
export function strokes(s: Style, sec: number, bar: number): Stroke[] {
  const c = compile(s),
    n = c.bars[sec] || 1,
    len = s.num * s.beat,
    from = (bar % n) * len,
    all = [...(c.tracks[sec]?.[1] ?? []), ...(c.tracks[sec]?.[0] ?? [])].filter((e) => e.t >= from && e.t < from + len);
  for (const [lo, hi] of KITS) {
    const a = all.filter((e) => e.note >= lo && e.note <= hi);
    if (a.length > 1 && a.some((e) => DOUM.includes(e.note)))
      return a.map((e) => ({ at: (e.t - from) / len, kind: DOUM.includes(e.note) ? 0 : KA.includes(e.note) ? 2 : 1, vel: e.vel }));
  }
  return all.slice(0, 24).map((e) => ({ at: (e.t - from) / len, kind: 1, vel: e.vel }));
}
export function Rosace(p: { size: number; still?: Style }) {
  const ref = useRef<HTMLCanvasElement>(null),
    live = useRef<{ list: Stroke[]; beats: number }>({ list: [], beats: 4 }),
    frame = useRef(0);
  const draw = () => {
    const c = ref.current;
    if (!c) return;
    const d = Math.min(3, devicePixelRatio || 1),
      S = p.size,
      x = c.getContext('2d')!;
    if (c.width !== Math.round(S * d)) c.width = c.height = Math.round(S * d);
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, S, S);
    const m = S / 2,
      R = m - Math.max(7, S * 0.075),
      run = !p.still && H.playing.peek(),
      pos = run ? H.raw[O.ST_BEAT] / Math.max(1, H.raw[O.ST_BEATS]) : -1,
      { list, beats } = live.current,
      u = S / 150;
    x.lineWidth = 1.2 * u;
    x.strokeStyle = 'rgba(157,190,186,.28)';
    x.beginPath();
    x.arc(m, m, R, 0, 7);
    x.stroke();
    if (pos >= 0) {
      x.strokeStyle = '#E3AE4F';
      x.lineWidth = 2.6 * u;
      x.beginPath();
      x.arc(m, m, R, -Math.PI / 2, -Math.PI / 2 + pos * 2 * Math.PI);
      x.stroke();
    }
    for (let i = 0; i < beats; i++) {
      const a = (i / beats) * 2 * Math.PI - Math.PI / 2,
        r1 = R - 11 * u,
        r2 = R - 6 * u;
      x.strokeStyle = 'rgba(157,190,186,.5)';
      x.lineWidth = 1.4 * u;
      x.beginPath();
      x.moveTo(m + Math.cos(a) * r1, m + Math.sin(a) * r1);
      x.lineTo(m + Math.cos(a) * r2, m + Math.sin(a) * r2);
      x.stroke();
    }
    for (const s of list) {
      const a = s.at * 2 * Math.PI - Math.PI / 2,
        X = m + Math.cos(a) * R,
        Y = m + Math.sin(a) * R,
        age = pos >= 0 ? (pos - s.at + 1) % 1 : 1,
        lit = age < 0.09,
        k = lit ? 1 + (0.09 - age) * 5 : 1;
      if (s.kind === 0) {
        x.fillStyle = lit ? '#FFD27A' : '#F2E9DA';
        x.beginPath();
        x.arc(X, Y, 6.2 * u * k, 0, 7);
        x.fill();
      } else {
        const q = (s.kind === 1 ? (s.vel > 80 ? 5.4 : 4.2) : 3) * u * k;
        x.fillStyle = lit ? '#FFD27A' : s.kind === 1 ? '#D99A4A' : '#7FA09D';
        x.beginPath();
        x.moveTo(X, Y - q);
        x.lineTo(X + q, Y);
        x.lineTo(X, Y + q);
        x.lineTo(X - q, Y);
        x.fill();
      }
    }
  };
  useSignalEffect(() => {
    const s = p.still ?? (H.playing.value && H.liveStyle.value ? findStyle(H.liveStyle.value) : style.value),
      sec = p.still ? O.SEC_A : H.playing.value ? H.section.value : panel.value.variation;
    try {
      live.current = { list: strokes(s, compile(s).bars[sec] ? sec : O.SEC_A, p.still ? 0 : H.playing.value ? H.bar.value : 0), beats: s.num };
    } catch {
      live.current = { list: [], beats: 4 };
    }
    if (!H.playing.value || p.still) requestAnimationFrame(draw);
  });
  useEffect(() => {
    if (p.still) {
      draw();
      return;
    }
    const loop = () => {
      if (H.playing.peek()) draw();
      frame.current = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame.current);
  }, [p.size]);
  return <canvas ref={ref} class="rosace" style={{ width: p.size + 'px', height: p.size + 'px' }} aria-hidden="true" />;
}
/** Partie du morceau en cours. */
export function where(): { i: number; k: number; n: number } | null {
  const p = piece.value;
  if (!p) return null;
  let b = Math.max(0, H.chartPos.value - 1) + pieceFrom.value;
  for (let i = 0; i < p.plan.length; i++) {
    const n = p.plan[i].roots.length;
    if (b < n) return { i, k: b, n };
    b -= n;
  }
  return { i: p.plan.length - 1, k: 0, n: 1 };
}

/* Cordes pincées modélisées : oud, qanun, buzuq, saz.
   Le modèle est celui de l'oud de Mizan : chaque harmonique s'éteint en deux temps, la caisse colore le tout, le plectre touche les cordes du choeur l'une après l'autre.
   Les courbes de l'oud ont été mesurées sur trois ouds réels (voir Mizan, docs/SOUND.md). Celles du qanun, du buzuq et du saz sont des réglages d'auteur :
   elles suivent la facture de l'instrument (nombre de cordes par choeur, matière, table en peau ou en bois), sans mesure sur un instrument réel. */
import { rng } from './percussion.ts';
type Curve = [number, number][];
export interface Kind {
  id: string; wood: Curve; light: number; at: number; edge: number; hold: number; knock: number; bend: number; inharm: number; ripple: number;
  strings: (f: number, up: boolean) => [cents: number, delay: number, gain: number, octave?: number][];
  quick: Curve; under: Curve; open: Curve; stays: Curve; holds: Curve; level: number; top: number; drag: number;
}
const OUD_WOOD: Curve = [[90, -17.9], [105, -14.1], [110, -12.3], [130, -8], [147, -6.8], [170, -1.2], [183, 1.8], [197, 2.1], [250, -1.1], [264, -3.9], [306, -7], [360, -6.3], [381, -5.6], [441, -8.6], [474, -11.8], [510, -17.2], [520, -18.1], [549, -19], [590, -17.4], [683, -10.9], [740, -12.9], [851, -19], [915, -20.8], [985, -20.7], [1050, -19.5], [1140, -16.3], [1500, -8.4], [1527, -8.4], [2200, -15.5], [2367, -17.1], [2740, -11.2], [2948, -10.8], [3200, -13.2], [3411, -13.7], [3948, -7.9], [4600, -11.3], [5289, -14.7], [6121, -11.7], [7000, -15.6], [7085, -16], [8200, -16.4]];
const OUD = {
  quick: [[100, 101], [150, 106], [300, 115], [400, 125], [600, 137], [700, 132], [900, 131], [1300, 130], [2000, 112], [2200, 113], [4000, 128], [4500, 135], [6000, 142], [9000, 197]] as Curve,
  under: [[100, 25.7], [120, 27.2], [170, 25.9], [220, 25.9], [300, 22.7], [350, 21.1], [400, 19.3], [600, 18.1], [700, 18.4], [800, 16.6], [1000, 17.8], [1100, 18.8], [1600, 22.6], [2000, 25], [2600, 60], [3000, 89], [3600, 122.5], [4000, 129], [6000, 202.6], [7000, 254.4], [9000, 338.3]] as Curve,
  open: [[70, 13.3], [120, 13.3], [220, 10.2], [300, 8.5], [350, 7.8], [400, 8.6], [600, 9.2], [700, 9.2], [800, 8.9], [1100, 14.4], [1200, 16.1], [1600, 25.2], [1800, 24.9], [2000, 23.3], [2800, 43.4], [3000, 48.5], [3600, 71.9], [4000, 78.3], [6000, 125.4], [7000, 159.7], [9000, 215.5]] as Curve,
  stays: [[100, 0.73], [150, 0.71], [400, 0.83], [600, 0.88], [700, 0.91], [900, 0.92], [1100, 0.91], [1600, 0.82], [2000, 0.82], [2400, 0.65], [3400, 0.3], [4500, 0.05], [4600, 0.03], [6000, 0.03], [7000, 0.03]] as Curve,
  holds: [[100, 0.84], [150, 0.82], [400, 0.9], [600, 0.9], [700, 0.9], [900, 0.88], [1100, 0.88], [1600, 0.8], [2000, 0.81], [2400, 0.64], [3400, 0.29], [4500, 0.04], [4600, 0.03], [6000, 0.03], [7000, 0.03]] as Curve,
};
export const KINDS: Record<string, Kind> = {
  oud: { id: 'oud', wood: OUD_WOOD, light: 0.8, at: 0.158, edge: 5000, hold: 1, knock: 1, bend: 1, inharm: 0.000022, ripple: 0, level: 1, top: 9000, drag: 1, ...OUD,
    strings: (f, up) => { const second = f < 105 ? 0.0022 : Math.max(1, Math.round((up ? 0.0032 : 0.0048) * f)) / f; return up ? [[-1.3, 0, 0.95], [1.3, second, 0.6]] : [[1.3, 0, 1], [-1.3, second, 0.7]]; } },
  // qanun : trois cordes de nylon par note, pincées près du chevalet ; le chevalet repose sur des peaux de poisson, d'où le médium vif et la caisse brève
  qanun: { id: 'qanun', wood: [[90, -17], [140, -11], [200, -7], [280, -2.5], [360, 0], [470, -1], [620, -3], [800, -2], [1050, -4], [1400, -5], [1900, -6], [2600, -4.5], [3400, -5.5], [4500, -8], [6000, -11], [8000, -15], [11000, -20]], light: 0, at: 0.118, edge: 7200, hold: 1, knock: 0.42, bend: 0.8, inharm: 0.000014, ripple: 1.6, level: 1.05, top: 12000, drag: 0.7,
    quick: [[110, 62], [440, 84], [1500, 112], [4000, 165], [9000, 250]], under: [[110, 14], [220, 15.5], [440, 21], [880, 32], [1760, 54], [3000, 88], [5000, 150], [8000, 245], [12000, 400]], open: [[110, 14], [220, 15.5], [440, 21], [880, 32], [1760, 54], [3000, 88], [5000, 150], [8000, 245], [12000, 400]],
    stays: [[110, 0.62], [440, 0.74], [1500, 0.7], [3000, 0.5], [6000, 0.3], [9000, 0.2]], holds: [[110, 0.62], [440, 0.74], [1500, 0.7], [3000, 0.5], [6000, 0.3], [9000, 0.2]],
    strings: (_f, up) => (up ? [[1.5, 0, 0.92], [-0.3, 0.0011, 0.95], [-1.7, 0.0024, 0.8]] : [[-1.7, 0, 0.95], [-0.3, 0.0012, 1], [1.5, 0.0026, 0.85]]) },
  // buzuq : long manche fretté, choeurs de cordes métalliques, petite caisse
  buzuq: { id: 'buzuq', wood: [[80, -14], [120, -8], [180, -2], [230, 1], [300, -1], [420, -5], [520, -2], [700, -6], [950, -7], [1300, -5], [1900, -7.5], [2600, -6], [3500, -7], [5000, -10], [8000, -15], [12000, -22]], light: 0, at: 0.105, edge: 8200, hold: 1, knock: 0.5, bend: 0.7, inharm: 0.00005, ripple: 2.2, level: 1, top: 13000, drag: 0.9,
    quick: [[100, 58], [500, 74], [2000, 95], [6000, 150], [12000, 240]], under: [[100, 10], [200, 11], [400, 13], [800, 17], [1600, 25], [3000, 40], [5000, 68], [8000, 118], [12000, 200]], open: [[100, 9], [200, 9.5], [400, 11], [800, 14], [1600, 21], [3000, 34], [5000, 58], [8000, 100], [12000, 170]],
    stays: [[100, 0.72], [1000, 0.76], [4000, 0.6], [9000, 0.42]], holds: [[100, 0.76], [1000, 0.8], [4000, 0.64], [9000, 0.46]],
    strings: (_f, up) => (up ? [[-1.7, 0, 0.92], [1.7, 0.0019, 0.74]] : [[1.7, 0, 1], [-1.7, 0.0025, 0.8]]) },
  // saz (baglama) : cordes métalliques fines ; le choeur grave porte une corde à l'octave, qui donne le scintillement
  saz: { id: 'saz', wood: [[80, -12], [130, -6], [190, 0], [270, 2], [340, -2], [450, -6], [560, -3], [760, -5], [1000, -8], [1500, -5.5], [2200, -4], [3000, -3.5], [4200, -7], [6000, -11], [9000, -17], [12000, -23]], light: 0, at: 0.16, edge: 9000, hold: 1, knock: 0.65, bend: 1.1, inharm: 0.00006, ripple: 2.6, level: 1, top: 13000, drag: 1.2,
    quick: [[100, 62], [500, 80], [2000, 104], [6000, 165], [12000, 260]], under: [[100, 11], [200, 13], [400, 15], [800, 20], [1600, 30], [3000, 48], [5000, 84], [8000, 145], [12000, 240]], open: [[100, 10], [200, 11], [400, 13], [800, 17], [1600, 25], [3000, 41], [5000, 72], [8000, 125], [12000, 210]],
    stays: [[100, 0.68], [1000, 0.72], [4000, 0.55], [9000, 0.38]], holds: [[100, 0.72], [1000, 0.76], [4000, 0.6], [9000, 0.42]],
    strings: (f, up) => { const s: [number, number, number, number?][] = up ? [[-2, 0, 0.9], [2, 0.0018, 0.72]] : [[2, 0, 1], [-2, 0.0023, 0.8]]; if (f < 270) s.push([1, up ? 0.0009 : 0.0036, 0.5, 2]); return s; } },
};
const curve = (T: Curve, f: number): number => { if (f <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + ((y - x) * Math.log(f / a)) / Math.log(b / a); } return T[T.length - 1][1]; };
const wood = (k: Kind, f: number) => curve(k.wood, f) + (f > 700 ? k.light * Math.log2(f / 700) : 0) + k.ripple * (Math.sin(f * 0.021) + 0.7 * Math.sin(f * 0.0083 + 1));
const knocks = new Map<string, Float32Array>();
function knockOf(k: Kind, fs: number): Float32Array { // un choc sur la caisse : ses modes, du plus grave aux plus serrés
  const key = k.id + fs, have = knocks.get(key); if (have) return have; const n = Math.round(fs * 0.36), y = new Float64Array(n), r = rng(11);
  for (let f = 101, i = 0; f < 8600; i++) {
    const t60 = 0.47 * Math.pow(101 / f, 0.72) + 0.005, a = Math.pow(10, (wood(k, f) + (r() - 0.5) * 4) / 20) * Math.pow(170 / f, 0.3), ph = i ? (r() - 0.5) * 2.6 : 0, w = (2 * Math.PI * f) / fs, d = Math.exp(-6.908 / (t60 * fs)), c = 2 * d * Math.cos(w), dd = d * d; let y1 = (-a * Math.sin(w - ph)) / d, y2 = (-a * Math.sin(2 * w - ph)) / dd;
    if (f < fs * 0.45) for (let j = 0; j < n; j++) { const v = c * y1 - dd * y2; y[j] += v; y2 = y1; y1 = v; } f *= 1.62 - 0.52 * Math.min(1, i / 6) + (r() - 0.5) * 0.04;
  }
  let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); const out = new Float32Array(n), fo = Math.round(fs * 0.04); for (let i = 0; i < n; i++) out[i] = (y[i] / pk) * (i > n - fo ? (n - i) / fo : 1); knocks.set(key, out); return out;
}
/** Une frappe de plectre sur un choeur. force : 0 doux, 1 ordinaire, 2 fort. */
export function pluck(kind: string, freq: number, fs: number, seconds: number, o: { up?: boolean; open?: boolean; force?: number; seed?: number } = {}): Float32Array {
  const k = KINDS[kind], up = !!o.up, force = o.force ?? 1, rand = rng(Math.round(freq * 100) + (o.seed || 0) * 977 + (up ? 7 : 0)), nrm = () => (rand() + rand() + rand() - 1.5) * 1.15, len = Math.floor(fs * seconds), y = new Float32Array(len), body = knockOf(k, fs), lead = Math.round(fs * 0.004);
  const at = k.at * (up ? 0.88 : 1) * (1 + (rand() - 0.5) * 0.16), edge = k.edge * [0.55, 1, 1.45][force] * (up ? 1.12 : 1), hold = k.hold * (k.id === 'oud' ? Math.pow(170 / Math.max(110, freq), o.open ? 0.3 : 0.4) : 1), last = o.open ? k.open : k.under, B = k.inharm * Math.pow(freq / 150, 0.6), set = k.strings(freq, up), apart = 2.6;
  const bend = [4, 9, 16][force] * k.bend * Math.pow(Math.min(1.5, 200 / freq), 0.5) * 0.0005778, top = Math.min(k.top, fs * 0.45);
  for (const [cents, delay, g0, oct] of set) {
    const f0 = freq * (oct || 1), s = set.findIndex((q) => q[1] === delay), dly = delay * (1 + (rand() - 0.5) * 0.3);
    for (let h = 1; h <= 120; h++) {
      const f = f0 * h * Math.sqrt(1 + B * h * h); if (f > top) break; const g = Math.pow(10, wood(k, f) / 20), turn = Math.sin(f * 0.0137) * 1.4, comb = 0.07 + 0.93 * Math.abs(Math.sin(Math.PI * h * at)), a0 = (g * comb * Math.pow(10, (nrm() * 2.2) / 20)) / (h * (1 + (f / edge) ** 2)); if (a0 < 6e-6) continue;
      const rise = (0.00646066 + 0.0187 * Math.pow(150 / Math.max(150, f), 0.95)) * (k.id === 'oud' ? 1 : 0.55), quick = curve(k.quick, f) / Math.sqrt(hold), slow = curve(last, f) / hold, rest = Math.min(0.98, curve(o.open ? k.holds : k.stays, f) * (0.85 + 0.3 * rand())), start = lead + Math.round(dly * fs), ct = cents + nrm() * (0.09 + 0.55 * apart) * Math.min(1, 0.25 + f / 2200) * 0.7;
      for (let q = 0; q < 2; q++) {
        const R = (q ? slow : quick) * (1 + nrm() * 0.12), a = a0 * g0 * (q ? rest : Math.max(0.05, 1 - rest)), w = (2 * Math.PI * f * Math.pow(2, (ct + q * nrm() * 0.4 * apart) / 1200)) / fs, dec = Math.pow(10, -R / (20 * fs)), end = Math.min(len, start + Math.round((fs * Math.max(8, 20 * Math.log10(a / 1.6e-5))) / R)), up1 = Math.exp(-1 / (rise * fs)), ph = turn + (s ? nrm() * 0.25 : 0);
        let c = Math.cos(ph) * a, d = Math.sin(ph) * a, on = 1, i = start; const flat = Math.min(end, start + Math.round(fs * 0.24));
        while (i < flat) { const t = (i - start) / fs, W = w * (1 + bend * Math.exp(-t / 0.05)), C = Math.cos(W) * dec, S = Math.sin(W) * dec, to = Math.min(flat, i + 48); for (; i < to; i++) { y[i] += d * (1 - on); on *= up1; const e = c * C - d * S; d = c * S + d * C; c = e; } }
        const C = Math.cos(w) * dec, S = Math.sin(w) * dec; for (; i < end; i++) { y[i] += d; const e = c * C - d * S; d = c * S + d * C; c = e; }
      }
    }
  }
  let e0 = 0; const m = Math.min(len, Math.round(fs * 0.2)); for (let i = 0; i < m; i++) e0 += y[i] * y[i]; const lvl = Math.sqrt(e0 / m) || 1;
  set.forEach(([, delay, g0], s) => { // le plectre racle la corde avant de la lâcher, puis touche la table
    const go = lead + Math.round(delay * fs), drag = Math.round(fs * (up ? 0.0035 : 0.004)), nz = 0.458 * lvl * k.drag * [0.5, 0.95, 1.5][force] * (up ? 0.8 : 1) * (s ? 0.75 : 1); let l1 = 0, l2 = 0, l3 = 0;
    for (let i = -drag; i < fs * 0.02; i++) { const x = rand() * 2 - 1; l1 += 0.12 * (x - l1); l2 += 0.2 * (l1 - l2); l3 += 0.035 * (l1 - l3); const env = i < 0 ? 0.3 * ((i + drag) / drag) ** 2 : Math.exp(-i / (fs * 0.0021)) + 0.09 * Math.exp(-i / (fs * 0.011)), j = go + i; if (j >= 0 && j < len) y[j] += ((l1 - l2) * 1.9 + (l2 - l3) * 0.5) * env * nz; }
    const kn = 2.72 * lvl * k.knock * g0 * (up ? 0.45 : 1.15) * [0.5, 0.95, 1.7][force] * (s ? 0.6 : 1) * (set.length > 2 ? 0.7 : 1); for (let i = 0; i < body.length && go + i < len; i++) y[go + i] += kn * body[i];
  });
  const want = 0.15 * k.level * Math.pow(freq / 200, -0.08), sc = (want / lvl) * Math.pow(lvl / (want * 2.2), 0.12) * (up ? 0.9 : 1), fo = Math.floor(fs * 0.12); let pk = 0; for (let i = 0; i < len; i++) { y[i] *= sc * (i > len - fo ? (len - i) / fo : 1); pk = Math.max(pk, Math.abs(y[i])); } if (pk > 0.97) for (let i = 0; i < len; i++) y[i] *= 0.97 / pk; return y;
}

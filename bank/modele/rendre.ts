// Calcule les notes des instruments modélisés (cordes pincées, percussions) en fichiers bruts float32, repris ensuite par construire.py.
import { writeFileSync, mkdirSync } from 'node:fs';
import { pluck } from './cordes.ts';
import { renderStroke } from './percussion.ts';
const out = process.argv[2] || 'brut', only = process.argv[3]; mkdirSync(out, { recursive: true }); const index: any[] = []; const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const save = (name: string, y: Float32Array, info: object) => { writeFileSync(`${out}/${name}.f32`, Buffer.from(y.buffer, y.byteOffset, y.byteLength)); index.push({ name, n: y.length, ...info }); };
const OPEN = [36, 41, 45, 50, 55, 60];
const PLAN: [string, number, number, number, number, number, [number, boolean][]][] = [ // instrument, fréquence d'échantillonnage, première note, dernière note, pas, durée grave, [force, coup vers le haut]
  ['oud', 32000, 36, 86, 2, 2.8, [[0, false], [1, false], [1, true], [2, false]]], ['qanun', 44100, 45, 95, 2, 2.6, [[0, false], [1, false], [1, true]]], ['buzuq', 40000, 40, 86, 3, 3, [[0, false], [1, false], [1, true]]], ['saz', 40000, 43, 88, 3, 2.8, [[0, false], [1, false], [1, true]]],
];
for (const [kind, fs, a, b, step, sec, hits] of PLAN) { if (only && only !== kind) continue; for (let m = a; m <= b; m += step) for (const [force, up] of hits) save(`${kind}_${m}_${force}${up ? 'u' : 'd'}`, pluck(kind, hz(m), fs, Math.max(1.1, sec * 2 ** (-(m - a) / 42)), { force, up, open: kind !== 'oud' || OPEN.includes(m) || m < 41, seed: force + 1 }), { kind, fs, midi: m, force, up }); }
if (!only || only === 'perc') for (const [inst, strokes] of [['darbuka', 'DTKS'], ['riqq', 'DTKJj'], ['daff', 'DTK'], ['tabl', 'DTK'], ['sagat', 'ox'], ['bendir', 'DTK'], ['tar', 'DTKJj'], ['naqqarat', 'DT'], ['guellal', 'DTK'], ['krakeb', 'xo'], ['taarija', 'DT'], ['claps', 'X']] as const) for (const s of strokes) for (let v = 0; v < 2; v++) { const y = renderStroke(inst, s, 44100, v); if (y) save(`perc_${inst}_${s}_${v}`, y, { kind: 'perc', fs: 44100, inst, stroke: s, v }); }
writeFileSync(`${out}/index${only ? '-' + only : ''}.json`, JSON.stringify(index));
console.log(index.length, 'fichiers', Math.round(index.reduce((s, x) => s + x.n / x.fs, 0)), 's de son');

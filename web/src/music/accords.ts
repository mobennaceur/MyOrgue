/* Noms des accords reconnus par le moteur (numéros de core/src/theory.h) et accords de la gamme, pour l'affichage. */
import { SOLFEGE } from './maqam.ts';
const SUITE = ['', '', '5', '', 'm', '7', 'm7', 'maj7', '6', 'm6', 'sus4', 'sus2', 'dim', 'm7♭5', 'aug', '', 'dim7', '7sus4', '9', 'm9', 'maj9', 'add9', 'm add9', 'm maj7', '7♯5', '7♭9'];
/** « Lam7 », « Do », « Solsus4 » : fondamentale, puis nature de l'accord. */
export const nomAccord = (pc: number, type: number): string => SOLFEGE[((pc % 12) + 12) % 12] + (SUITE[type] ?? '');
/** Nature de l'accord de trois sons posé sur un degré de la gamme. */
export function natureDe(deg: number[], i: number): number {
  const n = Math.min(7, deg.length),
    h = (k: number) => deg[(i + k) % n] + (i + k >= n ? 12 : 0) - deg[i],
    tierce = Math.round(h(2)),
    quinte = Math.round(h(4));
  return tierce <= 3 ? (quinte < 7 ? 12 : 4) : quinte > 7 ? 14 : 3;
}

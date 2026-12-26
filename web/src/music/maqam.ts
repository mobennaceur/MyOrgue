/* Maqâms et quarts de ton. Les ajnas et leurs intervalles viennent de Mizan (MaqamWorld et traités arabes cités dans son code) ;
   le réglage « mesuré » reprend les médianes relevées sur 154 enregistrements arabes. */
export type System = 'egal' | 'mesure' | 'turc';
export const SYSTEMS: { id: System; fr: string; about: string; half: number }[] = [
  { id: 'egal', fr: 'Quarts égaux', about: '24 quarts de 50 cents, la référence des claviers orientaux.', half: 50 },
  { id: 'mesure', fr: 'Mesuré', about: 'Médiane de 154 enregistrements arabes : Rast 352, Bayati 143, Hijaz 110 et 403 cents.', half: 48 },
  { id: 'turc', fr: 'Turc', about: 'Système des 53 commas : sikah plus haute.', half: 22.6 },
];
const K = 1200 / 53,
  P5 = 702,
  P4 = 498;
interface Jins {
  q: number[];
  m: number[];
  t: number[];
}
const J = (q: number[], m: number[], t: number[]): Jins => ({ q, m, t }); // pas en quarts de ton ; cents mesurés ; commas turcs
export const AJNAS: Record<string, Jins> = {
  rast: J([4, 3, 3, 4], [204, 352, 500, P5], [9, 8, 5, 9]),
  bayati: J([3, 3, 4, 4], [143, 300, P4, P5], [8, 5, 9, 9]),
  saba: J([3, 3, 2], [143, 295, 401], [8, 5, 5]),
  hijaz: J([2, 6, 2, 4], [110, 403, P4, P5], [5, 12, 5, 9]),
  nahawand: J([4, 2, 4, 4], [205, 301, P4, P5], [9, 4, 9, 9]),
  kurd: J([2, 4, 4, 4], [105, 301, P4, P5], [4, 9, 9, 9]),
  ajam: J([4, 4, 2, 4], [203, 405, 500, P5], [9, 9, 4, 9]),
  jiharkah: J([4, 4, 2, 4], [202, 393, 495, P5], [9, 8, 5, 9]),
  nikriz: J([4, 2, 6, 2], [205, 313, 602, P5], [9, 5, 12, 5]),
  sikah: J([3, 4], [148, 350], [5, 9]),
  zamzam: J([2, 4, 2], [100, 298, 400], [4, 9, 4]),
  atharkurd: J([2, 4, 6, 2], [108, 303, 608, P5], [4, 9, 13, 5]),
};
type Part = [jins: string, degree: number];
export interface Maqam {
  id: string;
  fr: string;
  ar: string;
  home: number;
  half?: boolean;
  parts: Part[];
  ghammaz: number;
  mood: string;
  near: string[];
  path: number[];
  core?: boolean;
}
const M = (
  id: string,
  fr: string,
  ar: string,
  home: number,
  parts: Part[],
  ghammaz: number,
  mood: string,
  near: string,
  path: string,
  x: Partial<Maqam> = {},
): Maqam => ({ id, fr, ar, home, parts, ghammaz, mood, near: near.split(' '), path: [...path].map(Number), ...x });
/* home : touche de la tonique habituelle (0 = do). ghammaz : degré du repos principal. path : parcours modal de seize mesures pour l'accompagnement automatique (degrés). */
export const MAQAMS: Maqam[] = [
  M(
    'rast',
    'Rast',
    'راست',
    0,
    [
      ['rast', 1],
      ['rast', 5],
    ],
    5,
    'Ample et solennel. Tierce et septième au quart de ton.',
    'suznak nahawand bayati mahur',
    '1111551144511111',
    { core: true },
  ),
  M(
    'bayati',
    'Bayati',
    'بياتي',
    2,
    [
      ['bayati', 1],
      ['nahawand', 4],
    ],
    4,
    'Tendre, très chanté. Deuxième degré au quart de ton.',
    'husayni shuri saba rast',
    '1111441133447711',
    { core: true },
  ),
  M(
    'hijaz',
    'Hijaz',
    'حجاز',
    2,
    [
      ['hijaz', 1],
      ['nahawand', 4],
    ],
    4,
    'Tendu entre les 2e et 3e degrés. Pas de quart de ton à sa base.',
    'hijazkar nahawand bayati shuri',
    '1111441122114411',
    { core: true },
  ),
  M(
    'saba',
    'Saba',
    'صبا',
    2,
    [
      ['saba', 1],
      ['hijaz', 3],
      ['ajam', 6],
    ],
    3,
    'Plaintif. Quatrième degré abaissé, repos sur le 3e.',
    'bayati ajam zamzam hijaz',
    '1111331133661111',
    { core: true },
  ),
  M(
    'nahawand',
    'Nahawand',
    'نهاوند',
    0,
    [
      ['nahawand', 1],
      ['kurd', 5],
    ],
    5,
    'Romantique, proche du mineur.',
    'hijazkar ajam kurd nikriz',
    '1111441155441111',
    { core: true },
  ),
  M(
    'kurd',
    'Kurd',
    'كرد',
    2,
    [
      ['kurd', 1],
      ['nahawand', 4],
    ],
    4,
    'Doux et moderne, sans quart de ton.',
    'hijaz bayati nahawand atharkurd',
    '1111772211447711',
    { core: true },
  ),
  M(
    'ajam',
    'Ajam',
    'عجم',
    10,
    [
      ['ajam', 1],
      ['ajam', 5],
    ],
    5,
    'Clair et joyeux, proche du majeur.',
    'nahawand kurd jiharkah saba',
    '1111441155114511',
    { core: true },
  ),
  M(
    'sikah',
    'Sikah',
    'سيكاه',
    4,
    [
      ['sikah', 1],
      ['rast', 3],
      ['rast', 6],
    ],
    3,
    'Suspendu : la tonique elle-même est au quart de ton.',
    'huzam rast iraq rahat',
    '1111331166331111',
    { half: true, core: true },
  ),
  M(
    'huzam',
    'Huzam',
    'هزام',
    4,
    [
      ['sikah', 1],
      ['hijaz', 3],
      ['rast', 6],
    ],
    3,
    'Sikah avec un Hijaz sur le 3e degré : nostalgique.',
    'sikah suznak rahat rast',
    '1111331166331111',
    { half: true, core: true },
  ),
  M(
    'nikriz',
    'Nikriz',
    'نكريز',
    0,
    [
      ['nikriz', 1],
      ['nahawand', 5],
    ],
    5,
    'Dansant et piquant. Quatrième degré haussé.',
    'nawaathar nahawand hijaz rast',
    '1111552211551111',
    { core: true },
  ),
  M(
    'suznak',
    'Suznak',
    'سوزناك',
    0,
    [
      ['rast', 1],
      ['hijaz', 5],
    ],
    5,
    'Rast à la base, Hijaz sur le 5e degré.',
    'rast huzam hijazkar nahawand',
    '1111551155441111',
  ),
  M(
    'husayni',
    'Husayni',
    'حسيني',
    2,
    [
      ['bayati', 1],
      ['bayati', 5],
    ],
    5,
    'Bayati centré sur le 5e degré.',
    'bayati rast saba hijaz',
    '1111551144771111',
  ),
  M(
    'shuri',
    'Bayati Shuri',
    'بياتي شوري',
    2,
    [
      ['bayati', 1],
      ['hijaz', 4],
    ],
    4,
    'Bayati avec un Hijaz sur le 4e degré.',
    'bayati hijaz saba husayni',
    '1111441144331111',
  ),
  M(
    'hijazkar',
    'Hijazkar',
    'حجازكار',
    0,
    [
      ['hijaz', 1],
      ['hijaz', 5],
    ],
    5,
    'Double Hijaz, éclatant.',
    'nahawand hijaz suznak nawaathar',
    '1111552211552211',
  ),
  M(
    'nawaathar',
    'Nawa Athar',
    'نوا أثر',
    0,
    [
      ['nikriz', 1],
      ['hijaz', 5],
    ],
    5,
    'Dramatique, deux secondes augmentées.',
    'nikriz nahawand hijazkar atharkurd',
    '1111552211551111',
  ),
  M(
    'jiharkah',
    'Jiharkah',
    'جهاركاه',
    5,
    [
      ['jiharkah', 1],
      ['rast', 5],
    ],
    5,
    'Ajam adouci, septième au quart de ton.',
    'ajam rast bayati sikah',
    '1111551144511111',
  ),
  M(
    'mahur',
    'Mahur',
    'ماهور',
    0,
    [
      ['rast', 1],
      ['ajam', 5],
    ],
    5,
    'Rast à septième naturelle.',
    'rast ajam nahawand suznak',
    '1111551144511111',
  ),
  M(
    'iraq',
    'Iraq',
    'عراق',
    11,
    [
      ['sikah', 1],
      ['bayati', 3],
      ['rast', 6],
    ],
    3,
    'Sikah sur si, Bayati au 3e degré.',
    'sikah bayati rahat huzam',
    '1111331166331111',
    { half: true },
  ),
  M(
    'rahat',
    'Rahat el-Arwah',
    'راحة الأرواح',
    11,
    [
      ['sikah', 1],
      ['hijaz', 3],
      ['rast', 6],
    ],
    3,
    'Huzam posé sur si demi-bémol.',
    'huzam iraq suznak sikah',
    '1111331166331111',
    { half: true },
  ),
  M(
    'zamzam',
    'Saba Zamzam',
    'صبا زمزم',
    2,
    [
      ['zamzam', 1],
      ['hijaz', 3],
      ['ajam', 6],
    ],
    3,
    'Saba sans quart de ton.',
    'saba kurd hijaz bayati',
    '1111331133661111',
  ),
  M(
    'atharkurd',
    'Athar Kurd',
    'أثر كرد',
    0,
    [
      ['atharkurd', 1],
      ['hijaz', 5],
    ],
    5,
    'Rare : Kurd à quatrième haussée.',
    'nawaathar kurd hijazkar nahawand',
    '1111552211551111',
  ),
];
export const maqamById = (id: string): Maqam => MAQAMS.find((m) => m.id === id) ?? MAQAMS[0];
const sys = (id: System) => SYSTEMS.find((s) => s.id === id)!;
export interface Tuned {
  deg: number[];
  cents: number[];
  table: number[];
}
/** Degrés du maqâm : touche de chaque degré (en demi-tons depuis la touche de la tonique), écart en cents, et table des douze touches. */
export function tune(m: Maqam, tonic: number, system: System = 'egal'): Tuned {
  const S = sys(system),
    q = [0],
    c = [0],
    cum = (j: Jins) =>
      system === 'mesure'
        ? j.m
        : system === 'turc'
          ? j.t.reduce<number[]>((a, x) => [...a, (a.at(-1) ?? 0) + x * K], [])
          : j.q.reduce<number[]>((a, x) => [...a, (a.at(-1) ?? 0) + x * 50], []);
  m.parts.forEach(([name, at], k) => {
    const j = AJNAS[name],
      next = m.parts[k + 1]?.[1] ?? 8,
      C = cum(j);
    let Q = 0;
    j.q.forEach((s, i) => {
      Q += s;
      const d = at + i;
      if (d < next || (d === next && k < m.parts.length - 1)) {
        if (d <= 7) {
          q[d] = q[at - 1] + Q;
          c[d] = c[at - 1] + C[i];
        }
      }
    });
  });
  const deg: number[] = [],
    cents: number[] = [],
    table = new Array(12).fill(0),
    base = m.half ? -1 : 0,
    off = m.half ? -S.half : 0;
  for (let i = 0; i < 7; i++) {
    const key = Math.ceil((base + q[i]) / 2);
    deg.push(key);
    const ct = Math.round((off + c[i] - key * 100) * 10) / 10;
    cents.push(ct);
    table[(((tonic + key) % 12) + 12) % 12] = Math.abs(ct) < 0.05 ? 0 : ct;
  }
  return { deg, cents, table };
}
export const SOLFEGE = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'],
  ARABIC = ['دو', 'ري♭', 'ري', 'مي♭', 'مي', 'فا', 'فا♯', 'صول', 'لا♭', 'لا', 'سي♭', 'سي'];
/** Nom d'une touche avec son quart de ton : « Mi ½♭ ». */
export const noteName = (pc: number, cents = 0): string => {
  const n = SOLFEGE[((pc % 12) + 12) % 12];
  return Math.abs(cents) < 20 ? n : n.replace(/[♭♯]/, (a) => ' ' + a) + (cents < 0 ? ' ½♭' : ' ½♯');
};
export const tonicName = (m: Maqam, pc: number): string => noteName(pc, m.half ? -50 : 0);
export const isQuarter = (c: number): boolean => Math.abs(Math.abs(c) - 50) < 32;

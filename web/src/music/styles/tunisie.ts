/* Rythmes tunisiens. Chaque frappe vient d'une notation publiée ou d'une mesure faite sur un enregistrement (sources.ts, docs/rythmes.md).
   Lettres : D doum, T tak, A tak le plus appuyé, S طقّ (frappe claquée) ; minuscules, frappes légères ; e et m, doum et tak moyens ; « = » deux frappes dans un pas.
   La darbouka, le bendir et les mains ont chacun leur ligne : le rythme populaire tunisien est fait de tambours qui se répondent.
   La mesure de base est jouée telle qu'elle est notée ; l'ornement ne remplit que les silences et ne déplace jamais une frappe forte.
   La force de chaque frappe (A, T, m, t) suit les démonstrations de Nasreddine Chebli et, pour le fazzani, un enregistrement de fête. */
import type { Style } from '../compile.ts';
import { type Jeu, type Recette, type Tambour, variantesEcrites } from './orchestre.ts';
type Metre = [meter: string, num: number, beat: number, steps: number];
const M = {
  '2/4': ['2/4', 2, 480, 8],
  '4/4': ['4/4', 4, 480, 16],
  '8/8': ['8/8', 4, 480, 16],
  '3/4': ['3/4', 3, 480, 12],
  '6/4': ['6/4', 6, 480, 24],
  '6/8': ['6/8', 2, 720, 12],
  '12/8': ['12/8', 4, 720, 24],
  '5/8': ['5/8', 5, 240, 10],
} satisfies Record<string, Metre>;
type Var = [id: string, fr: string, f: string, jeu: Jeu, ar?: string];
const tn = (
  id: string,
  fr: string,
  ar: string,
  metre: keyof typeof M,
  f: string,
  bpm: [number, number, number],
  maqam: string,
  ens: Recette['ens'],
  about: string,
  jeu: Jeu,
  vars: Var[] = [],
): Recette => {
  const [meter, num, beat, steps] = M[metre];
  return {
    id, fr, ar, region: 'tunisie', meter, num, beat, steps, f, bpm, src: 'doc', maqam, ens, about, jeu,
    vars: vars.length ? vars.map(([v, nom, g, j, a]) => ({ id: v, fr: nom, ar: a, f: g, jeu: j })) : undefined,
  };
};
const jeu = (relances: Jeu['relances'], ...tambours: Tambour[]): Jeu => ({ tambours, relances });

/* ---------- fazzani : la darbouka tient les deux doums, le bendir claque le quatrième temps ---------- */
const FAZZANI_DARBOUKA: Tambour = ['dt', 'A', 'D.T...m.D.m.....', 'D.T.t.m.D.m.t...', 'D.T.tkm.D.m.t.tk', 'D.T.t.T.D.T..tkt'],
  FAZZANI_BENDIR: Tambour = ['bn', 'A', 's.....t.D.t.S...', 's...t.m.D.t.S...', 's.t.t.m.D.m.S.t.', 's.....m.D.m.S.S.'],
  FAZZANI_RELANCES: Jeu['relances'] = ['D.T...T.D.TkT=T=', 'D.T...T.TkTkT=TS', 'D.tkT.tkD.T=T=TS', 'D.......T.tkT=TS'];

export const TUNISIENS: Recette[] = [
  /* ---------- populaire ---------- */
  tn(
    'tn_fazzani',
    'Fazzani',
    'فزّاني تونسي',
    '4/4',
    'D.T...T.D.T.S...',
    [136, 200, 174],
    'husayni',
    'mezoued',
    'Le rythme du rboukh et des mariages. Doum, tak, tak, doum, tak à la darbouka ; le bendir ferme la mesure d’une frappe claquée sur le quatrième temps.',
    jeu(FAZZANI_RELANCES, FAZZANI_DARBOUKA, FAZZANI_BENDIR, ['cl', 'B', '............X...', '....x.......X...', 'x...X...x...X...', 'x...X...x.X.X...']),
    [
      ['darbouka', 'darbouka seule', 'D.T...T.D.T.....', jeu(FAZZANI_RELANCES, FAZZANI_DARBOUKA, ['cl', 'C', '....x.......x...', '....X.......X...', '....X.......X...', '....X.......X.X.'])],
    ],
  ),
  tn(
    'tn_saadaoui',
    'Saadaoui',
    'سعداوي',
    '12/8',
    'D...D...t.T.D...T.T...T.',
    [68, 124, 88],
    'bayati',
    'rboukh',
    'Quatre temps ternaires. Deux doums qui se suivent, puis le tak du quatrième temps, le plus fort de la mesure. Mezoued, soulamia et chants de fête.',
    jeu(
      ['D...D...t.m.D.tkT.T=T=S.', 'D...D...T.tkT.tkT=T=T=S.', 'D.tkT.tkD.tkT.tkT=T=T=S.', 'D...D.......T.tkT=T=T=S.'],
      ['dt', 'A', 'D...D...t.m.D...m.A...m.', 'D...D..tt.m.D...m.A.t.m.', 'D.t.D..tt.m.D.t.mtA.t.mk', 'D...D..tt.m.D.T.m.A.T=T='],
      ['bn', 'A', 'D...D.......D.....S.....', 'D...D.....t.D...t.S...t.', 'D...D...t.t.D...t.S.t.t.', 'D...D.....t.D.D...S...S.'],
      ['cl', 'C', '......x...........X.....', '......X...........X.....', 'x.....X.....x.....X.....', 'x.....X.....x.....X...X.'],
    ),
  ),
  tn(
    'tn_mrabbaa',
    'Mrabbaa tounsi',
    'مربّع تونسي',
    '4/4',
    'D.TTD.T.T..TT.T.',
    [68, 130, 94],
    'husayni',
    'mezoued',
    'Un doum sur chacun des deux premiers temps, puis une suite de taks. Il ouvre les noubas populaires, avant le saadaoui.',
    jeu(
      ['D.tmD.A.T.T=T=T=', 'D.tmD.T.TkTkT=TS', 'D.T=D.T=T=T=T=TS', 'D...D...T.tkT=TS'],
      ['dt', 'A', 'D.tmD.A.T..TT.T.', 'D.tmD.A.T.tTTtT.', 'DktmD.A.TktTTtTk', 'D.tmD.A.T.tTT=T='],
      ['bn', 'A', 'D...D...S.......', 'D...D...S..tt.t.', 'D...D.t.S..tt.t.', 'D...D...S...S.S.'],
      ['cl', 'C', '........X.......', '........X...x...', '....x...X...x.x.', '....x...X...X.X.'],
    ),
  ),
  tn(
    'tn_bedoui',
    'Mrabbaa bédoui',
    'مربّع بدوي',
    '4/4',
    'T.D...T...T.T...',
    [70, 130, 96],
    'husayni',
    'bedoui',
    'Le tak ouvre la mesure, le doum tombe juste après : c’est le dkhoul barwal dont le premier doum devient un tak. Flûte et bendirs.',
    jeu(
      ['T.D...T.T.TkT=T=', 'T.D.t.T.TkTkT=TS', 'T.D.T=D.T=T=T=TS', 'T.D.....T.tkT=TS'],
      ['bn', 'A', 'T.D...T.d.T.T...', 'T.D.t.T.d.T.T.t.', 'T.DtktT.d.T.T.tk', 'T.D.t.T.d.T.TkT='],
      ['dt', 'A', 't.D...m.d.t.m...', 't.D...T.d.t.T.t.', 't.D.t.T.d.t.T.tk', 't.D...T.d.T.T.T.'],
      ['cl', 'B', '......x.....X...', '......X.....X...', 'x.....X...x.X...', '......X...X.X.X.'],
    ),
    [
      [
        'deux',
        'à deux doums',
        'T.D...T.D...T...',
        jeu(
          ['T.D...T.D.TkT=T=', 'T.D.t.T.TkTkT=TS', 'T.D.T=D.T=T=T=TS', 'T.D.....T.tkT=TS'],
          ['bn', 'A', 'T.D...T.D...T...', 'T.D.t.T.D.t.T.t.', 'T.DtktT.DtktT.tk', 'T.D.t.T.D.t.TkT='],
          ['dt', 'A', 't.D...m.D...m...', 't.D...T.D...T.t.', 't.D.t.T.D.t.T.tk', 't.D...T.D.T.T.T.'],
          ['cl', 'B', 'x.....x.....X...', 'X.....x.....X...', 'X.....X.....X...', 'X.....X.....X.X.'],
        ),
      ],
    ],
  ),
  tn(
    'tn_bounawara',
    'Bounawara',
    'بونوّارة',
    '8/8',
    'D...T...T.T...T.',
    [74, 140, 100],
    'bayati',
    'rboukh',
    'Un seul doum, puis quatre taks dont les deux derniers tombent entre les temps. Il ouvre la nouba d’Om Ezzine.',
    jeu(
      ['D...T...T.TkT=T=', 'D.t.T.T.TkTkT=TS', 'D.T=T.T=T=T=T=TS', 'D.......T.tkT=TS'],
      ['dt', 'A', 'D...T...T.T...T.', 'D.t.T.t.T.T.t.T.', 'D.tkT.tkT.T.tkT.', 'D.t.T.t.T.TkT=T='],
      ['bn', 'A', 'D...t...S.t...t.', 'D...t...S.T...T.', 'D..tt..tS.T..tT.', 'D...t...S.S...S.'],
      ['cl', 'B', '....x.......X...', '....X.......X...', '....X...x...X...', '....X...X.X...X.'],
    ),
    [
      [
        'arbi',
        'bounawara arbi',
        'DT..D.T.DT..D.T.',
        jeu(
          ['DT..D.T.DTkTT=T=', 'DT..D.T.TkTkT=TS', 'DT=TD.T=T=T=T=TS', 'DT......T.tkT=TS'],
          ['dt', 'A', 'DT..D.T.DT..D.T.', 'DT.tD.T.DT.tD.T.', 'DTktD.TkDTktD.Tk', 'DT.tD.T.DTkTT=T='],
          ['bn', 'A', 'D...D...D...D...', 'D...D.t.D...D.t.', 'Dt..D.t.Dt..D.t.', 'D...D...D...S.S.'],
          ['cl', 'B', '....x.......x...', '....X.......X...', '....X.......X...', '....X...X...X.X.'],
        ),
        'بونوّارة عربي',
      ],
    ],
  ),
  tn(
    'tn_alleji',
    'Alleji',
    'علاّجي',
    '6/8',
    'D.TTD.S..TT.',
    [62, 124, 84],
    'husayni',
    'rboukh',
    'La façon populaire de jouer le mdawer hawzi, plus vive : le tak de la quatrième croche devient une frappe claquée.',
    jeu(
      ['D.mTD.S.T=S.', 'D.T=D.T=T=S.', 'D.T=T=D=T=S.', 'D.....T=T=S.'],
      ['dt', 'A', 'D.mTD.S..mT.', 'D.mTD.S.tmT.', 'DtmTD.StkmTk', 'D.mTD.S.T=T='],
      ['bn', 'A', 'D...D.S.....', 'D..tD.S..tt.', 'D.ttD.S.ttt.', 'D...D.S...S.'],
      ['cl', 'B', '......X.....', 'x.....X.....', 'x.....X...x.', 'x.....X...X.'],
    ),
  ),
  tn(
    'tn_bouhalla',
    'Bouhalla',
    'بوحلّة',
    '6/8',
    'T.D.T.....TT',
    [62, 120, 86],
    'bayati',
    'bedoui',
    'Tak, doum, tak, un silence, puis deux taks serrés qui ramènent au début.',
    jeu(
      ['T.D.T.T=T=S.', 'T.D.T=T=T=S.', 'T=D=T=T=T=S.', 'T.D...T=T=S.'],
      ['bn', 'A', 'T.D.T.....TT', 'T.D.T.t...TT', 'T.DtT.t.t.TT', 'T.D.T.T=T=TT'],
      ['dt', 'A', 't.D.T.....tt', 't.D.T.t.t.TT', 't.DkT.tkt.TT', 't.D.T.t.T.TT'],
      ['cl', 'B', 'x...X.......', 'X...X.......', 'X...X...x...', 'X...X...X.X.'],
    ),
  ),
  tn(
    'tn_halla',
    'Halla',
    'حلّة',
    '6/8',
    'T.D...T.T...',
    [62, 120, 86],
    'husayni',
    'mezoued',
    'Le tak ouvre, le doum tombe sur la deuxième croche, deux taks répondent dans la seconde moitié de la mesure.',
    jeu(
      ['T.D...T=T=S.', 'T.D.T=T=T=S.', 'T=D=T=T=T=S.', 'T.D...T=T=S.'],
      ['dt', 'A', 'T.D...T.T...', 'T.D.t.T.T.t.', 'T.DktkT.T.tk', 'T.D.t.T.T=T='],
      ['bn', 'A', 't.D...S.....', 't.D...S.t...', 't.D.t.S.t.t.', 't.D...S...S.'],
      ['cl', 'B', '......X.....', 'x.....X.....', 'x.....X.x...', 'x.....X.X.X.'],
    ),
  ),
  tn(
    'tn_ghita',
    'Ghita',
    'غيطة',
    '6/8',
    'T.D.T.TTT.T.',
    [58, 120, 78],
    'bayati',
    'zokra',
    'Le mdawer tounsi dont le premier doum devient un tak. Zokra, tabl et darbouka.',
    jeu(
      ['T.D.T.T=T=S.', 'T.D.T=T=T=S.', 'T=D=T=T=T=S.', 'T.D...T=T=S.'],
      ['tl', 'A', 't.D.t...T.t.', 't.D.t.t.T.t.', 't.D.t.t.T.T.', 't.D.t.T.T.T.'],
      ['dt', 'A', 'm.D.T.ttm.T.', 'm.D.T.t=m.T.', 'mkDtT.t=m.Tk', 'm.D.T.t=T=T='],
      ['cl', 'C', '....X...x...', '....X...X...', 'x...X...X...', 'x...X...X.X.'],
    ),
  ),
  tn(
    'tn_kerkennien',
    'Kerkennien',
    'قرقني',
    '2/4',
    'T..TD.T.',
    [80, 150, 112],
    'husayni',
    'zokra',
    'Le rythme vif des îles Kerkennah : zokra et tabl. Le doum n’arrive qu’au deuxième temps.',
    jeu(
      ['T..TT=TS', 'T=TTT=TS', 'T=T=T=TS', 'T...T=TS'],
      ['tl', 'A', 't..tD.t.', 't..tD.T.', 'T..TD.T.', 'T..TD.D.'],
      ['dt', 'A', 'T..TD.T.', 'T.tTD.T.', 'TktTD.Tk', 'T.tTD=T='],
      ['cl', 'B', '....X...', 'x...X...', 'x...X.x.', '....X.X.'],
    ),
  ),
  /* ---------- chanson citadine ---------- */
  tn(
    'tn_hawzi',
    'Mdawer hawzi',
    'مدوّر حوزي',
    '6/4',
    'D...T.T.D...T...T.T.T.T.',
    [92, 170, 132],
    'nahawand',
    'malouf_nouba',
    'Six temps de la chanson citadine, comme les fondous de Saliha : deux doums, un tak au milieu, quatre taks pour finir.',
    jeu(
      ['D...t.T.D...T.tkT=T=T=T.', 'D...t.T.D.tkT.tkT=T=T=T.', 'D.tkT.tkD.tkT.tkT=T=T=T.', 'D.......D...T.tkT=T=T=T.'],
      ['dt', 'A', 'D...t.T.D...T...t.m.m.T.', 'D.t.t.T.D.t.T.t.t.m.m.T.', 'D.tkt.T.D.tkT.tkt.m.m.Tk', 'D...t.T.D...T.T.t.T=T=T.'],
      ['rq', 'A', 'j...i.J.j...J...i.J.J.J.', 'j.i.i.J.j.i.J.i.i.J.J.J.', 'jii.iiJ.jii.Jii.iiJ.J.Ji', 'j.i.i.J.j.i.J.i.i.J.J.R.'],
      ['nq', 'B', 'D.......D...T.....T.....', 'D.....k.D...T.k...T...k.', 'D...k.k.D...T.k.k.T.k.k.', 'D...k.k.D...T...T.T.T...'],
    ),
  ),
  tn(
    'tn_mdawer',
    'Mdawer tounsi',
    'مدوّر تونسي',
    '6/8',
    'D.D.T.TTT.T.',
    [56, 120, 74],
    'rast',
    'malouf_nouba',
    'Deux doums d’entrée puis les taks, sur deux temps ternaires. Il conclut les noubas populaires, de plus en plus vite.',
    jeu(
      ['D.D.T.T=T=T.', 'D.T=T.T=T=T.', 'D=T=D=T=T=T.', 'D.....T=T=T.'],
      ['dt', 'A', 'D.D.T.ttT.T.', 'D.D.T.t=T.T.', 'DtDkT.t=T.Tk', 'D.D.T.T=T=T='],
      ['rq', 'A', 'j.j.J.i.J.J.', 'jij.JiiiJ.J.', 'jijiJiiiJiJi', 'j.j.J.i.J.R.'],
      ['nq', 'B', 'D.D.T...T...', 'D.D.T..kT.k.', 'D.DkT.kkT.k.', 'D.D.T...T.T.'],
    ),
  ),
  /* ---------- malouf ---------- */
  tn(
    'tn_msaddar',
    'Msaddar',
    'مصدّر',
    '6/4',
    'D...T.T.T.TTT.T.T...T.T.',
    [38, 74, 48],
    'rast',
    'malouf',
    'Six temps lents qui ouvrent la nouba. Un seul doum pour toute la mesure, le tak du cinquième temps est le plus appuyé.',
    jeu(
      ['D...T.T.T.TTT.T.A.tkT=T=', 'D...T.T.T.TTT.T=T=T=T=T.', 'D...T.T.T=T=T.T=T=T=T=T.', 'D...T.......T.T.T.tkT=T.'],
      ['dt', 'A', 'D...T.T.T.tmT.T.A...T.T.', 'D.ttT.T.T.tmT.TtA..mT.T.', 'DtttT.TtT.tmTtTtA.tmT.Tt', 'D.ttT.T.T.tmT.T.A.tmT=T='],
      ['nq', 'A', 'D...T...T...T...T...T...', 'D...T.k.T.k.T.k.T...T.k.', 'D..kT.k.T.kkT.k.T.k.T.kk', 'D...T.k.T.k.T.k.T.T.T.T.'],
      ['rq', 'B', 'j...J...i...J...J...J...', 'j.i.J.i.i.i.J.i.J.i.J.i.', 'jiiiJ.iii.iiJ.iiJ.iiJ.ii', 'j.i.J.i.i.i.J.i.J.i.R...'],
    ),
    [
      [
        'silsila',
        'silsila',
        'D...T.T.T...T...T.......',
        jeu(
          ['D...T.T.T...T...T.tkT=T=', 'D...T.T.T...T.T=T=T=T=T.', 'D...T.T.T=T=T.T=T=T=T=T.', 'D...T.......T...T.tkT=T.'],
          ['dt', 'A', 'D...T.T.T...T...T.......', 'D.t.T.T.T.t.T.t.T...t.t.', 'D.ttT.T.T.ttT.ttT.t.t.tt', 'D.t.T.T.T.t.T.t.T.T=T=T='],
          ['nq', 'A', 'D...T...T...T...T.......', 'D...T.k.T.k.T.k.T.k.k...', 'D..kT.k.T.kkT.k.T.k.k.kk', 'D...T.k.T.k.T.k.T.T.T.T.'],
          ['rq', 'B', 'j...J...J...J...J...i...', 'j.i.J.i.J.i.J.i.J.i.i.i.', 'jiiiJ.iiJ.iiJ.iiJ.iii.ii', 'j.i.J.i.J.i.J.i.J.i.R...'],
        ),
        'سلسلة المصدّر',
      ],
    ],
  ),
  tn(
    'tn_btayhi',
    'Btayhi',
    'بطايحي',
    '4/4',
    'D..T..T...D.T...',
    [38, 76, 48],
    'rast',
    'malouf',
    'Quatre temps lents. Doum, deux taks décalés, puis doum et tak sur la fin de la mesure : le cœur de la première partie de la nouba.',
    jeu(
      ['D..T..T...D.T=T=', 'D..T..T.T.TkT=T=', 'D.tT.tT=T=TkT=T=', 'D..T....T.TkT=T.'],
      ['dt', 'A', 'D..T..T...D.A...', 'D.tTtTT.mTDTA.tT', 'DktTtTTkmTDTAktT', 'D.tTtTT.mTDTA=T='],
      ['nq', 'A', 'D..T..T...D.T...', 'D..T.kT.k.D.T.k.', 'D.kT.kT.kkD.T.kk', 'D..T.kT.k.D.T.T.'],
      ['rq', 'B', 'j..J..J.i.j.J.i.', 'j.iJi.J.i.j.J.i.', 'jiiJiiJiiijiJiii', 'j.iJi.J.i.j.R...'],
    ),
  ),
  tn(
    'tn_dkhoul',
    'Dkhoul barwal',
    'دخول برول',
    '4/4',
    'D.D...T...T.T...',
    [70, 130, 90],
    'rast',
    'malouf_nouba',
    'Le passage du btayhi vers le barwal : deux doums, puis trois taks. Le tempo monte jusqu’au barwal.',
    jeu(
      ['D.D...T...T=T=T=', 'D.D...T.TkTkT=T=', 'D.D.T=T=T=TkT=T=', 'D.D.....T.tkT=T.'],
      ['dt', 'A', 'D.D...A...T.T...', 'D.D.ttA.t.T.T.tt', 'D.DkttA.tkT.Tktt', 'D.D.ttA.t.T.T=T='],
      ['nq', 'A', 'D.D...T...T.T...', 'D.D.k.T.k.T.T.k.', 'D.D.kkT.kkT.T.kk', 'D.D.k.T.k.T.T.T.'],
      ['rq', 'B', 'j.j...J...J.J...', 'j.j.i.J.i.J.J.i.', 'jijiiiJiiiJiJiii', 'j.j.i.J.i.J.R...'],
    ),
  ),
  tn(
    'tn_barwal',
    'Barwal',
    'برول',
    '2/4',
    'D..T.T.T',
    [74, 150, 116],
    'rast',
    'malouf',
    'Deux temps vifs. L’appui de base est trois, trois, deux ; la darbouka y ajoute ses taks en contretemps.',
    jeu(
      ['D..TT=T=', 'DttTT=T=', 'D=TTT=T=', 'D...T=T.'],
      ['dt', 'A', 'D..T.T.T', 'DttTdTmT', 'DktTdTmT', 'DttTdTT='],
      ['nq', 'A', 'D..T..T.', 'D.kT.kT.', 'D.kT.kTk', 'D..T.TT.'],
      ['rq', 'B', 'j..J..J.', 'j.iJi.J.', 'jiiJiiJi', 'j.iJi.R.'],
    ),
    [
      [
        'simple',
        'trois, trois, deux',
        'D..T..T.',
        jeu(
          ['D..TT=T=', 'D.tTT=T=', 'D=TTT=T=', 'D...T=T.'],
          ['dt', 'A', 'D..T..T.', 'D.tT.tT.', 'DktT.tTk', 'D..T.TT='],
          ['nq', 'A', 'D..T..T.', 'D..T.kT.', 'D.kT.kTk', 'D..T.TT.'],
          ['rq', 'B', 'j..J..J.', 'j.iJi.J.', 'jiiJiiJi', 'j.iJi.R.'],
        ),
      ],
    ],
  ),
  tn(
    'tn_draj',
    'Draj',
    'درج',
    '6/4',
    'D...D...T...T...T...T.T.',
    [48, 96, 68],
    'husayni',
    'malouf_nouba',
    'Six temps posés : deux doums, puis un tak par temps. Il ouvre la deuxième partie de la nouba.',
    jeu(
      ['D...D...T...T...T.tkT=T=', 'D...D...T...T.T=T=T=T=T.', 'D...D...T=T=T.T=T=T=T=T.', 'D...D.......T...T.tkT=T.'],
      ['dt', 'A', 'D...D...T...T...T...T.T.', 'D...D...T..tT..tT..tT.T.', 'D.t.D.t.T.ktT.ktT.ktT.Tk', 'D...D...T..tT..tT.tkT=T='],
      ['nq', 'A', 'D...D...T...T...T...T...', 'D...D...T.k.T.k.T.k.T.k.', 'D.k.D.k.T.kkT.kkT.kkT.k.', 'D...D...T.k.T.k.T.T.T.T.'],
      ['rq', 'B', 'j...j...J...J...J...J.J.', 'j.i.j.i.J.i.J.i.J.i.J.J.', 'jiiijiiiJiiiJiiiJiiiJiJi', 'j.i.j.i.J.i.J.i.J.i.R...'],
    ),
  ),
  tn(
    'tn_khatm',
    'Khatm',
    'ختم',
    '3/4',
    'D...T.......',
    [110, 200, 156],
    'husayni',
    'malouf',
    'Trois temps rapides qui ferment la nouba : un doum, un tak, et la main légère entre les deux.',
    jeu(
      ['D...T.T=T=T.', 'D.T=T.T=T=T.', 'D=T=T=T=T=T.', 'D.....T=T=T.'],
      ['dt', 'A', 'D...T.....t.', 'D...T...t.t.', 'D.t.T.t.t.tk', 'D...T.T.T.T.'],
      ['nq', 'A', 'D...T.......', 'D...T.k.k...', 'D.k.T.k.k.k.', 'D...T...T.T.'],
      ['rq', 'B', 'j...J...i...', 'j.i.J.i.i.i.', 'jiiiJ.iii.ii', 'j.i.J.i.R...'],
    ),
  ),
  /* ---------- confréries ---------- */
  tn(
    'tn_mjarred',
    'Mjarred des Issaouia',
    'مجرّد العيساوية',
    '5/8',
    'D...T.T...',
    [130, 250, 184],
    'husayni',
    'issaouia',
    'Cinq croches, deux et trois, battues dans les mains par tout le groupe. Il n’existe que dans le chant de la confrérie.',
    jeu(
      ['D...T.T=S.', 'D.T=T=T=S.', 'D=T=T=T=S.', 'D...T.T=S.'],
      ['bn', 'A', 'D...T.T...', 'D.t.T.T.t.', 'D.tkT.T.tk', 'D...T.T.S.'],
      ['cl', 'A', 'x...X.x...', 'X...X.X...', 'X...X.X...', 'X...X.X.X.'],
      ['bn2', 'B', 'd...t.t.t.', 'D...t.t.t.', 'D.t.t.t.t.', 'D...t.t.T.'],
      ['tl', 'C', 'D.........', 'D...t.t...', 'D...T.T...', 'D...T.T.D.'],
    ),
  ),
  /* ---------- le fazzani du cortège, rangé avec les fêtes ---------- */
  tn(
    'mariage_tunisien',
    'Mariage tunisien : fazzani, zokra et tabl',
    'فزّاني العرس بالزكرة والطبل',
    '4/4',
    'D.T...T.D.T.S...',
    [140, 200, 178],
    'bayati',
    'zokra',
    'Le fazzani du cortège : zokra, gros tabl, darbouka, bendir et mains. Mêmes frappes que le fazzani, autre orchestre.',
    jeu(
      FAZZANI_RELANCES,
      ['dt', 'A', FAZZANI_DARBOUKA[2], FAZZANI_DARBOUKA[3], FAZZANI_DARBOUKA[4], FAZZANI_DARBOUKA[5]],
      ['tl', 'A', 'D.....t.D.t.T...', 'D.t...T.D.t.T...', 'D.t.t.T.D.t.T.t.', 'D.....T.D.T.T.T.'],
      FAZZANI_BENDIR,
      ['cl', 'B', '............X...', '....x.......X...', 'x...X...x...X...', 'x...X...x.X.X...'],
    ),
  ),
];

/* ---------- stambeli ----------
   Trois à cinq coups par cycle, placés selon les mesures de Richard Jankowsky sur la troupe de Salah Ouergli (en pour cent du cycle) :
   les écarts ne sont ni égaux ni ternaires, et se resserrent quand le tempo monte. Un cycle vaut 32 pas ; la mesure en compte deux.
   Guembri : la tonique tombe sur le premier coup, amenée par le demi-ton du dessus. Les phrases sont originales. */
type Coups = readonly number[];
const N = 32,
  /** Une ligne de chqacheq ou de tambour : une lettre par coup, sur deux cycles. */
  coups = (P: Coups, lettres: string, autre = lettres): string =>
    [lettres, autre]
      .map((L) => {
        const a = Array<string>(N).fill('.');
        P.forEach((p, i) => (a[p] = L[i] ?? '.'));
        return a.join('');
      })
      .join(''),
  /** Guembri : un degré par coup, chaque note tient jusqu'à la suivante. */
  basse = (P: Coups, ...cycles: string[]): string => {
    const t = cycles.map((c) =>
      c
        .split(' ')
        .map((d, i) => `${d}:${(P[i + 1] ?? N) - P[i]}`)
        .join(' '),
    );
    const mesures: string[] = [];
    for (let i = 0; i < t.length; i += 2) mesures.push(`${t[i]} ${t[i + 1]}`);
    return mesures.join(' | ');
  };
interface Nuba {
  id: string;
  fr: string;
  ar: string;
  coups: Coups;
  bpm: [number, number, number];
  about: string;
  /** Accent de chqacheq par coup : O appuyé, X normal, x léger. */
  fer: string;
  /** Quatre phrases de guembri de deux mesures. */
  chants: [string[], string[], string[], string[]];
  tabl: string;
}
function stambeli(n: Nuba, de = n.id): Style {
  const P = n.coups,
    doux = n.fer.toLowerCase().replace(/o/g, 'X'),
    deuxieme = [...n.fer].map((c, i) => (i % 2 ? 'O' : 'x')).join(''),
    fin = '1' + ' r'.repeat(P.length - 1),
    [a, b, c, d] = n.chants,
    qr = coups(P, n.fer),
    tb = coups(P, n.tabl),
    unTemps = 'X' + '.'.repeat(2 * N - 1),
    D1 = 'D' + '.'.repeat(2 * N - 1);
  return {
    id: de,
    fr: n.fr,
    ar: n.ar,
    region: 'tunisie',
    meter: `${P.length} coups`,
    num: 2,
    beat: 480,
    steps: 2 * N,
    bpm: n.bpm,
    src: 'doc',
    about: n.about,
    prog: { bass: 'guembri' },
    floor: { bass: 33 },
    ots: ['guembri', 'choeur', 'nay', 'oud'],
    maqam: 'kurd',
    base: coups(P, 'DTTTT'.slice(0, P.length)),
    sec: {
      I: `bs ${basse(P, ...a)}`,
      I2: `bs ${basse(P, ...a, ...b)}\nqr ${'.'.repeat(4 * N)} | ${qr} | ${qr}`,
      I3: `qr ${coups(P, doux)} | ${qr}\ntl ${D1} | ${tb}\nbs r:${2 * N} | ${basse(P, a[0], a[1])}`,
      A: `qr ${qr}\nbs ${basse(P, ...a)}`,
      B: `qr ${qr}\nqr2 ${coups(P, deuxieme)}\nbs ${basse(P, ...b, ...a)}`,
      C: `qr ${qr}\nqr2 ${coups(P, deuxieme)}\nqr3 ${coups(P, doux)}\nbs ${basse(P, ...c, ...b)}`,
      D: `qr ${qr}\nqr2 ${coups(P, deuxieme)}\ntl ${tb}\nbs ${basse(P, ...d, ...c)}`,
      F: `qr ${coups(P, n.fer, 'OOOOO')}\ntl ${coups(P, n.tabl, 'DDDDD')}\nbs ${basse(P, a[0], '1 7,' + ' 1'.repeat(P.length - 2))}`,
      F2: `qr ${coups(P, 'OOOOO')}\ntl ${coups(P, 'DTTTT', 'DDDDD')}\nbs ${basse(P, a[0], '5, 6,' + ' 7,'.repeat(P.length - 2))}`,
      F3: `qr ${coups(P, 'OOOOO')}\ntl ${coups(P, 'DDDDD')}\nbs ${basse(P, '1' + ' 1'.repeat(P.length - 1), '3 2' + ' 2'.repeat(P.length - 2))}`,
      F4: `qr ${coups(P, 'O....', 'OOOOO')}\ntl ${coups(P, 'D....', 'DTTTT')}\nbs ${basse(P, fin, fin)}`,
      K: `qr ${coups(P, 'O....', '.....')}\ntl ${D1}\nbs ${basse(P, fin, 'r' + ' r'.repeat(P.length - 1))}`,
      E: `qr ${qr} | ${unTemps.replace('X', 'O')}\ntl ${tb} | ${D1}\nbs ${basse(P, a[0], a[1])} | 1:${N} r:${N}`,
      E2: `qr ${qr} | ${coups(P, 'OOOOO')} | ${unTemps.replace('X', 'O')}\ntl ${tb} | ${tb} | ${D1}\nbs ${basse(P, ...a)} | 1:${N} r:${N}`,
      E3: `qr ${qr} | ${qr} | ${coups(P, 'OOOOO')} | ${unTemps.replace('X', 'O')}\ntl ${tb} | ${tb} | ${coups(P, 'DDDDD')} | ${D1}\nbs ${basse(P, ...c, a[0], a[1])} | 1:${N} r:${N}`,
    },
  };
}
const SOUDANI: Nuba = {
    id: 'tn_soudani',
    fr: 'Stambeli : soudani',
    ar: 'سطمبالي سوداني',
    coups: [0, 14, 20],
    bpm: [84, 118, 98],
    about: 'Trois coups par cycle, le deuxième accentué : le plus joué du répertoire stambeli. Guembri et chqacheq.',
    fer: 'XOx',
    tabl: 'dtt',
    chants: [
      ['1 5 4', '1 4 3', '1 3 4', '1 3 2'],
      ["1 1' 7", '1 5 4', '1 4 5', '1 3 2'],
      ["1' 7 5", "1' 5 4", '1 4 3', '1 7, 2'],
      ['1 3 4', '5 4 3', '1 3 2', '1 7, 2'],
    ],
  },
  MOTHALLETH: Nuba = {
    id: 'tn_mothalleth',
    fr: 'Stambeli : mothalleth',
    ar: 'سطمبالي مثلّث',
    coups: [0, 10, 15, 23],
    bpm: [84, 124, 100],
    about: 'Quatre coups par cycle : un long, un bref, deux moyens. Guembri et chqacheq.',
    fer: 'XxOx',
    tabl: 'dttt',
    chants: [
      ['1 1 5 4', '1 1 4 3', '1 3 4 5', '1 4 3 2'],
      ["1 1' 7 5", '1 5 4 3', '1 3 4 3', '1 7, 1 2'],
      ["1' 1' 7 5", "1' 7 5 4", '1 4 5 4', '1 3 3 2'],
      ['1 3 4 5', '4 3 4 3', '1 1 3 2', '1 7, 3 2'],
    ],
  },
  SAADAOUI_STAMBELI: Nuba = {
    id: 'tn_saadaoui_stambeli',
    fr: 'Stambeli : saadaoui',
    ar: 'سطمبالي سعداوي',
    coups: [0, 10, 15, 22],
    bpm: [70, 108, 83],
    about: 'Quatre coups par cycle, plus posé que le mothalleth, avec un dernier coup long. À ne pas confondre avec le saadaoui du mezoued.',
    fer: 'OxXx',
    tabl: 'dttt',
    chants: [
      ['1 3 4 5', '1 5 4 3', '1 3 4 3', '1 3 3 2'],
      ["1 5 7 1'", '1 7 5 4', '1 4 5 4', '1 3 2 2'],
      ["1' 7 5 4", "1' 5 4 3", '1 4 3 4', '1 7, 3 2'],
      ['1 1 3 4', '5 5 4 3', '1 1 4 3', '1 7, 7, 2'],
    ],
  },
  BOUSAADIA: Nuba = {
    id: 'tn_bousaadia',
    fr: 'Stambeli : Bou Saadia',
    ar: 'بوسعدية',
    coups: [0, 10, 16, 21, 26],
    bpm: [58, 88, 69],
    about: 'Cinq coups par cycle, pour la danse masquée de Bou Saadia dans les rues. Chqacheq et tabl.',
    fer: 'OxXxx',
    tabl: 'dtktk',
    chants: [
      ['1 1 5 4 3', '1 1 4 3 4', '1 3 4 5 4', '1 1 3 3 2'],
      ["1 1' 7 5 4", '1 5 4 3 4', '1 3 4 3 4', '1 7, 1 3 2'],
      ["1' 1' 7 5 7", "1' 7 5 4 3", '1 4 5 4 3', '1 3 4 3 2'],
      ['1 3 4 5 5', '4 3 4 3 4', '1 1 3 4 3', '1 7, 7, 3 2'],
    ],
  };
/** La même pièce quand le tempo monte : les coups se rapprochent de l'égalité, comme mesuré entre 121 et 147 cycles par minute. */
const RAPIDES: [Nuba, Coups, [number, number, number]][] = [
  [SOUDANI, [0, 12, 22], [118, 156, 138]],
  [MOTHALLETH, [0, 10, 17, 24], [112, 140, 122]],
];
export const STAMBELI: Style[] = [SOUDANI, MOTHALLETH, SAADAOUI_STAMBELI, BOUSAADIA].map((n) => ({
  ...stambeli(n),
  vars: RAPIDES.some(([q]) => q === n) ? [{ id: 'vif', fr: 'tempo monté', f: '' }] : undefined,
}));
for (const [n, c, bpm] of RAPIDES) variantesEcrites.set(`${n.id}~vif`, stambeli({ ...n, coups: c, bpm }, `${n.id}~vif`));

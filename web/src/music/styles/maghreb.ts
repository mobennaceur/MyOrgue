import type { Style } from '../compile.ts';
const malouf = {
    bass: 'contrebasse',
    oud: 'oud',
    strings: 'kamanja',
    pads: 'cordes',
    lead: 'nay',
    chords: 'qanun',
    piano: 'kamanja',
    back: 'bourdon',
  },
  fete = {
    bass: 'basse',
    oud: 'oud',
    strings: 'kamanja',
    pads: 'pad_chaud',
    lead: 'mezoued',
    chords: 'org_chaabi',
    piano: 'org_rai',
    back: 'bourdon',
  };
/* Tunisie : mètres du malouf et des rythmes populaires d'après la bibliothèque de Mizan ; frappes simplifiées ou à valider selon la mention.
   Libye : mètres et tempos relevés par Ch. Khouzam et M. Tijani (Sudan University, 2020) ; cellule « taka doum » du chaabi publiée dans un cours en ligne. Les frappes n'y sont données qu'en image : elles sont reconstituées ici. */
export const TUNISIE: Style[] = [
  {
    id: 'tn_btayhi',
    fr: 'Malouf : btayhi',
    ar: 'مالوف بطايحي',
    region: 'tunisie',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [44, 92, 62],
    src: 'metre',
    about: 'Quatre temps lents, pilier de la première partie de la nouba.',
    prog: malouf,
    ots: ['oud', 'kamanja', 'nay', 'qanun'],
    maqam: 'rast',
    sec: {
      I: `ou 1:4 2:2 3:2 4:4 3:2 2:2 | 3:4 2:4 1:8
        st 1:4~ 2:2~ 3:2~ 4:4~ 3:2~ 2:2~ | 3:4~ 2:4~ 1:8
        nq D...T.T.D...T... | D...T.T.D...T...`,
      A: `nq D...T.T.D...T...
        rq D...J.T.D...T.j. | D...J.T.D.j.T.jj
        bs 1:8 5,:4 5,:4 | 1:8 1:4 5,:4
        pd C?:32
        ou 1:4 1:2 1:2 5,:4 5,:4 | 1:4 1:2 1:2 5,:4 1:4`,
      B: `+A
        tb D..kT.T.D..kT.tk | D..kT.T.D.tkT.tk
        ch r:4 3:2 4:2 5:4 4:4 | r:4 2:2 3:2 4:4 3:4`,
      C: `+B
        st 5:4~ 4:4~ 3:4~ 4:4~ | 5:8~ 4:4~ 3:4~ | 4:4~ 3:4~ 2:4~ 3:4~ | 2:4~ 3:2~ 2:2~ 1:8`,
      D: `+C
        ld 5:4~ 4:4~ 3:4~ 4:4~ | 5:8~ 4:2~ 5:2~ 4:2~ 3:2~ | 4:4~ 3:4~ 2:4~ 3:4~ | 2:2~ 3:2~ 2:2~ 7,:2~ 1:8
        rq D.jkJ.TkD.jkT.Tk`,
      F: `rq D.T.T.T.D.T.T=T=
        nq D.T.T.T.D.T.T.T.
        bs 1:4 1:4 5,:4 7,:4`,
      K: `nq D...............
        rq D...............
        bs 1:12 r:4`,
      E: `nq D...T.T.D...T... | D...............
        rq D...J.T.D...T... | D...............
        bs 1:8 5,:8 | 1:16
        ou 3:4 2:4 1:2 7,:2 1:4 | 1,:16
        st 3:4~ 2:4~ 1:2~ 7,:2~ 1:4~ | 1:16
        pd C:32`,
    },
  },
  {
    id: 'tn_barwal',
    fr: 'Malouf : barwal',
    ar: 'مالوف برول',
    region: 'tunisie',
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [90, 170, 124],
    src: 'metre',
    about: 'Deux temps vifs qui ferment la première partie de la nouba.',
    prog: malouf,
    ots: ['kamanja', 'oud', 'nay', 'violon'],
    maqam: 'rast',
    sec: {
      I: `nq D.T.D.T. | D.T.D.T.
        st 5:2~ 4:2~ 3:2~ 2:2~ | 3:2~ 2:2~ 1:4`,
      A: `nq D.T.D.T.
        rq D.T.D.Tj | D.TjD.T.
        bs 1:4 5,:4
        ou 1:2 1:1 1:1 5,:2 5,:2
        pd C?:32`,
      B: `+A
        dt D.TkD.T. | D.TkD.Tk
        ch 1:1 2:1 3:2 2:1 3:1 4:2 | 3:1 4:1 5:2 4:2 3:2`,
      C: `+B
        st 5:2~ 4:2~ 3:2~ 4:2~ | 5:4~ 4:2~ 3:2~ | 4:2~ 3:2~ 2:2~ 3:2~ | 2:2~ 3:1~ 2:1~ 1:4`,
      D: `+C
        ld 5:2~ 4:2~ 3:2~ 4:2~ | 5:2~ 6:1~ 5:1~ 4:2~ 3:2~ | 4:2~ 3:2~ 2:2~ 3:2~ | 2:2~ 3:1~ 2:1~ 1:4
        dt DkTkDkT= | DkTkD=T=
        cl X...X...`,
      F: `dt D=T=D=T=
        rq J.J.JJJJ
        bs 1:2 1:2 5,:2 7,:2`,
      K: `dt D...D...
        rq J...J...
        bs 1:4 1:4`,
      E: `nq D.T.D.T. | D.T.D.T. | D...D... | D.......
        rq D.T.D.T. | D.T.D.T. | D...D... | D.......
        bs 1:4 5,:4 | 1:4 5,:4 | 1:4 1:4 | 1:8
        st 4:2~ 3:2~ 2:2~ 3:2~ | 2:2~ 1:2~ 7,:2~ 2:2~ | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'tn_khatm',
    fr: 'Malouf : khatm',
    ar: 'مالوف ختم',
    region: 'tunisie',
    meter: '3/4',
    num: 3,
    beat: 480,
    steps: 12,
    bpm: [120, 220, 164],
    src: 'metre',
    about: 'Trois temps rapides, conclusion de la nouba.',
    prog: malouf,
    ots: ['kamanja', 'violon', 'oud', 'nay'],
    maqam: 'husayni',
    sec: {
      I: `nq D...T...T... | D...T...T...
        st 5:4~ 4:4~ 3:4~ | 2:4~ 1:8`,
      A: `nq D...T...T...
        rq D...T.j.T.j. | D...T.j.T.jj
        bs 1:4 5,:4 5,:4 | 1:4 5,:4 r:4
        pd C?:24
        ou 1:4 1:2 1:2 5,:4`,
      B: `+A
        dt D..kT.k.T.k. | D..kT.k.T.tk
        ch 1:2 3:2 5:4 4:4 | 3:2 2:2 3:4 1:4`,
      C: `+B
        st 5:4~ 4:4~ 3:4~ | 4:8~ 3:4~ | 2:4~ 3:4~ 2:4~ | 1:12`,
      D: `+C
        dt D.tkT.tkT.tk | D.tkT=T=T=T=
        ld 5:2~ 6:2~ 5:2~ 4:2~ 3:4~ | 4:8~ 3:4~ | 2:2~ 3:2~ 4:2~ 3:2~ 2:4~ | 1:12
        cl ....X...X...`,
      F: `dt D=T=T=T=T=T=
        bs 1:4 5,:4 7,:4`,
      K: `dt D...D...D...
        bs 1:4 1:4 1:4`,
      E: `nq D...T...T... | D...T...T... | D...D...D... | D...........
        rq D...T.j.T.j. | D...T.j.T.j. | D...D...D... | D...........
        bs 1:4 5,:4 5,:4 | 1:4 5,:4 5,:4 | 1:4 1:4 1:4 | 1:12
        st 3:4~ 4:4~ 3:4~ | 2:4~ 3:4~ 2:4~ | 1:4 1:4 1:4 | 1:12`,
    },
  },
  {
    id: 'tn_saadaoui',
    fr: 'Saadaoui',
    ar: 'سعداوي',
    region: 'tunisie',
    meter: '12/8',
    num: 4,
    beat: 720,
    steps: 12,
    bpm: [60, 120, 86],
    src: 'metre',
    about: 'Quatre temps ternaires des chants populaires et confrériques.',
    prog: { ...fete, lead: 'mezoued' },
    ots: ['mezoued', 'kamanja', 'nay', 'oud'],
    maqam: 'bayati',
    sec: {
      I: `bn D.TT..D.DT.. | D.TT..D.DT..
        ld 1:3 2:3 3:3 2:3 | 3:2 4:1 3:2 2:1 1:6`,
      A: `bn D.TT..D.DT.. | D.TT..D.DTkT
        bs 1:3 r:3 1:2 1:1 5,:3
        pd C?:24
        cl ...X.....X..`,
      B: `+A
        dt D.TT.kD.DT.k | D.TTkkD.DTkT
        ou 1:2 1:1 5,:2 1:1 1:2 1:1 5,:3`,
      C: `+B
        ld 1:2 1:1 2:3 3:2 4:1 3:3 | 2:2 2:1 3:3 2:2 1:1 1:3 | 4:2 4:1 3:3 2:2 3:1 4:3 | 3:2 2:1 1:3 2:1 1:1 7,:1 1:3`,
      D: `+C
        st 1:3 r:3 3:3 r:3 | 2:3 r:3 1:3 r:3 | 4:3 r:3 2:3 r:3 | 3:3 r:3 1:3 r:3
        dt DkTTkkDkDTk= | DkTTkkD=DT=T
        cl X..X..X..X..`,
      F: `bn D.TD.TD.TTTT
        dt D.TD.TD=TT=T
        bs 1:3 1:3 5,:3 7,:3`,
      K: `bn D..D..D.....
        cl X..X..X.....
        bs 1:3 1:3 1:6`,
      E: `bn D.TT..D.DT.. | D..D..D.....
        cl ...X.....X.. | X..X..X.....
        bs 1:3 r:3 1:3 5,:3 | 1:3 1:3 1:6
        ld 4:2 3:1 2:2 3:1 2:2 1:1 1:3 | 1:3 1:3 1:6`,
    },
  },
  {
    id: 'tn_fazzani',
    fr: 'Mezoued : fazzani',
    ar: 'مزود فزاني',
    region: 'tunisie',
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [84, 150, 112],
    swing: 0.57,
    src: 'metre',
    about: 'Le rythme des mariages : mezoued, darbouka et bendir, avec une légère bascule.',
    prog: fete,
    ots: ['mezoued', 'org_rai', 'syn_oriental', 'kamanja'],
    maqam: 'husayni',
    sec: {
      I: `dt D.TTD.T. | D.TTD.T.
        ld 5:1 5:1 4:1 5:1 6:1 5:1 4:1 3:1 | 4:1 3:1 2:1 3:1 1:4`,
      A: `dt D.TTD.T. | D.TTD.Tk | D.TTD.T. | D.TTDkTk
        bn D...D.T.
        bs 1:3 r:1 1:2 5,:2 | 1:3 r:1 1:4
        pd C?:32`,
      B: `+A
        dt DkTTDkTk | DkTTDkT= | DkTTDkTk | DkTTD=Tk
        tl D...D...
        ch r:2 C.:1 C.:1 r:2 C.:2
        cl ..X...X.`,
      C: `+B
        ld 5:1 5:1 4:1 5:1 6:1 5:1 4:1 3:1 | 4:1 4:1 3:1 4:1 5:2 r:2 | 4:1 4:1 3:1 4:1 5:1 4:1 3:1 2:1 | 3:1 2:1 1:1 2:1 1:4`,
      D: `+C
        ld 5:1 5:1 4:1 5:1 6:1 5:1 4:1 5:1 | 4:1 5:1 3:1 4:1 5:1 4:1 5:2 | 4:1 4:1 3:1 4:1 5:1 4:1 3:1 4:1 | 3:1 4:1 2:1 3:1 1:1 2:1 1:2
        dt DkTTDkT= | D=TTD=T=
        ou 1:1 1:1 5,:1 1:1 1:1 1:1 5,:2
        kt K...K.K.`,
      F: `dt D=TTD=T=
        bn D.D.D.TT
        bs 1:2 1:2 5,:2 7,:2`,
      K: `dt D...D...
        bn D...D...
        bs 1:4 1:4`,
      E: `dt D.TTD.T. | D=TTD=T= | D...D... | D.......
        bn D...D.T. | D...D.T. | D...D... | D.......
        bs 1:3 r:1 1:2 5,:2 | 1:3 r:1 1:2 5,:2 | 1:4 1:4 | 1:8
        ld 4:1 3:1 4:1 5:1 4:1 3:1 2:1 3:1 | 2:1 1:1 2:1 3:1 2:1 1:1 7,:2 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'tn_bounawara',
    fr: 'Bounawara',
    ar: 'بونوّارة',
    region: 'tunisie',
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [84, 150, 114],
    src: 'oreille',
    about: 'Deux temps du Sud tunisien. À valider à l’oreille.',
    prog: { ...fete, lead: 'zurna' },
    ots: ['mezoued', 'zurna', 'kamanja', 'org_rai'],
    maqam: 'bayati',
    sec: {
      I: `tl D.DT.DT. | D.DT.DT.
        ld 1:2 2:1 3:3 2:2 | 3:1 2:1 1:6`,
      A: `tl D.DT.DT. | D.DT.DTK
        bs 1:2 1:3 1:1 5,:2
        cl ...X..X.
        pd C?:32`,
      B: `+A
        dt D.DTkDTk | D.DTkDT=
        ou 1:2 1:1 5,:2 1:1 5,:2`,
      C: `+B
        ld 1:2 2:1 3:3 2:2 | 3:1 4:1 3:1 2:3 1:2 | 4:2 5:1 4:3 3:2 | 2:1 3:1 2:1 1:5`,
      D: `+C
        bn D.DT.DT.
        dt DkDTkDT= | D=DTkDTS
        st 1:2. r:1 1:2. r:1 1:2 | 3:2. r:1 3:2. r:1 2:2`,
      F: `tl D.D.D.TT
        dt D=D=D=TS
        bs 1:2 1:2 5,:2 7,:2`,
      K: `tl D..D..D.
        cl X..X..X.
        bs 1:3 1:3 1:2`,
      E: `tl D.DT.DT. | D.DT.DT. | D..D..D. | D.......
        bs 1:2 1:3 1:1 5,:2 | 1:2 1:3 1:1 5,:2 | 1:3 1:3 1:2 | 1:8
        ld 4:2 3:1 2:3 3:2 | 2:1 3:1 2:1 1:5 | 1:3 1:3 1:2 | 1:8`,
    },
  },
  {
    id: 'tn_hawzi',
    fr: 'Mdawer hawzi',
    ar: 'مدوّر حوزي',
    region: 'tunisie',
    meter: '6/4',
    num: 6,
    beat: 480,
    steps: 12,
    bpm: [80, 150, 108],
    src: 'oreille',
    about: 'Six temps de la chanson citadine. À valider à l’oreille.',
    prog: malouf,
    ots: ['kamanja', 'oud', 'qanun', 'nay'],
    maqam: 'nahawand',
    sec: {
      I: `st 5:4~ 4:2~ 3:4~ 2:2~ | 3:2~ 2:2~ 1:8
        rq D..TT.D..T.. | D..TT.D..T..`,
      A: `rq D..TT.D..T.j | D..TTjD..T.j
        bs 1:3 5,:3 1:3 5,:3
        ou 1:3 1:1 5,:2 1:3 5,:3
        pd C?:24`,
      B: `+A
        tb D.kTT.D.kT.k | D.kTTkD.kT=T
        ch 1:1 3:1 5:1 5:3 4:2 3:1 2:3 | 1:1 2:1 3:1 4:3 3:2 2:1 1:3`,
      C: `+B
        st 5:6~ 4:3~ 3:3~ | 4:3~ 3:3~ 2:6~ | 3:6~ 4:3~ 3:3~ | 2:3~ 7,:3~ 1:6`,
      D: `+C
        ld r:9 5':1~ 4':1~ 3':1~ | 4':6~ r:6 | r:9 4':1~ 3':1~ 2':1~ | 1':6~ r:6
        tb DkkTTkDkkT=T | D=kTTkD=kT=T`,
      F: `rq D..D..TTTTTT
        tb D=TD=TT=TT=T
        bs 1:3 1:3 5,:3 7,:3`,
      K: `rq J.....J.....
        bs 1:6 1:6`,
      E: `rq D..TT.D..T.. | D...........
        bs 1:3 5,:3 5,:6 | 1:12
        st 3:3~ 2:3~ 1:3~ 7,:3~ | 1:12
        pd C:24`,
    },
  },
  {
    id: 'tn_chaabi',
    fr: 'Chaabi tunisien moderne',
    ar: 'شعبي تونسي',
    region: 'tunisie',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [90, 140, 114],
    src: 'oreille',
    about: 'Fazzani élargi avec batterie, synthé et cuivres. Version d’auteur.',
    prog: { ...fete, bass: 'basse_syn', strings: 'syn_brass', lead: 'org_rai', piano: 'syn_oriental' },
    ots: ['org_rai', 'mezoued', 'syn_oriental', 'accordeon'],
    maqam: 'kurd',
    sec: {
      I: `kt K...K...K...K.SS | Z...S...K.K.S...
        dt D.TTD.T.D.TTD.T. | D.TTD.T.D=TTD=T=
        ld 5:2 5:1 6:1 5:2 4:2 3:2 4:2 5:4 | 4:2 3:2 2:2 3:2 1:8
        bs 1:4 1:4 1:4 1:4 | 1:3 r:1 1:2 5,:2 1:4 5,:4`,
      A: `kt K.h.S.h.K.h.S.h.
        dt D.TTD.T.D.TTD.Tk | D.TTD.T.D.TTDkTk
        bs 1:3 r:1 1:2 5,:2 1:3 r:1 1:2 7,:2 | 1:3 r:1 1:2 5,:2 1:4 5,:4
        ch r:2 C.:1 C.:1 r:2 C.:2 r:2 C.:1 C.:1 r:2 C.:2
        pd C?:32`,
      B: `+A
        bn D...D.T.D...D.T.
        ou 1:1 1:1 5,:1 1:1 1:1 1:1 5,:2 1:1 1:1 5,:1 1:1 3:1 2:1 1:2
        kt K.hhS.hhK.hhS.hH`,
      C: `+B
        ld 5:2 5:1 6:1 5:2 4:2 3:2 4:2 5:4 | 4:2 4:1 5:1 4:2 3:2 2:2 3:2 4:4 | 3:2 3:1 4:1 3:2 2:2 1:2 2:2 3:4 | 2:2 1:2 7,:2 2:2 1:8
        cl ....X.......X...`,
      D: `+C
        dt DkTTDkT=DkTTDkT= | DkTTDkT=D=TTD=T=
        st 1:2. r:6 1:2. 1:2. r:4 | 7,:2. r:6 7,:2. 7,:2. r:4 | 6,:2. r:6 6,:2. 6,:2. r:4 | 5,:2. r:6 1:4 r:4
        pn r:14 5':1 6':1 | 5':4 r:12 | r:14 3':1 4':1 | 3':2 2':2 1':4 r:8`,
      F: `kt K.S.S.S.KKSSSSSS
        dt D=TTD=T=D=TTD=T=
        bs 1:2 1:2 1:2 1:2 5,:2 6,:2 7,:2 1:2`,
      K: `kt K...K...K.K.....
        dt D...D...D.D.....
        bs 1:4 1:4 1:2 1:2 r:4
        ch C.:4 C.:4 C.:2 C.:2 r:4`,
      E: `kt K.h.S.h.K.S.SSSS | Z...K...........
        dt D.TTD.T.D=TTD=T= | D...D...........
        bs 1:4 1:2 5,:2 1:4 5,:4 | 1:4 1:12
        ld 4:2 3:2 2:2 3:2 2:2 1:2 7,:4 | 1:4 1:12`,
    },
  },
];
export const LIBYE: Style[] = [
  {
    id: 'ly_chaabi',
    fr: 'Chaabi libyen',
    ar: 'شعبي ليبي',
    region: 'libye',
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [84, 150, 112],
    src: 'doc',
    about: 'Cellule « taka doum, taka doum » : le doum tombe à contretemps.',
    prog: { ...fete, lead: 'mezoued', chords: 'org_rai' },
    ots: ['mezoued', 'org_rai', 'oud', 'kamanja'],
    maqam: 'bayati',
    sec: {
      I: `cl X.X.X.X. | X.X.X.X.
        dt tkD.tkD. | tkD.tkD.
        ld 1:1 2:1 3:2 2:1 3:1 4:2 | 3:1 2:1 1:2 1:4`,
      A: `dt TKD.TKD. | TKD.TKDk
        bn ..D...D.
        bs r:2 1:2 r:2 1:2 | r:2 1:2 5,:2 1:2
        pd C?:32`,
      B: `+A
        dt TKDkTKDk | TKDkTKD=
        cl X.X.X.X.
        ou 1:1 1:1 1:2 5,:1 5,:1 1:2`,
      C: `+B
        ld 1:1 2:1 3:2 2:1 3:1 4:2 | 3:1 2:1 3:2 1:1 2:1 1:2 | 4:1 5:1 4:2 3:1 4:1 3:2 | 2:1 3:1 2:2 1:4`,
      D: `+C
        tl ..D...D.
        dt T=DkT=Dk | T=DkT=DS
        st r:2 1:1. 1:1. r:2 3:1. 2:1. | r:2 1:1. 1:1. r:2 1:2`,
      F: `dt T=D=T=D=
        bn D.D.D.D.
        bs 1:2 1:2 5,:2 7,:2`,
      K: `dt D...D...
        cl X...X...
        bs 1:4 1:4`,
      E: `dt TKD.TKD. | T=D=T=D= | D...D... | D.......
        bs r:2 1:2 r:2 1:2 | r:2 1:2 5,:2 5,:2 | 1:4 1:4 | 1:8
        ld 4:1 3:1 2:2 3:1 2:1 1:2 | 2:1 1:1 7,:2 1:4 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'ly_trabelsi',
    fr: 'Tripolitain ancien',
    ar: 'طرابلسي قديم',
    region: 'libye',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [60, 110, 80],
    src: 'metre',
    about: 'Chanson de Tripoli : deux grands appuis, taks légers au coeur du premier. Tempo documenté, frappes reconstituées.',
    prog: { ...malouf, chords: 'accordeon' },
    ots: ['oud', 'accordeon', 'kamanja', 'nay'],
    maqam: 'rast',
    sec: {
      I: `ou 1:2 1:2 2:2 3:2 4:4 3:4 | 2:2 3:2 2:2 1:2 1:8
        rq J...j.j.J...j.j. | J...j.j.J...R...`,
      A: `tb D..tktt.D...T... | D..tktt.D..kT.tk
        rq J.j.J.j.J.j.J.j.
        bs 1:6 5,:2 1:4 5,:4
        pd C?:32
        ou 1:2 1:2 5,:2 5,:2 1:4 5,:4`,
      B: `+A
        ch r:4 C.:2 C.:2 r:4 C.:4
        bn D.......D...T...`,
      C: `+B
        st 5:4~ 4:4~ 3:8~ | 4:4~ 3:4~ 2:8~ | 3:4~ 4:4~ 5:8~ | 4:2~ 3:2~ 2:4~ 1:8
        cl ....X.......X...`,
      D: `+C
        tb D.ktktT=D.tkT=tk | D.ktktT=D=tkT=T=
        ld r:8 3':2~ 4':2~ 3':4 | r:8 2':2~ 3':2~ 2':4 | r:8 5':2~ 4':2~ 5':4 | r:8 1':8`,
      F: `tb D.T=T=T.D=T=T=T=
        bs 1:4 1:4 5,:4 7,:4`,
      K: `tb D.......D.......
        bs 1:8 1:8
        ou 1:8 1:8`,
      E: `tb D..tktt.D...T... | D...............
        bs 1:6 5,:2 5,:8 | 1:16
        ou 3:2 2:2 1:2 2:2 1:4 7,:4 | 1,:16
        pd C:32`,
    },
  },
  {
    id: 'ly_marzqawi',
    fr: 'Marskawi',
    ar: 'مرسكاوي',
    region: 'libye',
    meter: '2/2',
    num: 2,
    beat: 960,
    steps: 16,
    bpm: [70, 120, 95],
    src: 'metre',
    about: 'Style né à Mourzouq, dans le Sud. Mètre et tempo documentés, frappes reconstituées.',
    prog: { ...fete, lead: 'accordeon', chords: 'org_rai' },
    ots: ['accordeon', 'mezoued', 'org_rai', 'syn_oriental'],
    maqam: 'bayati',
    sec: {
      I: `cl ....X.......X... | ....X.......X...
        ld 5:2 5:2 4:2 3:2 4:4 5:4 | 4:2 3:2 2:2 3:2 1:8`,
      A: `dt D...T.D.D...T.T. | D...T.D.D...TkT.
        bs 1:4 r:2 1:2 1:4 5,:4 | 1:4 r:2 1:2 7,:4 5,:4
        cl ....X.......X...
        pd C?:32`,
      B: `+A
        dt D..kT.D.D..kTkT. | D..kT.D.D..kT=T.
        bn D...T.D.D...T...
        ch r:4 C.:2 r:2 r:4 C.:2 C.:2`,
      C: `+B
        ld 5:2 5:2 4:2 3:2 4:4 5:4 | 4:2 4:2 3:2 2:2 3:4 4:4 | 3:2 3:2 2:2 1:2 2:4 3:4 | 2:2 1:2 7,:2 2:2 1:8
        ou 1:2 1:2 5,:2 1:2 1:2 1:2 5,:4`,
      D: `+C
        kt K...S.K.K...S...
        dt D.tkT.DkD.tkT=T= | D.tkT.DkD=T=T=T=
        st 1:4 r:4 1:2 1:2 r:4 | 7,:4 r:4 7,:2 7,:2 r:4`,
      F: `dt D=T=D=T=D=T=T=TS
        kt K.S.S.S.S.S.SSSS
        bs 1:4 1:4 5,:4 7,:4`,
      K: `dt D...D...D.......
        cl X...X...X.......
        bs 1:4 1:4 1:8`,
      E: `dt D...T.D.D...T.T. | D...D...D.......
        bs 1:4 r:2 1:2 5,:8 | 1:4 1:4 1:8
        ld 4:2 3:2 2:2 3:2 2:4 1:4 | 1:4 1:4 1:8`,
    },
  },
  {
    id: 'ly_malouf',
    fr: 'Malouf libyen : mrabba’',
    ar: 'مالوف ليبي مربع',
    region: 'libye',
    meter: '6/4',
    num: 6,
    beat: 480,
    steps: 12,
    bpm: [70, 140, 96],
    src: 'metre',
    about: 'Mesure à six temps, deux doums et deux taks. Placement reconstitué.',
    prog: malouf,
    ots: ['oud', 'kamanja', 'nay', 'choeur'],
    maqam: 'husayni',
    sec: {
      I: `nq D...D.T...T. | D...D.T...T.
        ou 1:4 2:2 3:4 4:2 | 3:2 2:4 1:6`,
      A: `nq D...D.T...T.
        bn D...D.T...T. | D...D.T.k.T.
        bs 1:4 1:2 5,:4 5,:2
        pd C?:24
        ou 1:4 1:2 5,:4 1:2`,
      B: `+A
        rq J.j.J.J.j.J.
        bk C:24
        ch r:4 3:2 4:4 3:2 | r:4 2:2 3:4 1:2`,
      C: `+B
        st 5:6~ 4:4~ 3:2~ | 4:6~ 3:4~ 2:2~ | 3:4~ 4:2~ 3:4~ 2:2~ | 1:12
        cl ....X.....X.`,
      D: `+C
        ld 5:6~ 4:4~ 3:2~ | 4:6~ 3:4~ 2:2~ | 3:4~ 4:2~ 3:4~ 2:2~ | 1:12
        tb D.k.D.T.k.T. | D.k.D.TkkkT=`,
      F: `bn D.D.T.T.T.T.
        rq J.J.J.JJJJJJ
        bs 1:4 1:4 5,:4`,
      K: `bn D.....D.....
        bs 1:6 1:6`,
      E: `nq D...D.T...T. | D...........
        bn D...D.T...T. | D...........
        bs 1:4 1:2 5,:6 | 1:12
        st 3:4~ 2:2~ 1:3~ 7,:3~ | 1:12
        bk C:24`,
    },
  },
  {
    id: 'ly_alaji',
    fr: 'Malouf libyen : alaji',
    ar: 'علاجي',
    region: 'libye',
    meter: '6/8',
    num: 2,
    beat: 720,
    steps: 6,
    bpm: [80, 150, 112],
    src: 'metre',
    about: 'Binaire rapide à six croches. Placement reconstitué.',
    prog: malouf,
    ots: ['kamanja', 'oud', 'mezoued', 'nay'],
    maqam: 'bayati',
    sec: {
      I: `bn D.TD.T | D.TD.T
        st 1:2~ 2:1~ 3:2~ 4:1~ | 3:2~ 2:1~ 1:3`,
      A: `bn D.TD.T | D.TDkT | D.TD.T | D.TDkT
        bs 1:3 5,:3
        ou 1:2 1:1 5,:2 1:1
        pd C?:24`,
      B: `+A
        dt D.TTkT | D.TTkT
        cl ..X..X
        rq J.jJ.j`,
      C: `+B
        st 5:2~ 4:1~ 3:3~ | 4:2~ 3:1~ 2:3~ | 3:2~ 4:1~ 3:2~ 2:1~ | 1:6`,
      D: `+C
        ld 5:1~ 6:1~ 5:1~ 4:3~ | 4:1~ 5:1~ 4:1~ 3:3~ | 3:1~ 4:1~ 3:1~ 2:3~ | 1:6
        dt DkTTkT | DkTT=T`,
      F: `bn D.TTTT
        dt D=TT=T
        bs 1:3 7,:3`,
      K: `bn D..D..
        bs 1:3 1:3`,
      E: `bn D.TD.T | D.TD.T | D..D.. | D.....
        bs 1:3 5,:3 | 1:3 5,:3 | 1:3 1:3 | 1:6
        st 4:2~ 3:1~ 2:3~ | 3:2~ 2:1~ 1:3~ | 1:3 1:3 | 1:6`,
    },
  },
  {
    id: 'ly_kaska',
    fr: 'Danse tripolitaine',
    ar: 'رقص شعبي ليبي',
    region: 'libye',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [90, 150, 118],
    src: 'oreille',
    about: 'Danse de groupe au tambour et à la zokra. Version d’auteur, à valider.',
    prog: { ...fete, lead: 'mezoued', chords: 'kamanja' },
    ots: ['mezoued', 'zurna', 'org_rai', 'kamanja'],
    maqam: 'husayni',
    sec: {
      I: `tl D...D.D.D...D... | D...D.D.D.D.TKTK
        ld 1:4 1:2 2:2 3:4 3:4 | 2:2 3:2 2:2 1:2 1:8`,
      A: `tl D...T.D.D.T.T... | D...T.D.D.T.TKTK
        cl ....X.......X...
        bs 1:4 r:2 1:2 1:4 5,:4
        pd C?:32`,
      B: `+A
        bn D...T.D.D.T.T...
        dt D.TkT.DkD.TkT.tk
        ou 1:2 1:2 5,:2 1:2 1:2 5,:2 5,:4`,
      C: `+B
        ld 1:2 1:2 2:2 3:2 4:2 3:2 2:4 | 3:2 3:2 2:2 1:2 2:4 1:4 | 4:2 4:2 5:2 4:2 3:2 4:2 3:4 | 2:2 3:2 2:2 1:2 1:8`,
      D: `+C
        cl X...X...X.X.X...
        dt DkT=T=DkDkT=T=tk
        ch 1:4 r:2 1:2 3:4 r:4 | 2:4 r:2 2:2 1:4 r:4`,
      F: `tl D.D.T.D.D.TKTKTK
        dt D=T=T=T=D=T=T=TS
        bs 1:4 1:4 5,:4 7,:4`,
      K: `tl D...D...D.......
        cl X...X...X.......
        bs 1:4 1:4 1:8`,
      E: `tl D...T.D.D.T.T... | D...D...D.......
        bs 1:4 r:2 1:2 1:4 5,:4 | 1:4 1:4 1:8
        ld 4:2 3:2 2:2 3:2 2:2 1:2 7,:4 | 1:4 1:4 1:8`,
    },
  },
  {
    id: 'ly_reggae',
    fr: 'Reggae libyen',
    ar: 'ريغي ليبي',
    region: 'libye',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [64, 110, 84],
    src: 'oreille',
    about: 'Le reggae chanté en Libye depuis les années 80 : contretemps d’orgue, basse ronde. Version d’auteur.',
    prog: { ...fete, bass: 'basse', lead: 'org_rotary', chords: 'org_rotary', piano: 'guitare', strings: 'cordes' },
    ots: ['org_rotary', 'violon', 'syn_oriental', 'accordeon'],
    maqam: 'kurd',
    sec: {
      I: `kt S.SSS.S.SS..KZ.. | h.h.h.h.K.h.h.h.
        ch r:16 | r:4 C.:2 r:2 r:4 C.:2 r:2
        bs r:16 | 1:3 r:1 1:2 5,:2 r:4 7,:2 1:2`,
      A: `kt h.h.h.h.K.hRh.h.
        ch r:4 C.:2 r:2 r:4 C.:2 r:2
        bs 1:3 r:1 1:2 5,:2 r:4 7,:2 1:2 | 1:3 r:1 1:2 3:2 r:4 5,:2 7,:2
        pd C?:32`,
      B: `+A
        pn r:4 C.:2 r:1 C.:1 r:4 C.:2 r:1 C.:1
        dt D...T.t.D...T.tk`,
      C: `+B
        ld 5:4 4:2 3:2 4:6 r:2 | 3:4 2:2 1:2 2:6 r:2 | 4:4 3:2 2:2 3:6 r:2 | 2:4 1:2 7,:2 1:8`,
      D: `+C
        st 5:8 4:8 | 3:8 2:8 | 4:8 3:8 | 2:8 1:8
        kt h.hgh.hgK.hRh.hH`,
      F: `kt S..S..S.SSSSK.Z.
        bs 1:4 5,:4 6,:4 7,:4`,
      K: `kt K...............
        ch C.:2 r:14
        bs 1:4 r:12`,
      E: `kt h.h.h.h.K.S.SSSS | Z...............
        ch r:4 C.:2 r:2 r:4 C.:2 r:2 | C:16
        bs 1:3 r:1 1:2 5,:2 r:4 5,:4 | 1:16`,
    },
  },
];
export const MAGHREB: Style[] = [
  {
    id: 'dz_rai',
    fr: 'Raï oranais',
    ar: 'راي وهراني',
    region: 'maghreb',
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [80, 130, 100],
    src: 'doc',
    about: 'Le doum suit aussitôt le tak ; synthé, accordéon et basse ronde.',
    prog: { ...fete, bass: 'basse_syn', lead: 'org_rai', chords: 'accordeon', piano: 'syn_brass', strings: 'cordes' },
    ots: ['org_rai', 'accordeon', 'syn_oriental', 'violon'],
    maqam: 'kurd',
    sec: {
      I: `kt K...K...K...K.SS | Z.......K...S.SS
        dt TD..T.D.TD..T.D. | TD..T.D.TD..T.D.
        ld 5:2 5:1 6:1 5:2 4:2 3:4 4:4 | 3:2 2:2 1:2 2:2 1:8
        bs 1:4 1:4 1:4 1:4 | 1:3 1:3 5,:2 1:4 5,:4`,
      A: `dt TD..T.D.TD..T.D.
        kt K...S..KK...S...
        cl ....X.......X...
        bs 1:3 1:3 5,:2 1:4 7,:2 5,:2
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 r:2 C.:2
        pd C?:32`,
      B: `+A
        bn .D....D..D....D.
        kt K.h.S.hKK.h.S.hg
        ou 1:1 5,:1 1:2 5,:1 5,:1 1:2 1:1 5,:1 1:2 5,:4`,
      C: `+B
        ld 5:2 5:1 6:1 5:2 4:2 3:4 4:4 | 4:2 4:1 5:1 4:2 3:2 2:4 3:4 | 3:2 3:1 4:1 3:2 2:2 1:4 2:4 | 2:2 1:2 7,:2 2:2 1:8
        st 5:16 | 4:16 | 3:16 | 2:8 1:8`,
      D: `+C
        kt K.hhS.hKK.hhS.SS
        pn r:4 1:1. 1:1. r:6 1:2. r:2 | r:4 7,:1. 7,:1. r:6 7,:2. r:2 | r:4 6,:1. 6,:1. r:6 6,:2. r:2 | r:4 5,:1. 5,:1. r:2 7,:2. 1:4 r:2`,
      F: `kt K.S.S.SSKKSSSSSS
        dt TD.TT.DTTD=TT=T=
        bs 1:3 1:3 5,:2 6,:4 7,:4`,
      K: `kt K...K...K.......
        ch C.:4 C.:4 C:8
        bs 1:4 1:4 1:8`,
      E: `kt K.h.S.h.K.S.SSSS | Z...............
        dt TD..T.D.TD=TT=T= | D...............
        bs 1:3 1:3 5,:2 7,:4 5,:4 | 1:16
        ld 4:2 3:2 2:2 3:2 2:2 1:2 7,:4 | 1:16`,
    },
  },
  {
    id: 'dz_chaabi',
    fr: 'Chaabi algérois',
    ar: 'شعبي جزائري',
    region: 'maghreb',
    meter: '6/8',
    num: 2,
    beat: 720,
    steps: 6,
    bpm: [76, 150, 108],
    src: 'doc',
    about: 'Berwali à six croches : le doum tombe sur la cinquième.',
    prog: { ...malouf, oud: 'guitare', chords: 'guitare', lead: 'kamanja', bass: 'basse', piano: 'droit' },
    ots: ['kamanja', 'guitare', 'accordeon', 'droit'],
    maqam: 'hijaz',
    sec: {
      I: `ou 1:1 3:1 5:1 4:1 3:1 2:1 | 3:1 2:1 1:1 7,:1 1:2
        rq T.jT.j | T.jT.j`,
      A: `tb TKTKD. | TKTKD. | TKTKD. | TKTKDk
        rq T.jT.j
        bs 1:3 r:1 5,:2 | 1:3 r:1 1:2
        ou 1:1 1:1 5,:1 1:1 5,:2
        pd C?:24`,
      B: `+A
        cl X..X..
        ch C/:2 C/:1 C/:2 C/:1
        tb TkTkDk | TkTkD= | TkTkDk | T=TkDk`,
      C: `+B
        st 5:3~ 4:3~ | 3:2~ 4:1~ 3:2~ 2:1~ | 3:3~ 2:3~ | 1:6`,
      D: `+C
        ld 5:1 6:1 5:1 4:1 3:1 4:1 | 3:1 4:1 3:1 2:1 1:1 2:1 | 3:1 2:1 3:1 4:1 3:1 2:1 | 1:6
        pn 1:1 5:1 8:1 5:1 3:1 5:1
        tb T=TkDk | T=TkD= | T=TkDk | T=T=DS`,
      F: `tb T=T=T=
        rq JJJJJJ
        bs 1:3 7,:3`,
      K: `tb D..D..
        rq J..J..
        bs 1:3 1:3`,
      E: `tb TKTKD. | TKTKD. | D..D.. | D.....
        rq T.jT.j | T.jT.j | J..J.. | J.....
        bs 1:3 r:1 5,:2 | 1:3 r:1 5,:2 | 1:3 1:3 | 1:6
        ou 4:1 3:1 2:1 3:1 2:1 1:1 | 2:1 1:1 7,:1 2:1 1:2 | 1:3 1:3 | 1:6`,
    },
  },
  {
    id: 'dz_allaoui',
    fr: 'Allaoui',
    ar: 'علاوي',
    region: 'maghreb',
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [84, 140, 108],
    src: 'doc',
    about: 'Danse des épaules de l’Ouest algérien.',
    prog: { ...fete, lead: 'zurna' },
    ots: ['zurna', 'org_rai', 'mezoued', 'nay'],
    maqam: 'bayati',
    sec: {
      I: `bn D..T..T. | D..T..T.
        ld 1:3 2:3 3:2 | 2:3 1:5`,
      A: `dt D.DT.DT.
        bn D..T..T.
        bs 1:2 1:3 1:1 5,:2
        pd C?:32`,
      B: `+A
        dt D.DTkDTk | D.DTkDT=
        cl X..X..X.
        ou 1:2 1:1 5,:2 1:1 5,:2`,
      C: `+B
        ld 1:1 2:1 3:1 2:3 1:2 | 3:1 4:1 3:1 2:3 3:2 | 4:1 3:1 4:1 5:3 4:2 | 3:1 2:1 3:1 1:5`,
      D: `+C
        tl D.DT.DT.
        dt DkDTkDT= | D=DTkDTS`,
      F: `dt D=D=D=TS
        bn D.D.D.TT
        bs 1:2 1:2 5,:2 7,:2`,
      K: `bn D..D..D.
        cl X..X..X.
        bs 1:3 1:3 1:2`,
      E: `dt D.DT.DT. | D.DT.DT. | D..D..D. | D.......
        bs 1:2 1:3 1:1 5,:2 | 1:2 1:3 1:1 5,:2 | 1:3 1:3 1:2 | 1:8
        ld 4:1 3:1 2:1 3:3 2:2 | 1:1 2:1 1:1 7,:3 2:2 | 1:3 1:3 1:2 | 1:8`,
    },
  },
];

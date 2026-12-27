import type { Style } from '../compile.ts';
const fete = {
  bass: 'basse',
  oud: 'oud',
  strings: 'kamanja',
  pads: 'pad_chaud',
  lead: 'mezoued',
  chords: 'org_chaabi',
  piano: 'org_rai',
  back: 'bourdon',
};
/* Libye : la cellule « taka doum » du chaabi, publiée dans un cours en ligne. Le fazzani libyen est dans recettes.ts.
   Les rythmes tripolitains, le marskawi et le malouf libyen attendent une notation lisible : une thèse de l'université du Soudan sur les percussions
   de Tripoli en note la plupart (repository.sustech.edu/handle/123456789/25910), mais ce dépôt ne répondait pas le 27 décembre 2026. */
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
];
/** Grooves propres à des morceaux du répertoire : ils n’apparaissent pas dans la bibliothèque des rythmes. */
export const SCENE: Style[] = [
  {
    id: 'scene_rai',
    fr: 'Raï',
    ar: 'راي',
    region: 'perso',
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
];

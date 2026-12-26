import type { Style } from '../compile.ts';
const tarab = {
    bass: 'contrebasse',
    oud: 'oud',
    strings: 'firqa',
    pads: 'cordes',
    lead: 'nay',
    chords: 'qanun',
    piano: 'accordeon',
    back: 'bourdon',
  },
  L = 'levant' as const;
/* Rythmes orientaux et levantins. Frappes de base : MaqamWorld, Frishkopf 2009 (université d'Alberta), Jas's Middle Eastern Rhythm List, via la bibliothèque de Mizan. */
export const LEVANT: Style[] = [
  {
    id: 'maqsum',
    fr: 'Maqsum',
    ar: 'مقسوم',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 140, 96],
    src: 'doc',
    about: 'Le rythme le plus joué de la chanson orientale.',
    prog: tarab,
    ots: ['violon', 'oud', 'org_cairo', 'nay'],
    maqam: 'nahawand',
    sec: {
      I: `tb D...D...D.T=TkT= | D.T...T.D...T.tk
        rq j.j.j.j.j.j.J.j.
        bs r:16 | 1:4 r:4 1:4 5,:4
        st 5:2 5:2 4:2 5:2 6:2 5:2 4:2 3:2 | 4:2 3:2 2:4 1:8
        ou 5:2 5:2 4:2 5:2 6:2 5:2 4:2 3:2 | 4:2 3:2 2:4 1:4 1,:4`,
      A: `tb D.T...T.D...T.tk | D.T...T.D.tkT... | D.T...T.D...T.tk | D.T.tkT.D.tkT.tk
        rq j.i.J.i.j.i.J.ij
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:4 r:2 5,:2 1:6 r:2 | 1:4 r:2 5,:2 1:4 5,:4 | 1:4 3:2 2:2 1:4 5,:4
        pd C?:16
        ch r:32 | r:32
        ou r:48 | r:4 3:2 2:2 1:4 5,:2 1:2`,
      B: `+A
        tb D.T.tkT.D.tkT.tk | D.T.tkT.D.tkTkT. | D.T.tkT.D.tkT.tk | D.T.tkTkD.T=Tktk
        ch r:2 C.:2 r:2 C.:2 r:4 C.:2 r:2 | r:2 C.:2 r:2 C.:2 r:4 C.:2 C.:2
        ou 1:2 1,:2 r:2 1:2 5,:2 1:2 1,:2 1:2 | 1:2 1,:2 r:2 1:2 5,:2 5,:2 1:4 | 1:2 1,:2 r:2 1:2 5,:2 1:2 1,:2 1:2 | 1:2 3:2 2:2 1:2 5,:2 5,:2 1:4
        st r:48 | r:4 5:2 4:2 3:2 2:2 1:4`,
      C: `+B
        rq J.j.JjJ.J.j.Jjj=
        st 1:12 2:2 3:2 | 4:8 3:4 2:4 | 3:12 2:2 1:2 | 2:4 3:2 2:2 1:8
        pd C?:16
        ld r:32 | r:16 | r:8 5:2 4:2 3:2 2:2`,
      D: `+C
        tb D.Tktk T=D.tkTktk | D.TktkTkD.T=T=tk | D.TktkT=D.tkTktk | D.T=TkT=D=T=TkT=
        do D.......D....... | D.......D...T...
        sg O...X.x.O...X.x.
        st 5:2 5:2 4:2 5:2 6:2 5:2 4:2 3:2 | 4:4 3:2 2:2 3:8 | 5:2 5:2 4:2 5:2 6:2 5:2 4:2 3:2 | 4:2 3:2 2:4 1:8
        ld r:24 5:2 4:2 3:2 2:2 | r:24 5':2~ 4':2~ 3':2~ 1':2`,
      F: `tb D.T=TkT=D=TkT=T=
        rq J.j.J.j.JjJjR...
        bs 1:4 r:4 1:2 3:2 2:2 1:2`,
      F3: `tb DkT=DkT=T=T=T=TS
        do D...D...D.D.D.D.
        rq J.j.J.j.R.......
        bs 1:4 1:4 5,:2 6,:2 7,:2 1:2`,
      K: `tb D...D...D.D.D...
        rq J...J...J.J.J...
        bs 1:2 r:2 1:2 r:2 1:2 1:2 1:2 r:2
        st 1:2 r:2 1:2 r:2 1:2 1:2 1:2 r:2
        ou 1:2 r:2 1:2 r:2 1:2 1:2 1:2 r:2`,
      E: `tb D.T.tkT.D.tkT=T= | D.T.D...........
        rq J.j.J.j.J.j.JjJj | J...J...........
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:4 1:12
        st 5:2 4:2 3:2 4:2 3:2 2:2 1:2 2:2 | 1:2 r:2 1:12
        ou 5:2 4:2 3:2 4:2 3:2 2:2 1:2 2:2 | 1:4 1,:12
        pd C:16 | C:16`,
    },
  },
  {
    id: 'baladi',
    fr: 'Baladi',
    ar: 'بلدي',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 130, 90],
    src: 'doc',
    about: 'Deux doums d’entrée, assise lourde.',
    prog: { ...tarab, chords: 'accordeon', lead: 'org_cairo', piano: 'qanun' },
    ots: ['accordeon', 'org_cairo', 'oud', 'mizmar'],
    maqam: 'bayati',
    sec: {
      I: `tl D.D...T.D...T... | D.D...T.D...TKTK
        tb D.D...T.D...T... | D.D.tkT.D.T=TkT=
        ch 1:4 1:2 2:2 3:4 4:4 | 5:2 4:2 3:2 2:2 1:8
        bs 1:2 1:4 r:2 1:4 5,:4 | 1:2 1:4 r:2 1:4 5,:4`,
      A: `tb D.D...T.D...T.tk | D.D...T.D.tkT... | D.D...T.D...T.tk | D.D.tkT.D.tkTktk
        rq J.i.j.J.j.i.J.i.
        bs 1:2 1:4 r:2 1:4 5,:4 | 1:2 1:4 r:2 1:4 r:4 | 1:2 1:4 r:2 1:4 5,:4 | 1:2 1:2 7,:2 6,:2 5,:4 5,:4
        pd C?:16`,
      B: `+A
        tb D.D.tkT.D.tkT.tk | D.D.tkT.D.tkTkT. | D.D.tkT.D.tkT.tk | D.D.tkTkD.T=Tktk
        do D.D.....D.......
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 C.:2 r:2
        ou 1:2 1:2 r:2 5,:2 1:4 5,:2 5,:2 | 1:2 1:2 r:2 5,:2 1:4 1,:4`,
      C: `+B
        tl D.D...T.D...T...
        st r:16 | r:8 5:2 4:2 3:2 2:2 | r:16 | r:4 4:2 3:2 2:2 3:2 2:2 1:2
        ld 1:6 2:2 3:4 2:4 | 3:4 2:2 1:2 1:8 | 4:6 3:2 2:4 3:4 | 2:4 1:2 7,:2 1:8`,
      D: `+C
        tb D.DktkT=D.tkTktk | D.DktkTkD.T=T=tk
        sg O.o.X.x.O.o.X.x.
        st 1:2 1:2 2:2 3:2 4:4 3:2 2:2 | 3:2 3:2 2:2 1:2 2:8 | 4:2 4:2 5:2 4:2 3:4 2:2 1:2 | 2:2 3:2 2:2 1:2 1:8
        ld r:28 3':2 2':2 | r:24 5':2 4':2 3':2 2':2`,
      F: `tb D.D=T=T=D=TkT=TS
        tl D.D.....D.D.TKTK
        bs 1:2 1:6 1:2 5,:2 6,:2 7,:2`,
      K: `tb D...D...D.......
        tl D...D...D.......
        bs 1:2 r:2 1:2 r:2 1:4 r:4
        ch C.:2 r:2 C.:2 r:2 C:4 r:4`,
      E: `tb D.D.tkT.D.T=T=T= | D.D.D...........
        tl D.D...T.D...T... | D.D.D...........
        bs 1:2 1:4 r:2 1:4 5,:4 | 1:2 1:2 1:12
        ch 5:2 4:2 3:2 2:2 3:2 2:2 1:2 7,:2 | 1:2 1:2 C:12`,
    },
  },
  {
    id: 'saidi',
    fr: 'Saidi',
    ar: 'صعيدي',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [80, 130, 104],
    src: 'doc',
    about: 'Deux doums au centre de la mesure, venu de Haute-Égypte.',
    prog: { ...tarab, lead: 'mizmar', chords: 'org_chaabi', strings: 'kamanja' },
    ots: ['mizmar', 'org_chaabi', 'kamanja', 'accordeon'],
    maqam: 'bayati',
    sec: {
      I: `tl D.......D.D.D.D. | D.T...D.D...T...
        ld 1:2 1:1 2:1 3:2 2:2 1:4 1:4 | 1:2 1:1 2:1 3:2 4:2 3:2 2:2 1:4
        bs r:16 | 1:4 r:2 1:2 1:4 5,:4`,
      A: `tb D.T...D.D...T.tk | D.T...D.D.tkT... | D.T...D.D...T.tk | D.Tktk D.D.tkT.tk
        tl D.....D.D.......
        rq J.i.j.J.J.i.j.i.
        bs 1:4 r:2 1:2 1:4 5,:4 | 1:4 r:2 1:2 1:4 r:4 | 1:4 r:2 1:2 1:4 5,:4 | 1:4 r:2 1:2 2:2 1:2 5,:4
        pd C?:16`,
      B: `+A
        tb D.Tk..D.D.tkT.tk | D.Tk..D.D.tkTkT. | D.Tk..D.D.tkT.tk | D.TktkD.D.T=Tktk
        tl D.T...D.D...T...
        ch r:2 C.:2 r:4 r:2 C.:2 C.:2 r:2
        ou 1:2 5,:2 r:2 1:2 1:2 5,:2 5,:4 | 1:2 5,:2 r:2 1:2 1:4 1,:4`,
      C: `+B
        cl ....X.......X...
        ld 1:2 1:1 2:1 3:2 2:2 1:4 r:4 | 1:2 1:1 2:1 3:2 4:2 3:4 r:4 | 4:2 4:1 3:1 2:2 3:2 4:4 r:4 | 3:2 2:1 3:1 2:2 1:2 1:4 r:4`,
      D: `+C
        tb D.TktkD.DkT=Tktk | D.TktkD.D=TkT=tk
        sg O...X...O...X.x.
        st 1:4 r:2 1:2 1:4 r:4 | 3:4 r:2 3:2 3:4 r:4 | 4:4 r:2 4:2 4:4 r:4 | 2:4 r:2 2:2 1:4 r:4
        ld 1:1 1:1 1:1 2:1 3:1 3:1 2:1 1:1 2:1 2:1 1:1 2:1 1:4 | 1:1 1:1 1:1 2:1 3:1 4:1 5:1 4:1 3:2 2:2 3:4 | 4:1 4:1 4:1 3:1 2:1 3:1 4:1 5:1 4:2 3:2 4:4 | 3:1 3:1 2:1 3:1 2:1 1:1 2:1 3:1 2:2 1:2 1:4`,
      F: `tb D.T=T=D.D=T=T=TS
        tl D.....D.D.D.D.D.
        bs 1:4 r:2 1:2 1:2 1:2 5,:2 7,:2`,
      K: `tl D.....D.D.......
        tb D.T...D.D.......
        bs 1:4 r:2 1:2 1:4 r:4
        ld 1:4 r:2 1:2 1:4 r:4`,
      E: `tl D.T...D.D...T... | D.....D.D.......
        tb D.T.tkD.D.T=T=T= | D.....D.D.......
        bs 1:4 r:2 1:2 1:4 5,:4 | 1:4 r:2 1:2 1:8
        ld 4:2 3:1 4:1 3:2 2:2 1:2 2:1 3:1 2:2 1:2 | 1:4 r:2 1:2 1:8`,
    },
  },
  {
    id: 'malfouf',
    fr: 'Malfouf',
    ar: 'ملفوف',
    region: L,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [80, 170, 116],
    src: 'doc',
    about: 'Cycle court en 3 + 3 + 2 : entrées, passages, danse.',
    prog: { ...tarab, lead: 'violon', chords: 'qanun' },
    ots: ['violon', 'qanun', 'org_cairo', 'nay'],
    maqam: 'hijaz',
    sec: {
      I: `tb D..T..T. | D..T..T. | D..T..T. | DkT=TkT=
        st 1:1 2:1 3:1 4:1 5:2 4:2 | 3:1 4:1 3:1 2:1 3:4 | 1:1 2:1 3:1 4:1 5:2 4:2 | 3:2 2:2 1:4
        bs 1:3 5,:3 5,:2 | 1:3 5,:3 1:2 | 1:3 5,:3 5,:2 | 1:4 1:4`,
      A: `tb D..T..T. | D..T..Tk | D..T..T. | D.kT.kTk
        rq j.iJ.iJ.
        bs 1:3 5,:3 5,:2 | 1:3 5,:3 1:2 | 1:3 5,:3 5,:2 | 1:3 3:3 2:2
        pd C?:32`,
      B: `+A
        tb D.kT.kT. | D.kT.kTk | D.kT.kT. | DkkT=kTk
        ch r:3 C.:3 C.:2
        ou 1:1 1:1 1:1 5,:1 5,:1 5,:1 1:2 | 1:1 1:1 1:1 5,:1 5,:1 5,:1 1,:2`,
      C: `+B
        rq J.jJ.jJ=
        st 1:6 2:2 | 3:8 | 4:6 3:2 | 2:3 1:5
        ld r:16 | r:8 | r:4 5:1 4:1 3:1 2:1`,
      D: `+C
        tb DkkTktT= | DktT=kT= | DkkTktT= | D=kT=kTS
        do D..D....
        sg O..X..X.
        st 1:1 1:1 2:1 3:1 3:1 2:1 3:1 4:1 | 5:3 4:3 3:2 | 4:1 4:1 3:1 2:1 3:1 2:1 1:1 2:1 | 3:3 2:3 1:2`,
      F: `tb D=T=T=TS
        bs 1:3 1:3 5,:2`,
      K: `tb D..D..D.
        rq J..J..J.
        bs 1:3 1:3 1:2
        st 1:3 1:3 1:2`,
      E: `tb D..T..T. | DkT=T=T= | D..D..D. | D.......
        bs 1:3 5,:3 5,:2 | 1:3 5,:3 5,:2 | 1:3 1:3 1:2 | 1:8
        st 5:2 4:2 3:2 2:2 | 3:2 2:2 1:4 | 1:3 1:3 1:2 | 1:8`,
    },
  },
  {
    id: 'wahda',
    fr: 'Wahda',
    ar: 'وحدة',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [48, 100, 72],
    src: 'doc',
    about: 'Un seul doum : la voix et l’oud respirent.',
    prog: tarab,
    ots: ['oud', 'nay', 'violon', 'qanun'],
    maqam: 'rast',
    sec: {
      I: `rq J...j...J...j... | J...j...J.j.R...
        ch 1:1 2:1 3:1 4:1 5:4% 4:2 3:2 4:4% | 3:1 4:1 3:1 2:1 1:4% 2:2 1:2 1:4%
        bs 1:12 r:4 | 5,:8 5,:8`,
      A: `tb D.....T.....T... | D.....T...tkT... | D.....T.....T... | D..kt.T..ktkT.tk
        rq J.i.i.J.i.i.J.i.
        bs 1:10 r:2 5,:4 | 1:6 r:2 5,:4 r:4 | 1:10 r:2 g,:4 | 1:4 2:4 1:4 5,:4
        pd C?:32
        ou r:48 | r:8 5,:2 7,:2 1:4`,
      B: `+A
        tb D..kt.T..ktkT.tk | D..kt.T..ktkT... | D..kt.T..ktkT.tk | D..ktkT=.ktkT=tk
        ch r:8 1:1 3:1 5:1 3:1 5:4 | r:8 4:1 3:1 2:1 3:1 1:4 | r:8 1:1 3:1 5:1 6:1 5:4 | r:4 5:2 4:2 3:2 2:2 1:4
        ou 1:4 1,:2 1:2 5,:4 5,:2 1:2 | 1:4 1,:2 1:2 5,:4 r:4`,
      C: `+B
        st 5:10 4:2 3:2 4:2 | 3:12 2:4 | 4:10 3:2 2:2 3:2 | 2:6 1:10
        df D...........T...`,
      D: `+C
        tb D..ktkT.tktkT=tk | D..ktkT.t=tkT=T= | D..ktkT.tktkT=tk | D..kT=T=tktkT=T=
        ld r:8 5':3~ 4':1~ 3':4 | r:8 4':3~ 3':1~ 2':4 | r:8 5':3~ 6':1~ 5':4 | r:4 4':2~ 3':2~ 2':2~ 3':2~ 1':4
        st 1:4 2:2 3:2 4:6 3:2 | 5:8 4:4 3:4 | 4:4 3:2 4:2 5:6 4:2 | 3:4 2:4 1:8`,
      F: `tb D..kT=T.T=T=TkT=
        rq J.j.J.j.J.j.R...
        bs 1:6 r:2 5,:2 6,:2 7,:2 1:2`,
      K: `tb D...............
        rq J...............
        bs 1:12 r:4
        ch C/:12 r:4`,
      E: `tb D.....T...tkT... | D...............
        rq J.i.i.J.i.i.J.i. | J...............
        bs 1:8 5,:8 | 1:16
        ch 5:2 4:2 3:2 2:2 3:2 2:2 1:4 | C/:16
        st 3:8 2:8 | 1:16
        pd C:16 | C:16`,
    },
  },
  {
    id: 'wahda_kebira',
    fr: 'Wahda Kebira',
    ar: 'وحدة كبيرة',
    region: L,
    meter: '8/4',
    num: 8,
    beat: 480,
    steps: 32,
    bpm: [56, 104, 76],
    src: 'doc',
    about: 'Cycle de huit temps du grand répertoire vocal.',
    prog: tarab,
    ots: ['violon', 'nay', 'oud', 'qanun'],
    maqam: 'rast',
    sec: {
      I: `rq J...j...J...j...J...j...J...R...
        st 1:4 2:2 3:2 4:4 5:4 4:4 3:4 2:4 1:4
        ou 1:4 2:2 3:2 4:4 5:4 4:4 3:4 2:4 1:4
        bs 1:16 5,:8 5,:8`,
      A: `tb D.....T.....T...D.......T....... | D.....T....tT.tkD.....tkT.....tk
        rq J.i.i.J.i.i.J.i.J.i.i.i.J.i.i.i.
        bs 1:10 r:2 5,:4 1:8 5,:8 | 1:10 r:2 5,:4 1:4 2:4 1:4 5,:4
        pd C?:32`,
      B: `+A
        tb D..kt.T..ktkT.tkD..kt.tkT.tkt.tk | D..kt.T..ktkT.tkD..ktktkT.t=T.tk
        ch r:12 1:1 3:1 5:1 3:1 5:4 r:4 4:2 3:2 2:4 | r:12 3:1 4:1 5:1 6:1 5:4 4:2 3:2 2:4 1:4
        ou 1:4 1,:2 1:2 5,:4 5,:4 1:4 1,:4 5,:4 5,:4`,
      C: `+B
        df D...........T...D.......T.......
        st 5:12 4:2 3:2 4:8 3:4 2:4 | 3:12 4:2 3:2 2:8 1:8`,
      D: `+C
        tb D..ktkT.tktkT=tkD..kt=tkT.tkT=tk | D..ktkT.t=tkT=T=D..kT=T=T.t=T=T=
        ld r:8 5':3~ 4':1~ 3':4 r:8 4':2~ 3':2~ 2':4 | r:8 3':3~ 4':1~ 5':4 4':4~ 3':4~ 2':4~ 1':4`,
      F: `tb D..kt.T..ktkT.tkD.T=TkT=T=T=T=T=
        bs 1:10 r:2 5,:4 1:4 7,:4 6,:4 5,:4`,
      K: `tb D...............D...............
        bs 1:12 r:4 1:12 r:4
        st 1:12 r:4 5:12 r:4`,
      E: `tb D..kt.T..ktkT.tkD...............
        rq J.i.i.J.i.i.J.i.J...............
        bs 1:10 r:2 5,:4 1:16
        st 3:4 2:4 1:2 7,:2 1:4 1:16
        pd C:32`,
    },
  },
  {
    id: 'ayoub',
    fr: 'Ayoub',
    ar: 'أيوب',
    region: L,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [76, 160, 104],
    src: 'doc',
    about: 'Pulsation du zar, ronde et continue.',
    prog: { ...tarab, lead: 'nay' },
    ots: ['nay', 'mizmar', 'oud', 'org_cairo'],
    maqam: 'bayati',
    sec: {
      I: `df D...D... | D...D.T. | D..KD.T. | D..KD.T.
        ld 1:8~ | 1:4~ 2:2~ 1:2 | 3:6~ 2:2~ | 1:8
        bs r:16 | 1:3 1:1 1:4 | 1:3 1:1 1:4`,
      A: `tb D..KD.T. | D..KD.Tk | D..KD.T. | D.kKD.Tk
        df D..kD.T.
        bs 1:3 5,:1 1:2 5,:2 | 1:3 5,:1 1:4 | 1:3 5,:1 1:2 5,:2 | 1:3 7,:1 1:2 5,:2
        pd C?:32`,
      B: `+A
        tb D.kKD.Tk | D.kKD.T= | D.kKD.Tk | DkkKD=Tk
        rq J.jJJ.J.
        ou 1:1 1:1 1:1 5,:1 1:2 5,:2 | 1:1 1:1 1:1 5,:1 1:2 1,:2`,
      C: `+B
        cl ....X...
        ld 1:3~ 2:1~ 3:4 | 2:3~ 3:1~ 2:4 | 1:3~ 2:1~ 3:2~ 4:2~ | 3:2~ 2:2~ 1:4`,
      D: `+C
        tb DkkKDkT= | DkkKD=TS
        do D...D...
        st 1:3 1:1 1:2 r:2 | 2:3 2:1 2:2 r:2 | 3:3 3:1 3:2 4:2 | 3:2 2:2 1:2 r:2`,
      F: `tb D=TkD=TS
        bs 1:3 5,:1 1:2 7,:2`,
      K: `tb D...D...
        df D...D...
        bs 1:3 r:1 1:3 r:1`,
      E: `tb D..KD.T. | D=TkD=T= | D...D... | D.......
        bs 1:3 5,:1 1:2 5,:2 | 1:3 5,:1 1:2 5,:2 | 1:4 1:4 | 1:8
        ld 4:2~ 3:2~ 2:4 | 3:2~ 2:2~ 1:4 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'masmoudi',
    fr: 'Masmoudi Kebir',
    ar: 'مصمودي كبير',
    region: L,
    meter: '8/4',
    num: 8,
    beat: 480,
    steps: 32,
    bpm: [66, 130, 92],
    src: 'doc',
    about: 'Huit temps majestueux des mouachahat et du dawr.',
    prog: tarab,
    ots: ['violon', 'qanun', 'nay', 'oud'],
    maqam: 'hijaz',
    sec: {
      I: `df D...D.......T...D.......T...T...
        st 1:4 1:4 2:2 3:2 4:4 3:4 2:4 1:8
        bs 1:4 1:8 r:4 1:8 5,:8`,
      A: `tb D...D.......T...D.......T...T... | D...D...tk..T...D.....tkT...T.tk
        rq J.i.J.i.i.i.J.i.J.i.i.i.J.i.J.i.
        bs 1:4 1:6 r:2 5,:4 1:8 5,:4 5,:4 | 1:4 1:6 r:2 5,:4 1:4 7,:4 6,:4 5,:4
        pd C?:32`,
      B: `+A
        tb D...D...tktkT...D...tktkT...T.tk | D...D...tktkT.tkD...tktkT.tkT.tk
        df D...D.......T...D.......T...T...
        ch r:8 1:2 2:2 3:4 r:8 4:2 3:2 2:4 | r:8 3:2 4:2 5:4 4:4 3:4 2:4 1:4
        ou 1:4 1:4 1,:4 5,:4 1:4 1,:4 5,:4 5,:4`,
      C: `+B
        st 1:8 2:4 3:4 4:8 3:8 | 2:8 3:4 2:4 1:16`,
      D: `+C
        tb D.tkD.tktktkT.tkD.tktktkT=tkT=tk | D.tkD=tkT=tkT.tkD=T=TktkT=T=T=tk
        do D...D...........D...............
        ld r:16 5':4~ 4':4~ 3':4~ 2':4 | r:16 3':2~ 4':2~ 3':4~ 2':4~ 1':4`,
      F: `tb D...D...T=T=T.tkD=T=T=T=TkT=T=TS
        bs 1:4 1:8 5,:4 1:4 7,:4 6,:4 5,:4`,
      K: `df D...D.......D...D...............
        tb D...D.......D...D...............
        bs 1:4 1:8 1:4 1:12 r:4
        st 1:4 1:8 1:4 1:12 r:4`,
      E: `tb D...D...tktkT...D...............
        rq J.i.J.i.i.i.J.i.J...............
        bs 1:4 1:6 r:2 5,:4 1:16
        st 4:4 3:4 2:4 1:4 1:16
        pd C:32`,
    },
  },
  {
    id: 'masmoudi_saghir',
    fr: 'Masmoudi Saghir',
    ar: 'مصمودي صغير',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [56, 100, 72],
    src: 'doc',
    about: 'Même squelette que le baladi, joué plus lent dans la chanson classique.',
    prog: tarab,
    ots: ['violon', 'oud', 'nay', 'qanun'],
    maqam: 'nahawand',
    sec: {
      I: `rq J...J...J...R...
        ou 1:2 2:2 3:2 4:2 5:4 4:4 | 3:4 2:4 1:8
        st 1:2 2:2 3:2 4:2 5:4 4:4 | 3:4 2:4 1:8`,
      A: `tb D.D...T.D...T... | D.D...T.D.tkT.tk
        rq J.J.i.J.j.i.J.i.
        bs 1:2 1:6 1:4 5,:4 | 1:2 1:6 5,:4 r:4
        pd C?:32`,
      B: `+A
        tb D.D.tkT.D.tkT.tk | D.D.tkT.D.tkT=tk
        ch r:8 3:2 2:2 1:4 | r:8 4:2 3:2 2:4 | r:8 5:2 4:2 3:4 | r:8 2:2 3:2 1:4
        ou 1:2 1:2 1,:4 1:4 5,:4 | 1:2 1:2 1,:4 5,:4 5,:4`,
      C: `+B
        st 5:8 4:8 | 3:8 2:8 | 4:8 3:8 | 2:8 1:8
        df D.D.....D...T...`,
      D: `+C
        tb D.DktkT=D.tkT=tk | D.DktkTkD=tkT=T=
        ld r:8 5':2~ 4':2~ 3':4 | r:8 4':2~ 3':2~ 2':4 | r:8 3':2~ 4':2~ 5':4 | r:4 4':2~ 3':2~ 2':4~ 1':4`,
      F: `tb D.D=T=T.D=T=TkT=
        bs 1:2 1:6 5,:2 6,:2 7,:2 1:2`,
      K: `tb D.D.............
        rq J.J.............
        bs 1:2 1:10 r:4
        st 1:2 1:10 r:4`,
      E: `tb D.D...T.D.tkT... | D...............
        rq J.J.i.J.j.i.J.i. | J...............
        bs 1:2 1:6 5,:8 | 1:16
        st 3:4 2:4 1:4 7,:4 | 1:16
        pd C:16 | C:16`,
    },
  },
  {
    id: 'karachi',
    fr: 'Karachi',
    ar: 'كراتشي',
    region: L,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [80, 160, 116],
    src: 'doc',
    about: 'Rythme inversé : le tak ouvre, le doum ferme.',
    prog: { ...tarab, chords: 'org_cairo', lead: 'accordeon' },
    ots: ['org_cairo', 'accordeon', 'violon', 'syn_oriental'],
    maqam: 'kurd',
    sec: {
      I: `tb T...T.D. | T...T.D. | T.tkT.D. | T=T=T.D.
        ld 5:2 4:2 3:2 4:2 | 5:4 1:4 | 4:2 3:2 2:2 3:2 | 1:8
        bs r:6 1:2 | r:6 1:2 | r:6 1:2 | r:6 1:2`,
      A: `tb T...T.D. | T...T.Dk | T...T.D. | T.tkT.Dk
        rq J.i.J.ji
        bs r:2 5,:2 5,:2 1:2 | r:2 5,:2 5,:2 1:2 | r:2 5,:2 5,:2 1:2 | 1:2 7,:2 5,:2 1:2
        pd C?:32`,
      B: `+A
        tb T.tkT.Dk | T.tkT.D= | T.tkT.Dk | T=tkT=Dk
        ch C.:2 r:2 C.:2 r:2
        ou 1:1 1:1 5,:2 5,:2 1:2`,
      C: `+B
        cl X...X...
        ld 1:2 2:2 3:2 2:2 | 3:6 r:2 | 4:2 3:2 2:2 3:2 | 1:6 r:2`,
      D: `+C
        tb TktkT=D= | T=tkT=DS
        kt h.h.h.h.
        st 5:2 r:2 5:2 r:2 | 4:4 3:4 | 4:2 r:2 4:2 r:2 | 2:4 1:4`,
      F: `tb T=T=T=DS
        bs 1:2 1:2 5,:2 1:2`,
      K: `tb T...T.D.
        bs 5,:2 r:2 5,:2 1:2
        ch C.:2 r:2 C.:2 C.:2`,
      E: `tb T...T.D. | T=T=T=T= | D...D... | D.......
        bs r:2 5,:2 5,:2 1:2 | 1:2 7,:2 6,:2 5,:2 | 1:4 1:4 | 1:8
        ld 4:2 3:2 2:4 | 3:2 2:2 1:4 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'fallahi',
    fr: 'Fallahi',
    ar: 'فلاحي',
    region: L,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [90, 170, 126],
    src: 'doc',
    about: 'Maqsum resserré des campagnes égyptiennes.',
    prog: { ...tarab, lead: 'mizmar', chords: 'accordeon', strings: 'kamanja' },
    ots: ['accordeon', 'mizmar', 'kamanja', 'org_chaabi'],
    maqam: 'rast',
    sec: {
      I: `tl D...D... | D...D... | DTKTD.T. | DTKTD.T.
        ld 1:1 1:1 2:1 3:1 3:2 2:2 | 1:1 2:1 3:1 4:1 3:4 | 4:1 4:1 3:1 2:1 3:2 2:2 | 1:4 1:4
        bs r:16 | 1:4 1:2 5,:2 | 1:4 1:2 5,:2`,
      A: `tb DT.TD.T. | DT.TD.Tk | DT.TD.T. | DTkTD.Tk
        rq J.jJJ.J.
        bs 1:4 1:2 5,:2 | 1:4 1:4 | 1:4 1:2 5,:2 | 1:2 7,:2 5,:2 5,:2
        pd C?:32`,
      B: `+A
        tb DTkTDkTk | DTkTDkT= | DTkTDkTk | DTkTD=Tk
        tl D...D.T.
        ch r:1 C.:1 r:1 C.:1 r:2 C.:2
        ou 1:1 1:1 5,:1 1:1 1:2 5,:2`,
      C: `+B
        cl ..X...X.
        ld 1:1 1:1 2:1 3:1 3:2 2:2 | 1:1 2:1 3:1 4:1 3:4 | 4:1 4:1 3:1 2:1 3:2 2:2 | 1:1 2:1 3:1 2:1 1:4`,
      D: `+C
        tb DT=TDkT= | DT=TD=T=
        sg O.X.O.X.
        st 1:4 1:2 r:2 | 3:4 3:2 r:2 | 4:4 4:2 r:2 | 2:4 1:2 r:2`,
      F: `tb D=T=D=TS
        tl D.D.D.D.
        bs 1:2 1:2 5,:2 7,:2`,
      K: `tb D...D...
        tl D...D...
        bs 1:4 1:4
        ch C.:4 C.:4`,
      E: `tb DTkTD.T. | D=T=D=T= | D...D... | D.......
        tl D...D.T. | D.D.D.D. | D...D... | D.......
        bs 1:4 1:2 5,:2 | 1:2 7,:2 6,:2 5,:2 | 1:4 1:4 | 1:8
        ld 4:1 3:1 2:1 3:1 2:2 1:2 | 2:1 3:1 2:1 1:1 1:4 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'dabke',
    fr: 'Dabke (Nawari)',
    ar: 'دبكة نواري',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [90, 160, 122],
    src: 'doc',
    about: 'Le tak d’entrée de la ligne de danse, Liban, Syrie, Palestine.',
    prog: { ...tarab, lead: 'zurna', chords: 'org_chaabi', bass: 'basse', strings: 'buzuq' },
    ots: ['zurna', 'buzuq', 'org_chaabi', 'syn_oriental'],
    maqam: 'bayati',
    sec: {
      I: `tl D...D...D...D... | T.D...T.D...T...
        ld 1:1 2:1 3:1 2:1 1:1 2:1 3:1 4:1 3:2 2:2 1:4 | 1:1 2:1 3:1 2:1 1:1 2:1 3:1 2:1 1:8
        bs r:16 | 1:4 1:4 1:4 5,:4`,
      A: `tb T.D...T.D...T... | T.D...T.D.tkT.tk
        tl ..D.....D.......
        cl ....X.......X...
        bs 1:2 1:4 5,:2 1:4 5,:4 | 1:2 1:4 5,:2 1:4 1:4
        pd C?:32`,
      B: `+A
        tb T.D.tkT.D.tkT.tk | T.D.tkT.D.T=Tktk
        tl ..D...T.D...T...
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 r:2 C.:2
        ou 1:2 1:2 5,:2 5,:2 1:2 1:2 5,:4`,
      C: `+B
        ld 1:1 2:1 3:1 2:1 1:1 2:1 3:1 4:1 3:2 2:2 1:4 | 1:1 2:1 3:1 2:1 1:1 7,:1 1:1 2:1 1:8 | 4:1 3:1 4:1 5:1 4:1 3:1 2:1 3:1 4:2 3:2 2:4 | 3:1 2:1 3:1 4:1 3:1 2:1 1:1 2:1 1:8`,
      D: `+C
        tb T=DktkT=DkT=Tktk | T=DktkT=D=T=T=tk
        kt K...C...K.K.C...
        st 1:1 1:1 r:2 1:1 1:1 r:2 3:1 3:1 r:2 2:2 1:2 | 1:1 1:1 r:2 1:1 1:1 r:2 5,:2 7,:2 1:4 | 4:1 4:1 r:2 4:1 4:1 r:2 5:1 5:1 r:2 4:2 3:2 | 2:1 2:1 r:2 3:1 3:1 r:2 2:2 1:2 1:4`,
      F: `tb T=D=T=T=D=T=T=TS
        tl D.D.D.D.D.D.D.D.
        bs 1:4 1:4 1:2 1:2 5,:2 7,:2`,
      K: `tl ..D.....D.......
        tb T.D...T.D.......
        cl X...X...X.......
        bs 1:4 1:4 1:4 r:4`,
      E: `tb T.D.tkT.D.T=T=T= | T.D...T.D.......
        tl ..D...T.D...T... | ..D...D.D.......
        bs 1:2 1:4 5,:2 1:4 5,:4 | 1:4 1:4 1:8
        ld 5:1 4:1 5:1 4:1 3:1 4:1 3:1 2:1 3:1 2:1 3:1 2:1 1:4 | 1:4 1:4 1:8`,
    },
  },
  {
    id: 'dabke6',
    fr: 'Dabke libanaise à six temps',
    ar: 'دبكة لبنانية',
    region: L,
    meter: '6/4',
    num: 6,
    beat: 480,
    steps: 24,
    bpm: [90, 160, 120],
    src: 'doc',
    about: 'Cycle de six temps des lignes libanaises et palestiniennes.',
    prog: { ...tarab, lead: 'zurna', chords: 'buzuq', bass: 'basse' },
    ots: ['zurna', 'buzuq', 'org_chaabi', 'accordeon'],
    maqam: 'bayati',
    sec: {
      I: `tl D...D...D...D...D...TKTK
        ld 1:2 1:2 2:2 3:2 4:4 3:2 2:2 3:4 1:4`,
      A: `tl D...T.D.D...T.D.D...T... | D...T.D.D...T.D.D.D.T.T.
        cl ....X.......X.......X...
        bs 1:4 5,:2 1:2 1:4 5,:2 1:2 1:4 5,:4
        pd C?:24`,
      B: `+A
        tb D...T.D.D...T.D.D.tkT.tk | D.tkT.D.D.tkT.D.D.T=T.tk
        ch 1:2 1:1 1:1 5,:2 1:2 1:2 1:1 1:1 5,:2 1:2 1:2 1:2 5,:4`,
      C: `+B
        ld 1:2 1:2 2:2 3:2 4:4 3:2 2:2 3:4 r:4 | 4:2 4:2 3:2 2:2 3:4 2:2 1:2 1:4 r:4`,
      D: `+C
        tb DktkT=D.DktkT=D.D=tkT=tk | DktkT=D=DktkT=D=D=T=T=T=
        kt K...C.K.K...C.K.K...C...
        st 5:4 r:4 4:4 r:4 3:4 r:4 | 4:4 r:4 3:4 r:4 1:4 r:4`,
      F: `tl D.D.D.D.D.D.D.D.D.TKTKTK
        tb D=T=D=T=D=T=D=T=T=T=T=TS
        bs 1:4 1:4 1:4 1:4 5,:4 5,:4`,
      K: `tl D.......D.......D.......
        cl X.......X.......X.......
        bs 1:6 r:2 1:6 r:2 1:6 r:2`,
      E: `tl D...T.D.D...T.D.D...D...
        tb D...T.D.D...T.D.D...D...
        bs 1:4 5,:2 1:2 1:4 5,:2 1:2 1:4 1:4
        ld 4:2 4:2 3:2 2:2 3:4 2:2 1:2 1:4 1:4`,
    },
  },
  {
    id: 'qudud',
    fr: 'Qudud d’Alep',
    ar: 'قدود حلبية',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 126, 94],
    src: 'metre',
    about: 'Accompagnement des chants d’Alep, sur la wahda et demie. Frappes ornées reconstituées.',
    prog: { ...tarab, lead: 'violon' },
    ots: ['violon', 'qanun', 'oud', 'nay'],
    maqam: 'hijaz',
    sec: {
      I: `rq J.j.J.j.J.j.J.j. | J.j.J.j.J.j.R...
        ch 1:1 2:1 3:1 4:1 5:2 5:2 4:1 5:1 4:1 3:1 4:4 | 3:1 4:1 3:1 2:1 3:2 2:2 1:8
        ou 1:4 5:4 4:4 4:4 | 3:4 3:2 2:2 1:8`,
      A: `tb D.T...T.D...T... | D.T...T.D.tkT.t.
        rq J.jiJ.J.J.jiJ.j.
        df D.......D...T...
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:4 r:2 5,:2 1:4 r:4
        pd C?:32
        ou 1:2 1:2 r:2 5,:2 1:4 5,:4`,
      B: `+A
        ch 1:1 1:1 5:1 1:1 r:2 5:2 4:1 3:1 4:1 5:1 4:4 | 3:1 3:1 5:1 3:1 r:2 4:2 3:1 2:1 3:1 2:1 1:4`,
      C: `+B
        tb D.Tk..T.D.tkT.tk | D.Tk..T.D.tkTkt=
        st 1:4 5:4 4:6 3:2 | 3:4 4:2 3:2 2:4 1:4 | 5:4 6:2 5:2 4:6 3:2 | 4:2 3:2 2:4 1:8`,
      D: `+C
        ld r:12 5':2 4':2 | r:8 3':2 2':2 1':4 | r:12 4':2 5':2 | r:4 4':2 3':2 2':2 3':2 1':4
        sg O...X.x.O...X.x.`,
      F: `tb D.T=T.T=D=T=TkT=
        rq J.jjJ.J.J.jjR...
        bs 1:4 r:4 1:2 7,:2 6,:2 5,:2`,
      K: `rq J...J...J.......
        df D...D...D.......
        bs 1:4 1:4 1:4 r:4
        ch C.:4 C.:4 C.:4 r:4`,
      E: `tb D.T...T.D.tkT.t. | D...............
        rq J.jiJ.J.J.jiJ.j. | J...............
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:16
        st 4:2 3:2 2:2 3:2 2:4 1:4 | 1:16
        ch 4:2 3:2 2:2 3:2 2:4 1:4 | C/:16`,
    },
  },
  {
    id: 'jerk',
    fr: 'Jerk',
    ar: 'جيرك',
    region: L,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [96, 160, 124],
    src: 'doc',
    about: 'Variante vive des orchestres libanais et égyptiens des années 60 et 70.',
    prog: { ...tarab, bass: 'basse', chords: 'org_cairo', lead: 'org_cairo', piano: 'guitare' },
    ots: ['org_cairo', 'violon', 'syn_oriental', 'accordeon'],
    maqam: 'kurd',
    sec: {
      I: `kt K...S...KKK.S.SS | Z...S...KK..S...
        tb D...T...DD..T... | D...T...DD..T...
        ch 1:2 1:2 2:2 3:2 4:2 4:2 3:2 2:2 | 3:2 2:2 1:4 1:8
        bs r:16 | 1:4 1:2 1:2 1:2 1:2 5,:4`,
      A: `tb D...T...DD..T... | D...T...DD..T.tk
        kt K.h.h.h.KKh.h.h.
        bs 1:3 r:1 1:2 5,:2 1:1 1:1 r:2 5,:4 | 1:3 r:1 1:2 5,:2 1:1 1:1 r:2 7,:2 1:2
        pd C?:32`,
      B: `+A
        kt K.h.S.h.KKh.S.h.
        ch r:4 C.:2 r:2 r:4 C.:2 C.:2
        pn C.:2 r:2 C.:2 r:2 r:2 C.:2 C.:2 r:2`,
      C: `+B
        ld 1:2 1:2 2:2 3:2 4:4 3:4 | 2:2 2:2 3:2 2:2 1:8 | 4:2 4:2 5:2 4:2 3:4 2:4 | 3:2 2:2 1:4 1:8`,
      D: `+C
        tb D.tkT.tkDD=kT=tk
        st 1:4 r:4 4:4 3:4 | 2:4 r:4 1:8 | 4:4 r:4 3:4 2:4 | 3:4 2:4 1:8`,
      F: `kt K.S.S.SSK.S.SSSS
        tb D=T=T=T=D=T=T=TS
        bs 1:4 1:4 1:2 5,:2 6,:2 7,:2`,
      K: `kt K...K...KK......
        tb D...D...DD......
        bs 1:4 1:4 1:1 1:1 r:6
        ch C.:4 C.:4 C.:1 C.:1 r:6`,
      E: `kt K.h.S.h.KKh.S.SS | Z.......Z.......
        tb D...T...DD..T.tk | D.......D.......
        bs 1:4 1:2 5,:2 1:2 1:2 5,:4 | 1:8 1:8
        ch 5:2 4:2 3:2 2:2 3:2 2:2 1:4 | C:8 C:8`,
    },
  },
];

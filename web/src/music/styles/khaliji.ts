import type { Style } from '../compile.ts';
const R = 'khaliji' as const,
  trad = {
    bass: 'contrebasse',
    oud: 'oud',
    strings: 'firqa',
    pads: 'cordes',
    lead: 'violon',
    chords: 'qanun',
    piano: 'org_khaliji',
    back: 'bourdon',
  },
  modern = {
    bass: 'basse',
    oud: 'oud',
    strings: 'cordes',
    pads: 'pad_chaud',
    lead: 'org_khaliji',
    chords: 'guitare',
    piano: 'piano',
    back: 'pad_voix',
  };
/* Rythmes du Golfe. Khaliji en 3+3+2 : Jas's list et Baba Yaga Music. Samri : M. J. Dashti, thèse, université de Sheffield, 2025, figures 7 et 8.
   Sawt : mètres d'après AMAR et l'université d'Alberta. Pour les autres, aucune notation publiée n'a été trouvée : la version est à valider par un musicien du Golfe. */
export const KHALIJI: Style[] = [
  {
    id: 'khaliji',
    fr: 'Khaliji traditionnel',
    ar: 'خليجي',
    region: R,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [76, 150, 104],
    src: 'doc',
    about: 'Deux doums puis un tak, en 3 + 3 + 2, portés par les mains.',
    prog: trad,
    ots: ['oud', 'violon', 'org_khaliji', 'nay'],
    maqam: 'bayati',
    sec: {
      I: `cl ..X..X.X | ..X..X.X | ..X..X.X | ..X..X.X
        ou 1:1 1:1 2:1 3:1 3:1 3:1 2:2 | 1:1 1:1 2:1 3:1 4:2 3:2 | 4:1 4:1 3:1 2:1 3:1 2:1 1:2 | 1:3 5,:3 1:2
        bs r:16 | 1:3 1:3 5,:2 | 1:3 5,:3 1:2`,
      A: `tr D..D..T. | D..D..T. | D..D..T. | D..D.kT.
        mr T.kT.kTk
        cl ..X..X.X
        bs 1:3 1:3 5,:2 | 1:3 1:3 r:2 | 1:3 1:3 5,:2 | 1:3 7,:3 5,:2
        ou 1:1 1:1 r:1 1:1 1:1 r:1 5,:2 | 1:1 1:1 r:1 1:1 1:1 r:1 1,:2
        pd C?:32`,
      B: `+A
        mr TkkTkkTk | TkkTkkTk | TkkTkkTk | TkkTkkT=
        bh D..D....
        tr D.kD.kT. | D.kD.kT. | D.kD.kT. | D.kDkkTk
        ch r:2 C.:1 r:2 C.:1 r:1 C.:1`,
      C: `+B
        cl Z.X.ZX.X
        st 5:3 4:3 3:2 | 4:3 3:3 2:2 | 3:3 2:3 1:2 | 2:3 1:5
        ou 1:1 1:1 1:1 2:1 3:1 3:1 2:1 1:1 | 1:1 1:1 1:1 5,:1 5,:1 5,:1 1:2 | 4:1 4:1 4:1 3:1 2:1 2:1 3:1 2:1 | 1:1 1:1 1:1 7,:1 1:1 1:1 1,:2`,
      D: `+C
        tb D.kD.kT= | D.kD=kT= | D.kD.kT= | DkkD=kTS
        ld r:8 | r:4 5':2~ 4':1~ 3':1 | r:8 | r:2 3':2~ 2':2~ 1':2`,
      F: `tr D..D.TTT
        mr T=TT=TT=
        cl X.X.X.XX
        bs 1:3 1:3 5,:1 7,:1`,
      K: `cl X..X..X.
        tr D..D..D.
        bs 1:3 1:3 1:2`,
      E: `tr D..D..T. | D..D..T. | D..D..D. | D.......
        cl ..X..X.X | ..X..X.X | X..X..X. | X.......
        bs 1:3 1:3 5,:2 | 1:3 1:3 5,:2 | 1:3 1:3 1:2 | 1:8
        ou 4:1 4:1 3:1 2:1 3:1 2:1 1:2 | 3:1 2:1 1:1 2:1 1:4 | 1:3 1:3 1:2 | 1,:8`,
    },
  },
  {
    id: 'samri',
    fr: 'Samri',
    ar: 'سامري',
    region: R,
    meter: '6/4',
    num: 6,
    beat: 480,
    steps: 12,
    bpm: [70, 140, 100],
    src: 'doc',
    about: 'Six temps groupés 3 + 3 : tar en façade, tabl bahri au fond.',
    prog: trad,
    ots: ['oud', 'violon', 'nay', 'org_khaliji'],
    maqam: 'rast',
    sec: {
      I: `tr D...T.D.T.D. | D...T.D.T.D.
        ou 1:2 1:2 2:2 3:2 2:2 1:2 | 3:2 4:2 3:2 2:2 1:4
        bs r:12 | 1:4 1:4 5,:4`,
      A: `tr D...T.D.T.D. | D...T.D.T.D.
        bh D...D.......
        bs 1:4 1:2 5,:4 r:2 | 1:4 1:2 5,:4 7,:2
        ou 1:2 1:1 1:1 5,:2 1:2 5,:2 5,:2
        pd C?:24`,
      B: `+A
        cl ..X.XX..X.XX
        tr D..kT.D.T.Dk | D..kT.DkT.Dk
        mr T.T.k.T.k.T.`,
      C: `+B
        st 5:6 4:4 3:2 | 4:4 3:2 2:6 | 3:6 4:4 3:2 | 2:4 1:8
        ch r:2 C.:2 r:2 r:2 C.:2 C.:2`,
      D: `+C
        cl Z.XZX.Z.XZX.
        tr DkkkT.DkT.Dk | DkkkTkDkT=D=
        ld r:12 | r:6 4':2~ 3':2~ 2':2 | r:12 | r:4 3':2~ 2':2~ 1':4`,
      F: `tr D.T.T.D.T=T=
        cl X.X.X.X.XXXX
        bs 1:4 1:2 5,:2 6,:2 7,:2`,
      K: `tr D.....D.....
        cl X.....X.....
        bs 1:6 1:6`,
      E: `tr D...T.D.T.D. | D...........
        bh D...D....... | D...........
        cl ..X.XX..X.XX | X...........
        bs 1:4 1:2 5,:6 | 1:12
        ou 4:2 3:2 2:2 3:2 2:2 1:2 | 1,:12`,
    },
  },
  {
    id: 'samri10',
    fr: 'Samri ancien à dix temps',
    ar: 'سامري قديم',
    region: R,
    meter: '10/4',
    num: 10,
    beat: 480,
    steps: 20,
    bpm: [80, 160, 116],
    src: 'doc',
    about: 'Forme ancienne du samri koweïtien, notée en 10/4.',
    prog: trad,
    ots: ['oud', 'violon', 'nay', 'org_khaliji'],
    maqam: 'nahawand',
    sec: {
      I: `tr D...T.D...D...T...D.
        ou 1:4 2:2 3:4 4:2 3:4 2:4`,
      A: `tr D...T.D...D...T...D.
        bh D.....D.............
        bs 1:6 1:4 5,:4 5,:6
        pd C?:20`,
      B: `+A
        mr T.T.k.T.T.T.T.k.T.k.
        cl ....X.....X...X...X.
        ou 1:2 1:2 5,:2 1:2 1:2 5,:4 5,:4 1:2`,
      C: `+B
        st 5:6 4:4 3:4 4:4 3:2 | 4:4 3:2 2:4 1:10`,
      D: `+C
        tr D..kT.DkT.D.kkT.k.D=
        ld r:20 | r:10 3':2~ 4':2~ 3':2~ 2':4`,
      F: `tr D...T.D...D.T.T.T=T=
        bs 1:6 1:4 5,:4 6,:2 7,:4`,
      K: `tr D.........D.........
        cl X.........X.........
        bs 1:8 r:2 1:8 r:2`,
      E: `tr D...T.D...D.........
        bh D.....D...D.........
        bs 1:6 5,:4 1:10
        ou 3:2 2:4 1:2 7,:2 1:10`,
    },
  },
  {
    id: 'khabeeti',
    fr: 'Khabeeti',
    ar: 'خبيتي',
    region: R,
    meter: '2/4',
    num: 2,
    beat: 480,
    steps: 8,
    bpm: [90, 160, 122],
    src: 'oreille',
    about: 'Rythme polyphonique du Hedjaz, aujourd’hui courant dans la chanson saoudienne. Version d’auteur, à valider.',
    prog: { ...modern, bass: 'basse' },
    ots: ['org_khaliji', 'oud', 'violon', 'syn_oriental'],
    maqam: 'kurd',
    sec: {
      I: `tr D.T.D.T. | D.T.D.T. | D.TkD.T. | D.TkDkT=
        cl ........ | ..X...X. | ..X...X. | ..X.X.X.
        ld 1:2 2:1 3:1 4:2 3:2 | 2:2 3:2 1:4 | 4:2 3:1 2:1 3:2 2:2 | 1:8`,
      A: `tr D.TkD.T. | D.TkDkT. | D.TkD.T. | D.TkDkTk
        mr kTk.kTkT
        bs 1:2 r:1 1:1 5,:2 1:2 | 1:2 r:1 1:1 5,:4 | 1:2 r:1 1:1 5,:2 1:2 | 1:2 7,:2 5,:2 5,:2
        pd C?:32`,
      B: `+A
        cl ..X..XX.
        bh D...D...
        ch r:2 C.:1 C.:1 r:2 C.:2
        ou 1:1 5,:1 1:1 1:1 5,:1 1:1 1:2`,
      C: `+B
        tr DkTkDkT= | DkTkDkTk | DkTkDkT= | DkTkD=T=
        st 5:4 4:2 3:2 | 4:6 r:2 | 3:4 2:2 1:2 | 2:2 1:6
        kt K...K.K.`,
      D: `+C
        cl Z.XZ.XXZ
        ld 1:1 1:1 2:1 3:1 4:2 3:2 | 2:1 2:1 3:1 2:1 1:4 | 4:1 4:1 5:1 4:1 3:2 2:2 | 3:1 2:1 1:1 2:1 1:4
        kt K.h.K.Kh`,
      F: `tr D=T=D=T=
        cl X.XXX.XX
        bs 1:2 1:2 5,:2 7,:2`,
      K: `tr D...D...
        cl X...X...
        bs 1:4 1:4`,
      E: `tr D.TkD.T. | D.TkD=T= | D...D... | D.......
        cl ..X..XX. | ..X..XX. | X...X... | X.......
        bs 1:2 r:1 1:1 5,:4 | 1:2 7,:2 5,:4 | 1:4 1:4 | 1:8
        ld 4:2 3:2 2:4 | 3:2 2:2 1:4 | 1:4 1:4 | 1:8`,
    },
  },
  {
    id: 'ardah',
    fr: 'Ardah',
    ar: 'عرضة',
    region: R,
    meter: '6/8',
    num: 2,
    beat: 720,
    steps: 12,
    bpm: [44, 90, 62],
    src: 'oreille',
    about: 'Danse des sabres : tambours graves réguliers (takhmir) et tambours ternaires (tathlith). Répartition connue, frappes reconstituées.',
    prog: { ...trad, lead: 'choeur', back: 'choeur' },
    ots: ['choeur', 'org_khaliji', 'firqa', 'nay'],
    maqam: 'rast',
    sec: {
      I: `bh D.....D..... | D.....D..... | D.....D..... | D.....D.....
        tr ............ | ....T.....T. | ....T.....T. | ..T.T...T.T.`,
      A: `bh D.....D.....
        tr ..T.T...T.T. | ..T.T...T.TT
        bs 1:6 1:6 | 1:6 5,:6
        bk C:24`,
      B: `+A
        bh D.....D..d..
        tb D.k.T.D.k.T. | D.k.T.D.kkT.
        ld 1:6~ 2:6~ | 3:4~ 2:2~ 1:6 | 3:6~ 4:6~ | 3:4~ 2:2~ 1:6`,
      C: `+B
        cl ..X.....X...
        st 1:12 | 5:12 | 4:12 | 1:12
        bh D.....D..D..`,
      D: `+C
        tr T.T.T.T.T.TT | T.T.T.T.TTTT
        mz D.....D.....`,
      F: `bh D..D..D..D..
        tr T.T.T.TTTTTT
        bs 1:6 5,:3 7,:3`,
      K: `bh D...........
        tr T...........
        bs 1:12`,
      E: `bh D.....D..... | D...........
        tr ..T.T...T.T. | T...........
        bs 1:6 5,:6 | 1:12
        ld 3:4~ 2:2~ 1:6 | 1:12
        bk C:24`,
    },
  },
  {
    id: 'sawt',
    fr: 'Sawt chami',
    ar: 'صوت شامي',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [80, 140, 108],
    src: 'metre',
    about: 'Art citadin du Koweït et de Bahreïn : oud, mirwas et mains en contretemps. Huit pulsations documentées, frappes reconstituées.',
    prog: trad,
    ots: ['oud', 'violon', 'qanun', 'org_khaliji'],
    maqam: 'bayati',
    sec: {
      I: `ou 1:2 1:1 2:1 3:2 2:2 1:2 1:2 5,:4 | 3:1 4:1 3:1 2:1 3:2 2:2 1:8
        mr ................ | ........D..TT.kT`,
      A: `mr D..TT.kTD.kTT.k. | D..TT.kTD.kTTkT.
        ou 1:2 1:1 1:1 5,:2 1:2 1:1 1:1 5,:2 1:2 1:2
        bs 1:4 r:2 5,:2 1:4 5,:4
        pd C?:32`,
      B: `+A
        cl ..X..X.X..X.X..X
        mr DkkTTkkTDkkTTkk. | DkkTTkkTDkkTT=T.`,
      C: `+B
        st 5:4 4:2 3:2 4:8 | 3:4 2:2 1:2 2:4 1:4
        cl Z.XZ.XZ.X.ZXZ.X.
        ou 1:1 1:1 1:1 2:1 3:1 2:1 1:2 5,:1 5,:1 6,:1 7,:1 1:4 | 3:1 3:1 2:1 1:1 2:1 1:1 7,:2 1:2 5,:2 1:4`,
      D: `+C
        tb D..T..T.D.kTT.k.
        ld r:16 | r:8 4':2~ 3':2~ 2':2~ 1':2`,
      F: `mr D.TTD.TTD.TTTTTT
        cl X.X.X.X.XXXXX.X.
        bs 1:4 1:4 5,:2 6,:2 7,:2 1:2`,
      K: `mr D...D...D.......
        cl X...X...X.......
        ou 1:4 1:4 1:8`,
      E: `mr D..TT.kTD.kTT.k. | D..D..D.........
        cl ..X..X.X..X.X..X | X..X..X.........
        ou 4:1 3:1 2:1 3:1 2:2 1:2 3:1 2:1 1:1 2:1 1:4 | 1:3 1:3 1,:10
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:3 1:3 1:10`,
    },
  },
  {
    id: 'sawt_arabi',
    fr: 'Sawt arabi',
    ar: 'صوت عربي',
    region: R,
    meter: '12/8',
    num: 4,
    beat: 720,
    steps: 12,
    bpm: [50, 100, 72],
    src: 'metre',
    about: 'Forme ternaire du sawt. Mètre documenté, frappes reconstituées.',
    prog: trad,
    ots: ['oud', 'violon', 'qanun', 'nay'],
    maqam: 'rast',
    sec: {
      I: `ou 1:2 1:1 2:2 3:1 2:2 1:1 5,:3 | 3:2 4:1 3:2 2:1 1:6
        mr ............ | ......D.TT.k`,
      A: `mr D.TT.kD.TT.k | D.TT.kDkTT.T
        ou 1:2 1:1 5,:2 1:1 1:2 1:1 5,:3
        bs 1:3 5,:3 1:3 5,:3
        pd C?:24`,
      B: `+A
        cl ..X.XX..X.XX
        mr DkTTkkDkTTkk | DkTTkkDkTT=T`,
      C: `+B
        cl Z.XZX.Z.XZX.
        st 5:6 4:3 3:3 | 4:3 3:3 2:6 | 3:6 4:3 3:3 | 2:6 1:6`,
      D: `+C
        tb D.TT.TD.TT.k
        ld r:12 | r:6 4':2~ 3':1~ 2':3 | r:12 | r:6 3':2~ 2':1~ 1':3`,
      F: `mr D.TD.TD.TTTT
        cl X.XX.XX.XXXX
        bs 1:3 1:3 5,:3 7,:3`,
      K: `mr D..D..D.....
        cl X..X..X.....
        ou 1:3 1:3 1:6`,
      E: `mr D.TT.kD.TT.k | D..D..D.....
        ou 4:2 3:1 2:2 3:1 2:2 1:1 1:3 | 1:3 1:3 1,:6
        bs 1:3 5,:3 1:3 5,:3 | 1:3 1:3 1:6`,
    },
  },
  {
    id: 'liwa',
    fr: 'Liwa',
    ar: 'ليوة',
    region: R,
    meter: '12/8',
    num: 4,
    beat: 720,
    steps: 12,
    bpm: [70, 130, 96],
    src: 'oreille',
    about:
      'Danse d’origine est-africaine : hautbois, grands tambours et bidon de métal frappé sans arrêt. Mètre ternaire connu, frappes reconstituées.',
    prog: { ...trad, lead: 'zurna', strings: 'mizmar' },
    ots: ['zurna', 'mizmar', 'org_khaliji', 'choeur'],
    maqam: 'bayati',
    sec: {
      I: `qr X.xX.xX.xX.x | X.xX.xX.xX.x
        ld 5:6~ 4:3~ 3:3~ | 4:3~ 3:3~ 1:6`,
      A: `qr X.xX.xX.xX.x
        bh D..D.DD..D.. | D..D.DD..DD.
        bs 1:3 r:2 1:1 1:3 5,:3
        bk C?:24`,
      B: `+A
        tr ..T.TT..T.TT
        ld 1:2 1:1 2:2 3:1 4:3 3:3 | 2:2 3:1 2:2 1:1 1:6 | 4:2 4:1 5:2 4:1 3:3 4:3 | 3:2 2:1 1:2 2:1 1:6`,
      C: `+B
        cl X..X..X..X..
        tb D.TT.TD.TT.k`,
      D: `+C
        st 1:3 1:3 r:3 2:3 | 1:3 1:3 r:6 | 4:3 4:3 r:3 5:3 | 3:3 2:3 1:6
        bh D..D.DD.DD.D | D..D.DD.DDDD`,
      F: `bh D.DD.DD.DDDD
        tr T.TT.TT.TTTT
        bs 1:3 1:3 5,:3 7,:3`,
      K: `bh D..D..D.....
        cl X..X..X.....
        bs 1:3 1:3 1:6`,
      E: `bh D..D.DD..D.. | D..D..D.....
        qr X.xX.xX.xX.x | X..X..X.....
        bs 1:3 r:2 1:1 1:3 5,:3 | 1:3 1:3 1:6
        ld 4:2 3:1 2:2 3:1 2:2 1:1 1:3 | 1:3 1:3 1:6`,
    },
  },
  {
    id: 'khaliji_moderne',
    fr: 'Khaliji moderne',
    ar: 'خليجي حديث',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [80, 130, 104],
    src: 'doc',
    about: 'Le 3 + 3 + 2 du Golfe avec batterie, synthés et cordes.',
    prog: modern,
    ots: ['org_khaliji', 'syn_oriental', 'violon', 'oud'],
    maqam: 'kurd',
    sec: {
      I: `kt Z.......K..K..S. | K..K..S.K..KS.SS
        cl ..X..X.X..X..X.X | ..X..X.X..X..X.X
        ld 5:2~ 4:1~ 3:3~ 4:2 3:2~ 2:2~ 1:4 | 3:2~ 2:1~ 1:3~ 2:2 1:8
        pd C:32
        bs 1:3 1:3 5,:2 1:3 1:3 5,:2 | 1:3 1:3 5,:2 1:3 7,:3 5,:2`,
      A: `kt K..K..S.K..K..S. | K..K..S.K..K..Sg
        tr D..D..T.D..D..T.
        cl ..X..X.X..X..X.X
        bs 1:3 1:3 5,:2 1:3 1:3 5,:2 | 1:3 1:3 5,:2 1:3 7,:3 5,:2
        pd C?:32`,
      B: `+A
        kt K.hK.hS.K.hK.hS. | K.hK.hS.K.hK.hSH
        ch C/:3 C/:3 C/:2 C/:3 C/:3 C/:2
        ou 1:1 1:1 r:1 1:1 1:1 r:1 5,:2 1:1 1:1 r:1 1:1 1:1 r:1 1:2`,
      C: `+B
        st 5:6 4:2 3:8 | 4:6 3:2 2:8 | 3:6 4:2 5:8 | 4:4 3:2 2:2 1:8
        mr TkkTkkTkTkkTkkTk
        pn 1':1 5:1 8:1 r:5 1':1 5:1 8:1 r:5`,
      D: `+C
        kt K.hK.hSgKghKghS. | K.hK.hSgKghKSSSS
        sh X.xX.xX.X.xX.xX.
        ld 1':2~ 2':1~ 3':5~ 2':2~ 1':2~ 7:4~ | 1':2~ 2':1~ 1':5~ 5:8 | 1':2~ 2':1~ 3':5~ 4':2~ 3':2~ 2':4~ | 3':2~ 2':2~ 1':12`,
      F: `kt K..K..SSK.SSSSSS
        tr D..D..T.D.TTT=T=
        bs 1:3 1:3 5,:2 1:2 5,:2 6,:2 7,:2`,
      K: `kt Z..K..K.........
        cl X..X..X.........
        bs 1:3 1:3 1:4 r:6
        ch C/:3 C/:3 C/:4 r:6`,
      E: `kt K..K..S.K..KSSSS | Z...............
        cl ..X..X.X..X..X.X | X...............
        bs 1:3 1:3 5,:2 1:3 7,:3 5,:2 | 1:16
        ld 3:2~ 2:2~ 1:4 2:2~ 1:6 | 1:16
        pd C:16 | C:16`,
    },
  },
  {
    id: 'khaliji_rumba',
    fr: 'Rumba khaliji',
    ar: 'رومبا خليجي',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 120, 88],
    src: 'oreille',
    about: 'Ballade du Golfe aux couleurs de rumba, guitare et nappes. Version d’auteur, à valider.',
    prog: modern,
    ots: ['violon', 'oud', 'piano', 'org_khaliji'],
    maqam: 'nahawand',
    sec: {
      I: `ch C/:3 C/:3 C/:2 C/:3 C/:3 C/:2 | C/:3 C/:3 C/:2 C/:8
        pd C:32
        ld 5:4~ 4:4~ 3:2~ 4:2~ 3:4~ | 2:4~ 3:2~ 2:2~ 1:8`,
      A: `tb D..T..T.D.D.T.tk | D..T..T.D.D.T.t.
        sh X.x.X.x.X.x.X.x.
        bs 1:6 5,:2 1:4 5,:4 | 1:6 5,:2 1:4 7,:4
        ch C/:3 C/:3 C/:2 C/:3 C/:3 C/:2
        pd C?:32`,
      B: `+A
        kt K.....R.K.K.R...
        ou r:8 5:1 4:1 3:1 4:1 3:4 | r:8 4:1 3:1 2:1 3:1 1:4`,
      C: `+B
        st 5:8 4:8 | 3:8 2:8 | 4:8 3:8 | 2:8 1:8
        cl ......X.....X...`,
      D: `+C
        kt K.h.h.R.K.KhR.h.
        pn 1:2 5:2 8:2 5:2 3':2 8:2 5:2 3:2 | 1:2 4:2 8:2 4:2 1':2 8:2 5:2 3:2
        ld r:12 5':2~ 4':2~ | 3':8~ r:8 | r:12 4':2~ 3':2~ | 2':4~ 1':12`,
      F: `kt K.....R.SSS.SS.S
        tb D..T..T.D=T=T=T=
        bs 1:6 5,:2 6,:4 7,:4`,
      K: `kt K...............
        ch C/:12 r:4
        bs 1:12 r:4
        pd C:16`,
      E: `tb D..T..T.D.D.T... | D...............
        bs 1:6 5,:2 5,:8 | 1:16
        ch C/:3 C/:3 C/:2 C/:8 | C/:16
        ld 3:4~ 2:4~ 1:8 | 1:16
        pd C:32`,
    },
  },
];

import type { Style } from '../compile.ts';
const R = 'egypte' as const,
  takht = { bass: 'contrebasse', oud: 'oud', strings: 'firqa', pads: 'cordes', lead: 'nay', chords: 'qanun', piano: 'accordeon', back: 'bourdon' },
  city = { bass: 'basse', oud: 'oud', strings: 'firqa', pads: 'cordes', lead: 'accordeon', chords: 'org_cairo', piano: 'piano', back: 'pad_chaud' },
  club = {
    bass: 'basse_syn',
    oud: 'saz',
    strings: 'syn_brass',
    pads: 'pad_chaud',
    lead: 'syn_oriental',
    chords: 'org_chaabi',
    piano: 'syn_lead',
    back: 'pad_voix',
  };
/* Rythmes égyptiens. Frappes de base publiées (voir levant.ts) ; orchestrations d'auteur. */
export const EGYPTE: Style[] = [
  {
    id: 'eg_maqsum',
    fr: 'Maqsum égyptien',
    ar: 'مقسوم مصري',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [80, 130, 100],
    src: 'doc',
    about: 'Chanson cairote : riq, basse électrique, orgue et violons.',
    prog: city,
    ots: ['org_cairo', 'accordeon', 'violon', 'syn_oriental'],
    maqam: 'kurd',
    sec: {
      I: `tb D.T.tkT.D.tkT.tk | D.T.tkT.D=TkT=T=
        rq J.jjJ.j.J.jjJ.j.
        st 3:2 3:1 4:1 3:2 2:2 1:4 5,:4 | 2:2 2:1 3:1 2:2 1:2 1:8
        bs 1:4 r:2 5,:2 1:4 5,:4 | 7,:4 r:2 7,:2 1:4 1:4
        ch 3:2 3:1 4:1 3:2 2:2 1:4 5,:4 | 2:2 2:1 3:1 2:2 1:2 1:8`,
      A: `tb D.T.tkT.D.tkT... | D.T.tkT.D.tkT.tk
        rq J.jjJ.j.J.jjJ.jj
        do D.......D.......
        bs 1:3 r:1 r:2 5,:2 1:3 r:1 5,:2 7,:2 | 1:3 r:1 r:2 5,:2 1:4 5,:4
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 r:2 C.:2
        pd C?:32`,
      B: `+A
        tb D.TktkT.D.tkTktk | D.TktkT.D.tkT=tk
        kt K.......K.......
        ou 1:1 1:1 r:2 5,:1 5,:1 r:2 1:1 1:1 r:2 5,:2 1:2
        st r:16 | r:8 5:2 4:2 3:2 2:2`,
      C: `+B
        ld 1:4 2:2 3:2 4:6 3:2 | 2:4 3:2 2:2 1:8 | 4:4 5:2 4:2 3:6 2:2 | 3:2 2:2 1:4 1:8
        st 5:8 6:4 5:4 | 4:8 3:4 2:4 | 4:8 5:4 4:4 | 3:4 2:4 1:8
        kt K.h.h.h.K.h.h.h.`,
      D: `+C
        tb D=TktkT=D=tkT=tk | D=TktkT=D=TkT=T=
        sg O.x.X.x.O.x.X.x.
        kt K.h.S.h.K.h.S.hH
        ld r:14 5':1 4':1 | 3':2 2':2 1':4 r:8 | r:14 6':1 5':1 | 4':2 3':2 2':2 1':2 r:8`,
      F: `tb D=T=T=T=D=T=T=TS
        kt K...S.S.K.S.SSSS
        bs 1:4 1:4 5,:2 6,:2 7,:2 1:2`,
      K: `tb D...D...D.D.....
        kt K...K...K.K.....
        bs 1:4 1:4 1:2 1:2 r:4
        ch C.:4 C.:4 C.:2 C.:2 r:4`,
      E: `tb D.T.tkT.D=T=T=T= | D.D.D...........
        bs 1:4 r:2 5,:2 1:4 5,:4 | 1:2 1:2 1:12
        st 5:2 4:2 3:2 2:2 3:2 2:2 1:4 | 1:2 1:2 1:12
        ch 5:2 4:2 3:2 2:2 3:2 2:2 1:4 | C.:2 C.:2 C:12`,
    },
  },
  {
    id: 'eg_baladi',
    fr: 'Baladi égyptien (tet)',
    ar: 'بلدي مصري',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [64, 116, 84],
    src: 'doc',
    about: 'Dialogue d’accordéon et de tabla des quartiers du Caire.',
    prog: { ...city, lead: 'accordeon', chords: 'org_cairo', bass: 'contrebasse', piano: 'saz' },
    ots: ['accordeon', 'org_cairo', 'mizmar', 'violon'],
    maqam: 'bayati',
    sec: {
      I: `ld 1:8~ 7,:2 1:2 2:4 | 3:4^ 2:2 1:2 1:8
        bk C:32
        tb ................ | ........D.T=T=T=`,
      A: `tb D.D.tkT.D.tkT.tk | D.D.tkT.D.tkTkt.
        do D.D.....D.......
        rq J.J.j.J.J.j.J.j.
        bs 1:2 1:6 1:4 5,:4 | 1:2 1:6 1:2 7,:2 5,:4
        pd C?:32`,
      B: `+A
        ld 1:2 1:2 2:1 3:1 2:2 1:4 r:4 | 1:2 1:2 2:1 3:1 4:2 3:4 r:4 | 4:2 4:2 5:1 4:1 3:2 2:4 r:4 | 3:2 2:2 1:1 2:1 1:2 1:4 r:4
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 r:2 C.:2`,
      C: `+B
        tb D.DktkT=D.tkT=tk | D.DktkTkD=tkT=T=
        tl D.D...T.D...T...
        ou 1:2 1:2 r:2 5,:2 1:4 5,:4
        st r:12 1:2 2:2 | r:12 3:2 2:2 | r:12 4:2 3:2 | r:8 2:2 1:2 1:4`,
      D: `+C
        sg O.X.X.X.O.X.XXX.
        tb D=DktkT=D=TkT=tk | D=DktkT=D=T=T=TS
        ld 1:1 1:1 1:1 2:1 3:1 2:1 1:2 1:1 2:1 3:1 2:1 1:4 | 3:1 3:1 3:1 4:1 5:1 4:1 3:2 3:1 4:1 3:1 2:1 3:4 | 4:1 4:1 4:1 5:1 4:1 3:1 2:2 2:1 3:1 4:1 3:1 2:4 | 3:1 3:1 2:1 1:1 2:1 1:1 7,:2 1:2 1:2 1:4`,
      F: `tb D.D=T=T=D=T=T=TS
        tl D.D.....D.D.TKTK
        bs 1:2 1:6 1:2 7,:2 6,:2 5,:2`,
      K: `tb D.D...T.........
        bs 1:2 1:4 1:2 r:8
        ld r:8 5:2^ 4:2 3:2 2:2`,
      E: `tb D.D.tkT.D=T=T=T= | D.D.D...........
        bs 1:2 1:6 5,:8 | 1:2 1:2 1:12
        ld 4:2 3:2 2:2 3:2 2:2 1:2 7,:4 | 1:2 1:2 1:12`,
    },
  },
  {
    id: 'eg_saidi',
    fr: 'Saidi égyptien',
    ar: 'صعيدي مصري',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [84, 136, 110],
    src: 'doc',
    about: 'Mizmar, tabl baladi et danse du bâton.',
    prog: { ...takht, lead: 'mizmar', strings: 'mizmar', chords: 'kamanja', bass: 'contrebasse' },
    ots: ['mizmar', 'kamanja', 'zurna', 'org_chaabi'],
    maqam: 'bayati',
    sec: {
      I: `ld 5:8~ 4:1 5:1 4:1 3:1 4:4~ | 3:2 4:1 3:1 2:2 3:1 2:1 1:8
        bk 1:32`,
      A: `tl D.TK..D.D..KT.K. | D.TK..D.D.TKT.TK
        tb D.T...D.D...T.tk
        cl ....X.......X...
        bs 1:6 1:2 1:4 5,:4
        bk 1:32`,
      B: `+A
        ld 1:1 1:1 2:1 3:1 3:2 2:2 1:2 1:2 r:4 | 1:1 1:1 2:1 3:1 4:2 3:2 3:4 r:4 | 4:1 4:1 5:1 4:1 3:2 4:2 2:4 r:4 | 3:1 3:1 2:1 1:1 2:2 1:2 1:4 r:4
        tb D.Tk..D.D.tkT.tk`,
      C: `+B
        tl D.TKTKD.D.TKT.TK | D.TKTKD.D.TKTKTK
        rq J.j.J.J.J.j.J.jj
        ch 1:1 1:1 5,:2 r:2 1:2 1:1 1:1 5,:2 5,:4`,
      D: `+C
        st 5:1 5:1 4:1 5:1 5:2 4:2 3:2 3:2 r:4 | 5:1 5:1 4:1 5:1 6:2 5:2 5:4 r:4 | 6:1 6:1 5:1 6:1 5:2 4:2 4:4 r:4 | 5:1 5:1 4:1 3:1 4:2 3:2 3:4 r:4
        tb D.TktkD=D=tkT=tk
        cl ..X.X.X...X.X...`,
      F: `tl D.TKTKD.D.TKTKTK
        tb D=T=T=D=D=T=T=TS
        bs 1:6 1:2 1:2 1:2 5,:2 7,:2`,
      K: `tl D.....D.D.......
        cl X.....X.X.......
        ld 1:6 1:2 1:4 r:4
        bs 1:6 1:2 1:4 r:4`,
      E: `tl D.TK..D.D..KT.K. | D.....D.D.......
        tb D.T...D.D=T=T=T= | D.....D.D.......
        ld 4:1 3:1 4:1 5:1 4:2 3:2 2:1 3:1 2:1 1:1 1:4 | 1:6 1:2 1:8
        bs 1:6 1:2 1:4 5,:4 | 1:6 1:2 1:8`,
    },
  },
  {
    id: 'eg_wahda',
    fr: 'Wahda égyptienne (tarab)',
    ar: 'وحدة طرب',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [50, 96, 66],
    src: 'doc',
    about: 'Grande chanson : pupitre de violons à l’unisson, qanun, riq.',
    prog: takht,
    ots: ['violon', 'oud', 'qanun', 'nay'],
    maqam: 'rast',
    sec: {
      I: `st 1:2~ 2:2~ 3:4~ 4:2~ 3:2~ 2:4~ | 3:3~ 2:1~ 1:4~ 5,:4~ 1:4
        ou 1:2 2:2 3:4 4:2 3:2 2:4 | 3:3 2:1 1:4 5,:4 1:4
        ch 1:2 2:2 3:4 4:2 3:2 2:4 | 3:3 2:1 1:4 5,:4 1:4
        rq J...j.j.J...j.j. | J...j.j.J...R...
        bs 1:8 2:8 | 3:4 2:4 5,:4 1:4`,
      A: `tb D.....T.....T... | D.....T...tkT.tk
        rq J.jiJ.j.J.jiJ.j.
        bs 1:8 r:4 5,:4 | 1:8 5,:4 r:4
        pd C?:32
        ou r:16 | r:8 5,:2 6,:2 7,:2 1:2`,
      B: `+A
        ch r:6 5:1 6:1 5:4% 4:2 3:2 | r:6 4:1 5:1 4:4% 3:2 2:2 | r:6 3:1 4:1 3:4% 2:2 1:2 | 2:2 1:2 7,:2 6,:2 5,:2 7,:2 1:4
        tb D..kt.T..ktkT.t. | D..kt.T..ktkT=tk`,
      C: `+B
        st 5:6~ 6:2~ 5:4~ 4:4~ | 4:6~ 5:2~ 4:4~ 3:4~ | 3:6~ 4:2~ 3:4~ 2:4~ | 2:2~ 3:2~ 2:2~ 7,:2~ 1:8
        df D...........T...`,
      D: `+C
        tb D..ktkT=t.ktT=tk | D..kT=T=t=tkT=T=
        ld r:10 8:2~ 7:2~ 6:2~ | 5:6~ r:10 | r:10 6:2~ 5:2~ 4:2~ | 3:4~ 2:4~ 1:8
        rq J.jjJ.jjJ.jjJjjj`,
      F: `rq J.jjJ.j.J.jjR...
        tb D..kT=T.D=T=TkT=
        bs 1:8 5,:2 6,:2 7,:2 1:2`,
      K: `rq J...............
        tb D...............
        st 1:12 r:4
        bs 1:12 r:4`,
      E: `tb D.....T.....T... | D...............
        rq J.jiJ.j.J.jiJ.j. | J...............
        st 3:4~ 2:4~ 1:4~ 7,:4~ | 1:16
        ch 3:2 4:2 2:2 3:2 1:4% 7,:4% | C/:16
        bs 1:8 5,:8 | 1:16
        pd C:32`,
    },
  },
  {
    id: 'eg_samai',
    fr: 'Samai thaqil',
    ar: 'سماعي ثقيل',
    region: R,
    meter: '10/8',
    num: 10,
    beat: 240,
    steps: 10,
    bpm: [120, 260, 176],
    src: 'doc',
    about: 'Dix temps des pièces instrumentales classiques.',
    prog: takht,
    ots: ['oud', 'qanun', 'nay', 'violon'],
    maqam: 'nahawand',
    sec: {
      I: `ou 1:2 2:1 3:2 4:1 5:2 4:2 | 3:1 4:1 3:1 2:2 3:1 2:2 1:2
        ch 1:2 2:1 3:2 4:1 5:2 4:2 | 3:1 4:1 3:1 2:2 3:1 2:2 1:2
        rq J..J.JJJ.. | J..J.JJJ..`,
      A: `tb D..T.DDT.. | D..TkDDT.k
        rq D.jT.DDT.j
        bs 1:3 5,:2 1:1 1:1 5,:3 | 1:3 5,:2 1:1 1:1 g,:3
        pd C?:20`,
      B: `+A
        tb D.kTkDDT.k | D.kTkDDTkk
        df D..T.DDT..
        ch 1:1 3:1 5:1 5:2 4:1 3:1 2:3 | 1:1 2:1 3:1 4:2 3:1 2:1 1:3
        ou 1:3 5,:2 1:1 1:1 5,:3`,
      C: `+B
        st 5:3 4:2 3:2 4:3 | 4:3 3:2 2:2 3:3 | 3:3 2:2 1:2 2:3 | 2:3 7,:2 1:5`,
      D: `+C
        tb D=kTkDDT=k | D=kT=DDT=T
        ld r:7 5':1~ 4':1~ 3':1~ | 4':3~ r:7 | r:7 4':1~ 3':1~ 2':1~ | 1':5 r:5`,
      F: `tb D=TT=DDT=S
        rq J.jJ.JJJjj
        bs 1:3 5,:2 1:1 1:1 5,:1 6,:1 7,:1`,
      K: `tb D....D....
        rq J....J....
        bs 1:5 1:5`,
      E: `tb D..T.DDT.. | D.........
        rq D.jT.DDT.j | J.........
        bs 1:3 5,:2 1:1 1:1 5,:3 | 1:10
        ou 3:1 4:1 3:1 2:2 3:1 2:1 1:3 | 1,:10
        ch 3:1 4:1 3:1 2:2 3:1 2:1 1:3 | C/:10
        pd C:20`,
    },
  },
  {
    id: 'eg_bolero',
    fr: 'Boléro égyptien',
    ar: 'بوليرو مصري',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 116, 88],
    src: 'oreille',
    about: 'Couleur latine des comédies musicales des années 40 et 50. Orchestration d’auteur.',
    prog: { ...takht, lead: 'violon', piano: 'droit', chords: 'accordeon' },
    ots: ['violon', 'accordeon', 'droit', 'nay'],
    maqam: 'nahawand',
    sec: {
      I: `st 5:6~ 4:2~ 3:4~ 2:4~ | 3:2~ 2:2~ 1:4~ 1:8
        pn 1:2 5:2 8:2 5:2 3':2 8:2 5:2 3:2 | 1:2 5:2 8:2 5:2 1':8
        bs 1:8 5,:8 | 1:8 1:8`,
      A: `tb D.tkT.T.D.D.T.t. | D.tkT.T.D.D.T.tk
        sh X.xxX.x.X.x.X.x.
        bs 1:6 5,:2 1:4 5,:4 | 1:6 5,:2 1:4 7,:4
        pn r:4 C.:4 r:2 C.:2 C.:4
        pd C?:32`,
      B: `+A
        ch r:4 C:4 r:4 C:4
        ou 1:2 1:2 5,:4 1:4 5,:4`,
      C: `+B
        st 5:8~ 6:4~ 5:4~ | 4:8~ 3:8~ | 4:8~ 5:4~ 4:4~ | 3:4~ 2:4~ 1:8`,
      D: `+C
        kt K.....R.K.K.R...
        ld r:12 5':2~ 6':2~ | 5':4~ 4':4~ 3':8 | r:12 4':2~ 5':2~ | 4':4~ 3':2~ 2':2~ 1':8`,
      F: `tb D.tkT=T.D=T=T=T=
        bs 1:6 5,:2 6,:4 7,:4`,
      K: `tb D...............
        pn C:12 r:4
        bs 1:12 r:4
        st 1:12 r:4`,
      E: `tb D.tkT.T.D.D.T.t. | D...............
        bs 1:6 5,:2 5,:8 | 1:16
        st 3:4~ 2:4~ 1:4~ 7,:4~ | 1:16
        pn 1:2 3:2 5:2 8:2 5:2 3:2 2:2 7,:2 | C:16
        pd C:32`,
    },
  },
  {
    id: 'eg_zaffa',
    fr: 'Zaffa',
    ar: 'زفة',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [70, 130, 96],
    src: 'doc',
    about: 'Marche nuptiale : grand tambour, mazhar, cuivres.',
    prog: { ...city, lead: 'mizmar', strings: 'syn_brass', chords: 'org_zaffa' },
    ots: ['org_zaffa', 'mizmar', 'syn_brass', 'accordeon'],
    maqam: 'ajam',
    sec: {
      I: `tl D...D...D.D.TKTK | D.TKT.T.D.T.T...
        st 1:4 1:2 3:2 5:4 5:4 | 4:2 3:2 2:2 4:2 3:4 1:4
        bs 1:4 1:4 1:4 5,:4 | 1:4 5,:4 1:4 5,:4`,
      A: `tl D.TKT.T.D.T.T...
        mz D...T...D...T...
        rq DjTKTjTjDjTjTjjj
        bs 1:4 5,:4 1:4 5,:4 | 1:4 5,:4 1:2 5,:2 1:4
        pd C?:32`,
      B: `+A
        ch C.:2 r:2 C.:2 C.:2 C.:2 r:2 C.:4
        tb D.tkT.t.D.t.T.tk | D.tkT.t.D.tkT=tk`,
      C: `+B
        st 1:4 1:2 3:2 5:6 r:2 | 4:4 3:2 4:2 2:6 r:2 | 2:4 2:2 4:2 6:6 5:2 | 4:2 3:2 2:4 1:6 r:2
        cl ....X.......X...`,
      D: `+C
        ld 5:4 5:2 6:2 5:4 3:4 | 4:4 4:2 5:2 4:4 2:4 | 6:4 6:2 5:2 4:4 5:4 | 4:2 3:2 2:4 1:8
        kt K...S...K...S.SS
        sg O.x.X.x.O.x.X.x.`,
      F: `tl D.TKT.TKD.TKTKTK
        kt S.SSS.SSS.SSSSSS
        bs 1:4 5,:4 6,:4 7,:4`,
      K: `tl D...D...D.......
        ch C.:4 C.:4 C:8
        bs 1:4 1:4 1:8`,
      E: `tl D.TKT.T.D.TKTKTK | D...D...D.......
        mz D...T...D...T... | D...D...D.......
        bs 1:4 5,:4 1:4 5,:4 | 1:4 1:4 1:8
        st 4:2 3:2 2:2 4:2 3:2 2:2 1:4 | 1:4 1:4 1:8
        ch C.:4 C.:4 C.:4 C.:4 | C.:4 C.:4 C:8`,
    },
  },
  {
    id: 'eg_chaabi',
    fr: 'Chaabi moderne',
    ar: 'شعبي حديث',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [90, 140, 116],
    src: 'doc',
    about: 'Mariages du Caire : orgue percussif, synthé, tabla en avant.',
    prog: club,
    ots: ['syn_oriental', 'org_chaabi', 'accordeon', 'syn_lead'],
    maqam: 'bayati',
    sec: {
      I: `kt K...K...K...K.SS | Z...S...K.K.S...
        tb D.T.tkT.D.tkT=tk | D=T=tkT=D=T=T=TS
        ld 1:1 1:1 2:1 3:1 4:2 3:2 2:2 3:2 2:4 | 3:1 3:1 2:1 1:1 2:2 7,:2 1:8
        bs 1:4 1:4 1:4 1:4 | 1:3 r:1 1:2 5,:2 1:4 5,:4`,
      A: `kt K.h.S.h.K.h.S.h.
        tb D.T.tkT.D.tkT.tk | D.T.tkT.D.tkTkt=
        bs 1:3 r:1 r:2 5,:2 1:3 r:1 5,:2 7,:2 | 1:3 r:1 r:2 5,:2 1:2 1:2 5,:4
        ch r:2 C.:2 r:2 C.:2 r:2 C.:2 r:2 C.:2
        pd C?:32`,
      B: `+A
        ou 1:1 1:1 5,:1 1:1 2:1 1:1 5,:2 1:1 1:1 5,:1 1:1 3:1 2:1 1:2
        cl ....X.......X...
        kt K.h.S.h.KKh.S.hH`,
      C: `+B
        ld 1:1 1:1 2:1 3:1 4:2 3:2 2:2 3:2 2:2 1:2 | 2:1 2:1 3:1 2:1 1:2 7,:2 1:8 | 4:1 4:1 5:1 4:1 3:2 4:2 3:2 2:2 3:4 | 2:1 3:1 2:1 1:1 2:2 7,:2 1:8
        sg O.x.X.x.O.x.X.x.`,
      D: `+C
        tb D=T=tkT=D=tkT=tk | D=T=tkT=D=T=T=T=
        st 1:2. r:2 1:2. r:2 3:2. r:2 2:2. r:2 | 1:2. r:2 1:2. r:2 5:4 r:4
        pn r:14 5':1 4':1 | 3':1 2':1 1':2 r:12`,
      F: `kt K.S.S.S.KKSSSSSS
        tb D=T=T=T=D=T=T=TS
        bs 1:2 1:2 1:2 1:2 5,:2 6,:2 7,:2 1:2`,
      K: `kt K...K...K.K.....
        tb D...D...D.D.....
        bs 1:4 1:4 1:2 1:2 r:4
        ch C.:4 C.:4 C.:2 C.:2 r:4`,
      E: `kt K.h.S.h.K.S.SSSS | Z...K...........
        tb D.T.tkT.D=T=T=T= | D...D...........
        bs 1:4 1:2 5,:2 1:4 5,:4 | 1:4 1:12
        ld 4:1 3:1 4:1 5:1 4:2 3:2 2:2 1:2 7,:4 | 1:4 1:12`,
    },
  },
  {
    id: 'eg_mahragan',
    fr: 'Mahragan',
    ar: 'مهرجان',
    region: R,
    meter: '4/4',
    num: 4,
    beat: 480,
    steps: 16,
    bpm: [100, 160, 128],
    src: 'oreille',
    about: 'Électro-chaabi des quartiers populaires, sur une cellule de saidi. Version d’auteur.',
    prog: club,
    ots: ['syn_lead', 'syn_oriental', 'mizmar', 'org_chaabi'],
    maqam: 'kurd',
    sec: {
      I: `kt K...K...K...K... | K...K...K.K.KKSS
        ld 1:1 1:1 1:1 1:1 2:1 2:1 1:2 3:1 3:1 2:1 1:1 2:4 | 1:1 1:1 1:1 1:1 2:1 2:1 1:2 7,:2 7,:2 1:4`,
      A: `kt K..KC.K.K...C... | K..KC.K.K...C.S.
        tb D.T...D.D...T.tk
        bs 1:2 r:1 1:1 r:2 1:2 1:2 r:2 5,:2 7,:2
        pd C?:32`,
      B: `+A
        ch r:2 C.:1 r:1 r:2 C.:1 r:1 r:2 C.:1 r:1 r:2 C.:2
        kt K..KCgK.Kg.gC.g. | K..KCgK.Kg.gC.SH`,
      C: `+B
        ld 1:1 1:1 1:1 1:1 2:1 2:1 1:2 3:1 3:1 2:1 1:1 2:4 | 1:1 1:1 1:1 1:1 2:1 2:1 1:2 7,:2 7,:2 1:4
        ou 1:1 5,:1 1:1 1:1 5,:1 1:1 1:1 5,:1 1:1 5,:1 1:1 1:1 5,:1 7,:1 1:2`,
      D: `+C
        tb D=T=tkD=D=tkT=tk
        st 1:1. r:3 1:1. r:3 2:1. r:3 3:1. 2:1. 1:2
        cl ..X...X...X...X.
        pn 5:1 5:1 5:1 4:1 3:1 4:1 5:2 4:1 4:1 4:1 3:1 2:4 | 3:1 3:1 3:1 2:1 1:1 2:1 3:2 2:2 7,:2 1:4`,
      F: `kt KKKKSSSSKKSSSSSS
        tb D=T=D=T=D=T=T=TS
        bs 1:1 1:1 1:1 1:1 3:1 3:1 3:1 3:1 2:1 2:1 2:1 2:1 7,:2 7,:2`,
      K: `kt K...............
        bs 1:8 r:8
        cl ....X.X.X.X.XXXX`,
      E: `kt K..KC.K.KKSSSSSS | Z...............
        bs 1:2 r:1 1:1 r:2 1:2 1:2 7,:2 5,:4 | 1:16
        ld 3:1 3:1 2:1 1:1 2:2 1:2 7,:2 7,:2 1:4 | 1:16`,
    },
  },
];

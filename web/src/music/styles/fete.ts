/* Fêtes, mariages et danses populaires. Les rythmes maghrébins de fête reprennent des frappes documentées ailleurs dans la bibliothèque (fazzani, dakka en six-huit). */
import { tonal, type Tonal } from './tonal.ts';
type M = Tonal['m'];
const B2: M = [2, 480, 8],
  Q: M = [4, 480, 16],
  V: M = [3, 480, 12],
  D68: M = [2, 720, 12];
const S: Tonal[] = [
  {
    id: 'mariage_tunisien', fr: 'Mariage tunisien', ar: 'عرس تونسي', region: 'fete', meter: '4/4', m: Q, bpm: [104, 156, 128], src: 'doc', maqam: 'bayati', modal: true,
    about: 'Le fazzani des noces, ghaita et tabl d’abord, puis mezoued, batterie et mains.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse', oud: 'guitare_claire', lead: 'ghaita', strings: 'mezoued', chords: 'accordeon' }, floor: { oud: 48, lead: 65, strings: 65, chords: 57 },
    ots: ['ghaita', 'mezoued', 'org_chaabi', 'zurna'], chant: ['ld', "5:2 5:1 6:1 5:2 4:2 3:2 4:2 5:4", '4:2 3:1 2:1 3:2 2:2 1:4 r:4'],
    sec: {
      A: `dt D.T...T...T.T...
        tl D...T...D.D.T...
        bs [1|5,] a.a...b...b.a...
        ou [1|5,|1'] a.c...c...b.c...`,
      B: `+A
        dt D.TkTkT.tkT.T.tk
        cl ....X.......X...
        kt1 K...K...K...K...
        ch [C3.] ..a...a...a...a.`,
      C: `+B
        kt2 ....S.......S...
        kt3 h.j.h.j.h.j.h.j.
        ld r:32 | 5:2 5:1 6:1 5:2 4:2 3:2 4:2 5:4 | 4:2 3:1 2:1 3:2 2:2 1:4 r:4`,
      D: `+C
        dt DkTkTkT=tkTkTkT=
        cl X.X.X.X.X.X.XXXX
        kt3 h.H.h.H.h.H.h.H.
        st 1':2 1':1 7:1 1':2 7:2 5:2 7:2 1':4 | 7:2 6:1 5:1 6:2 5:2 4:4 r:4 | r:32`,
    },
  },
  {
    id: 'dakka', fr: 'Dakka marrakchia', ar: 'دقة مراكشية', region: 'fete', meter: '6/8', m: D68, bpm: [84, 170, 122], src: 'metre', maqam: 'husayni', modal: true,
    about: 'Taarijas, qraqeb, grand bendir et mains des fêtes de Marrakech ; le tempo monte. Mètre documenté, frappes reconstituées.', jeu: 'percu',
    prog: { bass: 'guembri', lead: 'ghaita', oud: 'mandole' }, floor: { bass: 33, lead: 65, oud: 48 },
    ots: ['ghaita', 'kamanja', 'mezoued', 'org_chaabi'], chant: ['ld', '5:2 5:1 4:1 5:2 4:2 3:2 4:2', '3:2 2:2 3:2 1:4 r:2'],
    sec: {
      A: `ta T.t.T.D.T.t.
        bn D.....D.....
        cl X...X...X...
        bs 1!:4 r:2 1:4 7,:2`,
      B: `+A
        qr O.x.X.O.x.X.
        ta TktkT.DkTktk`,
      C: `+B
        dt T.tkt.T.D.k.
        bs 1!:2 1?:2 3:2 1:4 7,:2 | 5,:4 7,:2 1:6
        ou [1|1'] a.b.a.b.a.a.`,
      D: `+C
        bn D.T.TkD.T.T.
        qr OxxOxxOxxOxx
        cl X.X.X.X.X.X.
        ld r:24 | 5:2 5:1 4:1 5:2 4:2 3:2 4:2 | 3:2 2:2 3:2 1:4 r:2`,
    },
  },
  {
    id: 'mariage_oriental', fr: 'Mariage oriental', ar: 'عرس شرقي', region: 'fete', meter: '4/4', m: Q, bpm: [96, 140, 116], src: 'doc', maqam: 'nahawand', modal: true,
    about: 'L’entrée des mariés à l’égyptienne : tabl, mazhar, mizmar, puis batterie et violons.', jeu: 'marche', kit: 'kit_rock',
    prog: { bass: 'basse', oud: 'qanun', strings: 'firqa', lead: 'mizmar', chords: 'accordeon' }, floor: { oud: 60, strings: 60, lead: 65, chords: 57 },
    ots: ['mizmar', 'org_zaffa', 'accordeon', 'violon'], chant: ['ld', '5:2 5:2 6:2 5:2 4:4 3:4', '4:2 3:2 2:2 3:2 1:8'],
    sec: {
      A: `tl D.ttt.D.t.T.T...
        mz D.......D...T...
        bs [1|5,] a-----a-....b---
        ou [1|1'] a.b.b.a.b.b.b...`,
      B: `+A
        tb D.TkT.D.tkT.T.tk
        cl ....X.....X.X...
        ch [C3.] ..a.a.....a.a...`,
      C: `+B
        cl ....X.....X.X.X.
        bs [1|5,|1'] a-----a-c---b---
        ch [C3.] ..a...a...a...a.
        kt1 K.....K.....K...
        kt2 ..........S.S...
        st r:32 | 5:2 5:2 6:2 5:2 4:4 3:4 | 4:2 3:2 2:2 3:2 1:4 r:4`,
      D: `+C
        sg O.X.X.O.X.X.X.X.
        tb DkTkTkDktkTkTkT=
        ld r:16 | 1':1 1':1 7:2 1':2 7:2 6:2 5:2 r:4 | r:16 | 3:2 4:2 3:2 2:2 1:4 r:4`,
    },
  },
  {
    id: 'fete_moderne', fr: 'Fête', ar: 'حفلة', region: 'fete', meter: '4/4', m: Q, bpm: [116, 140, 128],
    about: 'Grosse caisse à la noire, mains, accordéon et cuivres : la piste de danse d’un mariage.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse_mediator', chords: 'accordeon', piano: 'guitare_claire', lead: 'cuivres_courts', strings: 'accordeon' }, voic: { piano: 'guitare' }, floor: { chords: 60, piano: 52, lead: 60, strings: 64 },
    ots: ['accordeon', 'cuivres', 'syn_lead', 'org_rai'], suites: { i2: '1 5 6m 4 / 1m b7 b6 5', i3: '6m 4 1 5 6m 4 1 5 / 1m b6 b3 b7 1m b6 b7 5' }, chant: ['st', "5:1 5:1 6:1 5:1 3:2 5:2 1':4 r:4", "7:1 7:1 6:1 5:1 6:2 4:2 5:4 r:4"],
    sec: {
      A: `kt1 K...K...K...K...
        kt3 h.j.h.j.h.j.h.j.
        bs [1|5,] ..a...a...a...b.
        ch [C3.] ..a...a...a...a.`,
      B: `+A
        cl ....X.......X...
        kt2 ....S.......S...
        pn [C4\\.|x] ..ab..ab..ab..ab`,
      C: `+B
        bs [1|5,|1'] a.b.a.c.a.b.a.c.
        st r:32 | 5:1 5:1 6:1 5:1 3:2 5:2 1':4 r:4 | 7:1 7:1 6:1 5:1 6:2 4:2 5:4 r:4`,
      D: `+C
        kt3 h.H.h.H.h.H.h.H.
        cl X.x.X.x.X.x.XxXx
        ld (1 3 5)!.:3 (1 3 5).:3 (1 4 6).:2 r:8 | r:16 | (7, 2 5)!.:3 (7, 2 5).:3 (1 3 5):4 r:6 | r:16`,
    },
  },
  {
    id: 'polka', fr: 'Polka', ar: 'بولكا', region: 'fete', meter: '2/4', m: B2, bpm: [100, 144, 120],
    about: 'Basse sur le temps, accordéon à contretemps, clarinette.', jeu: 'marche', kit: 'kit_jazz',
    prog: { bass: 'trombone', chords: 'accordeon_sec', lead: 'clarinette', piano: 'guitare_folk' }, voic: { piano: 'guitare' }, floor: { bass: 34, chords: 57, lead: 65, piano: 45 },
    ots: ['clarinette', 'accordeon', 'trompette', 'violon'], suites: { i2: '1 57 57 1 / 1m 57 57 1m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', "5:1 6:1 5:1 3:1 5:2 1':2", "7:1 6:1 5:1 4:1 3:2 r:2"],
    sec: {
      A: `kt1 K...K...
        kt2 ..s...s.
        bs [1.|5,.] a...b...
        ch [C3.] ..a...a.`,
      B: `+A
        kt2 g.S.g.Ss
        pn [C4/.] ..a...a.`,
      C: `+B
        ch [C3.|C3?.] ..ab..a.
        pn [C4/.|C4\\.] ..ab..ab
        ld r:16 | 5:1 6:1 5:1 3:1 5:2 1':2 | 7:1 6:1 5:1 4:1 3:2 r:2`,
      D: `+C
        kt2 ssSsssSs
        bs [1.|5,.|3.|6,.] a...b... | c...b... | a...d... | b.b.a...
        ld 3':1 2':1 1':1 2':1 1':2 5:2 | 6:1 5:1 6:1 1':1 5:4 | 4:1 5:1 6:1 5:1 4:1 3:1 2:2 | 1:4 r:4`,
    },
  },
  {
    id: 'mazurka', fr: 'Mazurka', ar: 'مازوركا', region: 'fete', meter: '3/4', m: V, bpm: [96, 156, 126],
    about: 'Trois temps, l’appui sur le deuxième ou le troisième.', jeu: 'valse', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'piano', lead: 'violon', strings: 'accordeon_sec' }, floor: { chords: 60, lead: 64, strings: 60 },
    ots: ['violon', 'accordeon_sec', 'clarinette', 'piano'], suites: { i2: '1 57 57 1 / 1m 57 57 1m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', "5:3 6:1 5:4 3:4", '4:3 5:1 4:4 2:4'],
    sec: {
      A: `bs [1|5,] a---....b--- | a---....b---
        ch [C3!.|C3.] ....a...b...
        kt2 ....S...s...`,
      B: `+A
        kt1 k...........
        ch [C3!.|C3.] ..b.a...b...`,
      C: `+B
        bs [1|5,|3] a---c---b--- | a---b-------
        ch [C3!.|C3.] b...a...b.b.
        ld r:24 | 5:3 6:1 5:4 3:4 | 4:3 5:1 4:4 r:4`,
      D: `+C
        kt2 s.ssS.s.s.ss
        st [(1 3 5).|(7, 2 5).] ....a......a | ............
        ld 1':3 2':1 1':4 6:4 | 5:3 4:1 3:4 r:4 | 2:3 3:1 4:4 7,:4 | 1:8 r:4`,
    },
  },
  {
    id: 'tarentelle', fr: 'Tarentelle', ar: 'تارانتيلا', region: 'fete', meter: '6/8', m: D68, bpm: [120, 180, 150],
    about: 'Tambourin en triolets, mandoline, accordéon : le Sud de l’Italie.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare', oud: 'mandole', lead: 'accordeon_sec' }, voic: { chords: 'guitare' }, floor: { chords: 45, oud: 62, lead: 64 },
    ots: ['accordeon_sec', 'mandole', 'clarinette', 'violon'], suites: { i2: '1 57 57 1 / 1m 57 57 1m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', '5:2 6:2 5:2 4:2 3:2 4:2', '5:4 3:2 1:4 r:2'],
    sec: {
      A: `tm X.x.x.X.x.x.
        bs [1|5,] a---..b---..
        ch [C4/.] ..a.a...a.a.`,
      B: `+A
        ou [1|3|5] a.b.c.b.c.b.
        gc B.....b.....`,
      C: `+B
        cs X.x.x.X.x.x.
        ld r:24 | 5:2 6:2 5:2 4:2 3:2 4:2 | 5:4 3:2 1:4 r:2`,
      D: `+C
        tm XxxxxxXxxxxx
        ld 1':2 7:2 1':2 2':2 1':2 7:2 | 6:4 5:2 6:4 r:2 | 5:2 4:2 5:2 6:2 5:2 4:2 | 3:4 2:2 1:4 r:2`,
    },
  },
  {
    id: 'sirtaki', fr: 'Sirtaki', ar: 'سيرتاكي', region: 'fete', meter: '4/4', m: Q, bpm: [72, 180, 104],
    about: 'Commence lent, puis accélère : bouzouki au plectre, guitare en pompe, contrebasse.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', oud: 'buzuq', lead: 'buzuq' }, voic: { chords: 'guitare' }, floor: { chords: 45, oud: 62, lead: 62 },
    ots: ['buzuq', 'accordeon', 'clarinette', 'violon'], suites: { i2: '1 4 5 1 / 1m 4m 5 1m', i3: '1 1 4 4 5 5 1 5 / 1m 1m 4m 4m 5 5 1m 5' }, chant: ['ld', "5:2 6:1 5:1 4:2 3:2 4:2 5:2 3:4", '4:2 5:1 4:1 3:2 2:2 3:2 2:2 1:4'],
    percu: 'tm',
    sec: {
      A: `bs [1|5,] a---....b---....
        ch [C4/.] ....a.......a...
        tm x...X...x...X...`,
      B: `+A
        bs [1|5,] a---b---a---b---
        ch [C4/.|C4\\.] ..a...a...a...a.
        cj B...s...B...s...`,
      C: `+B
        ou [1|3|5|1'] a.b.c.b.a.b.d.c.
        ld r:32 | 5:2 6:1 5:1 4:2 3:2 4:2 5:2 3:4 | 4:2 5:1 4:1 3:2 2:2 1:4 r:4`,
      D: `+C
        cj B.s.S.s.B.s.S.ss
        cl ....X.......X...
        ld 1':1 7:1 1':1 2':1 1':2 7:2 6:2 5:2 6:4 | 5:1 4:1 5:1 6:1 5:2 4:2 3:4 r:4 | r:32`,
    },
  },
  {
    id: 'balkan', fr: 'Danse des Balkans', ar: 'رقصة البلقان', region: 'fete', meter: '7/8', m: [7, 240, 14], bpm: [260, 460, 372],
    about: 'Sept croches, groupées deux, deux, trois. Clarinette, accordéon et cuivres.', jeu: 'percu', maqam: 'hijaz', modal: true, kit: 'kit_jazz',
    prog: { bass: 'trombone', chords: 'accordeon', lead: 'clarinette', strings: 'cuivres_courts' }, floor: { bass: 34, chords: 57, lead: 64, strings: 60 },
    ots: ['clarinette', 'accordeon', 'trompette', 'zurna'], chant: ['ld', '5:2 4:2 3:2 4:2 5:2 4:2 3:2', '2:2 3:2 2:2 1:8'],
    sec: {
      F: 'kt K...S...SsSsSs\nbs 1:4 5,:4 6,:2 7,:4', F2: 'kt K...SsSsSsSsSs\nbs 1:4 5,:4 6,:2 7,:4', F3: 'kt SsS.SsS.SsSsSs\nbs 1:4 5,:10', F4: 'kt Z...S...S.....\nbs 1!:4 r:10',
      A: `tl D...D...D.T.T.
        bs [1|5,] a---b---a---..
        ch [C3.] ..a...a...a.a.`,
      B: `+A
        tb D.T.D.T.DkT.Tk
        kt2 ..s...s...s.s.
        kt1 K...K...K.....`,
      C: `+B
        tb DkTkD.TkD.T.Tk
        bs [1|5,|3|7,] a---b-d-a---c-
        ch [C3.] ..a.a.a...a.aa
        ld r:14 | 5:2 4:2 3:2 4:2 5:2 4:2 3:2 | r:14 | 2:2 3:2 2:2 1:6 r:2`,
      D: `+C
        tb DkTkDkTkDkTkT=
        st (1 3 5)!.:4 r:10 | r:14 | (1 3 5).:4 (1 3 5).:4 r:6 | r:14
        ld 1':2 2':2 1':2 7:2 6:2 5:4 | r:14 | 4:2 5:2 4:2 3:2 2:2 3:4 | r:14`,
    },
  },
  {
    id: 'paso_doble', fr: 'Paso doble', ar: 'باسو دوبلي', region: 'fete', meter: '2/4', m: B2, bpm: [104, 132, 120],
    about: 'Marche d’arène : trompette, castagnettes, cuivres brefs.', jeu: 'marche', kit: 'kit_jazz',
    prog: { bass: 'trombone', chords: 'cuivres_courts', piano: 'guitare', lead: 'trompette' }, voic: { piano: 'guitare' }, floor: { bass: 34, chords: 55, piano: 45, lead: 62 },
    ots: ['trompette', 'cuivres', 'guitare', 'accordeon_sec'], suites: { i2: '1 b2 b2 1 / 1m b7 b6 5'.replace('1 b2 b2 1', '1 57 57 1'), i3: '1 4 57 1 1 4 57 57 / 4m b7 b6 5 4m b7 b6 5', e2: '4 57 1 / b6 5 1m' }, chant: ['ld', '5:2 5:1 6:1 5:2 4:2', '3:2 4:1 3:1 2:4'],
    sec: {
      A: `kt1 K...K...
        kt2 ..ss..s.
        bs [1.|5,.] a...b...
        ch [C3.] ..aa..a.`,
      B: `+A
        cs X.xxX.x.
        pn [C5/.|C4\\.] a.bba.b.`,
      C: `+B
        kt2 S.ssS.ss
        ch [C3.] .aa..aa.
        pn [C5/.|C4\\.] ab.ab.ab
        ld r:16 | 5:2 5:1 6:1 5:2 4:2 | 3:2 4:1 3:1 2:4`,
      D: `+C
        cs XxxxXxXx
        ch [C3!.|C3.] ..ab..a.
        kt3 Z....... | ........ | ........ | ........
        ld 1':2 1':1 2':1 1':2 7:2 | 6:2 7:1 6:1 5:4 | 4:2 4:1 5:1 4:2 3:2 | 2:2 3:1 2:1 1:4`,
    },
  },
  {
    id: 'farandole', fr: 'Farandole', ar: 'فاراندول', region: 'fete', meter: '6/8', m: D68, bpm: [104, 150, 126],
    about: 'Flûte et tambour de Provence, une seule marche de basse, reprise en rond.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'accordeon', lead: 'flute', oud: 'guitare' }, voic: { oud: 'guitare' }, floor: { chords: 57, lead: 72, oud: 45 },
    ots: ['flute', 'accordeon', 'violon', 'clarinette'], suites: { i2: '1 5 1 5 / 1m b7 1m 5', i3: '1 4 5 1 1 4 5 5 / 1m 4m b7 1m 1m 4m 5 5' }, chant: ['ld', '5:4 3:2 4:4 2:2', '3:2 2:2 1:2 5,:6'],
    percu: 'gc',
    sec: {
      A: `gc B...b.B...b.
        bs [1|5,] a-----b-----
        ou [C4/.] ....a.....a.`,
      B: `+A
        tm X...x.X...x.
        ch [C3?.] a...a.a...a.`,
      C: `+B
        tm X..xx.X..xx.
        ou [C4/.|C4\\.] ..b.a...b.a.
        ch [C3?.] a.a...a.a...
        ld r:24 | 5:4 3:2 4:4 2:2 | 3:2 2:2 1:2 5,:4 r:2`,
      D: `+C
        tm X.xxx.X.xxx.
        gc B.b.b.B.b.b.
        ch [C3?.|C3.] b..a.b..a.b.
        ou [C4/.] a...a.a...a.
        ld 1':4 5:2 6:4 5:2 | 4:4 3:2 2:4 r:2 | 5:2 4:2 3:2 4:2 3:2 2:2 | 1:6 r:6`,
    },
  },
  {
    id: 'twist', fr: 'Twist', ar: 'تويست', region: 'fete', meter: '4/4', m: Q, bpm: [140, 180, 162],
    about: 'Les surprises-parties des années 60 : guitare claire, orgue, saxophone.', jeu: 'rock', kit: 'kit_rock',
    prog: { bass: 'basse_mediator', chords: 'guitare_claire', piano: 'org_rotary', lead: 'saxo_tenor' }, voic: { piano: 'serre' }, floor: { chords: 45, piano: 60, lead: 55 }, vol: { piano: 0.8 },
    ots: ['org_rotary', 'saxo_tenor', 'guitare_claire', 'piano'], suites: { i2: '1 4 57 1 / 1m 4m 57 1m', i3: '1 1 4 4 1 57 1 57 / 1m 1m 4m 4m 1m 57 1m 57' }, chant: ['ld', '1:2 1:2 3m:2 3:2 5:4 3:4', '4:2 4:2 3:2 2:2 1:4 r:4'],
    sec: {
      A: `kt1 K...K.K.K...K...
        kt2 ....S.......S...
        kt3 h.h.h.h.h.h.h.h.
        bs [1|3|5|6] a.a.b.b.c.c.d.d.
        ch [(1, 5,)|(1, 6,)] a...b...a...b...`,
      B: `+A
        ch [(1, 5,)|(1, 6,)] a.a.b.b.a.a.b.b.
        pn [C3.] ..a...a...a...a.
        kt2 ....S.S.....S.SS
        kt3 j.h.j.h.j.h.j.H.`,
      C: `+B
        cl ....X.X.....X...
        bs [1|3|5|6|1'] a.b.c.d.e.d.c.b.
        pn [C3.] ..a.a.....a.a...
        ld r:32 | 1:2 1:2 3m:2 3:2 5:4 3:4 | 4:2 4:2 3:2 2:2 1:4 r:4`,
      D: `+C
        kt3 r.r.r.r.r.r.r.r.
        kt4 O.O.O.O.O.O.O.O.
        ld 1':2 1':2 7m:2 6:2 5:4 6:4 | 5:2 3m:2 3:2 1:2 r:8 | r:32`,
    },
  },
];
export const FETE = S.map(tonal);

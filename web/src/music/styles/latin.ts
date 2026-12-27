/* Amérique latine et Caraïbes. Les clefs (claves), le tumbao des congas, la cascara et les appuis de basse suivent l'usage de chaque genre ; les lignes sont écrites pour MyOrgue. */
import { tonal, type Tonal } from './tonal.ts';
type M = Tonal['m'];
const Q: M = [4, 480, 16],
  C: M = [4, 480, 8];
const S: Tonal[] = [
  {
    id: 'bossa', fr: 'Bossa nova', ar: 'بوسا نوفا', region: 'latin', meter: '4/4', m: C, bpm: [96, 168, 130],
    about: 'Guitare nylon syncopée, contrebasse, bord de caisse claire sur la clave de bossa.', jeu: 'balais', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'guitare', piano: 'rhodes', lead: 'flute' }, voic: { chords: 'jazz', piano: 'jazz' }, floor: { chords: 52, piano: 57, lead: 67 },
    ots: ['flute', 'saxo_tenor', 'guitare', 'vibraphone'], suites: { i2: '1maj7 6m7 2m7 57 / 1m7 b6maj7 2m7b5 57', i3: '4maj7 3m7 2m7 57 1maj7 6m7 2m7 57 / 4m7 b7 b3maj7 b6maj7 2m7b5 57 1m7 57', e2: '2m7 57 1maj7 / 2m7b5 57 1m6', e3: '4maj7 3m7 2m7 57 1maj9 / 4m7 b7 2m7b5 57 1m6' },
    chant: ['ld', "5:3 6:3 5:2", "3:3 2:2 1:3"],
    sec: {
      A: `kt1 k..kk..k
        kt2 R..R..R. | ..R..R..
        bs [1|5,] a--bb--a
        ch [C.|C] a.a..a.a | .a..a.a.`,
      B: `+A
        kt3 hghghghg
        mc xoXoxoXo`,
      C: `+B
        bs [1|5,|3|2] a--bb--a | a--cb--d
        kt3 hghgHghg
        ch [C.|C] a..a.a.a | .a.a..a.
        pn [C?] a--.a--- | ..a--.a-
        ld r:16 | r:2 5:1 6:2 1':3 | 7:2 6:1 5:3 r:2`,
      D: `+C
        kt3 ruruuruu
        ch [C!.|C.] a.b.ba.b | .a.bb.a.
        ld r:8 | r:1 3':1 2':1 1':2 6:3 | r:8 | 5:3 3:2 2:1 1:2`,
    },
  },
  {
    id: 'bossa_pop', fr: 'Bossa moderne', ar: 'بوسا حديثة', region: 'latin', meter: '4/4', m: Q, bpm: [72, 126, 98],
    about: 'Bossa au tempo de chanson : cajon, maracas en doubles croches, piano électrique.', jeu: 'percu',
    prog: { bass: 'basse_ronde', chords: 'guitare', piano: 'rhodes', lead: 'saxophone' }, voic: { chords: 'guitare', piano: 'jazz' }, floor: { chords: 45, piano: 57 },
    ots: ['saxophone', 'rhodes', 'flute', 'guitare'], suites: { i2: '1maj7 4maj7 2m7 57 / 1m7 4m7 b7 57', i3: '6m7 2m7 57 1maj7 6m7 2m7 57 57 / b6maj7 4m7 b7 b3maj7 b6maj7 2m7b5 57 57' }, chant: ['ld', "5:4 3':3 2':3 1':4 r:2", "7:3 6:3 5:6 r:4"],
    percu: 'cj',
    sec: {
      A: `cj B..b..S.B..b..S.
        mc X.x.X.x.X.x.X.x.
        bs [1|5,] a--..ab-..a---..
        ch [c1|c3|c4|c5] a..b.cd...b.c.d.`,
      B: `+A
        mc XxxxXxxxXxxxXxxx
        cv X..X...X..X.....
        pn [C?.|C?] a..a...b--......`,
      C: `+B
        cj B..bs.S.B.sb..Ss
        bs [1|5,|1'|7,] a--..ab-.ca---d.
        ch [c1|c3|c4|c5|c6] a..c.de...c.e.c.
        pn [C?.|C?] a--.a..b-.a.b--.
        ld r:48 | r:4 5:2 6:2 1':3 6:3 r:2`,
      D: `+C
        cg m.o.S.mOO.m.S.OO
        pn [C.|C] a..a..a.b--.a.a.
        ld r:16 | r:6 3':2 2':2 1':4 r:2 | r:16 | r:4 5:2 6:2 1':2 2':2 1':4`,
    },
  },
  {
    id: 'samba', fr: 'Samba', ar: 'سامبا', region: 'latin', meter: '4/4', m: Q, bpm: [84, 140, 104],
    about: 'Surdo sur le deuxième temps, pandeiro, tamborim et cavaquinho, basse en pompe.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'guitare', oud: 'banjo', piano: 'piano', lead: 'cuivres_courts' }, voic: { chords: 'guitare', oud: 'serre', piano: 'jazz' }, floor: { chords: 45, oud: 60, piano: 57, lead: 60 },
    ots: ['cuivres', 'flute', 'guitare', 'saxophone'], suites: { i2: '1 6m 2m 57 / 1m b6 2m7b5 57', i3: '4 4m6 1 67 2m7 57 1 57 / 4m b7 b3 b6 2m7b5 57 1m 57' }, chant: ['ld', '(1 3 5).:3 (1 3 5).:3 (1 4 6).:2 r:8', '(7, 2 4).:3 (7, 2 4).:3 (1 3 5):4 r:6'],
    sec: {
      A: `kt1 n...L...n...L.l.
        mc XxxXXxxXXxxXXxxX
        bs [1|5,] a--bb--aa--bb--a
        ch [C5/.|C4\\.] a..b.b.a..b.b.b.`,
      B: `+A
        ag H.L.LL.H.H.L.LL.
        ou [C3.] a.aa.a.aa.a.aa.a`,
      C: `+B
        kt2 ..x..x.x..x.x..x
        tm x.XxxxXxx.XxxxXx
        pn [C.] a..a..a...a.a...
        ld r:32 | r:16 | (1 3 5).:3 (1 3 5).:3 (1 4 6).:2 r:8`,
      D: `+C
        kt1 n..nL..nn..nL.lL
        bs [1|5,|1'] a--bb-caa--bb-ca
        kt2 x.xS.xxSx.xS.xSx
        ou [C3.] aaa.aaa.aaa.aaa.
        pn [C.] a.aa..a..aa.a...
        ld (1 3 5)!.:3 (1 3 5).:1 r:2 (1 4 6)!.:2 r:8 | r:16 | (7, 2 4).:3 (7, 2 4).:3 (1 3 5)!:4 r:6 | r:16`,
    },
  },
  {
    id: 'batucada', fr: 'Batucada', ar: 'باتوكادا', region: 'latin', meter: '4/4', m: Q, bpm: [100, 150, 126],
    about: 'Le défilé : surdos, caisses, tamborims, agogo et sifflet. Les percussions d’abord.', jeu: 'latin', kit: 'kit_rock',
    prog: { bass: 'basse_ronde', chords: 'guitare', lead: 'cuivres' }, voic: { chords: 'guitare' }, floor: { chords: 45, lead: 60 },
    ots: ['cuivres', 'trompette', 'flute', 'guitare'], suites: { i2: '1 1 57 57 / 1 1 57 57', i3: '1 6m 2m 57 1 6m 2m 57 / 1 b6 2m7b5 57 1 b6 2m7b5 57' }, chant: ['ld', "5:3 5:1 6:2 5:2 1':4 r:4", "2':3 1':1 7:2 6:2 5:4 r:4"],
    sec: {
      A: `kt1 l...L...l...L.L.
        kt2 sssSsssSssSsssSs
        ag H.L.LL.H.H.L.LL.
        bs [1|5,] a---b---a---b.b.`,
      B: `+A
        mc XxXxXxXxXxXxXxXx
        tp r.R.rR.r.R.rR.r.
        ch [C5/.|C4\\.] a..b.b.a..b.b.b.`,
      C: `+B
        kt2 SssSssSsSssSssSs
        tp r.RrrR.rR.r.RrR.
        ch [C5/.|C4\\.] a.bb.ba.bb.ba.b.
        cg o.OO.o.OO.o.OO.o
        ld r:48 | 5:3 5:1 6:2 5:2 1':4 r:4`,
      D: `+C
        sf X..X..X.....X.X. | L............... | X..X..X.....X.X. | ................
        kt1 l..lL.L.l..lL.LL
        ag HHL.LLH.HHL.LL.L
        cg oOOooOOooOOooOOo
        ld 3':3 3':1 2':2 1':2 2':4 r:4 | r:16 | 2':3 1':1 7:2 6:2 5:4 r:4 | r:16`,
    },
  },
  {
    id: 'salsa', fr: 'Salsa', ar: 'سالسا', region: 'latin', meter: '4/4', m: C, bpm: [150, 220, 184],
    about: 'Clave deux-trois, tumbao des congas, montuno de piano, basse qui anticipe, cuivres.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'contrebasse', piano: 'piano', lead: 'cuivres_courts', strings: 'trombone' }, floor: { piano: 55, lead: 60, strings: 50 },
    ots: ['cuivres', 'trombone', 'piano', 'trompette'], suites: { i2: '1 4 5 4 / 1m 4m 57 4m', i3: '1 4 5 4 1 4 5 5 / 1m 4m 57 4m b6 57 1m 57', e2: '4 57 1 / 4m 57 1m', e3: '1 4 57 57 1 / 1m 4m 57 57 1m' }, chant: ['ld', '(1 3 5).:1 r:1 (1 3 5).:1 (1 4 6).:2 r:3', '(7, 2 5).:1 r:1 (7, 2 5).:1 (1 3 5):3 r:2'],
    percu: 'cg',
    sec: {
      A: `cv ..X.X... | X..X..X.
        cg mhShmhOO
        mc XxXxXxXx
        bs r:3 5,:3 1:2
        pn [(1 1')|(3 5)|(5, 5)] a.bc.b.a | .b.a.b.b`,
      B: `+A
        tp R.r.Rr.R | r.Rr.R.R
        bg HhlhHhLh`,
      C: `+B
        cb X.x.X.x. | X.x.Xxx.
        cg mhShmhOO | mhShTTOO
        pn [(1 1' 3')|(3 5)|(5, 5)|(2 4)] a.bc.b.a | .b.d.b.b
        ld r:16 | r:8 | (1 3 5)!.:1 r:1 (1 3 5).:1 (1 4 6).:2 r:3`,
      D: `+C
        kt1 ........ | ........ | ........ | ....Z...
        tp H..h.Hl. | R.Rr.R.R
        cb X.xxX.xx | X.xxXxxx
        ld (1 3 5)!.:1 (1 3 5).:2 r:1 (1 4 6)!.:2 r:2 | r:8 | (7, 2 5).:2 (7, 2 5).:1 (1 3 5)!:3 r:2 | r:8
        st r:8 | r:4 5:1 6:1 5:1 3:1 | r:8 | 2:2 3:1 1:3 r:2`,
    },
  },
  {
    id: 'son_cubain', fr: 'Son cubain', ar: 'سون كوبي', region: 'latin', meter: '4/4', m: C, bpm: [120, 190, 156],
    about: 'Clave trois-deux, bongos, maracas, guitare en guajeo, contrebasse et trompette bouchée par la distance.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare', oud: 'guitare_folk', lead: 'trompette' }, voic: { chords: 'guitare' }, floor: { chords: 45, oud: 57, lead: 62 },
    ots: ['trompette', 'guitare', 'flute', 'piano'], suites: { i2: '1 4 57 57 / 1m 4m 57 57', i3: '1 4 1 57 1 4 57 1 / 1m 4m 1m 57 1m 4m 57 1m' }, chant: ['ld', "5:2 6:1 5:2 3:3", '4:2 3:1 2:2 1:3'],
    percu: 'bg',
    sec: {
      A: `cv X..X..X. | ..X.X...
        mc XxXxXxXx
        bs r:3 5,:3 1:2
        ou [1|3|5|1'] .bcd.cbc | .bcd.cba`,
      B: `+A
        bg HhlhHhLh
        ch [C4/.|C4\\.] ..a.b.a. | ..ab..a.`,
      C: `+B
        cg mhShmhOO
        ou [1|3|5|1'|6] .bcd.cbc | .bed.ebc
        ld r:16 | 5:2 6:1 5:2 3:3 | 4:2 3:1 2:2 1:3`,
      D: `+C
        cb X.x.X.x.
        ch [C4/.|C4\\.] .ba.b.ab | .bab..ab
        bs 1:3 5,:3 1:2 | r:3 5,:3 7,:2
        ld 1':1 2':1 3':2 1':1 6:3 | r:8 | 5:1 6:1 1':2 6:1 5:3 | r:8`,
    },
  },
  {
    id: 'chacha', fr: 'Cha-cha-cha', ar: 'تشا تشا', region: 'latin', meter: '4/4', m: C, bpm: [104, 136, 120],
    about: 'Güiro long-court-court, cloche à la noire, violons et flûte de charanga.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'contrebasse', piano: 'piano', strings: 'cordes_courtes', lead: 'flute' }, voic: { piano: 'serre' }, floor: { piano: 60, strings: 64, lead: 72 },
    ots: ['flute', 'piano', 'violon', 'cuivres'], suites: { i2: '1 4 57 4 / 1m 4m 57 4m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', "5:1 5:1 6:1 5:1 3:2 5:2", '4:1 3:1 2:2 1:2 r:2'],
    percu: 'cg',
    sec: {
      A: `gu L.sSL.sS
        cb X.x.X.x.
        bs 1:3 3:1 5:2 5,:1 7,:1
        pn [C3.|C3!.] ..a...ab`,
      B: `+A
        cg mhShmhOO
        kt1 k...k...`,
      C: `+B
        tp r.r.r.HH
        st [(1 1')|(3 3')|(5 5')|(6 6')] a.bc.b.. | a.cd.c..
        pn [C3.|C3!.] ..a.a.bb`,
      D: `+C
        cb X.xxX.xx
        pn [C3.|C3!.] .aa..aab
        ld r:8 | 5':1 5':1 6':1 5':1 3':2 r:2 | r:8 | 4':1 3':1 2':2 1':2 r:2
        bs 1:2 1:1 3:1 5:2 6:1 5:1 | 4:2 4:1 3:1 2:2 5,:1 7,:1`.replace('4:2 4:1 3:1 2:2 5,:1 7,:1', '1:2 1:1 3:1 5:2 5,:1 7,:1'),
    },
  },
  {
    id: 'rumba_bolero', fr: 'Rumba boléro', ar: 'رومبا بوليرو', region: 'latin', meter: '4/4', m: Q, bpm: [72, 124, 96],
    about: 'Rumba des salons : maracas en croches, bongos, deux guitares, basse en blanche et deux noires.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare', piano: 'piano', lead: 'trompette', strings: 'violon' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 45, piano: 60, lead: 62, strings: 64 },
    ots: ['trompette', 'violon', 'guitare', 'saxophone'], suites: { i2: '1 6m 2m 57 / 1m b6 4m 57', i3: '4 1 57 1 4 1 57 57 / 4m 1m 57 1m 4m 1m 57 57' }, chant: ['ld', '5:4 6:2 5:2 3:6 r:2', '4:4 3:2 2:2 1:6 r:2'],
    percu: 'bg',
    sec: {
      A: `mc X.x.X.x.X.x.X.x.
        bg H.h.l.h.H.h.L.h.
        bs [1|5,] a------.b---a---
        ch [c1|c3|c4|c5] a.b.c.d.a.c.b.c.`,
      B: `+A
        cv X..X..X...X.X...
        cg m.h.S.h.m.h.O.O.`,
      C: `+B
        pn [C3.|C3?.] ..a.b.a...a.b.a.
        bs [1|5,|3|7,] a------.b---a--- | a------.c---bbd-
        st r:32 | 5:4 6:2 5:2 3:6 r:2 | r:16`,
      D: `+C
        bg HhlhHhlhHhlhLhll
        ld r:16 | r:8 1':2 7:2 6:4 | r:16 | r:4 5:2 4:2 3:4 r:4`,
    },
  },
  {
    id: 'rumba_gitane', fr: 'Rumba gitane', ar: 'رومبا غجرية', region: 'latin', meter: '4/4', m: Q, bpm: [92, 136, 112],
    about: 'Guitares nylon grattées, palmas et cajon : Camargue et Catalogne.', jeu: 'percu',
    prog: { bass: 'basse_ronde', chords: 'guitare', oud: 'guitare', lead: 'guitare' }, voic: { chords: 'guitare', oud: 'guitare' }, floor: { chords: 40, oud: 45, lead: 62 }, vol: { chords: 1.15 },
    ots: ['guitare', 'accordeon', 'violon', 'trompette'], suites: { i2: '1 b7 b6 5 / 1m b7 b6 5', i3: '4m 1m 5 1m 1m b7 b6 5 / 4m 1m 5 1m 1m b7 b6 5', e2: 'b6 5 1 / b6 5 1m', e3: '4 1 b6 5 1 / 4m 1m b6 5 1m' }, chant: ['ld', "5:1 6:1 5:1 4:1 3:2 4:2 5:4 r:4", '4:1 5:1 4:1 3:1 2:2 3:2 1:4 r:4'],
    percu: 'cj',
    sec: {
      A: `ch [C!/|C\\.|x|C/.] a..b.cb.da.b.cbb
        cj B..s..B.S...B.s.
        pa ....X.......X...
        bs [1|5,] a--...a-b-....a-`,
      B: `+A
        pa ..x.X.x...x.X.xx
        ou [C5!/|C4\\.|x] ....a..b....a.bb`,
      C: `+B
        bs [1|5,|1'|7,] a--..aa-b-.c..ad
        ch [C!/|C\\.|x|C/.] a..bdcb.a.dbacb.
        ou [C5!/|C4\\.|x] ..a...b.a...b.ab
        cj B..sS.B.S.sbB.Ss
        ld r:48 | 5:1 6:1 5:1 4:1 3:2 4:2 5:4 r:4`,
      D: `+C
        pa x.XxX.xXx.XxX.XX
        ch [C!/|C\\.|x|C/.] a.dbacbbda.bacbb
        cs ....XxX.....XxXx
        ld r:16 | r:8 1':1 2':1 1':1 7:1 1':4 | r:16 | 4:1 5:1 4:1 3:1 2:2 3:2 1:4 r:4`,
    },
  },
  {
    id: 'merengue', fr: 'Merengue', ar: 'ميرينغي', region: 'latin', meter: '4/4', m: Q, bpm: [112, 160, 136],
    about: 'Tambora à la baguette, güira continue, basse sur les temps, saxophones en arpèges.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'basse', piano: 'piano', lead: 'saxophone', strings: 'cuivres_courts' }, floor: { piano: 57, lead: 62, strings: 60 },
    ots: ['saxophone', 'accordeon', 'trompette', 'piano'], suites: { i2: '1 57 57 1 / 1m 57 57 1m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', "1:1 3:1 5:1 1':1 5:1 3:1 5:1 3:1 1:1 3:1 5:1 1':1 5:2 3:2", "1:1 4:1 6:1 1':1 6:1 4:1 6:1 4:1 1:1 3:1 5:1 3:1 1:4"],
    sec: {
      A: `ca X.xxX.xxX.xxX.xx
        tl T..TT.D.T..TD.DD
        bs [1|5,] a---a---b---b---
        pn [(1 1')|(3 5)|(5, 5)] a..bc..b.c.b.c.b`,
      B: `+A
        kt1 K...K...K...K...
        cg m.S.m.OOm.S.m.OO`,
      C: `+B
        bs [1|5,|3] a---c---b---b.b.
        tl T..TT.D.TT.TD.DD
        ld [1|3|5|1'] abcdcbcbabcdcbcb | ................
        pn [(1 1' 3')|(3 5)|(5, 5)] a..bc..b.c.b.c.b`,
      D: `+C
        cb X...X...X...X.X.
        pn [(1 1' 3')|(3 5)|(5, 5)|(2 4)] a.bcab.c.d.cbd.b
        st r:16 | (1 3 5)!.:2 r:1 (1 3 5).:1 r:2 (1 4 6).:2 r:8
        ld [1|3|5|1'|6|4] abcdcbcbabcdcbcb | afedefefbcdcb...`,
    },
  },
  {
    id: 'bachata', fr: 'Bachata', ar: 'باتشاتا', region: 'latin', meter: '4/4', m: Q, bpm: [104, 144, 126],
    about: 'Requinto arpégé, bongos dont le grave tombe sur le quatrième temps, güira.', jeu: 'percu',
    prog: { bass: 'basse', chords: 'guitare_claire', oud: 'guitare_claire', lead: 'guitare_claire' }, voic: { chords: 'guitare', oud: 'guitare' }, floor: { chords: 45, oud: 57, lead: 64 },
    ots: ['guitare_claire', 'accordeon', 'trompette', 'violon'], suites: { i2: '1 6m 4 5 / 1m b7 b6 5', i3: '4 5 3m 6m 4 5 1 5 / 4m b7 b3 b6 4m 5 1m 5' }, chant: ['ld', "5:2 6:1 5:1 3:2 5:2 1':4 r:4", "7:2 6:1 5:1 4:2 3:2 2:4 r:4"],
    percu: 'bg',
    sec: {
      A: `bg H.hhH.hhH.hhL.ll
        ca x.x.x.x.x.x.x.x.
        bs [1|3|5] a-..b-..c-......
        ou [c3|c4|c5|c6] a.b.c.b.a.b.c...`,
      B: `+A
        ca X.xxX.xxX.xxX.xx
        ou [c3|c4|c5|c6] a.bcb.cda.bcb...
        kt1 K.......K.......
        ch [C4\\.|x] ..a...a...a.b.b.`.replace('kt1 K.......K.......\n        ', ''),
      C: `+B
        bs [1|3|5|6] a-..b-..c-..d.c.
        cb X.x.X.x.X.x.X.x.
        ch [C4\\.|x|C4/.] ..ac..a.b.ac..ac
        ld r:48 | 5:2 6:1 5:1 3:2 5:2 1':4 r:4`,
      D: `+C
        bg HhhhHhhhHhhhLlLl
        ou [c3|c4|c5|c6] abcdcbcdabcdcbcb
        cb X.xxX.x.X.xxX.X.
        ld r:16 | r:8 3':1 2':1 1':2 2':4 | r:16 | 7:2 6:1 5:1 4:2 3:2 2:4 r:4`,
    },
  },
  {
    id: 'cumbia', fr: 'Cumbia', ar: 'كومبيا', region: 'latin', meter: '4/4', m: C, bpm: [76, 116, 94],
    about: 'Basse en blanche et deux noires, accordéon à contretemps, clarinette.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'accordeon', lead: 'clarinette' }, floor: { chords: 60, lead: 64 },
    ots: ['accordeon', 'clarinette', 'flute', 'trompette'], suites: { i2: '1 5 5 1 / 1m b7 5 1m', i3: '4 1 5 1 4 1 5 5 / 4m 1m 5 1m b6 b7 5 5' }, chant: ['ld', "5:1 5:1 6:1 5:1 3:2 5:2", '4:1 3:1 2:1 3:1 1:2 r:2'],
    sec: {
      A: `gu L.sSL.sS
        kt1 K...K...
        bs [1|3|5] a---b-c-
        ch [C3.] ..a...a.`,
      B: `+A
        cg m.S.m.OO
        kt2 ..R...R.`,
      C: `+B
        mc XxXxXxXx
        bs [1|3|5|5,] a---b-c- | a---b-d-
        ld r:16 | 5:1 5:1 6:1 5:1 3:2 5:2 | 4:1 3:1 2:1 3:1 1:2 r:2`,
      D: `+C
        cb X.x.X.xx
        ch [C3!.|C3.] ..a.b.a.
        ld 1':1 2':1 1':1 6:1 5:2 6:2 | 5:1 3:1 5:1 6:1 5:2 r:2 | r:16`,
    },
  },
  {
    id: 'beguine', fr: 'Béguine', ar: 'بيغين', region: 'latin', meter: '4/4', m: C, bpm: [92, 136, 112],
    about: 'La béguine des Antilles : clarinette, trombone, banjo et chacha.', jeu: 'latin', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'banjo', piano: 'piano', lead: 'clarinette', strings: 'trombone' }, voic: { piano: 'serre', chords: 'serre' }, floor: { chords: 57, piano: 60, lead: 65, strings: 50 },
    ots: ['clarinette', 'trombone', 'banjo', 'piano'], suites: { i2: '1 57 57 1 / 1m 57 57 1m', i3: '1 4 57 1 1 4 57 57 / 1m 4m 57 1m 1m 4m 57 57' }, chant: ['ld', "5:1 6:1 5:1 3:1 5:2 1':2", '7:1 6:1 5:1 4:1 3:2 r:2'],
    sec: {
      A: `wb L.hhl.h.
        mc XxXxXxXx
        bs [1|5,|3] a---c-b-
        ch [C3.] a.aaa.a.`,
      B: `+A
        kt1 k...k...
        kt2 ..s...ss
        pn [C3.] ..a.a.a.`,
      C: `+B
        kt2 ..s.s.ss
        bs [1|5,|3|6,] a-ac-b-d
        ch [C3.|C3?.] ab.aab.a
        ld r:16 | 5:1 6:1 5:1 3:1 5:2 1':2 | 7:1 6:1 5:1 4:1 3:2 r:2`,
      D: `+C
        kt2 s.sSs.sS
        pn [C3.] .aa.a.aa
        ch [C3.|C3?.] a.baab.a
        st r:4 3:1 4:1 5:2 | r:8 | r:4 2:1 3:1 1:2 | r:8
        ld 1':1 2':1 3':2 2':1 1':1 6:2 | r:8 | 5:1 6:1 1':2 6:1 5:1 3:2 | r:8`,
    },
  },
  {
    id: 'zouk_love', fr: 'Zouk love', ar: 'زوك لوف', region: 'latin', meter: '4/4', m: Q, bpm: [72, 104, 88],
    about: 'Bord de caisse claire en trois-trois-deux, basse ronde, piano électrique et guitare claire.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'guitare_claire', piano: 'rhodes', lead: 'saxophone' }, voic: { chords: 'guitare', piano: 'jazz' }, floor: { chords: 52, piano: 57 },
    ots: ['saxophone', 'rhodes', 'syn_lead', 'flute'], suites: { i2: '4maj7 57 3m7 6m7 / b6maj7 b7 4m7 1m7', i3: '4maj7 57 3m7 6m7 2m7 57 1maj7 57 / b6maj7 b7 4m7 1m7 b6maj7 b7 1m7 1m7' }, chant: ['ld', "5:3 6:1 1':4 6:2 5:2 3:2 r:2", "2:3 3:1 5:4 3:2 2:2 1:2 r:2"],
    sec: {
      A: `kt1 K.......K.......
        kt2 ...R..R....R..R.
        kt3 h.g.h.g.h.g.h.g.
        bs [1|5,] a-----a-a---b-..
        pn [C?] a-----a---------`,
      B: `+A
        kt4 g.gXg.gX`.replace('kt4 g.gXg.gX', 'mc X.xxX.xxX.xxX.xx') + `
        ch [C4\\.|x|C4/.] ..ab..a.b.ab..a.`,
      C: `+B
        kt1 K..k....K..k..k.
        bs [1|5,|1'|7,] a--..aa-a--.b-cd
        ch [C4\\.|x|C4/.] .bab..ab.bab..ab
        pn [C?|C.] a-----a---a-b...
        ld r:48 | 5:3 6:1 1':4 6:2 5:2 3:2 r:2`,
      D: `+C
        kt2 ...S..S....S..S.
        cg ..o...OO..o...OO
        pn [C|C.] a--b--b-..b...b.
        ld r:16 | r:8 3':2 2':2 1':4 | r:16 | 2:3 3:1 5:4 3:2 2:2 1:2 r:2`,
    },
  },
  {
    id: 'zouk_beton', fr: 'Zouk béton', ar: 'زوك', region: 'latin', meter: '4/4', m: Q, bpm: [108, 144, 126],
    about: 'Le zouk de carnaval : grosse caisse à la noire, ti-bwa, basse mobile et section de cuivres.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse_mediator', chords: 'guitare_claire', piano: 'piano', lead: 'cuivres' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 52, piano: 60, lead: 60 },
    ots: ['cuivres', 'syn_brass', 'trombone', 'guitare_claire'], suites: { i2: '1 4 5 5 / 1m b7 b6 5', i3: '6m 4 1 5 6m 4 5 5 / 4m b7 b3 b6 4m b7 1m 5' }, chant: ['ld', '(1 3 5).:3 (1 3 5).:3 (1 4 6).:2 (1 3 5):4 r:4', '(7, 2 5).:3 (7, 2 5).:3 (1 3 5).:2 r:8'],
    sec: {
      A: `kt1 K...K...K...K...
        kt2 ...R..R....R..R.
        kt3 h.j.h.j.h.j.h.j.
        wb H..h..H.h..H..h.
        bs [1|5,|1'] a..a..b.a..c..b.`,
      B: `+A
        ch [C4\\.|x|C4/.] a.cba.cba.cba.cb
        pn [C3.] ..a..a....a..a..`,
      C: `+B
        kt4 ....C.......C...
        bs [1|5,|1'|3|7,] a..a..b.d..b.ce.
        ch [C4\\.|x|C4/.] a.bca.bca.bca.bc
        pn [C3.] .a..a.a..a..a.a.
        ld r:32 | (1 3 5).:3 (1 3 5).:3 (1 4 6).:2 (1 3 5):4 r:4 | r:16`,
      D: `+C
        kt3 h.H.h.H.h.H.h.H.
        cb X.xxX.xxX.xxX.xx
        ld (1 3 5)!.:2 r:1 (1 3 5).:1 r:2 (1 4 6)!.:2 r:2 (1 3 5):4 r:2 | r:16 | (7, 2 5).:3 (7, 2 5).:3 (1 3 5)!:4 r:6 | r:16`,
    },
  },
  {
    id: 'latin_pop', fr: 'Pop latine', ar: 'بوب لاتيني', region: 'latin', meter: '4/4', m: Q, bpm: [80, 126, 100],
    about: 'Guitare nylon et cuivres, congas, batterie légère : la chanson latine d’aujourd’hui.', jeu: 'latin', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'guitare', piano: 'piano', lead: 'trompette', strings: 'cuivres_courts' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 45, piano: 60, lead: 62, strings: 60 },
    ots: ['trompette', 'guitare', 'piano', 'saxophone'], suites: { i2: '6m 4 1 5 / 1m b6 b3 b7', i3: '6m 4 1 5 6m 4 5 5 / 1m b6 b3 b7 1m b6 5 5' }, chant: ['ld', "3':3 2':1 1':4 5:2 6:2 1':2 r:2", "7:3 6:1 5:4 3:4 r:4"],
    sec: {
      A: `kt1 K.....K.K.....k.
        kt2 ....R.......R...
        cg m.h.S.h.m.h.O.O.
        bs [1|5,] a-....a-b-....a-
        ch [c1|c3|c4|c5] a..bc.d...bcd.c.`,
      B: `+A
        kt2 ....S.......S...
        kt3 h.h.h.h.h.h.h.h.
        pn [C3.|C3] a..a..b---......`,
      C: `+B
        mc XxxxXxxxXxxxXxxx
        ch [C!/|C\\.|x|C/.] a..b.cb.da.b.cb.
        ld r:48 | 3':3 2':1 1':4 5:2 6:2 1':2 r:2`,
      D: `+C
        kt3 h.H.h.H.h.H.h.H.
        cb X...X...X...X...
        ch [C!/|C\\.|x|C/.] a.dbacbbda.bacbb
        pn [C3.|C3] a..a..b.a..a..b.
        st (1 3 5)!.:2 r:1 (1 3 5).:1 r:12 | r:16 | (1 4 6)!.:2 r:1 (1 4 6).:1 r:2 (1 3 5).:2 r:8 | r:16
        ld r:16 | r:6 5:2 6:2 1':4 r:2 | r:16 | 7:3 6:1 5:4 3:4 r:4`,
    },
  },
  {
    id: 'latin_urbain', fr: 'Latin urbain', ar: 'لاتيني حضري', region: 'latin', meter: '4/4', m: Q, bpm: [80, 108, 94],
    about: 'Grosse caisse à la noire et caisse claire en trois-trois-deux, basse profonde, guitare nylon.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse_ronde', chords: 'guitare', piano: 'cordes_pincees', lead: 'trompette' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 52, piano: 64, lead: 62 },
    ots: ['syn_lead', 'guitare', 'trompette', 'piano'], suites: { i2: '6m 4 1 5 / 1m b6 b3 b7', i3: '6m 4 1 5 6m 4 1 5 / 1m b6 b3 b7 1m b6 b3 b7' }, chant: ['ld', "5:3 3:3 5:2 6:4 5:4", '3:3 2:3 1:4 r:6'],
    sec: {
      A: `kt1 K...K...K...K...
        kt2 ...S..S....S..S.
        bs [1|5,] a-----..a--...b-
        ch [c1|c3|c4|c5] a..b..c.d..c..b.`,
      B: `+A
        kt3 h.g.h.g.h.g.h.g.
        pn [C3.] a..a..a.a..a..a.`,
      C: `+B
        kt4 ....C.......C...
        bs [1|5,|3] a-----a-c--...b-
        ch [c1|c3|c4|c5] a..c..d.b..d..c.
        pn [C3.] ...a..a....a..a.
        ld r:48 | 5:3 3:3 5:2 6:4 5:4`,
      D: `+C
        kt3 hgghgghghgghgghg
        tp ............l.LH
        ch [c1|c3|c4|c5|c6] acbdcbecacbdcbeb
        ld r:16 | r:8 1':3 6:3 5:2 | r:16 | 3:3 2:3 1:4 r:6`,
    },
  },
];
export const LATIN = S.map(tonal);

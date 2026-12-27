/* Pop, rock, ballades, disco, funk, jazz, swing, country, reggae, valses, tangos et marches.
   Rythmiques d'usage courant dans chaque genre, écrites pour MyOrgue : aucune ligne n'est reprise d'un enregistrement ou d'un autre instrument. */
import { tonal, type Tonal } from './tonal.ts';
type M = Tonal['m'];
const Q: M = [4, 480, 16],
  T: M = [4, 480, 12],
  V: M = [3, 480, 12],
  D12: M = [4, 720, 12],
  D68: M = [2, 720, 12];
const S: Tonal[] = [
  /* ---------- Pop ---------- */
  {
    id: 'pop_etouffee', fr: 'Pop guitare étouffée', ar: 'بوب جيتار', region: 'occident', meter: '4/4', m: Q, bpm: [84, 150, 116],
    about: 'Guitare étouffée de la paume en croches, basse courte, batterie sèche : chaque instrument s’entend séparément.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'guitare_etouffee', piano: 'guitare_claire', oud: 'guitare_claire', strings: 'cordes_courtes' },
    voic: { chords: 'guitare', piano: 'guitare', oud: 'guitare' }, floor: { chords: 45, piano: 45, oud: 45, strings: 60 },
    ots: ['piano', 'guitare_claire', 'org_rotary', 'saxophone'],
    suites: { i2: '1 5 6m 4 / 1 b7 b6 b7', i3: '4 5 1 6m 4 5 1 5 / b6 b7 1 b3 b6 b7 1 b7', e2: '4 5 1 / b6 b7 1', e3: '6m 4 5 1 1 / b6 b7 5 1 1' },
    chant: ['ou', 'c4:4 c5:4 c6:4 c5:4', 'c4:4 c3:4 c4:8'],
    sec: {
      A: `kt1 K...S.k.K...S...
        kt2 j.g.j.g.j.g.j.g.
        bs [1|5,] a.a.a.a.a.a.a.b.
        ch [c1|c3|c4|c5] a.b.c.b.a.b.c.b.`,
      B: `+A
        kt1 K...S.k.K.k.S...
        ch [c1|c3|c4|c5|c6] a.c.d.c.a.c.e.c.
        pn [C5\\.] ....a.......a..a`,
      C: `+B
        kt2 j.g.j.g.j.g.j.H.
        bs [1|5,|1'|7,] a.a.a.c.a.a.b.d.
        ou c5:4 c6:4 c5:2 c4:6`,
      D: `+C
        kt1 K..kS.k.K.k.S..x
        kt2 hghghghghghghgHg
        kt3 ....O.......O...
        pn [C/|C\\.|C5\\.] a--b....a-.b..c.`,
    },
  },
  {
    id: 'pop_8', fr: 'Pop à huit temps', ar: 'بوب', region: 'occident', meter: '4/4', m: Q, bpm: [84, 150, 118],
    about: 'La batterie en croches, le piano sur les temps, la guitare folk battue. Convient à la plupart des chansons.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse_mediator', chords: 'guitare_folk', piano: 'piano', strings: 'cordes' }, voic: { chords: 'guitare', piano: 'serre', strings: 'large' },
    floor: { chords: 40, piano: 57, strings: 55 }, ots: ['piano', 'guitare_folk', 'saxophone', 'cordes'],
    suites: { i2: '1 6m 4 5 / 1 b6 b3 b7', i3: '6m 4 1 5 6m 4 5 5 / b6 b3 b7 1 b6 b3 b7 b7' }, chant: ['pn', 'c3:4 c4:4 c3:4 c2:4', '3:2 2:2 1:4 2:4 5:4'],
    sec: {
      A: `kt1 K...S...K.K.S...
        kt2 h.h.h.h.h.h.h.h.
        bs [1|5,] a-..a.a-a-..a.b-
        pn [C3?] a---a---a---a---`,
      B: `+A
        ch [C/|C\\.|C?\\.] a--.b-c.c.b.b-c.`,
      C: `+B
        kt1 K...S...K.K.S.k.
        kt2 j.h.j.h.j.h.j.H.
        bs [1|5,|7,] a-..a.a-a-a.b.c-
        ch [C/|C\\.|C?\\.] a-.bc.b.a-.bc.bc`,
      D: `+C
        kt1 K.k.S..kK.K.S..s
        kt2 r.u.r.u.r.u.r.u.
        kt3 ....O.......O... | ....O.......O... | ....O.......O... | ....O.......O.OO
        pn [C3|C3?] a.b.a.b.a.b.a.b.`,
    },
  },
  {
    id: 'pop_16', fr: 'Pop en doubles croches', ar: 'بوب ناعم', region: 'occident', meter: '4/4', m: Q, bpm: [66, 116, 92],
    about: 'Charleston en doubles croches, piano électrique et guitare claire arpégée. Le tempo des chansons modérées.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'guitare_claire', piano: 'rhodes', lead: 'saxophone' }, voic: { chords: 'guitare', piano: 'jazz' }, floor: { chords: 45, piano: 57 },
    ots: ['saxophone', 'rhodes', 'flute', 'piano'], suites: { i2: '1maj7 6m7 2m7 57', i3: '4maj7 3m7 2m7 57 1maj7 6m7 2m7 57' }, chant: ['ld', "5:4 3':2 2':2 1':6 r:2", "7:4 6:2 5:2 3:6 r:2"],
    sec: {
      A: `kt1 K.....k.K.k.....
        kt2 ....R.......R...
        kt3 hggghggghggghggg
        bs [1|5,] a---..a-a-.a..b.
        pn [C?] a-----a-a-------`,
      B: `+A
        kt2 ....S.......S...
        ch [c1|c3|c4|c5] a.b.c.d.c.b.c.b.`,
      C: `+B
        kt1 K..k..k.K.k...k.
        kt3 hggghgHghggghgHg
        ch [c1|c3|c4|c5|c6] a.c.d.e.b.d.c.d.
        pn [C?|C.] a-----a-a---b.b.
        bs [1|5,|1'|7,] a---.aa-c-.a..bd
        ld r:48 | r:4 5:2 6:2 1':4 r:4`,
      D: `+C
        kt2 ....S..x.x..S..x
        kt3 hghghghghghghgHg
        pn [C|C.] a..b..a.a..b..b.
        ld r:16 | r:8 3':2 2':2 1':4 | r:16 | r:4 5:2 6:2 1':2 2':2 1':4`,
    },
  },
  {
    id: 'pop_acoustique', fr: 'Pop acoustique', ar: 'بوب أكوستيك', region: 'occident', meter: '4/4', m: Q, bpm: [76, 140, 102],
    about: 'Deux guitares folk, cajon et maracas. Ni batterie ni électricité.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', oud: 'guitare', piano: 'piano' }, voic: { chords: 'guitare', oud: 'guitare', piano: 'large' }, floor: { chords: 40, oud: 45, piano: 48 },
    ots: ['guitare_folk', 'piano', 'violon', 'harmonica'], suites: { i2: '1 5 6m 4 / 1 b7 b6 b7', i3: '6m 4 1 5 6m 4 5 5 / b6 b3 b7 1 b6 b3 b7 b7' }, chant: ['ou', 'c4:2 c5:2 c6:2 c5:2 c4:4 c3:4', 'c4:2 c5:2 c4:4 c3:8'],
    percu: 'cj',
    sec: {
      A: `cj B...S...B.B.S...
        ch [C/|C\\.|C?\\.] a---c-b-..b-c-b-
        bs [1|5,] a-------a-----b-`,
      B: `+A
        cj B..sS.s.B.BsS.s.
        mc x.x.X.x.x.x.X.x.
        ch [C/|C\\.|C?/.] a-.bc.b.a-.bc.b.`,
      C: `+B
        ou [c3|c4|c5|c6] a.b.c.b.a.b.d.b.
        ch [C/|C\\.|C?/.] a-.b..b-a-.b.cb.
        bs [1|5,|7,] a---..a-a---b-c-`,
      D: `+C
        cj B.sSS.sBs.BsS.sS
        mc xxXxxxXxxxXxxxXx
        ch [C!/|C\\.|C?/.|x] a.dbc.b.a.dbc.bc
        pn [c1|c3|c4] a---b---c---b---`,
    },
  },
  /* ---------- Rock ---------- */
  {
    id: 'rock', fr: 'Rock', ar: 'روك', region: 'occident', meter: '4/4', m: Q, bpm: [96, 180, 132],
    about: 'Quintes de guitare saturée, basse au médiator, caisse claire ouverte.', jeu: 'rock', kit: 'kit_rock',
    prog: { bass: 'basse_mediator', chords: 'guitare_rock', piano: 'guitare_saturee', oud: 'guitare_saturee' }, voic: { chords: 'puissance', piano: 'puissance' }, floor: { chords: 40, piano: 40, oud: 52 }, vol: { piano: 0.9 },
    ots: ['guitare_saturee', 'org_rotary', 'piano', 'saxo_tenor'], suites: { i2: '1 1 4 5 / 1 1 b7 b6', i3: '1 b7 4 1 1 b7 4 5 / 1 b7 b6 b7 1 b7 b6 5', e2: '4 5 1 / b6 b7 1', e3: '1 b7 4 5 1 / 1 b7 b6 b7 1' },
    chant: ['ou', '1:2 1:2 3m:2 4:2 5:4 4:2 3m:2', '1:4 5,:2 7,m:2 1:8'],
    sec: {
      A: `kt1 K...S...K.K.S...
        kt2 h.h.h.h.h.h.h.h.
        bs [1] a.a.a.a.a.a.a.a.
        ch [C3.] a.a.a.a.a.a.a.a.`,
      B: `+A
        kt1 K...S..kK.K.S...
        kt2 j.h.j.h.j.h.j.H.
        bs [1|5,] a.a.a.a.a.a.b.a.
        pn [C3!|C3.] a-----b...a---b.
        ch [C3?.] a.a.a.aaa.a.a.aa`,
      C: `+B
        kt1 K.K.S...K.K.S.k.
        kt2 H.H.H.H.H.H.H.H.
        bs [1|5,|7,m] a.a.a.a.a.a.b.c.
        pn [C3!|C3.] a---b.b.a---a-b.`,
      D: `+C
        kt1 K.kKS.k.K.KkS.kS
        kt2 r.r.r.r.r.r.r.r.
        kt3 Z............... | ................ | ................ | ................
        -ch
        pn [C3!|C3] a-----b-..b-a---
        ou r:48 | 1:2 3m:2 4:2 5:4 4:2 3m:2 1:2`,
    },
  },
  {
    id: 'rock_roll', fr: 'Rock’n’roll', ar: 'روك أند رول', region: 'occident', meter: '4/4', m: T, bpm: [120, 210, 164],
    about: 'Années 50 : contrebasse qui marche, piano martelé, guitare en sixtes, saxophone ténor.', jeu: 'swing', kit: 'kit_rock',
    prog: { bass: 'contrebasse', chords: 'guitare_claire', piano: 'droit', lead: 'saxo_tenor' }, voic: { piano: 'serre' }, floor: { chords: 45, piano: 60, lead: 55 },
    ots: ['saxo_tenor', 'droit', 'guitare_claire', 'org_rotary'], suites: { i2: '17 47 17 57 / 1 4m 1 57', i3: '17 17 47 47 17 57 17 57 / 1 1 4m 4m 1 57 1 57', e2: '57 47 1 / 57 4m 1', e3: '47 17 57 47 1 / 4m 1 57 4m 1' },
    chant: ['ld', '1:2 3m:1 3:2 5:1 6:2 5:1 3:3', '5:2 3:1 1:2 6,:1 1:6'],
    sec: {
      A: `kt1 K.....K.....
        kt2 ...S.....S..
        kt3 r..r.ur..r.u
        bs [1|3|5|6] a--b--c--d--
        ch [(1, 5,)|(1, 6,)|(1 5)] a.aa.ab.bb.b`,
      B: `+A
        kt1 K.....K.K...
        pn [C3.|C3?.] a.ba.ba.ba.b
        bs [1|3|5|6|1'] a--b--c--d-- | e--d--c--b--`,
      C: `+B
        kt2 ...S.x...S.x
        kt3 H..h.hH..h.h
        bs [1|3|5|6|1'|7m] a--b--c--d-- | e--f--d--c--
        pn [C3.|C3?.] .ab.ab.ab.ab
        ch [(1, 5,)|(1, 6,)|(1, 7,m)] a.aa.ab.bb.b | c.cc.cb.bb.b
        ld r:24 | r:12 | r:3 5:1 r:1 6:1 5:3 3:3`,
      D: `+C
        kt2 ...S.xx.xS.S
        kt3 B..B.rB..B.r
        pn [C3!.|C3.] aaaaaaaaaaaa
        ld r:12 | r:6 1':2 6:1 5:3 | r:12 | 3m:1 3:1 5:1 6:2 5:1 3:2 1:1 r:3`,
    },
  },
  {
    id: 'rock_ballade', fr: 'Ballade rock', ar: 'بالاد روك', region: 'occident', meter: '4/4', m: Q, bpm: [56, 92, 70],
    about: 'Guitare claire arpégée puis quintes saturées, batterie lente et large.', jeu: 'rock', kit: 'kit_rock',
    prog: { bass: 'basse_mediator', chords: 'guitare_claire', piano: 'guitare_saturee', oud: 'guitare_saturee' }, voic: { chords: 'guitare', piano: 'puissance' }, floor: { chords: 40, piano: 40, oud: 57 },
    ots: ['guitare_saturee', 'piano', 'org_rotary', 'cordes'], suites: { i2: '1 5 6m 4 / 1 b6 b3 b7', i3: '6m 4 1 5 6m 4 5 5 / 1 b6 b3 b7 1 b6 b7 b7' }, chant: ['ou', "5:4 6:2 5:2 3:6 r:2", "2:4 3:2 5:2 1:6 r:2"],
    sec: {
      A: `kt2 h.h.h.h.h.h.h.h.
        kt1 K...R...K.K.R...
        bs [1|5,] a-------a-----b-
        ch [c1|c3|c4|c5|c6] a.b.c.d.e.d.c.b.`,
      B: `+A
        kt1 K...S...K.K.S...
        kt2 h.h.h.h.h.h.h.hg
        kt4 ....O.......O...
        bs [1|5,] a-----a-a---b-a-
        ch [c1|c3|c4|c5|c6] a.c.d.c.e.d.c.d.`,
      C: `+B
        kt2 H.H.H.H.H.H.H.H.
        bs [1|5,|7,] a-a-a-a-a-a-b-c-
        pn [C3!_] a---------------`,
      D: `+C
        kt1 K..kS...K.K.S..x
        kt2 r.r.r.r.r.r.B.r.
        pn [C3!|C3] a-------b-----b-
        ou r:32 | r:4 5:2 6:2 1':6 r:2 | 7:4 6:2 5:4 r:6`,
    },
  },
  /* ---------- Slow et ballades ---------- */
  {
    id: 'slow_rock', fr: 'Slow rock', ar: 'سلو روك', region: 'occident', meter: '12/8', m: D12, bpm: [46, 92, 66],
    about: 'Triolets de piano, basse en blanches, choeurs d’archets brefs : le slow des années 50 et 60.', jeu: 'lent', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'guitare_claire', piano: 'piano', strings: 'cordes_courtes', lead: 'saxo_tenor' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 45, piano: 57, strings: 60, lead: 57 },
    ots: ['saxo_tenor', 'org_rotary', 'piano', 'trompette'], suites: { i2: '1 6m 4 5 / 1 b6 4m 5', i3: '1 6m 2m 5 1 6m 4 5 / 1 b6 2m7b5 5 1 b6 4m 5' }, chant: ['ld', '3:3 5:2 6:1 5:6', '3:2 2:1 1:3 r:6'],
    sec: {
      A: `kt1 K..S..K.kS..
        kt2 hgghgghgghgg
        bs [1|5,] a-----a---b-
        pn [C3?.] aaaaaaaaaaaa`,
      B: `+A
        ch [c1|c3|c4|c5] abcdcbabcdcb`,
      C: `+B
        kt1 K..S.kK.kS..
        bs [1|3|5|6] a--b--c--d--
        ch [c1|c3|c4|c5|c6] acbdcbadbecb
        pn [C3.|C4?.] a.ba.ba.bab.
        st [(1' 3')|(1' 4')] a..a..a..... | b..b..a.....`,
      D: `+C
        kt2 r.ur.ur.ur.H
        kt1 K..S.xK.kS.S
        pn [C3.|C3?.] abbabbabbabb
        ld r:24 | r:6 5:2 6:1 1':3 | 6:2 5:1 3:3 r:6`,
    },
  },
  {
    id: 'slow_italien', fr: 'Slow à l’italienne', ar: 'سلو إيطالي', region: 'occident', meter: '12/8', m: D12, bpm: [48, 84, 62],
    about: 'Guitare nylon en arpèges de triolets, mandoline en trémolo, contrebasse.', jeu: 'balais', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'guitare', oud: 'mandole', strings: 'violon', piano: 'accordeon_sec' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 40, oud: 60, strings: 60, piano: 57 },
    ots: ['accordeon_sec', 'violon', 'mandole', 'guitare'], suites: { i2: '1 4 5 1 / 1 4m 5 1', i3: '4 1 5 1 4 1 5 5 / 4m 1 5 1 4m 1 5 5' }, chant: ['ou', "5%:3 6%:3 5%:3 3%:3", '4%:3 3%:3 2%:3 r:3'],
    sec: {
      A: `kt1 k.....k.....
        kt2 ...s.....s..
        bs [1|5,] a-----b-----
        ch [c1|c3|c4|c5|c6] abcdcbabcecb`,
      B: `+A
        kt3 r.ur.ur.ur.u
        pn [C3?.] .aa.aa.aa.aa`,
      C: `+B
        bs [1|3|5,|7,] a--b--c-----
        ch [c1|c3|c4|c5|c6] acdbdcaebdcd
        pn [C3?.] a....aa....a
        ou r:12 | r:6 5%:3 6%:3 | r:12 | 5%:3 3%:3 r:6`,
      D: `+C
        kt2 ...s.....s.s
        ch [c1|c3|c4|c5|c6] acbdcbaecdcb
        st r:24 | r:3 3':3 2':3 1':3 | 7:3 6:3 5:3 r:3`,
    },
  },
  {
    id: 'ballade_piano', fr: 'Ballade au piano', ar: 'بالاد بيانو', region: 'occident', meter: '4/4', m: Q, bpm: [52, 88, 68],
    about: 'Piano en croches, basse ronde, batterie retenue. Les archets ne jouent que des réponses.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'piano', piano: 'guitare', strings: 'cordes', lead: 'flute' }, voic: { chords: 'large', piano: 'guitare' }, floor: { chords: 48, piano: 45, strings: 60, lead: 67 },
    ots: ['piano', 'flute', 'violon', 'saxophone'], suites: { i2: '1 5 6m 4 / 1 b6 b3 b7', i3: '4 5 3m 6m 2m 5 1 5 / b6 b7 b3 1 4m b7 b3 5' }, chant: ['ld', "5:4 3':4 2':2 1':4 r:2", "7:2 6:2 5:6 r:6"],
    sec: {
      A: `kt1 K.......K.K.....
        kt2 ....p.......p...
        kt3 g.g.g.g.g.g.g.g.
        bs [1|5,] a-------a-----b-
        ch [c1|c2|c3] a.b.c.b.c.b.c.b.`,
      B: `+A
        kt2 ....R.......R...
        ch [c1|c2|c3|c4] a.b.c.b.c.b.c.b.
        pn [c3|c4|c5] ..a.b.c.b.a.b.a.`,
      C: `+B
        kt2 ....S.......S...
        kt3 h.g.h.g.h.g.h.g.
        bs [1|5,|7,] a-----a-a---b-c-
        st r:48 | r:8 5:2 6:2 1':4`,
      D: `+C
        kt1 K..k....K.K...k.
        kt3 r.u.r.u.r.u.r.u.
        ch [C|c2|c3] a.b.c.b.a.b.c.b.
        st r:16 | r:8 3':2 2':2 1':4 | r:16 | r:4 5:2 6:2 1':2 7:2 5:4`,
    },
  },
  {
    id: 'ballade_68', fr: 'Ballade en six-huit', ar: 'بالاد ستة على ثمانية', region: 'occident', meter: '6/8', m: D68, bpm: [38, 76, 54],
    about: 'Guitare folk arpégée, piano sur les appuis, balais.', jeu: 'balais', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', piano: 'piano', lead: 'violon' }, voic: { chords: 'guitare', piano: 'large' }, floor: { chords: 40, piano: 48, lead: 62 },
    ots: ['violon', 'guitare_folk', 'piano', 'clarinette'], suites: { i2: '1 4 5 1 / 1 b6 b7 1', i3: '6m 4 1 5 6m 4 5 5 / b6 b7 1 1 b6 b7 5 5' }, chant: ['ld', "3:4 5:2 1':4 7:2", '6:4 5:2 3:4 r:2'],
    sec: {
      A: `kt1 k...........
        kt2 ......s.....
        bs [1|5,] a-----b-----
        ch [c1|c3|c4|c5] a.b.c.d.c.b.`,
      B: `+A
        kt3 r.u.u.r.u.u.
        pn [C?] a-----a-----`,
      C: `+B
        kt1 k.....k...k.
        bs [1|5,|7,] a-----b---c-
        ch [c1|c3|c4|c5|c6] a.bcd.e.dcb.`,
      D: `+C
        kt2 ......S...s.
        pn [C|C?] a---b-a---b-
        ld r:24 | r:6 5:2 6:2 1':2 | 3':4 2':2 1':4 r:2`,
    },
  },
  /* ---------- Disco, danse, funk ---------- */
  {
    id: 'disco', fr: 'Disco', ar: 'ديسكو', region: 'occident', meter: '4/4', m: Q, bpm: [104, 136, 120],
    about: 'Grosse caisse à la noire, charleston ouvert en contretemps, basse en octaves, violons qui montent.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse', chords: 'guitare_claire', piano: 'rhodes', strings: 'firqa', lead: 'cuivres_courts' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 52, piano: 57, strings: 67, lead: 60 },
    ots: ['cuivres', 'cordes', 'syn_lead', 'saxophone'], suites: { i2: '1 6m 2m 5 / 1m7 47 1m7 5m7', i3: '6m 2m 5 1 4 57 6m 57 / 1 4m b7 b3 b6 2m7b5 5 5', e2: '4 5 1 / 4m 5 1' },
    chant: ['st', "1':2 7:1 6:1 5:2 6:2 1':4 5:4", "6:2 5:1 3:1 2:2 3:2 5:4 r:4"],
    sec: {
      A: `kt1 K...K...K...K...
        kt2 ....S.......S...
        kt3 h.H.h.H.h.H.h.H.
        bs [1|1'] a.b.a.b.a.b.a.b.
        ch [C4\\.|x] ..a...a...a...a.`,
      B: `+A
        kt4 ....C.......C...
        ch [C4\\.|x|C4/.] ccabcbabccabcbab
        pn [C3] a-----a---------`,
      C: `+B
        bs [1|1'|5|7m] a.b.a.b.a.b.c.dc
        kt5 O.o.O.o.O.o.O.o.
        ch [C4\\.|x|C4/.] cbabcbabcbabcaba
        pn [C3|C3.] a-----a---b---b.
        st r:32 | 5:2 6:2 1':2 2':2 3':4 2':4 | 1':2 7:2 6:2 5:6 r:4`,
      D: `+C
        kt3 hgHghgHghgHghgHg
        kt5 OoooOoooOoooOooo
        ld [(1' 3' 5')!.|(1' 3' 5').] ................ | ......a..a..b...
        st 1':1 2':1 3':1 5':1 3':2 2':2 1':4 r:4 | r:16 | 5:1 6:1 7:1 1':1 2':2 3':2 5':4 r:4 | r:16`,
    },
  },
  {
    id: 'danse_80', fr: 'Danse des années 80', ar: 'رقص الثمانينات', region: 'occident', meter: '4/4', m: Q, bpm: [108, 140, 126],
    about: 'Basse en doubles croches, claquements de mains, guitare étouffée et cuivres piqués.', jeu: 'danse', kit: 'kit_danse',
    prog: { bass: 'basse_mediator', chords: 'guitare_etouffee', piano: 'piano', lead: 'cuivres_courts' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 52, piano: 60, lead: 60 },
    ots: ['syn_brass', 'syn_lead', 'piano', 'guitare_claire'], suites: { i2: '6m 4 1 5 / 1 b6 b3 b7', i3: '4 5 6m 1 4 5 1 5 / b6 b7 1 b3 b6 b7 1 b7' }, chant: ['ld', '(1 3 5).:3 (1 3 5).:3 (1 3 5).:2 r:8', '(1 4 6).:3 (1 4 6).:3 (1 3 5):4 r:6'],
    sec: {
      A: `kt1 K...K...K...K...
        kt2 ....C.......C...
        kt3 h.j.h.j.h.j.h.j.
        bs [1|1?] a.bba.bba.bba.bb
        ch [c1|c3|c4] a...b...c...b...`,
      B: `+A
        ch [c1|c3|c4] a.bca.bca.bca.bc
        kt4 ....S.......S...
        pn [C3.] ...a..a....a..a.`,
      C: `+B
        bs [1|1?|7,|5,] a.bba.bba.bbdbcb
        kt3 h.j.h.j.h.j.hgHg
        ch [c3|c4|c5] a.bca.bca.bca.cb
        ld [(1 3 5)!.|(1 4 6).] ................ | a..a..a.........`,
      D: `+C
        kt3 h.H.h.H.h.H.h.H.
        kt5 ................ | ............cCcC
        ch [c3|c4|c5|c6] acbdacbdacbdacbd
        ld [(1 3 5)!.|(1 4 6)|(7, 2 4)] a..a..b-......c- | a..a..a.........`,
    },
  },
  {
    id: 'funk', fr: 'Funk', ar: 'فانك', region: 'occident', meter: '4/4', m: Q, bpm: [84, 124, 104],
    about: 'Guitare grattée en doubles croches, basse syncopée, cuivres en réponse. Tout se joue dans les silences.', jeu: 'rock', kit: 'kit_studio',
    prog: { bass: 'basse', chords: 'guitare_claire', piano: 'rhodes', lead: 'cuivres_courts' }, voic: { chords: 'guitare', piano: 'jazz' }, floor: { chords: 52, piano: 57, lead: 58 },
    ots: ['org_rotary', 'saxo_tenor', 'cuivres', 'rhodes'], suites: { i2: '19 19 47 19 / 1m7 1m7 47 1m7', i3: '1m7 47 1m7 47 b6 57 1m7 57 / 1m7 47 1m7 47 b6 57 1m7 57', e2: '47 57 19 / 4m7 57 1m7', e3: '19 19 47 57 19 / 1m7 1m7 4m7 57 1m7' },
    chant: ['ld', "(3 5 7).:2 r:1 (3 5 7).:1 r:4 (4 6 1').:2 (3 5 7).:2 r:4", 'r:4 (3 5 7)!.:2 r:2 (2 4 6).:2 (3 5 7):4 r:2'],
    sec: {
      A: `kt1 K.k....k..K..k..
        kt2 ....S..x.x..S..x
        kt3 h.h.h.h.h.h.h.h.
        bs [1|1'|7,m|5,] a..b..c.a.c..d..
        ch [C4\\.|x|C4/.] bbabbbabbbabbbab`,
      B: `+A
        kt3 hghghghghghghgHg
        pn [C.] ...a......a.....
        ch [C4\\.|x|C4/.] cbabbbacbbabcbab`,
      C: `+B
        bs [1|1'|7,m|5,|3m|4] a..b.ac.a.ef.dc.
        kt1 K.k...kk..K..k..
        ch [C4\\.|x|C4/.] bbabcbabbacbcbab
        pn [C.|C] a..a...b--..a...
        ld r:32 | r:16 | r:6 (3 5 7)!.:2 r:1 (3 5 7).:1 r:2 (4 6 1').:2 r:2`,
      D: `+C
        kt1 K.k..k.k..K..k.k
        kt2 ....S..x.xx.S.xS
        pn [C!.|C.] a..b..b...a..b..
        ld r:6 (3 5 7)!.:2 r:8 | r:16 | (3 5 7)!.:1 r:2 (3 5 7).:1 r:4 (4 6 1').:2 (3 5 7).:2 r:4 | r:16`,
    },
  },
  {
    id: 'soul', fr: 'Soul', ar: 'سول', region: 'occident', meter: '4/4', m: Q, bpm: [92, 136, 114],
    about: 'Caisse claire sur chaque temps, tambourin, basse mélodique, piano et cuivres : Detroit, années 60.', jeu: 'droit', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'guitare_claire', piano: 'piano', lead: 'cuivres_courts', strings: 'cordes_courtes' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 52, piano: 57, lead: 58, strings: 64 },
    ots: ['saxo_tenor', 'org_rotary', 'trompette', 'piano'], suites: { i2: '1 2m 4 5 / 1 4m b7 5', i3: '6m 2m 4 5 1 2m 4 5 / 1 4m b7 b3 b6 4m 5 5' }, chant: ['ld', "(1 3 5):3 (1 3 5).:1 r:2 (1 4 6):4 (1 3 5).:2 r:4", '(7, 2 5):4 (1 3 5):6 r:6'],
    sec: {
      A: `kt1 K..kS.k.K..kS...
        kt2 ....s...s...s...
        kt3 h.h.h.h.h.h.h.h.
        bs 1:3 1:1 3:2 5:2 6:2 5:2 3:2 2:2
        ch [C4\\.] ....a.......a...`,
      B: `+A
        kt4 O.o.O.o.O.o.O.o.
        pn [C3.] a...a...a...a...`,
      C: `+B
        kt2 S...S...S...S...
        ch [C4\\.|x] ....a.b...b.a.b.
        pn [C3.] a..aa...a..aa...
        bs 1:2 1:1 5,:1 6,:2 1:2 3:2 5:2 6:2 5:1 3:1 | 1:3 1:1 3:2 5:2 6:2 5:2 3:2 2:2
        ld r:32 | r:16 | r:8 (1 3 5)!.:2 (1 3 5).:2 (7, 2 5).:2 r:2`,
      D: `+C
        pn [C3!.|C3.] a.b.a.b.a.b.a.b.
        st [5'|3'|1'] a.b.c.b.a.b.c.b.
        ld (1 3 5)!.:2 r:4 (1 3 5).:2 r:8 | r:16 | (1 4 6)!.:2 r:4 (1 4 6).:2 r:2 (1 3 5):4 r:2 | r:16`,
    },
  },
  /* ---------- Jazz et swing ---------- */
  {
    id: 'jazz_trio', fr: 'Jazz en trio', ar: 'جاز ثلاثي', region: 'occident', meter: '4/4', m: T, bpm: [96, 220, 138],
    about: 'Cymbale ternaire, contrebasse qui marche sur quatre temps, piano sans fondamentale.', jeu: 'swing', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'piano', lead: 'vibraphone' }, voic: { chords: 'jazz' }, floor: { chords: 55, lead: 60 },
    ots: ['vibraphone', 'saxo_tenor', 'piano', 'clarinette'], suites: { i2: '1maj7 6m7 2m7 57 / 1m7 b6maj7 2m7b5 57', i3: '3m7 6m7 2m7 57 1maj7 6m7 2m7 57 / 4m7 b7 b3maj7 b6maj7 2m7b5 57 1m7 57', e2: '2m7 57 1maj7 / 2m7b5 57 1m6', e3: '3m7 6m7 2m7 57 1maj9 / 1m7 b6maj7 2m7b5 57 1m6' },
    chant: ['ld', '5:2 6:1 5:2 3:1 1:3 r:3', "2:2 3:1 5:2 6:1 7:3 r:3"],
    sec: {
      A: `kt1 r..r.ur..r.u
        kt2 ...P.....P..
        bs [1|3|5|6] a--b--c--d-- | a--c--b--c--
        ch [C?.|C.] ..a......... | .....b......`,
      B: `+A
        kt3 ........x... | .....x.....x
        bs [1|2|3|5|6|1'] a--b--c--d-- | f--e--d--c--
        ch [C.|C?] a....a...... | ..a...b--...`,
      C: `+B
        kt1 r..r.rr..r.r
        kt4 k..k..k..k..
        bs [1|3|5|6|7|1'|2] a--b--c--d-- | f--d--c--b-- | a--g--b--c-- | d--c--b--g--
        ld r:24 | r:6 5:2 6:1 1':3 | 6:2 5:1 3:3 r:6`,
      D: `+C
        kt3 ..x..S..x..S | ..x.x..S.x.S
        ch [C!.|C.] ..a..b..a... | a....b...b.a
        ld r:12 | r:3 3:2 5:1 6:2 5:1 3:3 | r:12 | 2:2 3:1 5:2 3:1 1:3 r:3`,
    },
  },
  {
    id: 'jazz_ballade', fr: 'Ballade jazz aux balais', ar: 'جاز هادئ', region: 'occident', meter: '4/4', m: T, bpm: [48, 92, 64],
    about: 'Balais qui tournent sur la caisse claire, contrebasse à deux temps, piano et vibraphone.', jeu: 'balais', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'piano', lead: 'vibraphone', piano: 'guitare' }, voic: { chords: 'jazz', piano: 'jazz' }, floor: { chords: 55, piano: 52, lead: 64 },
    ots: ['saxo_tenor', 'vibraphone', 'clarinette', 'piano'], suites: { i2: '1maj7 6m7 2m7 57 / 1m7 b6maj7 2m7b5 57', i3: '4maj7 3m7 2m7 57 1maj7 6m7 2m7 57 / 4m7 b7 b3maj7 b6maj7 2m7b5 57 1m7 57', e2: '2m7 57 1maj7 / 2m7b5 57 1m6', e3: '4maj7 3m7 2m7 57 1maj9 / 4m7 b7 2m7b5 57 1m6' },
    chant: ['ld', '3:3 5:2 6:1 5:3 r:3', "7:3 1':2 7:1 6:3 r:3"],
    sec: {
      A: `kt1 Q.....Q.....
        kt2 ...P.....P..
        bs [1|5,] a-----b-----
        ch [C?_] a-----------`,
      B: `+A
        kt3 k..s.xk..s.x
        bs [1|5,|7,|3] a-----b----- | a-----b--c--
        ch [C?|C?.] a----b------`,
      C: `+B
        kt4 u..u.uu..u.u
        bs [1|3|5|6] a--b--c--d--
        pn [C?.] ...a.....a..
        ld r:36 | r:6 5:2 6:1 1':3`,
      D: `+C
        kt3 k..S.xk.xS.x
        ch [C|C?.] a----b..a--b
        ld r:12 | r:3 3:3 5:2 6:1 5:3 | r:12 | 7:2 1':1 7:3 6:3 r:3`,
    },
  },
  {
    id: 'jazz_valse', fr: 'Valse jazz', ar: 'فالس جاز', region: 'occident', meter: '3/4', m: [3, 480, 9], bpm: [110, 210, 156],
    about: 'Trois temps ternaires, piano qui pousse la mesure, contrebasse souple.', jeu: 'valse', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'piano', lead: 'flute', piano: 'guitare' }, voic: { chords: 'jazz', piano: 'jazz' }, floor: { chords: 55, piano: 52, lead: 67 },
    ots: ['flute', 'vibraphone', 'saxo_tenor', 'piano'], suites: { i2: '1maj7 6m7 2m7 57 / 1m7 b6maj7 2m7b5 57', i3: '3m7 6m7 2m7 57 1maj7 6m7 2m7 57 / 4m7 b7 b3maj7 b6maj7 2m7b5 57 1m7 57', e2: '2m7 57 1maj7 / 2m7b5 57 1m6' },
    chant: ['ld', '3:3 5:3 6:3', '5:6 r:3'],
    sec: {
      F: 'kt K..S.SS.S\nbs 1:3 5,:3 7,:3', F2: 'kt K..SS.SSS\nbs 1:3 5,:3 7,:3', F3: 'kt SSSNNNMML\nbs 1:3 r:6', F4: 'kt Z..S..S..\nbs 1!.:3 r:6',
      A: `kt1 r..r.ur.u
        kt2 ...P.....
        bs [1|5,] a-----b-- | a--------
        ch [C?.] ...a..... | .....a...`,
      B: `+A
        kt3 k........ | .....x...
        bs [1|3|5|6] a--b--c-- | d--c--b--
        ch [C.|C?] ..a..b--. | a....b...`,
      C: `+B
        kt1 r..r.rr.r
        pn [C?.] ...a..a..
        ld r:9 | 5:3 6:3 1':3 | 3':6 r:3 | 2':3 1':3 6:3`,
      D: `+C
        kt3 k..x.x..x | ..x..Sx.x
        ch [C!.|C.] a..b..a.b | ..a..b..b`,
    },
  },
  {
    id: 'swing', fr: 'Swing de grand orchestre', ar: 'سوينغ', region: 'occident', meter: '4/4', m: T, bpm: [120, 220, 158],
    about: 'Guitare à la noire, contrebasse qui marche, cuivres par rafales.', jeu: 'swing', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', piano: 'piano', lead: 'cuivres_courts', strings: 'cuivres' }, voic: { chords: 'jazz', piano: 'jazz' }, floor: { chords: 50, piano: 57, lead: 58, strings: 58 },
    ots: ['cuivres', 'clarinette', 'trompette', 'saxo_tenor'], suites: { i2: '16 6m7 2m7 57 / 1m6 b6 2m7b5 57', i3: '1 17 4 4m6 1 67 2m7 57 / 1m6 1m6 4m6 4m6 1m6 b6 2m7b5 57', e2: '2m7 57 16 / 2m7b5 57 1m6', e3: '4 4m6 16 57 16 / 4m6 57 1m6 57 1m6' },
    chant: ['ld', '(3 5 6).:2 (3 5 6).:1 r:2 (3 5 6)!:3 r:4', 'r:3 (2 4 6).:2 (3 5 6)!:1 r:2 (3 5 6).:1 r:3'],
    sec: {
      A: `kt1 r..r.ur..r.u
        kt2 ...P.....P..
        kt3 k..k..k..k..
        bs [1|3|5|6] a--b--c--d-- | a--c--d--c--
        ch [C.] a..a..a..a..`,
      B: `+A
        ch [C!.|C.] b..a..b..a..
        pn [C.] ..a......... | .....a...a..
        bs [1|2|3|5|6|1'] a--b--c--d-- | f--e--d--c--`,
      C: `+B
        kt1 h..h.Hh..h.H
        ld r:24 | r:12 | r:3 (3 5 6)!.:2 (3 5 6).:1 r:2 (3 5 6)!:3 r:1`,
      D: `+C
        kt4 ..x..S..x..S | ..x.x..S.x.S
        kt3 K..k..K..k..
        ld (3 5 6)!.:2 r:3 (3 5 6)!:3 r:4 | r:12 | r:2 (4 6 1')!.:1 r:2 (4 6 1').:1 r:2 (3 5 6)!:3 r:1 | r:12`,
    },
  },
  {
    id: 'swing_manouche', fr: 'Swing manouche', ar: 'سوينغ غجري', region: 'occident', meter: '4/4', m: T, bpm: [140, 250, 196],
    about: 'La pompe : deux guitares et une contrebasse, sans batterie. Violon et accordéon.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', piano: 'guitare', lead: 'violon', strings: 'accordeon' }, voic: { chords: 'guitare', piano: 'guitare' }, floor: { chords: 40, piano: 45, lead: 62, strings: 60 }, vol: { chords: 1.15 },
    ots: ['violon', 'accordeon', 'clarinette', 'guitare_folk'], suites: { i2: '16 2m7 57 16 / 1m6 4m6 57 1m6', i3: '67 27 57 1 67 27 57 57 / 4m6 1m6 57 1m6 4m6 1m6 57 57', e2: '27 57 16 / 4m6 57 1m6', e3: '67 27 57 57 16 / 4m6 1m6 57 57 1m6' },
    chant: ['ld', "5:2 6:1 1':2 3':1 2':3 1':3", "7:2 6:1 5:2 3:1 2:3 r:3"],
    sec: {
      A: `ch [C/|C4!/.] a-.b..a-.b..
        bs [1|5,] a-----b-----`,
      B: `+A
        ch [C/|C4!/.|C4?\\.] a-.b..a-.b.c
        pn [C4?/.|C4/.] a..b..a..b..`,
      C: `+B
        bs [1|3|5|6] a--b--c--d--
        pn [c3|c4|c5|c6] a.cb.da.cb.d
        ld r:24 | 5:1 6:1 1':1 3':3 2':2 1':1 6:3 | 5:3 r:9`,
      D: `+C
        pn [C4?/.|C4!/.|C4\\.] a..b.ca..b.c
        st [(3 5)|(4 6)] ............ | ...a.a...... | ............ | ...b.b...a..
        ld 1':2 7:1 6:2 5:1 6:3 r:3 | r:12 | 3':1 2':1 1':1 6:3 5:2 3:1 2:3 | r:12`,
    },
  },
  {
    id: 'boogie', fr: 'Boogie', ar: 'بوغي', region: 'occident', meter: '4/4', m: T, bpm: [110, 200, 152],
    about: 'Main gauche de piano qui roule, caisse claire sur deux et quatre, guitare en accents.', jeu: 'swing', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'piano', piano: 'guitare_claire', lead: 'harmonica' }, voic: { chords: 'serre', piano: 'guitare' }, floor: { chords: 60, piano: 45, lead: 60 },
    ots: ['harmonica', 'piano', 'saxo_tenor', 'org_rotary'], suites: { i2: '17 17 47 57 / 1m7 1m7 47 57', i3: '17 17 17 17 47 47 17 57 / 1m7 1m7 1m7 1m7 4m7 4m7 1m7 57', e2: '57 47 17 / 57 47 1m7', e3: '47 17 57 47 17 / 47 1m7 57 47 1m7' },
    chant: ['ld', '5:2 3m:1 3:2 1:1 6,:3 1:3', '5:2 6:1 5:2 3:1 1:3 r:3'],
    sec: {
      A: `kt1 K.....K.....
        kt2 ...S.....S..
        kt3 h..h..h..h..
        bs [1|3|5|6|7m] a.ab.bc.cd.d | e.ed.dc.cb.b
        ch [C3.] .....a...... | ..a.........`,
      B: `+A
        kt3 h.gh.gh.gh.g
        ch [C3.|C3?.] ..a..b..a..b
        pn [C4\\.] ...a.....a..`,
      C: `+B
        kt1 K....kK..k..
        kt3 h.hh.hh.hh.H
        ch [C3.|C3?.] a..b..a.ba.b
        bs [1|3|5|6|7m|1'] a.ab.bc.cd.d | f.fe.ed.dc.c
        ld r:24 | 5:2 3m:1 3:2 1:1 r:6 | r:12`,
      D: `+C
        kt3 r.ur.ur.ur.u
        ch [C3!.|C3.] a.ba.ba.ba.b
        ld r:12 | r:6 1':2 6:1 5:3 | r:12 | 3m:1 3:2 5:3 1:3 r:3`,
    },
  },
  /* ---------- Country, reggae ---------- */
  {
    id: 'country', fr: 'Country', ar: 'كانتري', region: 'occident', meter: '4/4', m: Q, bpm: [84, 140, 112],
    about: 'Le train : caisse claire aux balais en doubles croches, basse alternée, banjo et guitare folk.', jeu: 'droit', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', oud: 'banjo', lead: 'violon', piano: 'guitare_claire' }, voic: { chords: 'guitare', oud: 'guitare' }, floor: { chords: 40, oud: 50, lead: 62, piano: 52 },
    ots: ['violon', 'harmonica', 'banjo', 'guitare_folk'], suites: { i2: '1 4 5 1 / 1 4m 5 1', i3: '1 1 4 1 1 1 5 5 / 1 1 4m 1 1 1 5 5', e2: '4 5 1 / 4m 5 1' }, chant: ['ld', "5:2 6:2 1':2 6:2 5:2 3:2 2:2 1:2", '2:2 3:2 5:2 3:2 1:4 r:4'],
    sec: {
      A: `kt1 K.......K.......
        kt2 ssSsssSsssSsssSs
        bs [1|5,] a---....b---....
        ch [C/.|C4?\\.] ....a.b.....a.b.`,
      B: `+A
        ou [c1|c3|c4|c5] a.bcdbcba.bcdbcb
        bs [1|5,] a---b---a---b---`,
      C: `+B
        kt3 ....R.......R...
        ou [c1|c3|c4|c5|c6] a.cdbceca.cdbced
        ch [C/.|C4?\\.|C4/.] ....a.b...c.a.bb
        bs [1|5,|6,|7,] a---b---a---bbcd
        ld r:32 | 5:2 6:2 1':2 6:2 5:4 r:4 | r:16`,
      D: `+C
        ou [c1|c3|c4|c5|c6] acbdcedcacbdcedc
        pn [C4\\.] ....a.......a.a.
        ld 1':1 2':1 3':2 2':2 1':2 6:4 r:4 | r:16 | 5:1 6:1 1':2 6:2 5:2 3:2 2:2 1:4 | r:16`,
    },
  },
  {
    id: 'country_valse', fr: 'Valse country', ar: 'فالس كانتري', region: 'occident', meter: '3/4', m: V, bpm: [84, 150, 108],
    about: 'Trois temps, guitare folk, harmonica et violon.', jeu: 'valse', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'guitare_folk', lead: 'harmonica', oud: 'banjo' }, voic: { chords: 'guitare', oud: 'guitare' }, floor: { chords: 40, oud: 50, lead: 60 },
    ots: ['harmonica', 'violon', 'guitare_folk', 'piano'], suites: { i2: '1 4 5 1 / 1 4m 5 1', i3: '4 1 5 1 4 1 5 5 / 4m 1 5 1 4m 1 5 5' }, chant: ['ld', '5:4 3:4 5:4', '6:4 5:4 r:4'],
    sec: {
      A: `kt1 k...........
        kt2 ....s...s...
        bs [1|5,] a---........ | b---........
        ch [C/.] ....a...a...`,
      B: `+A
        ch [C/.|C4?\\.] ....a.b.a.b.
        kt3 ....R...R...`,
      C: `+B
        ou [c1|c3|c4|c5] a.b.c.d.c.b.
        bs [1|5,|6,|7,] a---........ | b-------c-d-`,
      D: `+C
        kt2 s.ssS.ssS.ss
        ld r:12 | 5:4 6:4 1':4 | r:12 | 3':4 2':4 1':4`,
    },
  },
  {
    id: 'reggae', fr: 'Reggae', ar: 'ريغي', region: 'occident', meter: '4/4', m: Q, bpm: [60, 96, 74],
    about: 'One drop : grosse caisse et caisse claire ensemble sur le troisième temps, guitare et orgue en contretemps.', jeu: 'droit', kit: 'kit_studio', swing: 0.56,
    prog: { bass: 'basse_ronde', chords: 'guitare_claire', piano: 'org_rotary', lead: 'cuivres_courts' }, voic: { chords: 'serre', piano: 'serre' }, floor: { chords: 60, piano: 60, lead: 58 }, vol: { bass: 1.15, piano: 0.8 },
    ots: ['org_rotary', 'trombone', 'saxo_tenor', 'guitare_claire'], suites: { i2: '1 4 1 5 / 1 b7 1 b7', i3: '6m 4 1 5 6m 4 5 5 / 1 4m b7 b3 1 4m b7 b7' }, chant: ['ld', '(1 3 5).:2 r:2 (1 3 5).:2 (7, 2 5):4 r:6', '(1 4 6):4 (1 3 5):4 r:8'],
    sec: {
      A: `kt1 ........K.......
        kt2 ........R.......
        kt3 h.g.h.g.h.g.h.g.
        bs 1:4 r:2 1:2 5,:4 r:2 7,:2
        ch [C3!.] ....a.......a...`,
      B: `+A
        pn [C3.] ..a.a.a...a.a.a.
        bs 1:4 r:2 1:1 1:1 3:2 2:2 1:2 5,:2`,
      C: `+B
        kt2 ........S.......
        kt3 h.g.h.ggh.g.h.H.
        pn [C3.|C3?.] ..ab..ab..ab..ab
        ld r:32 | r:16 | (1 3 5).:2 r:2 (1 3 5).:2 (7, 2 5):4 r:6`,
      D: `+C
        kt1 K.......K.......
        kt4 ............x.xx
        ch [C3!.|C3.] ....a..b....a..b
        ld r:8 (1 3 5)!:3 (1 4 6).:1 (1 3 5).:2 r:2 | r:16 | (1 4 6).:2 r:2 (1 3 5).:2 (7, 2 5):4 r:6 | r:16`,
    },
  },
  {
    id: 'ska', fr: 'Ska', ar: 'سكا', region: 'occident', meter: '4/4', m: Q, bpm: [120, 180, 148],
    about: 'Contretemps serrés de guitare et de piano, basse qui marche, cuivres à l’unisson.', jeu: 'rock', kit: 'kit_studio',
    prog: { bass: 'basse_ronde', chords: 'guitare_claire', piano: 'piano', lead: 'cuivres' }, voic: { chords: 'serre', piano: 'serre' }, floor: { chords: 60, piano: 60, lead: 58 },
    ots: ['trombone', 'org_rotary', 'saxo_tenor', 'trompette'], suites: { i2: '1 6m 4 5 / 1 b6 4m 5', i3: '1 1 4 4 5 5 1 5 / 1 1 4m 4m 5 5 1 5' }, chant: ['ld', "1':2 5:2 6:2 5:4 3:2 5:4", '4:2 3:2 2:4 1:6 r:2'],
    sec: {
      A: `kt1 K...K...K...K...
        kt2 ....S.......S...
        kt3 ..h...h...h...h.
        bs [1|3|5|6] a---b---c---d---
        ch [C3!.] ..a...a...a...a.`,
      B: `+A
        pn [C3.] ..a...a...a...a.
        bs [1|3|5|6|1'] a---b---c---d--- | e---d---c---b---`,
      C: `+B
        kt3 h.H.h.H.h.H.h.H.
        ld r:32 | 1':2 5:2 6:2 5:4 3:2 5:4 | r:16`,
      D: `+C
        kt2 ....S..x....S.xx
        kt3 hgHghgHghgHghgHg
        ch [C3!.|C3?.] ..ab..ab..ab..ab
        ld 5:2 5:2 6:2 5:2 3:4 r:4 | r:16 | 1':2 7:2 6:2 5:2 6:4 r:4 | r:16`,
    },
  },
  /* ---------- Valses, tangos, marches ---------- */
  {
    id: 'valse_viennoise', fr: 'Valse viennoise', ar: 'فالس نمساوي', region: 'occident', meter: '3/4', m: V, bpm: [130, 200, 172],
    about: 'Contrebasse sur le premier temps, cordes brèves sur les deux autres, le second un peu en avance.', jeu: 'valse', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'cordes_courtes', strings: 'violon', piano: 'cordes_pincees', lead: 'clarinette' }, voic: { chords: 'serre', piano: 'serre' }, floor: { chords: 55, piano: 60, strings: 64, lead: 64 },
    ots: ['cordes', 'violon', 'clarinette', 'accordeon_sec'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '1 6m 2m 57 1 6m 57 57 / 1 4m 2m7b5 57 1 4m 57 57', e2: '4 57 1 / 4m 57 1' }, chant: ['st', "5:4 1':4 3':4", "2':8 r:4"],
    sec: {
      A: `kt1 k...........
        kt2 ....g...g...
        bs [1|5,] a---........ | b---........
        ch [C3.] ...a....a...`,
      B: `+A
        kt2 ....s...s...
        pn [C3.] ....a...a...`,
      C: `+B
        bs [1|3|5,|3] a---........ | b---........ | c---........ | d---........
        kt2 ....s...s.s.
        pn [c1|c2|c3] a.b.c.b.c.b.
        st r:24 | 5:4 1':4 3':4 | 2':4 1':4 r:4`,
      D: `+C
        kt1 K...........
        kt2 ..s.s.s.s.ss
        ch [C3!.|C3.] ...a....b.a.
        pn [C3.] ....a...a...
        kt3 Z...........  | ............ | ............ | ............
        ld r:12 | 3':2 2':2 1':2 7:2 1':4 | r:12 | 5:2 6:2 7:2 1':2 2':4`,
    },
  },
  {
    id: 'valse_lente', fr: 'Valse lente', ar: 'فالس بطيء', region: 'occident', meter: '3/4', m: V, bpm: [72, 110, 88],
    about: 'Piano en arpèges larges, balais, violon : la valse anglaise des bals.', jeu: 'valse', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'piano', strings: 'violon', piano: 'guitare' }, voic: { chords: 'large', piano: 'guitare' }, floor: { chords: 48, piano: 45, strings: 64 },
    ots: ['violon', 'saxophone', 'piano', 'clarinette'], suites: { i2: '1 6m 2m 57 / 1 b6 2m7b5 57', i3: '4 3m 2m 57 1 6m 2m 57 / 4m b7 b3 b6 2m7b5 57 1 57' }, chant: ['st', "3:4 5:4 1':4", '7:8 r:4'],
    sec: {
      A: `kt1 k...........
        kt2 ....s...s...
        bs [1|5,] a------- .... | b------- ....
        ch [c1|c2|c3] a.b.c.b.c.b.`,
      B: `+A
        kt3 u...u.u.u...
        pn [C4?/.] ....a...a...`,
      C: `+B
        bs [1|5,|3|2] a-------....  | b-------.... | c-------.... | b-------d---
        kt2 ....s...s.s.
        ch [c1|c2|c3|c4] a.c.d.c.b.c.
        pn [C4?/.|C4?\\.] ....a.b.a...
        st r:24 | 5:4 6:4 1':4 | 3':8 r:4`,
      D: `+C
        ch [C|c2|c3|c4] a.b.c.d.c.b.
        st r:12 | 3':4 2':2 1':2 7:4 | r:12 | 5:4 6:2 7:2 1':4`,
    },
  },
  {
    id: 'valse_musette', fr: 'Valse musette', ar: 'فالس ميوزيت', region: 'occident', meter: '3/4', m: V, bpm: [140, 230, 188],
    about: 'Accordéon à deux anches, guitare en pompe, contrebasse : le bal parisien.', jeu: 'valse', kit: 'kit_balais',
    prog: { bass: 'contrebasse', chords: 'guitare', piano: 'accordeon', lead: 'accordeon' }, voic: { chords: 'guitare', piano: 'serre' }, floor: { chords: 45, piano: 57, lead: 64 },
    ots: ['accordeon', 'accordeon_sec', 'violon', 'clarinette'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '1 4 57 1 1 27 57 57 / 1 4m 57 1 1 27 57 57', e2: '27 57 1 / 27 57 1' }, chant: ['ld', "5:2 6:2 5:2 4:2 3:2 5:2", "1':4 5:4 r:4"],
    sec: {
      A: `bs [1|5,] a---........ | b---........
        ch [C4/.] ....a...a...
        kt2 ....s...s...`,
      B: `+A
        kt1 k...........
        pn [C3?.] ....a...a...`,
      C: `+B
        bs [1|3|5,|3] a---........ | b---........ | c---........ | d---c---....
        ch [C4/.|C4?\\.] ....a.b.a...
        ld r:24 | 5:2 4:2 3:2 4:2 5:2 6:2 | 5:4 3:4 r:4`,
      D: `+C
        kt2 ....S.ssS.ss
        ld 1':2 7:2 6:2 5:2 6:2 7:2 | 1':4 5:4 r:4 | 5:2 6:2 7:2 1':2 2':2 3':2 | 1':4 r:8`,
    },
  },
  {
    id: 'tango', fr: 'Tango argentin', ar: 'تانغو أرجنتيني', region: 'occident', meter: '4/4', m: Q, bpm: [104, 138, 122],
    about: 'Marcato à quatre temps, syncopes en fin de phrase, sans percussion : accordéon, violon, piano et contrebasse.', jeu: 'percu',
    prog: { bass: 'contrebasse', chords: 'accordeon_sec', piano: 'piano', strings: 'violon', lead: 'accordeon_sec' }, voic: { chords: 'serre', piano: 'large' }, floor: { chords: 55, piano: 43, strings: 62, lead: 64 },
    ots: ['accordeon_sec', 'violon', 'piano', 'clarinette'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '4 1 57 1 4 1 57 57 / 4m 1 57 1 4m 1 57 57', e2: '4 57 1 / 4m 57 1', e3: '1 4 57 57 1 / 1 4m 57 57 1' }, chant: ['ld', "5:2 5:1 4#:1 5:2 1':4 7:2 6:2 5:2", '4:2 3:2 2:4 1:4 r:4'],
    sec: {
      F: `bs [1|5,|6,|7,] a--.b--.a--.b-cd
        ch [C3!.|C3.] b...a...b...a.b.
        pn [C!.|C.|3|5|6|7] a...b...a...cdef`,
      F2: `bs [1|5,|6,|7,] a--.b--.b-b-c-d-
        ch [C3!.|C3.] b...a...b.a.b.a.
        pn [C!.|C.|5|4|3|2] a...b...c.d.e.f.
        st r:8 5:1 4#:1 5:1 6:1 5:2 4:2`,
      F3: `bs [1|2|3|4|5|6|7|1'] a.b.c.d.e.f.g.h.
        pn [1|2|3|4|5|6|7|1'] a.b.c.d.e.f.g.h.
        ch [C3!.|C3.] a.b.a.b.a.b.a.b.
        st [1|2|3|4|5|6|7|1'] a.b.c.d.e.f.g.h.`,
      F4: `bs [1!.|5,!.] a...a...b...b...
        ch [C3!.] a...a...a...a...
        pn [C!.] a...a...a...a...`,
      K: `bs [1!.] a...............
        pn [C!.|5|4|3|2] a...b.c.d...e...
        ch [C3!.] a...............`,
      A: `bs [1|5,] a--.b--.a--.b--.
        ch [C3!.|C3.] b...a...b...a...
        pn [C!.|C.] a...b...a...b...`,
      B: `+A
        ch [C3!.|C3.] b...a...b...a... | b..a..a.b...a...
        bs [1|5,|7,] a--.b--.a--.b--. | a--b--a-b--.c---
        pn [C!.|C.|(1, 2 3)] a...b...a...b... | a..b..b.a...b...`,
      C: `+B
        bs [1|5,|7,|6,] a--.b--.a--.b--. | a--a--b-a--d--b-
        ch [C3!.|C3.] b...a...b...a.b. | a..a..a.a..a..a.
        st r:32 | 5:2 6:1 5:1 4:2 3:2 5:4 r:4 | 4:2 5:1 4:1 3:2 2:2 1:4 r:4`,
      D: `+C
        pn [C!.|C.|(5, 5)] a...b...a...b.cc | a..b..b.a...a...
        st 1':3 7:1 6:2 5:2 6:4 5:4 | 4:3 3:1 2:2 3:2 5:6 r:2 | r:32
        ld r:32 | 5:1 6:1 5:1 4:1 3:2 1:2 4:4 r:4 | 3:1 4:1 3:1 2:1 1:2 7,:2 1:4 r:4`,
    },
  },
  {
    id: 'habanera', fr: 'Tango habanera', ar: 'تانغو هابانيرا', region: 'occident', meter: '4/4', m: Q, bpm: [96, 140, 116],
    about: 'Basse longue-courte-longue des tangos de bal, caisse claire en roulement, accordéon.', jeu: 'marche', kit: 'kit_jazz',
    prog: { bass: 'contrebasse', chords: 'accordeon_sec', piano: 'guitare', strings: 'violon' }, voic: { chords: 'serre', piano: 'guitare' }, floor: { chords: 55, piano: 45, strings: 62 },
    ots: ['accordeon_sec', 'violon', 'clarinette', 'piano'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '1 4 57 1 1 4 57 57 / 1 4m 57 1 1 4m 57 57', e2: '4 57 1 / 4m 57 1' }, chant: ['st', "5:3 6:1 5:2 4:2 3:4 r:4", '2:3 3:1 4:2 2:2 1:4 r:4'],
    sec: {
      A: `bs [1|5,|5] a-----b-c---b---
        kt2 s...s...s...s.ss
        ch [C3.] a.....a.a...a...`,
      B: `+A
        kt1 K.....K.K...K...
        pn [C4/.] ....a.......a...`,
      C: `+B
        bs [1|5,|5|3] a-----b-c---b--- | a-----d-c---b---
        ch [C3.|C3?.] a..b..a.a...b.a.
        pn [C4/.|C4\\.] ..b.a.b...b.a.b.
        st r:32 | 5:3 6:1 5:2 4:2 3:4 r:4 | 2:3 3:1 4:2 2:2 1:4 r:4`,
      D: `+C
        kt2 S..sS.s.S..sS.ss
        ch [C3!.|C3.] a..b..a.a.b.a.bb
        st 1':3 7:1 1':2 2':2 1':4 5:4 | 4:3 5:1 4:2 3:2 2:4 r:4 | r:32`,
    },
  },
  {
    id: 'marche', fr: 'Marche', ar: 'مارش', region: 'occident', meter: '2/4', m: [2, 480, 8], bpm: [96, 132, 116],
    about: 'Fanfare : grosse caisse et tuba sur les temps, cuivres en contretemps, caisse claire roulée.', jeu: 'marche', kit: 'kit_jazz',
    prog: { bass: 'trombone', chords: 'cuivres_courts', lead: 'trompette', strings: 'clarinette' }, voic: { chords: 'serre' }, floor: { bass: 34, chords: 55, lead: 62, strings: 70 },
    ots: ['cuivres', 'trompette', 'clarinette', 'trombone'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '1 4 1 5 1 4 57 57 / 1 4m 1 5 1 4m 57 57', e2: '4 57 1 / 4m 57 1' }, chant: ['ld', "5.:2 5.:1 5.:1 1'.:2 5.:2", "3'.:2 1'.:2 5.:4"],
    sec: {
      A: `kt2 S.s.S.ss
        gc B...B...
        bs [1.|5,.] a...b...
        ch [C3.] ..a...a.`,
      B: `+A
        kt2 S.ssSsss
        ch [C3.] ..a...aa
        kt3 Z....... | ........ | ........ | ........
        ld r:16 | 5.:2 5.:1 5.:1 1'.:2 5.:2 | r:8`,
      C: `+B
        bs [1.|5,.|3.|6,.] a...b... | c...b... | a...b... | d...b...
        kt2 S.ssS.sS
        ch [C3.] ..aa..a.
        st r:8 | 5':1 6':1 5':1 3':1 1':2 r:2 | r:8 | 2':1 3':1 2':1 7:1 5:2 r:2`,
      D: `+C
        kt2 SsssSsss
        ch [C3!.|C3.] ..a.b.a.
        ld 1'.:2 5.:1 5.:1 1'.:2 2'.:2 | 3':4 1':2 r:2 | 2'.:2 5.:1 5.:1 2'.:2 3'.:2 | 1':4 r:4`,
    },
  },
  {
    id: 'marche_68', fr: 'Marche en six-huit', ar: 'مارش ستة على ثمانية', region: 'occident', meter: '6/8', m: D68, bpm: [92, 128, 112],
    about: 'Pas redoublé ternaire : tambour, cuivres et clarinettes.', jeu: 'ternaire', kit: 'kit_jazz',
    prog: { bass: 'trombone', chords: 'cuivres_courts', lead: 'trompette', strings: 'clarinette' }, voic: { chords: 'serre' }, floor: { bass: 34, chords: 55, lead: 62, strings: 70 },
    ots: ['cuivres', 'clarinette', 'trompette', 'accordeon'], suites: { i2: '1 57 57 1 / 1 57 57 1', i3: '1 4 1 5 1 4 57 57 / 1 4m 1 5 1 4m 57 57', e2: '4 57 1 / 4m 57 1' }, chant: ['ld', "5.:4 5.:2 1'.:4 5.:2", "3'.:4 1'.:2 5.:6"],
    sec: {
      F: 'kt S.sSssS.SSSS\nbs 1.:6 5,.:2 6,.:2 7,.:2', F2: 'kt S.ssssS.SSSS\nbs 1.:6 5,.:2 6,.:2 7,.:2', F3: 'kt SsssssSsSSSS\nbs 1.:6 5,.:6', F4: 'kt Z.....S...S.\nbs 1!.:6 r:6',
      A: `kt2 S...s.S...s.
        gc B.....B.....
        bs [1.|5,.] a.....b.....
        ch [C3.] ....a.....a.`,
      B: `+A
        kt2 S.s.s.S.sssS
        ld r:24 | 5.:4 5.:2 1'.:4 5.:2 | r:12`,
      C: `+B
        bs [1.|5,.|3.] a.....b..... | c.....b.....
        kt2 S.sssSS.s.s.
        ch [C3.] ..a.a...a.a.
        st r:12 | 5':2 6':2 5':2 3':4 r:2 | r:12 | 2':2 3':2 2':2 5:4 r:2`,
      D: `+C
        kt2 S.sssSS.sssS
        ch [C3!.|C3.] ..b.a...b.ab
        kt3 Z...........  | ............ | ............ | ............
        ld 1'.:4 5.:2 1'.:4 2'.:2 | 3':6 1':4 r:2 | 2'.:4 5.:2 2'.:4 3'.:2 | 1':6 r:6`,
    },
  },
];
export const OCCIDENT = S.map(tonal);

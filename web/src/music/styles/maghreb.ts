/* Maroc et Algérie. Sources des frappes :
   - Dub Sahara, « Moroccan » (dubsahara.wordpress.com) : chaâbi 6/8 à la darbouka, filalia 12/8 au bendir, haddari binaire ;
   - Jas's Middle Eastern Rhythm FAQ (khafif.com), cha'bia d'après Hassan Erraji : darbouka et bendir superposés ;
   - Play Darbuka (playdarbuka.com) : allaoui 2/4, berouali 6/8, raï wahrani 4/4, gnawa 6/8, ahidous 12/8.
   « metre » : mètre documenté, placement des frappes reconstitué (aïta à dix temps, chaâbi d'Alger, reggada, kabyle). */
import { tonal, type Tonal } from './tonal.ts';
const S: Tonal[] = [
  {
    id: 'ma_chaabi',
    fr: 'Chaâbi marocain',
    ar: 'شعبي مغربي',
    region: 'maroc',
    meter: '6/8',
    m: [2, 720, 12],
    bpm: [84, 176, 124],
    src: 'doc',
    maqam: 'bayati',
    modal: true,
    about: 'Darbouka en six croches, bendir sur douze : le doum tombe sur la cinquième croche, jamais au début. Kamanja, luth et mains.',
    jeu: 'percu',
    kit: 'kit_danse',
    prog: { bass: 'basse', oud: 'oud', strings: 'kamanja', lead: 'accordeon', chords: 'guitare_claire' },
    floor: { strings: 60, chords: 52 },
    ots: ['kamanja', 'accordeon', 'org_chaabi', 'ghaita'],
    chant: ['st', '5:2 5:2 4:2 3:2 4:2 3:2', '2:2 3:2 2:2 1:6'],
    sec: {
      A: `dt T.tkt.T.D.k.
        bn T...T...D... | ..T.....D...
        bs r:4 5,?:2 r:2 1!:4 | r:2 5,:3 r:3 1!:4
        ou [1?|1|1,!] b.a.b.a.c.a.`,
      B: `+A
        cl X.....X.....
        ta t.tkT.t.tkT.
        ch [C3.|C3?.] a...b.a...b.`,
      C: `+B
        kt1 ....S...K... | ..S.....K...
        kt2 h.g.g.h.g.g.
        bs r:2 1?:2 5,:2 r:2 1!:4 | r:2 5,:3 7,:3 1!:4
        st r:24 | 5:2 5:2 4:2 3:2 4:2 3:2 | 2:2 3:2 2:2 1:4 r:2`,
      D: `+C
        dt T.tkt=T.D.kt | TktkT=TkD.k=
        tm X.x.x.X.x.x.
        ch [C3!.|C3.] a.b.b.a.b.b.
        ld r:12 | r:12 | r:6 1':2 7:2 5:2 | 1':4 r:8
        st 1':2 1':2 7:2 5:2 6:2 5:2 | 4:2 5:2 4:2 3:4 r:2 | 3:2 3:2 2:2 1:4 r:2 | r:12`,
    },
  },
  {
    id: 'ma_haddari',
    fr: 'Chaâbi haddari',
    ar: 'شعبي حدّاري',
    region: 'maroc',
    meter: '2/4',
    m: [2, 480, 8],
    bpm: [76, 140, 104],
    src: 'doc',
    maqam: 'kurd',
    modal: true,
    about: 'La version binaire du chaâbi : deux taks sur les temps, un seul doum, en contretemps du second.',
    jeu: 'danse',
    kit: 'kit_danse',
    prog: { bass: 'basse', oud: 'banjo', strings: 'kamanja', lead: 'kamanja', chords: 'accordeon' },
    floor: { oud: 55, strings: 60 },
    ots: ['kamanja', 'org_chaabi', 'banjo', 'accordeon'],
    chant: ['st', '5:2 4:1 3:1 4:2 3:2', '2:2 1:1 7,:1 1:4'],
    sec: {
      A: `dt T.t.T.D.
        bn T...T.D.
        bs r:2 1?.:2 r:2 1!:2 | r:2 5,:2 r:2 1!:2
        ou [1|5,|1'] a.b.a.c.`,
      B: `+A
        dt TktkTkDk
        cl X...X...
        ch [C3.] ..a...a.`,
      C: `+B
        kt1 K...S.K.
        kt2 h.g.h.g.
        ou [1|5,|1'|7] a.ba.cd.
        st r:16 | 5:1 5:1 4:1 3:1 4:2 3:2 | 2:1 3:1 2:1 1:3 r:2`,
      D: `+C
        dt TktkTkDk | TktkT=D=
        kt2 h.H.h.H.
        sh XxoxXxox
        st 1':1 1':1 7:1 5:1 6:2 5:2 | 4:1 5:1 4:1 3:3 r:2 | 3:1 4:1 3:1 2:1 3:2 2:2 | 1:4 r:4
        ch [C3!.|C3.] .bab.bab`,
    },
  },
  {
    id: 'ma_aita',
    fr: 'Aïta marsaouia',
    ar: 'عيطة مرساوية',
    region: 'maroc',
    meter: '10/8',
    m: [10, 240, 20],
    bpm: [120, 230, 164],
    src: 'metre',
    maqam: 'rast',
    modal: true,
    about: 'L’appel des plaines de Casablanca, à dix croches. Mètre documenté ; frappes reconstituées, à valider par un musicien de la région.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', oud: 'oud', strings: 'kamanja', lead: 'violon' },
    floor: { strings: 60 },
    ots: ['kamanja', 'oud', 'violon', 'nay'],
    chant: ['st', '5:4 6:2 5:4 4:4 5:2 4:4', '3:4 4:2 3:4 2:4 1:6'],
    sec: {
      A: `ta D...T.T...D...T.T...
        dt D...T.T...D...T.T...
        bs 1:6 r:4 5,:4 r:6
        ou [1,|1|5,] a...b.b...c...b.b...`,
      B: `+A
        dt D..kT.T.tkD..kT.T.tk
        bn D.........D.........
        cl ....X.........X.....`,
      C: `+B
        ta D.tkT.T.tkD.tkT.T.tk
        bs 1:4 5,:4 r:2 1:4 7,:2 5,:4
        st r:20 | 5:2 6:2 5:2 4:4 3:2 4:2 3:2 2:4 | 3:4 2:2 1:8 r:6 | r:20`,
      D: `+C
        dt DktkTkTktkDktkTkTkt=
        cl X...X.X...X...X.X...
        ou [1,|1|5,|3|2] a.b.b.b.b.c.b.d.e.b.
        st 1':4 7:2 6:4 5:2 6:2 5:2 4:4 | 5:4 4:2 3:8 r:6 | 3:2 4:2 3:2 2:4 1:2 2:2 7,:2 1:4 | r:20`,
    },
  },
  {
    id: 'ma_aita_vive',
    fr: 'Aïta, partie vive',
    ar: 'عيطة سريعة',
    region: 'maroc',
    meter: '12/8',
    m: [4, 720, 12],
    bpm: [96, 180, 132],
    src: 'doc',
    maqam: 'bayati',
    modal: true,
    about: 'La danse qui conclut l’aïta : bendir filalia sur douze croches, taarijas des chikhates, kamanja en avant, sans batterie.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', oud: 'mandole', strings: 'kamanja', lead: 'kamanja' },
    floor: { oud: 48, strings: 60 },
    ots: ['kamanja', 'oud', 'mandole', 'violon'],
    chant: ['st', '5:1 5:1 4:1 5:1 4:1 3:1 4:1 3:1 2:1 3:2 r:1', '3:1 3:1 2:1 3:1 2:1 1:1 2:1 1:1 7,:1 1:2 r:1'],
    sec: {
      A: `bn ..T.D..T..D.
        ta TkkTkkTkkTkk
        bs r:4 1!:2 r:1 5,?:1 r:2 1!:2`,
      B: `+A
        bn T.T.D..T..D. | ..T.D..T.TD.
        cl X..X..X..X..
        ou [1|1,|5,] a.a.b.cab.b.`,
      C: `+B
        dt T.T.D..T.TD.
        ta TkkTkTTkkTkT
        bs r:2 5,?:1 r:1 1!:2 r:1 5,:1 r:1 7,:1 1!:2
        st r:24 | 5:1 5:1 4:1 5:1 4:1 3:1 4:1 3:1 2:1 3:2 r:1 | 2:1 3:1 2:1 1:1 2:1 7,:1 1:3 r:3`,
      D: `+C
        bn TkTkDkkTkkDk
        cl X.XX.XX.XX.X
        st 1':1 1':1 7:1 1':1 7:1 5:1 7:1 6:1 5:1 6:2 r:1 | 5:1 5:1 4:1 5:1 4:1 3:1 4:3 r:3 | 3:1 4:1 3:1 2:1 3:1 2:1 1:1 2:1 7,:1 1:2 r:1 | r:12`,
    },
  },
  {
    id: 'ma_gnawa',
    fr: 'Gnawa',
    ar: 'كناوة',
    region: 'maroc',
    meter: '6/8',
    m: [2, 720, 12],
    bpm: [76, 150, 108],
    src: 'doc',
    maqam: 'kurd',
    modal: true,
    about: 'Le guembri mène, les qraqeb roulent en triolets, le tbel appuie. Aucun accord : une cellule pentatonique qui tourne.',
    jeu: 'percu',
    prog: { bass: 'guembri', oud: 'guitare_claire', lead: 'oud' },
    floor: { bass: 33, oud: 52 },
    vol: { bass: 1.15 },
    ots: ['guembri', 'oud', 'guitare_claire', 'org_rotary'],
    chant: ['ld', '1:2 3:2 4:2 5:4 r:2', '5:2 4:2 3:2 1:4 r:2'],
    sec: {
      A: `qr O.x.X.O.x.X.
        bs 1!:4 1:2 3:2 1:2 7,:2 | 5,:4 7,:2 1:4 r:2`,
      B: `+A
        tl D...T.T...D.
        cl X.....X.....
        bs 1!:2 1?:2 1:2 3:2 4:2 3:2 | 1:2 7,:2 5,:2 7,:2 1:4`,
      C: `+B
        qr OxxOxxOxxOxx
        tl D.t.TkT.t.D.
        bs 1!:2 5:2 4:2 3:2 1:2 7,:2 | 1:4 1:2 5,:2 7,:2 5,:2 | 1!:2 5:2 4:2 3:2 4:2 3:2 | 1:2 7,:2 5,:2 1:6
        ou [1'|7|5] a.....a.b.c. | ............`,
      D: `+C
        cl X.x.X.X.x.X.
        ou [1'.|7.|5.|4.|3.] a.a...a.b.c. | c.d.e...a...
        ld r:24 | 5:2 4:2 5:2 7:2 5:2 4:2 | 3:2 4:2 3:2 1:4 r:2`,
    },
  },
  {
    id: 'ma_reggada',
    fr: 'Reggada',
    ar: 'ركادة',
    region: 'maroc',
    meter: '6/8',
    m: [2, 720, 12],
    bpm: [88, 150, 116],
    src: 'metre',
    maqam: 'bayati',
    modal: true,
    about: 'Danse d’Oujda et du Rif oriental, née de l’alaoui : bendirs, coups de pied au sol et zamar. Mètre documenté, frappes reconstituées.',
    jeu: 'danse',
    kit: 'kit_danse',
    prog: { bass: 'basse', oud: 'guitare_claire', lead: 'ghaita', chords: 'accordeon', strings: 'mezoued' },
    floor: { lead: 65, strings: 65, oud: 48 },
    ots: ['ghaita', 'mezoued', 'org_rai', 'accordeon'],
    chant: ['ld', '1:2 1:1 2:1 1:2 3:2 2:2 1:2', '4:2 3:2 2:2 1:4 r:2'],
    sec: {
      A: `bn D...D.T.D.T.
        gc B.....B.....
        bs 1!:4 1:2 5,:2 1:2 5,:2
        ou [1|5,] a...a.b.a.b.`,
      B: `+A
        dt D.tkD.T.D.Tk
        kt1 K...K.S.K.S.
        ch [C3.] ..a.....a...`,
      C: `+B
        cl ......X...X.
        kt2 h.g.g.h.g.g.
        ld 1:2 1:1 2:1 1:2 3:2 2:2 1:2 | 4:2 3:2 2:2 1:4 r:2 | r:24
        bs 1!:2 1?:2 1:2 5,:2 1:2 7,:2`,
      D: `+C
        dt DktkDkTkDkT=
        kt2 h.g.H.h.g.H.
        ch [C3!.|C3.] b.a.b.b.a.b.
        st r:24 | 5:2 5:1 6:1 5:2 4:2 3:2 4:2 | 3:2 2:2 3:2 1:4 r:2`,
    },
  },
  {
    id: 'ma_ahidous',
    fr: 'Ahidous',
    ar: 'أحيدوس',
    region: 'maroc',
    meter: '12/8',
    m: [4, 720, 12],
    bpm: [92, 150, 120],
    src: 'doc',
    maqam: 'husayni',
    modal: true,
    about: 'Cercle de bendirs du Moyen Atlas : le ka lance, le doum répond juste après. Chant et mains, loutar discret.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', oud: 'mandole', lead: 'flute' },
    floor: { oud: 48 },
    ots: ['flute', 'mandole', 'nay', 'kamanja'],
    chant: ['ou', '1:3 2:3 3:3 2:3', '1:2 7,:1 1:3 r:6'],
    sec: {
      A: `bn KD.K..KD.K..
        cl X..X..X..X..
        bs r:1 1!:2 r:4 1:2 r:3`,
      B: `+A
        dt TD.T.kTD.T.k
        ou [1,|1] .a.b..a..b..`,
      C: `+B
        bn KD.K.kKDkKkk
        tl D.....D.....
        ld r:24 | 5:2 4:1 5:3 4:2 3:1 4:3 | 3:2 2:1 1:3 r:6`,
      D: `+C
        cl X.XX.XX.XX.X
        ta TkkTkkTkkTkk
        ou [1,|1|3|2] .a.b.ba.cd.b
        bs r:1 1!:2 5,:1 r:3 1:2 7,:1 r:2`,
    },
  },
  /* ---------- Algérie ---------- */
  {
    id: 'dz_rai',
    fr: 'Raï',
    ar: 'راي وهراني',
    region: 'algerie',
    meter: '4/4',
    m: [4, 480, 16],
    bpm: [78, 126, 98],
    src: 'doc',
    maqam: 'nahawand',
    about: 'Le wahrani : le tak ouvre, le doum tombe juste après le temps. Basse en 3 + 3 + 2, guitare en contretemps, accordéon et trompette.',
    jeu: 'danse',
    kit: 'kit_danse',
    prog: { bass: 'basse', oud: 'guitare_claire', strings: 'violon', lead: 'accordeon', chords: 'guitare_claire', piano: 'piano' },
    voic: { chords: 'guitare', piano: 'serre' },
    floor: { chords: 45, piano: 57, oud: 52, strings: 60 },
    ots: ['org_rai', 'accordeon', 'trompette', 'violon'],
    suites: { i2: '1 b7 b6 5 / 1 b7 b6 5', i3: '1 4 5 1 4 5 1 5 / 1 4m b7 b3 b6 4m 5 5', e2: 'b6 5 1 / b6 5 1', e3: '4 5 b6 5 1 / 4m b7 b6 5 1' },
    chant: ['ld', '5:2 6:2 5:2 4:2 3:4 4:2 3:2', '2:2 3:2 2:2 1:6 r:4'],
    sec: {
      A: `tb TD..T.D.TD..T.D.
        kt1 K.....K.K.....K.
        kt2 ....s.......s...
        bs [1|5,] a--a--a-a--a--b-
        ch [C\\.|x] ..a.b.a...a.b.a.`,
      B: `+A
        tb TD.kT.DkTD.kT.Dk
        cl ....X.......X...
        kt3 h.h.h.h.h.h.h.h.
        pn [C3|C3.] a-----b-a-----b-`,
      C: `+B
        kt2 ....S.......S..s
        ch [C\\.|x|C/.] a.ab.bac.a.b.bac
        pn [C3|C3.] b..b..a-b..b..a-
        bs [1|5,|1'|7,] a--a--c-a--a--bd
        ld r:32 | 5:2 6:2 5:2 4:2 3:4 4:2 3:2 | 2:2 3:2 2:2 1:4 r:6`,
      D: `+C
        tb TDtkTkDkTDtkTkD=
        kt1 K..kK.K.K..kK.K.
        kt3 h.H.h.H.h.H.h.H.
        ou [1'.|7.|5.|3.] a..a..b.c..c..d.
        ld r:16 | r:8 1':2 7:2 5:2 6:2 | 5:6 r:10 | r:8 3:2 4:2 3:2 2:2
        st r:48 | 5:2 6:2 5:2 4:2 3:4 r:4`,
    },
  },
  {
    id: 'dz_rai_trompette',
    fr: 'Raï de Témouchent',
    ar: 'راي بالترومبيت',
    region: 'algerie',
    meter: '6/8',
    m: [2, 720, 12],
    bpm: [88, 150, 116],
    src: 'metre',
    maqam: 'nahawand',
    about: 'Le raï des années 70 : trompette et accordéon sur un six-huit de darbouka. Mètre documenté, frappes reconstituées sur le berouali.',
    jeu: 'percu',
    kit: 'kit_studio',
    prog: { bass: 'basse_ronde', lead: 'trompette', chords: 'accordeon', piano: 'guitare_claire' },
    voic: { piano: 'guitare' },
    floor: { piano: 45, chords: 57, lead: 60 },
    ots: ['trompette', 'accordeon', 'org_rai', 'violon'],
    suites: { i2: '1 b7 b6 5 / 1 b7 b6 5', i3: '1 1 4 4 5 5 1 5 / 1 1 4m 4m 5 5 1 5', e2: '4 5 1 / 4m 5 1', e3: '4 1 5 5 1 / 4m 1 b6 5 1' },
    chant: ['ld', '5:2 5:2 6:2 5:2 4:2 3:2', '4:2 3:2 2:2 1:4 r:2'],
    sec: {
      A: `dt T.k.T.k.D.k.
        bn D.......D...
        bs 1:4 r:2 5,:2 1:4
        ch [C3?.] ..a.a...a.a.`,
      B: `+A
        kt1 K.......K...
        kt2 ......S.....
        kt3 h.g.g.h.g.g.
        pn [C\\.|x] b.a.a.b.a.a.`,
      C: `+B
        cl ......X.....
        bs 1:4 1:2 5,:2 1:2 7,:2
        dt Tk.kTk.kDk.k
        ch [C3?.|C3.] a.a.b.a.a.b.
        pn [c1|c3|c4|c5] a.b.c.d.c.b.
        ld r:24 | 5:2 5:2 6:2 5:2 4:2 3:2 | 4:2 3:2 2:2 1:4 r:2`,
      D: `+C
        dt TktkTktkDktk
        pn [C\\.|x] b.a.a.b.a.a.
        kt3 h.g.H.h.g.H.
        ch [C3!.|C3.] ..a.b...a.b.
        ld 1':2 7:2 1':2 5:4 r:2 | 6:2 5:2 6:2 4:4 r:2 | 5:2 4:2 5:2 3:2 4:2 2:2 | 3:2 2:2 1:4 r:4`,
    },
  },
  {
    id: 'dz_chaabi',
    fr: 'Chaâbi algérois',
    ar: 'شعبي جزائري',
    region: 'algerie',
    meter: '4/4',
    m: [4, 480, 16],
    bpm: [56, 112, 80],
    src: 'metre',
    maqam: 'nahawand',
    modal: true,
    about: 'La Casbah d’Alger : mandole en avant, banjo, piano en octaves, contrebasse, darbouka et tar. Mètre documenté, frappes reconstituées.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', oud: 'mandole', strings: 'violon', lead: 'mandole', chords: 'banjo', piano: 'piano' },
    voic: { piano: 'large' },
    floor: { oud: 45, chords: 55, piano: 48, lead: 57, strings: 60 },
    ots: ['mandole', 'banjo', 'violon', 'piano'],
    chant: ['ld', '5:2 6:2 5:1 4:1 3:2 4:2 5:2 4:4', '3:2 4:2 3:1 2:1 1:2 2:2 7,:2 1:4'],
    sec: {
      A: `dt D..T..T.D...T...
        rq j.i.i.i.j.i.J.i.
        bs 1:6 r:2 5,:4 1:4
        ou [1|1,|5,] b..a..a.c...a...`,
      B: `+A
        dt D..T.kTkD.tkT.tk
        ch [1'?|5?|1'] a.b.c.b.a.b.c.b.
        pn [c1|c3] a---b---a---b---`,
      C: `+B
        bs 1:4 1:2 5,:2 1:4 7,:2 5,:2
        ld r:32 | 5:1 6:1 5:1 4:1 3:2 4:2 5:1 4:1 3:1 2:1 3:4 | 2:1 3:1 2:1 1:1 7,:2 1:2 r:8
        ch [1'?|5?|1'|3'?] abcbabcbdbcbabcb`,
      D: `+C
        dt DktTktTkDktkTkt=
        rq jiiiJiiijiiiJiij
        ou [1|1,|5,|3|2|7,] b.aa.ba.b.d.e.f.
        st r:48 | 5:2 4:2 3:2 2:2 1:4 r:4
        ld r:16 | 1':1 7:1 6:1 5:1 6:2 5:2 4:1 5:1 4:1 3:1 4:4 | 3:1 4:1 3:1 2:1 3:2 2:2 1:4 r:4 | r:16`,
    },
  },
  {
    id: 'dz_berouali',
    fr: 'Berouali',
    ar: 'بروالي',
    region: 'algerie',
    meter: '6/8',
    m: [2, 720, 12],
    bpm: [92, 160, 122],
    src: 'doc',
    maqam: 'husayni',
    modal: true,
    about: 'La partie dansée du chaâbi d’Alger : quatre frappes claires, un doum sur la cinquième croche. Mandole, banjo et tar.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', oud: 'mandole', strings: 'violon', lead: 'banjo', chords: 'piano' },
    voic: { chords: 'serre' },
    floor: { oud: 45, lead: 57, strings: 60, chords: 57 },
    ots: ['mandole', 'banjo', 'violon', 'accordeon'],
    chant: ['ou', '5:2 5:2 4:2 5:2 4:2 3:2', '4:2 3:2 2:2 1:4 r:2'],
    sec: {
      A: `dt T.k.T.k.D...
        rq J.i.i.J.i.i.
        bs r:8 1!:4 | 5,:4 r:4 1!:4
        ou [1|1,] a.a.a.a.b...`,
      B: `+A
        dt T.k.T.k.D.tk
        cl X.....X.....
        ch [C3?.|C3.] b...a.b...a.`,
      C: `+B
        bs 1:4 5,:4 1!:4 | 5,:4 7,:4 1!:4
        ld [1'|5|3'] a.b.a.c.a.b.
        st r:24 | 5:2 4:2 5:2 3:4 r:2 | 4:2 3:2 2:2 1:4 r:2`,
      D: `+C
        dt TktkTktkD.t=
        rq JiiiiiJiiiii
        ou [1|1,|3|2|7,] a.c.d.a.b.e.
        ld [1'|5|3'|2'] a.b.a.c.a.b. | d.b.a.a.....`,
    },
  },
  {
    id: 'dz_alaoui',
    fr: 'Alaoui',
    ar: 'علاوي',
    region: 'algerie',
    meter: '2/4',
    m: [2, 480, 8],
    bpm: [72, 124, 92],
    src: 'doc',
    maqam: 'bayati',
    modal: true,
    about: 'Danse guerrière de Tlemcen et de l’Oranie : cinq frappes, un silence sur le second temps. Bendir, gallal et gasba.',
    jeu: 'percu',
    prog: { bass: 'contrebasse', lead: 'flute', strings: 'ghaita' },
    floor: { lead: 60, strings: 65 },
    ots: ['flute', 'ghaita', 'nay', 'mezoued'],
    chant: ['ld', '5:2 4:1 5:1 4:1 3:1 2:2', '3:1 2:1 1:4 r:2'],
    sec: {
      A: `bn D.DT.DT.
        gc B...B...
        bs 1!:2 1:2 r:1 1:3`,
      B: `+A
        dt D.DT.DTk
        cl ...X..X.`,
      C: `+B
        bn D.DTkDTk
        bs 1!:2 1:1 5,:2 1:1 5,:2
        ld r:16 | 5:1 5:1 4:1 5:1 4:1 3:1 2:2 | 3:1 2:1 1:4 r:2`,
      D: `+C
        dt DkDTkDT=
        gc B.b.B.b.
        st 1:1 1:1 2:1 1:1 3:2 2:2 | 4:1 3:1 2:1 1:3 r:2 | r:16
        ld r:16 | 5:1 5:1 6:1 5:1 4:2 3:2 | 2:1 3:1 2:1 1:3 r:2`,
    },
  },
  {
    id: 'dz_kabyle',
    fr: 'Kabyle',
    ar: 'قبائلي',
    region: 'algerie',
    meter: '4/4',
    m: [4, 480, 16],
    bpm: [84, 150, 116],
    src: 'metre',
    maqam: 'nahawand',
    about: 'Fêtes de Kabylie : bendir et tbel, mandole et guitares folk, flûte. Mètre documenté, frappes reconstituées.',
    jeu: 'percu',
    kit: 'kit_studio',
    prog: { bass: 'basse', oud: 'mandole', lead: 'flute', chords: 'guitare_folk' },
    voic: { chords: 'guitare' },
    floor: { oud: 45, chords: 40 },
    ots: ['mandole', 'flute', 'guitare_folk', 'ghaita'],
    suites: { i2: '1 b7 1 b7 / 1 b7 1 b7', i3: '1 b7 b6 b7 1 b7 5 1 / 1 b7 b6 b7 1 b7 5m 1', e2: 'b7 5 1 / b7 5m 1', e3: 'b6 b7 1 b7 1 / b6 b7 1 b7 1' },
    chant: ['ld', '5:2 4:2 5:2 6:2 5:4 4:2 3:2', '4:2 3:2 2:2 1:6 r:4'],
    sec: {
      A: `bn D..D..T.D..D..T.
        bs 1!:3 1:3 5,:2 1:3 1:3 5,:2
        ch [C/|C\\|x] a..a..b.a..a..b.`,
      B: `+A
        dt D.kD.kT.D.kD.kTk
        cl ......X.......X.
        ch [C/|C\\|x] a.ca.cb.a.ca.cb.`,
      C: `+B
        kt1 K..k..S.K..k..S.
        kt2 h.h.h.h.h.h.h.h.
        ou [1|5,|1'|7] a..a..c.b..b..d.
        ld r:32 | 5:2 4:2 5:2 6:2 5:4 4:2 3:2 | 4:2 3:2 2:2 1:6 r:4`,
      D: `+C
        tl D..D..T.D..D..TT
        kt2 h.H.h.H.h.H.h.H.
        ch [C!/|C\\.|x] a.ca.cbca.ca.cbc
        ou [1|5,|1'|7|3|2] a.ac.cfe.a.b.b.d`,
    },
  },
];
export const MAGHREB = S.map(tonal);

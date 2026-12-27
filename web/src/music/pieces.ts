/* Bibliothèque : accompagnements originaux écrits pour MyOrgue, dans l'esprit du répertoire de chaque artiste.
   Aucune mélodie, aucune parole ni aucun enregistrement existant n'y est reproduit : seuls le maqâm, le type de rythme, l'orchestration et la forme s'en inspirent.
   phrases : lignes ajoutées aux sections du rythme (« @ » : degrés comptés depuis la tonique). plan : partie, rythme, section, degré de chaque mesure. */
import type { Sec, Style, Track } from './compile.ts';
import { SECTIONS } from './compile.ts';
import { styleById } from './styles/index.ts';
export type PartName = 'Introduction' | 'Couplet' | 'Refrain' | 'Interlude' | 'Transition' | 'Taqsim' | 'Final';
export interface PlanPart {
  name: PartName;
  sec: Sec;
  roots: string;
  style?: number;
  fill?: boolean;
}
export interface Piece {
  id: string;
  title: string;
  ar?: string;
  artist: string;
  region: string;
  maqam: string;
  tonic: number;
  bpm: number;
  /** maqam, tonic : le rythme amène son propre maqâm, pour les morceaux qui modulent. */
  styles: {
    base: string;
    bpm?: number;
    maqam?: string;
    tonic?: number;
    phrases?: Partial<Record<Sec, string>>;
    prog?: Partial<Record<Track, string>>;
  }[];
  plan: PlanPart[];
  lead: string;
  about: string;
  own?: boolean;
  /** Fiche du répertoire dont le morceau suit le plan. */
  fiche?: string;
}
const P = (x: string): PlanPart[] =>
  x
    .trim()
    .split('\n')
    .map((l) => {
      const m = l.trim().match(/^(\S+) (\d) (\w+)(\*?) (.*)$/);
      if (!m) throw new Error('plan illisible : ' + l);
      return { name: m[1] as PartName, style: +m[2], sec: m[3] as Sec, fill: !!m[4], roots: m[5].replace(/\s/g, '') };
    });
export const PIECES: Piece[] = [
  {
    id: 'nuit_tarab',
    title: 'Longue nuit de tarab',
    ar: 'ليلة طرب',
    artist: 'Oum Kalthoum',
    region: 'Égypte',
    maqam: 'rast',
    tonic: 0,
    bpm: 62,
    lead: 'violon',
    about: 'Ouverture d’orchestre à l’unisson, wahda lente, reprise plus vive en maqsum.',
    styles: [
      {
        base: 'eg_wahda',
        phrases: {
          C: 'st@ 5:6~ 4:2~ 5:4~ 6:4~ | 5:2~ 4:2~ 3:4~ 4:8~ | 4:6~ 3:2~ 4:4~ 5:4~ | 3:2~ 2:2~ 1:4~ 1:8\nch@ 5:6 4:2 5:4% 6:4% | 5:2 4:2 3:4 4:8% | 4:6 3:2 4:4% 5:4% | 3:2 2:2 1:4 C/:8',
          D: "st@ 1':4~ 7:2~ 6:2~ 5:8~ | 6:2~ 5:2~ 4:4~ 5:8~ | 4:2~ 5:2~ 6:4~ 5:4~ 4:4~ | 3:4~ 2:4~ 1:8",
        },
      },
      {
        base: 'eg_maqsum',
        bpm: 92,
        phrases: { C: 'st@ 5:2 5:2 6:2 5:2 4:4 3:4 | 4:2 4:2 5:2 4:2 3:4 2:4 | 3:2 3:2 4:2 3:2 2:4 1:4 | 7,:2 1:2 2:4 1:8' },
      },
    ],
    plan: P(`
      Introduction 0 C 1155
      Introduction 0 C* 4411
      Taqsim 0 A 1111
      Couplet 0 A 11115511
      Couplet 0 B* 44115511
      Refrain 0 C 11554411
      Refrain 0 D* 15445511
      Interlude 0 D 1144
      Couplet 0 B* 11115511
      Transition 0 K 1
      Refrain 1 C 11554411
      Couplet 1 B* 11445511
      Refrain 1 D* 11554411
      Final 1 E 11`),
  },
  {
    id: 'jardin_soupirs',
    title: 'Le jardin des soupirs',
    ar: 'بستان الشوق',
    artist: 'Oum Kalthoum',
    region: 'Égypte',
    maqam: 'huzam',
    tonic: 4,
    bpm: 58,
    lead: 'kamanja',
    about: 'Huzam lent et suspendu, qanun en trémolo, violons en réponse.',
    styles: [
      {
        base: 'wahda_kebira',
        phrases: {
          C: 'st@ 3:4~ 4:2~ 5:2~ 4:4~ 3:4~ | 3:2~ 2:2~ 1:4~ 1:8 | 5:4~ 6:2~ 5:2~ 4:4~ 3:4~ | 2:4~ 3:2~ 2:2~ 1:8',
          D: 'ch@ 3:4% 4:4% 5:8% | 4:4% 3:4% 1:8% | 5:4% 4:4% 3:8% | 2:4% 3:4% 1:8%',
        },
      },
    ],
    plan: P(`
      Introduction 0 C 1331
      Taqsim 0 A 1111
      Couplet 0 A 11331111
      Refrain 0 C* 33116611
      Interlude 0 D 1331
      Couplet 0 B* 11336611
      Refrain 0 C* 33116611
      Interlude 0 D 6631
      Refrain 0 D* 33116611
      Final 0 E 11`),
  },
  {
    id: 'fleuve_minuit',
    title: 'Le fleuve à minuit',
    ar: 'النهر في منتصف الليل',
    artist: 'Abdel Halim Hafez',
    region: 'Égypte',
    maqam: 'nahawand',
    tonic: 2,
    bpm: 84,
    lead: 'org_cairo',
    about: 'Chanson romantique : boléro, violons larges, orgue des années 70, puis maqsum.',
    styles: [
      {
        base: 'eg_bolero',
        phrases: {
          I: "st@ 1':6~ 7:2~ 5:4~ 6:4~ | 5:2~ 4:2~ 3:4~ 5:8",
          C: 'st@ 5:6~ 6:2~ 5:4~ 3:4~ | 4:6~ 5:2~ 4:4~ 2:4~ | 3:6~ 4:2~ 3:4~ 1:4~ | 2:4~ 7,:4~ 1:8',
        },
      },
      {
        base: 'eg_maqsum',
        bpm: 98,
        phrases: { C: 'ld@ 5:2 5:1 4:1 3:2 4:2 5:4 r:4 | 4:2 4:1 3:1 2:2 3:2 4:4 r:4 | 3:2 3:1 2:1 1:2 2:2 3:4 r:4 | 2:2 3:2 2:2 7,:2 1:8' },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Introduction 0 C* 1455
      Couplet 0 A 11441155
      Couplet 0 B* 66445511
      Refrain 0 C* 11445511
      Interlude 0 D 1455
      Couplet 0 B* 11446655
      Transition 0 F 5
      Refrain 1 C 11445511
      Interlude 1 B* 1144
      Refrain 1 D* 11445511
      Final 1 E 11`),
  },
  {
    id: 'lettre_absente',
    title: 'La lettre absente',
    ar: 'الرسالة الغائبة',
    artist: 'Abdel Halim Hafez',
    region: 'Égypte',
    maqam: 'kurd',
    tonic: 2,
    bpm: 92,
    lead: 'accordeon',
    about: 'Kurd sentimental sur maqsum, réponses d’accordéon et d’orgue.',
    styles: [
      { base: 'eg_maqsum', phrases: { D: "st@ 1':4~ 7:2~ 6:2~ 5:4~ 4:4~ | 5:4~ 4:2~ 3:2~ 4:8~ | 4:4~ 3:2~ 2:2~ 3:4~ 5:4~ | 3:2~ 2:2~ 1:4~ 1:8" } },
    ],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11771122
      Couplet 0 B* 44771111
      Refrain 0 C 11774422
      Interlude 0 D* 1177
      Couplet 0 B* 11774411
      Refrain 0 C 11774422
      Refrain 0 D* 11774411
      Final 0 E 11`),
  },
  {
    id: 'reponse_oud',
    title: 'Réponse d’oud',
    ar: 'جواب العود',
    artist: 'Farid El Atrache',
    region: 'Égypte',
    maqam: 'hijaz',
    tonic: 2,
    bpm: 74,
    lead: 'oud',
    about: 'Taqsim libre sur bourdon, oud et orchestre en dialogue, final en malfouf.',
    styles: [
      {
        base: 'wahda',
        phrases: {
          C: 'ou@ 1:1 2:1 3:2 4:2 3:2 2:4% 1:4 | r:8 4:1 5:1 4:2 3:4\nst@ r:8 5:2~ 4:2~ 3:4~ | 4:2~ 3:2~ 2:4~ r:8',
          D: 'ou@ 5:1 5:1 4:1 5:1 6:2 5:2 4:2 3:2 4:4% | 3:1 3:1 2:1 3:1 4:2 3:2 2:4% 1:4',
        },
      },
      { base: 'malfouf', bpm: 104 },
    ],
    plan: P(`
      Taqsim 0 A 1111
      Introduction 0 C 1144
      Couplet 0 B* 11441111
      Refrain 0 C* 11442211
      Interlude 0 D 1144
      Couplet 0 B* 77441111
      Refrain 0 C* 11442211
      Transition 0 K 1
      Refrain 1 C 1111444477771111
      Refrain 1 D* 1111444477771111
      Final 1 E 11`),
  },
  {
    id: 'printemps_revenu',
    title: 'Printemps revenu',
    ar: 'عودة الربيع',
    artist: 'Farid El Atrache',
    region: 'Égypte',
    maqam: 'nahawand',
    tonic: 0,
    bpm: 96,
    lead: 'oud',
    about: 'Nahawand lumineux, cordes et oud à l’unisson.',
    styles: [
      {
        base: 'maqsum',
        phrases: {
          C: "st@ 1':2~ 7:2~ 6:2~ 5:2~ 4:4~ 5:4~ | 3:4~ 4:2~ 5:2~ 4:8~ | 4:2~ 3:2~ 2:2~ 3:2~ 4:4~ 2:4~ | 3:2~ 2:2~ 7,:4~ 1:8\nou@ 1:2 7,:2 6,:2 5,:2 4,:4 5,:4 | 3:4 4:2 5:2 4:8% | 4:2 3:2 2:2 3:2 4:4 2:4 | 3:2 2:2 7,:4 1:8",
        },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Introduction 0 C* 1455
      Couplet 0 A 11441155
      Couplet 0 B* 11445511
      Refrain 0 C* 14551451
      Interlude 0 D 1144
      Couplet 0 B* 66445511
      Refrain 0 C* 14551451
      Final 0 E 11`),
  },
  {
    id: 'cinema_1940',
    title: 'Au cinéma, 1940',
    ar: 'في السينما',
    artist: 'Mohammed Abdel Wahab',
    region: 'Égypte',
    maqam: 'ajam',
    tonic: 10,
    bpm: 88,
    lead: 'violon',
    about: 'Rencontre de l’orchestre oriental et du boléro, thème en Ajam.',
    styles: [
      { base: 'eg_bolero', phrases: { C: 'st@ 1:2~ 3:2~ 5:4~ 6:4~ 5:4~ | 4:2~ 5:2~ 6:2~ 4:2~ 5:8~ | 6:2~ 5:2~ 4:4~ 3:4~ 2:4~ | 3:4~ 2:4~ 1:8' } },
    ],
    plan: P(`
      Introduction 0 C 1145
      Couplet 0 A 11445511
      Couplet 0 B* 66445511
      Refrain 0 C* 11445511
      Interlude 0 D 4455
      Couplet 0 B* 11446655
      Refrain 0 C 11445511
      Refrain 0 D* 11445511
      Final 0 E 11`),
  },
  {
    id: 'caravane_wahab',
    title: 'La caravane du soir',
    ar: 'قافلة المساء',
    artist: 'Mohammed Abdel Wahab',
    region: 'Égypte',
    maqam: 'bayati',
    tonic: 2,
    bpm: 176,
    lead: 'qanun',
    about: 'Pièce instrumentale en samai thaqil à dix temps.',
    styles: [
      {
        base: 'eg_samai',
        phrases: {
          C: 'st@ 1:2~ 2:1~ 3:2~ 4:1~ 4:1~ 3:3~ | 4:3~ 5:2~ 4:1~ 3:1~ 4:3~ | 5:2~ 4:1~ 3:2~ 4:1~ 3:1~ 2:3~ | 3:1~ 2:1~ 7,:1~ 1:2~ 1:5',
          D: 'ou@ 4:1 5:1 6:1 5:2 4:1 3:1 4:3 | 5:1 4:1 3:1 4:2 3:1 2:1 3:3 | 4:1 3:1 2:1 3:2 2:1 1:1 2:3 | 3:1 2:1 7,:1 1:2 1:5',
        },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 B 11114444
      Refrain 0 C* 11441111
      Couplet 0 B* 33444411
      Refrain 0 C* 11441111
      Interlude 0 D 44771111
      Refrain 0 C* 11441111
      Final 0 E 11`),
  },
  {
    id: 'temps_doux',
    title: 'Les heures douces',
    ar: 'الساعات الحلوة',
    artist: 'Warda',
    region: 'Algérie et Égypte',
    maqam: 'bayati',
    tonic: 2,
    bpm: 100,
    lead: 'org_cairo',
    about: 'Maqsum des années 80, orgue percussif et grands violons.',
    styles: [
      {
        base: 'eg_maqsum',
        phrases: {
          C: 'st@ 4:4~ 5:2~ 4:2~ 3:8~ | 3:4~ 4:2~ 3:2~ 2:8~ | 4:4~ 6:2~ 5:2~ 4:8~ | 3:2~ 2:2~ 7,:4~ 1:8',
          D: 'ld@ 1:2 2:2 3:2 4:2 4:1 5:1 4:2 3:4 | 4:2 3:2 2:2 3:2 2:4 1:4 | 5:2 4:2 3:2 4:2 5:1 6:1 5:2 4:4 | 3:2 2:2 1:2 7,:2 1:8',
        },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Introduction 0 C* 1144
      Couplet 0 A 11441133
      Couplet 0 B* 44771111
      Refrain 0 C 11443311
      Interlude 0 D* 1144
      Couplet 0 B* 11443311
      Refrain 0 C 11443311
      Refrain 0 D* 44771111
      Final 0 E 11`),
  },
  {
    id: 'colline_aube',
    title: 'La colline à l’aube',
    ar: 'التلة عند الفجر',
    artist: 'Fairuz',
    region: 'Liban',
    maqam: 'nahawand',
    tonic: 9,
    bpm: 92,
    lead: 'nay',
    about: 'Atmosphère de montagne : piano, cordes légères, nay.',
    styles: [
      {
        base: 'maqsum',
        prog: { chords: 'piano', lead: 'nay', oud: 'buzuq', piano: 'piano' },
        phrases: { C: 'ld@ 5:4~ 3:2~ 4:2~ 5:8~ | 6:4~ 5:2~ 4:2~ 3:8~ | 4:4~ 3:2~ 2:2~ 3:4~ 1:4~ | 2:4~ 7,:4~ 1:8' },
      },
    ],
    plan: P(`
      Introduction 0 A 1144
      Couplet 0 A 11446655
      Couplet 0 B* 11445511
      Refrain 0 C* 66445511
      Interlude 0 C 1144
      Couplet 0 B* 11446655
      Refrain 0 C* 66445511
      Final 0 E 11`),
  },
  {
    id: 'fete_village',
    title: 'Fête au village',
    ar: 'عرس الضيعة',
    artist: 'Fairuz',
    region: 'Liban',
    maqam: 'bayati',
    tonic: 2,
    bpm: 104,
    lead: 'mizmar',
    about: 'Dabke du théâtre musical libanais, buzuq et choeur.',
    styles: [{ base: 'dabke', phrases: { C: 'ld@ 1:2 1:2 2:1 3:1 4:2 | 4:2 3:1 2:1 3:4 | 3:2 3:2 4:1 3:1 2:2 | 3:1 2:1 1:2 1:4' } }],
    plan: P(`
      Introduction 0 I 11
      Refrain 0 C* 1144
      Couplet 0 A 11114411
      Couplet 0 B* 11447711
      Refrain 0 C* 11441111
      Interlude 0 D 1144
      Couplet 0 B* 11447711
      Refrain 0 D* 11441111
      Final 0 E 11`),
  },
  {
    id: 'coupe_alep',
    title: 'La coupe d’Alep',
    ar: 'كأس حلب',
    artist: 'Sabah Fakhri',
    region: 'Syrie',
    maqam: 'hijaz',
    tonic: 2,
    bpm: 96,
    lead: 'qanun',
    about: 'Qudud alépins : départ posé, puis malfouf de plus en plus serré.',
    styles: [
      { base: 'maqsum', phrases: { C: 'ch@ 1:1 1:1 2:1 3:1 4:2 3:2 | 4:1 3:1 2:1 3:1 2:4' } },
      { base: 'malfouf', bpm: 112 },
    ],
    plan: P(`
      Introduction 0 I 1111
      Couplet 0 A 11114411
      Refrain 0 C* 11441111
      Couplet 0 B* 44771111
      Refrain 0 C* 11441111
      Interlude 0 D 1144
      Transition 0 F 1
      Refrain 1 C 1111444477771111
      Refrain 1 D* 1111444477771111
      Final 1 E 11`),
  },
  {
    id: 'muwashshah_soir',
    title: 'Muwashshah du soir',
    ar: 'موشح المساء',
    artist: 'Sabah Fakhri',
    region: 'Syrie',
    maqam: 'rast',
    tonic: 0,
    bpm: 72,
    lead: 'violon',
    about: 'Masmoudi à huit temps, choeur et takht.',
    styles: [{ base: 'masmoudi', prog: { back: 'choeur' }, phrases: { C: 'bk C:32' } }],
    plan: P(`
      Introduction 0 I 1111
      Couplet 0 A 11115511
      Refrain 0 C* 11445511
      Couplet 0 B* 11445511
      Refrain 0 C* 55441111
      Interlude 0 D 1155
      Refrain 0 D* 11445511
      Final 0 E 11`),
  },
  {
    id: 'pluie_bagdad',
    title: 'Pluie sur Bagdad',
    ar: 'مطر على بغداد',
    artist: 'Kazem Al Saher',
    region: 'Irak',
    maqam: 'saba',
    tonic: 2,
    bpm: 80,
    lead: 'nay',
    about: 'Ballade en Saba, piano et cordes, rumba discrète.',
    styles: [
      {
        base: 'khaliji_rumba',
        prog: { chords: 'piano', lead: 'nay', oud: 'oud' },
        phrases: {
          I: 'ld@ 3:4~ 4:2~ 3:2~ 2:4~ 1:4~ | 2:4~ 3:2~ 2:2~ 1:8',
          C: 'st@ 3:6~ 4:2~ 3:8~ | 3:4~ 2:4~ 1:8~ | 4:6~ 3:2~ 4:4~ 6:4~ | 4:2~ 3:2~ 2:4~ 1:8',
          D: 'ld@ r:8 6:2~ 5:2~ 4:4~ | 3:8~ r:8 | r:8 4:2~ 3:2~ 2:4~ | 1:8~ r:8',
        },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11331111
      Couplet 0 B* 33661111
      Refrain 0 C* 33116611
      Interlude 0 D 1133
      Couplet 0 B* 11336611
      Refrain 0 C* 33116611
      Refrain 0 D* 33661111
      Final 0 E 11`),
  },
  {
    id: 'poeme_deux_rives',
    title: 'Poème des deux rives',
    ar: 'قصيدة الضفتين',
    artist: 'Kazem Al Saher',
    region: 'Irak',
    maqam: 'kurd',
    tonic: 2,
    bpm: 96,
    lead: 'violon',
    about: 'Kurd orchestral, maqsum moderne, cordes en nappes.',
    styles: [
      {
        base: 'jerk',
        prog: { strings: 'firqa', lead: 'violon' },
        phrases: { C: "st@ 1':8~ 7:4~ 6:4~ | 5:8~ 4:4~ 5:4~ | 4:8~ 3:4~ 2:4~ | 3:4~ 2:4~ 1:8" },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11774422
      Couplet 0 B* 44771111
      Refrain 0 C* 11774422
      Interlude 0 D 1177
      Couplet 0 B* 11774422
      Refrain 0 C 11774422
      Refrain 0 D* 11774411
      Final 0 E 11`),
  },
  {
    id: 'route_sud',
    title: 'La route du sud',
    ar: 'طريق الجنوب',
    artist: 'Rachid Taha',
    region: 'Algérie',
    maqam: 'hijaz',
    tonic: 2,
    bpm: 112,
    lead: 'syn_lead',
    about: 'Chaabi électrifié : guitare, batterie, oud en contretemps.',
    styles: [
      {
        base: 'scene_rai',
        prog: { chords: 'guitare', lead: 'syn_lead', strings: 'cordes' },
        phrases: { C: 'ld@ 1:2 1:1 2:1 3:2 4:2 3:4 2:4 | 3:2 3:1 2:1 1:2 2:2 1:4 r:4 | 4:2 4:1 3:1 4:2 5:2 4:4 3:4 | 3:2 2:2 1:2 7,:2 1:8' },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Refrain 0 C* 1144
      Couplet 0 A 11111111
      Couplet 0 B* 11447711
      Refrain 0 C* 11442211
      Interlude 0 D 1111
      Couplet 0 B* 11447711
      Refrain 0 C 11442211
      Refrain 0 D* 11442211
      Final 0 E 11`),
  },
  {
    id: 'corniche_oran',
    title: 'La corniche d’Oran',
    ar: 'كورنيش وهران',
    artist: 'Cheb Khaled',
    region: 'Algérie',
    maqam: 'nahawand',
    tonic: 9,
    bpm: 100,
    lead: 'org_rai',
    about: 'Raï lumineux : accordéon, cuivres et basse synthé.',
    styles: [
      {
        base: 'scene_rai',
        phrases: { C: 'ld@ 5:2 5:1 6:1 5:2 4:2 3:2 4:2 5:4 | 4:2 4:1 5:1 4:2 3:2 2:2 3:2 4:4 | 3:2 3:1 4:1 3:2 2:2 1:4 5:4 | 2:2 3:2 2:2 7,:2 1:8' },
      },
    ],
    plan: P(`
      Introduction 0 I 11
      Refrain 0 C* 1144
      Couplet 0 A 11446655
      Couplet 0 B* 11445511
      Refrain 0 C* 66445511
      Interlude 0 D 6655
      Couplet 0 B* 11446655
      Refrain 0 C 66445511
      Refrain 0 D* 66445511
      Final 0 E 11`),
  },
  {
    id: 'danse_wahran',
    title: 'Danse de l’Ouest',
    ar: 'رقصة الغرب',
    artist: 'Cheb Khaled',
    region: 'Algérie',
    maqam: 'kurd',
    tonic: 4,
    bpm: 108,
    lead: 'accordeon',
    about: 'Raï de fête, départ en allaoui.',
    styles: [{ base: 'scene_rai' }, { base: 'scene_rai', bpm: 108 }],
    plan: P(`
      Introduction 0 B 11111111
      Introduction 0 D* 1111
      Couplet 1 A 11774411
      Couplet 1 B* 11772211
      Refrain 1 C* 11774411
      Interlude 1 D 1177
      Couplet 1 B* 11772211
      Refrain 1 C 11774411
      Refrain 1 D* 11774411
      Final 1 E 11`),
  },
  {
    id: 'veillee_diwaniya',
    title: 'Veillée à la diwaniya',
    ar: 'سمرة الديوانية',
    artist: 'Chanson du Koweït',
    region: 'Golfe',
    maqam: 'bayati',
    tonic: 2,
    bpm: 104,
    lead: 'oud',
    about: 'Sawt : oud, mirwas et mains, sans batterie.',
    styles: [{ base: 'sawt' }],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11114411
      Couplet 0 B* 11447711
      Refrain 0 C* 11441111
      Interlude 0 D 1144
      Couplet 0 B* 11447711
      Refrain 0 D* 11441111
      Final 0 E 11`),
  },
  {
    id: 'dunes_claires',
    title: 'Dunes claires',
    ar: 'كثبان',
    artist: 'Chanson saoudienne',
    region: 'Golfe',
    maqam: 'rast',
    tonic: 0,
    bpm: 100,
    lead: 'org_khaliji',
    about: 'Samri à six temps, violons et orgue khaliji.',
    styles: [{ base: 'samri' }],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11115511
      Refrain 0 C* 11445511
      Couplet 0 B* 11445511
      Refrain 0 C* 44115511
      Interlude 0 D 1155
      Refrain 0 D* 11445511
      Final 0 E 11`),
  },
  {
    id: 'port_perles',
    title: 'Le port aux perles',
    ar: 'مرسى اللؤلؤ',
    artist: 'Chanson du Golfe moderne',
    region: 'Golfe',
    maqam: 'kurd',
    tonic: 2,
    bpm: 104,
    lead: 'org_khaliji',
    about: 'Khaliji moderne : batterie, mains, cordes et synthé.',
    styles: [{ base: 'khaliji_moderne' }],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11772211
      Couplet 0 B* 44771111
      Refrain 0 C* 11772211
      Interlude 0 D 1177
      Couplet 0 B* 44771111
      Refrain 0 C 11772211
      Refrain 0 D* 11772211
      Final 0 E 11`),
  },
  {
    id: 'patio_tunis',
    title: 'Le patio de Tunis',
    ar: 'وسط الدار',
    artist: 'Chanson tunisienne',
    region: 'Tunisie',
    maqam: 'husayni',
    tonic: 2,
    bpm: 50,
    lead: 'kamanja',
    about: 'Petite nouba : btayhi, barwal puis khatm.',
    styles: [{ base: 'tn_btayhi' }, { base: 'tn_barwal', bpm: 124 }, { base: 'tn_khatm', bpm: 168 }],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11115511
      Refrain 0 C* 11445511
      Couplet 0 B* 11445511
      Transition 0 K 1
      Couplet 1 B 1111555544441111
      Refrain 1 C* 1111444455551111
      Couplet 2 B 11115511
      Refrain 2 D* 11445511
      Final 2 E 11`),
  },
  {
    id: 'mariage_medina',
    title: 'Mariage à la médina',
    ar: 'عرس في المدينة',
    artist: 'Mezoued tunisien',
    region: 'Tunisie',
    maqam: 'bayati',
    tonic: 2,
    bpm: 174,
    lead: 'mezoued',
    about: 'Fazzani de fête, mezoued et bendir.',
    styles: [{ base: 'tn_fazzani' }],
    plan: P(`
      Introduction 0 I 11
      Refrain 0 C* 11111111
      Couplet 0 A 11114411
      Couplet 0 B* 11447711
      Refrain 0 C* 11441111
      Interlude 0 D 11111111
      Couplet 0 B* 11447711
      Refrain 0 D* 11441111
      Final 0 E 11`),
  },
  {
    id: 'port_tripoli',
    title: 'Le port de Tripoli',
    ar: 'ميناء طرابلس',
    artist: 'Chanson libyenne',
    region: 'Libye',
    maqam: 'kurd',
    tonic: 2,
    bpm: 96,
    lead: 'accordeon',
    about: 'Fazzani libyen, puis chaabi à deux temps.',
    styles: [{ base: 'ly_fazzani' }, { base: 'ly_chaabi', bpm: 110 }],
    plan: P(`
      Introduction 0 I 11
      Couplet 0 A 11774411
      Refrain 0 C* 11772211
      Couplet 0 B* 11774411
      Refrain 0 D* 11772211
      Transition 0 F 1
      Couplet 1 B 1111444477771111
      Refrain 1 C* 1111444477771111
      Refrain 1 D* 1111444477771111
      Final 1 E 11`),
  },
];
/** Rythmes propres au morceau : le rythme d'origine, avec ses phrases et ses instruments. */
export function pieceStyles(p: Piece, own: Style[] = []): { s: Style; bpm: number; maqam?: string; tonic?: number }[] {
  return p.styles.map((x, i) => {
    const b = styleById(x.base, own),
      sec = { ...b.sec };
    for (const [k, v] of Object.entries(x.phrases ?? {})) sec[k as Sec] = (sec[k as Sec] ?? '+A') + '\n' + v;
    return {
      s: { ...b, id: `m:${p.id}:${i}`, de: b.id, fr: b.fr, sec, prog: { ...b.prog, ...x.prog }, bpm: [b.bpm[0], b.bpm[1], x.bpm ?? p.bpm] },
      bpm: x.bpm ?? p.bpm,
      maqam: x.maqam,
      tonic: x.tonic,
    };
  });
}
export const planBars = (p: Piece): number => p.plan.reduce((n, x) => n + x.roots.length, 0);
/** Mesures lues par le moteur : {section, degré, relance, case du rythme}. */
export function chartOf(p: { plan: PlanPart[] }, base = 4): Uint8Array {
  const out: number[] = [];
  for (const x of p.plan)
    [...x.roots].forEach((r, i) =>
      out.push(SECTIONS.indexOf(x.sec), r === '-' ? 255 : +r - 1, x.fill && i === x.roots.length - 1 ? 1 : 0, base < 0 ? 255 : base + (x.style ?? 0)),
    );
  return new Uint8Array(out);
}
export const pieceSeconds = (p: Piece, own: Style[] = []): number => {
  const st = pieceStyles(p, own);
  return p.plan.reduce((s, x) => {
    const { s: y, bpm } = st[x.style ?? 0];
    return s + (x.roots.length * y.num * 60) / bpm;
  }, 0);
};

/* Répertoire de référence : des chansons réelles, leurs auteurs, leur maqâm, leurs rythmes et leur plan, avec l'origine de chaque information.
   Rien n'est reproduit ici : ni mélodie, ni paroles, ni enregistrement. L'accompagnement jouable est original ; il reprend seulement le maqâm, les rythmes et la forme.
   doc : information publiée dans la source citée. propose : proposition de travail, à confirmer à l'écoute de l'original. */
import { compile, type Sec, SECTIONS } from './compile.ts';
import type { PartName, Piece, PlanPart } from './pieces.ts';
import { maqamById } from './maqam.ts';
import { phrasesDe } from './styles/orchestre.ts';
import { styleById } from './styles/index.ts';
export type Surete = 'doc' | 'propose';
export type Genre = 'tarab' | 'romance' | 'populaire' | 'rai' | 'khaliji' | 'egyptien';
export const GENRES_CHANSON: Record<Genre, [fr: string, ar: string]> = {
  tarab: ['Tarab', 'طرب'],
  romance: ['Chanson romantique', 'أغنية عاطفية'],
  populaire: ['Populaire', 'شعبي'],
  rai: ['Raï', 'راي'],
  khaliji: ['Chanson du Golfe', 'أغنية خليجية'],
  egyptien: ['Chanson égyptienne', 'أغنية مصرية'],
};
export interface Artiste {
  id: string;
  fr: string;
  ar: string;
  lieu: string;
  dates: string;
  about: string;
  /** Morceaux originaux de MyOrgue écrits dans son esprit. */
  esprit: string;
}
export const ARTISTES: Artiste[] = [
  {
    id: 'oum',
    fr: 'Oum Kalthoum',
    ar: 'أم كلثوم',
    lieu: 'Égypte',
    dates: 'morte en 1975',
    about: 'Le tarab : longues chansons en plusieurs mouvements, refrain repris et varié, orchestre à l’unisson.',
    esprit: 'Oum Kalthoum',
  },
  {
    id: 'halim',
    fr: 'Abdelhalim Hafez',
    ar: 'عبد الحليم حافظ',
    lieu: 'Égypte',
    dates: '1929 à 1977',
    about: 'La chanson romantique égyptienne, du cinéma des années 1950 aux grands concerts : orgue, guitare et violons.',
    esprit: 'Abdel Halim Hafez',
  },
  {
    id: 'khaled',
    fr: 'Khaled',
    ar: 'الشاب خالد',
    lieu: 'Oran',
    dates: 'né en 1960',
    about: 'Le raï : riff de synthé ou d’accordéon, basse ronde, refrain court.',
    esprit: 'Cheb Khaled',
  },
  {
    id: 'jassmi',
    fr: 'Hussain Al Jassmi',
    ar: 'حسين الجسمي',
    lieu: 'Émirats arabes unis',
    dates: 'né en 1979',
    about: 'Chansons émiraties et égyptiennes, voix large, refrains de fête ou ballades.',
    esprit: 'Chanson du Golfe moderne',
  },
  {
    id: 'majid',
    fr: 'Abdelmajid Abdallah',
    ar: 'عبد المجيد عبد الله',
    lieu: 'Arabie saoudite',
    dates: '',
    about: 'La chanson saoudienne moderne : oud, violons, mains et percussions du Golfe.',
    esprit: 'Chanson saoudienne',
  },
  {
    id: 'idris',
    fr: 'Abd Errab Idris',
    ar: 'عبد الرب إدريس',
    lieu: 'Hadramaout et Arabie saoudite',
    dates: 'né en 1946 à Moukalla',
    about: 'Chanteur et compositeur : ses mélodies ont aussi été chantées par Mohammed Abdo, Talal Maddah et Abou Bakr Salem.',
    esprit: 'Chanson du Koweït',
  },
];
export const REFERENCES: Record<string, string> = {
  sahhab: 'Liste des œuvres d’Oum Kalthoum, Wikipédia en arabe, d’après Victor Sahhab',
  amroussi: 'Liste des chansons d’Abdelhalim Hafez, Wikipédia en arabe, d’après El Amroussi',
  wiki: 'Article de la chanson, Wikipédia en arabe',
  afifi: 'Analyse d’Osama Afifi, Classic Arab Music',
  aml: 'Arabic Music Library, partition et fiche',
  discogs: 'Livret d’album, Discogs 11424955',
  fnanen: 'Fiche des chansons, Fnanen',
  sos: 'Sound on Sound, enregistrement de N’ssi N’ssi',
  idris: 'Article Abd Errab Idris, Wikipédia en arabe',
  credits: 'Crédits d’album',
  apple: 'Catalogue Apple Music, albums et années',
};
type FormeId = 'monologue' | 'taqtouqa' | 'qasida' | 'film' | 'khaliji' | 'rai' | 'ballade';
type Ligne = [nom: PartName, titre: string, rythme: number, sec: Sec, mesures: number, note: string, relance?: 1];
export const FORMES: Record<FormeId, { fr: string; ar: string; about: string; plan: Ligne[] }> = {
  monologue: {
    fr: 'Monologue',
    ar: 'مونولوج',
    about: 'Plusieurs mouvements qui s’enchaînent, chacun avec son introduction ; un refrain ramène au maqâm de départ.',
    plan: [
      ['Introduction', 'Ouverture d’orchestre', 0, 'C', 8, 'Plusieurs thèmes sans voix : l’orchestre installe le maqâm.', 1],
      ['Introduction', 'Thème vif', 2, 'D', 4, 'Contraste de rythme avant l’entrée de la voix.'],
      ['Taqsim', 'Entrée de la voix', 1, 'A', 4, 'Phrases presque libres, posées sur la tonique.'],
      ['Couplet', 'Premier mouvement', 0, 'A', 8, 'La voix explore le bas du maqâm.'],
      ['Refrain', 'Refrain', 0, 'C', 8, 'Phrase courte, reprise et variée à chaque retour.', 1],
      ['Interlude', 'Interlude', 2, 'D', 4, 'Nouvelle couleur, souvent un nouveau rythme.'],
      ['Couplet', 'Deuxième mouvement', 1, 'B', 8, 'Le chant monte vers la dominante.'],
      ['Refrain', 'Refrain', 0, 'C', 8, 'Retour au maqâm de départ.', 1],
      ['Couplet', 'Troisième mouvement', 1, 'C', 8, 'Le sommet : registre aigu et tenue.'],
      ['Refrain', 'Dernier refrain', 0, 'D', 8, 'Tout l’orchestre.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Descente sur la tonique.'],
    ],
  },
  taqtouqa: {
    fr: 'Taqtouqa',
    ar: 'طقطوقة',
    about: 'Un refrain (madhhab) repris entre des couplets (ghusn).',
    plan: [
      ['Introduction', 'Introduction', 0, 'C', 4, 'L’orchestre annonce le refrain.', 1],
      ['Refrain', 'Madhhab', 0, 'B', 8, 'Le refrain ouvre la chanson.'],
      ['Interlude', 'Réponse d’orchestre', 0, 'D', 4, 'Les violons répondent à la voix.'],
      ['Couplet', 'Premier ghusn', 1, 'A', 8, 'Couplet sur un autre appui.'],
      ['Refrain', 'Madhhab', 0, 'C', 8, 'Reprise du refrain.', 1],
      ['Interlude', 'Interlude', 1, 'D', 4, 'Transition vers le couplet suivant.'],
      ['Couplet', 'Deuxième ghusn', 1, 'B', 8, 'Le chant monte d’un degré ou deux.'],
      ['Refrain', 'Dernier madhhab', 0, 'D', 8, 'Reprise pleine.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Retour à la tonique.'],
    ],
  },
  qasida: {
    fr: 'Qasida',
    ar: 'قصيدة',
    about: 'Un poème classique mis en musique strophe par strophe, sans refrain fixe.',
    plan: [
      ['Introduction', 'Ouverture', 0, 'C', 8, 'Orchestre à l’unisson, tempo large.', 1],
      ['Taqsim', 'Premiers vers', 0, 'A', 4, 'Diction claire, presque sans percussion.'],
      ['Couplet', 'Première strophe', 0, 'A', 8, 'Installation du maqâm.'],
      ['Interlude', 'Réponse d’orchestre', 0, 'C', 4, 'Rappel de l’ouverture.', 1],
      ['Couplet', 'Deuxième strophe', 1, 'B', 8, 'Le rythme se resserre.'],
      ['Interlude', 'Interlude', 1, 'D', 4, 'Violons et qanun.'],
      ['Couplet', 'Troisième strophe', 1, 'C', 8, 'Montée vers le sommet.', 1],
      ['Couplet', 'Dernière strophe', 0, 'D', 8, 'Retour à l’ampleur du début.'],
      ['Final', 'Fin', 0, 'E', 2, 'Dernier vers sur la tonique.'],
    ],
  },
  film: {
    fr: 'Chanson de film',
    ar: 'أغنية فيلم',
    about: 'Forme courte : couplets et refrain, une seule atmosphère.',
    plan: [
      ['Introduction', 'Introduction', 0, 'I', 2, 'Quelques mesures d’orchestre.'],
      ['Couplet', 'Premier couplet', 0, 'A', 8, 'La mélodie est exposée simplement.'],
      ['Refrain', 'Refrain', 0, 'C', 8, 'Violons derrière la voix.', 1],
      ['Interlude', 'Interlude', 1, 'D', 4, 'Un instrument reprend le thème.'],
      ['Couplet', 'Deuxième couplet', 1, 'B', 8, 'Même mélodie, accompagnement plus fourni.'],
      ['Refrain', 'Refrain', 0, 'D', 8, 'Reprise et élargissement.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Note tenue.'],
    ],
  },
  khaliji: {
    fr: 'Chanson du Golfe',
    ar: 'أغنية خليجية',
    about: 'Lazma d’orchestre, couplets, refrain soutenu par les mains et le chœur.',
    plan: [
      ['Introduction', 'Entrée des percussions', 0, 'I', 2, 'Tar, tabl et mains avant l’orchestre.'],
      ['Interlude', 'Lazma', 0, 'C', 4, 'La phrase d’orchestre qui reviendra entre les couplets.', 1],
      ['Couplet', 'Premier couplet', 0, 'A', 8, 'Voix et oud, peu d’orchestre.'],
      ['Refrain', 'Refrain', 0, 'C', 8, 'Violons à l’unisson de la voix.', 1],
      ['Interlude', 'Lazma', 0, 'D', 4, 'Retour de la phrase d’orchestre.'],
      ['Couplet', 'Deuxième couplet', 1, 'B', 8, 'Même mélodie, percussions plus serrées.'],
      ['Refrain', 'Refrain final', 0, 'D', 8, 'Mains, chœur et orchestre.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Arrêt net ou note tenue.'],
    ],
  },
  rai: {
    fr: 'Chanson raï',
    ar: 'أغنية راي',
    about: 'Un riff, un refrain court, des couplets improvisables.',
    plan: [
      ['Introduction', 'Entrée de la batterie', 0, 'I', 2, 'La basse et la batterie posent le balancement.'],
      ['Refrain', 'Riff', 0, 'C', 8, 'Le synthé ou l’accordéon joue le motif principal.', 1],
      ['Couplet', 'Premier couplet', 0, 'A', 8, 'Voix sur basse et percussion.'],
      ['Refrain', 'Refrain', 0, 'C', 8, 'Le motif revient avec la voix.', 1],
      ['Interlude', 'Solo', 1, 'D', 8, 'Accordéon, trompette ou synthé.'],
      ['Couplet', 'Deuxième couplet', 1, 'B', 8, 'Variations de la voix.'],
      ['Refrain', 'Refrain final', 0, 'D', 8, 'Répété jusqu’à la fin.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Coup final.'],
    ],
  },
  ballade: {
    fr: 'Ballade',
    ar: 'أغنية بطيئة',
    about: 'Tempo lent, couplets et refrain, orchestre qui grandit.',
    plan: [
      ['Introduction', 'Introduction', 0, 'I', 2, 'Piano, oud ou cordes seuls.'],
      ['Couplet', 'Premier couplet', 0, 'A', 8, 'Voix proche, accompagnement léger.'],
      ['Refrain', 'Refrain', 0, 'B', 8, 'Les cordes entrent.', 1],
      ['Couplet', 'Deuxième couplet', 0, 'B', 8, 'Percussion plus présente.'],
      ['Interlude', 'Pont', 1, 'C', 4, 'Changement de couleur.'],
      ['Refrain', 'Refrain final', 0, 'D', 8, 'Tout l’orchestre.', 1],
      ['Final', 'Fin', 0, 'E', 2, 'Retour au calme.'],
    ],
  },
};
/** Partie d'un plan documenté : rythme, maqâm et tonique peuvent changer d'une partie à l'autre. */
interface PartieDoc {
  nom: PartName;
  titre: string;
  rythme: string;
  sec: Sec;
  mesures: number;
  note: string;
  maqam?: string;
  tonic?: number;
  bpm?: number;
  relance?: 1;
}
export interface Fiche {
  id: string;
  artiste: string;
  fr: string;
  ar: string;
  annee?: number;
  paroles?: string;
  musique?: string;
  /** Film, album ou premier interprète. */
  cadre?: string;
  genre: Genre;
  maqam: string;
  tonic?: number;
  rythmes: string[];
  forme: FormeId;
  bpm: number;
  sur: { maqam: Surete; rythme: Surete; forme: Surete };
  src: string[];
  lead: string;
  plan?: PartieDoc[];
  /** Ce que montre la première page de la partition. */
  releve?: string;
}
/** doc : m, r, f pour un maqâm, un rythme ou une forme documentés ; p quand la source est une partition. */
type Plus = Partial<Pick<Fiche, 'annee' | 'cadre' | 'tonic' | 'plan' | 'lead' | 'releve'>> & { doc?: string };
const F =
  (artiste: string, genre: Genre, src: string[], lead: string) =>
  (
    id: string,
    fr: string,
    ar: string,
    paroles: string,
    musique: string,
    maqam: string,
    rythmes: string,
    forme: FormeId,
    bpm: number,
    o: Plus = {},
  ): Fiche => {
    const { doc = '', ...x } = o;
    return {
      id,
      artiste,
      fr,
      ar,
      paroles: paroles || undefined,
      musique: musique || undefined,
      genre,
      maqam,
      rythmes: rythmes.split(' '),
      forme,
      bpm,
      sur: {
        maqam: doc.includes('m') ? 'doc' : 'propose',
        rythme: doc.includes('r') ? 'doc' : 'propose',
        forme: doc.includes('f') ? 'doc' : 'propose',
      },
      src: doc.includes('p') ? [...src, 'aml'] : src,
      lead,
      ...x,
    };
  };
const ok = F('oum', 'tarab', ['sahhab'], 'violon'),
  ah = F('halim', 'romance', ['amroussi', 'wiki'], 'org_cairo'),
  kd = F('khaled', 'rai', ['credits', 'apple'], 'org_rai'),
  hj = F('jassmi', 'khaliji', ['fnanen', 'apple'], 'violon'),
  am = F('majid', 'khaliji', ['discogs', 'apple'], 'violon'),
  ai = F('idris', 'khaliji', ['idris', 'apple'], 'oud');
const BALIGH = 'Baligh Hamdi',
  WAHAB = 'Mohammed Abdel Wahab',
  SUNBATI = 'Riad el Sunbati',
  MOUGY = 'Mohamed el Mougy',
  HAMZA = 'Mohamed Hamza',
  KAMEL = 'Ahmed Chafiq Kamel',
  MORSI = 'Morsi Gamil Aziz',
  AMOHAMED = 'Abdel Wahab Mohamed',
  SAIF = 'Mamdouh Saif',
  LUI = 'Abd Errab Idris',
  BADR = 'Badr ben Abdelmohsen',
  QAMAR = 'Ayman Bahgat Qamar';
export const FICHES: Fiche[] = [
  ok('enta_omri', 'Enta Omri', 'إنت عمري', KAMEL, WAHAB, 'kurd', 'maqsum wahda_kebira malfouf', 'monologue', 88, {
    annee: 1964,
    doc: 'mfp',
    tonic: 9,
    releve: 'Ouverture libre en kurd sur la : basse et qanun se répondent. Puis quatre temps, oud et qanun, et la guitare électrique joue le thème.',
  }),
  ok('alf_leila', 'Alf leila wa leila', 'ألف ليلة وليلة', MORSI, BALIGH, 'nahawand', 'maqsum baladi wahda_kebira', 'monologue', 98, {
    annee: 1969,
    doc: 'mfrp',
    tonic: 7,
    releve: 'Nahawand sur sol. Départ à 160 par minute, maqsum, puis baladi à 80. Violon solo, arrêts de l’orchestre et retour du baladi.',
  }),
  ok('atlal', 'Al Atlal', 'الأطلال', 'Ibrahim Nagi', SUNBATI, 'huzam', 'eg_sunbati wahda_kebira', 'qasida', 60, { annee: 1966, doc: 'mf' }),
  ok('baid_annak', 'Baïd annak', 'بعيد عنك', 'Maamoun el Chennawi', BALIGH, 'bayati', 'wahda wahda_kebira maqsum malfouf', 'monologue', 76, {
    annee: 1965,
    doc: 'mrf',
    tonic: 9,
    plan: [
      {
        nom: 'Introduction',
        titre: 'Introduction en kurd',
        rythme: 'maqsum',
        maqam: 'kurd',
        sec: 'C',
        mesures: 4,
        bpm: 92,
        note: 'L’orchestre ouvre en kurd, les rythmes changent.',
      },
      {
        nom: 'Introduction',
        titre: 'Introduction en bayati',
        rythme: 'maqsum',
        sec: 'D',
        mesures: 4,
        bpm: 92,
        note: 'Passage au bayati du chant.',
        relance: 1,
      },
      { nom: 'Taqsim', titre: 'Entrée libre', rythme: 'wahda_kebira', sec: 'A', mesures: 2, note: 'La voix entre sans mesure stricte.' },
      { nom: 'Couplet', titre: 'Premières phrases', rythme: 'wahda_kebira', sec: 'B', mesures: 4, note: 'La wahda kebira s’installe.' },
      { nom: 'Refrain', titre: 'Refrain en bayati', rythme: 'wahda', sec: 'C', mesures: 8, note: 'Refrain sur wahda.', relance: 1 },
      { nom: 'Couplet', titre: 'Premier couplet', rythme: 'wahda', sec: 'B', mesures: 8, note: 'Tout en bayati.' },
      { nom: 'Refrain', titre: 'Refrain', rythme: 'wahda', sec: 'C', mesures: 4, note: 'Retour.', relance: 1 },
      {
        nom: 'Interlude',
        titre: 'Interlude en nikriz',
        rythme: 'malfouf',
        maqam: 'nikriz',
        tonic: 2,
        sec: 'D',
        mesures: 8,
        bpm: 112,
        note: 'Deuxième couplet : nikriz sur le quatrième degré, à deux temps vifs.',
      },
      {
        nom: 'Couplet',
        titre: 'Chant en nikriz',
        rythme: 'maqsum',
        maqam: 'nikriz',
        tonic: 2,
        sec: 'B',
        mesures: 8,
        bpm: 92,
        note: 'Quatre temps, puis passage en sikah avant le retour.',
      },
      { nom: 'Refrain', titre: 'Retour en bayati', rythme: 'wahda', sec: 'C', mesures: 4, note: 'Le bayati revient, d’abord libre.', relance: 1 },
      {
        nom: 'Interlude',
        titre: 'Interlude en kurd',
        rythme: 'maqsum',
        maqam: 'kurd',
        sec: 'D',
        mesures: 4,
        bpm: 92,
        note: 'Troisième couplet : bayati puis kurd.',
      },
      {
        nom: 'Couplet',
        titre: 'Chant en kurd',
        rythme: 'wahda',
        maqam: 'kurd',
        sec: 'C',
        mesures: 8,
        note: 'Le chant monte ensuite dans le bayati aigu.',
      },
      { nom: 'Refrain', titre: 'Dernier refrain', rythme: 'wahda', sec: 'D', mesures: 8, note: 'Refrain en bayati.', relance: 1 },
      { nom: 'Final', titre: 'Fin', rythme: 'wahda', sec: 'E', mesures: 2, note: 'Descente sur la tonique.' },
    ],
  }),
  ok('sirat_hob', 'Sirat el hob', 'سيرة الحب', MORSI, BALIGH, 'huzam', 'maqsum wahda', 'taqtouqa', 84, {
    annee: 1964,
    doc: 'mfp',
    releve:
      'Ouverture libre en rahat el arwah, solos de violoncelle et de nay. Puis quatre temps, l’orchestre et le qanun se répondent, solo d’accordéon.',
  }),
  ok('enta_hob', 'Enta el hob', 'إنت الحب', 'Ahmed Rami', WAHAB, 'nahawand', 'wahda maqsum', 'monologue', 72, { annee: 1965, doc: 'mf' }),
  ok('amal_hayati', 'Amal hayati', 'أمل حياتي', KAMEL, WAHAB, 'kurd', 'maqsum wahda_kebira', 'monologue', 86, {
    annee: 1965,
    doc: 'mfp',
    tonic: 9,
    releve: 'Guitare solo libre en kurd sur la, puis entrée du rythme à 100 par minute. Accordéon solo et court passage à deux temps.',
  }),
  ok('fakarouni', 'Fakarouni', 'فكروني', AMOHAMED, WAHAB, 'rast', 'maqsum eg_darij wahda', 'monologue', 84, {
    annee: 1966,
    doc: 'mfp',
    releve:
      'Ouverture libre en nahawand sur do, long solo de qanun, puis six temps avec guitare solo. Le maqâm rast vient de la liste de Victor Sahhab.',
  }),
  ok('fat_miad', 'Fat el miad', 'فات الميعاد', MORSI, BALIGH, 'sikah', 'maqsum wahda_kebira', 'monologue', 82, { annee: 1967, doc: 'mf' }),
  ok('hazihi_laylati', 'Hazihi laylati', 'هذه ليلتي', 'Georges Jurdaq', WAHAB, 'bayati', 'wahda maqsum', 'qasida', 70, {
    annee: 1968,
    doc: 'mfp',
    tonic: 9,
    releve: 'Ouverture sans rythme en kurd, guitare électrique à trois temps, puis bayati à quatre temps : guitare, accordéon et nay solos.',
  }),
  ok(
    'howa_sahih',
    'Howa sahih el hawa ghallab',
    'هو صحيح الهوى غلاب',
    'Bayram el Tounsi',
    'Zakaria Ahmed',
    'saba',
    'wahda masmoudi_saghir',
    'taqtouqa',
    68,
    { annee: 1960, doc: 'mf', lead: 'kamanja' },
  ),
  ok('lessa_faker', 'Lessa faker', 'لسه فاكر', 'Abdel Fattah Mostafa', SUNBATI, 'ajam', 'wahda maqsum', 'taqtouqa', 72, { annee: 1960, doc: 'mf' }),
  ok('hob_eih', 'Hob eih', 'حب إيه', AMOHAMED, BALIGH, 'bayati', 'maqsum wahda', 'taqtouqa', 84, {
    annee: 1960,
    doc: 'mfp',
    tonic: 2,
    releve: 'Ouverture libre en bayati, solos de violon, puis quatre temps. Le chant entre à la quarantième mesure.',
  }),
  ok('lel_sabr', 'Lel sabr hodoud', 'للصبر حدود', AMOHAMED, MOUGY, 'huzam', 'maqsum wahda', 'taqtouqa', 86, { annee: 1964, doc: 'mf' }),
  ok(
    'khayyam',
    'Robaeyat el Khayyam',
    'رباعيات الخيام',
    'Omar Khayyam, traduit par Ahmed Rami',
    SUNBATI,
    'rast',
    'eg_sunbati wahda_kebira',
    'qasida',
    58,
    { annee: 1950, doc: 'mf', lead: 'nay' },
  ),
  ok('leilet_hob', 'Leilet hob', 'ليلة حب', KAMEL, WAHAB, 'nahawand', 'maqsum wahda_kebira', 'monologue', 92, { annee: 1972, doc: 'mf' }),
  /* ---------- Abdelhalim Hafez ---------- */
  ah('ahwak', 'Ahwak', 'أهواك', 'Hussein el Sayed', WAHAB, 'ajam', 'rumba maqsum', 'film', 90, {
    annee: 1957,
    cadre: 'Film Banat el yom',
    lead: 'violon',
    tonic: 5,
    doc: 'mp',
    releve: 'Ouverture lente au piano, puis deux temps à 90 par minute. Un passage en hijazkar suit le refrain.',
  }),
  ah('sawah', 'Sawah', 'سواح', HAMZA, BALIGH, 'nahawand', 'maqsum wahda', 'taqtouqa', 88, {
    annee: 1966,
    tonic: 0,
    doc: 'mp',
    releve: 'Ouverture libre à l’accordéon, puis quatre temps mesurés jusqu’au chant.',
  }),
  ah('tawba', 'Ana kol ma aqoul el tawba', 'أنا كل ما أقول التوبة', 'Abdel Rahman el Abnoudi', BALIGH, 'kurd', 'eg_maqsum fallahi', 'taqtouqa', 108, {
    lead: 'mizmar',
    tonic: 0,
    doc: 'mp',
    releve: 'Quatre temps, hijazkar kurd sur do. Point d’orgue du soliste, puis réponses de l’orchestre.',
  }),
  ah('hasb_wedad', 'Ala hasb wedad albi', 'على حسب وداد قلبي', 'Abdel Rahman el Abnoudi', BALIGH, 'kurd', 'malfouf eg_saidi', 'taqtouqa', 104, {
    lead: 'mizmar',
    tonic: 9,
    doc: 'mp',
    releve: 'Ouverture libre en kurd sur la, puis deux temps. Le soliste et l’orchestre se répondent avant le chant.',
  }),
  ah('gana_hawa', 'Gana el hawa', 'جانا الهوى', HAMZA, BALIGH, 'bayati', 'maqsum malfouf', 'taqtouqa', 100, {
    annee: 1969,
    cadre: 'Film Abi fawq el chagara',
    tonic: 9,
    doc: 'mp',
    releve: 'Ouverture libre en kurd. Le rythme et le chant entrent en bayati sur la, à quatre temps.',
  }),
  ah('hawa_hawaya', 'El hawa hawaya', 'الهوى هوايا', 'Abdel Rahman el Abnoudi', BALIGH, 'bayati', 'maqsum malfouf', 'film', 104, {
    annee: 1969,
    cadre: 'Film Abi fawq el chagara',
    lead: 'accordeon',
    tonic: 9,
    doc: 'mrp',
    releve: 'Ouverture sans percussion, pizzicatos de l’orchestre, puis entrée du maqsum.',
  }),
  ah('zay_hawa', 'Zay el hawa', 'زي الهوا', HAMZA, BALIGH, 'bayati', 'maqsum aqsaq wahda_kebira', 'monologue', 92, {
    annee: 1970,
    tonic: 9,
    doc: 'mp',
    releve: 'Ouverture libre, guitare à quatre temps, puis l’orchestre passe à neuf temps avant le chant.',
  }),
  ah('mawoud', 'Mawoud', 'موعود', HAMZA, BALIGH, 'nahawand', 'baladi eg_maqsum malfouf', 'monologue', 86, {
    annee: 1971,
    tonic: 9,
    doc: 'mrp',
    releve: 'Ouverture libre en nahawand sur la, guitare rythmique à quatre temps, violon solo, puis baladi.',
  }),
  ah('hawel', 'Hawel teftekerni', 'حاول تفتكرني', HAMZA, BALIGH, 'bayati', 'maqsum eg_darij wahda', 'monologue', 88, {
    annee: 1973,
    tonic: 9,
    doc: 'mp',
    releve: 'Ouverture libre en nahawand sur ré, guitare et percussion à six temps, saxophone, puis bayati sur la.',
  }),
  ah('rissala', 'Rissala min taht el ma', 'رسالة من تحت الماء', 'Nizar Qabbani', MOUGY, 'ajam', 'wahda maqsum', 'qasida', 78, {
    annee: 1973,
    lead: 'org_cairo',
    tonic: 7,
    doc: 'mp',
    releve: 'Longue ouverture libre en ajam sur sol : solos d’orgue et de guitare, réponses de l’orchestre.',
  }),
  ah('fok_echouk', 'Fok echouk', 'فوق الشوك', 'Ali Mahdi', WAHAB, 'bayati', 'maqsum wahda', 'taqtouqa', 92, {
    lead: 'violon',
    doc: 'mrp',
    releve: 'Ouverture libre en bayati, puis entrée mesurée sur le maqsum.',
  }),
  ah('fatet', 'Fatet ganbena', 'فاتت جنبنا', 'Hussein el Sayed', WAHAB, 'nahawand', 'maqsum jerk', 'monologue', 100, {}),
  ah('nebtedi', 'Nebtedi menin el hekaya', 'نبتدي منين الحكاية', HAMZA, WAHAB, 'nahawand', 'maqsum wahda_kebira', 'monologue', 90, { annee: 1975 }),
  ah('fengan', 'Qariat el fengan', 'قارئة الفنجان', 'Nizar Qabbani', MOUGY, 'nahawand', 'rumba malfouf wahda', 'qasida', 92, {
    annee: 1976,
    cadre: 'Dernière chanson créée sur scène',
    lead: 'violon',
    tonic: 0,
    doc: 'mrp',
    releve: 'Ouverture libre, orchestre à deux temps, solo d’orgue libre, puis rumba.',
  }),
  /* ---------- Khaled ---------- */
  kd('didi', 'Didi', 'دي دي', 'Khaled', 'Khaled', 'nahawand', 'scene_rai', 'rai', 100, { annee: 1992, cadre: 'Album Khaled' }),
  kd('el_arbi', 'El Arbi', 'العربي', '', '', 'bayati', 'scene_rai', 'rai', 104, { annee: 1992, cadre: 'Album Khaled', lead: 'accordeon' }),
  kd('wahrane', 'Wahrane Wahrane', 'وهران وهران', 'Ahmed Wahby', 'Ahmed Wahby', 'kurd', 'rumba', 'ballade', 96, {
    annee: 1996,
    cadre: 'Album Sahra',
    lead: 'guitare',
  }),
  kd('nssi', 'N’ssi N’ssi', 'نسي نسي', 'Khaled', 'Khaled', 'nahawand', 'scene_rai', 'rai', 102, { annee: 1993, cadre: 'Album N’ssi N’ssi' }),
  kd('abdel_kader', 'Abdel Kader', 'عبد القادر', 'Traditionnel, Boualem el Djilani', 'Traditionnel', 'nahawand', 'karachi scene_rai', 'rai', 112, {
    annee: 1993,
    cadre: 'Album N’ssi N’ssi',
    lead: 'oud',
    tonic: 0,
    doc: 'mrp',
    releve: 'Deux temps. L’oud joue le thème sur le karachi, puis l’orchestre, et le chœur répond au chant.',
  }),
  kd('bakhta', 'Bakhta', 'بختة', 'Abdelkader el Khaldi', 'Blaoui Houari', 'nahawand', 'valse', 'ballade', 124, {
    annee: 1993,
    cadre: 'Album N’ssi N’ssi',
    doc: 'r',
    lead: 'accordeon',
  }),
  kd('aicha', 'Aïcha', 'عائشة', 'Jean-Jacques Goldman, texte arabe de Khaled', 'Jean-Jacques Goldman', 'nahawand', 'jerk', 'ballade', 98, {
    annee: 1996,
    cadre: 'Album Sahra',
    lead: 'violon',
  }),
  kd('chebba', 'Chebba', 'شابة', '', '', 'kurd', 'scene_rai', 'rai', 100, {
    annee: 1988,
    cadre: 'Album Kutché, avec Safy Boutella',
    lead: 'syn_oriental',
  }),
  kd('cest_la_vie', 'C’est la vie', 'سي لا في', '', '', 'nahawand', 'jerk', 'rai', 124, {
    annee: 2012,
    cadre: 'Album C’est la vie',
    lead: 'syn_lead',
  }),
  /* ---------- Hussain Al Jassmi ---------- */
  hj('bawaddaak', 'Bawaddaak', 'بودعك', 'Khaled el Khayyat', 'Fahd el Jassmi', 'nahawand', 'khaliji_rumba', 'ballade', 74, {
    annee: 2002,
    lead: 'violon',
  }),
  hj('bouchret', 'Bouchret kheir', 'بشرة خير', QAMAR, 'Amr Mostafa', 'kurd', 'eg_maqsum eg_saidi', 'film', 112, {
    annee: 2014,
    lead: 'accordeon',
    tonic: 2,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur ré. Le chant commence aussitôt, phrases courtes que le chœur peut reprendre.',
  }),
  hj('ahebbak', 'Ahebbak', 'أحبك', 'Ahmed Essanea', 'Hussain Al Jassmi', 'kurd', 'khaliji_rumba', 'ballade', 74, {
    annee: 2017,
    tonic: 9,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur la, cordes doublées dès le début, chant à la dixième mesure.',
  }),
  hj('ser_saada', 'Serr essaada', 'سر السعادة', 'Nasreddine Nagui', 'Ahmed Farahat', 'kurd', 'jerk', 'ballade', 92, {
    tonic: 9,
    lead: 'piano',
    doc: 'mp',
    releve: 'Quatre temps, kurd sur la, huit mesures d’ouverture puis le chant en triolets.',
  }),
  hj('faqadtak', 'Faqadtak', 'فقدتك', 'Fayçal el Yami', 'Hussain Al Jassmi', 'kurd', 'khaliji_rumba', 'ballade', 72, { lead: 'nay' }),
  hj('setta_sobh', 'Setta el sobh', 'ستة الصبح', QAMAR, 'Walid Saad', 'nahawand', 'eg_maqsum', 'ballade', 84, { lead: 'violon' }),
  hj('jabal', 'El jabal', 'الجبل', 'Ali el Khawwar', 'Fahd el Nasser', 'rast', 'kh_dodek kh_ayyala', 'khaliji', 76, { annee: 2011 }),
  hj('bont_arid', 'Bel bont el arid', 'بالبنط العريض', QAMAR, 'Hussain Al Jassmi', 'bayati', 'eg_maqsum', 'film', 104, {
    annee: 2020,
    lead: 'org_cairo',
  }),
  hj('bahr_choq', 'Bahr el choq', 'بحر الشوق', '', '', 'bayati', 'khaliji_arabi khaliji_rumba', 'khaliji', 90, {}),
  hj('ma_yeswa', 'Ma yeswa', 'ما يسوى', '', '', 'kurd', 'khaliji_rumba', 'ballade', 76, { annee: 2004 }),
  /* ---------- Abdelmajid Abdallah ---------- */
  am('ya_tayeb', 'Ya tayeb el galb', 'يا طيب القلب', 'Salem el Khalidi', SAIF, 'kurd', 'khaliji_rumba', 'khaliji', 76, {
    annee: 1997,
    cadre: 'Album Tayeb el galb',
    lead: 'oud',
    tonic: 4,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur mi. Arpèges de piano et réponses d’oud, puis orgue et piano alternent avant le chant.',
  }),
  am('raheeb', 'Raheeb', 'رهيب', 'Sami el Jamaan', 'Saleh el Chehri', 'kurd', 'khaliji_arabi kh_adani', 'khaliji', 92, {
    annee: 1995,
    cadre: 'Album Raheeb',
    doc: 'mp',
  }),
  am('mant_rayeg', 'Mant rayeg', 'مانت رايق', 'Assir el Chog', 'Abdelmajid Abdallah', 'kurd', 'khaliji_arabi', 'khaliji', 94, {
    annee: 1997,
    cadre: 'Album Rayeg',
    tonic: 2,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur ré. Les cordes répondent à chaque phrase du chant.',
  }),
  am('rouhi', 'Rouhi tehibbak', 'روحي تحبك', 'Mohamed el Qorni', 'Saleh el Chehri', 'nahawand', 'khaliji_arabi', 'khaliji', 90, {
    annee: 1997,
    cadre: 'Album Rouhi tehibbak',
    tonic: 7,
    doc: 'mp',
    releve: 'Quatre temps, nahawand sur sol. Soliste et orchestre alternent sur une basse de cordes.',
  }),
  am('ahibbak_leih', 'Ahibbak leih', 'أحبك ليه', 'Mohamed el Qorni', 'Aseel Abou Bakr', 'kurd', 'khaliji_rumba', 'ballade', 72, {
    annee: 1995,
    cadre: 'Album Raheeb',
    tonic: 2,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur ré. Douze mesures sans percussion, puis entrée du rythme et solo d’oud.',
  }),
  am('ensan_akthar', 'Ensan akthar', 'إنسان أكثر', 'Turki', 'Tarek Mohamed', 'kurd', 'khaliji', 'ballade', 96, {
    annee: 2006,
    cadre: 'Album Ensan akthar',
    lead: 'guitare',
    tonic: 2,
    doc: 'mp',
    releve: 'Deux temps, kurd sur ré. Solo de guitare, puis orgue et cordes.',
  }),
  am('antehel', 'Antehel chakhsitek', 'انتحل شخصيتك', 'Qaws', 'Sahm', 'kurd', 'khaliji_rumba', 'ballade', 74, {
    annee: 2016,
    tonic: 2,
    doc: 'mp',
    releve: 'Kurd sur ré. Quatre mesures d’ouverture, puis le chant.',
  }),
  am('metghayer', 'Metghayer alay', 'متغير علي', 'Abdallah el Asmari', 'Saleh el Chehri', 'kurd', 'khaliji_rumba', 'ballade', 72, {
    annee: 2000,
    cadre: 'Album Inta el aziz',
    lead: 'piano',
    tonic: 4,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur mi. Solo de piano, repris par les cordes.',
  }),
  am('an_el_awan', 'An el awan', 'آن الأوان', 'Mohamed Abdallah el Fayçal', 'Khaled el Cheikh', 'bayati', 'kh_darij', 'ballade', 72, {
    annee: 1988,
    cadre: 'Album An el awan',
    lead: 'oud',
    tonic: 0,
    doc: 'mp',
    releve: 'Six temps, bayati. L’oud joue seul, l’orchestre répond en notes longues puis en pizzicatos.',
  }),
  am('abki', 'Abki ala ma jarali', 'أبكي على ما جرالي', '', 'Tareq Abdel Hakim', 'bayati', 'kh_adani', 'khaliji', 96, {
    annee: 1997,
    cadre: 'Album Tayeb el galb',
    lead: 'oud',
    tonic: 7,
    doc: 'mp',
    releve: 'Quatre temps, bayati. Oud et percussion seuls, puis soliste et orchestre ; le chœur reprend le chant.',
  }),
  am('ghali', 'Ghali', 'غالي', 'Salem el Khalidi', SAIF, 'nahawand', 'khaliji_rumba khaliji_arabi', 'khaliji', 78, { annee: 1999 }),
  am('taer_achjan', 'Taer el achjan', 'طائر الأشجان', 'Yahya Haddad', 'Khaled el Cheikh', 'hijaz', 'khaliji_rumba sawt', 'ballade', 72, {
    annee: 1988,
    cadre: 'Album An el awan',
    lead: 'nay',
  }),
  am('galbi', 'Galbi yesallem aleik', 'قلبي يسلم عليك', 'Sami el Jamaan', SAIF, 'nahawand', 'khaliji_rumba', 'khaliji', 76, { annee: 1999 }),
  am('astaktharak', 'Astaktharak', 'أستكثرك', 'Khaled el Fayçal', 'Émir Abdelmajid', 'kurd', 'khaliji_rumba', 'ballade', 70, {
    annee: 1994,
    cadre: 'Album La terhali',
  }),
  /* ---------- Abd Errab Idris ---------- */
  ai('leila_law', 'Leila law baqi leila', 'ليلة لو باقي ليلة', BADR, LUI, 'ajam', 'khaliji_rumba', 'ballade', 72, {
    tonic: 7,
    doc: 'mp',
    releve: 'Quatre temps, ajam sur sol. Soliste et orchestre alternent, une montée des cordes amène le rythme.',
  }),
  ai('ma_aqdar', 'Ma aqdar wennabi awaddaak', 'ما أقدر والنبي أودعك', 'Abderrahman el Amoudi', LUI, 'hijaz', 'kh_adani', 'khaliji', 92, {
    annee: 1989,
    cadre: 'Album Tabna wel taab raha',
    tonic: 7,
    doc: 'mp',
    releve: 'Quatre temps, hijaz sur sol. Soliste et orchestre se partagent chaque phrase.',
  }),
  ai('hananik', 'Hananik', 'حنانيك', 'Hussein el Bar', 'Mohamed Joumaa Khan', 'nahawand', 'khaliji_rumba', 'ballade', 72, {
    annee: 1989,
    cadre: 'Chanson du Hadramaout, album Tabna wel taab raha',
    tonic: 2,
    doc: 'mp',
    releve: 'Quatre temps, nahawand sur ré. Vingt mesures d’ouverture sur le thème du chant.',
  }),
  ai('kollek_nazar', 'Kollek nazar', 'كلك نظر', 'Badr Boursli', LUI, 'rast', 'khaliji_rumba', 'khaliji', 76, {
    annee: 1986,
    cadre: 'Chantée par Mohammed Abdo',
    doc: 'mp',
  }),
  ai('min_yegoul', 'Min yegoul ezzein', 'من يقول الزين', '', LUI, 'bayati', 'khaliji_arabi', 'khaliji', 92, {
    cadre: 'Chantée par Mohammed Abdo',
    doc: 'mp',
  }),
  ai('chakhbarak', 'Chakhbarak', 'شخبارك', 'Abdellatif el Bannay', LUI, 'kurd', 'khaliji_rumba', 'ballade', 74, {
    annee: 1998,
    cadre: 'Chantée par Abdelkarim Abdelkader',
    tonic: 4,
    doc: 'mp',
    releve: 'Quatre temps, kurd sur mi. Cordes accentuées sous un thème en notes longues.',
  }),
  ai('radd_ezziyara', 'Radd ezziyara', 'رد الزيارة', '', LUI, 'nahawand', 'khaliji_rumba', 'ballade', 72, {
    cadre: 'Chantée par Abdelkarim Abdelkader',
    doc: 'mp',
  }),
  ai('gharib', 'Gharib', 'غريب', '', LUI, 'ajam', 'khaliji_rumba', 'ballade', 72, {
    annee: 1986,
    cadre: 'Chantée par Abdelkarim Abdelkader',
    doc: 'mp',
  }),
  ai('morni', 'Morni', 'مرني', '', LUI, 'kurd', 'khaliji_rumba', 'ballade', 74, { cadre: 'Chantée par Abdelkarim Abdelkader', doc: 'mp' }),
  ai('ya_haboub', 'Ya haboub', 'يا حبوب', '', '', 'rast', 'khaliji_rumba', 'khaliji', 80, { annee: 1988, cadre: 'Album Ya haboub' }),
  ai('rah_ezzein', 'Rah ezzein', 'راح الزين', '', '', 'bayati', 'kh_adani', 'khaliji', 92, { annee: 1989, cadre: 'Album Tabna wel taab raha' }),
  ai('ghali_idris', 'Ghali ghali', 'غالي غالي', '', '', 'hijaz', 'khaliji_rumba', 'khaliji', 78, { annee: 1989, cadre: 'Album Tabna wel taab raha' }),
  ai('rih_sawahel', 'Rih essawahel', 'ريح السواحل', '', '', 'bayati', 'kh_charh', 'khaliji', 62, { annee: 1988, cadre: 'Album Ya haboub' }),
  ai('motaeba', 'Motaeba', 'متعبة', '', '', 'nahawand', 'khaliji_rumba', 'ballade', 70, { annee: 2025 }),
  ai('hobbak_gheir', 'Hobbak gheir', 'حبك غير', '', '', 'nahawand', 'khaliji_rumba', 'khaliji', 76, { annee: 2004, cadre: 'Album 2004' }),
  ai('mawed_leila', 'Mawed el leila', 'موعد الليلة', '', '', 'bayati', 'khaliji_arabi', 'khaliji', 90, { annee: 2004, cadre: 'Album 2004' }),
  ai('mohtaj_laha', 'Mohtaj laha', 'محتاج لها', 'Badr Boursli', LUI, 'bayati', 'khaliji_rumba', 'ballade', 72, {
    annee: 1972,
    cadre: 'Chantée par Mohammed Abdo',
  }),
  ai('jitak_habibi', 'Jitak habibi', 'جيتك حبيبي', 'Youssef Nasser', LUI, 'rast', 'khaliji_arabi', 'khaliji', 90, {
    cadre: 'Chantée par Mohammed Abdo',
  }),
  ai('abaatidher', 'Abaatidher', 'أبعتذر', BADR, LUI, 'nahawand', 'khaliji_rumba', 'ballade', 72, { cadre: 'Chantée par Mohammed Abdo' }),
  ai('ahrajtni', 'Ahrajtni', 'أحرجتني', 'Mansour el Chadi', LUI, 'nahawand', 'khaliji_rumba', 'ballade', 72, {
    annee: 1980,
    cadre: 'Chantée par Talal Maddah',
  }),
];
export const ficheById = (id: string): Fiche | undefined => FICHES.find((f) => f.id === id);
export const artisteById = (id: string): Artiste => ARTISTES.find((a) => a.id === id) ?? ARTISTES[0];
/** Corrections de l'utilisateur : le rythme ou le maqâm qu'il a reconnus à l'écoute. */
export interface Correction {
  rythme?: string;
  maqam?: string;
  tonic?: number;
  bpm?: number;
}
export function corrige(f: Fiche, c?: Correction): Fiche {
  if (!c) return f;
  return {
    ...f,
    maqam: c.maqam ?? f.maqam,
    tonic: c.maqam ? c.tonic : (c.tonic ?? f.tonic),
    bpm: c.bpm ?? f.bpm,
    rythmes: c.rythme ? [c.rythme, ...f.rythmes.slice(1)] : f.rythmes,
    plan: c.rythme || c.maqam ? undefined : f.plan,
  };
}
export interface Partie extends PlanPart {
  titre: string;
  note: string;
  rythme: string;
  maqam: string;
  tonic: number;
}
/** Le plan de la chanson, partie par partie : rythme, maqâm, mesures. */
function parties(f: Fiche): (Omit<Partie, 'roots' | 'style'> & { mesures: number; bpm: number })[] {
  const home = f.tonic ?? maqamById(f.maqam).home;
  if (f.plan)
    return f.plan.map((p) => ({
      name: p.nom,
      titre: p.titre,
      note: p.note,
      sec: p.sec,
      fill: !!p.relance,
      rythme: p.rythme,
      maqam: p.maqam ?? f.maqam,
      tonic: p.tonic ?? home,
      mesures: p.mesures,
      bpm: p.bpm ?? f.bpm,
    }));
  return FORMES[f.forme].plan.map(([name, titre, r, sec, mesures, note, relance]) => {
    const rythme = f.rythmes[Math.min(r, f.rythmes.length - 1)],
      s = styleById(rythme),
      q = (s.num * s.beat) / 480,
      premier = styleById(f.rythmes[0]);
    return {
      name,
      titre,
      note,
      sec,
      fill: !!relance,
      rythme,
      maqam: f.maqam,
      tonic: home,
      // un cycle deux fois plus long compte deux fois moins de mesures
      mesures:
        sec === 'E' || sec === 'I' ? compile(s).bars[SECTIONS.indexOf(sec)] : q > 6 ? Math.max(1, mesures / 2) : q <= 3 ? mesures * 2 : mesures,
      bpm: rythme === f.rythmes[0] ? f.bpm : s.beat === premier.beat && Math.abs(s.bpm[2] - f.bpm) < 26 ? f.bpm : s.bpm[2],
    };
  });
}
const faits = new Map<string, Piece>();
/** L'accompagnement original : mêmes rythmes, même maqâm, même plan ; mélodies écrites pour MyOrgue. */
export function pieceDe(f: Fiche): Piece {
  const cle = JSON.stringify([f.id, f.maqam, f.tonic, f.bpm, f.rythmes]);
  const deja = faits.get(cle);
  if (deja) return deja;
  const L = parties(f),
    cases: { base: string; maqam: string; tonic: number; bpm: number }[] = [],
    plan: Partie[] = L.map((p) => {
      let i = cases.findIndex((c) => c.base === p.rythme && c.maqam === p.maqam && c.tonic === p.tonic);
      if (i < 0) i = cases.push({ base: p.rythme, maqam: p.maqam, tonic: p.tonic, bpm: p.bpm }) - 1;
      const chemin = maqamById(p.maqam).path.join(''),
        pas = p.sec === 'E' || p.sec === 'I' || p.name === 'Taqsim' ? '1' : chemin;
      return {
        ...p,
        style: i,
        roots: Array.from({ length: p.mesures }, (_, k) => pas[(p.name === 'Refrain' || p.name === 'Interlude' ? k + 4 : k) % pas.length]).join(''),
      };
    }),
    piece: Piece = {
      id: 'f-' + f.id,
      title: f.fr,
      ar: f.ar,
      artist: artisteById(f.artiste).fr,
      region: artisteById(f.artiste).lieu,
      maqam: f.maqam,
      tonic: f.tonic ?? maqamById(f.maqam).home,
      bpm: f.bpm,
      lead: f.lead,
      about: 'Accompagnement original : rythmes, maqâm et plan de la chanson, mélodies écrites pour MyOrgue.',
      styles: cases.map((c, i) => ({ base: c.base, bpm: c.bpm, maqam: c.maqam, tonic: c.tonic, phrases: phrasesDe(styleById(c.base), f.id + i) })),
      plan,
      fiche: f.id,
    };
  faits.set(cle, piece);
  return piece;
}

/* D'où viennent les frappes de chaque rythme arabe. Un rythme sans notation publiée ni mesure faite sur un enregistrement n'entre pas dans la bibliothèque. */
export interface Reference {
  /** Nom court, affiché dans la fiche du rythme. */
  court: string;
  fr: string;
  lien?: string;
}
export const REFS: Record<string, Reference> = {
  chebli: {
    court: 'Nasreddine Chebli',
    fr: 'Nasreddine Chebli (نصر الدين بن الشبلي), percussionniste : partitions et démonstrations enregistrées, application pédagogique Sol Key, Tunisie, 2024',
    lien: 'https://github.com/ghommidhWassim/sol-key',
  },
  lammous: {
    court: 'Hatem Lammous, 2015',
    fr: 'Hatem Lammous, étude sur les rythmes populaires tunisiens, revue الثقافة الشعبية n° 28, 2015, p. 120 à 127',
    lien: 'https://folkculturebh.org/ar/?id=524&issue=28&page=article',
  },
  toumi: { court: 'Rochdi Toumi, 2015', fr: 'Rochdi Toumi, « Barwal bda errabii », revue الثقافة الشعبية n° 28, 2015, p. 140', lien: 'https://folkculturebh.org' },
  zghonda: { court: 'Fethi Zghonda, 2012', fr: 'Fethi Zghonda, chants soufis et musique profane en Tunisie, revue الثقافة الشعبية n° 16, 2012, p. 122', lien: 'https://folkculturebh.org' },
  jankowsky: {
    court: 'Richard Jankowsky, 2013',
    fr: 'Richard Jankowsky, « Rhythmic Elasticity and Metric Transformation in Tunisian Stambeli », Analytical Approaches to World Music 3.1, 2013 : durées mesurées sur la troupe de Salah Ouergli',
    lien: 'https://journal.iftawm.org/previous/vol3no1/jankowsky/',
  },
  mawsouaa: { court: 'Encyclopédie tunisienne', fr: 'Encyclopédie tunisienne (الموسوعة التونسية), article « Musique populaire »', lien: 'http://www.mawsouaa.tn' },
  fete: { court: 'mesure sur un enregistrement de fête', fr: 'Mesure faite pour MyOrgue sur un enregistrement de « Lelliri yamma » : place et force des frappes' },
  pdd: { court: 'recueil Middle Eastern Rhythms', fr: '« Middle Eastern Rhythms », recueil de notations du site Please Don’t Leave the Drums', lien: 'https://www.scribd.com/document/414735736' },
  mw: { court: 'MaqamWorld', fr: 'MaqamWorld, Johnny Farraj et Sami Abu Shumays, pages des rythmes', lien: 'https://www.maqamworld.com/en/iqaa.php' },
  dikan: { court: 'Ghannam Al Dikan', fr: '« The Percussion Ensemble of the Arabian Peninsula », transcriptions d’ensembles d’après l’enseignement de Ghannam Al Dikan' },
  dashti: { court: 'M. J. Dashti, 2025', fr: 'M. J. Dashti, thèse, université de Sheffield, 2025, figures 7 et 8' },
  lecon: { court: 'leçon de darbouka en ligne', fr: 'Leçon de darbouka en ligne sur le chaabi libyen (« taka doum »)' },
  valse: { court: 'mesure de valse', fr: 'Mesure de valse, commune à tous les orchestres' },
};
const PAR_SOURCE: [refs: string, rythmes: string][] = [
  ['lammous pdd fete', 'tn_fazzani mariage_tunisien'],
  ['chebli pdd zghonda', 'tn_saadaoui tn_btayhi'],
  ['chebli pdd', 'tn_mrabbaa tn_mdawer tn_msaddar tn_draj'],
  ['chebli lammous pdd', 'tn_hawzi'],
  ['chebli lammous', 'tn_ghita'],
  ['chebli toumi', 'tn_barwal'],
  ['chebli', 'tn_dkhoul tn_khatm'],
  ['lammous pdd', 'tn_alleji'],
  ['lammous', 'tn_bouhalla'],
  ['mawsouaa pdd', 'tn_bedoui'],
  ['pdd zghonda', 'tn_mjarred'],
  ['jankowsky', 'tn_soudani tn_mothalleth tn_saadaoui_stambeli tn_bousaadia'],
  ['lecon', 'ly_chaabi'],
  ['mw', 'maqsum baladi malfouf wahda wahda_kebira masmoudi ayoub fox eg_samai samai_darij yuruk aqsaq jurjina dabke6 lb_rahbani lb_malfouf sy_malfouf sy_mudawwar sy_dawr_hindi sy_muhajjar sy_murabba sy_mukhammas sy_sitt_achar sy_dharafat sy_awis sy_thurayya eg_maqsum eg_wahda eg_mudawwar eg_baladi eg_chaabi fallahi'],
  ['mw pdd', 'saidi karachi chiftetelli katakofti rumba dabke sy_nawari sy_nawakht eg_sunbati eg_saidi eg_zaffa eg_bambi mariage_oriental'],
  ['valse', 'valse lb_valse'],
  ['pdd', 'tn_bounawara tn_halla tn_kerkennien ly_fazzani jerk derviche lb_pop lb_bolero sy_joubi sy_mudawwar_halabi eg_bolero eg_darij eg_ghawazi eg_rifaa eg_nubi khaliji khaliji_moderne kh_darij kh_hasawi ardah kh_bahriya kh_khamari kh_farissah kh_janoubi kh_adani kh_sanaani kh_yamani kh_dan'],
  ['dikan pdd', 'sawt sawt_arabi kh_samri_kw'],
  ['dashti', 'samri samri10'],
  ['dikan', 'khaliji_arabi khaliji_rumba kh_dodek kh_charh kh_bandari khabeeti kh_majrour kh_dana kh_najdi kh_janoub kh_baha kh_bicha kh_habachi kh_khayyali kh_naggazi kh_dosari kh_barriya kh_qadri_bahri kh_qadri_rifai kh_hadadi kh_besta kh_achouri kh_arda_qatar kh_ayyala kh_ayyala_barriya kh_habban liwa kh_liwa6 kh_razha kh_mdima'],
];
const DE = new Map<string, string[]>(PAR_SOURCE.flatMap(([refs, L]) => L.split(' ').map((id): [string, string[]] => [id, refs.split(' ')])));
/** Références d'un rythme, la plus précise d'abord ; vide pour les rythmes d'usage courant (pop, latin, danses). */
export const refsDe = (id: string): Reference[] => (DE.get(id) ?? []).map((k) => REFS[k]);

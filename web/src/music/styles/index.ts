import type { Region, Source, Style } from '../compile.ts';
import { LEVANT } from './levant.ts';
import { KHALIJI } from './khaliji.ts';
import { EGYPTE } from './egypte.ts';
import { LIBYE, SCENE, TUNISIE } from './tunisie-libye.ts';
import { RECETTES, VARIANTES } from './recettes.ts';
import { fabrique, varier } from './fabrique.ts';
/** Familles, dans l'ordre demandé : de la Tunisie au Golfe. */
export const REGIONS: { id: Region; fr: string; ar: string; about: string }[] = [
  { id: 'tunisie', fr: 'Tunisien', ar: 'تونسي', about: 'Populaire, malouf et chants de confrérie' },
  { id: 'charki', fr: 'Oriental', ar: 'شرقي', about: 'Les grands rythmes charki' },
  { id: 'liban', fr: 'Libanais', ar: 'لبناني', about: 'Dabké et chanson libanaise' },
  { id: 'cham', fr: 'Syrien', ar: 'شامي', about: 'Rythmes du Cham, qudud et mouachahat' },
  { id: 'egypte', fr: 'Égyptien', ar: 'مصري', about: 'Classiques et populaires' },
  { id: 'khaliji', fr: 'Khaliji', ar: 'خليجي', about: 'Le Golfe, pays par pays' },
  { id: 'libye', fr: 'Libyen', ar: 'ليبي', about: 'Chaabi, marskawi et malouf' },
  { id: 'perso', fr: 'Mes rythmes', ar: 'إيقاعاتي', about: 'Créés dans MyOrgue' },
];
/** Rangement de la bibliothèque : famille, sous-famille, rythmes dans l'ordre d'affichage. */
const CLASSEMENT: [Region, string, string, string][] = [
  [
    'tunisie',
    'Populaire et mezoued',
    'شعبي ومزود',
    'tn_fazzani tn_saadaoui tn_mrabbaa tn_bedoui tn_bounawara tn_alleji tn_hawzi tn_bouhalla tn_halla tn_ghita tn_souga tn_harbi tn_kerkennien tn_jerd tn_chaabi',
  ],
  ['tunisie', 'Malouf', 'مالوف', 'tn_msaddar tn_touq tn_btayhi tn_dkhoul tn_barwal tn_draj tn_khafif tn_khatm'],
  ['tunisie', 'Soufi et stambeli', 'صوفي وسطمبالي', 'tn_abyat tn_manoubia tn_mashad tn_stambeli'],
  [
    'charki',
    'Grands rythmes',
    'الإيقاعات الكبرى',
    'maqsum baladi saidi malfouf wahda wahda_kebira masmoudi masmoudi_saghir ayoub karachi chiftetelli katakofti',
  ],
  ['charki', 'Rumba, valse et jerk', 'رومبا وفالس وجيرك', 'rumba valse fox jerk'],
  ['charki', 'Samaï et mètres composés', 'سماعي وأوزان مركبة', 'eg_samai samai_darij yuruk sankin aqsaq jurjina derviche'],
  ['liban', 'Dabké et fêtes', 'دبكة وأعراس', 'dabke dabke6 lb_dalouna lb_hawwara lb_baalbek lb_zaffe lb_pop'],
  ['liban', 'Chanson libanaise', 'أغنية لبنانية', 'lb_rahbani lb_malfouf lb_valse lb_bolero'],
  ['cham', 'Populaire du Cham', 'شعبي شامي', 'sy_nawari sy_hawran sy_joubi sy_arada'],
  ['cham', 'Qudud d’Alep', 'قدود حلبية', 'qudud sy_malfouf sy_wahda'],
  [
    'cham',
    'Mouachahat',
    'موشحات',
    'sy_mudawwar sy_mudawwar_halabi sy_dawr_hindi sy_nawakht sy_muhajjar sy_murabba sy_rawan sy_mukhammas sy_sitt_achar sy_dharafat sy_awis sy_thurayya',
  ],
  ['egypte', 'Classique et tarab', 'كلاسيكي وطرب', 'eg_maqsum eg_wahda eg_sunbati eg_bolero eg_darij eg_mudawwar'],
  ['egypte', 'Populaire', 'شعبي', 'eg_baladi eg_saidi fallahi eg_ghawazi eg_zaffa eg_rifaa eg_bambi eg_nubi'],
  ['egypte', 'Moderne', 'حديث', 'eg_chaabi eg_mahragan'],
  ['khaliji', 'Chanson du Golfe', 'أغنية خليجية', 'khaliji khaliji_arabi khaliji_rumba khaliji_moderne kh_dodek kh_charh kh_darij kh_bandari'],
  ['khaliji', 'Arabie saoudite', 'السعودية', 'khabeeti kh_majrour kh_dana kh_najdi kh_janoub kh_baha kh_bicha kh_habachi kh_hasawi'],
  [
    'khaliji',
    'Koweït',
    'الكويت',
    'sawt sawt_arabi kh_khayyali samri kh_samri_kw kh_naggazi samri10 kh_dosari ardah kh_barriya kh_bahriya kh_qadri_bahri kh_qadri_rifai kh_hadadi kh_khamari kh_farissah',
  ],
  ['khaliji', 'Bahreïn et Qatar', 'البحرين وقطر', 'kh_besta kh_achouri kh_arda_qatar kh_janoubi'],
  ['khaliji', 'Émirats et Oman', 'الإمارات وعُمان', 'kh_ayyala kh_ayyala_barriya kh_habban liwa kh_liwa6 kh_razha kh_mdima'],
  ['khaliji', 'Hadramaout et Yémen', 'حضرموت واليمن', 'kh_adani kh_sanaani kh_yamani kh_dan'],
  ['libye', 'Populaire', 'شعبي', 'ly_chaabi ly_marzqawi ly_kaska ly_reggae'],
  ['libye', 'Tripoli et malouf', 'طرابلسي ومالوف', 'ly_trabelsi ly_malouf ly_alaji'],
];
const TOUS = new Map<string, Style>([...KHALIJI, ...LEVANT, ...EGYPTE, ...LIBYE, ...TUNISIE, ...RECETTES.map(fabrique)].map((s) => [s.id, s]));
/** Frappes de base d'un rythme écrit à la main : la première mesure de sa percussion principale, sans les frappes légères. */
export const deLaMain = (s: Style): string =>
  ((s.sec.A ?? '').match(/^\s*(?:tb|dt|tr|bn|mr|tl|nq|rq)\s+([^|\n]*[DT][^|\n]*)/m)?.[1] ?? '')
    .replace(/\s/g, '')
    .replace(/[a-zJ=~]/g, '.')
    .slice(0, s.steps);
const NOMS: Record<string, [fr: string, ar: string]> = {
  dabke: ['Dabké nawari', 'دبكة نواري'],
  dabke6: ['Dabké à six temps', 'دبكة سداسية'],
  eg_samai: ['Samaï thaqil', 'سماعي ثقيل'],
  fallahi: ['Fallahi', 'فلاحي'],
  tn_fazzani: ['Fazzani', 'فزّاني'],
  tn_btayhi: ['Btayhi', 'بطايحي'],
  tn_barwal: ['Barwal', 'برول'],
  tn_khatm: ['Khatm', 'ختم'],
  khaliji: ['Khaliji', 'خليجي'],
  samri: ['Samri', 'سامري'],
};
export const STYLES: Style[] = CLASSEMENT.flatMap(([region, genre, , ids]) =>
  ids.split(' ').map((id) => {
    const s = TOUS.get(id);
    if (!s) throw new Error(`rythme absent : ${id}`);
    return { ...s, region, genre, fr: NOMS[id]?.[0] ?? s.fr, ar: NOMS[id]?.[1] ?? s.ar, base: s.base ?? deLaMain(s), vars: s.vars ?? VARIANTES[id] };
  }),
);
export const GENRES: { region: Region; fr: string; ar: string }[] = CLASSEMENT.map(([region, fr, ar]) => ({ region, fr, ar }));
export const SOURCES: Record<Source, { fr: string; about: string }> = {
  doc: { fr: 'Frappes documentées', about: 'Les frappes de base figurent dans une notation publiée.' },
  metre: { fr: 'Mètre documenté', about: 'Le mètre et le tempo sont documentés ; le placement des frappes est reconstitué.' },
  oreille: { fr: 'À valider à l’oreille', about: 'Aucune notation publiée trouvée : à corriger avec un musicien de la région.' },
  perso: { fr: 'Ma création', about: 'Rythme créé dans MyOrgue.' },
};
const parId = new Map<string, Style>([...STYLES, ...SCENE].map((s) => [s.id, s])),
  variantes = new Map<string, Style>();
/** « maqsum » ou « maqsum~orne ». Un nom inconnu, d'une ancienne version par exemple, rend le maqsum. */
export function styleById(id: string, own: Style[] = []): Style {
  const mien = own.find((s) => s.id === id);
  if (mien) return mien;
  const [b, v] = id.split('~'),
    s = parId.get(b) ?? parId.get('maqsum')!;
  if (!v) return s;
  const x = s.vars?.find((q) => q.id === v);
  if (!x) return s;
  if (!variantes.has(id)) variantes.set(id, varier(s, x));
  return variantes.get(id)!;
}
export const baseId = (id: string): string => id.split('~')[0];

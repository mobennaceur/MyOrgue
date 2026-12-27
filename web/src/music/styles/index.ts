import type { Region, Source, Style } from '../compile.ts';
import { LEVANT } from './levant.ts';
import { KHALIJI } from './khaliji.ts';
import { EGYPTE } from './egypte.ts';
import { LIBYE, SCENE } from './libye.ts';
import { STAMBELI, TUNISIENS } from './tunisie.ts';
import { RECETTES, VARIANTES } from './recettes.ts';
import { OCCIDENT } from './occident.ts';
import { LATIN } from './latin.ts';
import { FETE } from './fete.ts';
import { linesOf } from '../compile.ts';
import { type ENSEMBLES, orchestre, percussionsDe, varier } from './orchestre.ts';
/** Familles, dans l'ordre demandé : de la Tunisie au Golfe, puis la Libye, l'Occident et les fêtes. */
export const REGIONS: { id: Region; fr: string; ar: string; about: string }[] = [
  { id: 'tunisie', fr: 'Tunisien', ar: 'تونسي', about: 'Mezoued, fêtes, malouf et confréries' },
  { id: 'charki', fr: 'Oriental', ar: 'شرقي', about: 'Les grands rythmes charki' },
  { id: 'liban', fr: 'Libanais', ar: 'لبناني', about: 'Dabké et chanson libanaise' },
  { id: 'cham', fr: 'Syrien', ar: 'شامي', about: 'Rythmes du Cham, qudud et mouachahat' },
  { id: 'egypte', fr: 'Égyptien', ar: 'مصري', about: 'Classiques et populaires' },
  { id: 'khaliji', fr: 'Khaliji', ar: 'خليجي', about: 'Le Golfe, pays par pays' },
  { id: 'libye', fr: 'Libyen', ar: 'ليبي', about: 'Chaabi et fazzani libyen' },
  { id: 'occident', fr: 'Occidental', ar: 'غربي', about: 'Pop, rock, slow, disco, jazz, valse et tango' },
  { id: 'latin', fr: 'Latin', ar: 'لاتيني', about: 'Bossa, samba, salsa, rumba, zouk' },
  { id: 'fete', fr: 'Fête et mariage', ar: 'أفراح', about: 'Mariages, danses populaires et folklore' },
  { id: 'perso', fr: 'Mes rythmes', ar: 'إيقاعاتي', about: 'Créés dans MyOrgue' },
];
/** Rangement de la bibliothèque : famille, sous-famille, rythmes dans l'ordre d'affichage. */
const CLASSEMENT: [Region, string, string, string][] = [
  ['tunisie', 'Mezoued et fêtes', 'مزود وأفراح', 'tn_fazzani tn_saadaoui tn_mrabbaa tn_bedoui tn_bounawara tn_alleji tn_ghita tn_bouhalla tn_halla tn_kerkennien'],
  ['tunisie', 'Chanson citadine et malouf', 'أغنية المدينة والمالوف', 'tn_hawzi tn_mdawer tn_msaddar tn_btayhi tn_dkhoul tn_barwal tn_draj tn_khatm'],
  ['tunisie', 'Confréries et stambeli', 'طرق صوفية وسطمبالي', 'tn_mjarred tn_soudani tn_mothalleth tn_saadaoui_stambeli tn_bousaadia'],
  [
    'charki',
    'Grands rythmes',
    'الإيقاعات الكبرى',
    'maqsum baladi saidi malfouf wahda wahda_kebira masmoudi ayoub karachi chiftetelli katakofti',
  ],
  ['charki', 'Rumba, valse et jerk', 'رومبا وفالس وجيرك', 'rumba valse fox jerk'],
  ['charki', 'Samaï et mètres composés', 'سماعي وأوزان مركبة', 'eg_samai samai_darij yuruk aqsaq jurjina derviche'],
  ['liban', 'Dabké et fêtes', 'دبكة وأعراس', 'dabke dabke6 lb_pop'],
  ['liban', 'Chanson libanaise', 'أغنية لبنانية', 'lb_rahbani lb_malfouf lb_valse lb_bolero'],
  ['cham', 'Populaire du Cham et qudud', 'شعبي شامي وقدود', 'sy_nawari sy_joubi sy_malfouf'],
  [
    'cham',
    'Mouachahat',
    'موشحات',
    'sy_mudawwar sy_mudawwar_halabi sy_dawr_hindi sy_nawakht sy_muhajjar sy_murabba sy_mukhammas sy_sitt_achar sy_dharafat sy_awis sy_thurayya',
  ],
  ['egypte', 'Classique et tarab', 'كلاسيكي وطرب', 'eg_maqsum eg_wahda eg_sunbati eg_bolero eg_darij eg_mudawwar'],
  ['egypte', 'Populaire', 'شعبي', 'eg_baladi eg_saidi fallahi eg_ghawazi eg_zaffa eg_rifaa eg_bambi eg_nubi'],
  ['egypte', 'Moderne', 'حديث', 'eg_chaabi'],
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
  ['libye', 'Populaire', 'شعبي', 'ly_chaabi ly_fazzani'],
  ['occident', 'Pop', 'بوب', 'pop_etouffee pop_8 pop_16 pop_acoustique'],
  ['occident', 'Rock', 'روك', 'rock rock_roll rock_ballade'],
  ['occident', 'Slow et ballades', 'سلو وبالاد', 'slow_rock slow_italien ballade_piano ballade_68'],
  ['occident', 'Disco, funk et soul', 'ديسكو وفانك وسول', 'disco danse_80 funk soul'],
  ['occident', 'Jazz et swing', 'جاز وسوينغ', 'jazz_trio jazz_ballade jazz_valse swing swing_manouche boogie'],
  ['occident', 'Country et reggae', 'كانتري وريغي', 'country country_valse reggae ska'],
  ['occident', 'Valses, tangos et marches', 'فالس وتانغو ومارش', 'valse_viennoise valse_lente valse_musette tango habanera marche marche_68'],
  ['latin', 'Brésil', 'البرازيل', 'bossa bossa_pop samba batucada'],
  ['latin', 'Cuba et Caraïbes', 'كوبا والكاريبي', 'salsa son_cubain chacha rumba_bolero merengue bachata cumbia'],
  ['latin', 'Antilles', 'جزر الأنتيل', 'beguine zouk_love zouk_beton'],
  ['latin', 'Chanson latine', 'أغنية لاتينية', 'latin_pop latin_urbain rumba_gitane'],
  ['fete', 'Mariages', 'أعراس', 'mariage_tunisien mariage_oriental fete_moderne'],
  ['fete', 'Danses populaires', 'رقصات شعبية', 'polka mazurka tarentelle farandole sirtaki balkan paso_doble twist'],
];
/** Orchestre de chaque rythme : deux rythmes proches n'ont ni les mêmes instruments ni la même façon d'accompagner. */
const ORCHESTRES: Record<string, keyof typeof ENSEMBLES> = Object.fromEntries(
  Object.entries({
    // Égypte et rythmes charki
    danse: 'maqsum baladi malfouf karachi eg_bambi',
    tarab_danse: 'eg_maqsum',
    baladi_sax: 'eg_baladi',
    saidi: 'saidi ayoub eg_ghawazi fallahi',
    zaffe: 'eg_zaffa',
    nawari: 'eg_saidi sy_nawari',
    tarab: 'wahda masmoudi eg_mudawwar eg_darij',
    tarab_guitare: 'eg_wahda eg_bolero katakofti',
    tarab_oud: 'wahda_kebira eg_sunbati',
    roman: 'chiftetelli',
    chaabi: 'jerk eg_chaabi',
    nubie: 'eg_nubi',
    bolero: 'rumba',
    valse: 'valse',
    longa: 'fox',
    turc: 'aqsaq derviche',
    irak: 'jurjina',
    // Liban et Syrie
    dabke: 'dabke dabke6',
    liban: 'lb_pop lb_malfouf',
    rahbani: 'lb_rahbani lb_bolero lb_valse',
    joubi: 'sy_joubi',
    takht: 'eg_samai sy_mudawwar sy_muhajjar sy_mukhammas sy_thurayya sy_malfouf',
    takht_riq: 'yuruk sy_mudawwar_halabi sy_murabba sy_nawakht sy_awis',
    takht_daf: 'samai_darij sy_sitt_achar sy_dharafat sy_dawr_hindi',
    // Golfe
    khaliji: 'khaliji kh_darij khabeeti kh_dana sawt sawt_arabi kh_khayyali kh_besta kh_yamani',
    golfe: 'khaliji_arabi khaliji_rumba khaliji_moderne kh_dodek kh_charh kh_bandari kh_habachi kh_adani',
    yemen: 'kh_sanaani kh_majrour',
    hadrami: 'kh_dan kh_qadri_rifai',
    janoub: 'kh_janoubi kh_janoub kh_baha kh_bicha',
    najd: 'kh_najdi samri kh_samri_kw kh_naggazi kh_dosari',
    ardah: 'ardah kh_barriya kh_arda_qatar kh_ayyala kh_razha',
    bahri: 'kh_bahriya kh_qadri_bahri kh_khamari kh_achouri',
    choeur: 'samri10 kh_hasawi kh_farissah kh_ayyala_barriya',
    mer: 'liwa kh_liwa6 kh_mdima',
    habban: 'kh_habban kh_hadadi',
    // Libye, dhikr, scène
    libye: 'ly_chaabi',
    soufi: 'eg_rifaa',
    rai: 'scene_rai',
  } satisfies Partial<Record<keyof typeof ENSEMBLES, string>>).flatMap(([e, L]) => L.split(' ').map((id) => [id, e as keyof typeof ENSEMBLES])),
);
/** Frappes de base d'un rythme écrit à la main : la première mesure de sa percussion principale, sans les frappes légères. */
export const deLaMain = (s: Style): string =>
  ((s.sec.A ?? '').match(/^\s*(?:tb|dt|tr|bn|mr|tl|nq|rq)\s+([^|\n]*[DT][^|\n]*)/m)?.[1] ?? '')
    .replace(/\s/g, '')
    .replace(/[a-zJ=~]/g, '.')
    .slice(0, s.steps);
/* Grave et clair de chaque percussion, pour dessiner la mesure d'un rythme qui n'a pas de darbouka. */
const ROLES: [string, string, string][] = [
  ['kt', 'Kkn', 'SQRCsqpc'],
  ['cj', 'B', 'S'],
  ['ta', 'D', 'T'],
  ['tb', 'D', 'T'],
  ['tl', 'D', 'T'],
  ['bn', 'D', 'T'],
  ['qr', 'O', 'X'],
  ['cg', '', 'SOT'],
  ['bg', 'L', 'H'],
  ['gc', 'B', ''],
  ['tm', 'X', ''],
  ['pa', '', 'X'],
];
/** Frappes d'un rythme tonal : grosse caisse et caisse claire de la première mesure, à défaut basse et accords. */
const deLaBatterie = (s: Style): string => {
  const n = s.steps,
    out = Array<string>(n).fill('.'),
    L = (s.sec.A ?? '').split('\n').map((l) => l.trim().match(/^(\w\w)\d?\s+(.*)$/)).filter((m) => m !== null),
    pose = (texte: string, d: string, t: string) =>
      [...texte.replace(/[\s|]/g, '').slice(0, n)].forEach((c, i) => {
        if (t.includes(c) && (i || out[0] !== 'D')) out[i] = 'T';
        else if (d.includes(c) && out[i] !== 'T') out[i] = 'D';
      });
  for (const [k, d, t] of ROLES) {
    for (const m of L) if (m[1] === k) pose(m[2], d, t);
    if (out.filter((c) => c !== '.').length > 1) return out.join('');
  }
  for (const [k, c] of [['ch', 'T'], ['bs', 'D']] as const)
    for (const m of L) {
      if (m[1] !== k) continue;
      const g = m[2].match(/^\[[^\]]+\]\s*(.*)$/);
      if (g) [...g[1].replace(/[\s|]/g, '').slice(0, n)].forEach((x, i) => /[a-z]/i.test(x) && (out[i] = c));
      else {
        let i = 0;
        for (const w of m[2].replace(/\([^)]*\)/g, 'x').replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
          if (i < n && w[0] !== 'r') out[Math.floor(i)] = c;
          i += +(w.match(/:(\d+(?:\.\d+)?)/)?.[1] ?? 0);
        }
      }
    }
  return out.join('');
};
/** Garde les percussions écrites à la main et confie le reste à l'orchestre. */
const habiller = (s: Style): Style => {
  const ens = ORCHESTRES[s.id];
  if (!ens) throw new Error(`orchestre absent : ${s.id}`);
  const f = s.base ?? deLaMain(s);
  return { ...orchestre({ ...s, ens, f: f || 'D' + '.'.repeat(s.steps - 1), vars: s.vars ?? VARIANTES[s.id], maqam: s.maqam ?? 'bayati', main: percussionsDe(s, linesOf) }), ots: s.ots };
};
const TOUS = new Map<string, Style>([...[...KHALIJI, ...LEVANT, ...EGYPTE, ...LIBYE].map(habiller), ...RECETTES.map((r) => orchestre({ ...r, ens: ORCHESTRES[r.id] ?? r.ens })), ...TUNISIENS.map(orchestre), ...STAMBELI, ...OCCIDENT, ...LATIN, ...FETE].map((s) => [s.id, s]));
const NOMS: Record<string, [fr: string, ar: string]> = {
  dabke: ['Dabké nawari', 'دبكة نواري'],
  dabke6: ['Dabké à six temps', 'دبكة سداسية'],
  eg_samai: ['Samaï thaqil', 'سماعي ثقيل'],
  fallahi: ['Fallahi', 'فلاحي'],
  khaliji: ['Khaliji', 'خليجي'],
  samri: ['Samri', 'سامري'],
};
export const STYLES: Style[] = CLASSEMENT.flatMap(([region, genre, , ids]) =>
  ids.split(' ').map((id) => {
    const s = TOUS.get(id);
    if (!s) throw new Error(`rythme absent : ${id}`);
    return { ...s, region, genre, fr: NOMS[id]?.[0] ?? s.fr, ar: NOMS[id]?.[1] ?? s.ar, base: s.base ?? (deLaMain(s) || deLaBatterie(s)), vars: s.vars ?? VARIANTES[id] };
  }),
);
export const GENRES: { region: Region; fr: string; ar: string }[] = CLASSEMENT.map(([region, fr, ar]) => ({ region, fr, ar }));
export const SOURCES: Record<Source, { fr: string; about: string }> = {
  doc: { fr: 'Notation publiée', about: 'Les frappes de base viennent d’une notation publiée ou d’une mesure faite sur un enregistrement.' },
  usage: { fr: 'Modèle courant', about: 'Modèle d’usage courant dans ce style.' },
  perso: { fr: 'Ma création', about: 'Rythme créé dans MyOrgue.' },
};
export { refsDe, REFS } from './sources.ts';
const parId = new Map<string, Style>([...STYLES, ...SCENE.map(habiller)].map((s) => [s.id, s])),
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

import type { Region, Source, Style } from '../compile.ts';
import { LEVANT } from './levant.ts';
import { KHALIJI } from './khaliji.ts';
import { EGYPTE } from './egypte.ts';
import { LIBYE, SCENE, TUNISIE } from './tunisie-libye.ts';
import { RECETTES, VARIANTES } from './recettes.ts';
import { MAGHREB } from './maghreb.ts';
import { OCCIDENT } from './occident.ts';
import { LATIN } from './latin.ts';
import { FETE } from './fete.ts';
import { linesOf } from '../compile.ts';
import { type ENSEMBLES, orchestre, percussionsDe, varier } from './orchestre.ts';
/** Familles, dans l'ordre demandé : de la Tunisie au Golfe, puis le Maghreb, l'Occident et les fêtes. */
export const REGIONS: { id: Region; fr: string; ar: string; about: string }[] = [
  { id: 'tunisie', fr: 'Tunisien', ar: 'تونسي', about: 'Populaire, malouf et chants de confrérie' },
  { id: 'charki', fr: 'Oriental', ar: 'شرقي', about: 'Les grands rythmes charki' },
  { id: 'liban', fr: 'Libanais', ar: 'لبناني', about: 'Dabké et chanson libanaise' },
  { id: 'cham', fr: 'Syrien', ar: 'شامي', about: 'Rythmes du Cham, qudud et mouachahat' },
  { id: 'egypte', fr: 'Égyptien', ar: 'مصري', about: 'Classiques et populaires' },
  { id: 'khaliji', fr: 'Khaliji', ar: 'خليجي', about: 'Le Golfe, pays par pays' },
  { id: 'libye', fr: 'Libyen', ar: 'ليبي', about: 'Chaabi, marskawi et malouf' },
  { id: 'algerie', fr: 'Algérien', ar: 'جزائري', about: 'Raï, chaâbi, alaoui et kabyle' },
  { id: 'maroc', fr: 'Marocain', ar: 'مغربي', about: 'Chaâbi, aïta, gnawa et reggada' },
  { id: 'occident', fr: 'Occidental', ar: 'غربي', about: 'Pop, rock, slow, disco, jazz, valse et tango' },
  { id: 'latin', fr: 'Latin', ar: 'لاتيني', about: 'Bossa, samba, salsa, rumba, zouk' },
  { id: 'fete', fr: 'Fête et mariage', ar: 'أفراح', about: 'Mariages, danses populaires et folklore' },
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
  ['algerie', 'Raï', 'راي', 'dz_rai dz_rai_trompette'],
  ['algerie', 'Chaâbi d’Alger', 'شعبي جزائري', 'dz_chaabi dz_berouali'],
  ['algerie', 'Alaoui et Kabylie', 'علاوي وقبائلي', 'dz_alaoui dz_kabyle'],
  ['maroc', 'Chaâbi et aïta', 'شعبي وعيطة', 'ma_chaabi ma_haddari ma_aita ma_aita_vive'],
  ['maroc', 'Gnawa, reggada et ahidous', 'كناوة وركادة وأحيدوس', 'ma_gnawa ma_reggada ma_ahidous'],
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
  ['fete', 'Mariages', 'أعراس', 'mariage_tunisien mariage_oriental dakka fete_moderne'],
  ['fete', 'Danses populaires', 'رقصات شعبية', 'polka mazurka tarentelle farandole sirtaki balkan paso_doble twist'],
];
/** Orchestre de chaque rythme : deux rythmes proches n'ont ni les mêmes instruments ni la même façon d'accompagner. */
const ORCHESTRES: Record<string, keyof typeof ENSEMBLES> = Object.fromEntries(
  Object.entries({
    // Égypte et rythmes charki
    danse: 'maqsum baladi malfouf karachi eg_bambi',
    tarab_danse: 'masmoudi_saghir eg_maqsum',
    baladi_sax: 'eg_baladi',
    saidi: 'saidi ayoub eg_ghawazi fallahi',
    zaffe: 'eg_zaffa lb_zaffe',
    nawari: 'eg_saidi sy_nawari',
    tarab: 'wahda masmoudi eg_mudawwar eg_darij',
    tarab_guitare: 'eg_wahda eg_bolero katakofti',
    tarab_oud: 'wahda_kebira eg_sunbati',
    roman: 'chiftetelli',
    chaabi: 'jerk eg_chaabi eg_mahragan',
    nubie: 'eg_nubi',
    bolero: 'rumba',
    valse: 'valse',
    longa: 'fox',
    turc: 'aqsaq derviche',
    irak: 'jurjina sy_wahda',
    // Liban et Syrie
    dabke: 'dabke dabke6 lb_dalouna',
    baalbek: 'lb_baalbek lb_hawwara',
    liban: 'lb_pop lb_malfouf',
    rahbani: 'lb_rahbani lb_bolero lb_valse qudud',
    hawran: 'sy_hawran',
    joubi: 'sy_joubi',
    arada: 'sy_arada',
    takht: 'eg_samai sy_mudawwar sy_muhajjar sy_mukhammas sy_thurayya sy_malfouf sankin',
    takht_riq: 'yuruk sy_mudawwar_halabi sy_murabba sy_nawakht sy_awis',
    takht_daf: 'samai_darij sy_rawan sy_sitt_achar sy_dharafat sy_dawr_hindi',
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
    // Tunisie et Libye
    mezoued: 'tn_saadaoui tn_bounawara tn_bouhalla tn_halla ly_chaabi',
    rboukh: 'tn_fazzani tn_mrabbaa tn_alleji tn_chaabi',
    zokra: 'tn_ghita tn_souga tn_kerkennien ly_kaska',
    bedoui: 'tn_bedoui tn_harbi',
    malouf: 'tn_msaddar tn_touq tn_btayhi tn_barwal tn_khafif ly_malouf',
    malouf_nouba: 'tn_hawzi tn_draj tn_dkhoul tn_khatm ly_trabelsi ly_alaji',
    soufi: 'tn_abyat tn_manoubia eg_rifaa',
    issaouia: 'tn_mashad tn_jerd',
    stambeli: 'tn_stambeli',
    libye: 'ly_marzqawi',
    reggae: 'ly_reggae',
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
const TOUS = new Map<string, Style>([...[...KHALIJI, ...LEVANT, ...EGYPTE, ...LIBYE, ...TUNISIE].map(habiller), ...RECETTES.map((r) => orchestre({ ...r, ens: ORCHESTRES[r.id] ?? r.ens })), ...MAGHREB, ...OCCIDENT, ...LATIN, ...FETE].map((s) => [s.id, s]));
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
    return { ...s, region, genre, fr: NOMS[id]?.[0] ?? s.fr, ar: NOMS[id]?.[1] ?? s.ar, base: s.base ?? (deLaMain(s) || deLaBatterie(s)), vars: s.vars ?? VARIANTES[id] };
  }),
);
export const GENRES: { region: Region; fr: string; ar: string }[] = CLASSEMENT.map(([region, fr, ar]) => ({ region, fr, ar }));
export const SOURCES: Record<Source, { fr: string; about: string }> = {
  doc: { fr: 'Frappes documentées', about: 'Les frappes de base figurent dans une notation publiée.' },
  metre: { fr: 'Mètre documenté', about: 'Le mètre et le tempo sont documentés ; le placement des frappes est reconstitué.' },
  oreille: { fr: 'À valider à l’oreille', about: 'Aucune notation publiée trouvée : à corriger avec un musicien de la région.' },
  perso: { fr: 'Ma création', about: 'Rythme créé dans MyOrgue.' },
};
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

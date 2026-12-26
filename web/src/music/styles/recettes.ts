/* Rythmes composés par la fabrique à partir de leurs frappes.
   Sources des frappes :
   - PDD : « Middle Eastern Rhythms », blog Please Don't Leave the Drums (Tunisie, Golfe, Égypte, Levant) ;
   - PEAP : « The Percussion Ensemble of the Arabian Peninsula », transcriptions d'ensembles du Golfe, maîtrise de Ghannam Al Dikan pour le Koweït ;
   - Mizan : MaqamWorld, Frishkopf 2009, Jas's Middle Eastern Rhythm List, Play Darbuka ;
   - Encyclopédie tunisienne (mawsouaa.tn) pour les noms et les emplois en Tunisie.
   « metre » : mètre documenté, frappes reconstituées. « oreille » : aucune notation trouvée, à valider par un musicien de la région. */
import type { Region, Source } from '../compile.ts';
import type { ENSEMBLES, Recette, Variante } from './fabrique.ts';
const M: Record<string, [num: number, beat: number, steps: number]> = {
  '2/4': [2, 480, 8],
  '3/4': [3, 480, 12],
  '4/4': [4, 480, 16],
  '6/4': [6, 480, 24],
  '7/4': [7, 480, 14],
  '8/4': [8, 480, 32],
  '12/4': [12, 480, 48],
  '13/4': [13, 480, 26],
  '14/4': [14, 480, 28],
  '16/4': [16, 480, 32],
  '5/8': [5, 240, 10],
  '6/8': [2, 720, 12],
  '7/8': [7, 240, 14],
  '8/8': [4, 480, 16],
  '9/8': [9, 240, 18],
  '10/8': [10, 240, 20],
  '11/8': [11, 240, 22],
  '13/8': [13, 240, 26],
  '12/8': [4, 720, 24],
  '12/8c': [4, 720, 12],
};
type Opt = Partial<Pick<Recette, 'kit' | 'plus' | 'swing' | 'light' | 'vars' | 'phr'>>;
const R =
  (region: Region) =>
  (id: string, fr: string, ar: string, metre: string, f: string, bpm: [number, number, number], src: Source, maqam: string, ens: keyof typeof ENSEMBLES, about: string, o: Opt = {}): Recette => {
    const [num, beat, steps] = M[metre];
    return { id, fr, ar, region, meter: metre.replace('c', ''), num, beat, steps, f, bpm, src, maqam, ens, about, ...o };
  };
const tn = R('tunisie'),
  ch = R('charki'),
  lb = R('liban'),
  sy = R('cham'),
  eg = R('egypte'),
  kh = R('khaliji');
export const RECETTES: Recette[] = [
  /* ---------- Tunisie : populaire ---------- */
  tn('tn_mrabbaa', 'Mrabbaa', 'مربّع', '4/4', 'D.TkD.T.T.TkT.T.', [80, 140, 106], 'doc', 'bayati', 'mezoued', 'Deux doums rapprochés puis une suite de taks : la marche des chansons de fête.'),
  tn('tn_bedoui', 'Mrabbaa bédoui', 'مربّع بدوي', '4/4', 'T.D...T.D...T...', [76, 130, 98], 'doc', 'husayni', 'mezoued', 'Entrée sur le tak : le premier doum du dkhoul barwal y devient un tak. Villes et campagnes.', {
    vars: [{ id: '2', fr: 'huit temps serrés', f: 'D.TkD.T.TkD.T.Tk' }],
  }),
  tn('tn_bounawara', 'Bounawara', 'بونوّارة', '8/8', 'D...T...T.T...T.', [80, 140, 104], 'doc', 'bayati', 'mezoued', 'Un seul doum, quatre taks décalés. Chant bédoui et fêtes du Sud comme des villes.', {
    vars: [{ id: 'arbi', fr: 'bounawara arbi', ar: 'بونوّارة عربي', f: 'DT..D.T.DT..D.T.' }],
  }),
  tn('tn_alleji', 'Alleji', 'علّاجي', '6/8', 'D...D.T...T.', [70, 130, 96], 'doc', 'husayni', 'mezoued', 'La façon populaire de jouer le mdawer hawzi : deux doums, deux taks.'),
  tn('tn_hawzi', 'Mdawer hawzi', 'مدوّر حوزي', '6/8', 'D.TkD.T.TkTk', [56, 104, 78], 'doc', 'nahawand', 'malouf', 'Six croches de la chanson citadine. Exemple connu : le fondou de Saliha.', {
    vars: [
      { id: 'simple', fr: 'simple', f: 'D...D.T...T.' },
      { id: '3', fr: 'tak intercalé', f: 'D.T.D.T...T.' },
    ],
  }),
  tn('tn_bouhalla', 'Bouhalla', 'بوحلّة', '6/8', 'D.....T...T.', [66, 120, 92], 'doc', 'bayati', 'mezoued', 'Un doum, deux taks : six croches très dégagées.'),
  tn('tn_halla', 'Halla', 'حلّة', '6/8', 'T.D...T.T...', [66, 120, 90], 'doc', 'husayni', 'mezoued', 'Le tak ouvre la mesure, le doum tombe sur la deuxième croche.'),
  tn('tn_ghita', 'Ghita', 'غيطة', '6/8', 'D.D.S...T.T.', [66, 124, 94], 'doc', 'bayati', 'mezoued', 'Deux doums d’entrée et une frappe claquée. Joué avec la ghita et le tabl.', {
    vars: [{ id: '2', fr: 'sans claqué', f: 'D.D.T...T.T.' }],
  }),
  tn('tn_souga', 'Souga', 'سوقة', '4/4', 'S...T.T.....T.T.', [80, 136, 104], 'doc', 'husayni', 'mezoued', 'Aucun doum : claqué puis deux paires de taks.'),
  tn('tn_harbi', 'Harbi', 'حربي', '4/4', 'D...T.D.T...T.T.', [84, 140, 108], 'doc', 'rast', 'mezoued', 'Marche soutenue, deuxième doum en contretemps.'),
  tn('tn_kerkennien', 'Kerkennien', 'قرقني', '2/4', 'T..TD.T.', [80, 150, 112], 'doc', 'husayni', 'mezoued', 'Rythme vif de Kerkennah : le doum n’arrive qu’au deuxième temps.'),
  tn('tn_jerd', 'Jerd', 'جرد', '5/8', 'D...T.T...', [130, 250, 184], 'doc', 'husayni', 'soufi', 'Cinq croches : deux, une, deux.', { kit: 'bn' }),
  /* ---------- Tunisie : malouf ---------- */
  tn('tn_msaddar', 'Msaddar', 'مصدّر', '6/4', 'D...T.T.T.TTT.T.T...T.T.', [40, 84, 56], 'doc', 'rast', 'malouf', 'Six temps lents qui ouvrent la nouba.', {
    vars: [{ id: 'silsila', fr: 'silsila', ar: 'سلسلة المصدّر', f: 'D...T.T.T...T...T.......' }],
  }),
  tn('tn_touq', 'Tawq du msaddar', 'طوق المصدّر', '6/8', 'D.TTT.T.T...', [60, 120, 88], 'doc', 'rast', 'malouf', 'Conclusion rapide du msaddar, en six croches.'),
  tn('tn_dkhoul', 'Dkhoul barwal', 'دخول برول', '4/4', 'D.D.....T...T.T.', [66, 120, 84], 'doc', 'rast', 'malouf', 'Passage du btayhi vers le barwal : deux doums puis trois taks.'),
  tn('tn_draj', 'Draj', 'درج', '6/4', 'D...D...T...T...T...T.T.', [50, 96, 66], 'doc', 'husayni', 'malouf', 'Six temps lents, ouverture de la deuxième partie de la nouba.', {
    vars: [{ id: '2', fr: 'taks avancés', f: 'D...T...T...D...D...T...' }],
  }),
  tn('tn_khafif', 'Khafif', 'خفيف', '6/4', 'D...T...T...D...T.......', [84, 160, 112], 'metre', 'husayni', 'malouf', 'Six temps, plus vif que le draj.'),
  /* ---------- Tunisie : soufi ---------- */
  tn('tn_abyat', 'Abyat', 'أبيات', '8/8', 'D.T.D.T.T.T.T.T.', [66, 120, 88], 'doc', 'husayni', 'soufi', 'Deux doums puis cinq taks, pour les vers chantés en chœur.', {
    vars: [{ id: '2', fr: 'trois doums', f: 'D.TkD.T.D.T.T.T.' }],
  }),
  tn('tn_manoubia', 'Manoubia', 'منّوبية', '12/8', 'D...T...T.T...D...T...T.', [60, 116, 84], 'doc', 'bayati', 'soufi', 'Quatre temps ternaires du répertoire de Sayda Manoubia.'),
  tn('tn_mashad', 'Mashad', 'مشهد', '8/8', 'D.T...T...T.T...', [66, 120, 88], 'doc', 'rast', 'soufi', 'Un doum, quatre taks : appui large pour le chant de confrérie.'),
  tn('tn_stambeli', 'Stambeli', 'سطمبالي', '12/8c', 'D.TT.TD.TT.T', [80, 150, 108], 'oreille', 'kurd', 'stambeli', 'Guembri et chqacheq. Aucune notation publiée trouvée : à valider avec un maalem.', { plus: 'qr O.XO.XO.XO.X' }),
  /* ---------- Oriental ---------- */
  ch('chiftetelli', 'Chiftetelli', 'شفتتلي', '8/4', 'D.....T.....T...D...D...T.......', [56, 110, 80], 'doc', 'hijaz', 'tarab', 'Huit temps lents pour le taqsim accompagné et la danse.', {
    vars: [{ id: 'serre', fr: 'sur quatre temps', f: 'D..T..T.D.D.T...D..T..T.D.D.T...' }],
  }),
  ch('rumba', 'Rumba orientale', 'رومبا', '4/4', 'D.......T...D...', [76, 126, 100], 'doc', 'nahawand', 'tarab', 'Rumba des orchestres du Caire et de Beyrouth.', {
    vars: [{ id: 'ornee', fr: 'ornée', f: 'D.ttT.t.T...D.t.' }],
  }),
  ch('valse', 'Valse orientale', 'فالس', '3/4', 'D...T...T...', [90, 190, 132], 'doc', 'nahawand', 'tarab', 'Un doum, deux taks.'),
  ch('fox', 'Fox et longa', 'فوكس لونغا', '2/4', 'D.T.D.T.', [90, 190, 138], 'doc', 'nahawand', 'takht', 'Alternance directe du doum et du tak, pour la longa et la marche.'),
  ch('katakofti', 'Katakofti', 'قطاقفتي', '8/8', 'D.T.T.D...T...T.', [76, 140, 104], 'doc', 'hijaz', 'tarab', 'Huit croches en trois, deux, deux, une.'),
  ch('jurjina', 'Jurjina', 'جورجينا', '10/8', 'D...T.T...D...T.....', [160, 340, 230], 'doc', 'husayni', 'takht', 'Dix croches vives : trois, deux, deux, trois. Venu d’Irak, chanté dans tout le Machrek.'),
  ch('samai_darij', 'Samaï darij', 'سماعي دارج', '3/4', 'D...T.K.T...', [90, 180, 126], 'doc', 'nahawand', 'takht', 'Trois temps du mouachah et de la quatrième khana du samaï.'),
  ch('yuruk', 'Yuruk samaï', 'يورك سماعي', '6/8', 'D.T.T.D.T...', [60, 130, 90], 'doc', 'bayati', 'takht', 'Six croches vives : quatrième khana du samaï.'),
  ch('sankin', 'Sankin samaï', 'سنكين سماعي', '6/4', 'D...T...T...D...T.......', [60, 130, 86], 'doc', 'husayni', 'takht', 'Six temps lents.'),
  ch('aqsaq', 'Aqsaq', 'أقصاق', '9/8', 'D...T...D...T.T.T.', [140, 320, 220], 'doc', 'husayni', 'takht', 'Neuf croches : deux, deux, deux, trois.'),
  ch('derviche', 'Dhikr à trois temps', 'ذكر ثلاثي', '3/4', 'D.tkD...D.tk', [66, 140, 92], 'doc', 'saba', 'soufi', 'Trois temps des derviches, daf et bendir.', { kit: 'df', vars: [{ id: 'simple', fr: 'simple', f: 'D...D.......' }] }),
  /* ---------- Liban ---------- */
  lb('lb_zaffe', 'Zaffé libanaise', 'زفّة لبنانية', '4/4', 'D..T..T.D.T.T...', [90, 140, 112], 'oreille', 'ajam', 'dabke', 'Entrée des mariés, tabl et zourna, avant la dabké.', { plus: 'tl D..T..T.D.T.T...' }),
  lb('lb_malfouf', 'Malfouf libanais', 'ملفوف لبناني', '2/4', 'D..T..T.', [100, 170, 128], 'doc', 'hijaz', 'liban', 'Le malfouf serré des chansons de fête libanaises.', { vars: [{ id: 'tak', fr: 'taks doublés', f: 'D.kT.kTk' }] }),
  lb('lb_hawwara', 'Hawwara', 'هوّارة', '2/4', 'D..T..T.D..T.TT.', [96, 150, 120], 'metre', 'bayati', 'dabke', 'Chant de dabké à deux temps. Mètre connu, ornement reconstitué.'),
  lb('lb_dalouna', 'Dalouna', 'دلعونا', '4/4', 'D.T...D.D...T...', [90, 144, 114], 'metre', 'bayati', 'dabke', 'Le chant le plus répandu de la dabké, sur quatre temps. Frappes reconstituées.', { vars: [{ id: 'nawari', fr: 'sur nawari', f: 'T.D...T.D...T...' }] }),
  lb('lb_baalbek', 'Dabké baalbakiyé', 'دبكة بعلبكية', '4/4', 'D.D.T.T.D...T.T.', [96, 150, 120], 'oreille', 'bayati', 'dabke', 'Dabké de la Békaa, pas lourds. Aucune notation publiée trouvée.'),
  lb('lb_rahbani', 'Maqsum de la chanson libanaise', 'مقسوم لبناني', '4/4', 'D.T.tkT.D...T.tk', [76, 126, 98], 'doc', 'nahawand', 'rahbani', 'Le maqsum léger des orchestres libanais : bouzouk, accordéon, cordes.', { vars: [{ id: '2', fr: 'sans levée', f: 'D.T...T.D...T...' }] }),
  lb('lb_valse', 'Valse libanaise', 'فالس لبناني', '3/4', 'D...T...T.t.', [90, 180, 126], 'doc', 'ajam', 'rahbani', 'Trois temps des opérettes et des chansons de montagne.'),
  lb('lb_bolero', 'Boléro libanais', 'بوليرو لبناني', '4/4', 'D...T.t.T...D...', [66, 112, 84], 'doc', 'nahawand', 'rahbani', 'Boléro des chansons lentes.'),
  lb('lb_pop', 'Dabké moderne', 'دبكة حديثة', '4/4', 'S.D.tkS.D.tkS.tk', [110, 160, 132], 'doc', 'kurd', 'liban', 'Le nawari claqué des scènes d’aujourd’hui, avec batterie.', { plus: 'kt K...K...K...K.C.' }),
  /* ---------- Syrie et Cham ---------- */
  sy('sy_hawran', 'Dabké houranaise', 'دبكة حورانية', '4/4', 'T.D.T.T.D...T...', [90, 144, 114], 'oreille', 'bayati', 'dabke', 'Mijwiz et tabl du Hauran. À valider avec un musicien de la région.'),
  sy('sy_nawari', 'Nawari du Cham', 'نواري شامي', '4/4', 'T.D.tkT.D.tkt.tk', [90, 156, 118], 'doc', 'bayati', 'dabke', 'Le tak d’abord : dabké de la côte et de l’intérieur.', { vars: [{ id: 'simple', fr: 'simple', f: 'T.D...T.D...T...' }, { id: 'claque', fr: 'claqué', f: 'S.D.tkS.D.tkS.tk' }] }),
  sy('sy_arada', 'Arada de Damas', 'عراضة شامية', '4/4', 'D.D.T...D.D.T.T.', [84, 132, 104], 'oreille', 'rast', 'dabke', 'Cortège damascène, chœur d’hommes, tabl et cymbales. À valider.', { plus: 'sg O...X...O...X.X.\nC: cl ....X.......X.X.' }),
  sy('sy_joubi', 'Joubi de l’Euphrate', 'جوبي فراتي', '8/8', 'D.D.D.T.D...T.T.', [90, 150, 114], 'doc', 'husayni', 'dabke', 'Trois doums de suite : danse de la Jazira, partagée avec l’Irak.', { vars: [{ id: '2', fr: 'doums séparés', f: 'D.D...D.T...T...' }] }),
  sy('sy_malfouf', 'Malfouf des qudud', 'ملفوف القدود', '2/4', 'D..T..T.', [84, 150, 110], 'doc', 'hijaz', 'takht', 'Deux temps des qudud vifs d’Alep, riq et qanun.', { vars: [{ id: 'tk', fr: 'orné', f: 'D.kT.kT.' }] }),
  sy('sy_wahda', 'Wahda alépine', 'وحدة حلبية', '4/4', 'D.....T.....T...', [56, 104, 76], 'metre', 'rast', 'takht', 'Un doum par mesure pour les qudud lents et les solos.'),
  sy('sy_mudawwar', 'Mudawwar chami', 'مدوّر شامي', '12/4', 'D.......T.......D...D...D.......T...T...T...T...', [70, 140, 98], 'doc', 'hijaz', 'takht', 'Douze temps des mouachahat de Damas.'),
  sy('sy_mudawwar_halabi', 'Mudawwar halabi', 'مدوّر حلبي', '12/4', 'D.......T...T.......D...T...T...D...D...D.......', [70, 140, 98], 'doc', 'rast', 'takht', 'Douze temps des mouachahat d’Alep.', {
    vars: [{ id: 'dawr', fr: 'dawr halabi', ar: 'دور حلبي', f: 'D.......T...k...D.......T...k...D...D...D.......' }],
  }),
  sy('sy_dawr_hindi', 'Dawr hindi', 'دور هندي', '7/8', 'D.T.T.D...T...', [140, 300, 210], 'doc', 'nahawand', 'takht', 'Sept croches : trois puis quatre.'),
  sy('sy_nawakht', 'Nawakht', 'نواخت', '7/4', 'D...T.D...T.T.', [60, 130, 88], 'doc', 'hijaz', 'takht', 'Sept temps lents.'),
  sy('sy_muhajjar', 'Muhajjar', 'محجّر', '14/4', 'D.D.D...T...D...T...T...T.T.', [66, 130, 92], 'doc', 'bayati', 'takht', 'Quatorze temps, trois doums d’entrée.'),
  sy('sy_murabba', 'Murabba', 'مربّع', '13/4', 'D.T.T.D...T...T...T.T.D...', [66, 130, 92], 'doc', 'rast', 'takht', 'Treize temps du mouachah.'),
  sy('sy_rawan', 'Rawan halabi', 'روان حلبي', '13/4', 'D.T.T.D...D.D.T...T...D...', [66, 130, 92], 'doc', 'husayni', 'takht', 'Treize temps, version d’Alep.'),
  sy('sy_mukhammas', 'Mukhammas', 'مخمّس', '16/4', 'D...D...D...T...T...T.T.D...T.T.', [66, 130, 92], 'doc', 'ajam', 'takht', 'Seize temps.'),
  sy('sy_sitt_achar', 'Sitt achar halabi', 'ستة عشر حلبي', '16/4', 'D.T.D.T.D.T.D.DDT.D.T.T.D...T.K.', [66, 130, 92], 'doc', 'bayati', 'takht', 'Seize temps, tels qu’on les joue à Alep.'),
  sy('sy_dharafat', 'Dharafat', 'ظرافات', '13/8', 'D.....T.....D...D.D.T.....', [120, 290, 200], 'doc', 'nahawand', 'takht', 'Treize croches vives.'),
  sy('sy_awis', 'Awis', 'عويص', '11/8', 'D...T.D...T.K.D.D...T.', [120, 280, 190], 'doc', 'rast', 'takht', 'Onze croches.'),
  sy('sy_thurayya', 'Thurayya', 'ثريا', '5/8', 'D...T...T.', [120, 280, 190], 'doc', 'hijaz', 'takht', 'Cinq croches boiteuses.'),
  /* ---------- Égypte ---------- */
  eg('eg_sunbati', 'Wahda sunbati', 'وحدة سنباطي', '4/4', 'D..T..T.D...T...', [40, 90, 60], 'doc', 'rast', 'tarab', 'La wahda élargie des grandes mélodies de Riad el Sunbati.', { vars: [{ id: '2', fr: 'deuxième doum avancé', f: 'D..T..T.D.D.T...' }] }),
  eg('eg_darij', 'Darij masri', 'دارج مصري', '6/8', 'D.T.D.T.T...', [56, 116, 82], 'doc', 'bayati', 'tarab', 'Six croches de la chanson égyptienne.'),
  eg('eg_ghawazi', 'Ghawazi', 'غوازي', '4/4', 'D...D.D.....T...', [80, 140, 108], 'doc', 'bayati', 'saidi', 'Danse des Ghawazi de Haute-Égypte : trois doums, un tak.', { vars: [{ id: 'ornee', fr: 'ornée', f: 'D.tkD.D.tkt.T...' }] }),
  eg('eg_bambi', 'Bambi', 'بمبي', '4/4', 'D.KTkKTkKTkKD.D.', [80, 150, 108], 'doc', 'ajam', 'danse', 'Roulement de taks et deux doums en fin de mesure.', { vars: [{ id: 'simple', fr: 'simple', f: 'D.....T.....D.D.' }] }),
  eg('eg_rifaa', 'Rifaïya', 'رفاعية', '2/4', 'D.D.T.T.', [76, 150, 104], 'doc', 'saba', 'soufi', 'Deux doums, deux taks : cortège de la confrérie Rifaïya.', { kit: 'mz' }),
  eg('eg_nubi', 'Jerk nubien', 'جيرك نوبي', '4/4', 'D...T...D.D.T...', [90, 140, 112], 'doc', 'kurd', 'nubie', 'Daf et mains de Nubie sur quatre temps carrés.', { vars: [{ id: 'orne', fr: 'orné', f: 'D.tkT.kkDDtkT.tk' }] }),
  eg('eg_mudawwar', 'Mudawwar masri', 'مدوّر مصري', '12/4', 'D.......T.......D...D...D...............T.......', [70, 140, 98], 'doc', 'nahawand', 'takht', 'Douze temps du mouachah égyptien.'),
  /* ---------- Golfe : chanson ---------- */
  kh('khaliji_arabi', 'Khaliji arabi', 'خليجي عربي', '4/4', 'D.tD.tTkD.tD.tTk', [76, 112, 90], 'doc', 'kurd', 'golfe', 'Avec la rumba, la signature de la pop du Golfe : darbouka et dohola ensemble, daf à contretemps.', {
    plus: 'do D.tD.tTtD.tD.tTt\ntr ..T.dd.d..T.dd.d\ncl ..x...X...x...X.\nB: bh D.d.D..d...D...d\nC: df ..T...T...T...T.',
  }),
  kh('khaliji_rumba', 'Rumba khaliji', 'رومبا خليجي', '4/4', 'D.T.t.T.D.T.t.T.', [60, 100, 72], 'doc', 'nahawand', 'golfe', 'Quatre temps souples : dohola et tar se répondent, mains sur la croche.', {
    plus: 'do D..t.T.dD..t.T.d\ntr .d.t.dD..d.t.dD.\ncl ..X...X...X...X.\nB: bh ...t...T...t...T',
  }),
  kh('kh_dodek', 'Chaabi imarati (dodek)', 'شعبي إماراتي', '4/4', 'D.kT.kTDD.kT.kTD', [60, 96, 72], 'doc', 'bayati', 'golfe', 'Le rythme des chansons émiraties, balancé, appelé aussi dodek.', {
    swing: 0.6,
    plus: 'do D.tT.tTdD.tT.tTd\ntr ..t.T..tDt....td\ncl x...X...x...X...',
  }),
  kh('kh_charh', 'Charh adani', 'شرح عدني', '6/8', 'DT.kT.DT.kT.', [48, 84, 60], 'doc', 'rast', 'golfe', 'Six croches balancées, dites aussi sawahili. D’Aden à toute la chanson du Golfe.', {
    swing: 0.6,
    plus: 'tr d.tTD.d.tTDd\ncl .X..X..X..X.\nB: bh ..t..T..t..T',
  }),
  kh('kh_darij', 'Darij khaliji', 'دارج خليجي', '6/8', 'D..T..T.D.T.', [50, 100, 70], 'doc', 'hijaz', 'khaliji', 'Six croches coupées en trois et trois.'),
  kh('kh_bandari', 'Bandari', 'بندري', '12/8c', 'DTkTtkDTkTtk', [100, 156, 128], 'doc', 'kurd', 'golfe', 'Venu de la rive iranienne, joué dans tout le Golfe : triolets serrés.', {
    plus: 'do D.tTttD.tTtt\ntr Dt.Tt.Dt.Tt.\ncl x..X..x..X..\nB: bh .td.td.td.td',
  }),
  /* ---------- Golfe : Arabie saoudite ---------- */
  kh('khabeeti', 'Khobayti', 'خبيتي', '4/4', 'D..TD.T.D..TD.T.', [84, 128, 102], 'doc', 'bayati', 'khaliji', 'Danse de la côte du Hedjaz : le tar bat la mesure, la nawba pose le trois, trois, deux.', {
    swing: 0.58,
    plus: 'bh D..t..T.D..t..T.\nmr .ttd.tTd.ttd.tTd\ncl ..x...X...x...X.',
  }),
  kh('kh_majrour', 'Majrour', 'مجرور', '4/4', 'D.T...TTD.T...TT', [66, 104, 80], 'doc', 'rast', 'choeur', 'Chant de Taïf : les tars jouent un maqsum à l’envers.', { plus: 'bh D.......D.......' }),
  kh('kh_dana', 'Dana yamani', 'دانة يماني', '6/4', 'D..DTD.TD...T.TTT.T.TTT.', [48, 84, 60], 'doc', 'hijaz', 'khaliji', 'Art citadin du Hedjaz : quatre doums, puis le misqaa répond seul.', { kit: 'tb', swing: 0.58 }),
  kh('kh_najdi', 'Samri najdi', 'سامري نجدي', '4/4', 'D.T.D.T.D.T.D.T.', [70, 112, 88], 'doc', 'bayati', 'choeur', 'Samri à quatre temps du Najd : tars en croches, mirjaf en appui.', { swing: 0.58, plus: 'bh D...D.T.D...D.T.\nmz .......t.......T' }),
  kh('kh_janoub', 'Ardah janoubiya', 'عرضة جنوبية', '4/4', 'D..D..T.D..D..T.', [100, 150, 126], 'doc', 'husayni', 'choeur', 'Ardah du Sud (Assir, Jizan, Najran) à quatre temps, plus vive que celle du Najd.', { plus: 'mz d.t.d.t.d.t.d.t.\nbh D.......D.......' }),
  kh('kh_baha', 'Laïb el Baha', 'لعب الباحة', '12/8c', 'DTtDTtDTtDTt', [120, 170, 146], 'doc', 'husayni', 'choeur', 'Danse vive du Sud-Ouest, en triolets, entre deux poètes.', { plus: 'bh D..D..D..D..\nnq TtdTtdTtdTtd' }),
  kh('kh_bicha', 'Rayeh Bicha', 'رايح بيشة', '4/4', 'D...D.T.D...D.T.', [76, 118, 94], 'doc', 'bayati', 'choeur', 'Chant du Sud saoudien, marche balancée.', { swing: 0.58 }),
  kh('kh_habachi', 'Habachi', 'حبشي', '4/4', 'D.T.T.t.D.T.T.t.', [80, 120, 95], 'doc', 'rast', 'golfe', 'Un doum toutes les deux noires, tabl serré derrière. Souvent chanté par Abou Bakr Salem.', { kit: 'tr', plus: 'bh D.ttd.ttD.ttd.tt\ncl ..X.X.....X.X...' }),
  kh('kh_hasawi', 'Hasawi', 'حساوي', '2/4', 'D.D...T.', [80, 140, 104], 'doc', 'bayati', 'choeur', 'Art d’Al-Ahsa : deux doums, un tak à la fin.'),
  /* ---------- Golfe : Koweït ---------- */
  kh('sawt', 'Sawt chami', 'صوت شامي', '4/4', 'D.....T...D...T.', [66, 112, 84], 'doc', 'bayati', 'khaliji', 'Oud, mirwas et mains entrelacées : le grand art urbain du Koweït et de Bahreïn.', {
    kit: 'mr',
    plus: 'cl x...x...x...x...\nC: cl xyxyxyxyxyxyxyxy',
    vars: [
      { id: '2', fr: 'tak avancé', f: 'D..T..T...D...T.' },
      { id: '3', fr: 'deux doums', f: 'D..T..T.D...T...' },
    ],
  }),
  kh('sawt_arabi', 'Sawt arabi', 'صوت عربي', '6/4', 'D.......T.....D.....T...', [80, 130, 104], 'doc', 'rast', 'khaliji', 'Six temps : quatre frappes de mirwas, mains en doubles croches.', { kit: 'mr', plus: 'cl x...x...x...x...x...x...\nC: cl xyxyxyxyxyxyxyxyxyxyxyxy' }),
  kh('kh_khayyali', 'Sawt khayyali', 'صوت خيالي', '12/8c', 'D...T.D...T.', [50, 90, 65], 'doc', 'husayni', 'khaliji', 'Douze croches, quatre frappes de mirwas.', { kit: 'mr' }),
  kh('kh_samri_kw', 'Samri koweïtien', 'سامري كويتي', '3/4', 'D.T.D.D.T.D.', [50, 96, 66], 'doc', 'rast', 'choeur', 'Trois temps assis, tar et tabl bahri.', { plus: 'bh D...D.......\ncl X...........' }),
  kh('kh_naggazi', 'Samri naggazi', 'سامري نقازي', '4/4', 'D.......D...T...|D.T...T.D...T...', [90, 136, 114], 'doc', 'bayati', 'choeur', 'Samri vif sur deux mesures, le tabl joue à contretemps.', {
    plus: 'bh ..D...D.........|..D...D...D.T.D.\nsg x.x.x...x.x.x...',
  }),
  kh('kh_dosari', 'Dosari', 'دوسري', '4/4', 'D...T.T.D...T...', [140, 210, 176], 'doc', 'rast', 'choeur', 'Danse rapide des Dawassir : tar régulier, tabl syncopé.', { plus: 'bh D.....T.D.......\ncl X.......X.......' }),
  kh('ardah', 'Ardah koweïtienne', 'عرضة كويتية', '6/8', 'D.T.D...T...', [46, 86, 62], 'doc', 'rast', 'choeur', 'Danse des sabres, six croches.', { vars: [{ id: 'lente', fr: 'à trois temps larges', f: 'D...D...T...' }] }),
  kh('kh_barriya', 'Ardah barriya', 'عرضة برّية', '6/8', 'D.T.T.D.T...', [48, 84, 63], 'doc', 'husayni', 'choeur', 'Ardah du désert : trois tambours s’emboîtent.', { plus: 'bh D.t...d.T...\nmr ..T.d...t...' }),
  kh('kh_bahriya', 'Ardah bahriya', 'عرضة بحرية', '6/8', 'D.D...D.T...', [48, 84, 62], 'doc', 'bayati', 'choeur', 'Ardah des marins.', { kit: 'bh' }),
  kh('kh_qadri_bahri', 'Qadri bahri', 'قادري بحري', '12/8c', 'D..TT.DD.TT.', [50, 88, 67], 'doc', 'bayati', 'choeur', 'Douze croches, tabl sur chaque temps.', { plus: 'bh D..D..D..D..' }),
  kh('kh_qadri_rifai', 'Qadri rifaï', 'قادري رفاعي', '4/4', 'D.D.D.D.T...T...|D.D.D.D.T...T.T.', [64, 108, 80], 'doc', 'saba', 'choeur', 'Quatre doums de suite puis deux taks, chant de confrérie.', { plus: 'bh D.......D.......' }),
  kh('kh_hadadi', 'Hadadi moukhalef', 'حدادي مخالف', '4/4', 'D.....T.....T.D.|....T...T...D...', [80, 130, 100], 'doc', 'husayni', 'mer', 'Chant de mer sur deux mesures, en trois puis deux : mains très serrées.', {
    kit: 'tb',
    plus: 'bh D.....T.....T.D.|....T...T...D...\nsg ..xxx.x.xxxxx.x.\nC: cl xyxyxyxyxyxyxyxy',
  }),
  kh('kh_khamari', 'Khamari', 'خمّاري', '2/4', 'D.TkT.T.', [76, 132, 100], 'doc', 'bayati', 'choeur', 'Danse féminine du Koweït, voilée et lente.'),
  kh('kh_farissah', 'Farissah', 'فريسة', '6/8', 'D.T...T.T...', [56, 100, 76], 'doc', 'husayni', 'choeur', 'Danse du cavalier, jouée aux mariages.'),
  /* ---------- Golfe : Bahreïn et Qatar ---------- */
  kh('kh_besta', 'Besta', 'بستة', '4/4', 'D..T..TTD..T..TT', [80, 124, 100], 'doc', 'husayni', 'khaliji', 'Chanson légère venue d’Irak, dont Bahreïn a fait un art.', { plus: 'bh Dttd.dD.Dttd.dD.\ncl X...X...X...X...' }),
  kh('kh_achouri', 'Achouri', 'عاشوري', '6/8', 'D.T.D.T.T.D.', [50, 88, 67], 'doc', 'rast', 'choeur', 'Chant de mariage de Bahreïn, tars et deux tabls.', { plus: 'bh D.....D.....\nmr Tkt.t.Tkt.t.' }),
  kh('kh_arda_qatar', 'Ardah qatarie', 'عرضة قطرية', '6/8', 'D.D...D.T...', [42, 76, 54], 'doc', 'rast', 'choeur', 'Grand ensemble de tars à grelots, tabl et cymbales.', { swing: 0.58, plus: 'bh D.....D.....\nmr dtd.t.dtd.t.\nsg x..xx.x..xx.' }),
  kh('kh_janoubi', 'Janoubi', 'جنوبي', '4/4', 'D...D...T...T...', [84, 136, 106], 'doc', 'bayati', 'khaliji', 'Deux doums, deux taks sur les quatre temps.', { vars: [{ id: 'makhalfi', fr: 'makhalfi', ar: 'مخالفي', f: 'D...D...T.T.T...' }] }),
  /* ---------- Golfe : Émirats et Oman ---------- */
  kh('kh_ayyala', 'Ayyala bahriya', 'عيّالة بحرية', '4/4', 'D...T.D.D...T...', [80, 124, 100], 'doc', 'rast', 'choeur', 'Grande danse des Émirats, version des villes côtières.', { plus: 'bh D.T.T.D.....T...\nsg x.xxx.x.x.xxx.x.' }),
  kh('kh_ayyala_barriya', 'Ayyala barriya', 'عيّالة برّية', '6/4', 'D...t...t..DD...t...t..D', [84, 136, 110], 'metre', 'bayati', 'choeur', 'Ayyala d’Al-Aïn, à six temps. Ligne du grand tambour documentée, tars simplifiés.', {
    kit: 'bh',
    plus: 'sg x.x.x...x...x.x.x...x...',
  }),
  kh('kh_habban', 'Habban', 'هبّان', '4/4', 'D.TDD.T.T.T.T.T.', [60, 100, 76], 'doc', 'bayati', 'habban', 'Cornemuse et dix tambours à l’unisson.'),
  kh('liwa', 'Liwa', 'ليوة', '4/4', 'D.T.t.T.D.T.t.T.', [72, 116, 90], 'doc', 'bayati', 'mer', 'Danse d’origine est-africaine : surnay, trois tambours, bidon frappé.', {
    swing: 0.58,
    plus: 'mr ..tt..tT..tt..tT\nsg x.xxx.xxx.xxx.xx\nC: do ..D...D.D.dDd.D.',
  }),
  kh('kh_liwa6', 'Liwa à six croches', 'ليوة سداسية', '6/8', 'T...D.T...D.', [70, 116, 90], 'doc', 'husayni', 'mer', 'La même danse en six croches.', { plus: 'mr ..t.t...t.t.\nsg x.x.x.x.x.x.\ndo D...D.D.....' }),
  kh('kh_razha', 'Razha', 'رزحة', '4/4', 'D.TTD.T.D.TTD.T.', [90, 136, 110], 'doc', 'rast', 'choeur', 'Le plus ancien chant de sabre d’Oman : kasir et rahmani.', { kit: 'bh', plus: 'mr t.ttt.t.t.ttt.t.', vars: [{ id: 'qassafi', fr: 'à contretemps', f: 'D..TD.T.D..TDTT.' }] }),
  kh('kh_mdima', 'Mdima', 'مديمة', '12/8c', 'D..T..D..T..', [100, 150, 124], 'doc', 'bayati', 'mer', 'Chant de marins d’Oman, héritage africain, en triolets.', { plus: 'mr ddTdd.ddTdd.\nsg .xx.xx.xx.xx' }),
  /* ---------- Hadramaout et Yémen ---------- */
  kh('kh_adani', 'Adani', 'عدني', '4/4', 'D...K...K.D.D.K.', [80, 130, 102], 'doc', 'rast', 'golfe', 'Aden : taks légers et trois doums, très repris dans la chanson du Golfe.', { vars: [{ id: '2', fr: 'dégagé', f: 'D.....T.D.D.....' }] }),
  kh('kh_sanaani', 'Sanaani', 'صنعاني', '4/4', 'D...T.D...T.T...', [80, 136, 104], 'doc', 'bayati', 'khaliji', 'Chant de Sanaa.'),
  kh('kh_yamani', 'Yamani', 'يماني', '4/4', 'D...T.T.T...D...', [76, 126, 98], 'doc', 'husayni', 'khaliji', 'Deux doums aux extrémités, trois taks au milieu.'),
  kh('kh_dan', 'Dan', 'دان', '4/4', 'D.....T.....D...', [60, 108, 80], 'doc', 'rast', 'khaliji', 'Assises poétiques du Hadramaout.'),
];
/** Variantes des rythmes écrits à la main. */
export const VARIANTES: Record<string, Variante[]> = {
  maqsum: [
    { id: 'simple', fr: 'simple', f: 'D.T...T.D...T...' },
    { id: 'orne', fr: 'orné', f: 'D.T.tkT.D.tkT.tk' },
    { id: 'marche', fr: 'deux doums d’entrée', f: 'D.D.tkT.D.tkT.tk' },
  ],
  baladi: [
    { id: 'simple', fr: 'simple', f: 'D.D...T.D...T...' },
    { id: 'orne', fr: 'orné', f: 'D.D.tkT.D.tkT.tk' },
  ],
  saidi: [
    { id: 'simple', fr: 'simple', f: 'D.T...D.D...T...' },
    { id: 'orne', fr: 'orné', f: 'D.T.tkD.D.tkT.tk' },
  ],
  malfouf: [
    { id: 'laff', fr: 'laff', ar: 'لف', f: 'D..T..TK' },
    { id: 'orne', fr: 'orné', f: 'D.kT.kTk' },
  ],
  wahda: [
    { id: 'simple', fr: 'simple', f: 'D.....T.....T...' },
    { id: 'orne', fr: 'ornée', f: 'D.tkT.t.tkt.T.tk' },
  ],
  wahda_kebira: [{ id: '2', fr: 'dégagée', f: 'D.....T.....T...D.......T.......' }],
  ayoub: [{ id: 'zar', fr: 'zar', ar: 'زار', f: 'D..kD.T.D.tkD.T.' }],
  masmoudi: [
    { id: 'trois', fr: 'trois doums', f: 'D...D...D.....T.D.....T.T.......' },
    { id: 'deux', fr: 'deux doums', f: 'D...D.......T...D.......T...T...' },
  ],
  masmoudi_saghir: [{ id: 'orne', fr: 'orné', f: 'D.D.tkT.D.tkT.tk' }],
  karachi: [{ id: 'orne', fr: 'orné', f: 'T.kkT.D.' }],
  fallahi: [{ id: 'orne', fr: 'serré', f: 'DTkTD.Tk' }],
  dabke: [
    { id: 'orne', fr: 'orné', f: 'T.D.tkT.D.tkt.tk' },
    { id: 'claque', fr: 'claqué', f: 'S.D.tkS.D.tkS.tk' },
  ],
  jerk: [{ id: '2', fr: 'chargé', f: 'D.tkT.D.D.tkT.tk' }],
  eg_maqsum: [{ id: 'charge', fr: 'chargé', f: 'D.TktkT=D.tkTktk' }],
  eg_baladi: [{ id: 'orne', fr: 'orné', f: 'D.D.tkT.D.tkT.tk' }],
  eg_saidi: [{ id: 'orne', fr: 'orné', f: 'D.T.tkD.D.tkT.tk' }],
  eg_zaffa: [{ id: '2', fr: 'frappes notées par PDD', f: 'D.tkt.t.D.t.T...' }],
  khaliji: [
    { id: 'orne', fr: 'orné', f: 'D.kD.kT.' },
    { id: 'tak', fr: 'taks liés', f: 'D.TD.TTT' },
  ],
  tn_fazzani: [
    { id: 'premier', fr: 'fazzani premier', ar: 'فزّاني أول', f: 'D.T...T.D.T.T...' },
    { id: 'long', fr: 'sur quatre temps', f: 'D.T...T...T.T...' },
    { id: 'serre', fr: 'serré', f: 'D.T.T.T.D.T.T.Tk' },
  ],
  tn_saadaoui: [
    { id: 'pdd', fr: 'deux doums rapprochés', f: 'D.D.TTD.TT.T' },
    { id: 'large', fr: 'large', f: 'D..T..D.TTTT' },
  ],
  tn_btayhi: [{ id: 'pdd', fr: 'taks avancés', f: 'D..T..T...D.T...' }],
  tn_khatm: [{ id: 'pdd', fr: 'cinq taks', f: 'D.T.T.T.T.T.' }],
};

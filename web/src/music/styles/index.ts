import type { Region, Source, Style } from '../compile.ts';
import { LEVANT } from './levant.ts';
import { KHALIJI } from './khaliji.ts';
import { EGYPTE } from './egypte.ts';
import { TUNISIE, LIBYE, MAGHREB } from './maghreb.ts';
export const STYLES: Style[] = [...KHALIJI, ...LEVANT, ...EGYPTE, ...LIBYE, ...TUNISIE, ...MAGHREB];
export const REGIONS: { id: Region; fr: string; ar: string }[] = [
  { id: 'khaliji', fr: 'Khaliji', ar: 'خليجي' },
  { id: 'levant', fr: 'Oriental et Levant', ar: 'مشرقي' },
  { id: 'egypte', fr: 'Égypte', ar: 'مصري' },
  { id: 'libye', fr: 'Libye', ar: 'ليبي' },
  { id: 'tunisie', fr: 'Tunisie', ar: 'تونسي' },
  { id: 'maghreb', fr: 'Algérie', ar: 'جزائري' },
  { id: 'perso', fr: 'Mes rythmes', ar: 'إيقاعاتي' },
];
export const SOURCES: Record<Source, { fr: string; about: string }> = {
  doc: { fr: 'Frappes documentées', about: 'Les frappes de base figurent dans une notation publiée.' },
  metre: { fr: 'Mètre documenté', about: 'Le mètre et le tempo sont documentés ; le placement des frappes est reconstitué.' },
  oreille: { fr: 'À valider à l’oreille', about: 'Version d’auteur : aucune notation publiée trouvée. À corriger avec un musicien de la région.' },
  perso: { fr: 'Ma création', about: 'Rythme créé dans MyOrgue.' },
};
export const styleById = (id: string, own: Style[] = []): Style => own.find((s) => s.id === id) ?? STYLES.find((s) => s.id === id) ?? STYLES[0];

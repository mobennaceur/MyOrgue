/* Rythmes à harmonie tonale : pop, rock, jazz, latin, danses et musiques du Maghreb accompagnées en accords.
   Chaque rythme donne ses variations A à D, écrites note par note. Ce module ajoute ce qui manque : intros 1 à 3, relances, break et fins 1 à 3,
   avec leur propre suite d'accords, dans la manière du genre (« jeu »). Une section écrite par le rythme passe toujours devant. */
import type { Region, Sec, Source, Style, Track, Voicing } from '../compile.ts';
/** Manière de jouer les relances et les fins. */
export type Jeu = 'droit' | 'rock' | 'danse' | 'ternaire' | 'lent' | 'swing' | 'valse' | 'latin' | 'balais' | 'marche' | 'percu';
export interface Tonal {
  id: string;
  fr: string;
  ar: string;
  region: Region;
  meter: string;
  /** temps par mesure, valeur du temps en 480e de noire, pas par mesure */
  m: [num: number, beat: number, steps: number];
  bpm: [number, number, number];
  about: string;
  src?: Source;
  maqam?: string;
  jeu: Jeu;
  kit?: string;
  swing?: number;
  prog: Partial<Record<Track, string>>;
  voic?: Partial<Record<Track, Voicing>>;
  floor?: Partial<Record<Track, number>>;
  vol?: Partial<Record<Track, number>>;
  ots: string[];
  /** harmonie tirée du maqâm au lieu des accords tonals */
  modal?: boolean;
  /** Suites d'accords : intro 2, intro 3 (quatre mesures chacune), fin 2 et fin 3, une lettre par mesure ou par demi-mesure. */
  suites?: { i2?: string; i3?: string; e2?: string; e3?: string };
  /** Instrument et phrase des intros et des fins : deux mesures en degrés de l'accord, répétées sur la suite. */
  chant?: [voix: 'ld' | 'st' | 'ou' | 'pn' | 'ch', a: string, b: string];
  /** Percussion qui répond pendant les relances du jeu « percu » ou « latin ». */
  percu?: string;
  sec: Partial<Record<Sec, string>>;
}
const joint = (x: string[]) => x.join(' | ');
const net = (s: string) => s.replace(/[\s|]/g, '');
/** Première mesure d'une ligne, coupée au pas « de ». */
function debutDe(ligne: string, steps: number, de: number): string {
  const m = ligne.match(/^(\[[^\]]+\]\s*)?(.*)$/)!;
  if (m[1] || !/:/.test(m[2])) return `${m[1] ?? ''}${net(m[2]).slice(0, de).padEnd(steps, '.')}`;
  const out: string[] = [];
  let i = 0;
  for (const tok of m[2]
    .replace(/\([^)]*\)/g, (x) => x.replace(/\s+/g, '§'))
    .replace(/\|/g, ' ')
    .split(/\s+/)
    .filter(Boolean)) {
    const g = tok.match(/^(.+?):(\d+(?:\.\d+)?)(.*)$/)!,
      n = Math.min(+g[2], de - i);
    if (n <= 0) break;
    out.push(`${g[1]}:${n}${g[3]}`.replace(/§/g, ' '));
    i += n;
  }
  if (i < steps) out.push(`r:${steps - i}`);
  return out.join(' ');
}
const lignes = (s: string | undefined): [string, string][] =>
  (s ?? '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => [x.slice(0, x.search(/\s/)), x.slice(x.search(/\s/)).trim()]);
/** Lignes d'une variation, reprises « +A » et retraits « -xx » compris. */
function tout(sec: Tonal['sec'], k: Sec): Map<string, string> {
  const out = new Map<string, string>();
  for (const x of (sec[k] ?? '').split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (x[0] === '+') for (const y of x.slice(1).split(/\s+/)) tout(sec, y as Sec).forEach((v, n) => out.set(n, v));
    else if (x[0] === '-') for (const y of x.slice(1).split(/\s+/)) [...out.keys()].filter((n) => n === y || (y.length === 2 && n.slice(0, 2) === y)).forEach((n) => out.delete(n));
    else {
      const [n, v] = lignes(x)[0];
      out.set(n, v);
    }
  }
  return out;
}
const DROITS = {
  // relances de batterie sur seize pas : fin de mesure, demi-mesure, mesure entière, arrêt
  droit: ['K..hS..hK.hhSsSS', 'K..hS..hSsNNMMLL', 'KsSsNNsNMMsMLLLS', 'Z...S...K.K.S.SS'],
  rock: ['K.hKS.h.K.SSNNLL', 'K.hKS.h.SSSSNNLL', 'S.SSNNN.MMM.LLLL', 'Z..KS..K..KKSSSS'],
  danse: ['K..hC..hK..SCsSS', 'K...C...SsSsSSSS', 'K.s.C.s.KsSsSSSS', 'Z...C...K.C.CCCC'],
  latin: ['K.....K...ShSSSS', 'K..K..S.hSShSSLL', 'S..S..S.SSNNMMLL', 'Z..S..S...S.S...'],
  marche: ['K..sS.ssK.ssSsSs', 'S.ssS.ssSsSsSsSs', 'S.ssS.ssS.ssSsSs', 'K...S...K.S.S...'],
  percu: ['K...S...K...S.SS', 'K...S...K.SSS.SS', 'K..KS..KS.SSSSSS', 'K...S...S...S...'],
  balais: ['k...s...k.s.ssSs', 'k...s.s.s.ssssSs', 's.s.s.s.ssssssSs', 'k...S...k...S...'],
};
const TERNAIRES = {
  ternaire: ['KhhShhKhSSSS', 'KhhShhSSNMML', 'SSSNNNMMMLLL', 'Z..S..K.KS.S'],
  lent: ['KhhShhKhhSNL', 'KhhShhSNNMML', 'KssSssNNMMLL', 'Z.....S.....'],
  swing: ['r..r.rr..S.S', 'r..r.rS.SN.L', 'S.SN.NM.ML.L', 'K..S..K.SS..'],
  balais: ['r..r.rr..s.S', 'r..r.rs.ss.S', 's.ss.ss.ss.S', 'k..s..k..S..'],
  valse: ['K...S...SNML', 'K...SSSSNNLL', 'SSSSNNMMLLLS', 'Z...S...S...'],
  percu: ['K..S..K..S.S', 'K..S..S.SS.S', 'S.SS.SS.SSSS', 'K..S..S..S..'],
};
const fait = (st: Tonal): Partial<Record<Sec, string>> => {
  const [num, , n] = st.m,
    spb = n / num,
    sec: Partial<Record<Sec, string>> = { ...st.sec },
    trois = spb === 3 || spb === 6 || (num === 3 && spb === 4),
    jeu = st.jeu,
    modeles = (trois ? (TERNAIRES as Record<string, string[]>)[num === 3 ? 'valse' : jeu] ?? TERNAIRES.ternaire : (DROITS as Record<string, string[]>)[jeu] ?? DROITS.droit),
    large = modeles[0].length,
    // un modèle de seize ou douze pas s'étire ou se resserre pour d'autres mesures
    ajuste = (x: string) => {
      if (n === large) return x;
      if (n === large * 2) return [...x].map((c) => c + '.').join('');
      if (n === large / 2) return x.slice(-n);
      return x.repeat(Math.ceil(n / large)).slice(-n);
    },
    batterie = !!st.kit,
    A = tout(st.sec, 'A'),
    B = tout(st.sec, 'B'),
    perc = [...B.keys()].filter((k) => !['bs', 'ch', 'pn', 'ou', 'st', 'ld', 'pd'].includes(k.slice(0, 2))),
    hors = [...B.keys()].filter((k) => ['bs', 'ch', 'pn'].includes(k.slice(0, 2))),
    fin = n - spb,
    demi = Math.max(spb, Math.floor(num / 2) * spb),
    temps = (x: string, vide = '.') => x + vide.repeat(n - x.length),
    monte = (de: number) => {
      const pas = Math.max(1, Math.round((n - de) / (n - de >= spb * 2 ? 4 : 2))),
        L = n - de >= spb * 2 ? ['1', '3', '5', '7'] : ['5', '7'];
      return L.map((d, i) => `${d},.:${i === L.length - 1 ? n - de - pas * (L.length - 1) : pas}`).join(' ');
    },
    basseJusque = (de: number, src = B): string => {
      const l = src.get('bs') ?? A.get('bs') ?? `1:${n}`,
        d = debutDe(l, n, de);
      if (d.startsWith('[')) return d; // un motif s'arrête simplement
      return d.replace(new RegExp(`r:${n - de}$`), monte(de));
    },
    relance = (i: number, de: number): string =>
      [
        ...(batterie ? [`kt ${ajuste(modeles[i])}`] : []),
        ...perc.filter((k) => !k.startsWith('kt')).map((k) => `${k} ${debutDe(B.get(k)!, n, st.percu === k.slice(0, 2) ? n : de)}`),
        `bs ${basseJusque(de)}`,
        ...hors.filter((k) => k !== 'bs').map((k) => `${k} ${debutDe(B.get(k)!, n, de)}`),
      ].join('\n');
  sec.F ??= relance(0, fin);
  sec.F2 ??= relance(1, demi);
  sec.F3 ??= relance(2, demi);
  sec.F4 ??= [...(batterie ? [`kt ${ajuste(modeles[3])}`] : [...perc].slice(0, 2).map((k) => `${k} ${debutDe(B.get(k)!, n, spb)}`)), `bs 1.!:${spb} r:${n - spb}`, ...hors.filter((k) => k !== 'bs').map((k) => `${k} C.!:${spb} r:${n - spb}`)].join('\n');
  // break : l'orchestre se tait, la rythmique garde le pouls
  sec.K ??= [
    ...(batterie ? [`kt ${temps(jeu === 'balais' || jeu === 'swing' ? 'k' : 'Z')}`, `kt2 ${Array.from({ length: n }, (_, i) => (i % spb === 0 ? (i ? 'P' : '.') : '.')).join('')}`] : []),
    ...(batterie ? [] : perc.slice(0, 1).map((k) => `${k} ${debutDe(B.get(k)!, n, n)}`)),
    `bs 1.!:${spb} r:${n - spb}`,
    ...hors.filter((k) => k !== 'bs').map((k) => `${k} C.!:${spb} r:${n - spb}`),
  ].join('\n');
  // intro 1 : deux mesures de rythmique, terminées par une relance
  sec.I ??= batterie
    ? [`kt ${joint([temps(Array.from({ length: num }, () => 'R'.padEnd(spb, '.')).join('')), ajuste(modeles[1])])}`, ...perc.filter((k) => !k.startsWith('kt')).slice(0, 2).map((k) => `${k} ${joint(['.'.repeat(n), net(debutDe(B.get(k)!, n, n))])}`), `bs ${joint([`r:${n}`, `r:${demi} ${monte(demi)}`])}`].join('\n')
    : [...perc.map((k) => `${k} ${joint([net(debutDe(B.get(k)!, n, n)), net(debutDe(B.get(k)!, n, n))])}`), `bs ${joint([`r:${n}`, `r:${demi} ${monte(demi)}`])}`].join('\n');
  const [voix, p1, p2] = st.chant ?? ['ld', `5:${n}`, `3:${n}`],
    suite = (s: string) => s.split('/').map((x) => x.trim().split(/\s+/).map((c) => `${c}:${n}`).join(' ')).join(' / '),
    sans = `-ld st ou`,
    ferme = num * spb,
    un = (d: string) => `${d}:${spb} r:${ferme - spb}`;
  // intro 2 : quatre mesures sur une suite d'accords ; intro 3 : plus calme, puis tout l'orchestre
  sec.I2 ??= ['+B', sans, `hm ${suite(st.suites?.i2 ?? '1 6m 4 5 / 1 b6 4m 5')}`, `${voix} ${joint([p1, p2, p1, p2])}`].join('\n');
  sec.I3 ??= ['+A', sans, `hm ${suite(st.suites?.i3 ?? '4 5 3m 6m 4 5 1 5 / 4m b7 b3 b6 4m 5 1 5')}`, `${voix} ${joint([p2, p1, p2, p1, p1, p2, p1, p2])}`].join('\n');
  const coup = batterie ? [`kt9 ${joint([ajuste(modeles[0]), temps(jeu === 'balais' ? 'k' : 'Z')])}`] : perc.slice(0, 2).map((k) => `${k} ${joint([net(debutDe(B.get(k)!, n, n)), net(debutDe(B.get(k)!, n, 1))])}`);
  sec.E ??= [
    ...coup,
    ...(batterie ? perc.filter((k) => !k.startsWith('kt')).slice(0, 2).map((k) => `${k} ${joint([net(debutDe(B.get(k)!, n, n)), net(debutDe(B.get(k)!, n, 1))])}`) : []),
    `hm ${suite('5 1 / 5 1')}`,
    `bs ${joint([debutDe(A.get('bs') ?? `1:${n}`, n, n).startsWith('[') ? `1:${demi} 5,:${n - demi}` : debutDe(A.get('bs') ?? `1:${n}`, n, n), un('1!')])}`,
    ...hors.filter((k) => k !== 'bs').map((k) => `${k} ${joint([`C:${demi} r:${n - demi}`, un('C!')])}`),
  ].join('\n');
  const long = (k: 'e2' | 'e3', def: string, src: Sec, nb: number) => {
    const S = suite(st.suites?.[k] ?? def),
      L = tout(st.sec, src),
      garde = [...L.keys()].filter((x) => !['ld', 'st', 'ou', 'pd'].includes(x.slice(0, 2)));
    const mesure = (l: string, i: number): string => {
      // i-ième mesure d'une ligne, qu'elle dure une, deux ou quatre mesures
      const motif = l.match(/^(\[[^\]]+\]\s*)(.*)$/);
      if (motif || !/:/.test(l)) {
        const g = net(motif ? motif[2] : l),
          t = g.length / n;
        return g.slice((i % t) * n, ((i % t) + 1) * n);
      }
      const toks = l.replace(/\([^)]*\)/g, (x) => x.replace(/\s+/g, '§')).replace(/\|/g, ' ').split(/\s+/).filter(Boolean),
        out: string[] = [];
      let at = 0;
      const total = toks.reduce((a, t) => a + +t.match(/:(\d+(?:\.\d+)?)/)![1], 0) / n;
      for (const t of toks) {
        const d = +t.match(/:(\d+(?:\.\d+)?)/)![1];
        if (at >= (i % total) * n && at < ((i % total) + 1) * n) out.push(t.replace(/§/g, ' '));
        at += d;
      }
      return out.join(' ');
    };
    return [
      ...garde.map((x) => {
        const l = L.get(x)!,
          motif = l.match(/^(\[[^\]]+\]\s*)/)?.[1] ?? '',
          grille = motif || !/:/.test(l),
          suiteM = Array.from({ length: nb - 1 }, (_, i) => (x.startsWith('kt') && i === nb - 2 && batterie ? '.'.repeat(n) : mesure(l, i)));
        const dernier = grille ? (motif ? mesure(l, 0).slice(0, 1).replace(/[^a-zA-Z]/, 'a') + '-'.repeat(spb - 1) + '.'.repeat(n - spb) : '.'.repeat(n)) : un(x.startsWith('bs') ? '1!' : 'C!');
        return `${x} ${motif}${joint([...suiteM, dernier])}`;
      }),
      ...(batterie ? [`kt9 ${joint([...Array.from({ length: nb - 2 }, () => '.'.repeat(n)), ajuste(modeles[1]), temps(jeu === 'balais' ? 'k' : 'Z')])}`] : []),
      `hm ${S}`,
      `${voix} ${joint([...Array.from({ length: nb - 1 }, (_, i) => (i % 2 ? p2 : p1)), un('1')])}`,
    ].join('\n');
  };
  sec.E2 ??= long('e2', '4 5 1 / 4m 5 1', 'B', 3);
  sec.E3 ??= long('e3', '4 4m 1 5 1 / 4m b7 1 5 1', 'C', 5);
  return sec;
};
export function tonal(st: Tonal): Style {
  return {
    id: st.id,
    fr: st.fr,
    ar: st.ar,
    region: st.region,
    meter: st.meter,
    num: st.m[0],
    beat: st.m[1],
    steps: st.m[2],
    bpm: st.bpm,
    src: st.src ?? 'metre',
    about: st.about,
    swing: st.swing,
    prog: st.prog,
    voic: st.voic,
    floor: st.floor,
    vol: st.vol,
    kit: st.kit ?? 'kit_studio',
    harm: st.modal ? 'modal' : 'tonal',
    ots: st.ots,
    maqam: st.maqam ?? 'ajam',
    sec: fait(st),
  };
}

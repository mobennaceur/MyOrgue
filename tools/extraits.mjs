// Cherche, pour chaque chanson du répertoire, son extrait officiel de 30 secondes dans le catalogue public d'Apple (iTunes Search API).
// Aucun son n'est téléchargé : seules les adresses et les métadonnées sont lues. Écrit build/extraits.json, à relire avant de le copier dans web/src/music/extraits.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { FICHES } from '../web/src/music/repertoire.ts';
const QUI = {
    oum: [['أم كلثوم', 'Oum Kalthoum', 'Umm Kulthum'], /k[au]lth|kulth|kolth|كلثوم/i],
    halim: [['عبد الحليم حافظ', 'Abdel Halim Hafez'], /hal[ei]*m|حليم/i],
    khaled: [['Khaled'], /khaled|خالد/i],
    jassmi: [['حسين الجسمي', 'Hussain Al Jassmi'], /jas+e?mi|جسمي/i],
    majid: [['عبد المجيد عبد الله', 'Abdul Majeed Abdullah'], /maj[ie]+d|مجيد/i],
    idris: [['عبد الرب إدريس', 'Abdul Rab Idrees'], /idr[ie]+s|edr[ie]+s|[إا]دريس/i],
  },
  AUTRES = [
    [/Mohammed Abdo/, ['محمد عبده', 'Mohammed Abdo'], /abdo|abdu|عبده/i],
    [/Abdelkarim/, ['عبد الكريم عبد القادر', 'Abdul Karim Abdul Qader'], /kar[ie]+m|كريم/i],
    [/Talal/, ['طلال مداح', 'Talal Maddah'], /talal|طلال/i],
  ],
  attends = (ms) => new Promise((f) => setTimeout(f, ms)),
  plat = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f\u064b-\u0652ـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
async function cherche(terme, pays) {
  const u = `https://itunes.apple.com/search?${new URLSearchParams({ term: terme, country: pays, media: 'music', entity: 'song', limit: '12' })}`;
  for (let k = 0; k < 4; k++) {
    await attends(3100);
    const r = await fetch(u).catch(() => null);
    if (r?.ok) return (await r.json()).results ?? [];
    await attends(12000);
  }
  return [];
}
const out = {},
  seules = process.argv.slice(2);
for (const f of FICHES) {
  if (seules.length && !seules.includes(f.id)) continue;
  const autre = AUTRES.find(([q]) => q.test(f.cadre ?? '')),
    [noms, motif] = autre ? [autre[1], autre[2]] : QUI[f.artiste],
    voulu = plat(f.ar),
    vus = new Map();
  for (const [terme, pays] of [
    [`${noms[0]} ${f.artiste === 'khaled' ? f.fr : f.ar}`, 'fr'],
    [`${noms.at(-1)} ${f.fr}`, 'fr'],
    [`${noms[0]} ${f.ar}`, 'ae'],
  ]) {
    for (const x of await cherche(terme, pays)) {
      if (!x.previewUrl || !motif.test(x.artistName)) continue;
      const t = plat(x.trackName),
        n = plat(f.fr),
        score = (t === voulu || t === n ? 4 : 0) + (t.includes(voulu) || voulu.includes(t) ? 3 : 0) + (t.includes(n) ? 2 : 0) + n.split(' ').filter((w) => w.length > 2 && t.includes(w)).length * 0.5 - (/remix|cover|instrumental|music|karaoke|عود|موسيقي/i.test(x.trackName + x.collectionName) ? 2 : 0) + (pays === 'fr' ? 0.3 : 0);
      if (!vus.has(x.trackId)) vus.set(x.trackId, { score, x, pays });
    }
    if ([...vus.values()].some((v) => v.score >= 3)) break;
  }
  const L = [...vus.values()].sort((a, b) => b.score - a.score).slice(0, 4);
  console.log(`# ${f.id} | ${f.fr} | ${f.ar}`);
  for (const { score, x, pays } of L) console.log(`  ${score.toFixed(1)} ${x.trackId} ${pays} | ${x.artistName} | ${x.trackName} | ${x.collectionName} | ${(x.releaseDate ?? '').slice(0, 4)} | ${Math.round(x.trackTimeMillis / 1000)} s`);
  if (L.length) out[f.id] = L.map(({ score, x, pays }) => ({ score, id: x.trackId, pays, artiste: x.artistName, titre: x.trackName, album: x.collectionName, duree: Math.round(x.trackTimeMillis / 1000), extrait: x.previewUrl, page: x.trackViewUrl.split('&uo=')[0] }));
}
mkdirSync(new URL('../build/', import.meta.url), { recursive: true });
writeFileSync(new URL('../build/extraits.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'chansons trouvées');

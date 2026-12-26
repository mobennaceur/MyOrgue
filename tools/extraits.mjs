// Extraits officiels de 30 secondes du répertoire, dans le catalogue public d'Apple (iTunes Search API).
// Aucun son n'est téléchargé : seules les adresses et les métadonnées sont lues.
//   node tools/extraits.mjs cherche  : propose des titres pour les chansons sans choix (tools/extraits-choix.json, champ « cherche »)
//   node tools/extraits.mjs artistes : liste toutes les chansons des artistes de quelques titres (champ « artistes »)
//   node tools/extraits.mjs ecrit    : relit les titres choisis et écrit web/src/music/extraits.json
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const C = JSON.parse(readFileSync(new URL('./extraits-choix.json', import.meta.url), 'utf8')),
  attends = (ms) => new Promise((f) => setTimeout(f, ms));
async function lire(u) {
  for (let k = 0; k < 5; k++) {
    await attends(3100);
    const r = await fetch(u).catch(() => null);
    if (r?.ok) return (await r.json()).results ?? [];
    await attends(12000);
  }
  return [];
}
const mode = process.argv[2] ?? 'ecrit';
if (mode === 'cherche')
  for (const [id, termes] of Object.entries(C.cherche)) {
    console.log('# ' + id);
    const vus = new Set();
    for (const [terme, pays] of termes.flatMap((t) => [
      [t, 'ae'],
      [t, 'fr'],
    ]))
      for (const x of await lire(
        `https://itunes.apple.com/search?${new URLSearchParams({ term: terme, country: pays, media: 'music', entity: 'song', limit: '6' })}`,
      )) {
        if (vus.has(x.trackId)) continue;
        vus.add(x.trackId);
        console.log(
          `  ${x.trackId} ${pays} | ${x.artistName} | ${x.trackName} | ${x.collectionName} | ${(x.releaseDate ?? '').slice(0, 4)} | ${Math.round(x.trackTimeMillis / 1000)} s${x.previewUrl ? '' : ' | sans extrait'}`,
        );
      }
  }
else if (mode === 'artistes')
  for (const [id, pays] of C.artistes) {
    const x = (await lire(`https://itunes.apple.com/lookup?id=${id}&country=${pays}`))[0];
    if (!x) continue;
    console.log(`# ${x.artistName} ${x.artistId} ${pays}`);
    const vus = new Set();
    for (const y of await lire(`https://itunes.apple.com/lookup?id=${x.artistId}&country=${pays}&entity=song&limit=200`))
      if (y.trackId && !vus.has(y.trackName)) {
        vus.add(y.trackName);
        console.log(
          `  ${y.trackId} ${pays} | ${y.trackName} | ${y.collectionName} | ${(y.releaseDate ?? '').slice(0, 4)} | ${Math.round(y.trackTimeMillis / 1000)} s`,
        );
      }
  }
else {
  const out = {},
    perdus = [];
  for (const pays of ['fr', 'ae']) {
    const ids = Object.entries(C.choix).filter(([, v]) => (v[1] ?? 'fr') === pays);
    for (let i = 0; i < ids.length; i += 40) {
      const R = await lire(
        `https://itunes.apple.com/lookup?id=${ids
          .slice(i, i + 40)
          .map(([, v]) => v[0])
          .join(',')}&country=${pays}&entity=song`,
      );
      for (const [nom, v] of ids.slice(i, i + 40)) {
        const x = R.find((y) => y.trackId === v[0]);
        if (!x?.previewUrl) {
          perdus.push(nom);
          continue;
        }
        out[nom] = {
          id: x.trackId,
          pays,
          artiste: x.artistName,
          titre: x.trackName,
          album: x.collectionName,
          duree: Math.round(x.trackTimeMillis / 1000),
          extrait: x.previewUrl,
          page: x.trackViewUrl.split('&uo=')[0],
        };
      }
    }
  }
  const txt = JSON.stringify(out, null, 1);
  writeFileSync(new URL('../web/src/music/extraits.json', import.meta.url), txt + '\n');
  console.log(Object.keys(out).length, 'extraits ; absents :', perdus.join(', ') || 'aucun');
  console.log('EXTRAITS ' + gzipSync(txt).toString('base64'));
}

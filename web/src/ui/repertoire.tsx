/* Répertoire : les artistes, leurs chansons, leurs rythmes et leurs plans. Chaque fiche s'écoute, s'étudie partie par partie et sert de point de départ pour composer. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import { MAQAMS, maqamById, tonicName } from '../music/maqam.ts';
import { PIECES } from '../music/pieces.ts';
import {
  type Artiste,
  ARTISTES,
  artisteById,
  type Fiche,
  ficheById,
  FICHES,
  FORMES,
  type Genre,
  GENRES_CHANSON,
  type Partie,
  pieceDe,
  REFERENCES,
} from '../music/repertoire.ts';
import { baseId, REGIONS, styleById, STYLES } from '../music/styles/index.ts';
import { adresseYouTube, ecouterExtrait, extraitDe, finExtrait, lu } from '../state/extrait.ts';
import { corrections, corriger, ecoute, ecouter, ficheEnCours, jouerFiche, ownPieces, page, piece, playPause, sheet, stop } from '../state/store.ts';
import { Ar, Btn, cx, Icon, Pad, Seg } from './bits.tsx';
import { Frappes } from './jouer.tsx';
import { PieceRow } from './library.tsx';
import { duplicatePiece } from './pieces.tsx';
import { where } from './screen.tsx';
type Vue = 'artistes' | 'styles' | 'rythmes' | 'maqams' | 'miens';
const vue = signal<Vue>('artistes'),
  artiste = signal(''),
  search = signal('');
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').toLowerCase();
const nomRythme = (id: string) => styleById(id).fr;
function Ligne({ f, avecArtiste }: { f: Fiche; avecArtiste?: boolean }) {
  const x = ficheEnCours(f),
    ici = piece.value?.fiche === f.id,
    joue = ici && H.playing.value && !H.paused.value;
  return (
    <li class={cx('chanson', ici && 'ici')}>
      <Pad
        cls="ecoute"
        tone="jade"
        on={joue}
        tap={() => (ici && H.playing.peek() ? playPause() : void jouerFiche(f))}
        label={(joue ? 'Pause : ' : 'Jouer l’accompagnement de ') + f.fr}
      >
        <Icon n={joue ? 'pause' : 'play'} fill />
      </Pad>
      <button type="button" class="chanson-nom" aria-label={f.fr} onClick={() => (sheet.value = 'fiche:' + f.id)}>
        <span>
          <b>{f.fr}</b>
          <Ar>{f.ar}</Ar>
        </span>
        <small>
          {[avecArtiste && artisteById(f.artiste).fr, f.annee, maqamById(x.maqam).fr, nomRythme(x.rythmes[0])].filter(Boolean).join(', ')}
        </small>
      </button>
      <Icon n="next" />
    </li>
  );
}
const Liste = ({ L, avecArtiste }: { L: Fiche[]; avecArtiste?: boolean }) => (
  <ul class="chansons">
    {L.map((f) => (
      <Ligne key={f.id} f={f} avecArtiste={avecArtiste} />
    ))}
  </ul>
);
function PageArtiste({ a }: { a: Artiste }) {
  const L = FICHES.filter((f) => f.artiste === a.id),
    E = PIECES.filter((p) => p.artist === a.esprit);
  return (
    <>
      <div class="retour">
        <Btn onClick={() => (artiste.value = '')}>
          <Icon n="back" /> Artistes
        </Btn>
      </div>
      <header class="artiste-tete">
        <Ar>{a.ar}</Ar>
        <h2>{a.fr}</h2>
        <p>
          {a.lieu}
          {a.dates && `, ${a.dates}`}. {a.about}
        </p>
      </header>
      <Liste L={L} />
      {E.length > 0 && (
        <>
          <h2 class="groupe">Exemples originaux dans cet esprit</h2>
          <ul class="list">
            {E.map((p) => (
              <PieceRow p={p} key={p.id} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
function Artistes() {
  const autres = [...new Set(PIECES.map((p) => p.artist))].filter((n) => !ARTISTES.some((a) => a.esprit === n));
  return (
    <>
      <div class="artistes">
        {ARTISTES.map((a) => (
          <button type="button" key={a.id} class="artiste" aria-label={a.fr} onClick={() => (artiste.value = a.id)}>
            <Ar>{a.ar}</Ar>
            <b>{a.fr}</b>
            <small>
              {FICHES.filter((f) => f.artiste === a.id).length} chansons, {a.lieu}
            </small>
          </button>
        ))}
      </div>
      <h2 class="groupe">Autres inspirations</h2>
      <p class="note">Accompagnements originaux écrits pour MyOrgue, sans mélodie ni enregistrement existant.</p>
      {autres.map((n) => (
        <section key={n}>
          <h3>{n}</h3>
          <ul class="list">
            {PIECES.filter((p) => p.artist === n).map((p) => (
              <PieceRow p={p} key={p.id} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
function Groupes({ par }: { par: 'styles' | 'rythmes' | 'maqams' }) {
  const L = FICHES.map(ficheEnCours),
    G: [string, string, Fiche[]][] =
      par === 'styles'
        ? (Object.keys(GENRES_CHANSON) as Genre[]).map((g) => [...GENRES_CHANSON[g], L.filter((f) => f.genre === g)])
        : par === 'maqams'
          ? MAQAMS.map((m) => [m.fr, m.ar, L.filter((f) => f.maqam === m.id)])
          : [...new Set(L.flatMap((f) => f.rythmes.map(baseId)))].map((id) => {
              const s = styleById(id);
              return [s.fr, s.ar, L.filter((f) => f.rythmes.some((r) => baseId(r) === id))];
            });
  return (
    <>
      {G.filter(([, , l]) => l.length)
        .sort((a, b) => (par === 'styles' ? 0 : b[2].length - a[2].length))
        .map(([fr, ar, l]) => (
          <section key={fr}>
            <h2 class="groupe">
              {fr} <Ar>{ar}</Ar>
            </h2>
            <Liste L={l} avecArtiste />
          </section>
        ))}
    </>
  );
}
export function RepertoirePage() {
  const v = vue.value,
    q = plain(search.value.trim()),
    a = artiste.value && v === 'artistes' && !q ? artisteById(artiste.value) : null;
  return (
    <div class="page biblio">
      <Seg
        label="Classer"
        value={v}
        set={(x) => {
          vue.value = x;
          artiste.value = '';
          search.value = '';
        }}
        options={[
          ['artistes', 'Artistes'],
          ['styles', 'Styles'],
          ['rythmes', 'Rythmes'],
          ['maqams', 'Maqâms'],
          ['miens', 'Mes morceaux'],
        ]}
      />
      {!a && v !== 'miens' && (
        <label class="field">
          <span class="vh">Chercher une chanson</span>
          <input
            type="search"
            placeholder="Titre, artiste, maqâm ou rythme"
            value={search.value}
            onInput={(e) => (search.value = e.currentTarget.value)}
          />
        </label>
      )}
      {q ? <Trouve q={q} /> : a ? <PageArtiste a={a} /> : v === 'artistes' ? <Artistes /> : v === 'miens' ? <Miens /> : <Groupes par={v} />}
    </div>
  );
}
function Trouve({ q }: { q: string }) {
  const L = FICHES.filter((f) => {
    const x = ficheEnCours(f),
      a = artisteById(f.artiste);
    return plain(
      [
        f.fr,
        f.ar,
        a.fr,
        a.ar,
        f.paroles,
        f.musique,
        f.annee,
        f.cadre,
        maqamById(x.maqam).fr,
        ...x.rythmes.map(nomRythme),
        GENRES_CHANSON[f.genre][0],
      ].join(' '),
    ).includes(q);
  });
  return L.length ? <Liste L={L} avecArtiste /> : <p class="empty">Aucune chanson ne correspond.</p>;
}
function Miens() {
  return (
    <>
      {!ownPieces.value.length && <p class="empty">Ouvrez une chanson et touchez « Composer à partir de ce plan » : votre morceau apparaîtra ici.</p>}
      <ul class="list">
        {ownPieces.value.map((p) => (
          <PieceRow p={p} key={p.id} />
        ))}
      </ul>
    </>
  );
}
/* ---------- fiche d'une chanson ---------- */
const doute = (x: 'doc' | 'propose', plusieurs = false) => (x === 'doc' ? null : <em class="propose">{plusieurs ? 'proposés' : 'proposé'}</em>);
/** Bouton officiel d'Apple, demandé à côté de chaque extrait ; un bouton de texte le remplace hors connexion. */
const BADGE = 'https://toolbox.marketingtools.apple.com/api/badges/listen-on-apple-music/badge/fr-fr?size=250x83',
  pastille = signal(true);
function Original({ f }: { f: Fiche }) {
  const x = extraitDe(f.id),
    e = lu.value?.id === f.id ? lu.value : null,
    a = artisteById(f.artiste);
  return (
    <section class="original">
      <h3>L’original</h3>
      {x && (
        <>
          <Pad
            cls="large"
            tone="laiton"
            on={!!e && e.etat !== 'erreur'}
            tap={() => {
              if (H.playing.peek()) stop();
              ecouterExtrait(f.id);
            }}
            label={
              e && e.etat !== 'erreur'
                ? `Arrêter l’extrait${e.etat === 'joue' ? `, ${Math.floor(e.t)} secondes` : ''}`
                : 'Écouter l’extrait officiel de l’original'
            }
          >
            <Icon n={e && e.etat !== 'erreur' ? 'stop' : 'play'} fill />
            {e?.etat === 'charge' ? 'Chargement…' : e?.etat === 'joue' ? `Extrait, ${Math.floor(e.t)} s` : 'Écouter un extrait'}
          </Pad>
          {e?.etat === 'erreur' && <p class="note">L’extrait ne se charge pas. Vérifiez la connexion, ou ouvrez la chanson sur Apple Music.</p>}
          <p class="note">
            <bdi>{x.artiste}</bdi>, <bdi>{x.titre}</bdi>. Extrait de 30 secondes fourni par iTunes.
          </p>
        </>
      )}
      <div class="chips">
        {x && (
          <a class="badge" href={x.page} target="_blank" rel="noopener" aria-label="Écouter sur Apple Music">
            {pastille.value ? (
              <img src={BADGE} alt="Écouter sur Apple Music" width={140} height={40} onError={() => (pastille.value = false)} />
            ) : (
              <span class="btn">
                <Icon n="out" /> Écouter sur Apple Music
              </span>
            )}
          </a>
        )}
        <a class="btn" href={adresseYouTube(a.ar, f.ar)} target="_blank" rel="noopener">
          <Icon n="out" /> Chercher sur YouTube
        </a>
      </div>
    </section>
  );
}
export function FicheSheet({ id }: { id: string }) {
  const f0 = ficheById(id);
  if (!f0) return <p class="empty">Cette chanson n’est plus dans le répertoire.</p>;
  const f = ficheEnCours(f0),
    a = artisteById(f.artiste),
    m = maqamById(f.maqam),
    p = pieceDe(f),
    plan = p.plan as Partie[],
    ici = piece.value?.fiche === f.id,
    joue = ici && H.playing.value,
    w = joue ? where() : null,
    forme = FORMES[f.forme],
    rythmes = [...new Set(plan.map((x) => x.rythme))],
    corrige = !!corrections.value[id];
  return (
    <div class="fiche">
      <div class="fiche-tete">
        <Ar>{f.ar}</Ar>
        <h2>{f.fr}</h2>
        <p>
          {a.fr}
          {f.annee && `, ${f.annee}`}
          {f.cadre && `. ${f.cadre}`}
        </p>
      </div>
      <dl class="fiche-faits">
        {f.paroles && (
          <div>
            <dt>Paroles</dt>
            <dd>{f.paroles}</dd>
          </div>
        )}
        {f.musique && (
          <div>
            <dt>Musique</dt>
            <dd>{f.musique}</dd>
          </div>
        )}
        <div>
          <dt>Maqâm</dt>
          <dd>
            {m.fr} sur {tonicName(m, p.tonic)} {doute(f.sur.maqam)}
          </dd>
        </div>
        <div>
          <dt>Forme</dt>
          <dd>
            {forme.fr} {doute(f.sur.forme)}
          </dd>
        </div>
      </dl>
      <Original f={f} />
      <section>
        <h3>L’accompagnement à jouer</h3>
        <Pad
          cls="large"
          tone="jade"
          on={joue && !H.paused.value}
          tap={() => (joue ? playPause() : (finExtrait(), void jouerFiche(f0)))}
          label="Jouer l’accompagnement original"
        >
          <Icon n={joue && !H.paused.value ? 'pause' : 'play'} fill />
          {joue ? (H.paused.value ? 'Reprendre' : 'Pause') : 'Jouer l’accompagnement'}
        </Pad>
        <p class="note">Mélodies écrites pour MyOrgue, sur le maqâm, les rythmes et le plan de la chanson. Rien n’est copié de l’original.</p>
      </section>
      <section>
        <h3>
          {rythmes.length > 1 ? 'Ses rythmes' : 'Son rythme'} {doute(f.sur.rythme, rythmes.length > 1)}
        </h3>
        <ul class="rythmes">
          {rythmes.map((r) => {
            const s = styleById(r),
              on = H.playing.value && ecoute.value === r;
            return (
              <li key={r} class={cx('rythme', on && 'joue')}>
                <div class="rythme-tete">
                  <Pad cls="ecoute" tone="jade" on={on} tap={() => (finExtrait(), ecouter(r))} label={'Écouter le rythme ' + s.fr}>
                    <Icon n={on ? 'stop' : 'play'} fill />
                  </Pad>
                  <div class="rythme-nom">
                    <span>
                      <b>{s.fr}</b>
                      <Ar>{s.ar}</Ar>
                    </span>
                    <small>{s.meter}</small>
                    <Frappes s={s} vif={on} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h3>Structure</h3>
        {f.releve && (
          <p>
            <b>Sur la partition.</b> {f.releve}
          </p>
        )}
        <p class="note">
          {f.plan ? 'Plan relevé dans l’analyse citée. ' : `Plan de l’accompagnement, ${forme.fr.toLowerCase()} (${forme.ar}). ${forme.about} `}
          Touchez une partie pour l’entendre.
        </p>
        <ol class="structure">
          {plan.map((x, i) => (
            <li key={i} class={cx('st-' + x.name[0], w?.i === i && 'now')}>
              <button type="button" onClick={() => (finExtrait(), void jouerFiche(f0, true, i))}>
                <b>{x.titre}</b>
                <small>
                  {w?.i === i ? `mesure ${w.k + 1} sur ${w.n}` : `${x.roots.length} mesures`}, {nomRythme(x.rythme)}
                  {x.maqam !== f.maqam || x.tonic !== p.tonic ? `, ${maqamById(x.maqam).fr} sur ${tonicName(maqamById(x.maqam), x.tonic)}` : ''}
                </small>
                <span>{x.note}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h3>S’en inspirer</h3>
        <div class="chips">
          <Btn
            cls="fort"
            onClick={() => {
              const n = duplicatePiece({ ...p, artist: a.fr });
              sheet.value = 'piece:' + n.id;
            }}
          >
            <Icon n="edit" /> Composer à partir de ce plan
          </Btn>
          <Btn
            onClick={() => {
              void jouerFiche(f0, false);
              sheet.value = '';
              page.value = 'main';
            }}
          >
            <Icon n="main" /> L’ouvrir sur l’orgue
          </Btn>
        </div>
        <p class="note">
          Modulations voisines de {m.fr} : {m.near.map((x) => maqamById(x).fr).join(', ')}.
        </p>
      </section>
      <section>
        <h3>Corriger le rythme ou le maqâm</h3>
        <div class="tools">
          <label class="field grow">
            Rythme reconnu
            <select value={baseId(f.rythmes[0])} onChange={(e) => corriger(id, { rythme: e.currentTarget.value })}>
              {!STYLES.some((s) => s.id === baseId(f.rythmes[0])) && <option value={f.rythmes[0]}>{nomRythme(f.rythmes[0])}</option>}
              {REGIONS.filter((r) => r.id !== 'perso').map((r) => (
                <optgroup key={r.id} label={r.fr}>
                  {STYLES.filter((s) => s.region === r.id).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fr}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label class="field grow">
            Maqâm reconnu
            <select value={f.maqam} onChange={(e) => corriger(id, { maqam: e.currentTarget.value })}>
              {MAQAMS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.fr}
                </option>
              ))}
            </select>
          </label>
        </div>
        {corrige && <Btn onClick={() => corriger(id, null)}>Revenir à la fiche d’origine</Btn>}
      </section>
      <p class="note sources">Sources : {f.src.map((k) => REFERENCES[k]).join(' ; ')}. « Proposé » : à confirmer à l’écoute.</p>
    </div>
  );
}

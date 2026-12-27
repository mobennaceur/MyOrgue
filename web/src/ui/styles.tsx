/* Page Rythmes : la bibliothèque, famille par famille. Chaque rythme s'écoute d'un toucher, s'ouvre sur ses variantes et part sur l'orgue. */
import { signal, useSignalEffect } from '@preact/signals';
import * as H from '../engine/host.ts';
import { SECTIONS, compile, type Region, type Sec, type Style } from '../music/compile.ts';
import { maqamById, tonicName } from '../music/maqam.ts';
import { type Fiche, FICHES, artisteById } from '../music/repertoire.ts';
import { baseId, GENRES, refsDe, REGIONS, SOURCES, STYLES } from '../music/styles/index.ts';
import { clean, give } from '../state/files.ts';
import { bounce, midiBlob, midiOf } from '../state/record.ts';
import { uid } from '../state/db.ts';
import {
  ecoute,
  ecouter,
  edit,
  favs,
  ficheEnCours,
  finEcoute,
  own,
  page,
  panel,
  pickStyle,
  prefs,
  say,
  setMaqam,
  setPrefs,
  sheet,
  style,
  toggleFav,
} from '../state/store.ts';
import { Ar, Btn, cx, Icon, Pad, Seg, Switch } from './bits.tsx';
import { Frappes, Variantes } from './jouer.tsx';
const NAMES: Record<string, string> = {
  I: 'Intro',
  A: 'Variation A',
  B: 'Variation B',
  C: 'Variation C',
  D: 'Variation D',
  F: 'Relance A',
  F2: 'Relance B',
  F3: 'Relance C',
  F4: 'Relance D',
  K: 'Break',
  E: 'Fin',
};
/** Le rythme entier, section après section, joué hors ligne puis écrit en MIDI avec un repère par section. */
export async function exportStyle(s: Style, bpm: number, as: 'mid' | 'wav'): Promise<Blob> {
  const c = compile(s),
    chart: number[] = [],
    markers: { t: number; text: string }[] = [];
  let bar = 0;
  for (const sec of ['I', 'A', 'F', 'B', 'F2', 'C', 'F3', 'D', 'F4', 'K', 'E'] as Sec[]) {
    const i = SECTIONS.indexOf(sec),
      n = c.bars[i];
    if (!n) continue;
    markers.push({ t: bar * s.num * s.beat, text: NAMES[sec] });
    for (let k = 0; k < n; k++) chart.push(i, 0, 0, 0);
    bar += n;
  }
  const r = await bounce(as === 'mid' ? 'Écriture du MIDI' : 'Écriture du son', [{ s, bpm }], new Uint8Array(chart), (bar * s.num * 60) / bpm);
  return as === 'wav' ? r.wav : midiBlob(midiOf(r.notes, r.p, s, s.fr, markers));
}
export const saveOut = async (name: string, make: () => Promise<Blob>): Promise<void> => {
  try {
    const b = await make(),
      how = await give(name, b);
    say(how === 'fichier' ? `${name} est dans vos téléchargements.` : `${name} est prêt.`, 4000);
  } catch (e) {
    say('Export impossible : ' + String((e as Error).message ?? e), 6000);
  }
};
/** Copie modifiable : les reprises sont développées pour que chaque section soit complète. */
export async function duplicate(s: Style): Promise<Style> {
  const { linesOf } = await import('../music/compile.ts'),
    sec: Partial<Record<Sec, string>> = {};
  for (const k of SECTIONS)
    if (s.sec[k] !== undefined)
      sec[k] = linesOf(s, k)
        .map(([a, b]) => a + ' ' + b)
        .join('\n');
  return {
    ...s,
    id: 'p_' + uid(),
    fr: s.fr.slice(0, 32) + ', copie',
    region: 'perso',
    src: 'perso',
    about: `Créé à partir de ${s.fr}.`,
    sec,
    prog: { ...s.prog },
    ots: [...s.ots],
    vars: undefined,
    genre: undefined,
    base: undefined,
    de: s.de ?? baseId(s.id),
  };
}
const copy = (s: Style) => async () => {
  const n = await duplicate(s);
  own.value = [n, ...own.peek()];
  pickStyle(n.id);
  sheet.value = 'editor:' + n.id;
};
const ouvert = signal(''),
  search = signal('');
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').toLowerCase();
/** Chansons du répertoire qui utilisent ce rythme. */
export const chansonsDe = (id: string): Fiche[] => FICHES.map(ficheEnCours).filter((f) => f.rythmes.some((r) => baseId(r) === id));
function jouerAvec(id: string) {
  finEcoute();
  if (style.peek().id !== id) pickStyle(id);
  page.value = 'main';
}
function Detail({ s, courant }: { s: Style; courant: Style }) {
  const m = s.maqam ? maqamById(s.maqam) : null,
    L = chansonsDe(s.id),
    R = refsDe(s.id);
  return (
    <div class="detail">
      <p>{s.about}</p>
      <Frappes s={courant} vif={ecoute.value === courant.id} />
      <dl class="fiche-faits">
        <div>
          <dt>Signature</dt>
          <dd>{s.meter}</dd>
        </div>
        <div>
          <dt>Tempo</dt>
          <dd>
            {s.bpm[0]} à {s.bpm[1]}
          </dd>
        </div>
        <div>
          <dt>Frappes</dt>
          <dd>{R.length > 1 ? `${R.length} sources` : R.length ? 'Une source' : SOURCES[s.src].fr}</dd>
        </div>
      </dl>
      {R.length > 0 && (
        <p class="note sources">
          Frappes d’après{' '}
          {R.map((x, i) => (
            <span key={x.court}>
              {i > 0 && (i === R.length - 1 ? ' et ' : ', ')}
              {x.lien ? (
                <a href={x.lien} target="_blank" rel="noopener" title={x.fr}>
                  {x.court}
                </a>
              ) : (
                <span title={x.fr}>{x.court}</span>
              )}
            </span>
          ))}
          .
        </p>
      )}
      {!!s.vars?.length && (
        <>
          <h3>Variantes</h3>
          <Variantes s={courant} choisir={ecouter} />
        </>
      )}
      {L.length > 0 && (
        <>
          <h3>Dans le répertoire</h3>
          <div class="chips">
            {L.slice(0, 8).map((f) => (
              <Btn
                key={f.id}
                onClick={() => {
                  page.value = 'repertoire';
                  sheet.value = 'fiche:' + f.id;
                }}
              >
                {f.fr} <small>{artisteById(f.artiste).fr}</small>
              </Btn>
            ))}
          </div>
        </>
      )}
      <div class="chips">
        <Btn cls="fort" onClick={() => jouerAvec(courant.id)}>
          <Icon n="main" /> Jouer avec ce rythme
        </Btn>
        {m && (
          <Btn onClick={() => setMaqam(m.id)}>
            Prendre {m.fr} sur {tonicName(m, m.home)}
          </Btn>
        )}
        {s.region === 'perso' ? (
          <>
            <Btn onClick={() => (sheet.value = 'editor:' + s.id)}>
              <Icon n="edit" /> Modifier
            </Btn>
            <Btn
              onClick={() => {
                own.value = own.peek().filter((x) => x.id !== s.id);
                if (style.peek().id === s.id) pickStyle('maqsum');
              }}
            >
              <Icon n="trash" /> Supprimer
            </Btn>
          </>
        ) : (
          <Btn onClick={copy(courant)}>
            <Icon n="copy" /> Modifier une copie
          </Btn>
        )}
        <Btn onClick={() => void saveOut(clean(courant.fr) + '.mid', () => exportStyle(courant, panel.peek().bpm, 'mid'))}>
          <Icon n="share" /> MIDI
        </Btn>
        <Btn onClick={() => void saveOut(clean(courant.fr) + '.wav', () => exportStyle(courant, panel.peek().bpm, 'wav'))}>
          <Icon n="share" /> WAV
        </Btn>
      </div>
    </div>
  );
}
function Rythme({ s }: { s: Style }) {
  const joue = H.playing.value && ecoute.value,
    ici = baseId(style.value.id) === s.id,
    courant = ici ? style.value : s,
    on = !!joue && baseId(ecoute.value) === s.id,
    open = ouvert.value === s.id,
    fav = favs.value.includes(s.id);
  return (
    <li class={cx('rythme', on && 'joue', open && 'open', ici && 'ici')}>
      <div class="rythme-tete">
        <Pad cls="ecoute" tone="jade" on={on} tap={() => ecouter(on ? ecoute.peek() : courant.id)} label={(on ? 'Arrêter ' : 'Écouter ') + s.fr}>
          <Icon n={on ? 'stop' : 'play'} fill />
        </Pad>
        <button type="button" class="rythme-nom" aria-expanded={open} onClick={() => (ouvert.value = open ? '' : s.id)}>
          <span>
            <b>{s.fr}</b>
            <Ar>{s.ar}</Ar>
          </span>
          <small>
            {s.meter}, {s.bpm[2]} par minute
            {s.vars?.length ? `, ${s.vars.length + 1} variantes` : ''}
          </small>
          {!open && <Frappes s={courant} vif={on} />}
        </button>
        <button type="button" class={cx('fav', fav && 'on')} aria-pressed={fav} aria-label={'Favori : ' + s.fr} onClick={() => toggleFav(s.id)}>
          <Icon n="star" fill={fav} />
        </button>
      </div>
      {open && <Detail s={s} courant={courant} />}
    </li>
  );
}
export function StylesPage() {
  const r = prefs.value.region,
    q = plain(search.value.trim()),
    all = [...own.value, ...STYLES],
    fam = REGIONS.find((x) => x.id === r),
    list = q
      ? all.filter((s) => plain([s.fr, s.ar, s.genre, REGIONS.find((x) => x.id === s.region)?.fr, s.meter].join(' ')).includes(q))
      : r === 'favoris'
        ? all.filter((s) => favs.value.includes(s.id))
        : all.filter((s) => s.region === (r as Region)),
    groupes: [string, string, Style[]][] =
      q || r === 'favoris' || r === 'perso'
        ? [['', '', list]]
        : GENRES.filter((g) => g.region === r).map((g) => [g.fr, g.ar, list.filter((s) => s.genre === g.fr)]);
  useSignalEffect(() => {
    if (!H.playing.value && !H.recentStart()) ecoute.value = '';
  });
  return (
    <div class="page biblio">
      <div class="familles" role="tablist" aria-label="Familles de rythmes">
        {REGIONS.map((x) => (
          <button
            type="button"
            role="tab"
            key={x.id}
            aria-selected={!q && r === x.id}
            class={cx(!q && r === x.id && 'on')}
            onClick={() => {
              search.value = '';
              ouvert.value = '';
              setPrefs({ region: x.id });
            }}
          >
            <Ar>{x.ar}</Ar>
            <b>{x.fr}</b>
          </button>
        ))}
        <button
          type="button"
          role="tab"
          aria-selected={!q && r === 'favoris'}
          class={cx(!q && r === 'favoris' && 'on')}
          onClick={() => {
            search.value = '';
            setPrefs({ region: 'favoris' });
          }}
        >
          <Ar>المفضلة</Ar>
          <b>Favoris</b>
        </button>
      </div>
      <div class="tools">
        <label class="field grow">
          <span class="vh">Chercher un rythme</span>
          <input type="search" placeholder="Chercher" value={search.value} onInput={(e) => (search.value = e.currentTarget.value)} />
        </label>
        <Seg
          label="Écoute"
          value={prefs.value.ecoute}
          set={(v) => {
            setPrefs({ ecoute: v });
            if (ecoute.peek()) {
              const id = ecoute.peek();
              ecoute.value = '';
              ecouter(id);
            }
          }}
          options={[
            ['percussions', 'Percussions'],
            ['orchestre', 'Orchestre'],
          ]}
        />
      </div>
      {!q && fam && fam.id !== 'perso' && (
        <p class="note">
          {fam.about}. {list.length} rythmes.
        </p>
      )}
      {list.length === 0 && (
        <p class="empty">
          {q
            ? 'Aucun rythme ne porte ce nom.'
            : r === 'perso'
              ? 'Vos rythmes apparaîtront ici. Ouvrez un rythme et touchez « Modifier une copie ».'
              : 'Touchez l’étoile d’un rythme pour le retrouver ici.'}
        </p>
      )}
      {groupes
        .filter(([, , L]) => L.length)
        .map(([fr, ar, L]) => (
          <section key={fr}>
            {fr && (
              <h2 class="groupe">
                {fr} <Ar>{ar}</Ar>
              </h2>
            )}
            <ul class="rythmes">
              {L.map((s) => (
                <Rythme s={s} key={s.id} />
              ))}
            </ul>
          </section>
        ))}
      <Switch
        on={panel.value.lock}
        set={(v) =>
          edit((p) => {
            p.lock = v;
          })
        }
        hint="Le tempo ne change plus quand vous changez de rythme."
      >
        Garder mon tempo
      </Switch>
      <Switch
        on={panel.value.keepMix}
        set={(v) =>
          edit((p) => {
            p.keepMix = v;
          })
        }
        hint="Volumes, instruments et coupures restent d’un rythme à l’autre."
      >
        Garder mon mixage
      </Switch>
    </div>
  );
}

/* Page Rythmes : bibliothèque par région, réglages du rythme choisi, export MIDI, rythmes personnels. */
import { signal } from '@preact/signals';
import { SECTIONS, compile, type Region, type Sec, type Style } from '../music/compile.ts';
import { maqamById, tonicName } from '../music/maqam.ts';
import { REGIONS, SOURCES, STYLES } from '../music/styles/index.ts';
import { voice } from '../music/voices.ts';
import { clean, give } from '../state/files.ts';
import { bounce, midiBlob, midiOf } from '../state/record.ts';
import { uid } from '../state/db.ts';
import { volOf } from '../state/panel.ts';
import { edit, favs, oneTouch, own, panel, pickStyle, prefs, say, setMaqam, setPrefs, setTrack, sheet, style, toggleFav } from '../state/store.ts';
import { Ar, Btn, cx, Icon, Slider, Switch } from './bits.tsx';
import { Rosace } from './screen.tsx';
const pct = (v: number) => Math.round(v * 100) + ' %',
  NAMES: Record<string, string> = {
    I: 'Intro',
    A: 'Variation A',
    B: 'Variation B',
    C: 'Variation C',
    D: 'Variation D',
    F: 'Fill In',
    K: 'Break',
    E: 'Ending',
  };
/** Le rythme entier, section après section, joué hors ligne puis écrit en MIDI avec un repère par section. */
export async function exportStyle(s: Style, bpm: number, as: 'mid' | 'wav'): Promise<Blob> {
  const c = compile(s),
    chart: number[] = [],
    markers: { t: number; text: string }[] = [];
  let bar = 0;
  for (const sec of ['I', 'A', 'B', 'C', 'D', 'F', 'K', 'E'] as Sec[]) {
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
  };
}
const copy = (s: Style) => async () => {
  const n = await duplicate(s);
  own.value = [n, ...own.peek()];
  pickStyle(n.id);
  sheet.value = 'editor:' + n.id;
};
function Chosen({ s }: { s: Style }) {
  const p = panel.value,
    m = s.maqam ? maqamById(s.maqam) : null;
  return (
    <div class="chosen">
      <p class="note">
        <em class={'src s-' + s.src}>{SOURCES[s.src].fr}</em> {s.about} {SOURCES[s.src].about}
      </p>
      <div class="grid-ed">
        <Slider label="Percussions" value={volOf(p, s, 'perc')} min={0} max={1} set={(v) => setTrack('perc', { vol: v })} show={pct} />
        <Slider label="Tambours et batterie" value={volOf(p, s, 'drums')} min={0} max={1} set={(v) => setTrack('drums', { vol: v })} show={pct} />
        <Slider label="Basse" value={volOf(p, s, 'bass')} min={0} max={1} set={(v) => setTrack('bass', { vol: v })} show={pct} />
      </div>
      <div class="chips">
        {s.ots.map((v, i) => (
          <Btn key={v} on={p.parts.main.v === v} onClick={() => oneTouch(i)}>
            {voice(v).fr}
          </Btn>
        ))}
      </div>
      <div class="chips">
        {m && (
          <Btn onClick={() => setMaqam(m.id)}>
            Prendre {m.fr} sur {tonicName(m, m.home)}
          </Btn>
        )}
        <Btn
          onClick={() => {
            edit((q) => {
              q.bpm = s.bpm[2];
            });
          }}
        >
          Tempo d’origine, {s.bpm[2]}
        </Btn>
        {s.region === 'perso' ? (
          <>
            <Btn onClick={() => (sheet.value = 'editor:' + s.id)}>
              <Icon n="edit" /> Modifier
            </Btn>
            <Btn
              onClick={() => {
                own.value = own.peek().filter((x) => x.id !== s.id);
                pickStyle('maqsum');
              }}
            >
              <Icon n="trash" /> Supprimer
            </Btn>
          </>
        ) : (
          <Btn onClick={copy(s)}>
            <Icon n="copy" /> Modifier une copie
          </Btn>
        )}
        <Btn onClick={() => void saveOut(clean(s.fr) + '.mid', () => exportStyle(s, p.bpm, 'mid'))}>
          <Icon n="share" /> MIDI
        </Btn>
        <Btn onClick={() => void saveOut(clean(s.fr) + '.wav', () => exportStyle(s, p.bpm, 'wav'))}>
          <Icon n="share" /> WAV
        </Btn>
      </div>
    </div>
  );
}
const search = signal('');
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function StylesPage() {
  const cur = style.value,
    r = prefs.value.region,
    q = plain(search.value.trim()),
    all = [...own.value, ...STYLES],
    list = q
      ? all.filter((s) => plain(s.fr + ' ' + s.ar + ' ' + s.about).includes(q))
      : r === 'favoris'
        ? all.filter((s) => favs.value.includes(s.id))
        : all.filter((s) => s.region === (r as Region)),
    count = (id: string) => all.filter((s) => s.region === id).length;
  return (
    <div class="page">
      <div class="chips scroll">
        {REGIONS.map((x) => (
          <Btn
            key={x.id}
            on={!q && r === x.id}
            onClick={() => {
              search.value = '';
              setPrefs({ region: x.id });
            }}
          >
            {x.fr} <small>{count(x.id)}</small>
          </Btn>
        ))}
        <Btn
          on={!q && r === 'favoris'}
          onClick={() => {
            search.value = '';
            setPrefs({ region: 'favoris' });
          }}
        >
          Favoris
        </Btn>
      </div>
      <div class="tools">
        <label class="field grow">
          <span class="vh">Chercher un rythme</span>
          <input type="search" placeholder="Chercher un rythme" value={search.value} onInput={(e) => (search.value = e.currentTarget.value)} />
        </label>
        <Btn onClick={copy(STYLES.find((s) => s.id === 'maqsum')!)}>
          <Icon n="plus" /> Créer
        </Btn>
      </div>
      {list.length === 0 && (
        <p class="empty">
          {q
            ? 'Aucun rythme ne porte ce nom.'
            : r === 'perso'
              ? 'Vos rythmes apparaîtront ici. Touchez Créer, ou « Modifier une copie » sous un rythme existant.'
              : 'Touchez l’étoile d’un rythme pour le retrouver ici.'}
        </p>
      )}
      <ul class="list">
        {list.map((s) => (
          <li key={s.id} class={cx(cur.id === s.id && 'on')}>
            <button type="button" class="row style-row" onClick={() => pickStyle(s.id)}>
              <Rosace size={44} still={s} />
              <span class="grow">
                <b>
                  {s.fr}
                  <Ar>{s.ar}</Ar>
                </b>
                <small>
                  {s.meter}, {s.bpm[2]} bpm{s.src === 'oreille' ? ', à valider à l’oreille' : ''}
                </small>
              </span>
            </button>
            <button
              type="button"
              class={cx('fav', favs.value.includes(s.id) && 'on')}
              aria-pressed={favs.value.includes(s.id)}
              aria-label={'Favori : ' + s.fr}
              onClick={() => toggleFav(s.id)}
            >
              <Icon n="star" fill={favs.value.includes(s.id)} />
            </button>
            {cur.id === s.id && <Chosen s={s} />}
          </li>
        ))}
      </ul>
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

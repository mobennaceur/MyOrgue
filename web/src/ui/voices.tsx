/* Page Clavier : quatre voix superposables, partage, accords, toucher. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import { SOLFEGE } from '../music/maqam.ts';
import { FAMILIES, voice, VOICES } from '../music/voices.ts';
import { volOf } from '../state/panel.ts';
import type { PartId } from '../state/panel.ts';
import { edit, favs, panel, pickVoice, prefs, say, setPart, setPrefs, sheet, style, toggleFav } from '../state/store.ts';
import { Ar, Btn, cx, Icon, Seg, Slider, Stepper, Switch } from './bits.tsx';
import { catchKey } from './keys.tsx';
export const PART_NAMES: Record<PartId, string> = { main: 'Voix principale', dual: 'Deuxième voix', layer: 'Troisième voix', left: 'Main gauche' };
const oct = (n: number) => (n > 0 ? '+' : '') + n,
  pct = (v: number) => Math.round(v * 100) + ' %';
function PartRow({ k }: { k: PartId }) {
  const p = panel.value,
    q = p.parts[k],
    v = voice(q.v),
    set = (x: object) => setPart(k, x);
  return (
    <div class={cx('part', q.on && 'on')}>
      <button type="button" class="led" role="switch" aria-checked={q.on} aria-label={PART_NAMES[k]} onClick={() => set({ on: !q.on })} />
      <button type="button" class="part-name" onClick={() => (sheet.value = 'voice:' + k)}>
        <small>{PART_NAMES[k]}</small>
        <b>{v.fr}</b>
      </button>
      <Btn cls="icon-btn" label={'Régler le son : ' + v.fr} onClick={() => (sheet.value = 'sound:' + k)}>
        <Icon n="edit" />
      </Btn>
      <Slider label="Volume" value={volOf(p, style.value, k)} min={0} max={1} set={(x) => set({ vol: x })} show={pct} />
    </div>
  );
}
const learning = signal(false);
export function KeyboardPage() {
  const p = panel.value,
    pr = prefs.value,
    sp = p.split;
  return (
    <div class="page">
      <h2>Voix superposées</h2>
      {(['main', 'dual', 'layer', 'left'] as PartId[]).map((k) => (
        <PartRow k={k} key={k} />
      ))}
      <h2>Partage du clavier</h2>
      <Stepper
        label="Point de partage"
        value={SOLFEGE[sp % 12] + (Math.floor(sp / 12) - 2)}
        down={() =>
          edit((q) => {
            q.split = Math.max(37, q.split - 1);
          })
        }
        up={() =>
          edit((q) => {
            q.split = Math.min(90, q.split + 1);
          })
        }
      />
      <Btn
        on={learning.value}
        onClick={() => {
          learning.value = true;
          setPrefs({ dock: true, dockWide: true });
          say('Touchez la première note de la main droite.');
          catchKey((k) => {
            learning.value = false;
            edit((q) => {
              q.split = k;
            });
            say('Point de partage réglé');
          });
        }}
      >
        {learning.value ? 'Touchez une note du clavier' : 'Choisir sur le clavier'}
      </Btn>
      <Switch
        on={p.acmp}
        set={(v) =>
          edit((q) => {
            q.acmp = v;
          })
        }
        hint="La basse et les instruments suivent vos accords."
      >
        Accompagnement automatique
      </Switch>
      <Seg
        label="Zone des accords"
        value={p.chord}
        set={(v) =>
          edit((q) => {
            q.chord = v;
          })
        }
        options={[
          [1, 'Main gauche'],
          [2, 'Tout le clavier'],
          [0, 'Tonique fixe'],
        ]}
      />
      <Switch
        on={p.hold}
        set={(v) =>
          edit((q) => {
            q.hold = v;
          })
        }
        hint="L’accord continue quand vous relâchez les touches."
      >
        Tenir l’accord
      </Switch>
      <Switch
        on={p.splitOn}
        set={(v) =>
          edit((q) => {
            q.splitOn = v;
          })
        }
        hint="Une voix à gauche, une autre à droite, même sans accompagnement."
      >
        Partage permanent
      </Switch>
      <h2>Harmonie de l’accompagnement</h2>
      <Seg
        label="Harmonie"
        value={p.harm}
        set={(v) =>
          edit((q) => {
            q.harm = v;
          })
        }
        options={[
          [0, 'Modale'],
          [1, 'Bourdon'],
          [2, 'Occidentale'],
        ]}
      />
      <p class="note">
        {
          [
            'Suit le maqâm : une tierce au quart de ton est remplacée par une quinte à vide.',
            'Reste sur la tonique et le repos du maqâm, quels que soient vos accords.',
            'Joue l’accord exact, sans quart de ton. À réserver aux chansons modernes.',
          ][p.harm]
        }
      </p>
      <h2>Toucher</h2>
      <Switch on={pr.tapVel} set={(v) => setPrefs({ tapVel: v })} hint="Plus vous touchez bas sur la touche, plus la note est forte.">
        Vélocité selon l’endroit touché
      </Switch>
      <Slider
        label="Réponse à la force"
        value={p.vel}
        min={0.4}
        max={1.6}
        set={(v) =>
          edit((q) => {
            q.vel = v;
          })
        }
        show={(v) => (v < 0.7 ? 'Légère' : v > 1.15 ? 'Ferme' : 'Moyenne')}
        reset={0.8}
      />
      <Switch on={pr.glide} set={(v) => setPrefs({ glide: v })}>
        Glisser d’une touche à l’autre
      </Switch>
      <Stepper
        label="Étendue du pitch bend"
        value={p.bend + (p.bend > 1 ? ' demi-tons' : ' demi-ton')}
        down={() =>
          edit((q) => {
            q.bend = Math.max(1, q.bend - 1);
          })
        }
        up={() =>
          edit((q) => {
            q.bend = Math.min(12, q.bend + 1);
          })
        }
      />
      <h2>Affichage</h2>
      <Seg
        label="Touches visibles"
        value={pr.keys}
        set={(v) => setPrefs({ keys: v })}
        options={[
          [0, 'Auto'],
          [10, '17'],
          [14, '24'],
          [21, '36'],
          [36, '61'],
        ]}
      />
      <Seg
        label="Noms des notes"
        value={pr.labels}
        set={(v) => setPrefs({ labels: v })}
        options={[
          ['aucun', 'Sans nom'],
          ['do', 'Les do'],
          ['toutes', 'Toutes'],
        ]}
      />
      <Switch on={pr.ribbon} set={(v) => setPrefs({ ribbon: v })}>
        Manette et pédale à gauche des touches
      </Switch>
    </div>
  );
}
const family = signal<string>('oriental');
export function VoicePicker({ k }: { k: PartId }) {
  const p = panel.value,
    cur = p.parts[k].v,
    user = VOICES.some((v) => v.family === 'perso'),
    fams = FAMILIES.filter((f) => f.id !== 'rythme' && (f.id !== 'perso' || user)),
    f = family.value,
    list = VOICES.filter((v) => (f === 'favoris' ? favs.value.includes(v.id) : v.family === f));
  return (
    <>
      <div class="chips">
        {favs.value.length > 0 && (
          <Btn on={f === 'favoris'} onClick={() => (family.value = 'favoris')}>
            Favoris
          </Btn>
        )}
        {fams.map((x) => (
          <Btn key={x.id} on={f === x.id} onClick={() => (family.value = x.id)}>
            {x.fr}
          </Btn>
        ))}
      </div>
      <ul class="list two">
        {list.map((v) => (
          <li key={v.id} class={cx(cur === v.id && 'on')}>
            <button
              type="button"
              class="row"
              onClick={() => {
                pickVoice(k, v.id);
              }}
            >
              <b>
                {v.fr}
                {v.ar && <Ar>{v.ar}</Ar>}
              </b>
              <small>
                <em class={'o-' + v.origin.slice(0, 3)}>{v.origin}.</em> {v.about}
              </small>
              {H.loading.value.includes(v.id) && <small>Chargement…</small>}
            </button>
            <button
              type="button"
              class={cx('fav', favs.value.includes(v.id) && 'on')}
              aria-pressed={favs.value.includes(v.id)}
              aria-label={'Favori : ' + v.fr}
              onClick={() => toggleFav(v.id)}
            >
              <Icon n="star" fill={favs.value.includes(v.id)} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
const db = (v: number) => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' dB',
  bip = (v: number) => (v === 0 ? 'd’origine' : (v > 0 ? '+' : '') + Math.round(v * 100));
export function SoundEditor({ k }: { k: PartId }) {
  const p = panel.value,
    q = p.parts[k],
    v = voice(q.v),
    set = (x: object) => setPart(k, x);
  return (
    <div class="grid-ed">
      <p class="note wide">{v.about}</p>
      <Slider label="Volume" value={volOf(p, style.value, k)} min={0} max={1} set={(x) => set({ vol: x })} show={pct} />
      <Slider
        label="Panoramique"
        value={q.pan ?? 0}
        min={-1}
        max={1}
        set={(x) => set({ pan: x })}
        show={(x) => (Math.abs(x) < 0.03 ? 'Centre' : (x < 0 ? 'G ' : 'D ') + Math.round(Math.abs(x) * 100))}
        reset={0}
      />
      <Slider label="Attaque" value={q.atk} min={-1} max={1} set={(x) => set({ atk: x })} show={bip} reset={0} />
      <Slider label="Relâchement" value={q.rel} min={-1} max={1} set={(x) => set({ rel: x })} show={bip} reset={0} />
      <Slider label="Réverbération" value={q.rev ?? v.rev} min={0} max={1} set={(x) => set({ rev: x })} show={pct} reset={v.rev} />
      <Slider label="Chorus" value={q.cho ?? v.cho} min={0} max={1} set={(x) => set({ cho: x })} show={pct} reset={v.cho} />
      <Slider label="Écho" value={q.dly ?? v.dly} min={0} max={1} set={(x) => set({ dly: x })} show={pct} reset={v.dly} />
      <Slider
        label="Filtre"
        value={q.cut}
        min={-6}
        max={2}
        set={(x) => set({ cut: x })}
        show={(x) => (Math.abs(x) < 0.05 ? 'ouvert' : (x > 0 ? '+' : '') + x.toFixed(1).replace('.', ',') + ' oct.')}
        reset={0}
      />
      <Slider label="Résonance" value={q.reso} min={0} max={0.7} set={(x) => set({ reso: x })} show={pct} reset={0} />
      <Slider label="Vibrato" value={q.vib} min={0} max={3} set={(x) => set({ vib: x })} show={pct} reset={1} />
      <Slider
        label="Accord fin"
        value={q.det}
        min={-50}
        max={50}
        step={1}
        set={(x) => set({ det: x })}
        show={(x) => (x > 0 ? '+' : '') + x + ' cents'}
        reset={0}
      />
      <Slider label="Graves" value={q.low} min={-12} max={12} step={0.5} set={(x) => set({ low: x })} show={db} reset={0} />
      <Slider label="Médiums" value={q.mid} min={-12} max={12} step={0.5} set={(x) => set({ mid: x })} show={db} reset={0} />
      <Slider label="Aigus" value={q.high} min={-12} max={12} step={0.5} set={(x) => set({ high: x })} show={db} reset={0} />
      <Stepper label="Octave" value={oct(q.oct)} down={() => set({ oct: Math.max(-3, q.oct - 1) })} up={() => set({ oct: Math.min(3, q.oct + 1) })} />
      <Switch on={q.scale} set={(x) => set({ scale: x })} hint="Coupé, cette voix reste au tempérament égal.">
        Suivre les quarts de ton
      </Switch>
      <Btn onClick={() => pickVoice(k, q.v)}>Revenir au son d’origine</Btn>
    </div>
  );
}

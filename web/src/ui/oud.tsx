/* Mode Oud : l'accompagnement tourne seul pendant que vous jouez. */
import { useEffect } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { ask, isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { MAQAMS, noteName, SOLFEGE, tonicName, tune } from '../music/maqam.ts';
import { compile } from '../music/compile.ts';
import { chartOf } from '../music/pieces.ts';
import { styleById } from '../music/styles/index.ts';
import { clean } from '../state/files.ts';
import { bounce, midiBlob, midiOf } from '../state/record.ts';
import {
  cents,
  edit,
  go,
  maqam,
  oud,
  oudApply,
  oudEnter,
  oudIntensity,
  oudLeave,
  oudPath,
  oudStart,
  own,
  page,
  panel,
  pickStyle,
  setMaqam,
  setOud,
  setTonic,
  stop,
  style,
  tap,
  tempo,
} from '../state/store.ts';
import { Ar, Btn, cx, Icon, Pad, Seg, Slider, Stepper, Switch } from './bits.tsx';
import { saveOut } from './styles.tsx';
const PICKS = ['wahda', 'wahda_kebira', 'maqsum', 'masmoudi', 'eg_samai', 'baladi', 'malfouf', 'ayoub', 'sawt', 'samri', 'tn_btayhi', 'ly_trabelsi'],
  ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'],
  PARTS = [
    ['bass', 'Basse'],
    ['pads', 'Nappes'],
    ['strings', 'Cordes orientales'],
    ['chords', 'Harmonie'],
    ['oud', 'Second oud'],
    ['lead', 'Contrechant'],
  ] as const,
  INTENSITY = ['Murmure', 'Calme', 'Présent', 'Ample', 'Plein orchestre'];
let lock: { release(): Promise<void> } | null = null;
const awake = async (on: boolean) => {
  try {
    if (isApp()) return void (await ask('awake', on));
    if (on && !lock) lock = await (navigator as any).wakeLock?.request('screen');
    else if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    lock = null;
  }
};
export function OudPage() {
  const p = panel.value,
    o = oud.value,
    m = maqam.value,
    s = style.value,
    on = H.playing.value,
    t = tune(m, p.tonic, p.sys),
    path = [...oudPath.value].map(Number),
    pos = on && !o.follow ? (H.chartPos.value - 1 + path.length * 12) % path.length : -1,
    deg = H.degree.value,
    name = (d: number) => noteName((p.tonic + t.deg[d]) % 12, p.scale ? cents.value[(p.tonic + t.deg[d]) % 12] : 0);
  useEffect(() => {
    void awake(on);
  }, [on]);
  useEffect(() => {
    oudEnter();
    return () => {
      void awake(false);
      if (!H.playing.peek()) oudLeave();
    };
  }, []);
  const setPath = (i: number) => {
      const a = [...path];
      a[i] = (a[i] % 7) + 1;
      setOud({ path: a.join('') });
    },
    out = (as: 'mid' | 'wav') => async () => {
      const roots = oudPath.value,
        n = 2,
        plan = [
          { name: 'Couplet' as const, sec: 'ABCD'[p.variation - 1] as 'A', roots: roots.repeat(n) },
          { name: 'Final' as const, sec: 'E' as const, roots: '1'.repeat(compile(s).bars[10] || 1) },
        ],
        r = await bounce(
          as === 'mid' ? 'Écriture du MIDI' : 'Écriture du son',
          [{ s, bpm: p.bpm }],
          chartOf({ plan }, 0),
          ((roots.length * n + 4) * s.num * 60) / p.bpm,
        );
      return as === 'wav' ? r.wav : midiBlob(midiOf(r.notes, r.p, s, `Accompagnement ${m.fr}`));
    };
  return (
    <div class="page oud-page">
      <div class="oud-top">
        <Pad
          cls="oud-go"
          tone="jade"
          on={on}
          tap={() => (on ? stop() : oudStart())}
          label={on ? 'Arrêter l’accompagnement' : 'Lancer l’accompagnement'}
        >
          <Icon n={on ? 'stop' : 'play'} fill />
          <span>{on ? 'Arrêter' : 'Accompagner mon oud'}</span>
        </Pad>
        <div class="appui">
          <small>{on ? (o.follow ? 'Accord joué' : 'Appui actuel') : 'Maqâm'}</small>
          <b>{on && deg >= 0 ? name(deg) : m.fr}</b>
          <span>{on && deg >= 0 ? 'degré ' + ROMAN[deg] : 'sur ' + tonicName(m, p.tonic)}</span>
        </div>
        <Pad
          cls="oud-end"
          tone="grenat"
          on={on && H.section.value === O.SEC_ENDING}
          blink={on && H.next.value === O.SEC_ENDING}
          off={!on}
          tap={() => go(O.SEC_ENDING)}
        >
          Conclure
        </Pad>
      </div>
      <h2>Percussions</h2>
      <Seg
        label="Percussions"
        value={p.perc}
        set={(v) =>
          edit((q) => {
            q.perc = v;
          })
        }
        options={[
          [0, 'Sans'],
          [1, 'Légères'],
          [2, 'Complètes'],
        ]}
      />
      <h2>Intensité</h2>
      <div class="intensity" role="group" aria-label="Intensité">
        {INTENSITY.map((n, i) => (
          <button
            type="button"
            key={n}
            class={cx(o.intensity === i + 1 && 'on', o.intensity > i && 'under')}
            aria-pressed={o.intensity === i + 1}
            onClick={() => oudIntensity(i + 1)}
          >
            <i style={{ height: 8 + i * 7 + 'px' }} />
            {n}
          </button>
        ))}
      </div>
      <h2>Instruments</h2>
      <div class="chips">
        {PARTS.map(([k, n]) => (
          <Btn key={k} on={o.parts[k]} onClick={() => setOud({ parts: { ...o.parts, [k]: !o.parts[k] } })}>
            {n}
          </Btn>
        ))}
        <Btn
          on={p.drone}
          onClick={() => {
            edit((q) => {
              q.drone = !q.drone;
            });
            oudApply();
          }}
        >
          Bourdon
        </Btn>
      </div>
      {p.drone && (
        <Slider
          label="Volume du bourdon"
          value={p.droneVol}
          min={0.1}
          max={1}
          set={(v) =>
            edit((q) => {
              q.droneVol = v;
            })
          }
          show={(v) => Math.round(v * 100) + ' %'}
        />
      )}
      <h2>Tempo et tonalité</h2>
      <div class="steppers two">
        <Stepper
          label="Tempo"
          value={String(p.bpm)}
          down={() => tempo(panel.peek().bpm - 1)}
          up={() => tempo(panel.peek().bpm + 1)}
          tap={tap}
          tapLabel="Taper le tempo"
        />
        <Stepper
          label="Tonique"
          value={SOLFEGE[p.tonic] + (m.half ? ' ½♭' : '')}
          down={() => setTonic(p.tonic + 11)}
          up={() => setTonic(p.tonic + 1)}
        />
      </div>
      <h2>Maqâm</h2>
      <div class="chips scroll">
        {MAQAMS.map((x) => (
          <Btn
            key={x.id}
            on={x.id === m.id}
            onClick={() => {
              setMaqam(x.id);
              setOud({ path: '' });
            }}
          >
            {x.fr}
          </Btn>
        ))}
      </div>
      <h2>Rythme</h2>
      <div class="chips scroll">
        {[...new Set([s.id, ...PICKS])].map((id) => {
          const x = id === s.id ? s : styleById(id, own.value);
          return (
            <Btn
              key={id}
              on={id === s.id}
              onClick={() => {
                pickStyle(id);
                oudApply();
              }}
            >
              {x.fr}
            </Btn>
          );
        })}
        <Btn onClick={() => (page.value = 'styles')}>Tous les rythmes</Btn>
      </div>
      <h2>Parcours</h2>
      <Switch
        on={o.follow}
        set={(v) => setOud({ follow: v })}
        hint="La basse et l’harmonie suivent les accords joués à gauche du clavier, ou sur un clavier MIDI."
      >
        Suivre mes accords
      </Switch>
      {!o.follow && (
        <>
          <div class="path" role="group" aria-label="Degré d’appui de chaque mesure">
            {path.map((d, i) => (
              <button
                type="button"
                key={i}
                class={cx(pos === i && 'now', d === 1 && 'home')}
                aria-label={`Mesure ${i + 1}, degré ${d}, ${name(d - 1)}`}
                onClick={() => setPath(i)}
              >
                <b>{name(d - 1)}</b>
                <small>{ROMAN[d - 1]}</small>
              </button>
            ))}
          </div>
          <p class="note">
            Une case par mesure. Touchez-la pour changer l’appui. Ce parcours est celui habituel du maqâm {m.fr}, il tourne en boucle.
          </p>
          <div class="chips">
            {o.path && <Btn onClick={() => setOud({ path: '' })}>Parcours habituel</Btn>}
            <Btn off={path.length <= 4} onClick={() => setOud({ path: path.slice(0, -4).join('') })}>
              4 mesures de moins
            </Btn>
            <Btn off={path.length >= 32} onClick={() => setOud({ path: [...path, 1, 1, 1, 1].join('') })}>
              4 mesures de plus
            </Btn>
          </div>
        </>
      )}
      <Switch on={o.grow} set={(v) => setOud({ grow: v })} hint="À chaque tour, l’orchestre monte de A vers D, puis redescend.">
        Faire évoluer tout seul
      </Switch>
      <Switch on={o.intro} set={(v) => setOud({ intro: v })}>
        Commencer par une introduction
      </Switch>
      <h2>Emporter cet accompagnement</h2>
      <div class="chips">
        <Btn onClick={() => void saveOut(clean(`${m.fr} ${s.fr} ${p.bpm}`) + '.wav', out('wav'))}>
          <Icon n="share" /> WAV, deux tours
        </Btn>
        <Btn onClick={() => void saveOut(clean(`${m.fr} ${s.fr} ${p.bpm}`) + '.mid', out('mid'))}>
          <Icon n="share" /> MIDI, deux tours
        </Btn>
      </div>
      <p class="note">
        <Ar>{m.ar}</Ar> L’écran reste allumé pendant l’accompagnement, quand iOS l’autorise.
      </p>
    </div>
  );
}

/* Table de mixage : dix pistes d'accompagnement, quatre voix du clavier, sortie générale. */
import { useEffect, useRef } from 'preact/hooks';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { TRACKS, type Track } from '../music/compile.ts';
import { LEVEL, PART } from '../music/panel.ts';
import { FAMILIES, voice, VOICES } from '../music/voices.ts';
import { panOf, PARTS, type PartId, soundOf, trackState, trackVoice, volOf } from '../state/panel.ts';
import { edit, panel, setPart, setTrack, sheet, style } from '../state/store.ts';
import { Btn, cx, Fader, Pad, Slider, Switch } from './bits.tsx';
import { PART_NAMES } from './voices.tsx';
export const TRACK_NAMES: Record<Track, string> = {
  drums: 'Batterie',
  perc: 'Percus.',
  bass: 'Basse',
  oud: 'Oud',
  strings: 'Cordes',
  pads: 'Nappes',
  lead: 'Mélodie',
  chords: 'Accords',
  piano: 'Piano',
  back: 'Fond',
};
const SHORT: Record<PartId, string> = { main: 'Main 1', dual: 'Main 2', layer: 'Main 3', left: 'Gauche' };
const MIXES: [string, string, Partial<Record<Track, number>>, Partial<Record<Track, number>>][] = [
  [
    'Tarab classique',
    'Cordes et qanun devant, batterie coupée',
    { drums: 0.3, perc: 0.59, bass: 0.61, oud: 0.59, strings: 0.68, chords: 0.59, pads: 0.34, lead: 0.58, piano: 0.34, back: 0.38 },
    { strings: 0.42, chords: 0.34, oud: 0.24, lead: 0.36 },
  ],
  [
    'Takht intime',
    'Petit ensemble, proche',
    { drums: 0, perc: 0.53, bass: 0.51, oud: 0.65, strings: 0.38, chords: 0.59, pads: 0, lead: 0.56, piano: 0, back: 0.26 },
    { oud: 0.12, chords: 0.16, lead: 0.2, strings: 0.2 },
  ],
  [
    'Mariage',
    'Percussions et basse en avant',
    { drums: 0.73, perc: 0.78, bass: 0.73, oud: 0.47, strings: 0.51, chords: 0.56, pads: 0.3, lead: 0.63, piano: 0.47, back: 0.3 },
    {},
  ],
  [
    'Khaliji',
    'Mains et tar, cordes larges',
    { drums: 0.61, perc: 0.77, bass: 0.66, oud: 0.53, strings: 0.61, chords: 0.49, pads: 0.42, lead: 0.51, piano: 0.42, back: 0.34 },
    { strings: 0.4, perc: 0.16 },
  ],
  [
    'Chanteur devant',
    'Milieu dégagé pour la voix',
    { drums: 0.56, perc: 0.56, bass: 0.59, oud: 0.38, strings: 0.42, chords: 0.37, pads: 0.36, lead: 0.31, piano: 0.34, back: 0.32 },
    {},
  ],
  [
    'Oud devant',
    'Place libre pour l’oud',
    { drums: 0.42, perc: 0.53, bass: 0.58, oud: 0, strings: 0.44, chords: 0.31, pads: 0.42, lead: 0.26, piano: 0.26, back: 0.42 },
    { pads: 0.5, strings: 0.45 },
  ],
];
function Meter({ ch, node }: { ch: number; node: { current: HTMLElement | null } }) {
  useEffect(() => {
    let f = 0;
    const loop = () => {
      const v = H.raw[O.ST_CH + ch],
        d = Math.max(0, Math.min(1, (20 * Math.log10(v + 1e-5) + 48) / 48));
      if (node.current) node.current.style.transform = `scaleY(${d})`;
      f = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(f);
  }, [ch]);
  return null;
}
function Strip({ k }: { k: Track | PartId }) {
  const p = panel.value,
    s = style.value,
    track = k in p.tracks,
    meter = useRef<HTMLElement>(null),
    t = p.tracks[k as Track],
    q = p.parts[k as PartId],
    v = voice(track ? trackVoice(p, s, k as Track) : q.v),
    vol = volOf(p, s, k),
    set = (x: object) => (track ? setTrack(k as Track, x) : setPart(k as PartId, x));
  return (
    <div class={cx('strip', !track && 'mine', (track ? t.mute : !q.on) && 'muted')}>
      <button
        type="button"
        class="strip-name"
        onClick={() => (sheet.value = track ? 'track:' + k : 'sound:' + k)}
        aria-label={'Régler ' + (track ? TRACK_NAMES[k as Track] : PART_NAMES[k as PartId])}
      >
        <b>{track ? TRACK_NAMES[k as Track] : SHORT[k as PartId]}</b>
        <small>{v.fr}</small>
      </button>
      <Fader
        value={vol}
        set={(x) => set({ vol: x })}
        label={'Volume ' + (track ? TRACK_NAMES[k as Track] : PART_NAMES[k as PartId])}
        meter={meter}
        reset={LEVEL[k]}
      />
      <Meter ch={PART[k]} node={meter} />
      <output>{Math.round(vol * 100)}</output>
      {track ? (
        <div class="ms">
          <Pad on={t.mute} tone="grenat" tap={() => set({ mute: !t.mute })} label={'Couper ' + TRACK_NAMES[k as Track]}>
            M
          </Pad>
          <Pad on={t.solo} tap={() => set({ solo: !t.solo })} label={'Solo ' + TRACK_NAMES[k as Track]}>
            S
          </Pad>
        </div>
      ) : (
        <div class="ms">
          <Pad cls="wide" on={q.on} tap={() => set({ on: !q.on })} label={PART_NAMES[k as PartId]}>
            {q.on ? 'Active' : 'Muette'}
          </Pad>
        </div>
      )}
    </div>
  );
}
export function MixerPage() {
  const p = panel.value;
  return (
    <div class="page mixer-page">
      <div class="strips">
        {TRACKS.map((k) => (
          <Strip k={k} key={k} />
        ))}
        {PARTS.map((k) => (
          <Strip k={k} key={k} />
        ))}
        <div class="strip out">
          <span class="strip-name">
            <b>Rythme</b>
            <small>Ensemble</small>
          </span>
          <Fader
            value={p.acc / 1.4}
            set={(v) =>
              edit((q) => {
                q.acc = v * 1.4;
              })
            }
            label="Volume de l’accompagnement"
            reset={1 / 1.4}
          />
          <output>{Math.round(p.acc * 100)}</output>
          <div class="ms">
            <Pad
              cls="wide"
              on={p.perc > 0}
              tap={() =>
                edit((q) => {
                  q.perc = q.perc ? 0 : 2;
                })
              }
              label="Percussions"
            >
              Perc.
            </Pad>
          </div>
        </div>
        <div class="strip out">
          <span class="strip-name">
            <b>Sortie</b>
            <small>Générale</small>
          </span>
          <Fader
            value={p.master / 1.4}
            set={(v) =>
              edit((q) => {
                q.master = v * 1.4;
              })
            }
            label="Volume général"
            reset={1 / 1.4}
          />
          <output>{Math.round(p.master * 100)}</output>
          <div class="ms">
            <Pad cls="wide" tap={() => (sheet.value = 'effects')}>
              Effets
            </Pad>
          </div>
        </div>
      </div>
      <h2>Mixages prêts</h2>
      <ul class="list two">
        {MIXES.map(([n, about, vol, rev]) => (
          <li key={n}>
            <button
              type="button"
              class="row"
              onClick={() =>
                edit((q) => {
                  for (const t of TRACKS) q.tracks[t] = { ...q.tracks[t], vol: vol[t] ?? null, rev: rev[t] ?? null, mute: false, solo: false };
                })
              }
            >
              <b>{n}</b>
              <small>{about}</small>
            </button>
          </li>
        ))}
      </ul>
      <div class="chips">
        <Btn
          onClick={() =>
            edit((q) => {
              for (const t of TRACKS) q.tracks[t] = trackState();
            })
          }
        >
          Revenir au mixage du rythme
        </Btn>
      </div>
      <Switch
        on={p.keepMix}
        set={(v) =>
          edit((q) => {
            q.keepMix = v;
          })
        }
        hint="Sinon, chaque rythme arrive avec ses propres instruments et volumes."
      >
        Garder ce mixage en changeant de rythme
      </Switch>
    </div>
  );
}
const pct = (v: number) => Math.round(v * 100) + ' %',
  db = (v: number) => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' dB';
export function TrackEditor({ k }: { k: Track }) {
  const p = panel.value,
    s = style.value,
    t = soundOf(p, k),
    v = voice(trackVoice(p, s, k)),
    set = (x: object) => setTrack(k, x),
    drum = k === 'drums' || k === 'perc';
  return (
    <div class="grid-ed">
      <h3 class="wide">
        {TRACK_NAMES[k]} : {v.fr}
      </h3>
      <Slider label="Volume" value={volOf(p, s, k)} min={0} max={1} set={(x) => set({ vol: x })} show={pct} />
      <Slider
        label="Panoramique"
        value={panOf(p, k)}
        min={-1}
        max={1}
        set={(x) => set({ pan: x })}
        show={(x) => (Math.abs(x) < 0.03 ? 'Centre' : (x < 0 ? 'G ' : 'D ') + Math.round(Math.abs(x) * 100))}
        reset={0}
      />
      <Slider label="Réverbération" value={t.rev ?? v.rev} min={0} max={1} set={(x) => set({ rev: x })} show={pct} reset={v.rev} />
      <Slider label="Chorus" value={t.cho ?? v.cho} min={0} max={1} set={(x) => set({ cho: x })} show={pct} reset={v.cho} />
      <Slider label="Écho" value={t.dly ?? v.dly} min={0} max={1} set={(x) => set({ dly: x })} show={pct} reset={v.dly} />
      <Slider label="Graves" value={t.low} min={-12} max={12} step={0.5} set={(x) => set({ low: x })} show={db} reset={0} />
      <Slider label="Médiums" value={t.mid} min={-12} max={12} step={0.5} set={(x) => set({ mid: x })} show={db} reset={0} />
      <Slider label="Aigus" value={t.high} min={-12} max={12} step={0.5} set={(x) => set({ high: x })} show={db} reset={0} />
      {!drum && (
        <div class="wide">
          <h3>Changer d’instrument</h3>
          {FAMILIES.filter((f) => f.id !== 'rythme').map((f) => {
            const l = VOICES.filter((x) => x.family === f.id);
            return l.length ? (
              <div class="chips" key={f.id}>
                {l.map((x) => (
                  <Btn key={x.id} on={x.id === v.id} onClick={() => set({ v: x.id })}>
                    {x.fr}
                  </Btn>
                ))}
              </div>
            ) : null;
          })}
          <Btn onClick={() => set({ v: null })}>Instrument du rythme</Btn>
        </div>
      )}
    </div>
  );
}

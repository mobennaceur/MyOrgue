/* Table de mixage : les pistes du rythme, les quatre voix du clavier, la sortie générale. */
import { useEffect, useRef } from 'preact/hooks';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { TRACKS, type Track } from '../music/compile.ts';
import { LEVEL, PART, pistesDe, ROLES, trackLevel } from '../music/panel.ts';
import { FAMILIES, voice, VOICES } from '../music/voices.ts';
import { panOf, PARTS, type PartId, soundOf, trackState, trackVoice, volOf } from '../state/panel.ts';
import { edit, panel, setPart, setTrack, sheet, style } from '../state/store.ts';
import { Btn, cx, Fader, Pad, Slider, Switch } from './bits.tsx';
import { PART_NAMES } from './voices.tsx';
/** De la rythmique aux phrases, comme sur l'écran de jeu. */
const ORDRE: Track[] = ['drums', 'perc', 'bass', 'chords', 'piano', 'oud', 'strings', 'lead', 'pads', 'back'];
const SHORT: Record<PartId, string> = { main: 'Main 1', dual: 'Main 2', layer: 'Main 3', left: 'Gauche' };
/** Écarts en dB par rapport à l'équilibre propre au rythme ; `null` coupe la piste. */
const MIXES: [nom: string, effet: string, vol: Partial<Record<Track, number | null>>, rev?: Partial<Record<Track, number>>][] = [
  ['Tarab', 'Cordes et vents devant, batterie en retrait', { drums: -9, piano: -3, oud: 1, strings: 3, lead: 2 }, { strings: 0.28, lead: 0.26 }],
  ['Petit ensemble', 'Proche et sec, sans batterie', { drums: null, perc: -2, bass: -2, piano: -3, oud: 2, strings: -3 }, { oud: 0.05, strings: 0.08, lead: 0.1, chords: 0.05 }],
  ['Mariage', 'Percussions et basse en avant', { drums: 2, perc: 3, bass: 2, oud: -1, strings: -1, chords: -1, piano: -1 }],
  ['Percussions seules devant', 'Peau et mains, instruments en retrait', { perc: 3, drums: -2, oud: -4, strings: -5, lead: -4, chords: -5, piano: -5 }],
  ['Chanteur devant', 'Milieu dégagé pour la voix', { oud: -4, strings: -4, lead: -7, chords: -3, piano: -4 }],
  ['Oud devant', 'Place libre pour l’oud', { drums: -4, perc: -2, oud: null, strings: -2, lead: -6, chords: -4, piano: -4 }],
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
        aria-label={'Régler ' + (track ? ROLES[k as Track] : PART_NAMES[k as PartId])}
      >
        <b>{track ? ROLES[k as Track].replace('ussions', 'us.') : SHORT[k as PartId]}</b>
        <small>{v.fr}</small>
      </button>
      <Fader
        value={vol}
        set={(x) => set({ vol: x })}
        label={'Volume ' + (track ? ROLES[k as Track] : PART_NAMES[k as PartId])}
        meter={meter}
        reset={track ? trackLevel(s, k as Track) : LEVEL[k]}
      />
      <Meter ch={PART[k]} node={meter} />
      <output>{Math.round(vol * 100)}</output>
      {track ? (
        <div class="ms">
          <Pad on={t.mute} tone="grenat" tap={() => set({ mute: !t.mute })} label={'Couper ' + ROLES[k as Track]}>
            M
          </Pad>
          <Pad on={t.solo} tap={() => set({ solo: !t.solo })} label={'Solo ' + ROLES[k as Track]}>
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
  const p = panel.value,
    s = style.value,
    // les pistes que ce rythme n'emploie pas n'ont rien à régler
    used = pistesDe(s);
  return (
    <div class="page mixer-page">
      <div class="strips">
        {ORDRE.filter((k) => used.includes(k) || (k === 'back' && p.drone)).map((k) => (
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
                  for (const t of TRACKS) {
                    const v = vol[t];
                    q.tracks[t] = {
                      ...q.tracks[t],
                      vol: v ? Math.min(1, trackLevel(s, t) * 10 ** (v / 20)) : null,
                      rev: rev?.[t] ?? null,
                      mute: v === null,
                      solo: false,
                    };
                  }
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
        {ROLES[k]} : {v.fr}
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

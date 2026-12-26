import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { recording, recSeconds, startRec, stopRec } from '../state/record.ts';
import { duration } from '../state/files.ts';
import { edit, go, page, panel, piece, playStop, sheet, syncStart, tap, tempo } from '../state/store.ts';
import { cx, Icon, Pad, Stepper } from './bits.tsx';
const fill = (s: number) => s >= O.SEC_FILL_A && s <= O.SEC_FILL_D;
export function Variations() {
  const on = H.playing.value,
    s = on ? (fill(H.section.value) || H.section.value === O.SEC_BREAK ? -1 : H.section.value) : panel.value.variation,
    n = on ? H.next.value : -1;
  return (
    <>
      {'ABCD'.split('').map((c, i) => (
        <Pad key={c} cls="var" on={s === i + 1} blink={n === i + 1 && s !== i + 1} tap={() => go(i + 1)} label={'Variation ' + c}>
          {c}
        </Pad>
      ))}
    </>
  );
}
export function StartStop() {
  const on = H.playing.value || H.counting.value > 0;
  return (
    <Pad cls="start" tone="jade" on={on} tap={playStop} label={on ? 'Arrêt' : 'Départ'}>
      <Icon n={on ? 'stop' : 'play'} fill />
      <span>{on ? 'Arrêt' : 'Départ'}</span>
    </Pad>
  );
}
export function Transport() {
  const on = H.playing.value,
    s = H.section.value,
    n = H.next.value;
  return (
    <div class="transport" role="group" aria-label="Arrangeur">
      <Pad cls="t-intro" on={on && s === O.SEC_INTRO} blink={n === O.SEC_INTRO} tap={() => go(O.SEC_INTRO)}>
        Intro
      </Pad>
      <div class="vars">
        <Variations />
      </div>
      <Pad
        cls="t-end"
        tone="grenat"
        on={on && s === O.SEC_ENDING}
        blink={on && n === O.SEC_ENDING}
        tap={() => go(O.SEC_ENDING)}
        label="Ending, fin du morceau"
      >
        Fin
      </Pad>
      <Pad cls="t-sync" on={H.sync.value} blink={H.sync.value} tap={syncStart} label="Sync start, départ synchronisé">
        Synchro
      </Pad>
      <StartStop />
      <Pad cls="t-fill" on={on && fill(s)} tap={() => go(O.SEC_FILL_A)} label="Fill in, relance">
        Relance
      </Pad>
      <Pad cls="t-break" on={on && s === O.SEC_BREAK} tap={() => go(O.SEC_BREAK)}>
        Break
      </Pad>
    </div>
  );
}
export function Steppers() {
  const p = panel.value;
  return (
    <div class="steppers">
      <Stepper
        label="Tempo"
        value={String(p.bpm)}
        down={() => tempo(panel.peek().bpm - 1)}
        up={() => tempo(panel.peek().bpm + 1)}
        tap={tap}
        tapLabel="Taper le tempo"
      />
      <Stepper
        label="Transposition"
        short="Transp."
        value={(p.trans > 0 ? '+' : '') + p.trans}
        down={() =>
          edit((q) => {
            q.trans = Math.max(-12, q.trans - 1);
          })
        }
        up={() =>
          edit((q) => {
            q.trans = Math.min(12, q.trans + 1);
          })
        }
        tap={() =>
          edit((q) => {
            q.trans = 0;
          })
        }
        tapLabel="Remettre la transposition à zéro"
      />
      <Stepper
        label="Octave"
        value={(p.oct > 0 ? '+' : '') + p.oct}
        down={() =>
          edit((q) => {
            q.oct = Math.max(-2, q.oct - 1);
          })
        }
        up={() =>
          edit((q) => {
            q.oct = Math.min(2, q.oct + 1);
          })
        }
        tap={() =>
          edit((q) => {
            q.oct = 0;
          })
        }
        tapLabel="Remettre l’octave à zéro"
      />
    </div>
  );
}
export function Rec() {
  const on = recording.value;
  return (
    <Pad
      cls="rec-pad"
      tone="grenat"
      on={on}
      tap={() => (on ? void stopRec() : startRec())}
      label={on ? 'Arrêter l’enregistrement' : 'Enregistrer la performance'}
    >
      <i class="dot" />
      {on ? duration(recSeconds.value) : 'Rec'}
    </Pad>
  );
}
/** Rangée réduite, présente sur toutes les pages pour garder la main sur le rythme. */
export function MiniTransport() {
  const on = H.playing.value,
    s = H.section.value;
  return (
    <div class="mini" role="group" aria-label="Arrangeur">
      <Pad cls="start" tone="jade" on={on || H.counting.value > 0} tap={playStop} label={on ? 'Arrêt' : 'Départ'}>
        <Icon n={on ? 'stop' : 'play'} fill />
      </Pad>
      <Variations />
      <Pad on={on && fill(s)} tap={() => go(O.SEC_FILL_A)}>
        Relance
      </Pad>
      <Pad on={on && s === O.SEC_BREAK} tap={() => go(O.SEC_BREAK)}>
        Break
      </Pad>
      <Pad tone="grenat" on={on && s === O.SEC_ENDING} blink={on && H.next.value === O.SEC_ENDING} tap={() => go(O.SEC_ENDING)}>
        Fin
      </Pad>
    </div>
  );
}
export const open = (s: string) => () => {
  sheet.value = sheet.peek() === s ? '' : s;
};
export { cx, page, piece };

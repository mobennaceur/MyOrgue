/* Panneaux qui s'ouvrent au-dessus de la page sans cacher le clavier ni l'arrangeur. */
import { signal } from '@preact/signals';
import type { PartId } from '../state/panel.ts';
import type { Track } from '../music/compile.ts';
import { clearReg, edit, loadReg, panel, regBank, regLast, regs, saveReg, sheet } from '../state/store.ts';
import { Btn, cx, Icon, Pad, Seg, Slider } from './bits.tsx';
import { PART_NAMES, SoundEditor, VoicePicker } from './voices.tsx';
import { TrackEditor } from './mixer.tsx';
import { StyleEditor } from './editor.tsx';
import { PieceEditor } from './pieces.tsx';
import { Arrangeur, ChoixMaqam, ChoixRythme, Volumes } from './jouer.tsx';
import { FicheSheet } from './repertoire.tsx';
const pct = (v: number) => Math.round(v * 100) + ' %',
  db = (v: number) => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' dB';
export const REVERBS = [
    [0, 'Studio'],
    [1, 'Salle'],
    [2, 'Concert'],
    [3, 'Plaque'],
    [4, 'Mosquée'],
  ] as const,
  TIMES = [0.9, 1.4, 2.2, 1.8, 4.2];
const EQS: [string, number[]][] = [
  ['Neutre', [0, 0, 0, 0, 0]],
  ['Chaleur', [3, 2, 0, -1, -1]],
  ['Présence', [-1, -1, 1, 3, 2]],
  ['Petit haut-parleur', [-6, 3, 2, 2, 0]],
  ['Grande salle', [2, -2, -1, 2, 3]],
];
function Effects() {
  const f = panel.value.fx,
    set = (x: Partial<typeof f>) =>
      edit((p) => {
        p.fx = { ...p.fx, ...x };
      });
  return (
    <div class="grid-ed">
      <h3 class="wide">Réverbération</h3>
      <div class="wide">
        <Seg label="Type de réverbération" value={f.rev} set={(v) => set({ rev: v, revT: TIMES[v] })} options={REVERBS} />
      </div>
      <Slider label="Durée" value={f.revT} min={0.3} max={8} set={(v) => set({ revT: v })} show={(v) => v.toFixed(1).replace('.', ',') + ' s'} />
      <Slider label="Niveau" value={f.revL} min={0} max={2} set={(v) => set({ revL: v })} show={pct} reset={1} />
      <Slider label="Brillance" value={f.revTone} min={0} max={1} set={(v) => set({ revTone: v })} show={pct} />
      <h3 class="wide">Chorus et cabine tournante</h3>
      <Slider label="Vitesse" value={f.choR} min={0.1} max={4} set={(v) => set({ choR: v })} show={(v) => v.toFixed(1).replace('.', ',') + ' Hz'} />
      <Slider label="Profondeur" value={f.choD} min={0} max={1} set={(v) => set({ choD: v })} show={pct} />
      <Slider label="Niveau du chorus" value={f.choL} min={0} max={2} set={(v) => set({ choL: v })} show={pct} reset={1} />
      <Btn on={f.fast} onClick={() => set({ fast: !f.fast })}>
        Cabine rapide
      </Btn>
      <h3 class="wide">Écho</h3>
      <div class="wide">
        <Seg
          label="Durée de l’écho"
          value={f.dlyB}
          set={(v) => set({ dlyB: v })}
          options={[
            [0.5, 'Croche'],
            [0.75, 'Pointée'],
            [1, 'Noire'],
            [1.5, 'Noire pointée'],
            [2, 'Blanche'],
          ]}
        />
      </div>
      <Slider label="Répétitions" value={f.dlyF} min={0} max={0.85} set={(v) => set({ dlyF: v })} show={pct} />
      <Slider label="Niveau de l’écho" value={f.dlyL} min={0} max={2} set={(v) => set({ dlyL: v })} show={pct} reset={0.8} />
      <h3 class="wide">Égaliseur général</h3>
      <div class="chips wide">
        {EQS.map(([n, e]) => (
          <Btn key={n} on={e.join() === f.eq.join()} onClick={() => set({ eq: [...e] })}>
            {n}
          </Btn>
        ))}
      </div>
      {['70 Hz', '240 Hz', '1 kHz', '3,6 kHz', '9,5 kHz'].map((n, i) => (
        <Slider
          key={n}
          label={n}
          value={f.eq[i]}
          min={-12}
          max={12}
          step={0.5}
          set={(v) => set({ eq: f.eq.map((x, j) => (j === i ? v : x)) })}
          show={db}
          reset={0}
        />
      ))}
      <p class="note wide">Chaque son a son propre envoi vers ces effets : ouvrez le réglage du son, ou le mixage pour l’accompagnement.</p>
    </div>
  );
}
const saving = signal(false),
  naming = signal(false);
function Memory() {
  const b = regBank.value,
    last = regLast.value,
    r = regs.value;
  return (
    <div>
      <div class="mem-head">
        <Seg
          label="Banque"
          value={b}
          set={(v) => (regBank.value = v)}
          options={[
            [0, 'A'],
            [1, 'B'],
            [2, 'C'],
            [3, 'D'],
          ]}
        />
        <Pad tone="grenat" on={saving.value} blink={saving.value} tap={() => (saving.value = !saving.peek())}>
          Enregistrer
        </Pad>
      </div>
      <p class="note">
        {saving.value
          ? 'Choisissez la case où garder les réglages actuels.'
          : 'Une mémoire rappelle les sons, le rythme, le tempo, le maqâm, les effets et le mixage.'}
      </p>
      <div class="slots">
        {Array.from({ length: 8 }, (_, i) => {
          const n = b * 8 + i,
            x = r[n];
          return (
            <Pad
              key={n}
              cls="slot"
              on={last === n && !!x}
              blink={saving.value}
              tap={() => {
                if (saving.peek()) {
                  saveReg(n);
                  saving.value = false;
                } else loadReg(n);
              }}
              label={`Mémoire ${i + 1}, ${x?.name ?? 'vide'}`}
            >
              <b>{i + 1}</b>
              <span>{x?.name ?? 'Vide'}</span>
            </Pad>
          );
        })}
      </div>
      {last >= 0 && r[last] && (
        <div class="chips">
          {naming.value ? (
            <form
              class="inline"
              onSubmit={(e) => {
                e.preventDefault();
                const v = (e.currentTarget.elements.namedItem('n') as HTMLInputElement).value.trim();
                if (v) {
                  const a = [...regs.peek()];
                  a[last] = { ...a[last]!, name: v };
                  regs.value = a;
                }
                naming.value = false;
              }}
            >
              <label class="field">
                Nom de la mémoire
                <input name="n" defaultValue={r[last]!.name} maxLength={40} autoFocus />
              </label>
              <button class="btn on" type="submit">
                Renommer
              </button>
            </form>
          ) : (
            <>
              <Btn onClick={() => (naming.value = true)}>
                Renommer {'ABCD'[last >> 3]}
                {(last % 8) + 1}
              </Btn>
              <Btn
                onClick={() => {
                  clearReg(last);
                  regLast.value = -1;
                }}
              >
                Effacer {'ABCD'[last >> 3]}
                {(last % 8) + 1}
              </Btn>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export function Sheets() {
  const s = sheet.value;
  if (!s) return null;
  const [kind, arg] = s.split(':'),
    title =
      {
        voice: arg === 'main' ? 'Choisir un son' : PART_NAMES[arg as PartId],
        sound: 'Réglage du son',
        effects: 'Effets',
        memory: 'Mémoires',
        track: 'Piste',
        editor: 'Mon rythme',
        piece: 'Mon morceau',
        rythme: 'Choisir un rythme',
        maqam: 'Choisir un maqâm',
        arrangeur: 'Arrangeur',
        volumes: 'Volumes',
        fiche: 'Répertoire',
      }[kind] ?? '';
  return (
    <section class={cx('sheet', 'sh-' + kind)} aria-label={title}>
      <header>
        <h2>{title}</h2>
        {kind === 'voice' && (
          <Btn onClick={() => (sheet.value = 'sound:' + arg)}>
            <Icon n="edit" /> Régler ce son
          </Btn>
        )}
        {kind === 'sound' && <Btn onClick={() => (sheet.value = 'voice:' + arg)}>Changer de son</Btn>}
        <Btn cls="icon-btn" label="Fermer" onClick={() => (sheet.value = '')}>
          <Icon n="close" />
        </Btn>
      </header>
      <div class="sheet-in">
        {kind === 'voice' ? (
          <VoicePicker k={arg as PartId} />
        ) : kind === 'sound' ? (
          <SoundEditor k={arg as PartId} />
        ) : kind === 'effects' ? (
          <Effects />
        ) : kind === 'memory' ? (
          <Memory />
        ) : kind === 'track' ? (
          <TrackEditor k={arg as Track} />
        ) : kind === 'editor' ? (
          <StyleEditor id={arg} />
        ) : kind === 'piece' ? (
          <PieceEditor id={arg} />
        ) : kind === 'rythme' ? (
          <ChoixRythme />
        ) : kind === 'maqam' ? (
          <ChoixMaqam />
        ) : kind === 'arrangeur' ? (
          <Arrangeur />
        ) : kind === 'volumes' ? (
          <Volumes />
        ) : kind === 'fiche' ? (
          <FicheSheet id={arg} key={arg} />
        ) : null}
      </div>
    </section>
  );
}

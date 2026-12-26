import { voice } from '../music/voices.ts';
import { PIECES } from '../music/pieces.ts';
import { edit, oneTouch, oud, ownPieces, page, panel, regLast, sheet, style, piece } from '../state/store.ts';
import { Slider } from './bits.tsx';
import { Screen } from './screen.tsx';
import { Rec, Steppers, Transport } from './transport.tsx';
const Tile = (p: { name: string; value: string; on: () => void }) => (
  <button type="button" class="tile" onClick={p.on}>
    <small>{p.name}</small>
    <b>{p.value}</b>
  </button>
);
const pct = (v: number) => Math.round(v * 100) + ' %',
  INTENSITY = ['Murmure', 'Calme', 'Présent', 'Ample', 'Orchestre'],
  REV = ['Studio', 'Salle', 'Concert', 'Plaque', 'Mosquée'];
export function MainPage() {
  const p = panel.value,
    s = style.value;
  return (
    <div class="main">
      <Screen big />
      <div class="tiles">
        <Tile name="Rythme" value={s.fr} on={() => (page.value = 'styles')} />
        <Tile name="Voix" value={voice(p.parts.main.v).fr} on={() => (sheet.value = 'voice:main')} />
        <Tile name="Effets" value={REV[p.fx.rev] ?? 'Réglage'} on={() => (sheet.value = 'effects')} />
        <Tile
          name="Mémoires"
          value={regLast.value >= 0 ? 'ABCD'[regLast.value >> 3] + ((regLast.value % 8) + 1) : 'Choisir'}
          on={() => (sheet.value = 'memory')}
        />
        <Tile name="Mode Oud" value={INTENSITY[oud.value.intensity - 1]} on={() => (page.value = 'oud')} />
        <Tile name="Morceaux" value={piece.value?.artist ?? PIECES.length + ownPieces.value.length + ' titres'} on={() => (page.value = 'library')} />
      </div>
      <Transport />
      <Steppers />
      <div class="direct">
        <div class="ots" role="group" aria-label="One touch setting">
          {s.ots.map((v, i) => (
            <button type="button" key={v + i} class={p.parts.main.v === v ? 'on' : ''} onClick={() => oneTouch(i)}>
              <small>{i + 1}</small>
              {voice(v).fr}
            </button>
          ))}
        </div>
        <Rec />
      </div>
      <div class="master">
        <Slider
          label="Volume"
          value={p.master}
          min={0}
          max={1.4}
          set={(v) =>
            edit((q) => {
              q.master = v;
            })
          }
          show={pct}
          reset={1}
        />
        <Slider
          label="Rythme"
          value={p.acc}
          min={0}
          max={1.4}
          set={(v) =>
            edit((q) => {
              q.acc = v;
            })
          }
          show={pct}
          reset={1}
        />
      </div>
    </div>
  );
}

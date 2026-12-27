/* Éditeur de rythmes : une ligne par percussion, une case par pas. Chaque retouche est jouée aussitôt. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { compile, KITS, linesOf, type Sec, type Style } from '../music/compile.ts';
import { styleVoices } from '../music/panel.ts';
import { voice } from '../music/voices.ts';
import { go, own, panel, pickStyle, say, sheet } from '../state/store.ts';
import { Btn, cx, Icon, Seg, Stepper } from './bits.tsx';
const SECS: [Sec, string, number][] = [
  ['I', 'Intro 1', O.SEC_INTRO],
  ['I2', 'Intro 2', O.SEC_INTRO2],
  ['I3', 'Intro 3', O.SEC_INTRO3],
  ['A', 'A', O.SEC_A],
  ['B', 'B', O.SEC_B],
  ['C', 'C', O.SEC_C],
  ['D', 'D', O.SEC_D],
  ['F', 'Relance A', O.SEC_FILL_A],
  ['F2', 'Relance B', O.SEC_FILL_B],
  ['F3', 'Relance C', O.SEC_FILL_C],
  ['F4', 'Relance D', O.SEC_FILL_D],
  ['K', 'Break', O.SEC_BREAK],
  ['E', 'Fin 1', O.SEC_ENDING],
  ['E2', 'Fin 2', O.SEC_ENDING2],
  ['E3', 'Fin 3', O.SEC_ENDING3],
];
const METERS: [string, number, number, number][] = [
  ['4/4', 4, 480, 16],
  ['2/4', 2, 480, 8],
  ['3/4', 3, 480, 12],
  ['6/8', 2, 720, 6],
  ['12/8', 4, 720, 12],
  ['5/4', 5, 480, 20],
  ['6/4', 6, 480, 12],
  ['7/8', 7, 240, 14],
  ['8/4', 8, 480, 16],
  ['10/8', 10, 240, 10],
];
const sec = signal<Sec>('A'),
  TONES = ['.', '1', '4', '5', '7', '8'];
const NAMES: Record<string, string> = {
  D: 'Doum',
  T: 'Tak',
  K: 'Ka',
  d: 'doum léger',
  t: 'tak léger',
  k: 'ka léger',
  S: 'Slap',
  s: 'slap léger',
  P: 'Pop',
  p: 'pop léger',
  '=': 'roulement',
  '~': 'triolet',
  J: 'Cymbalettes',
  j: 'cymbalettes légères',
  i: 'cymbalettes très légères',
  R: 'Roulement',
  O: 'Ouvert',
  o: 'ouvert léger',
  X: 'Frappe',
  x: 'frappe légère',
  Y: 'Main 2',
  y: 'main 2 légère',
  Z: 'Ensemble',
  z: 'ensemble léger',
  C: 'Mains',
  c: 'mains légères',
  h: 'Charley',
  g: 'charley léger',
  H: 'Charley ouvert',
  r: 'Ride',
  B: 'Cloche',
  L: 'Tom grave',
  M: 'Tom moyen',
  N: 'Tom aigu',
};
/** Les mêmes lettres désignent d'autres frappes à la batterie. */
const BATTERIE: Record<string, string> = {
  K: 'Grosse caisse',
  k: 'grosse caisse légère',
  n: 'grosse caisse sourde',
  S: 'Caisse claire',
  s: 'caisse claire légère',
  x: 'caisse claire effleurée',
  Q: 'Caisse claire sur le cercle',
  q: 'cercle léger',
  R: 'Bord de caisse',
  p: 'bord léger',
  C: 'Mains',
  c: 'mains légères',
  j: 'Charleston fort',
  h: 'charleston',
  g: 'charleston léger',
  Y: 'Charleston entrouvert',
  y: 'entrouvert léger',
  H: 'Charleston ouvert',
  P: 'Charleston au pied',
  Z: 'Cymbale crash',
  A: 'Cymbale crash 2',
  U: 'Cymbale courte',
  r: 'Cymbale ride',
  u: 'ride légère',
  B: 'Dôme de la ride',
  b: 'Cloche',
  w: 'Ride 2',
  O: 'Tambourin',
  o: 'tambourin léger',
  L: 'Tom basse',
  l: 'Tom basse 2',
  M: 'Tom grave',
  N: 'Tom médium',
  T: 'Tom aigu',
  t: 'tom aigu léger',
};
const nomLigne = (code: string): string => KITS[code.slice(0, 2)].name + (code[2] ? ' ' + code[2] : '');
const change = (s: Style, f: (n: Style) => void) => {
  const n = structuredClone(s);
  f(n);
  try {
    compile(n);
    own.value = own.peek().map((x) => (x.id === s.id ? n : x));
  } catch (e) {
    say(String((e as Error).message), 5000);
  }
};
const write = (n: Style, k: Sec, lines: [string, string][]) => {
  n.sec[k] = lines.map(([a, b]) => a + ' ' + b).join('\n');
};
/** Basse : du texte « degré:durée » vers des cases, et retour. */
function bassCells(line: string, steps: number): string[] {
  const out = new Array(steps).fill('.'),
    motif = line.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (motif) {
    const notes = motif[1].split('|').map((x) => x.trim().match(/^(\d)([,']*)/));
    [...motif[2].replace(/[\s|]/g, '')].forEach((c, k) => {
      const m = /[a-z]/i.test(c) ? notes[c.toLowerCase().charCodeAt(0) - 97] : null;
      if (m && k < steps) out[k] = m[1] === '1' && m[2] === "'" ? '8' : m[1];
    });
    return out;
  }
  let i = 0;
  for (const t of line.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
    const m = t.match(/^(r|\d)([,']*)[^:]*:([\d.]+)/);
    if (!m) return out;
    if (m[1] !== 'r' && Number.isInteger(i)) out[i] = m[1] === '1' && m[2] === "'" ? '8' : m[1];
    i += +m[3];
  }
  return out;
}
const longueurBasse = (line: string): number => {
  const m = line.match(/^\[[^\]]+\]\s*(.*)$/);
  if (m) return m[1].replace(/[\s|]/g, '').length;
  return [...line.matchAll(/:(\d+(?:\.\d+)?)/g)].reduce((a, x) => a + +x[1], 0);
};
const bassLine = (c: string[]) => {
  const out: string[] = [];
  let i = 0;
  while (i < c.length) {
    let n = 1;
    while (i + n < c.length && c[i + n] === '.' && n < 8) n++;
    out.push(c[i] === '.' ? 'r:' + n : `${c[i] === '8' ? "1'" : c[i] === '5' ? '5,' : c[i] === '7' ? '7,' : c[i]}:${n}`);
    i += n;
  }
  return out.join(' ');
};
export function StyleEditor({ id }: { id: string }) {
  const s = own.value.find((x) => x.id === id);
  if (!s) return <p class="empty">Ce rythme a été supprimé.</p>;
  const k = sec.value,
    lines = linesOf(s, k),
    drums = lines.filter(([a]) => KITS[a.slice(0, 2)]),
    melo = lines.filter(([a]) => !KITS[a.slice(0, 2)]),
    cells = Math.max(s.steps, ...drums.map(([, b]) => b.replace(/[\s|]/g, '').length), longueurBasse(melo.find(([a]) => a === 'bs')?.[1] ?? '')),
    bars = cells / s.steps,
    on = H.playing.value && H.section.value === SECS.find(([x]) => x === k)![2],
    pos = on ? Math.floor((H.raw[O.ST_BEAT] / s.num) * s.steps) + (H.bar.value % bars) * s.steps : -1;
  void H.beat.value;
  const setLine = (name: string, v: string) =>
      change(s, (n) =>
        write(
          n,
          k,
          lines.map(([a, b]) => (a === name ? [a, v] : [a, b])),
        ),
      ),
    tap = (name: string, line: string, i: number) => {
      const c = [...line.replace(/[\s|]/g, '')],
        K = KITS[name.slice(0, 2)],
        keys = ['.', ...Object.keys(K.map), '='],
        at = keys.indexOf(c[i]);
      c[i] = keys[(at + 1) % keys.length];
      setLine(name, c.join(''));
      const h = K.map[c[i]];
      if (h) H.send([O.CMD_PREVIEW, K.track === 'drums' ? O.OP_DRUMS : O.OP_PERC, h[0], h[1] / 127]);
    };
  const bass = melo.find(([a]) => a === 'bs'),
    bc = bass ? bassCells(bass[1], Math.max(s.steps, cells)) : new Array(s.steps).fill('.');
  return (
    <div class="editor">
      <div class="tools">
        <label class="field grow">
          Nom
          <input
            value={s.fr}
            maxLength={40}
            onChange={(e) => {
              const v = e.currentTarget.value.trim();
              if (v)
                change(s, (n) => {
                  n.fr = v;
                });
            }}
          />
        </label>
        <Stepper
          label="bpm"
          value={String(s.bpm[2])}
          down={() =>
            change(s, (n) => {
              n.bpm[2] = Math.max(30, n.bpm[2] - 1);
            })
          }
          up={() =>
            change(s, (n) => {
              n.bpm[2] = Math.min(280, n.bpm[2] + 1);
            })
          }
        />
      </div>
      <div class="chips scroll">
        {METERS.map(([m, num, beat, steps]) => (
          <Btn
            key={m}
            on={s.num === num && s.beat === beat && s.steps === steps}
            onClick={() =>
              change(s, (n) => {
                Object.assign(n, { meter: m, num, beat, steps });
                for (const [q] of SECS)
                  n.sec[q] =
                    (n.sec[q] ? linesOf(s, q) : [])
                      .filter(([a]) => KITS[a.slice(0, 2)])
                      .map(([a, b]) => {
                        const c = b.replace(/[\s|]/g, '');
                        return a + ' ' + (c + '.'.repeat(steps)).slice(0, steps);
                      })
                      .join('\n') || 'tb ' + 'D'.padEnd(steps, '.');
              })
            }
          >
            {m}
          </Btn>
        ))}
      </div>
      <Seg
        label="Section"
        value={k}
        set={(v) => {
          sec.value = v;
        }}
        options={SECS.map(([a, b]) => [a, b] as const)}
      />
      <div class="chips">
        <Btn
          on={on}
          onClick={() => {
            if (panel.peek().style !== s.id) pickStyle(s.id);
            go(SECS.find(([x]) => x === k)![2]);
            if (!H.playing.peek()) H.send([O.CMD_START]);
          }}
        >
          <Icon n="play" fill /> Écouter
        </Btn>
        <Btn
          onClick={() =>
            change(s, (n) =>
              write(
                n,
                k,
                lines.map(([a, b]) => [
                  a,
                  KITS[a.slice(0, 2)]
                    ? (b.replace(/[\s|]/g, '').length < cells
                        ? b.replace(/[\s|]/g, '').repeat(cells / b.replace(/[\s|]/g, '').length)
                        : b.replace(/[\s|]/g, '')
                      ).repeat(2)
                    : b,
                ]),
              ),
            )
          }
          off={bars >= 4}
        >
          Doubler la longueur
        </Btn>
        {bars > 1 && (
          <Btn
            onClick={() =>
              change(s, (n) =>
                write(
                  n,
                  k,
                  lines.filter(([a]) => KITS[a.slice(0, 2)]).map(([a, b]) => [a, b.replace(/[\s|]/g, '').slice(0, cells / 2)]),
                ),
              )
            }
          >
            Garder la première moitié
          </Btn>
        )}
      </div>
      <div class="grid-scroll">
        <div class="grid-steps" style={{ '--n': cells }}>
          {drums.map(([name, line]) => {
            const c = [...line.replace(/[\s|]/g, '')];
            return (
              <div class="grid-row" key={name}>
                <span class="grid-name">
                  {nomLigne(name)}
                  <button
                    type="button"
                    aria-label={'Retirer ' + nomLigne(name)}
                    onClick={() =>
                      change(s, (n) =>
                        write(
                          n,
                          k,
                          lines.filter(([a]) => a !== name),
                        ),
                      )
                    }
                  >
                    <Icon n="close" />
                  </button>
                </span>
                {Array.from({ length: cells }, (_, i) => {
                  const v = c[i % c.length] ?? '.',
                    soft = v === v.toLowerCase() && v !== '=';
                  return (
                    <button
                      type="button"
                      key={i}
                      class={cx(
                        'step',
                        v !== '.' && (/[Dd]/.test(v) || (name.startsWith('kt') && /[Kkn]/.test(v)) ? 'dum' : 'tak'),
                        v !== '.' && soft && 'soft',
                        i % (s.steps / s.num) === 0 && 'beat',
                        pos === i && 'now',
                      )}
                      aria-label={`${nomLigne(name)}, pas ${i + 1}, ${v === '.' ? 'silence' : ((name.startsWith('kt') ? BATTERIE[v] : NAMES[v]) ?? v)}`}
                      disabled={i >= c.length}
                      onClick={() => tap(name, line, i)}
                    >
                      {v === '.' ? '' : v}
                    </button>
                  );
                })}
              </div>
            );
          })}
          <div class="grid-row">
            <span class="grid-name">Basse</span>
            {bc.map((v, i) => (
              <button
                type="button"
                key={i}
                class={cx('step', v !== '.' && 'bass', i % (s.steps / s.num) === 0 && 'beat', pos === i && 'now')}
                aria-label={`Basse, pas ${i + 1}, ${v === '.' ? 'silence' : 'degré ' + v}`}
                onClick={() => {
                  const c = [...bc];
                  c[i] = TONES[(TONES.indexOf(v) + 1) % TONES.length] ?? '1';
                  const l = bassLine(c);
                  change(s, (n) => write(n, k, bass ? lines.map(([a, b]) => [a, a === 'bs' ? l : b]) : [...lines, ['bs', l]]));
                }}
              >
                {v === '.' ? '' : v}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p class="note">
        Touchez une case pour changer la frappe : majuscule forte, minuscule légère, = pour deux frappes serrées. La basse se note en degrés du maqâm.
      </p>
      <div class="chips">
        {Object.entries(KITS)
          .filter(([a]) => !drums.some(([b]) => b.startsWith(a)))
          .map(([a, x]) => (
            <Btn key={a} onClick={() => change(s, (n) => write(n, k, [...lines, [a, '.'.repeat(cells)]]))}>
              <Icon n="plus" /> {x.name}
            </Btn>
          ))}
      </div>
      {melo.filter(([a]) => a !== 'bs').length > 0 && (
        <p class="note">
          Instruments repris du rythme d’origine dans cette section :{' '}
          {[
            ...new Set(
              melo
                .filter(([a]) => a !== 'bs')
                .map(
                  ([a]) =>
                    a.startsWith('hm')
                      ? 'Suite d’accords'
                      : voice(styleVoices(s)[({ ou: 'oud', st: 'strings', pd: 'pads', ld: 'lead', ch: 'chords', pn: 'piano', bk: 'back' } as const)[a.slice(0, 2) as 'ou']]).fr,
                ),
            ),
          ].join(', ')}
          .{' '}
          <button
            type="button"
            class="link"
            onClick={() =>
              change(s, (n) =>
                write(
                  n,
                  k,
                  lines.filter(([a]) => KITS[a.slice(0, 2)] || a === 'bs'),
                ),
              )
            }
          >
            Les retirer
          </button>
        </p>
      )}
      <div class="chips">
        <Btn
          onClick={() => {
            own.value = own.peek().filter((x) => x.id !== s.id);
            sheet.value = '';
            pickStyle('maqsum');
          }}
        >
          <Icon n="trash" /> Supprimer ce rythme
        </Btn>
      </div>
    </div>
  );
}

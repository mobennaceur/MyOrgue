/* Éditeur de morceau : une ligne par partie, avec la section, les appuis de chaque mesure et le rythme. */
import { compile, SECTIONS, type Sec } from '../music/compile.ts';
import { MAQAMS, maqamById, SOLFEGE } from '../music/maqam.ts';
import { type PartName, type Piece, type PlanPart, pieceStyles } from '../music/pieces.ts';
import { STYLES, styleById } from '../music/styles/index.ts';
import { voice, VOICES } from '../music/voices.ts';
import { uid } from '../state/db.ts';
import { openPiece, own, ownPieces, sheet } from '../state/store.ts';
import { Btn, cx, Icon, Pad, Stepper } from './bits.tsx';
import { Timeline } from './library.tsx';
const NAMES: PartName[] = ['Introduction', 'Couplet', 'Refrain', 'Interlude', 'Transition', 'Taqsim', 'Final'],
  SECS: [Sec, string][] = [
    ['I', 'Intro 1'],
    ['I2', 'Intro 2'],
    ['I3', 'Intro 3'],
    ['A', 'A'],
    ['B', 'B'],
    ['C', 'C'],
    ['D', 'D'],
    ['F', 'Relance'],
    ['K', 'Break'],
    ['E', 'Fin 1'],
    ['E2', 'Fin 2'],
    ['E3', 'Fin 3'],
  ];
export function duplicatePiece(p: Piece): Piece {
  const { fiche: _, ...q } = structuredClone(p),
    n: Piece = {
      ...q,
      // les parties gardent leur dessin ; un rythme ne garde son maqâm que s'il module
      plan: q.plan.map(({ name, sec, roots, fill, style }) => ({ name, sec, roots, fill, style })),
      styles: q.styles.map((x) => (x.maqam === p.maqam && x.tonic === p.tonic ? { ...x, maqam: undefined, tonic: undefined } : x)),
      id: 'q' + uid(),
      title: p.title.slice(0, 34) + ', copie',
      own: true,
      artist: 'Mon morceau',
      about: 'Créé à partir de ' + p.title + '.',
    };
  ownPieces.value = [n, ...ownPieces.peek()];
  return n;
}
export function PieceEditor({ id }: { id: string }) {
  const p = ownPieces.value.find((x) => x.id === id);
  if (!p) return <p class="empty">Ce morceau a été supprimé.</p>;
  const set = (f: (n: Piece) => void) => {
      const n = structuredClone(p);
      f(n);
      ownPieces.value = ownPieces.peek().map((x) => (x.id === id ? n : x));
    },
    part = (i: number, x: Partial<PlanPart>) =>
      set((n) => {
        n.plan[i] = { ...n.plan[i], ...x };
      }),
    move = (i: number, d: number) =>
      set((n) => {
        const [x] = n.plan.splice(i, 1);
        n.plan.splice(i + d, 0, x);
      }),
    st = pieceStyles(p, own.value),
    all = [...own.value, ...STYLES];
  return (
    <div class="editor">
      <div class="tools">
        <label class="field grow">
          Titre
          <input
            value={p.title}
            maxLength={50}
            onChange={(e) => {
              const v = e.currentTarget.value.trim();
              if (v)
                set((n) => {
                  n.title = v;
                  n.ar = undefined;
                });
            }}
          />
        </label>
        <Stepper
          label="Tempo"
          value={String(p.bpm)}
          down={() =>
            set((n) => {
              n.bpm = Math.max(30, n.bpm - 1);
            })
          }
          up={() =>
            set((n) => {
              n.bpm = Math.min(280, n.bpm + 1);
            })
          }
        />
      </div>
      <div class="tools">
        <label class="field grow">
          Maqâm
          <select
            value={p.maqam}
            onChange={(e) => {
              const m = maqamById(e.currentTarget.value);
              set((n) => {
                n.maqam = m.id;
                n.tonic = m.home;
              });
            }}
          >
            {MAQAMS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fr}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          Tonique
          <select
            value={p.tonic}
            onChange={(e) => {
              const v = +e.currentTarget.value;
              set((n) => {
                n.tonic = v;
              });
            }}
          >
            {SOLFEGE.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label class="field grow">
          Son
          <select
            value={p.lead}
            onChange={(e) => {
              const v = e.currentTarget.value;
              set((n) => {
                n.lead = v;
              });
            }}
          >
            {VOICES.filter((v) => v.family !== 'rythme').map((v) => (
              <option key={v.id} value={v.id}>
                {voice(v.id).fr}
              </option>
            ))}
          </select>
        </label>
      </div>
      <h3>Rythmes du morceau</h3>
      {p.styles.map((x, i) => (
        <div class="tools" key={i}>
          <label class="field grow">
            Rythme {i + 1}
            <select
              value={x.base}
              onChange={(e) => {
                const v = e.currentTarget.value;
                set((n) => {
                  n.styles[i] = { base: v, bpm: i ? styleById(v, own.peek()).bpm[2] : undefined, maqam: n.styles[i].maqam, tonic: n.styles[i].tonic };
                  if (!i) n.bpm = styleById(v, own.peek()).bpm[2];
                });
              }}
            >
              {!all.some((s) => s.id === x.base) && <option value={x.base}>{st[i].s.fr}</option>}
              {all.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fr}
                </option>
              ))}
            </select>
          </label>
          <label class="field">
            Maqâm
            <select
              value={x.maqam ?? ''}
              onChange={(e) => {
                const m = e.currentTarget.value;
                set((n) => {
                  n.styles[i] = { ...n.styles[i], maqam: m || undefined, tonic: m ? n.tonic : undefined };
                });
              }}
            >
              <option value="">Celui du morceau</option>
              {MAQAMS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fr}
                </option>
              ))}
            </select>
          </label>
          {i > 0 && (
            <>
              <Stepper
                label="Tempo"
                value={String(x.bpm ?? p.bpm)}
                down={() =>
                  set((n) => {
                    n.styles[i].bpm = Math.max(30, (n.styles[i].bpm ?? n.bpm) - 1);
                  })
                }
                up={() =>
                  set((n) => {
                    n.styles[i].bpm = Math.min(280, (n.styles[i].bpm ?? n.bpm) + 1);
                  })
                }
              />
              <Btn
                cls="icon-btn"
                label={'Retirer le rythme ' + (i + 1)}
                onClick={() =>
                  set((n) => {
                    n.styles.splice(i, 1);
                    n.plan.forEach((q) => {
                      if ((q.style ?? 0) >= n.styles.length) q.style = 0;
                    });
                  })
                }
              >
                <Icon n="trash" />
              </Btn>
            </>
          )}
        </div>
      ))}
      {p.styles.length < 8 && (
        <Btn
          onClick={() =>
            set((n) => {
              n.styles.push({ base: 'malfouf', bpm: styleById('malfouf').bpm[2] });
            })
          }
        >
          <Icon n="plus" /> Ajouter un rythme
        </Btn>
      )}
      <h3>Parties</h3>
      <Timeline p={p} onPick={(i) => void openPiece(p, true, i)} />
      {p.plan.map((x, i) => {
        const have = compile(st[x.style ?? 0].s).bars;
        return (
          <div class="plan" key={i}>
            <div class="tools">
              <label class="field grow">
                <span class="vh">Nom de la partie {i + 1}</span>
                <select value={x.name} onChange={(e) => part(i, { name: e.currentTarget.value as PartName })}>
                  {NAMES.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label class="field">
                <span class="vh">Section</span>
                <select value={x.sec} onChange={(e) => part(i, { sec: e.currentTarget.value as Sec })}>
                  {SECS.filter(([s]) => have[SECTIONS.indexOf(s)]).map(([s, n]) => (
                    <option key={s} value={s}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              {p.styles.length > 1 && (
                <label class="field">
                  <span class="vh">Rythme</span>
                  <select value={x.style ?? 0} onChange={(e) => part(i, { style: +e.currentTarget.value })}>
                    {st.map((y, j) => (
                      <option key={j} value={j}>
                        {y.s.fr}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Btn cls="icon-btn" label="Monter" off={i === 0} onClick={() => move(i, -1)}>
                ↑
              </Btn>
              <Btn cls="icon-btn" label="Descendre" off={i === p.plan.length - 1} onClick={() => move(i, 1)}>
                ↓
              </Btn>
              <Btn
                cls="icon-btn"
                label={'Supprimer ' + x.name}
                off={p.plan.length < 2}
                onClick={() =>
                  set((n) => {
                    n.plan.splice(i, 1);
                  })
                }
              >
                <Icon n="trash" />
              </Btn>
            </div>
            <div class="roots" role="group" aria-label="Appui de chaque mesure">
              {[...x.roots].map((r, j) => (
                <button
                  type="button"
                  key={j}
                  class={cx(r === '1' && 'home')}
                  aria-label={`Mesure ${j + 1}, degré ${r}`}
                  onClick={() => part(i, { roots: x.roots.slice(0, j) + ((+r % 7) + 1) + x.roots.slice(j + 1) })}
                >
                  {r}
                </button>
              ))}
              <Btn cls="icon-btn" label="Une mesure de moins" off={x.roots.length < 2} onClick={() => part(i, { roots: x.roots.slice(0, -1) })}>
                −
              </Btn>
              <Btn cls="icon-btn" label="Une mesure de plus" off={x.roots.length > 31} onClick={() => part(i, { roots: x.roots + '1' })}>
                +
              </Btn>
              <Btn on={!!x.fill} onClick={() => part(i, { fill: !x.fill })}>
                Relance à la fin
              </Btn>
            </div>
          </div>
        );
      })}
      <div class="chips">
        <Btn
          onClick={() =>
            set((n) => {
              n.plan.splice(Math.max(0, n.plan.length - 1), 0, { name: 'Couplet', sec: 'A', roots: '1111' });
            })
          }
        >
          <Icon n="plus" /> Ajouter une partie
        </Btn>
        <Pad cls="play-piece" tone="jade" tap={() => void openPiece(p)}>
          <Icon n="play" fill /> Jouer
        </Pad>
        <Btn
          onClick={() => {
            ownPieces.value = ownPieces.peek().filter((x) => x.id !== id);
            sheet.value = '';
          }}
        >
          <Icon n="trash" /> Supprimer ce morceau
        </Btn>
      </div>
    </div>
  );
}

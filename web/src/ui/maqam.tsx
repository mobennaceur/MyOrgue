/* Page Maqâm : choix du mode et de la tonique, réglage fin de chaque note, accordages gardés. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { AJNAS, isQuarter, type Maqam, MAQAMS, maqamById, noteName, SOLFEGE, SYSTEMS, tonicName, tune } from '../music/maqam.ts';
import * as db from '../state/db.ts';
import type { Panel } from '../state/panel.ts';
import { cents, edit, maqam, panel, say, setCents, setMaqam, setSystem, setTonic } from '../state/store.ts';
import { Ar, Btn, cx, Icon, Seg, Slider, Stepper, Switch } from './bits.tsx';
interface Scale {
  id: string;
  name: string;
  maqam: string;
  tonic: number;
  sys: Panel['sys'];
  custom: Record<string, number>;
}
export const scales = signal<Scale[]>([]);
void db.get<Scale[]>('scales').then((v) => {
  if (v) scales.value = v;
});
const keep = (v: Scale[]) => {
  scales.value = v;
  void db.set('scales', v);
};
const picked = signal(-1),
  all = signal(false),
  gap = (c: number) => {
    const q = c / 50;
    return Math.abs(q - Math.round(q)) < 0.16
      ? (Math.round(q) / 4)
          .toString()
          .replace('0.25', '¼')
          .replace('0.5', '½')
          .replace('0.75', '¾')
          .replace('1.25', '1 ¼')
          .replace('1.5', '1 ½')
          .replace('1.75', '1 ¾')
      : '';
  };
/** Joue la gamme du maqâm, montante puis descendante, avec les quarts de ton réglés. */
function listen(m: Maqam) {
  const p = panel.peek(),
    t = tune(m, p.tonic, p.sys),
    base = 60 + (p.tonic > 7 ? p.tonic - 12 : p.tonic),
    up = [...t.deg.map((d) => base + d), base + 12 + t.deg[0]],
    seq = [...up, ...up.slice(0, -1).reverse()];
  seq.forEach((k, i) => setTimeout(() => H.send([O.CMD_PREVIEW, O.OP_MAIN, k, 0.75, 0.55]), i * 300));
}
export function MaqamPage() {
  const p = panel.value,
    m = maqam.value,
    t = tune(m, p.tonic, p.sys),
    ct = cents.value,
    deg = t.deg.map((d) => ({ pc: (p.tonic + d) % 12, c: ct[(p.tonic + d) % 12], abs: d * 100 + (p.scale ? ct[(p.tonic + d) % 12] : 0) })),
    list = MAQAMS.filter((x) => all.value || x.core || x.id === m.id),
    sel = picked.value,
    playing = H.playing.value ? H.root.value : -1;
  return (
    <div class="page">
      <div class="maqam-head">
        <div>
          <h2>
            {m.fr} sur {tonicName(m, p.tonic)}
          </h2>
          <Ar cls="big-ar">{m.ar}</Ar>
        </div>
        <Btn onClick={() => listen(m)}>
          <Icon n="play" fill /> Écouter
        </Btn>
      </div>
      <p class="note">{m.mood}</p>
      <div class="ladder" role="group" aria-label="Degrés du maqâm">
        {[...deg, { ...deg[0], abs: deg[0].abs + 1200 }].map((d, i, a) => (
          <button
            type="button"
            key={i}
            class={cx('rung', isQuarter(d.c) && p.scale && 'q', i + 1 === m.ghammaz && 'gh', playing === d.pc && 'lit', sel === d.pc && 'sel')}
            onClick={() => {
              picked.value = sel === d.pc ? -1 : d.pc;
              H.send([O.CMD_PREVIEW, O.OP_MAIN, 60 + ((d.pc + 5) % 12) - 5 + (i === 7 ? 12 : 0), 0.8, 0.8]);
            }}
          >
            <b>{noteName(d.pc, p.scale ? d.c : 0)}</b>
            <small>
              {i === 0 || i === 7 ? 'tonique' : i + 1 === m.ghammaz ? 'repos' : p.scale && d.c ? (d.c > 0 ? '+' : '−') + Math.abs(d.c) + ' ¢' : ''}
            </small>
            {i < 7 && <i class="gap">{gap(a[i + 1].abs - d.abs)}</i>}
          </button>
        ))}
      </div>
      {sel >= 0 ? (
        <div class="fine">
          <Slider
            label={'Écart de ' + noteName(sel, ct[sel])}
            value={ct[sel]}
            min={-100}
            max={100}
            step={1}
            set={(v) => setCents(sel, v)}
            show={(v) => (v > 0 ? '+' : '') + Math.round(v) + ' cents'}
            reset={0}
          />
          <div class="chips">
            {(
              [
                [-50, '¼ plus bas'],
                [-25, 'un huitième plus bas'],
                [0, 'Tempéré'],
                [50, '¼ plus haut'],
              ] as const
            ).map(([v, n]) => (
              <Btn key={v} on={Math.round(ct[sel]) === v} onClick={() => setCents(sel, v)}>
                {n}
              </Btn>
            ))}
          </div>
        </div>
      ) : (
        <p class="note">
          Touchez une note de l’échelle pour l’écouter et la régler au cent près. Les douze boutons ¼ au-dessus du clavier font la même chose en
          jouant.
        </p>
      )}
      <h2>Passer à un maqâm voisin</h2>
      <div class="chips">
        {m.near.map((id) => {
          const x = maqamById(id);
          return x.id === id ? (
            <Btn key={id} onClick={() => setMaqam(id, p.tonic)}>
              {x.fr}
            </Btn>
          ) : null;
        })}
      </div>
      <h2>Maqâm</h2>
      <div class="maqams">
        {list.map((x) => (
          <button
            type="button"
            key={x.id}
            class={cx('mq', x.id === m.id && 'on')}
            aria-pressed={x.id === m.id}
            onClick={() => {
              picked.value = -1;
              setMaqam(x.id);
            }}
          >
            <b>{x.fr}</b>
            <Ar>{x.ar}</Ar>
            <small>
              {tune(x, x.home).cents.filter(isQuarter).length
                ? `${tune(x, x.home).cents.filter(isQuarter).length} quart${tune(x, x.home).cents.filter(isQuarter).length > 1 ? 's' : ''} de ton`
                : 'sans quart de ton'}
            </small>
          </button>
        ))}
      </div>
      <Btn onClick={() => (all.value = !all.value)}>{all.value ? 'Voir seulement les dix principaux' : `Voir les ${MAQAMS.length} maqâms`}</Btn>
      <h2>Tonique</h2>
      <div class="tonics" role="group" aria-label="Tonique">
        {SOLFEGE.map((n, i) => (
          <Btn key={n} on={p.tonic === i} onClick={() => setTonic(i)}>
            {m.half ? n + ' ½♭' : n}
          </Btn>
        ))}
      </div>
      <h2>Accordage</h2>
      <Switch
        on={p.scale}
        set={(v) =>
          edit((q) => {
            q.scale = v;
          })
        }
        hint="Coupé, tout l’instrument revient au tempérament égal."
      >
        Quarts de ton actifs
      </Switch>
      <Seg label="Système" value={p.sys} set={setSystem} options={SYSTEMS.map((s) => [s.id, s.fr] as const)} />
      <p class="note">{SYSTEMS.find((s) => s.id === p.sys)!.about}</p>
      <Stepper
        label="Diapason, La"
        value={p.a4.toFixed(1).replace('.', ',') + ' Hz'}
        down={() =>
          edit((q) => {
            q.a4 = Math.max(415, Math.round((q.a4 - 0.5) * 2) / 2);
          })
        }
        up={() =>
          edit((q) => {
            q.a4 = Math.min(466, Math.round((q.a4 + 0.5) * 2) / 2);
          })
        }
        tap={() =>
          edit((q) => {
            q.a4 = 440;
          })
        }
        tapLabel="Revenir à 440 Hz"
      />
      <h2>Mes accordages</h2>
      <form
        class="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const i = e.currentTarget.elements.namedItem('n') as HTMLInputElement,
            name = i.value.trim() || `${m.fr} sur ${SOLFEGE[p.tonic]}`;
          keep([{ id: db.uid(), name, maqam: m.id, tonic: p.tonic, sys: p.sys, custom: { ...p.custom } }, ...scales.peek()]);
          i.value = '';
          say(`« ${name} » enregistré`);
        }}
      >
        <label class="field grow">
          Nom
          <input name="n" maxLength={40} placeholder={`${m.fr} sur ${SOLFEGE[p.tonic]}`} />
        </label>
        <button type="submit" class="btn on">
          Enregistrer
        </button>
      </form>
      <ul class="list">
        {scales.value.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              class="row"
              onClick={() => {
                edit((q) => {
                  q.maqam = maqamById(s.maqam).id;
                  q.tonic = s.tonic;
                  q.sys = s.sys;
                  q.custom = { ...s.custom };
                  q.scale = true;
                });
                say(s.name);
              }}
            >
              <b>{s.name}</b>
              <small>
                {maqamById(s.maqam).fr}
                {Object.keys(s.custom).length ? `, ${Object.keys(s.custom).length} note(s) retouchée(s)` : ''}
              </small>
            </button>
            <button type="button" class="fav" aria-label={'Supprimer ' + s.name} onClick={() => keep(scales.peek().filter((x) => x.id !== s.id))}>
              <Icon n="trash" />
            </button>
          </li>
        ))}
      </ul>
      <p class="note vh">{Object.keys(AJNAS).length} ajnas</p>
    </div>
  );
}

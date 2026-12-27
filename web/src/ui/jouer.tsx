/* L'écran de jeu : un rythme, un son, un maqâm, un tempo, la lecture et le clavier. Tout le reste est rangé dans Plus. */
import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { nomAccord, natureDe } from '../music/accords.ts';
import type { Style } from '../music/compile.ts';
import { MAQAMS, maqamById, noteName, SOLFEGE, tonicName, tune } from '../music/maqam.ts';
import type { Partie } from '../music/repertoire.ts';
import { deLaMain, GENRES, REGIONS, STYLES } from '../music/styles/index.ts';
import { voice, VOICES } from '../music/voices.ts';
import { duration } from '../state/files.ts';
import { type Rayon } from '../state/panel.ts';
import { busy, recording, recSeconds, startRec, stopRec } from '../state/record.ts';
import {
  cents,
  edit,
  findStyle,
  FINS,
  go,
  INTROS,
  maqam,
  oneTouch,
  openPiece,
  own,
  page,
  panel,
  pickStyle,
  pickVoice,
  piece,
  playPause,
  prefs,
  quitterMorceau,
  say,
  setMaqam,
  setPrefs,
  setTonic,
  sheet,
  stop,
  style,
  syncStart,
  tap,
  tempo,
  tonic,
  voisin,
} from '../state/store.ts';
import { Ar, Btn, cx, Icon, Pad, Seg, Slider, Stepper, Switch } from './bits.tsx';
import { Rosace, where } from './screen.tsx';
import { Timeline } from './library.tsx';
export const rythmeEnCours = (): Style => (H.playing.value && H.liveStyle.value ? findStyle(H.liveStyle.value) : style.value);
const grand = matchMedia('(min-width: 960px) and (min-height: 620px)'),
  ordi = signal(grand.matches);
grand.addEventListener('change', () => (ordi.value = grand.matches));
const pct = (v: number) => Math.round(v * 100) + ' %';
/** Ce que fait l'instrument, quand il y a quelque chose à dire. */
export function etat(): { t: string; k?: string } | null {
  if (recording.value) return { t: `Enregistrement ${duration(recSeconds.value)}`, k: 'rec' };
  if (busy.value) return { t: `${busy.value.label} ${Math.round(busy.value.p * 100)} %` };
  if (H.counting.value) return { t: `Décompte ${Math.ceil(H.counting.value)}`, k: 'go' };
  if (H.sync.value) return { t: 'Prêt : jouez une touche', k: 'go blink' };
  if (H.paused.value) return { t: 'En pause', k: 'go' };
  if (H.loading.value.length) return { t: `Chargement des sons (${H.loading.value.length})` };
  if (H.power.value === 'asleep') return { t: 'Son en pause : touchez l’écran', k: 'go blink' };
  if (H.power.value !== 'on') return { t: 'Touchez le clavier ou Lecture', k: 'go' };
  return null;
}
/** Les frappes d'un rythme, en ligne : ronds pour les doums, losanges pour les taks, losanges cerclés pour les frappes claquées. Un trait suit la lecture. */
export function Frappes({ s, vif }: { s: Style; vif?: boolean }) {
  const ref = useRef<HTMLElement>(null),
    B = (s.base ?? deLaMain(s)).split('|').map((x) => x.replace(/\s/g, '')),
    f = B.join(''),
    n = f.length,
    spb = Math.max(1, s.steps / s.num);
  useEffect(() => {
    if (!vif) return;
    let r = 0;
    const loop = () => {
      if (ref.current) {
        const on = H.playing.peek();
        ref.current.style.opacity = on ? '1' : '0';
        if (on) ref.current.style.left = (((H.raw[O.ST_BAR] % B.length) + H.raw[O.ST_BEAT] / Math.max(1, H.raw[O.ST_BEATS])) / B.length) * 100 + '%';
      }
      r = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(r);
  }, [vif, B.length]);
  if (!n) return null;
  return (
    <span
      class={cx('frappes', n > 26 && 'dense')}
      style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      role="img"
      aria-label={'Frappes : ' + dit(f)}
    >
      {[...f].map((c, i) => (
        <i
          key={i}
          class={cx(i % spb === 0 && 't', i > 0 && i % s.steps === 0 && 'm', c === 'D' ? 'd' : c === 'S' ? 'k s' : c === 'T' ? 'k' : /[Kdtks=~]/.test(c) ? 'l' : '')}
        />
      ))}
      {vif && <em ref={ref as any} />}
    </span>
  );
}
const dit = (f: string) =>
  [...f]
    .map((c) => ({ D: 'doum', T: 'tak', S: 'claqué', K: 'ka' })[c])
    .filter(Boolean)
    .join(', ');
/** Accord que suivent la basse, les accords et les phrases. */
function AccordEnCours() {
  const p = panel.value;
  if (!p.acmp) return null;
  const pc = H.root.value,
    q = p.scale ? cents.value[pc] : 0;
  return <em class="accord">Accord {H.chord.value > 1 ? nomAccord(pc, H.chord.value) : noteName(pc, q)}</em>;
}
function Affiche() {
  const s = rythmeEnCours(),
    p = piece.value,
    w = where(),
    on = H.playing.value,
    e = etat(),
    r = REGIONS.find((x) => x.id === s.region),
    part = p && w ? (p.plan[w.i] as Partial<Partie> & { name: string }) : null;
  return (
    <section class={cx('affiche', on && 'run', p && 'avec-morceau')} aria-label="Afficheur">
      <div class="dial">
        <Rosace size={ordi.value ? 208 : 112} />
        <div class="dial-in">
          <b class="num">{on ? H.beat.value + 1 : s.num}</b>
          <small>{on ? `sur ${s.num}` : s.meter}</small>
        </div>
      </div>
      <div class="affiche-in">
        {p ? (
          <>
            <button type="button" class="affiche-titre" onClick={() => (p.fiche ? (sheet.value = 'fiche:' + p.fiche) : (page.value = 'repertoire'))}>
              <b>{p.title}</b>
              {p.ar && <Ar>{p.ar}</Ar>}
            </button>
            <span class="affiche-ligne">
              {on && part ? `${part.titre ?? part.name}, mesure ${w!.k + 1} sur ${w!.n}. ${s.fr}` : p.artist}
              {e && <em class={e.k}>{e.t}</em>}
            </span>
          </>
        ) : (
          <>
            <button type="button" class="affiche-titre" onClick={() => (sheet.value = 'rythme')}>
              <b>{s.fr}</b>
              <Ar>{s.ar}</Ar>
            </button>
            <span class="affiche-ligne">
              {s.region === 'perso' ? 'Mon rythme' : `${r?.fr}${s.genre ? ', ' + s.genre.toLowerCase() : ''}`}
              {e ? <em class={e.k}>{e.t}</em> : <AccordEnCours />}
            </span>
          </>
        )}
        <Frappes s={s} vif />
      </div>
      {p && (
        <div class="affiche-morceau">
          <Timeline p={p} onPick={(i) => void openPiece(p, true, i)} />
          <Btn cls="icon-btn" label="Fermer le morceau" onClick={quitterMorceau}>
            <Icon n="close" />
          </Btn>
        </div>
      )}
    </section>
  );
}
function Choix(p: { nom: string; valeur: string; ar?: string; avant: () => void; apres: () => void; ouvrir: () => void; cls?: string }) {
  return (
    <div class={cx('choix', p.cls)} role="group" aria-label={p.nom}>
      <Pad cls="choix-f" tap={p.avant} label={p.nom + ' précédent'}>
        <Icon n="prev" />
      </Pad>
      <button type="button" class="choix-c" onClick={p.ouvrir} aria-haspopup="dialog">
        <small>{p.nom}</small>
        <b>{p.valeur}</b>
        {p.ar && <Ar>{p.ar}</Ar>}
      </button>
      <Pad cls="choix-f" tap={p.apres} label={p.nom + ' suivant'}>
        <Icon n="next" />
      </Pad>
    </div>
  );
}
/** Sons proposés par les flèches : ceux de la même famille. */
function sonVoisin(d: number) {
  const v = voice(panel.peek().parts.main.v),
    L = VOICES.filter((x) => x.family === v.family && x.family !== 'rythme'),
    i = L.findIndex((x) => x.id === v.id);
  if (L.length) pickVoice('main', L[(i + d + L.length) % L.length].id);
}
/** Nom courant de la gamme quand le rythme s'accompagne en accords. */
const GAMMES: Record<string, string> = { ajam: 'majeur', nahawand: 'mineur' };
const maqamVoisin = (d: number) => {
  const i = MAQAMS.findIndex((m) => m.id === panel.peek().maqam);
  setMaqam(MAQAMS[(i + d + MAQAMS.length) % MAQAMS.length].id);
};
export function Tempo() {
  const p = panel.value,
    [lo, hi] = rythmeEnCours().bpm;
  return (
    <div class="tempo">
      <Stepper
        label="Tempo"
        value={String(p.bpm)}
        down={() => tempo(panel.peek().bpm - 1)}
        up={() => tempo(panel.peek().bpm + 1)}
      />
      <Pad cls="tap" tap={tap} label="Tap Tempo : touchez en rythme pour donner le tempo">
        Tap Tempo
      </Pad>
      <Pad cls="encore" tap={() => (sheet.value = 'arrangeur')} label="Autres réglages de l’arrangeur">
        <Icon n="more" />
      </Pad>
      <input
        type="range"
        aria-label="Curseur du tempo"
        min={Math.min(lo, p.bpm)}
        max={Math.max(hi, p.bpm)}
        step={1}
        value={p.bpm}
        style={{ '--a': '0%', '--b': ((p.bpm - Math.min(lo, p.bpm)) / Math.max(1, Math.max(hi, p.bpm) - Math.min(lo, p.bpm))) * 100 + '%' }}
        onInput={(e) => tempo(+e.currentTarget.value)}
      />
    </div>
  );
}
export function Lecture({ mini }: { mini?: boolean }) {
  const on = H.playing.value || H.counting.value > 0,
    pause = H.paused.value,
    nom = on && !pause ? 'Pause' : pause ? 'Reprendre' : 'Lecture';
  return (
    <>
      <Pad cls="arret" tap={stop} off={!on} label="Arrêt">
        <Icon n="stop" fill />
        {!mini && <span>Arrêt</span>}
      </Pad>
      <Pad cls="lecture" tone="jade" on={on && !pause} blink={pause} tap={playPause} label={nom}>
        <Icon n={on && !pause ? 'pause' : 'play'} fill />
        {!mini && <span>{nom}</span>}
      </Pad>
    </>
  );
}
function Transport() {
  const r = recording.value;
  return (
    <div class="transport" role="group" aria-label="Commandes de lecture">
      <Pad cls="sync" on={H.sync.value} blink={H.sync.value} off={H.playing.value} tap={syncStart} label="Sync Start : le rythme part avec l’accord ou la première touche">
        <span>Sync</span>
        <span>Start</span>
      </Pad>
      <Lecture />
      <Pad cls="rec-pad" tone="grenat" on={r} tap={() => (r ? void stopRec() : startRec())} label={r ? 'Arrêter l’enregistrement' : 'Enregistrer'}>
        <i class="dot" />
        <span>{r ? duration(recSeconds.value) : 'Enreg.'}</span>
      </Pad>
    </div>
  );
}
const relance = (s: number) => s >= O.SEC_FILL_A && s <= O.SEC_FILL_D;
export function Variations() {
  const on = H.playing.value,
    sec = H.section.value,
    s = on ? (relance(sec) || sec === O.SEC_BREAK ? -1 : sec) : panel.value.variation,
    n = on ? H.next.value : -1;
  return (
    <div class="variations" role="group" aria-label="Variations">
      {'ABCD'.split('').map((c, i) => (
        <Pad key={c} cls="var" on={s === i + 1} blink={n === i + 1 && s !== i + 1} tap={() => go(i + 1)} label={'Variation ' + c}>
          {c}
        </Pad>
      ))}
      <Pad on={on && relance(sec)} tap={() => go(O.SEC_FILL_A)} label="Relance" off={!on}>
        Relance
      </Pad>
      <Pad on={on && sec === O.SEC_BREAK} tap={() => go(O.SEC_BREAK)} label="Break" off={!on}>
        Break
      </Pad>
    </div>
  );
}
/** Trois intros et trois fins, comme sur un arrangeur, et l'accès aux volumes. */
export function Sections() {
  const on = H.playing.value,
    sec = H.section.value,
    n = H.next.value,
    arme = H.armed.value,
    groupe = (nom: string, L: number[], fin: boolean) => (
      <div class="groupe" role="group" aria-label={nom + 's'}>
        <small>{nom}</small>
        {L.map((x, i) => (
          <Pad
            key={x}
            tone={fin ? 'grenat' : undefined}
            // à l'arrêt, l'intro choisie reste allumée jusqu'au départ
            on={on ? sec === x : !fin && arme === x}
            blink={on && n === x && sec !== x}
            off={fin && !on}
            tap={() => go(x)}
            label={`${nom} ${i + 1}`}
          >
            {i + 1}
          </Pad>
        ))}
      </div>
    );
  return (
    <div class="sections">
      {groupe('Intro', INTROS, false)}
      {groupe('Fin', FINS, true)}
      <Pad cls="volumes-ouvre" tap={() => (sheet.value = 'volumes')} label="Volumes de l’orchestre">
        <Icon n="mixer" />
      </Pad>
    </div>
  );
}
const RANGS: [Rayon, string][] = [
  ['batterie', 'Batterie'],
  ['percussions', 'Percussions'],
  ['basse', 'Basse'],
  ['accords', 'Accords'],
  ['phrases', 'Phrases'],
];
/** Les cinq volumes sur une ligne, quand l'écran a la place de les montrer. */
function VolumesLigne() {
  const p = panel.value;
  return (
    <div class="volumes-ligne" role="group" aria-label="Volumes de l’orchestre">
      {RANGS.map(([k, nom]) => (
        <label key={k}>
          <span>{nom === 'Percussions' ? 'Percus.' : nom}</span>
          <input
            type="range"
            aria-label={'Volume ' + nom}
            min={0}
            max={1.5}
            step={0.01}
            value={p.mix[k]}
            style={{ '--b': (p.mix[k] / 1.5) * 100 + '%' }}
            onInput={(e) => {
              const v = +e.currentTarget.value;
              edit((q) => {
                q.mix[k] = v;
              });
            }}
          />
        </label>
      ))}
    </div>
  );
}
/** Un volume par section de l'orchestre. Le réglage suit d'un rythme à l'autre. */
export function Volumes() {
  const p = panel.value,
    set = (f: (q: typeof p) => void) => edit(f),
    change = RANGS.some(([k]) => p.mix[k] !== 1) || p.acc !== 1;
  return (
    <div class="volumes">
      {RANGS.map(([k, nom]) => (
        <Slider key={k} label={nom} value={p.mix[k]} min={0} max={1.5} set={(v) => set((q) => (q.mix[k] = v))} show={pct} reset={1} />
      ))}
      <Slider label="Tout l’accompagnement" value={p.acc} min={0} max={1.4} set={(v) => set((q) => (q.acc = v))} show={pct} reset={1} />
      <Slider label="Volume général" value={p.master} min={0} max={1.4} set={(v) => set((q) => (q.master = v))} show={pct} reset={1} />
      <Btn
        off={!change}
        onClick={() =>
          set((q) => {
            for (const [k] of RANGS) q.mix[k] = 1;
            q.acc = 1;
          })
        }
      >
        Équilibre d’origine
      </Btn>
      <Btn
        onClick={() => {
          sheet.value = '';
          page.value = 'mixer';
        }}
      >
        Table de mixage
      </Btn>
    </div>
  );
}
export function JouerPage() {
  const p = panel.value,
    s = style.value,
    m = maqam.value,
    v = voice(p.parts.main.v);
  return (
    <div class="jouer">
      <Affiche />
      <div class="trois">
        {/* une chanson ouverte apporte ses rythmes : on la ferme pour en choisir un autre */}
        {piece.value ? (
          <div class="choix morceau" role="group" aria-label="Morceau ouvert">
            <button
              type="button"
              class="choix-c"
              onClick={() => (piece.peek()?.fiche ? (sheet.value = 'fiche:' + piece.peek()!.fiche) : (page.value = 'repertoire'))}
            >
              <b>{piece.value.title}</b>
              {piece.value.ar && <Ar>{piece.value.ar}</Ar>}
            </button>
            <Btn cls="choix-f" label="Fermer le morceau" onClick={quitterMorceau}>
              <Icon n="close" />
            </Btn>
          </div>
        ) : (
          <Choix nom="Rythme" valeur={s.fr} ar={s.ar} avant={() => voisin(-1)} apres={() => voisin(1)} ouvrir={() => (sheet.value = 'rythme')} />
        )}
        <Choix cls="demi" nom="Son" valeur={v.fr} ar={v.ar} avant={() => sonVoisin(-1)} apres={() => sonVoisin(1)} ouvrir={() => (sheet.value = 'voice:main')} />
        <Choix
          cls="demi"
          nom={s.harm === 'tonal' ? 'Gamme' : 'Maqâm'}
          valeur={s.harm === 'tonal' && GAMMES[m.id] ? `${tonicName(m, tonic.value)} ${GAMMES[m.id]}` : `${m.fr} sur ${tonicName(m, tonic.value)}`}
          ar={m.ar}
          avant={() => maqamVoisin(-1)}
          apres={() => maqamVoisin(1)}
          ouvrir={() => (sheet.value = 'maqam')}
        />
      </div>
      <Tempo />
      <Sections />
      <Variations />
      <Transport />
      <VolumesLigne />
    </div>
  );
}
/** Accords à un doigt : les sept degrés du maqâm. L'accompagnement suit celui que l'on touche. */
export function Accords() {
  const p = panel.value,
    m = maqam.value,
    t = tune(m, tonic.value, p.sys),
    d = H.degree.value,
    tonal = style.value.harm === 'tonal';
  return (
    <div class="accords" role="group" aria-label="Accords de l’accompagnement">
      {t.deg.slice(0, 7).map((o, i) => {
        const pc = (tonic.value + o) % 12,
          nom = tonal ? nomAccord(pc, natureDe(t.deg, i)) : noteName(pc, p.scale ? cents.value[pc] : 0);
        return (
          <Pad key={i} cls={cx(i === 0 && 'base')} on={d === i} tap={() => H.send([O.CMD_ROOT, i])} label={`Accord ${nom}`}>
            {nom}
          </Pad>
        );
      })}
      <Pad
        cls="gauche"
        on={p.chord === 1}
        tap={() => {
          const on = p.chord !== 1;
          edit((q) => {
            q.chord = on ? 1 : 0;
          });
          say(on ? 'Main gauche : jouez l’accord sur les touches teintées, à gauche du clavier.' : 'Tout le clavier joue la mélodie.');
        }}
        label="Accords joués à la main gauche, sur le clavier"
      >
        <Icon n="keys" />
      </Pad>
    </div>
  );
}
/** Barre de lecture, présente sur toutes les autres pages. */
export function Barre() {
  const s = rythmeEnCours(),
    p = piece.value,
    w = where(),
    on = H.playing.value,
    e = etat();
  return (
    <div class="barre" role="group" aria-label="Commandes de lecture">
      <Lecture mini />
      <button
        type="button"
        class="barre-nom"
        onClick={() => {
          sheet.value = '';
          page.value = 'main';
        }}
        aria-label="Ouvrir l’écran Jouer"
      >
        <b>{p ? p.title : s.fr}</b>
        <small>
          {e?.t ??
            (p && on && w
              ? `${(p.plan[w.i] as Partial<Partie>).titre ?? p.plan[w.i].name} ${w.k + 1}/${w.n}`
              : `${s.meter}, ${panel.value.bpm} par minute`)}
        </small>
      </button>
      <span class="barre-tempo">
        <Pad tap={() => tempo(panel.peek().bpm - 2)} label="Moins vite">
          −
        </Pad>
        <Pad tap={() => tempo(panel.peek().bpm + 2)} label="Plus vite">
          +
        </Pad>
      </span>
    </div>
  );
}
const famille = signal('');
/** Choix rapide : une famille, ses rythmes, un toucher. Le rythme change au premier temps suivant. */
export function ChoixRythme() {
  const s = style.value,
    id = s.region === 'perso' ? s.id : (s.de ?? s.id).split('~')[0],
    r = famille.value || (s.region === 'perso' && !own.value.some((x) => x.id === s.id) ? 'tunisie' : s.region),
    L = r === 'perso' ? own.value : STYLES.filter((x) => x.region === r);
  return (
    <>
      <div class="chips scroll colle">
        {REGIONS.filter((x) => x.id !== 'perso' || own.value.length).map((x) => (
          <Btn key={x.id} on={x.id === r} onClick={() => (famille.value = x.id)}>
            {x.fr}
          </Btn>
        ))}
      </div>
      {(r === 'perso' ? [{ fr: 'Mes rythmes' }] : GENRES.filter((g) => g.region === r)).map((g) => (
        <div key={g.fr}>
          <h3>{g.fr}</h3>
          <div class="cases">
            {L.filter((x) => r === 'perso' || x.genre === g.fr).map((x) => (
              <Btn key={x.id} on={x.id === id} onClick={() => pickStyle(x.id)}>
                <b>{x.fr}</b>
                <small>{x.meter}</small>
              </Btn>
            ))}
          </div>
        </div>
      ))}
      {!!s.vars?.length && (
        <div>
          <h3>Variantes de {s.fr.split(' : ')[0]}</h3>
          <Variantes s={s} />
        </div>
      )}
      <Btn
        cls="large"
        onClick={() => {
          setPrefs({ region: r });
          sheet.value = '';
          page.value = 'styles';
        }}
      >
        Écouter et comparer dans la bibliothèque
      </Btn>
    </>
  );
}
export function Variantes({ s, choisir = pickStyle }: { s: Style; choisir?: (id: string) => void }) {
  const [base, v] = (s.de ?? s.id).split('~');
  return (
    <div class="chips">
      <Btn on={!v} onClick={() => choisir(base)}>
        De base
      </Btn>
      {s.vars!.map((x) => (
        <Btn key={x.id} on={v === x.id} onClick={() => choisir(base + '~' + x.id)}>
          {x.fr[0].toUpperCase() + x.fr.slice(1)}
        </Btn>
      ))}
    </div>
  );
}
export function ChoixMaqam() {
  const p = panel.value,
    m = maqamById(p.maqam);
  return (
    <>
      <div class="cases">
        {MAQAMS.map((x) => (
          <Btn key={x.id} on={x.id === m.id} onClick={() => setMaqam(x.id)}>
            <b>{x.fr}</b>
            <Ar>{x.ar}</Ar>
          </Btn>
        ))}
      </div>
      <h3>Tonique</h3>
      <div class="tonics">
        {SOLFEGE.map((n, i) => (
          <Btn key={n} on={i === p.tonic} onClick={() => setTonic(i)}>
            {n}
          </Btn>
        ))}
      </div>
      <p class="note">{m.mood}</p>
      <Btn
        cls="large"
        onClick={() => {
          sheet.value = '';
          page.value = 'maqam';
        }}
      >
        Régler les quarts de ton
      </Btn>
    </>
  );
}
/** Commandes moins fréquentes de l'arrangeur, à un toucher de l'écran Jouer. */
export function Arrangeur() {
  const p = panel.value,
    s = style.value,
    set = (f: (q: typeof p) => void) => edit(f);
  return (
    <>
      <Btn cls="large" onClick={() => (sheet.value = 'volumes')}>
        Volumes de l’orchestre
      </Btn>
      <Seg
        label="Percussions"
        value={p.perc}
        set={(v) => set((q) => (q.perc = v))}
        options={[
          [2, 'Percussions'],
          [1, 'Légères'],
          [0, 'Sans'],
        ]}
      />
      <h3>Sons conseillés pour {s.fr}</h3>
      <div class="chips">
        {s.ots.map((v, i) => (
          <Btn key={v + i} on={p.parts.main.v === v} onClick={() => oneTouch(i)}>
            {voice(v).fr}
          </Btn>
        ))}
      </div>
      <Switch
        on={p.assorti}
        set={(v) =>
          set((q) => {
            q.assorti = v;
            if (v && s.ots[0]) q.parts.main = { ...q.parts.main, v: s.ots[0], on: true };
          })
        }
        hint="Chaque rythme amène son instrument : accordéon, oud, piano, saxophone… Choisir un son à la main l’arrête."
      >
        Le son suit le rythme
      </Switch>
      <h3>Hauteur</h3>
      <div class="deux">
        <Stepper
          label="Transposition"
          value={(p.trans > 0 ? '+' : '') + p.trans}
          down={() => set((q) => (q.trans = Math.max(-12, q.trans - 1)))}
          up={() => set((q) => (q.trans = Math.min(12, q.trans + 1)))}
          tap={() => set((q) => (q.trans = 0))}
          tapLabel="Remettre la transposition à zéro"
        />
        <Stepper
          label="Octave"
          value={(p.oct > 0 ? '+' : '') + p.oct}
          down={() => set((q) => (q.oct = Math.max(-2, q.oct - 1)))}
          up={() => set((q) => (q.oct = Math.min(2, q.oct + 1)))}
          tap={() => set((q) => (q.oct = 0))}
          tapLabel="Remettre l’octave à zéro"
        />
      </div>
      <h3>Accords</h3>
      <Seg
        label="Qui choisit les accords"
        value={p.chord}
        set={(v) => set((q) => (q.chord = v))}
        options={[
          [0, 'Touches d’accord'],
          [1, 'Main gauche'],
          [2, 'Tout le clavier'],
        ]}
      />
      <Switch on={p.acmp} set={(v) => set((q) => (q.acmp = v))} hint="Basse, accords et phrases avec les percussions.">
        Orchestre
      </Switch>
      <Switch on={p.autofill} set={(v) => set((q) => (q.autofill = v))} hint="Une relance annonce chaque changement de variation.">
        Relance automatique
      </Switch>
      <Switch on={p.metro} set={(v) => set((q) => (q.metro = v))}>
        Métronome
      </Switch>
      <Switch on={p.count > 0} set={(v) => set((q) => (q.count = v ? 1 : 0))} hint="Une mesure pour rien avant le départ.">
        Décompte
      </Switch>
      <Switch on={prefs.value.accords} set={(v) => setPrefs({ accords: v })}>
        Montrer les touches d’accord
      </Switch>
    </>
  );
}

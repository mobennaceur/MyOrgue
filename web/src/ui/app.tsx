import { render } from 'preact';
import { effect, signal, useSignalEffect } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { shield } from '../engine/web.ts';
import { essai } from '../state/essai.ts';
import { voice } from '../music/voices.ts';
import { refresh } from '../state/record.ts';
import { alone, newer, settle } from '../state/place.ts';
import {
  boot,
  cents,
  edit,
  finEcoute,
  go,
  page,
  type Page,
  panel,
  playPause,
  prefs,
  say,
  setPrefs,
  sheet,
  stop,
  tempo,
  toast,
} from '../state/store.ts';
import { lu } from '../state/extrait.ts';
import { cx, Icon, Pad } from './bits.tsx';
import { Install, installing } from './install.tsx';
import { Keys, lettres, MiniMap, Quarters, screenW, Stick } from './keys.tsx';
import { Accords, Barre, JouerPage } from './jouer.tsx';
import { KeyboardPage } from './voices.tsx';
import { StylesPage } from './styles.tsx';
import { RepertoirePage } from './repertoire.tsx';
import { PlusPage } from './plus.tsx';
import { MaqamPage } from './maqam.tsx';
import { OudPage } from './oud.tsx';
import { LibraryPage } from './library.tsx';
import { MixerPage } from './mixer.tsx';
import { SettingsPage } from './settings.tsx';
import { Sheets } from './sheets.tsx';
const ONGLETS: { id: Page; nom: string }[] = [
  { id: 'main', nom: 'Jouer' },
  { id: 'styles', nom: 'Rythmes' },
  { id: 'repertoire', nom: 'Répertoire' },
  { id: 'plus', nom: 'Plus' },
];
const VIEW: Record<Page, () => preact.JSX.Element> = {
  main: JouerPage,
  styles: StylesPage,
  repertoire: RepertoirePage,
  plus: PlusPage,
  keyboard: KeyboardPage,
  maqam: MaqamPage,
  oud: OudPage,
  library: LibraryPage,
  mixer: MixerPage,
  settings: SettingsPage,
};
/** Pages rangées sous Plus : elles gardent un titre et un retour. */
const SOUS: Partial<Record<Page, string>> = {
  keyboard: 'Sons superposés et toucher',
  maqam: 'Maqâms et quarts de ton',
  oud: 'Accompagner mon oud',
  library: 'Enregistrements, fichiers et projets',
  mixer: 'Mixage',
  settings: 'Réglages',
};
/** Pages où le clavier reste utile sous les réglages. */
const AVEC_CLAVIER: Page[] = ['keyboard', 'maqam', 'mixer', 'oud'];
const sus = signal(false);
function Outils() {
  const p = panel.value;
  return (
    <div class="side">
      <Stick />
      <Pad
        cls="mini-pad"
        on={sus.value}
        tap={() => {
          sus.value = !sus.peek();
          H.send([O.CMD_SUSTAIN, +sus.peek()]);
        }}
        label="Sustain"
      >
        Sust.
      </Pad>
      <Pad
        cls="mini-pad"
        on={p.firdash}
        tap={() => {
          if (!p.firdash && !voice(p.parts.main.v).p[O.PG_PLUCK]) say('Le firdash agit sur l’oud, le qanun, le buzuq et le saz.');
          edit((q) => {
            q.firdash = !q.firdash;
          });
        }}
        label="Firdash, trémolo des instruments à plectre"
      >
        Fird.
      </Pad>
    </div>
  );
}
function Dock() {
  const pr = prefs.value;
  return (
    <div class="dock">
      {pr.accords && panel.value.chord === 0 && panel.value.acmp && <Accords />}
      {pr.outils && <Quarters />}
      <div class="dock-tete">
        <MiniMap />
        <button type="button" class={cx('outils', pr.outils && 'on')} aria-pressed={pr.outils} onClick={() => setPrefs({ outils: !pr.outils })}>
          {pr.outils ? 'Moins' : 'Quarts de ton et molette'}
        </button>
      </div>
      <div class="bed">
        {pr.outils && <Outils />}
        <Keys />
      </div>
    </div>
  );
}
function App() {
  const id = page.value,
    V = VIEW[id],
    main = id === 'main',
    sous = SOUS[id],
    flat = screenW.value > innerHeight && innerHeight <= 540,
    peut = main || AVEC_CLAVIER.includes(id),
    dock = main || (peut && (flat ? prefs.value.dockWide : prefs.value.dock)),
    toggle = () => setPrefs(flat ? { dockWide: !prefs.peek().dockWide } : { dock: !prefs.peek().dock });
  useSignalEffect(() => {
    void page.value;
    document.querySelector('.view')?.scrollTo(0, 0);
  });
  // l'écoute d'un rythme se termine quand on quitte la bibliothèque : l'orchestre revient
  useSignalEffect(() => {
    if (page.value !== 'styles' && page.value !== 'repertoire') finEcoute();
  });
  useEffect(() => {
    void boot()
      .then(() => refresh())
      .then(() => {
        settle();
        // l'application native a le droit de jouer tout de suite ; dans Safari, tout est prêt et le premier toucher ouvre le son
        if (!isApp())
          return void effect(() => {
            if (!installing.value) void H.prepare().catch(() => {});
          });
        const t = location.search.includes('essai');
        void H.start().then(() => {
          if (t) void essai();
        });
      });
    const vis = () => {
      if (document.visibilityState === 'visible') setTimeout(() => void H.check(), 350);
    };
    document.addEventListener('visibilitychange', vis);
    addEventListener('pageshow', vis);
    return () => {
      document.removeEventListener('visibilitychange', vis);
      removeEventListener('pageshow', vis);
    };
  }, []);
  return (
    <div class={cx('frame', main && 'is-main', !dock && 'no-dock', flat && 'flat', 'p-' + id)}>
      <nav class="tabs" aria-label="Pages">
        <span class="marque" aria-hidden="true">
          MyOrgue
        </span>
        {ONGLETS.map((p) => {
          const on = id === p.id || (p.id === 'plus' && !!sous);
          return (
            <button
              type="button"
              key={p.id}
              class={cx(on && 'on')}
              aria-current={on ? 'page' : undefined}
              onClick={() => {
                sheet.value = '';
                page.value = p.id;
              }}
            >
              <Icon n={p.id === 'plus' ? 'plus4' : p.id} />
              <span>{p.nom}</span>
            </button>
          );
        })}
      </nav>
      <main class={cx('body', sheet.value && 'has-sheet')}>
        <div class="under" {...(sheet.value ? { inert: true } : {})}>
          {sous && (
            <header class="sous">
              <button type="button" onClick={() => (page.value = 'plus')} aria-label="Retour à Plus">
                <Icon n="back" /> Plus
              </button>
              <h1>{sous}</h1>
            </header>
          )}
          <div class={cx('view', main && 'view-jouer')}>
            <V />
          </div>
        </div>
        <Sheets />
      </main>
      {!main && (
        <div class="mini-row">
          <Barre />
          {peut && (
            <button
              type="button"
              class="dock-toggle"
              aria-pressed={dock}
              aria-label={dock ? 'Masquer le clavier' : 'Afficher le clavier'}
              onClick={toggle}
            >
              <Icon n="keys" />
            </button>
          )}
        </div>
      )}
      {dock && <Dock />}
      {installing.value && <Install />}
      {toast.value && (
        <div class="toast" role="status">
          {toast.value}
        </div>
      )}
      {H.problem.value ? (
        <div class="toast bad" role="alert">
          <span>{H.problem.value}</span>
          <button
            type="button"
            onClick={() => {
              H.problem.value = '';
              H.retry();
            }}
          >
            Réessayer
          </button>
        </div>
      ) : (
        newer.value && (
          <div class="toast news" role="status">
            <span>Une nouvelle version de MyOrgue est prête.</span>
            <button type="button" onClick={() => location.reload()}>
              L’ouvrir
            </button>
          </div>
        )
      )}
    </div>
  );
}
/* Clavier de l'ordinateur, par place des touches : la rangée du milieu joue les blanches, celle du dessus les noires, quelle que soit la langue. */
const RANG = [
    'KeyA',
    'KeyW',
    'KeyS',
    'KeyE',
    'KeyD',
    'KeyF',
    'KeyT',
    'KeyG',
    'KeyY',
    'KeyH',
    'KeyU',
    'KeyJ',
    'KeyK',
    'KeyO',
    'KeyL',
    'KeyP',
    'Semicolon',
    'Quote',
  ],
  pressed = new Map<string, number>();
addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.metaKey || e.ctrlKey || e.altKey || (/INPUT|TEXTAREA|SELECT/.test(t.tagName) && (t as HTMLInputElement).type !== 'range')) return;
  const k = RANG.indexOf(e.code);
  if (k >= 0) {
    if (e.repeat) return;
    const n = lettres.peek().base + k;
    lettres.value = { ...lettres.peek(), vu: true, noms: { ...lettres.peek().noms, [e.code]: e.key.length === 1 ? e.key.toUpperCase() : e.key } };
    pressed.set(e.code, n);
    return H.keyDown(n, 0.82);
  }
  const bouton = t.closest?.('button, a, [role=slider], input'),
    auClavier = !!bouton && bouton.matches(':focus-visible');
  if (e.code === 'Space') {
    if (auClavier || e.repeat) return;
    e.preventDefault();
    return playPause();
  }
  if (e.code === 'Escape') {
    if (sheet.peek()) return void (sheet.value = '');
    return stop();
  }
  if (e.code === 'KeyZ' || e.code === 'KeyX') {
    const b = Math.max(36, Math.min(72, lettres.peek().base + (e.code === 'KeyX' ? 12 : -12)));
    lettres.value = { ...lettres.peek(), base: b };
    return;
  }
  const v = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
  if (v >= 0 && !e.repeat) return go(v + 1);
  if (e.code === 'Digit5' && !e.repeat && H.playing.peek()) return go(O.SEC_FILL_A);
  if (e.code === 'Digit6' && !e.repeat && H.playing.peek()) return go(O.SEC_ENDING);
  if (!auClavier && (e.code === 'ArrowUp' || e.code === 'ArrowDown') && page.peek() === 'main' && !sheet.peek()) {
    e.preventDefault();
    tempo(panel.peek().bpm + (e.code === 'ArrowUp' ? 1 : -1));
  }
});
addEventListener('keyup', (e) => {
  const n = pressed.get(e.code);
  if (n !== undefined) {
    pressed.delete(e.code);
    H.keyUp(n);
  }
});
if (alone()) document.documentElement.dataset.alone = '';
// iOS n'ouvre la sortie audio que dans un toucher : chacun d'eux passe donc d'abord par le moteur
for (const g of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown'])
  addEventListener(g, () => installing.peek() || H.touch(), { capture: true, passive: true });
for (const g of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(g, (e) => e.preventDefault(), { passive: false });
/** Lecture seule, pour les essais automatiques. */
(window as any).__orgue = {
  raw: H.raw,
  panel: () => panel.peek(),
  page: () => page.peek(),
  extrait: () => lu.peek(),
  cents: () => cents.peek(),
  son: () => ({
    pret: H.primed() && !H.loading.peek().length,
    marche: H.power.peek(),
    attente: H.loading.peek().length,
    probleme: H.problem.peek(),
    horloge: (H.link as any)?.ctx?.currentTime ?? 0,
    etat: (H.link as any)?.ctx?.state,
    silence: shield(),
  }),
};
render(<App />, document.getElementById('app')!);

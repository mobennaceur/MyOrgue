import { render } from 'preact';
import { useSignalEffect } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { essai } from '../state/essai.ts';
import { voice } from '../music/voices.ts';
import { refresh } from '../state/record.ts';
import { boot, cents, edit, page, type Page, panel, prefs, ready, say, setPrefs, sheet, toast } from '../state/store.ts';
import { Ar, cx, Icon, Pad } from './bits.tsx';
import { Keys, MiniMap, Quarters, screenW, Stick } from './keys.tsx';
import { MainPage } from './main.tsx';
import { KeyboardPage } from './voices.tsx';
import { StylesPage } from './styles.tsx';
import { MaqamPage } from './maqam.tsx';
import { OudPage } from './oud.tsx';
import { LibraryPage } from './library.tsx';
import { MixerPage } from './mixer.tsx';
import { SettingsPage } from './settings.tsx';
import { Sheets } from './sheets.tsx';
import { Screen } from './screen.tsx';
import { MiniTransport } from './transport.tsx';
const PAGES: { id: Page; name: string; full: string }[] = [
  { id: 'main', name: 'Panneau', full: 'Panneau principal' },
  { id: 'keyboard', name: 'Clavier', full: 'Clavier et voix' },
  { id: 'styles', name: 'Rythmes', full: 'Rythmes' },
  { id: 'maqam', name: 'Maqâm', full: 'Maqâms et quarts de ton' },
  { id: 'oud', name: 'Oud', full: 'Accompagnement pour l’oud' },
  { id: 'library', name: 'Morceaux', full: 'Bibliothèque musicale' },
  { id: 'mixer', name: 'Mixage', full: 'Table de mixage' },
  { id: 'settings', name: 'Réglages', full: 'Réglages' },
];
const VIEW = {
  main: MainPage,
  keyboard: KeyboardPage,
  styles: StylesPage,
  maqam: MaqamPage,
  oud: OudPage,
  library: LibraryPage,
  mixer: MixerPage,
  settings: SettingsPage,
};
export const sustain = { on: false };
function PowerOn() {
  const s = H.power.value;
  if (s === 'on') return null;
  const again = s === 'asleep';
  return (
    <div class="power" role="dialog" aria-label="Mise en marche">
      <div class="power-in">
        <Ar cls="power-ar">أورغي</Ar>
        <h1>MyOrgue</h1>
        <p>
          {again
            ? 'iOS a mis le son en pause. Touchez pour reprendre, vos réglages sont intacts.'
            : 'Clavier arrangeur oriental, 61 touches, quarts de ton et rythmes arabes.'}
        </p>
        <button type="button" class="power-btn" disabled={s === 'starting' || !ready.value} onClick={() => void H.start()}>
          {s === 'starting' ? 'Mise en marche…' : again ? 'Reprendre' : 'Allumer'}
        </button>
        {H.problem.value && (
          <p class="err" role="alert">
            {H.problem.value}
          </p>
        )}
        <p class="quiet">Montez le volume. Si rien ne sort, vérifiez le bouton Silence de l’iPhone.</p>
      </div>
    </div>
  );
}
function Dock() {
  const p = panel.value,
    pr = prefs.value;
  return (
    <div class="dock">
      <div class="dock-bar">
        <Quarters />
      </div>
      <MiniMap />
      <div class="bed">
        {pr.ribbon && (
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
        )}
        <Keys />
      </div>
    </div>
  );
}
import { signal } from '@preact/signals';
const sus = signal(false);
function App() {
  const V = VIEW[page.value],
    main = page.value === 'main',
    flat = screenW.value > innerHeight && innerHeight <= 540,
    dock = flat ? main || prefs.value.dockWide : main || prefs.value.dock,
    toggle = () => setPrefs(flat ? { dockWide: !prefs.peek().dockWide } : { dock: !prefs.peek().dock });
  useSignalEffect(() => {
    void page.value;
    document.querySelector('.view')?.scrollTo(0, 0);
  });
  useEffect(() => {
    void boot()
      .then(() => refresh())
      .then(() => {
        if (!isApp()) return;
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
    <div class={cx('frame', main && 'is-main', !dock && 'no-dock', flat && 'flat', 'p-' + page.value)}>
      <nav class="tabs" aria-label="Pages">
        {PAGES.map((p) => (
          <button
            type="button"
            key={p.id}
            class={cx(page.value === p.id && 'on')}
            aria-current={page.value === p.id ? 'page' : undefined}
            aria-label={p.full}
            onClick={() => {
              sheet.value = '';
              page.value = p.id;
            }}
          >
            <Icon n={p.id} />
            <span>{p.name}</span>
          </button>
        ))}
      </nav>
      <main class={cx('body', sheet.value && 'has-sheet')}>
        <div class="under" {...(sheet.value ? { inert: true } : {})}>
          {main ? (
            <MainPage />
          ) : (
            <>
              {!(flat && dock) && <Screen />}
              <div class="view">
                <V />
              </div>
            </>
          )}
        </div>
        <Sheets />
      </main>
      {!main && !(flat && dock) && (
        <div class="mini-row">
          <MiniTransport />
          <button
            type="button"
            class="dock-toggle"
            aria-pressed={dock}
            aria-label={dock ? 'Masquer le clavier' : 'Afficher le clavier'}
            onClick={toggle}
          >
            <Icon n="keys" />
          </button>
        </div>
      )}
      {!main && flat && dock && (
        <button type="button" class="dock-toggle float" aria-pressed={true} aria-label="Masquer le clavier" onClick={toggle}>
          <Icon n="close" />
        </button>
      )}
      {dock && <Dock />}
      <PowerOn />
      {toast.value && (
        <div class="toast" role="status">
          {toast.value}
        </div>
      )}
      {H.power.value === 'on' && H.problem.value && (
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
      )}
    </div>
  );
}
addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
  const k = 'qzsedftgyhujkolpm'.indexOf(e.key.toLowerCase());
  if (k >= 0 && H.power.peek() === 'on') {
    pressed.set(e.key.toLowerCase(), 60 + k);
    H.keyDown(60 + k, 0.8);
  }
});
const pressed = new Map<string, number>();
addEventListener('keyup', (e) => {
  const n = pressed.get(e.key.toLowerCase());
  if (n !== undefined) {
    pressed.delete(e.key.toLowerCase());
    H.keyUp(n);
  }
});
if ('serviceWorker' in navigator && !isApp()) navigator.serviceWorker.register('sw.js').catch(() => {}); // refusé dans un aperçu : l'application marche quand même, avec Internet
for (const g of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(g, (e) => e.preventDefault(), { passive: false });
/** Lecture seule, pour les essais automatiques. */
(window as any).__orgue = { raw: H.raw, panel: () => panel.peek(), cents: () => cents.peek() };
render(<App />, document.getElementById('app')!);

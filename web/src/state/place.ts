/* Où tourne MyOrgue : application native, écran d'accueil, onglet de Safari ou page encadrée. Garde aussi l'écran allumé, les sons hors ligne et annonce les nouvelles versions. */
import { effect, signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import { ask, isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { onIOS, shield } from '../engine/web.ts';
import { recording } from './record.ts';
import { piece, playStop, say, style } from './store.ts';
/** Page montrée dans une autre, comme l'aperçu. */
export const framed = (() => {
  try {
    return window.top !== window;
  } catch {
    return true;
  }
})();
/** Ouvert depuis son icône : plein écran, avec sa mémoire à lui. */
export const alone = (): boolean => (navigator as any).standalone === true || matchMedia('(display-mode: standalone)').matches;
/** Onglet de Safari sur iPhone ou iPad : c'est là que l'on propose l'installation. */
export const inSafari = (): boolean => onIOS && !isApp() && !framed && !alone();
// ----- écran allumé pendant que ça joue -----
let lock: { release(): Promise<void> } | null = null,
  want = false;
async function awake(on: boolean): Promise<void> {
  want = on;
  try {
    if (isApp()) return void (await ask('awake', +on));
    if (on && !lock) {
      const l = await (navigator as any).wakeLock?.request('screen');
      if (!l) return;
      l.addEventListener('release', () => lock === l && (lock = null));
      if (want) lock = l;
      else await l.release();
    } else if (!on && lock) {
      const l = lock;
      lock = null;
      await l.release();
    }
  } catch {
    /* économie d'énergie, ou navigateur qui ne sait pas faire : l'écran s'éteindra comme d'habitude */
  }
}
// ----- hors ligne et nouvelles versions -----
export const kept = signal<{ n: number; of: number } | null>(null),
  newer = signal(false);
const worker = !isApp() && 'serviceWorker' in navigator ? navigator.serviceWorker : null;
/** Range toutes les banques de sons dans l'appareil. */
export async function keepSounds(): Promise<boolean> {
  if (!worker) return false;
  const r = await Promise.race([worker.ready, new Promise<null>((n) => setTimeout(n, 8000, null))]);
  if (!r?.active) return false;
  void navigator.storage?.persist?.();
  r.active.postMessage('sons');
  return true;
}
// ----- écran verrouillé -----
/** Depuis iOS 18.4, un site réglé comme lecteur de musique continue écran verrouillé ; l'écran de verrouillage lance et arrête l'accompagnement. */
function behind(): void {
  const m = navigator.mediaSession;
  if (m && !isApp() && !framed) {
    effect(() => {
      const on = H.playing.value || H.songOn.value || H.audioOn.value;
      m.metadata = new MediaMetadata({
        title: piece.value?.title ?? style.value.fr,
        artist: 'MyOrgue',
        artwork: [{ src: new URL('icons/icon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }],
      });
      m.playbackState = on ? 'playing' : 'paused';
    });
    m.setActionHandler('play', () => {
      if (!H.playing.peek()) playStop();
      void H.start();
    });
    m.setActionHandler('pause', () => {
      H.send([O.CMD_STOP], [O.CMD_SONG_STOP], [O.CMD_AUDIO_STOP]);
    });
  }
  let was = false;
  const cut = () => {
    H.send([O.CMD_STOP]);
    say('Le rythme est arrêté : iOS a coupé le son hors de l’écran.', 5000);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      was = H.playing.peek();
      // dans une page encadrée le son est toujours coupé : on arrête avant, sinon le rythme repartirait tout seul au retour
      if (was && onIOS && !isApp() && shield() !== 'réglage') cut();
      // plus rien ne joue : la sortie se ferme, pour la batterie et pour les autres lecteurs. Elle se rouvre au retour
      setTimeout(() => {
        if (document.hidden && onIOS && !busy()) H.link?.rest?.();
      }, 2500);
      return;
    }
    if (want) void awake(true);
    if (was && !isApp() && H.power.peek() === 'asleep') cut();
  });
}
const busy = () => H.playing.value || H.songOn.value || H.audioOn.value || recording.value;
export function settle(): void {
  effect(() => void awake(busy()));
  behind();
  if (!worker) return;
  if (worker.controller) worker.addEventListener('controllerchange', () => (newer.value = true));
  worker.addEventListener('message', (e) => {
    if (e.data?.sur) kept.value = { n: e.data.sons, of: e.data.sur };
  });
  worker
    .register('sw.js')
    .then((r) => {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) r.update().catch(() => {});
      });
      if (alone()) setTimeout(() => void keepSounds(), 5000);
    })
    .catch(() => {}); // refusé dans un aperçu : l'application marche quand même, avec Internet
}

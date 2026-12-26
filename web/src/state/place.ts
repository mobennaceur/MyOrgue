/* Où tourne MyOrgue : application native, écran d'accueil, onglet de Safari ou page encadrée. Garde aussi l'écran allumé, les sons hors ligne et annonce les nouvelles versions. */
import { effect, signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import { ask, isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { onIOS } from '../engine/web.ts';
import { recording } from './record.ts';
import { say } from './store.ts';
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
export function settle(): void {
  effect(() => void awake(H.playing.value || H.songOn.value || H.audioOn.value || recording.value));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      if (want) void awake(true);
      return;
    }
    // iOS coupe une page dès qu'elle quitte l'écran : le rythme s'arrête, plutôt que de repartir tout seul au retour
    if (onIOS && !isApp() && H.playing.peek()) {
      H.send([O.CMD_STOP]);
      say('Le rythme s’est arrêté : iOS coupe le son d’une page qui quitte l’écran.', 5000);
    }
  });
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

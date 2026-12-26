/* Entrée et sortie de fichiers : partage iOS, téléchargement, ou feuille de partage de l'application native. */
import { ask, blob as sendBlob, isApp } from '../engine/ios.ts';
export const clean = (s: string): string =>
  s
    .normalize('NFC')
    .replace(/[^\p{L}\d ._-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60) || 'MyOrgue';
/** Aperçu dans une page tierce : le navigateur y interdit téléchargement et partage. */
const framed = (() => {
  try {
    return window.top !== window;
  } catch {
    return true;
  }
})();
/** Doit partir d'un toucher : iOS refuse le partage sinon. */
export async function give(name: string, b: Blob): Promise<'partage' | 'fichier'> {
  if (framed) throw new Error('cet aperçu ne peut pas créer de fichier. Installez MyOrgue sur l’iPhone pour exporter.');
  if (isApp()) {
    await ask('share', name, await sendBlob(await b.arrayBuffer()));
    return 'partage';
  }
  const f = new File([b], name, { type: b.type });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ files: [f], title: name });
      return 'partage';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'partage';
    }
  }
  const u = URL.createObjectURL(b),
    a = document.createElement('a');
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  return 'fichier';
}
export const choose = (accept: string, many = false): Promise<File[]> =>
  new Promise((ok) => {
    const i = document.createElement('input');
    i.type = 'file';
    if (!/\.sf/.test(accept) || !/iP(hone|ad|od)|Mac.*Touch/.test(navigator.userAgent + (navigator.maxTouchPoints > 1 ? 'Touch' : '')))
      i.accept = accept;
    /* iOS ne connaît pas .sf2 et grise le fichier */ i.multiple = many;
    i.style.cssText = 'position:fixed;left:-99px;opacity:0';
    document.body.append(i);
    i.onchange = () => {
      ok([...(i.files ?? [])]);
      i.remove();
    };
    i.addEventListener('cancel', () => {
      ok([]);
      i.remove();
    });
    i.click();
  });
export const duration = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const weight = (n = 0): string => (n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1e3)) + ' Ko');

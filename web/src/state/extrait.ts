/* Écoute de l'original : l'extrait officiel de 30 secondes du catalogue d'Apple, lu en direct sur le réseau et jamais enregistré. */
import { effect, signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import data from '../music/extraits.json' with { type: 'json' };
export interface Extrait {
  id: number;
  pays: string;
  artiste: string;
  titre: string;
  album: string;
  duree: number;
  extrait: string;
  page: string;
}
export const extraitDe = (id: string): Extrait | undefined => (data as Record<string, Extrait>)[id];
export const lu = signal<{ id: string; etat: 'charge' | 'joue' | 'erreur'; t: number } | null>(null);
let a: HTMLAudioElement | null = null;
export function finExtrait(): void {
  if (a) {
    a.pause();
    a.removeAttribute('src');
    a.load();
  }
  a = null;
  lu.value = null;
}
/** À appeler dans le toucher : c'est la seule façon d'ouvrir le son sur iPhone. */
export function ecouterExtrait(id: string): void {
  const x = extraitDe(id);
  if (!x) return;
  if (lu.peek()?.id === id && lu.peek()!.etat !== 'erreur') return finExtrait();
  finExtrait();
  const el = new Audio(),
    dit = (etat: 'charge' | 'joue' | 'erreur') => {
      if (a === el) lu.value = { id, etat, t: el.currentTime };
    };
  a = el;
  el.preload = 'none';
  el.src = x.extrait;
  el.onplaying = () => dit('joue');
  el.ontimeupdate = () => dit('joue');
  el.onended = () => a === el && finExtrait();
  el.onerror = () => dit('erreur');
  lu.value = { id, etat: 'charge', t: 0 };
  el.play().catch(() => dit('erreur'));
}
// l'instrument et l'extrait ne jouent jamais ensemble
effect(() => {
  if (H.playing.value && !H.paused.value && lu.peek()) finExtrait();
});
export const adresseYouTube = (artiste: string, titre: string): string =>
  'https://www.youtube.com/results?' + new URLSearchParams({ search_query: artiste + ' ' + titre });

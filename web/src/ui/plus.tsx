/* Plus : les fonctions avancées, rangées par usage. */
import type { ComponentChildren } from 'preact';
import { alone } from '../state/place.ts';
import { page, type Page, regs, sheet } from '../state/store.ts';
import { takes } from '../state/record.ts';
import { Icon } from './bits.tsx';
import { installing } from './install.tsx';
const Lien = ({ icone, nom, dit, va }: { icone: string; nom: string; dit: ComponentChildren; va: () => void }) => (
  <li>
    <button type="button" class="lien" aria-label={nom} onClick={va}>
      <Icon n={icone} />
      <span>
        <b>{nom}</b>
        <small>{dit}</small>
      </span>
      <Icon n="next" />
    </button>
  </li>
);
const aller = (p: Page) => () => {
    sheet.value = '';
    page.value = p;
  },
  ouvrir = (s: string) => () => (sheet.value = s);
export function PlusPage() {
  return (
    <div class="page">
      <h2>Jouer autrement</h2>
      <ul class="liens">
        <Lien icone="oud" nom="Accompagner mon oud" dit="Intensité, parcours du maqâm, taqsim et bourdon" va={aller('oud')} />
        <Lien icone="maqam" nom="Maqâms et quarts de ton" dit="Accordage de chaque note, gammes personnelles" va={aller('maqam')} />
        <Lien icone="styles" nom="Arrangeur" dit="Intro, break, accords, transposition, métronome" va={ouvrir('arrangeur')} />
      </ul>
      <h2>Le son</h2>
      <ul class="liens">
        <Lien
          icone="keyboard"
          nom="Sons superposés et toucher"
          dit="Deux ou trois sons à la fois, main gauche, partage du clavier"
          va={aller('keyboard')}
        />
        <Lien icone="mixer" nom="Mixage" dit="Volume et timbre de chaque instrument" va={aller('mixer')} />
        <Lien icone="settings" nom="Effets" dit="Réverbération, écho, chorus, égaliseur" va={ouvrir('effects')} />
        <Lien icone="save" nom="Mémoires" dit={`${regs.value.filter(Boolean).length} réglages gardés sur 32`} va={ouvrir('memory')} />
      </ul>
      <h2>Mes créations</h2>
      <ul class="liens">
        <Lien
          icone="library"
          nom="Enregistrements, fichiers et projets"
          dit={`${takes.value.length} prises ; fichiers MIDI et audio, export WAV et MIDI`}
          va={aller('library')}
        />
      </ul>
      <h2>L’application</h2>
      <ul class="liens">
        <Lien icone="settings" nom="Réglages" dit="Son, clavier MIDI, hors connexion, sauvegarde, sources" va={aller('settings')} />
        {!alone() && (
          <Lien
            icone="addbox"
            nom="Installer sur l’écran d’accueil"
            dit="Une icône, plein écran, sans connexion"
            va={() => (installing.value = true)}
          />
        )}
      </ul>
    </div>
  );
}

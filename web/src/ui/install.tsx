/* Mettre MyOrgue sur l'écran d'accueil. Montré seulement dans Safari sur iPhone : la version installée a sa propre mémoire,
   ce qui est réglé dans le navigateur n'y passe pas. Les mots entre guillemets sont ceux que l'iPhone affiche, dans sa langue. */
import { signal } from '@preact/signals';
import { styleById } from '../music/styles/index.ts';
import { inSafari } from '../state/place.ts';
import { Ar, Icon } from './bits.tsx';
import { Rosace } from './screen.tsx';
const KEY = 'myorgue.ici',
  stays = () => {
    try {
      return !!localStorage.getItem(KEY);
    } catch {
      return false;
    }
  },
  WORDS: Record<string, [string, string, string]> = {
    fr: ['Partager', 'Sur l’écran d’accueil', 'Ajouter'],
    ar: ['مشاركة', 'إضافة إلى الصفحة الرئيسية', 'إضافة'],
    en: ['Share', 'Add to Home Screen', 'Add'],
  };
export const installing = signal(inSafari() && !stays());
/** Depuis Safari 26, le bouton de partage est derrière les trois points, à côté de l'adresse. */
const dots = +(/Version\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0) >= 26,
  Said = (p: { children: string }) => <bdi class="said">« {p.children} »</bdi>;
export function Install() {
  const [share, home, add] = WORDS[navigator.language.slice(0, 2)] ?? WORDS.en;
  return (
    <section class="install" aria-labelledby="install-t">
      <div class="install-in">
        <div class="install-top">
          <Rosace size={118} still={styleById('maqsum')} />
          <Ar cls="install-ar">أورغي</Ar>
        </div>
        <h1 id="install-t">Installez MyOrgue sur l’iPhone</h1>
        <p>Il s’ouvre alors en plein écran depuis son icône et joue sans connexion. Vos réglages restent dans le téléphone.</p>
        <ol>
          <li>
            <span class="touche">
              <Icon n={dots ? 'more' : 'share'} fill={dots} />
            </span>
            <span>
              {dots ? 'Touchez les trois points à côté de l’adresse, puis ' : 'Touchez le bouton '}
              <Said>{share}</Said>
            </span>
          </li>
          <li>
            <span class="touche">
              <Icon n="addbox" />
            </span>
            <span>
              Faites monter la liste et choisissez <Said>{home}</Said>, puis <Said>{add}</Said>
            </span>
          </li>
          <li>
            <img src="icons/icon-180.png" width="46" height="46" alt="" />
            <span>Ouvrez MyOrgue avec son icône et jouez</span>
          </li>
        </ol>
        <button
          type="button"
          class="install-skip"
          onClick={() => {
            try {
              localStorage.setItem(KEY, '1');
            } catch {
              /* pour cette fois seulement */
            }
            installing.value = false;
          }}
        >
          Jouer ici sans installer
        </button>
      </div>
    </section>
  );
}

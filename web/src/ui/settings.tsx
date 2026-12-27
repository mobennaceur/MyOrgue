/* Page Réglages : son, MIDI, hors ligne, banques, sauvegarde, sources et limites. */
import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { ask, isApp } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { onIOS, shield } from '../engine/web.ts';
import * as db from '../state/db.ts';
import { choose, clean, give, weight } from '../state/files.ts';
import { alone, framed, inSafari, keepSounds, kept } from '../state/place.ts';
import { dropBank, importBank } from '../state/projects.ts';
import { refresh, takes } from '../state/record.ts';
import { edit, favs, oud, own, ownPieces, panel, prefs, regs, say } from '../state/store.ts';
import { restore } from '../state/panel.ts';
import { scales } from './maqam.tsx';
import { Btn, Icon, Seg, Slider, Switch } from './bits.tsx';
import { installing } from './install.tsx';
export const VERSION = '3.0.0';
const saving = signal(false);
/** Range toutes les banques de sons dans l'appareil pour jouer sans connexion. */
async function offline() {
  saving.value = true;
  if (!(await keepSounds())) say('Impossible ici : ouvrez MyOrgue dans Safari ou depuis son icône.', 5000);
  setTimeout(() => (saving.value = false), 20000);
}
const checked = signal('');
/** Joue une note et relit ce qui sort : permet de savoir si le silence vient de MyOrgue ou du téléphone. */
async function hearing() {
  checked.value = 'Une note joue…';
  let top = 0;
  H.keyDown(69, 0.9);
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 20));
    top = Math.max(top, H.raw[O.ST_PEAK_L], H.raw[O.ST_PEAK_R]);
  }
  H.keyUp(69);
  const dB = Math.round(20 * Math.log10(Math.max(top, 1e-4)));
  checked.value =
    H.power.peek() !== 'on'
      ? 'L’iPhone n’a pas ouvert sa sortie audio. Touchez « Redémarrer le moteur audio », puis recommencez.'
      : dB < -55
        ? 'Le moteur tourne mais la note est muette. Vérifiez le volume et le son dans Mixage.'
        : `La note est sortie de MyOrgue à ${String(dB).replace('-', '−')} dB. Si vous ne l’avez pas entendue, montez le volume de l’iPhone et regardez si un casque ou une enceinte Bluetooth est connecté.`;
}
const webMidi = signal<string[] | null>(null);
async function connectMidi() {
  try {
    const m = await (navigator as any).requestMIDIAccess(),
      bind = () => {
        const l: string[] = [];
        m.inputs.forEach((i: any) => {
          l.push(i.name);
          i.onmidimessage = (e: any) => H.link?.midi([...e.data]);
        });
        webMidi.value = l;
      };
    m.onstatechange = bind;
    bind();
  } catch {
    say('Le navigateur a refusé l’accès aux claviers MIDI.', 5000);
  }
}
interface Backup {
  app: 'MyOrgue';
  kind: 'sauvegarde';
  v: 1;
  panel: unknown;
  regs: unknown;
  styles: unknown;
  pieces: unknown;
  prefs: unknown;
  oud: unknown;
  favs: unknown;
  scales: unknown;
  projects: db.Item[];
}
const backup = async () => {
  const b: Backup = {
    app: 'MyOrgue',
    kind: 'sauvegarde',
    v: 1,
    panel: panel.peek(),
    regs: regs.peek(),
    styles: own.peek(),
    pieces: ownPieces.peek(),
    prefs: prefs.peek(),
    oud: oud.peek(),
    favs: favs.peek(),
    scales: scales.peek(),
    projects: (await db.items()).filter((x) => x.kind === 'project'),
  };
  await give(
    clean('MyOrgue sauvegarde ' + new Date().toISOString().slice(0, 10)) + '.json',
    new Blob([JSON.stringify(b)], { type: 'application/json' }),
  );
};
const recall = async () => {
  const [f] = await choose('.json,application/json');
  if (!f) return;
  try {
    const b = JSON.parse(await f.text()) as Backup;
    if (b.app !== 'MyOrgue' || b.kind !== 'sauvegarde') throw new Error();
    own.value = b.styles as never;
    ownPieces.value = b.pieces as never;
    regs.value = (b.regs as { name: string; panel: unknown }[]).map((r) => r && { ...r, panel: restore(r.panel) });
    prefs.value = { ...prefs.peek(), ...(b.prefs as object) };
    oud.value = { ...oud.peek(), ...(b.oud as object) };
    favs.value = b.favs as string[];
    scales.value = b.scales as never;
    void db.set('scales', b.scales);
    for (const p of b.projects ?? []) await db.keep(p);
    panel.value = restore(b.panel);
    await refresh();
    say('Sauvegarde rétablie');
  } catch {
    say('Ce fichier n’est pas une sauvegarde MyOrgue.', 5000);
  }
};
function Live() {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), 500);
    return () => clearInterval(t);
  }, []);
  const l = H.latency.value,
    lim = 20 * Math.log10(Math.max(0.01, H.raw[O.ST_REDUCTION] || 1));
  return (
    <dl class="facts-list">
      <div>
        <dt>Moteur</dt>
        <dd>
          {H.power.value === 'on'
            ? isApp()
              ? 'natif, en marche'
              : 'navigateur, en marche'
            : H.power.value === 'asleep'
              ? 'en pause'
              : 'attend un toucher'}
        </dd>
      </div>
      {onIOS && !isApp() && (
        <div>
          <dt>Bouton Silence</dt>
          <dd>{shield() === 'aucune' ? 'peut couper le son' : 'sans effet sur MyOrgue'}</dd>
        </div>
      )}
      <div>
        <dt>Fréquence</dt>
        <dd>{(H.rate.value / 1000).toFixed(1).replace('.', ',')} kHz</dd>
      </div>
      <div>
        <dt>Retard annoncé</dt>
        <dd>{l ? Math.round(l * 1000) + ' ms' : 'inconnu'}</dd>
      </div>
      <div>
        <dt>Notes en cours</dt>
        <dd>{H.raw[O.ST_VOICES]} sur 112</dd>
      </div>
      <div>
        <dt>Limiteur</dt>
        <dd>{lim > -0.1 ? 'au repos' : '−' + Math.abs(lim).toFixed(1).replace('.', ',') + ' dB'}</dd>
      </div>
    </dl>
  );
}
export function SettingsPage() {
  const p = panel.value,
    k = kept.value,
    banks = takes.value.filter((x) => x.kind === 'bank'),
    [room, setRoom] = useState('');
  useEffect(() => {
    void navigator.storage?.estimate?.().then((e) => setRoom(weight(e.usage)));
  }, [takes.value.length]);
  return (
    <div class="page">
      <h2>Son</h2>
      <Live />
      <div class="chips">
        <Btn onClick={() => void hearing()}>Vérifier le son</Btn>
        <Btn onClick={() => H.send([O.CMD_ALL_OFF])}>Couper toutes les notes</Btn>
        <Btn
          onClick={() => {
            H.restart();
            say('Moteur audio redémarré');
          }}
        >
          Redémarrer le moteur audio
        </Btn>
      </div>
      {checked.value && (
        <p class="note" role="status">
          {checked.value}
        </p>
      )}
      <h2>Métronome</h2>
      <Switch
        on={p.metro}
        set={(v) =>
          edit((q) => {
            q.metro = v;
          })
        }
      >
        Métronome
      </Switch>
      <Slider
        label="Volume du métronome"
        value={p.metroVol}
        min={0}
        max={1}
        set={(v) =>
          edit((q) => {
            q.metroVol = v;
          })
        }
        show={(v) => Math.round(v * 100) + ' %'}
      />
      <Seg
        label="Décompte"
        value={p.count}
        set={(v) =>
          edit((q) => {
            q.count = v;
          })
        }
        options={[
          [0, 'Sans décompte'],
          [1, '1 mesure'],
          [2, '2 mesures'],
        ]}
      />
      <h2>Arrangeur</h2>
      <Slider
        label="Jeu humain des percussions"
        value={p.human}
        min={0}
        max={1}
        set={(v) =>
          edit((q) => {
            q.human = v;
          })
        }
        show={(v) => (v < 0.05 ? 'exact' : Math.round(v * 100) + ' %')}
      />
      <Switch
        on={p.autofill}
        set={(v) =>
          edit((q) => {
            q.autofill = v;
          })
        }
        hint="Une relance comble la mesure quand vous changez de variation."
      >
        Relance automatique
      </Switch>
      <h2>Claviers MIDI et audio externe</h2>
      {isApp() ? (
        <>
          <p class="note">
            {H.midiPorts.value.length
              ? 'Connectés : ' + H.midiPorts.value.join(', ') + '.'
              : 'Aucun clavier MIDI. Branchez-le en USB, avec un adaptateur si l’iPhone est en Lightning, ou associez-le en Bluetooth.'}
          </p>
          <div class="chips">
            <Btn onClick={() => void ask('bluetooth').catch(() => {})}>Associer un clavier Bluetooth</Btn>
          </div>
          <p class="note">
            Une interface audio USB ou une sortie casque est prise dès qu’elle est branchée. Le Bluetooth audio ajoute un retard sensible : préférez
            le fil pour jouer.
          </p>
        </>
      ) : 'requestMIDIAccess' in navigator ? (
        <>
          <p class="note">
            {webMidi.value
              ? webMidi.value.length
                ? 'Connectés : ' + webMidi.value.join(', ') + '.'
                : 'Aucun clavier branché.'
              : 'Ce navigateur accepte les claviers MIDI.'}
          </p>
          <Btn onClick={() => void connectMidi()}>Connecter un clavier MIDI</Btn>
        </>
      ) : (
        <p class="note">
          Safari sur iPhone ne donne pas accès aux claviers MIDI, ni en USB ni en Bluetooth. Il faut pour cela l’application native, fournie dans le
          même dépôt.
        </p>
      )}
      <h2>Sur l’iPhone, sans connexion</h2>
      {isApp() ? (
        <p class="note">Tous les sons sont dans l’application. Internet n’est jamais nécessaire.</p>
      ) : framed ? (
        <p class="note">Cet aperçu a besoin d’Internet. La version installée joue sans connexion.</p>
      ) : (
        <>
          <p class="note">
            {k && k.n === k.of
              ? `Les ${k.of} banques de sons sont dans l’appareil : MyOrgue joue sans connexion.`
              : alone()
                ? 'Les sons se rangent dans l’iPhone après l’ouverture, environ 9 Mo en tout.'
                : 'Chaque son est gardé dès sa première utilisation. Rangez-les tous avant de partir : environ 9 Mo.'}
          </p>
          <div class="chips">
            {!(k && k.n === k.of) && (
              <Btn onClick={() => void offline()} off={saving.value && !k}>
                <Icon n="save" /> {k ? `${k.n} sur ${k.of}` : 'Ranger tous les sons'}
              </Btn>
            )}
            {inSafari() && <Btn onClick={() => (installing.value = true)}>Installer sur l’écran d’accueil</Btn>}
          </div>
        </>
      )}
      {room && (
        <p class="note">
          Place occupée par MyOrgue : {room}.{!db.durable && ' La sauvegarde locale est refusée ici : vos réglages seront perdus à la fermeture.'}
        </p>
      )}
      <h2>Mes banques de sons</h2>
      <p class="note">Ajoutez une banque SoundFont (.sf2 ou .sf3) que vous possédez : ses instruments apparaissent dans la famille « Mes sons ».</p>
      <Btn onClick={() => void choose('.sf2,.sf3').then((f) => f[0] && importBank(f[0]))}>
        <Icon n="plus" /> Ajouter une banque
      </Btn>
      <ul class="list">
        {banks.map((b) => (
          <li key={b.id}>
            <div class="row static">
              <b>{b.name}</b>
              <small>{weight(b.size)}</small>
            </div>
            <button type="button" class="fav" aria-label={'Supprimer ' + b.name} onClick={() => void dropBank(b.id)}>
              <Icon n="trash" />
            </button>
          </li>
        ))}
      </ul>
      <h2>Sauvegarde</h2>
      <div class="chips">
        <Btn onClick={() => void backup().catch((e) => say(String(e.message), 5000))}>
          <Icon n="share" /> Exporter mes réglages
        </Btn>
        <Btn onClick={() => void recall()}>Rétablir une sauvegarde</Btn>
      </div>
      <h2>D’où viennent les sons</h2>
      <p class="note">
        <b>Enregistrés</b> : tous les instruments de l’accompagnement. Naked Drums (Wilkinson Audio, CC BY 4.0) ; Virtuosity Drums, VCSL et VSCO 2 CE
        (Versilian Studios, CC0) ; Swirly Drums, Meatbass, Shinyguitar, Black and Green Guitars et Horse Pulse (Karoryfer, CC0) ; Meta Open Sound
        (CC0) ; FreePats (CC0) ; Ganjo et Body Percussion (CC0) ; Salamander Grand Piano (Alexander Holm, CC BY 3.0) ; jRhodes3c, d’après jRhodes3d
        (Jeffrey Learman, CC BY 4.0) ; TinySOL (Ircam, CC BY 4.0) ; qanun et bendir de Barış Bozkurt (CC0) ; ney d’avnonsen (CC0) et d’ajaysm (CC BY
        4.0) ; darbouka de P. J. Cohen, riq de musicbrain, mazhar de Metzik (CC BY 4.0) ; choeur de FluidR3 (Frank Wen, MIT). Ces sons ont été coupés,
        accordés et égalisés.
      </p>
      <p class="note">
        <b>Rapprochés</b> : l’oud est fait de cordes de nylon jouées au plectre ; le buzuq, le saz et le mandole, de cordes d’acier ; le mizmar, la zurna,
        la ghaita et le mezoued, d’un chalumeau de cornemuse ; le guembri, d’une lyre pincée. Aucun enregistrement libre et complet de ces instruments
        n’a été trouvé.
      </p>
      <p class="note">
        <b>Synthèse</b> : orgues, nappes et sons synthé, à la main droite seulement. Aucune banque d’un clavier du commerce n’est copiée.
      </p>
      <h2>Limites connues</h2>
      <ul class="plain">
        <li>Une banque SoundFont d’oud, de buzuq ou de mizmar, si vous en avez une, remplace les sons rapprochés.</li>
        <li>Les rythmes marqués « à valider à l’oreille » sont des versions d’auteur, faute de notation publiée.</li>
        {!isApp() && <li>Écran verrouillé, l’accompagnement continue à partir d’iOS 18.4. Avant cette version, iOS coupe le son.</li>}
        <li>
          L’export MIDI porte les quarts de ton par la molette de hauteur : deux notes tenues ensemble sur un même canal partagent le même écart.
        </li>
      </ul>
      <p class="note quiet">MyOrgue {VERSION}</p>
    </div>
  );
}

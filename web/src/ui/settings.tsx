/* Page Réglages : son, MIDI, hors ligne, banques, sauvegarde, sources et limites. */
import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { ask, isApp } from '../engine/ios.ts';
import { assets } from '../engine/link.ts';
import * as O from '../engine/ops.ts';
import { VOICES } from '../music/voices.ts';
import * as db from '../state/db.ts';
import { choose, clean, give, weight } from '../state/files.ts';
import { dropBank, importBank } from '../state/projects.ts';
import { refresh, takes } from '../state/record.ts';
import { edit, favs, oud, own, ownPieces, panel, prefs, regs, say } from '../state/store.ts';
import { restore } from '../state/panel.ts';
import { scales } from './maqam.tsx';
import { Btn, Icon, Seg, Slider, Switch } from './bits.tsx';
export const VERSION = '1.0.0';
const packs = [...new Set(VOICES.map((v) => v.pack).filter(Boolean))] as string[],
  got = signal(-1);
/** Range toutes les banques de sons dans l'appareil pour jouer sans connexion. */
async function offline() {
  got.value = 0;
  try {
    for (const p of packs) {
      const r = await fetch(assets(`bank/${p}.obk`));
      if (!r.ok) throw new Error(String(r.status));
      await r.arrayBuffer();
      got.value++;
    }
    await navigator.storage?.persist?.();
    say('Tous les sons sont dans l’iPhone.');
  } catch {
    say('Téléchargement interrompu. Vérifiez la connexion puis recommencez.', 5000);
    got.value = -1;
  }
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
        <dd>{H.power.value === 'on' ? (isApp() ? 'natif, en marche' : 'navigateur, en marche') : 'à l’arrêt'}</dd>
      </div>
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
        <Btn
          onClick={() => {
            H.link?.close();
            H.power.value = 'asleep';
          }}
        >
          Redémarrer le moteur audio
        </Btn>
        <Btn onClick={() => H.send([O.CMD_ALL_OFF])}>Couper toutes les notes</Btn>
      </div>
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
      <h2>Jouer sans connexion</h2>
      {isApp() ? (
        <p class="note">Tous les sons sont dans l’application. Internet n’est jamais nécessaire.</p>
      ) : (
        <>
          <p class="note">Chaque son est gardé dès sa première utilisation. Téléchargez tout en une fois avant de partir : environ 9 Mo.</p>
          <Btn on={got.value === packs.length} onClick={() => void offline()} off={got.value >= 0 && got.value < packs.length}>
            <Icon n="save" />{' '}
            {got.value < 0 ? 'Télécharger tous les sons' : got.value < packs.length ? `${got.value} sur ${packs.length}` : 'Tous les sons sont là'}
          </Btn>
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
        <b>Enregistrés</b> : violon, cordes, flûte et contrebasse de VSCO 2 Community Edition ; piano de concert, piano droit, darbouka, daf et
        petites percussions de VCSL (Versilian Studios, domaine public CC0). Accordéon, basse, guitare, piano électrique, choeur et batterie de
        FluidR3 (Frank Wen, licence MIT).
      </p>
      <p class="note">
        <b>Modélisés</b> : oud, qanun, buzuq, saz, nay, ney, mizmar et zurna. Ce sont des calculs de cordes et de tuyaux, pas des enregistrements. Le
        modèle de l’oud vient de Mizan, calibré sur trois ouds réels ; les autres sont des réglages d’auteur.
      </p>
      <p class="note">
        <b>Synthèse</b> : orgues, nappes, cuivres et basse synthé, mezoued. Aucune banque d’un clavier du commerce n’est copiée.
      </p>
      <h2>Limites connues</h2>
      <ul class="plain">
        <li>Les instruments modélisés n’ont pas la richesse d’un enregistrement : une banque SoundFont d’oud ou de qanun peut les remplacer.</li>
        <li>Les rythmes marqués « à valider à l’oreille » sont des versions d’auteur, faute de notation publiée.</li>
        {!isApp() && <li>Sur iPhone, Safari coupe le son quand l’écran se verrouille ou que l’application passe à l’arrière-plan.</li>}
        <li>
          L’export MIDI porte les quarts de ton par la molette de hauteur : deux notes tenues ensemble sur un même canal partagent le même écart.
        </li>
      </ul>
      <p class="note quiet">MyOrgue {VERSION}</p>
    </div>
  );
}

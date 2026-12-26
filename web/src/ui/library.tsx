/* Page Morceaux : accompagnements prêts, fichiers importés, prises, projets. */
import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import * as H from '../engine/host.ts';
import { ask } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { maqamById, tonicName } from '../music/maqam.ts';
import { chartOf, type Piece, PIECES, pieceSeconds, pieceStyles } from '../music/pieces.ts';
import { voice, VOICES } from '../music/voices.ts';
import * as db from '../state/db.ts';
import { choose, clean, duration, weight } from '../state/files.ts';
import { audioFile, audioPlay, importFiles, midiFile, midiPlay, midiSeek, opening, openAudio, openMidi, setAudio, setMidi } from '../state/player.ts';
import { importProject, openProject, type Project, saveProject, shareProject } from '../state/projects.ts';
import { bounce, midiBlob, midiOf, refresh, type Take, takes } from '../state/record.ts';
import { findStyle, openPiece, own, ownPieces, piece, say, sheet, stop } from '../state/store.ts';
import { Ar, Btn, cx, Icon, Pad, Seg, Slider, Stepper, Switch } from './bits.tsx';
import { where } from './screen.tsx';
import { saveOut } from './styles.tsx';
import { duplicatePiece } from './pieces.tsx';
type Tab = 'pieces' | 'files' | 'takes' | 'projects';
const tab = signal<Tab>('pieces'),
  filter = signal(''),
  opened = signal('');
const out = (p: Piece, as: 'mid' | 'wav') => () =>
  saveOut(clean(p.title) + '.' + as, async () => {
    const st = pieceStyles(p, own.peek()),
      r = await bounce(as === 'mid' ? 'Écriture du MIDI' : 'Écriture du son', st, chartOf(p, 0), pieceSeconds(p, own.peek())),
      markers: { t: number; text: string }[] = [];
    let t = 0;
    for (const x of p.plan) {
      markers.push({ t, text: x.name });
      const s = st[x.style ?? 0].s;
      t += x.roots.length * s.num * s.beat;
    }
    return as === 'wav' ? r.wav : midiBlob(midiOf(r.notes, r.p, st[0].s, p.title, markers));
  });
export function Timeline({ p, onPick }: { p: Piece; onPick?: (i: number) => void }) {
  const w = piece.value?.id === p.id && H.playing.value ? where() : null;
  return (
    <div class="timeline">
      {p.plan.map((x, i) => (
        <button
          type="button"
          key={i}
          class={cx('tl-' + x.name[0], w?.i === i && 'now')}
          style={{ flexGrow: x.roots.length }}
          onClick={() => onPick?.(i)}
          aria-label={`${x.name}, ${x.roots.length} mesures`}
        >
          <span>{x.name}</span>
          <em>{x.name[0]}</em>
          <small>{w?.i === i ? `${w.k + 1}/${w.n}` : x.roots.length}</small>
          {w?.i === i && <i style={{ width: ((w.k + 1) / w.n) * 100 + '%' }} />}
        </button>
      ))}
    </div>
  );
}
function PieceRow({ p }: { p: Piece }) {
  const m = maqamById(p.maqam),
    on = piece.value?.id === p.id,
    open = opened.value === p.id,
    run = on && H.playing.value,
    st = pieceStyles(p, own.value);
  return (
    <li class={cx(on && 'on')}>
      <button type="button" class="row" aria-expanded={open} onClick={() => (opened.value = open ? '' : p.id)}>
        <b>
          {p.title}
          {p.ar && <Ar>{p.ar}</Ar>}
        </b>
        <small>
          {p.own ? '' : 'Dans l’esprit de '}
          {p.artist}. {m.fr} sur {tonicName(m, p.tonic)}, {p.bpm} bpm, {duration(pieceSeconds(p, own.value))}
        </small>
      </button>
      <Pad cls="row-play" tone="jade" on={run} tap={() => (run ? stop() : void openPiece(p))} label={(run ? 'Arrêter ' : 'Jouer ') + p.title}>
        <Icon n={run ? 'stop' : 'play'} fill />
      </Pad>
      {(open || run) && (
        <div class="chosen">
          <p class="note">
            {p.about} Rythmes : {[...new Set(st.map((x) => x.s.fr))].join(', ')}. Voix conseillée : {voice(p.lead).fr}.
          </p>
          <Timeline p={p} onPick={(i) => void openPiece(p, true, i)} />
          <p class="note">Touchez une partie pour démarrer à cet endroit. Pendant le morceau, A à D, Relance et Fin restent actifs.</p>
          <div class="chips">
            <Btn onClick={out(p, 'wav')}>
              <Icon n="share" /> WAV
            </Btn>
            <Btn onClick={out(p, 'mid')}>
              <Icon n="share" /> MIDI
            </Btn>
            {p.own ? (
              <>
                <Btn onClick={() => (sheet.value = 'piece:' + p.id)}>
                  <Icon n="edit" /> Modifier
                </Btn>
                <Btn
                  onClick={() => {
                    ownPieces.value = ownPieces.peek().filter((x) => x.id !== p.id);
                  }}
                >
                  <Icon n="trash" /> Supprimer
                </Btn>
              </>
            ) : (
              <Btn
                onClick={() => {
                  const n = duplicatePiece(p);
                  sheet.value = 'piece:' + n.id;
                }}
              >
                <Icon n="copy" /> Modifier une copie
              </Btn>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
function Pieces() {
  const all = [...ownPieces.value, ...PIECES],
    groups = [...new Set(PIECES.map((p) => p.region))],
    f = filter.value,
    list = f === 'own' ? ownPieces.value : f ? all.filter((p) => p.region === f) : all;
  return (
    <>
      <p class="note">
        Accompagnements originaux écrits pour MyOrgue. Ils reprennent un maqâm, un rythme et une forme proches du répertoire cité, sans aucune mélodie
        ni enregistrement existant. Pour jouer une chanson précise, importez son fichier MIDI.
      </p>
      <div class="chips scroll">
        <Btn on={!f} onClick={() => (filter.value = '')}>
          Tous
        </Btn>
        {groups.map((g) => (
          <Btn key={g} on={f === g} onClick={() => (filter.value = g)}>
            {g}
          </Btn>
        ))}
        <Btn on={f === 'own'} onClick={() => (filter.value = 'own')}>
          Les miens
        </Btn>
      </div>
      {f === 'own' && !list.length && <p class="empty">Ouvrez un morceau et touchez « Modifier une copie » pour composer le vôtre.</p>}
      <ul class="list">
        {list.map((p) => (
          <PieceRow p={p} key={p.id} />
        ))}
      </ul>
    </>
  );
}
function useTick(on: boolean) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => set((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [on]);
}
function MidiPlayer() {
  const f = midiFile.value;
  useTick(H.songOn.value);
  if (!f) return null;
  const on = H.songOn.value,
    tick = H.raw[O.ST_SONG_TICK],
    track = (i: number, x: object) => setMidi({ tracks: f.tracks.map((t, j) => (j === i ? { ...t, ...x } : t)) });
  return (
    <section class="player" aria-label="Fichier MIDI">
      <div class="player-top">
        <Pad cls="row-play" tone="jade" on={on} tap={midiPlay} label={on ? 'Arrêter' : 'Lire le fichier MIDI'}>
          <Icon n={on ? 'stop' : 'play'} fill />
        </Pad>
        <div class="grow">
          <b>{f.name}</b>
          <small>
            {Math.round(f.song.bpm * f.speed)} bpm, {f.song.channels.length} pistes, {duration(f.song.seconds / f.speed)}
          </small>
        </div>
        <Btn
          cls="icon-btn"
          label="Fermer"
          onClick={() => {
            H.send([O.CMD_SONG_STOP]);
            midiFile.value = null;
          }}
        >
          <Icon n="close" />
        </Btn>
      </div>
      <Slider
        label="Position"
        value={Math.min(tick, f.song.ticks)}
        min={0}
        max={f.song.ticks}
        step={1}
        set={(v) => midiSeek(v)}
        show={(v) => Math.round((v / f.song.ticks) * 100) + ' %'}
      />
      <div class="steppers two">
        <Stepper
          label="Vitesse"
          value={Math.round(f.speed * 100) + ' %'}
          down={() => setMidi({ speed: Math.max(0.4, Math.round((midiFile.peek()!.speed - 0.05) * 100) / 100) })}
          up={() => setMidi({ speed: Math.min(2, Math.round((midiFile.peek()!.speed + 0.05) * 100) / 100) })}
        />
        <Stepper
          label="Transposition"
          value={(f.shift > 0 ? '+' : '') + f.shift}
          down={() => setMidi({ shift: Math.max(-12, midiFile.peek()!.shift - 1) })}
          up={() => setMidi({ shift: Math.min(12, midiFile.peek()!.shift + 1) })}
        />
      </div>
      <Switch on={f.scale} set={(v) => setMidi({ scale: v })} hint="Le maqâm réglé sur l’instrument s’applique aux notes du fichier.">
        Jouer avec mes quarts de ton
      </Switch>
      <ul class="list tight">
        {f.tracks.map((t, i) => (
          <li key={t.ch} class={cx(t.mute && 'muted')}>
            <div class="row static">
              <b>{t.name}</b>
              <small>{t.notes} notes</small>
            </div>
            {t.drums ? (
              <small class="pill">Percussions</small>
            ) : (
              <label class="field">
                <span class="vh">Instrument de {t.name}</span>
                <select value={t.voice} onChange={(e) => track(i, { voice: e.currentTarget.value })}>
                  {VOICES.filter((v) => v.family !== 'rythme').map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fr}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Btn on={t.mute} onClick={() => track(i, { mute: !t.mute })} label={'Couper ' + t.name}>
              M
            </Btn>
          </li>
        ))}
      </ul>
    </section>
  );
}
function AudioPlayer() {
  const f = audioFile.value;
  useTick(H.audioOn.value);
  if (!f) return null;
  const on = H.audioOn.value,
    pos = H.raw[O.ST_AUDIO_POS];
  return (
    <section class="player" aria-label="Fichier audio">
      <div class="player-top">
        <Pad cls="row-play" tone="jade" on={on} tap={audioPlay} label={on ? 'Pause' : 'Lire le fichier audio'}>
          <Icon n={on ? 'stop' : 'play'} fill />
        </Pad>
        <div class="grow">
          <b>{f.name}</b>
          <small>
            {duration(pos)} sur {duration(f.seconds)}
          </small>
        </div>
        <Btn
          cls="icon-btn"
          label="Fermer"
          onClick={() => {
            H.send([O.CMD_AUDIO_STOP]);
            void H.link?.audio(null, 44100);
            audioFile.value = null;
          }}
        >
          <Icon n="close" />
        </Btn>
      </div>
      <Slider
        label="Position"
        value={Math.min(pos, f.seconds)}
        min={0}
        max={f.seconds}
        step={0.1}
        set={(v) => H.send([O.CMD_AUDIO_SEEK, v])}
        show={duration}
      />
      <Slider label="Volume" value={f.gain} min={0} max={1.4} set={(v) => setAudio({ gain: v })} show={(v) => Math.round(v * 100) + ' %'} />
      <div class="chips">
        <Btn on={f.a > 0} onClick={() => setAudio({ a: H.raw[O.ST_AUDIO_POS], b: f.b > H.raw[O.ST_AUDIO_POS] ? f.b : 0 })}>
          Début de boucle{f.a > 0 ? ' ' + duration(f.a) : ''}
        </Btn>
        <Btn
          on={f.b > 0}
          onClick={() => {
            const b = H.raw[O.ST_AUDIO_POS];
            if (b > f.a + 0.2) setAudio({ b });
            else say('Avancez la lecture après le début de la boucle.');
          }}
        >
          Fin de boucle{f.b > 0 ? ' ' + duration(f.b) : ''}
        </Btn>
        {(f.a > 0 || f.b > 0) && <Btn onClick={() => setAudio({ a: 0, b: 0 })}>Sans boucle</Btn>}
      </div>
    </section>
  );
}
function Files() {
  const l = takes.value.filter((x) => x.kind === 'midi' || x.kind === 'audio');
  return (
    <>
      <p class="note">Vos fichiers restent dans l’iPhone. N’importez que ce que vous avez le droit d’utiliser.</p>
      <div class="chips">
        <Btn on onClick={() => void choose('.mid,.midi,.kar,audio/*,.mp3,.m4a,.wav,.aiff,.flac', true).then(importFiles)}>
          <Icon n="plus" /> Importer MIDI ou audio
        </Btn>
      </div>
      <MidiPlayer />
      <AudioPlayer />
      {!l.length && (
        <p class="empty">
          Aucun fichier. Un MIDI arrive avec toutes ses pistes, rejouées par les sons de MyOrgue. Un fichier audio se joue sous votre clavier, avec
          une boucle pour travailler un passage.
        </p>
      )}
      <ul class="list">
        {l.map((i) => (
          <li key={i.id} class={cx((midiFile.value?.id === i.id || audioFile.value?.id === i.id) && 'on')}>
            <button type="button" class="row" onClick={() => void (i.kind === 'midi' ? openMidi(i) : openAudio(i))}>
              <b>{i.name}</b>
              <small>{opening.value === i.id ? 'Ouverture…' : (i.kind === 'midi' ? 'MIDI, ' : 'Audio, ') + weight(i.size)}</small>
            </button>
            <button type="button" class="fav" aria-label={'Supprimer ' + i.name} onClick={() => void db.drop(i.id).then(refresh)}>
              <Icon n="trash" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
const heard = signal<{ id: string; url: string } | null>(null);
function Takes() {
  const l = takes.value.filter((x) => x.kind === 'take');
  return (
    <>
      <p class="note">Le bouton Rec du panneau garde le son et les notes en même temps.</p>
      {!l.length && <p class="empty">Aucune prise. Touchez Rec sur le panneau principal, jouez, puis touchez-le encore.</p>}
      <ul class="list">
        {l.map((i) => {
          const t = i.data as Take,
            h = heard.value?.id === i.id ? heard.value : null;
          return (
            <li key={i.id} class={cx(h && 'on')}>
              <button
                type="button"
                class="row"
                onClick={() => {
                  if (heard.peek()?.url.startsWith('blob:')) URL.revokeObjectURL(heard.peek()!.url);
                  heard.value = h ? null : { id: i.id, url: i.blob ? URL.createObjectURL(i.blob) : '' };
                  if (t.file) void ask('stopFile');
                }}
              >
                <b>{i.name}</b>
                <small>
                  {duration(t.seconds)}, {weight(i.size)},{' '}
                  {new Date(i.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                </small>
              </button>
              <button
                type="button"
                class="fav"
                aria-label={'Supprimer ' + i.name}
                onClick={() => {
                  if (t.file) void ask('removeFile', t.file);
                  void db.drop(i.id).then(refresh);
                }}
              >
                <Icon n="trash" />
              </button>
              {h && (
                <div class="chosen">
                  {t.file ? (
                    <div class="chips">
                      <Btn on onClick={() => void ask('playFile', t.file)}>
                        <Icon n="play" fill /> Écouter
                      </Btn>
                      <Btn onClick={() => void ask('stopFile')}>Arrêter</Btn>
                    </div>
                  ) : (
                    <audio controls src={h.url} />
                  )}
                  <div class="chips">
                    {t.file ? (
                      <Btn onClick={() => void ask('shareFile', t.file)}>
                        <Icon n="share" /> WAV
                      </Btn>
                    ) : (
                      i.blob && (
                        <Btn onClick={() => void saveOut(clean(i.name) + '.wav', async () => i.blob!)}>
                          <Icon n="share" /> WAV
                        </Btn>
                      )
                    )}
                    {t.notes.length > 0 && (
                      <Btn
                        onClick={() =>
                          void saveOut(clean(i.name) + '.mid', async () => midiBlob(midiOf(t.notes, t.panel, findStyle(t.panel.style), i.name)))
                        }
                      >
                        <Icon n="share" /> MIDI
                      </Btn>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
function Projects() {
  const l = takes.value.filter((x) => x.kind === 'project');
  return (
    <>
      <form
        class="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const i = e.currentTarget.elements.namedItem('n') as HTMLInputElement,
            n = i.value.trim() || `Projet ${l.length + 1}`;
          void saveProject(n).catch((x) => say(String(x.message), 5000));
          i.value = '';
        }}
      >
        <label class="field grow">
          Nom du projet
          <input name="n" maxLength={50} placeholder={`Projet ${l.length + 1}`} />
        </label>
        <button type="submit" class="btn on">
          Enregistrer
        </button>
      </form>
      <p class="note">Un projet garde les voix, le rythme, le maqâm, les 32 mémoires, le mixage et vos rythmes.</p>
      <div class="chips">
        <Btn onClick={() => void choose('.json,application/json').then((f) => f[0] && importProject(f[0]))}>
          <Icon n="plus" /> Importer un projet
        </Btn>
      </div>
      <ul class="list">
        {l.map((i) => (
          <li key={i.id}>
            <button
              type="button"
              class="row"
              onClick={() => {
                openProject(i.data as Project);
                say(`« ${i.name} » ouvert`);
              }}
            >
              <b>{i.name}</b>
              <small>{new Date(i.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
            </button>
            <button type="button" class="fav" aria-label={'Mettre à jour ' + i.name} onClick={() => void saveProject(i.name, i.id)}>
              <Icon n="save" />
            </button>
            <button
              type="button"
              class="fav"
              aria-label={'Partager ' + i.name}
              onClick={() => void shareProject(i).catch((e) => say(String(e.message), 5000))}
            >
              <Icon n="share" />
            </button>
            <button type="button" class="fav" aria-label={'Supprimer ' + i.name} onClick={() => void db.drop(i.id).then(refresh)}>
              <Icon n="trash" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
export function LibraryPage() {
  const t = tab.value;
  return (
    <div class="page">
      <Seg
        label="Contenu"
        value={t}
        set={(v) => (tab.value = v)}
        options={[
          ['pieces', 'Accompagnements'],
          ['files', 'Mes fichiers'],
          ['takes', 'Mes prises'],
          ['projects', 'Projets'],
        ]}
      />
      {t === 'pieces' ? <Pieces /> : t === 'files' ? <Files /> : t === 'takes' ? <Takes /> : <Projects />}
    </div>
  );
}

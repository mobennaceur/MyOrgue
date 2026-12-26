/* Lecture d'un fichier MIDI ou audio importé, à côté de l'arrangeur. */
import { signal } from '@preact/signals';
import * as H from '../engine/host.ts';
import * as O from '../engine/ops.ts';
import { type MidiSong, packSong, readMidi, type SongTrack, songTracks } from '../music/midi.ts';
import { voice } from '../music/voices.ts';
import * as db from './db.ts';
import { refresh } from './record.ts';
import { say } from './store.ts';
export interface MidiFile {
  id: string;
  name: string;
  song: MidiSong;
  tracks: SongTrack[];
  scale: boolean;
  shift: number;
  speed: number;
}
export interface AudioFile {
  id: string;
  name: string;
  seconds: number;
  gain: number;
  a: number;
  b: number;
}
export const midiFile = signal<MidiFile | null>(null),
  audioFile = signal<AudioFile | null>(null),
  opening = signal('');
const setup = (f: MidiFile) => {
  H.need(f.tracks.map((t) => t.voice));
  H.send(
    ...f.tracks.flatMap((t) => [
      [O.CMD_PART_PARAM, O.OP_SONG + t.ch, O.PT_ROUTE, t.track],
      [O.CMD_PART_PARAM, O.OP_SONG + t.ch, O.PT_SCALE, +(f.scale && !t.drums)],
      [O.CMD_SONG_MUTE, t.ch, +t.mute],
    ]),
    [O.CMD_SONG_SHIFT, f.shift],
    [O.CMD_SONG_SPEED, f.speed],
  );
};
async function send(f: MidiFile, tick = 0, play = false) {
  if (!H.link || H.power.peek() !== 'on') throw new Error('Allumez d’abord l’instrument.');
  await H.link.song(packSong(f.song.events, f.song.ppq, f.tracks));
  setup(f);
  H.send([O.CMD_SONG_SEEK, tick]);
  if (play) H.send([O.CMD_SONG_PLAY]);
}
export async function openMidi(i: db.Item): Promise<void> {
  opening.value = i.id;
  try {
    const song = readMidi(await i.blob!.arrayBuffer()),
      f: MidiFile = { id: i.id, name: i.name, song, tracks: songTracks(song), scale: false, shift: 0, speed: 1 };
    await send(f);
    midiFile.value = f;
  } catch (e) {
    say('Lecture impossible : ' + String((e as Error).message ?? e), 6000);
  } finally {
    opening.value = '';
  }
}
export function setMidi(x: Partial<MidiFile>): void {
  const f = midiFile.peek();
  if (!f) return;
  const n = { ...f, ...x };
  midiFile.value = n;
  if (x.tracks && n.tracks.some((t, i) => t.voice !== f.tracks[i].voice)) void send(n, H.raw[O.ST_SONG_TICK], H.songOn.peek());
  else setup(n);
}
export const midiPlay = (): void => {
  const f = midiFile.peek();
  if (!f) return;
  H.send(H.songOn.peek() ? [O.CMD_SONG_STOP] : [O.CMD_SONG_PLAY]);
};
export const midiSeek = (tick: number): void => H.send([O.CMD_SONG_SEEK, tick]);
export async function openAudio(i: db.Item): Promise<void> {
  opening.value = i.id;
  try {
    if (!H.link || H.power.peek() !== 'on') throw new Error('allumez d’abord l’instrument');
    const ctx = new OfflineAudioContext(2, 1, 44100),
      b = await ctx.decodeAudioData(await i.blob!.arrayBuffer()),
      n = b.length,
      L = b.getChannelData(0),
      R = b.numberOfChannels > 1 ? b.getChannelData(1) : L,
      pcm = new Int16Array(n * 2);
    if (n > 44100 * 60 * 20) throw new Error('le fichier dépasse vingt minutes');
    for (let k = 0; k < n; k++) {
      pcm[k * 2] = Math.max(-1, Math.min(1, L[k])) * 32767;
      pcm[k * 2 + 1] = Math.max(-1, Math.min(1, R[k])) * 32767;
    }
    await H.link.audio(pcm, b.sampleRate);
    audioFile.value = { id: i.id, name: i.name, seconds: b.duration, gain: 0.8, a: 0, b: 0 };
    H.send([O.CMD_AUDIO_GAIN, 0.8], [O.CMD_AUDIO_LOOP, 0, 0]);
  } catch (e) {
    const m = String((e as Error).message ?? e);
    say('Lecture impossible : ' + (/decod/i.test(m) ? 'ce format audio n’est pas reconnu. Essayez un fichier MP3, M4A ou WAV.' : m), 6000);
  } finally {
    opening.value = '';
  }
}
export const setAudio = (x: Partial<AudioFile>): void => {
  const f = audioFile.peek();
  if (!f) return;
  const n = { ...f, ...x };
  audioFile.value = n;
  H.send([O.CMD_AUDIO_GAIN, n.gain], [O.CMD_AUDIO_LOOP, n.a, n.b]);
};
export const audioPlay = (): void => {
  if (audioFile.peek()) H.send(H.audioOn.peek() ? [O.CMD_AUDIO_STOP] : [O.CMD_AUDIO_PLAY]);
};
/** Range les fichiers choisis dans l'appareil, sans jamais les envoyer ailleurs. */
export async function importFiles(files: File[]): Promise<void> {
  for (const f of files) {
    const midi = /\.(midi?|kar|smf|rmi)$/i.test(f.name) || /midi/.test(f.type),
      audio = !midi && (/^audio|^video/.test(f.type) || /\.(mp3|m4a|aac|wav|aiff?|ogg|flac|caf|mp4)$/i.test(f.name));
    if (!midi && !audio) {
      say(`« ${f.name} » n’est ni un fichier MIDI ni un fichier audio.`, 5000);
      continue;
    }
    try {
      if (midi) readMidi(await f.arrayBuffer());
      const it: db.Item = {
        id: db.uid(),
        kind: midi ? 'midi' : 'audio',
        name: f.name.replace(/\.[^.]+$/, ''),
        date: Date.now(),
        size: f.size,
        blob: f,
      };
      await db.keep(it);
      await refresh();
      if (midi) await openMidi(it);
      else await openAudio(it);
    } catch (e) {
      say(`« ${f.name} » : ${String((e as Error).message ?? e)}`, 6000);
    }
  }
}
H.listeners.ready.add(async () => {
  const f = midiFile.peek();
  if (f) await send(f).catch(() => {});
  audioFile.value = null;
});
export { voice };

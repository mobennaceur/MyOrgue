/* Projets : un instantané complet de l'instrument, avec les rythmes personnels et le morceau en cours. Banques de sons de l'utilisateur. */
import * as H from '../engine/host.ts';
import { addUserVoices, removeUserVoices, USER_FIRST, VOICES } from '../music/voices.ts';
import type { Style } from '../music/compile.ts';
import type { Piece } from '../music/pieces.ts';
import * as db from './db.ts';
import { clean, give } from './files.ts';
import { midiFile } from './player.ts';
import { type Panel, restore } from './panel.ts';
import { refresh } from './record.ts';
import { own, ownPieces, panel, piece, type Reg, regs, say } from './store.ts';
export interface Project {
  app: 'MyOrgue';
  v: 1;
  panel: Panel;
  regs: (Reg | null)[];
  styles: Style[];
  piece?: Piece;
  pieceId?: string;
  midi?: string;
}
const now = (): Project => {
  const p = piece.peek(),
    mine = p && ownPieces.peek().some((x) => x.id === p.id);
  return structuredClone({
    app: 'MyOrgue',
    v: 1,
    panel: panel.peek(),
    regs: regs.peek(),
    styles: own.peek(),
    piece: mine ? p : undefined,
    pieceId: p?.id,
    midi: midiFile.peek()?.id,
  });
};
export async function saveProject(name: string, id?: string): Promise<void> {
  await db.keep({ id: id ?? db.uid(), kind: 'project', name, date: Date.now(), data: now() });
  await refresh();
  say(`Projet « ${name} » enregistré`);
}
export function openProject(p: Project): void {
  const mine = new Map(own.peek().map((s) => [s.id, s]));
  for (const s of p.styles ?? []) mine.set(s.id, s);
  own.value = [...mine.values()];
  if (p.piece && !ownPieces.peek().some((x) => x.id === p.piece!.id)) ownPieces.value = [p.piece, ...ownPieces.peek()];
  piece.value = null;
  if (H.inPiece()) H.leavePieces();
  regs.value = [...(p.regs ?? []), ...new Array(32).fill(null)].slice(0, 32).map((r) => r && { ...r, panel: restore(r.panel) });
  panel.value = restore(p.panel);
}
export const shareProject = async (i: db.Item): Promise<void> => {
  await give(clean(i.name) + '.myorgue.json', new Blob([JSON.stringify(i.data)], { type: 'application/json' }));
};
export async function importProject(f: File): Promise<void> {
  try {
    const d = JSON.parse(await f.text()) as Project;
    if (d.app !== 'MyOrgue' || !d.panel) throw new Error();
    await db.keep({ id: db.uid(), kind: 'project', name: f.name.replace(/(\.myorgue)?\.json$/i, ''), date: Date.now(), data: d });
    await refresh();
    openProject(d);
    say('Projet importé');
  } catch {
    say('Ce fichier n’est pas un projet MyOrgue.', 5000);
  }
}
// ----- banques SoundFont -----
const slotOf = (id: string) => {
  const used = new Set(VOICES.filter((v) => v.family === 'perso' && !v.id.startsWith(`sf:${id}:`)).map((v) => Math.floor((v.n - USER_FIRST) / 128)));
  for (let i = 0; i < 2; i++) if (!used.has(i)) return USER_FIRST + i * 128;
  throw new Error('deux banques au plus en même temps : supprimez-en une');
};
async function load(i: db.Item): Promise<number> {
  if (!H.link || H.power.peek() !== 'on') throw new Error('allumez d’abord l’instrument');
  const first = slotOf(i.id),
    names = await H.link.sf2(first, await i.blob!.arrayBuffer());
  addUserVoices(names, first, i.id);
  return names.length;
}
export async function importBank(f: File): Promise<void> {
  try {
    if (!/\.sf[23]$/i.test(f.name)) throw new Error('choisissez un fichier .sf2 ou .sf3');
    if (f.size > 160e6) throw new Error('le fichier dépasse 160 Mo');
    const i: db.Item = { id: db.uid(), kind: 'bank', name: f.name.replace(/\.[^.]+$/, ''), date: Date.now(), size: f.size, blob: f },
      n = await load(i);
    await db.keep(i);
    await refresh();
    panel.value = { ...panel.peek() };
    say(`${n} sons ajoutés, dans la famille « Mes sons »`, 4000);
  } catch (e) {
    say('Banque refusée : ' + String((e as Error).message ?? e), 6000);
  }
}
export async function dropBank(id: string): Promise<void> {
  removeUserVoices(id);
  panel.value = restore(panel.peek());
  await db.drop(id);
  await refresh();
}
H.listeners.ready.add(async () => {
  const l = (await db.items()).filter((x) => x.kind === 'bank');
  for (const i of l) await load(i).catch(() => {});
  if (l.length) panel.value = restore(panel.peek());
});

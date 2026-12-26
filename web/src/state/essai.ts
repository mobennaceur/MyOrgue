/* Contrôle automatique de l'application native sur un iPhone simulé : lancé seulement avec l'argument « -essai ». Le résultat est écrit dans essai.json. */
import * as H from '../engine/host.ts';
import { ask } from '../engine/ios.ts';
import * as O from '../engine/ops.ts';
import { exportStyle } from '../ui/styles.tsx';
import * as db from './db.ts';
import { startRec, stopRec, takes } from './record.ts';
import { go, page, panel, pickVoice, playStop, quarter, style } from './store.ts';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function essai(): Promise<void> {
  const out: Record<string, unknown> = {},
    note = async (k: string, f: () => Promise<unknown> | unknown) => {
      try {
        out[k] = await f();
      } catch (e) {
        out[k] = 'erreur : ' + String((e as Error)?.message ?? e);
      }
    };
  let peak = 0;
  const watch = setInterval(() => {
      peak = Math.max(peak, H.raw[O.ST_PEAK_L]);
    }, 15),
    heard = async (f: () => void, ms = 500) => {
      await wait(400);
      peak = 0;
      f();
      await wait(ms);
      return peak;
    };
  await note('allumage', async () => {
    for (let i = 0; i < 60 && (H.power.peek() !== 'on' || H.loading.peek().length); i++) await wait(250);
    return { power: H.power.peek(), rate: H.rate.peek(), latency: H.latency.peek(), chargement: H.loading.peek().length, probleme: H.problem.peek() };
  });
  await note('touche', () =>
    heard(() => {
      H.keyDown(62, 0.9);
      setTimeout(() => H.keyUp(62), 350);
    }, 500),
  );
  await note('oud', async () => {
    pickVoice('main', 'oud');
    for (let i = 0; i < 40 && H.loading.peek().length; i++) await wait(150);
    return heard(() => {
      H.keyDown(62, 0.9);
      setTimeout(() => H.keyUp(62), 350);
    }, 500);
  });
  await note('rythme', async () => {
    const p = await heard(playStop, 1500),
      on = H.playing.peek();
    go(O.SEC_B);
    await wait(3200);
    return { crete: p, joue: on, section: H.section.peek() };
  });
  await note('quart', async () => {
    quarter(4);
    await wait(100);
    return panel.peek().custom;
  });
  await note('prise', async () => {
    startRec();
    await wait(1800);
    await stopRec();
    const t = takes.peek().find((x) => x.kind === 'take');
    return t ? { secondes: (t.data as any).seconds, fichier: (t.data as any).file, notes: (t.data as any).notes.length / 6 } : 'aucune';
  });
  await note('fin', async () => {
    playStop();
    await wait(300);
    return H.playing.peek();
  });
  await note('exportMidi', async () => (await exportStyle(style.peek(), 120, 'mid')).size);
  await note('sauvegarde', async () => {
    await db.set('essai', 7);
    return { valeur: await db.get('essai'), durable: db.durable };
  });
  await note('midi', () => H.midiPorts.peek());
  await note('ecran', () => ({ w: innerWidth, h: innerHeight, haut: getComputedStyle(document.documentElement).getPropertyValue('--sl') }));
  clearInterval(watch);
  out.fini = true;
  await ask('essai', JSON.stringify(out));
  for (const p of ['styles', 'repertoire', 'plus', 'maqam', 'oud', 'mixer', 'main'] as const) {
    await wait(2500);
    page.value = p;
  }
}

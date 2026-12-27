// Rythmes, maqâms, morceaux, fichiers MIDI et moteur WebAssembly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GENRES, refsDe, REGIONS, STYLES, styleById } from '../../web/src/music/styles/index.ts';
import { ARTISTES, FICHES, pieceDe, REFERENCES } from '../../web/src/music/repertoire.ts';
import { compile, pack, SECTIONS, linesOf, toQuarter } from '../../web/src/music/compile.ts';
import { MAQAMS, maqamById, tune } from '../../web/src/music/maqam.ts';
import { chartOf, PIECES, pieceStyles } from '../../web/src/music/pieces.ts';
import { gmHit, packSong, pairNotes, readMidi, songTracks, writeMidi } from '../../web/src/music/midi.ts';
import { VOICES, voice } from '../../web/src/music/voices.ts';
import { commands, defaults, restore } from '../../web/src/state/panel.ts';
import { Core } from '../../web/src/engine/wasm.ts';
import * as O from '../../web/src/engine/ops.ts';
const root = new URL('../../', import.meta.url),
  file = (p) => readFileSync(new URL(p, root));
test('chaque rythme a trois intros, quatre variations, quatre relances, un break et trois fins', () => {
  assert.ok(STYLES.length >= 180);
  assert.equal(new Set(STYLES.map((s) => s.id)).size, STYLES.length);
  for (const s of STYLES) {
    const c = compile(s);
    for (const k of SECTIONS) assert.ok(c.bars[SECTIONS.indexOf(k)] > 0, `${s.id} ${k}`);
    const n = (k) => c.tracks[SECTIONS.indexOf(k)].flat().length / c.bars[SECTIONS.indexOf(k)];
    assert.ok(n('D') > n('A'), `${s.id} : D doit être plus fournie que A`);
    assert.equal(pack(s).length % 12, 284 % 12);
    for (const v of [...Object.values(s.prog), ...s.ots]) assert.equal(voice(v).id, v, `${s.id} : voix ${v}`);
    assert.equal(maqamById(s.maqam).id, s.maqam);
    assert.ok(s.bpm[0] < s.bpm[2] && s.bpm[2] < s.bpm[1]);
  }
});
test('tous les rythmes demandés sont là', () => {
  for (const id of [
    'khaliji',
    'samri',
    'khabeeti',
    'ardah',
    'sawt',
    'liwa',
    'khaliji_moderne',
    'maqsum',
    'baladi',
    'saidi',
    'malfouf',
    'wahda',
    'wahda_kebira',
    'ayoub',
    'masmoudi',
    'karachi',
    'fallahi',
    'dabke',
    'eg_baladi',
    'eg_saidi',
    'eg_maqsum',
    'eg_wahda',
    'eg_samai',
    'eg_chaabi',
    'ly_chaabi',
    'ly_fazzani',
    'pop_etouffee',
    'pop_8',
    'rock',
    'slow_rock',
    'ballade_piano',
    'disco',
    'funk',
    'jazz_trio',
    'swing',
    'latin_pop',
    'bossa',
    'salsa',
    'reggae',
    'country',
    'valse_viennoise',
    'tango',
    'marche',
    'rumba_bolero',
    'chacha',
    'samba',
    'merengue',
    'zouk_love',
    'mariage_tunisien',
    'fete_moderne',
    'farandole',
  ])
    assert.equal(styleById(id).id, id);
});
test('familles : ordre demandé, frappes et variantes de chacun', () => {
  assert.deepEqual(
    REGIONS.map((r) => r.id),
    ['tunisie', 'charki', 'liban', 'cham', 'egypte', 'khaliji', 'libye', 'occident', 'latin', 'fete', 'perso'],
  );
  for (const r of REGIONS.slice(0, -1)) {
    const L = STYLES.filter((s) => s.region === r.id);
    assert.ok(L.length >= 2, r.id);
    for (const g of GENRES.filter((x) => x.region === r.id))
      assert.ok(
        L.some((s) => s.genre === g.fr),
        `${r.id} : ${g.fr} est vide`,
      );
  }
  for (const s of STYLES) {
    const f = s.base.replace(/[\s|]/g, '');
    assert.ok((f.match(/[DTSK]/gi) ?? []).length >= 2, `${s.id} : frappes ${s.base}`);
    assert.equal(f.length % s.steps, 0, `${s.id} : ${f.length} cases pour ${s.steps} pas`);
    for (const v of s.vars ?? []) {
      const x = styleById(`${s.id}~${v.id}`);
      assert.equal(x.id, `${s.id}~${v.id}`);
      assert.notDeepEqual(compile(x).tracks[1], compile(s).tracks[1], `${x.id} : même batterie que le rythme de base`);
    }
  }
});
test('chaque rythme arabe cite la notation dont viennent ses frappes', () => {
  for (const s of STYLES)
    if (['tunisie', 'charki', 'liban', 'cham', 'egypte', 'khaliji', 'libye'].includes(s.region) || s.id.startsWith('mariage')) {
      assert.ok(refsDe(s.id).length, `${s.id} sans source`);
      assert.ok(refsDe(s.id).every((r) => r && r.fr && r.court), s.id);
      assert.equal(s.src, 'doc', s.id);
    }
});
test('la mesure de base affichée est bien jouée par un tambour, dans chaque variation', () => {
  const classe = (c) => (c === 'D' ? 'D' : /[TSK]/.test(c) ? 'T' : '.');
  for (const s of STYLES.filter((x) => ['charki', 'liban', 'cham', 'egypte', 'khaliji', 'libye'].includes(x.region))) {
    const base = s.base.split('|')[0].replace(/\s/g, '');
    for (const k of ['A', 'B', 'C', 'D']) {
      const joue = linesOf(s, k)
        .filter(([a]) => /^(tb|dt|tr|bn|mr|tl|nq|rq|df|bh|do|mz)\d?$/.test(a))
        .map(([a, b]) => [a, b.replace(/\s/g, '').split('|')[0]]);
      // toutes les frappes fortes de la base sont là ; en A et en B, ce tambour n'en ajoute aucune
      assert.ok(
        joue.some(([, b]) => [...base].every((c, i) => classe(c) === classe(b[i]) || (k > 'B' && (classe(c) === '.' || (classe(c) === 'T' && b[i] === '='))))),
        `${s.id} ${k} : ${base} n'est joué par aucun tambour (${joue.map((x) => x.join(' ')).join(' ; ')})`,
      );
    }
  }
});
/* Frappes relevées dans les notations (sources.ts), recopiées ici à la main : le tambour qui mène, puis sa mesure. */
const NOTATIONS = {
  tn_fazzani: ['dt', 'D.T...T.D.T.S...'],
  tn_saadaoui: ['dt', 'D...D...T.T.D...T.T...T.'],
  tn_mrabbaa: ['dt', 'D.TTD.T.T..TT.T.'],
  tn_bedoui: ['bn', 'T.D...T...T.T...'],
  tn_bounawara: ['dt', 'D...T...T.T...T.'],
  tn_alleji: ['dt', 'D.TTD.S..TT.'],
  tn_ghita: ['dt', 'T.D.T.TTT.T.'],
  tn_bouhalla: ['bn', 'T.D.T.....TT'],
  tn_halla: ['dt', 'T.D...T.T...'],
  tn_kerkennien: ['dt', 'T..TD.T.'],
  tn_hawzi: ['dt', 'D...T.T.D...T...T.T.T.T.'],
  tn_mdawer: ['dt', 'D.D.T.TTT.T.'],
  tn_msaddar: ['dt', 'D...T.T.T.TTT.T.T...T.T.', 'D...T.T.T.TTT.T.T..TT.T.'],
  tn_btayhi: ['dt', 'D..T..T...D.T...', 'D..T.TT.TTDTT..T'],
  tn_dkhoul: ['dt', 'D.D...T...T.T...'],
  tn_barwal: ['dt', 'D..T.T.T', 'D..T.TTT'],
  tn_draj: ['dt', 'D...D...T...T...T...T.T.'],
  tn_khatm: ['dt', 'D...T.......'],
  tn_mjarred: ['bn', 'D...T.T...'],
  mariage_tunisien: ['dt', 'D.T...T.D.T.S...'],
};
test('rythmes tunisiens : les frappes fortes sont celles de la notation, dans les quatre variations', () => {
  const classe = (c) => (/[De]/.test(c) ? 'D' : /[TAmS]/.test(c) ? 'T' : '');
  for (const [id, [mene, base, joue]] of Object.entries(NOTATIONS)) {
    const s = styleById(id),
      permis = joue ?? base;
    assert.equal(base.length, s.steps, id);
    assert.equal(s.base.replace(/[\s|]/g, '').toUpperCase(), base, id);
    for (const k of ['A', 'B', 'C', 'D']) {
      const L = linesOf(s, k),
        mesures = (l) => l[1].replace(/\s/g, '').split('|'),
        M = mesures(L.find(([a]) => a === mene));
      // la dernière mesure est une fin de phrase ; toutes les autres portent le rythme
      M.slice(0, -1).forEach((bar, i) => {
        [...bar].forEach((c, p) => {
          const n = permis[p] === 'S' ? 'T' : permis[p];
          if (classe(c)) assert.equal(classe(c), n, `${id} ${k} mesure ${i + 1} pas ${p} : ${c} au lieu de ${permis[p]}`);
        });
        [...base].forEach((c, p) => {
          if (c === '.') return;
          const autour = L.map((l) => mesures(l)[i % mesures(l).length][p]);
          assert.ok(c === 'S' ? autour.includes('S') : bar[p] !== '.', `${id} ${k} mesure ${i + 1} pas ${p} : ${c} manque`);
        });
      });
    }
  }
});
test('répertoire : six artistes, chaque chanson a ses rythmes, son maqâm, son plan et ses sources', () => {
  assert.deepEqual(
    ARTISTES.map((a) => a.id),
    ['oum', 'halim', 'khaled', 'jassmi', 'majid', 'idris'],
  );
  const E = JSON.parse(file('web/src/music/extraits.json').toString());
  for (const a of ARTISTES) assert.ok(FICHES.filter((f) => f.artiste === a.id).length >= 8, a.fr);
  for (const f of FICHES) {
    const p = pieceDe(f);
    assert.ok(p.plan.length >= 4 && p.plan.every((x) => x.titre && x.note && x.roots.length), f.id);
    assert.equal(maqamById(f.maqam).id, f.maqam);
    for (const r of f.rythmes) assert.equal(styleById(r).id, r, `${f.id} : rythme ${r}`);
    assert.ok(f.src.length && f.src.every((k) => REFERENCES[k]), f.id);
    assert.ok(chartOf(p).length >= 16 && p.styles.length <= 8, f.id);
  }
  for (const [id, x] of Object.entries(E)) {
    assert.ok(
      FICHES.some((f) => f.id === id),
      `extrait sans fiche : ${id}`,
    );
    assert.ok(/^https:\/\/audio-ssl\.itunes\.apple\.com\//.test(x.extrait) && /^https:\/\/music\.apple\.com\//.test(x.page), id);
  }
});
test('maqâms : les dix demandés, et leurs quarts de ton', () => {
  for (const id of ['rast', 'bayati', 'hijaz', 'saba', 'nahawand', 'kurd', 'ajam', 'sikah', 'huzam', 'nikriz']) assert.equal(maqamById(id).id, id);
  const q = (id, t) =>
    tune(maqamById(id), t)
      .table.map((c, i) => (c ? i + ':' + c : ''))
      .filter(Boolean)
      .join(' ');
  assert.equal(q('rast', 0), '4:-50 11:-50');
  assert.equal(q('bayati', 2), '4:-50');
  assert.equal(q('saba', 2), '4:-50');
  assert.equal(q('hijaz', 2), '');
  assert.equal(q('huzam', 4), '4:-50');
  assert.equal(q('rast', 7), '6:-50 11:-50');
  for (const m of MAQAMS)
    for (const s of ['egal', 'mesure', 'turc']) {
      const t = tune(m, m.home, s),
        abs = t.deg.map((d, i) => d * 100 + t.cents[i]);
      for (let i = 1; i < 7; i++) assert.ok(abs[i] > abs[i - 1], m.id);
    }
});
test('voix : numéros stables, sons présents', () => {
  VOICES.forEach((v, i) => {
    assert.equal(v.n, i);
    if (v.pack) assert.ok(file(`web/public/bank/${v.pack}.obk`).length > 1000);
    assert.equal(v.p.length, O.PG_COUNT);
  });
  for (const id of [
    'oud',
    'qanun',
    'nay',
    'ney',
    'violon',
    'kamanja',
    'mizmar',
    'zurna',
    'accordeon',
    'syn_oriental',
    'org_cairo',
    'buzuq',
    'saz',
    'droit',
    'rhodes',
    'piano',
    'cordes',
    'pad_chaud',
    'syn_brass',
    'syn_lead',
    'flute',
    'choeur',
    'basse',
  ])
    assert.equal(voice(id).id, id);
});
test('morceaux : plan jouable, forme complète, aucun texte de chanson', () => {
  for (const p of PIECES) {
    const st = pieceStyles(p);
    assert.equal(maqamById(p.maqam).id, p.maqam);
    assert.equal(voice(p.lead).id, p.lead);
    const names = p.plan.map((x) => x.name);
    for (const n of ['Introduction', 'Couplet', 'Refrain', 'Final']) assert.ok(names.includes(n), `${p.id} : ${n}`);
    for (const x of p.plan) {
      const n = compile(st[x.style ?? 0].s).bars[SECTIONS.indexOf(x.sec)];
      assert.ok(n > 0);
      assert.match(x.roots, /^[1-7]+$/);
      if (x.sec === 'E') assert.equal(x.roots.length, n, p.id);
      if (x.sec === 'I') assert.equal(x.roots.length % n, 0, p.id);
    }
    assert.equal(chartOf(p).length % 4, 0);
  }
});
test('MIDI : ce qui est écrit se relit, quarts de ton compris', () => {
  const u = writeMidi(
      [
        {
          name: 'Essai',
          ch: 0,
          gm: 40,
          notes: [
            { t: 0, d: 480, key: 64, vel: 90, cents: -50 },
            { t: 480, d: 240, key: 65, vel: 80, cents: 0 },
          ],
        },
        {
          name: 'Percussions',
          ch: 9,
          notes: [{ t: 0, d: 60, key: gmHit(0), vel: 100, cents: 0 }],
        },
      ],
      {
        title: 'Rast',
        tempo: [{ t: 0, bpm: 96 }],
        markers: [{ t: 0, text: 'Intro' }],
        cents: [0, 0, 0, 0, -50, 0, 0, 0, 0, 0, 0, -50],
      },
    ),
    m = readMidi(u.buffer.slice(u.byteOffset, u.byteOffset + u.length));
  assert.equal(m.title, 'Rast');
  assert.equal(Math.round(m.bpm), 96);
  assert.deepEqual(
    m.channels.map((c) => [c.ch, c.notes, c.name]),
    [
      [0, 2, 'Essai'],
      [9, 1, 'Percussions'],
    ],
  );
  const b = m.events.filter((e) => e.st === 0xe0);
  assert.ok(Math.abs(((b[0].a | (b[0].b << 7)) - 8192) / 40.96 + 50) < 0.1);
  assert.ok(Math.abs(m.cents[4] + 50) < 0.1);
  assert.equal(songTracks(m)[0].voice, 'violon');
  assert.throws(() => readMidi(new ArrayBuffer(40)));
});
test('notes relevées : appuis et relâchements réunis', () => {
  const r = pairNotes(
    new Float32Array([0, 0, 10, 60, 0, 0.8, 0.5, 480, 10, 60, 0, 0, 0.5, 480, 0, 36, 0, 1, 1, 960, 10, 64, -50, 0.7, 1.5, 1440, 10, 64, 0, 0]),
  );
  assert.equal(r.tracks.get(10).length, 2);
  assert.deepEqual(
    r.tracks.get(10).map((n) => [n.t, n.d, n.cents]),
    [
      [0, 480, 0],
      [960, 480, -50],
    ],
  );
  assert.equal(Math.round(r.tempo[0].bpm), 120);
});
test('panneau : au départ, le son est celui que propose le premier rythme', () => {
  const p = defaults();
  assert.ok(p.assorti);
  assert.equal(p.parts.main.v, styleById(p.style).ots[0]);
});
test('panneau : un ancien réglage incomplet reste lisible', () => {
  const p = restore({
    style: 'baladi',
    parts: { main: { v: 'disparue', on: true } },
    tracks: {},
    fx: { eq: [1] },
  });
  assert.equal(p.style, 'baladi');
  assert.equal(p.parts.main.v, 'oud');
  assert.equal(p.fx.eq.length, 5);
  const c = commands(p, styleById('baladi'));
  assert.ok(c.size > 200);
  for (const [k, v] of c) for (const x of v) assert.ok(Number.isFinite(x), k);
});
test('copie d’un rythme : les sections développées donnent les mêmes notes', () => {
  for (const id of ['maqsum', 'khaliji_moderne', 'tn_fazzani']) {
    const s = styleById(id),
      n = {
        ...s,
        id: 'p_x',
        region: 'perso',
        sec: Object.fromEntries(
          SECTIONS.filter((k) => s.sec[k] !== undefined).map((k) => [
            k,
            linesOf(s, k)
              .map(([a, b]) => a + ' ' + b)
              .join('\n'),
          ]),
        ),
      };
    assert.deepEqual(compile(n).tracks, compile(s).tracks);
  }
});
test('moteur WebAssembly : hauteur juste, rythme, enregistrement', () => {
  const c = new Core(file('web/public/orgue.wasm'), 48000),
    x = c.x,
    l = x.alloc(2048),
    r = x.alloc(2048),
    st = x.state(c.e),
    run = (s) => {
      const n = Math.round((s * 48000) / 128),
        o = new Float32Array(n * 128);
      for (let i = 0; i < n; i++) {
        x.render(c.e, l, r, 128);
        o.set(c.f32(l, 128), i * 128);
      }
      return o;
    };
  const flute = voice('org_solo');
  x.synth(c.e, flute.n, c.put(new Float32Array(flute.p)));
  const cmd = (...a) => x.cmd(c.e, a[0], a[1] ?? 0, a[2] ?? 0, a[3] ?? 0, a[4] ?? 0);
  cmd(O.CMD_PART_PROG, O.OP_MAIN, flute.n);
  cmd(O.CMD_REC, 1);
  cmd(O.CMD_TAPE, 1);
  cmd(O.CMD_CENTS, 4, -50);
  cmd(O.CMD_KEY_DOWN, 76, 0.9);
  const y = run(0.8);
  assert.ok(Math.max(...y) > 0.02);
  const n = x.drain(c.e, l, 80),
    ev = [...c.f32(l, n * 6)];
  assert.equal(n, 1);
  assert.equal(ev[3], 76);
  assert.ok(Math.abs(ev[4] + 50) < 0.01);
  assert.ok(x.tape(c.e, l, 100) === 100);
  const s = styleById('maqsum'),
    b = pack(s);
  assert.equal(x.style(c.e, 0, c.put(b), b.length), 0);
  cmd(O.CMD_STYLE, 0);
  cmd(O.CMD_TEMPO, toQuarter(s, 120));
  cmd(O.CMD_START);
  run(0.3);
  assert.equal(c.f32(st, 64)[O.ST_PLAYING], 1);
  const p = c.expand(file('web/public/bank/oud.obk').buffer.slice(file('web/public/bank/oud.obk').byteOffset));
  assert.ok(p.byteLength > 1e6);
});

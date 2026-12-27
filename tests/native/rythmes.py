"""Contrôle de chaque rythme, un par un, avec le vrai moteur : sections, accords suivis, variations différentes, silence entre les notes et après la fin,
enchaînements sans trou, tempos extrêmes. Usage : python3 tests/native/rythmes.py [id...] ; écrit build/controle.json"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from multiprocessing import Pool
from equilibre import *
NOMS = ['I', 'A', 'B', 'C', 'D', 'F', 'F2', 'F3', 'F4', 'K', 'E', 'I2', 'I3', 'E2', 'E3']
FILL = {5: 1, 6: 2, 7: 3, 8: 4}
MAJ, MIN, SEPT = 3, 4, 5
GAMME = {MAJ: {0, 2, 4, 5, 7, 9, 11}, MIN: {0, 2, 3, 5, 7, 8, 10}, SEPT: {0, 2, 4, 5, 7, 9, 10}}
ACCORD = {MAJ: {0, 4, 7}, MIN: {0, 3, 7}, SEPT: {0, 4, 7, 10}}

def db(x): return 20 * np.log10(max(float(x), 1e-9))
def rms(y): return float(np.sqrt((y ** 2).mean() + 1e-18))
def court(y, sr=48000, w=480):
    m = y.mean(0); return np.sqrt(np.add.reduceat(m ** 2, np.arange(0, len(m) - w, w)) / w + 1e-18)

def controle(id):
    o = bandeleger([id]); s = style(o, id); B = bar(s); P = []; M = {}; cmd = o.cmd
    cmd(CMD_HUMAN, 0); cmd(CMD_REVERB, 1, 1.1, .5, .8); cmd(CMD_REC, 1); cmd(CMD_AUTOFILL, 0); cmd(CMD_SPLIT, 54, 0); cmd(CMD_CHORD_MODE, 1, 1)
    S = lambda k: o.state()[k]
    def dit(cond, texte):
        if not cond: P.append(texte)
    def notes(): r = o.rec(8192); return r
    def accord(*t):
        for k in t: cmd(CMD_KEY_DOWN, k, .7)
        o.run(.06)
        for k in t: cmd(CMD_KEY_UP, k)
    def arret(): cmd(CMD_STOP); o.run(.05); notes()
    accord(36, 40, 43) if s['harm'] == 'tonal' else cmd(CMD_ROOT, 0); o.run(.1); base = int(S(ST_ROOT))
    # 1. chaque section sonne, dure ce qu'il faut, et les fins s'arrêtent seules sur la tonique
    ev = {}
    for i, n in enumerate(s['bars']):
        dit(n > 0, f'{NOMS[i]} absente')
        arret(); o.run(.6); notes(); fin = i in (SEC_ENDING, SEC_ENDING2, SEC_ENDING3); intro = i in (0, SEC_INTRO2, SEC_INTRO3)
        if intro or 1 <= i <= 4: cmd(CMD_SECTION, i); cmd(CMD_START)
        else: cmd(CMD_SECTION, FILL.get(i, 2)); cmd(CMD_START); o.run(.03); cmd(CMD_SECTION, i); (o.run(B) if fin else None); notes()
        if i in FILL or i == SEC_BREAK: o.run(.02)
        y = o.run(B * n * (.985 if not fin else .9)); r = notes(); on = r[r[:, 5] > 0]; ev[i] = on
        if not (i in FILL): dit(S(ST_SECTION) == i or fin or i == SEC_BREAK, f'{NOMS[i]} ne joue pas (section {S(ST_SECTION):.0f})')
        dit(rms(y) > .004, f'{NOMS[i]} muette'); dit(np.abs(y).max() < .999, f'{NOMS[i]} sature')
        if intro: o.run(B * .3); dit(1 <= S(ST_SECTION) <= 4, f'après {NOMS[i]} : section {S(ST_SECTION):.0f} au lieu d’une variation')
        if fin:
            t = o.run(B * n * .1 + .4); dit(S(ST_PLAYING) == 0, f'{NOMS[i]} ne s’arrête pas'); o.run(3.2); q = o.run(.5); dit(db(rms(q)) < -66, f'bruit après {NOMS[i]} : {db(rms(q)):.0f} dB')
            b = on[on[:, 2] == OP_BASS]
            if len(b): dit(int(b[np.argmax(b[:, 0])][3]) % 12 == base, f'{NOMS[i]} ne finit pas sur la tonique')
    arret(); o.run(1)
    # 2. variations réellement différentes
    # comparées mesure par mesure, sur la durée commune aux quatre
    tout = int(np.lcm.reduce(s['bars'][1:5]))
    def empreinte(i):
        r = ev[i]; t0 = r[:, 0].min() if len(r) else 0; n = s['bars'][i]
        return {(int(p), int(k), int(round(((t - t0) / B + x * n) * 48))) for t, _, p, k, _, _ in r for x in range(tout // n)}
    E = [empreinte(i) for i in range(1, 5)]; M['ecarts'] = [round(1 - len(a & b) / max(1, len(a | b)), 2) for a, b in zip(E, E[1:])]
    for k, x in enumerate(M['ecarts']): dit(x >= .18, f'{"ABC"[k]} et {"BCD"[k]} presque identiques ({x})')
    M['densite'] = [round(len(ev[i]) / s['bars'][i]) for i in range(1, 5)]
    # 3. fond sonore, pistes tenues
    cmd(CMD_SECTION, SEC_B); cmd(CMD_START); o.run(B); notes(); y = o.run(min(B * 4, 10)); r = notes(); c = court(y); M['fond'] = round(db(np.percentile(c, 5)) - db(rms(y.mean(0))), 1); M['lufs'] = round(lufs(y), 1); M['crete'] = round(db(np.abs(y).max()), 1)
    tenues = {}; long = 0
    for t, _, p, k, _, v in r:
        if v > 0: tenues[(p, k)] = t
        elif (p, k) in tenues: long = max(long, t - tenues.pop((p, k)))
    M['tenue'] = round(float(long / B), 2); dit(long < max(B * 1.6, 3.2), f'note tenue {long:.1f} s : fond permanent')
    dit(M['fond'] < -8.5, f'fond permanent : {M["fond"]} dB sous le niveau moyen')
    dit(-24 < M['lufs'] < -15, f'niveau {M["lufs"]} LUFS')
    # 4. les accords sont suivis
    cmd(CMD_SECTION, SEC_C); arret(); cmd(CMD_SECTION, SEC_C); cmd(CMD_START); o.run(B * 1.0); hors = tot = bon = mes = 0
    if s['harm'] == 'tonal':
        for touches, ton, ty in (((41, 45, 48), 5, MAJ), ((43, 47, 50, 53), 7, SEPT), ((45, 48, 52), 9, MIN), ((38, 41, 45), 2, MIN), ((46, 50, 53), 10, MAJ)):
            notes(); accord(*touches); dit(S(ST_ROOT) == ton, f'accord lu {S(ST_ROOT):.0f} au lieu de {ton}'); q = notes(); o.run(B - .06); r = notes(); r = r[(r[:, 5] > 0) & (r[:, 3] > 20)]; q = q[(q[:, 5] > 0) & (q[:, 2] == OP_BASS)]
            for t, _, p, k, _, v in r:
                if p in (OP_BASS, OP_CHORDS, OP_PIANO, OP_OUD): tot += 1; x = (int(k) - ton) % 12; hors += x not in GAMME[ty] and x not in (6, 10, 3)
                if p in (OP_CHORDS, OP_PIANO) and (int(k) - ton) % 12 in ({3} if ty != MIN else {4}): hors += 1
            b = np.concatenate([q, r[r[:, 2] == OP_BASS]])
            if len(b): mes += 1; bon += ton in {int(k) % 12 for k in b[:, 3]}
        dit(hors <= tot * .02, f'{hors} notes hors accord sur {tot}'); dit(bon == mes, f'basse sans la fondamentale dans {mes - bon} accord(s) sur {mes}')
    else:
        for d in (3, 4, 0):
            cmd(CMD_ROOT, d); notes(); o.run(B * 2); root = int(S(ST_ROOT)); r = notes(); r = r[(r[:, 5] > 0) & (r[:, 2] == OP_BASS)]
            if len(r): mes += 1; bon += root in {int(k) % 12 for k in r[:, 3]}
        dit(bon == mes, f'basse sans la fondamentale pour {mes - bon} degré(s) sur {mes}')
    # 5. enchaînements : relances, break, retours ; aucun trou
    arret(); cmd(CMD_AUTOFILL, 1); cmd(CMD_SECTION, SEC_A); cmd(CMD_START); o.run(B * .6); notes(); T = []; suite = (SEC_B, SEC_C, SEC_D, SEC_A)
    for x in suite: cmd(CMD_SECTION, x); y = o.run(B * 1.5); T.append(y); dit(S(ST_SECTION) == x, f'passage vers {NOMS[x]} manqué')
    r = notes(); t = np.unique(np.round(r[r[:, 5] > 0][:, 0], 3)); trou = float(np.diff(t).max()) if len(t) > 1 else 99; M['trou'] = round(trou / (B / s['num']), 2); dit(trou < max(B * .62, 1.05), f'trou de {trou:.2f} s pendant les changements'); y = np.concatenate(T, 1)
    dit(np.abs(y).max() < .999, 'saturation pendant les changements')
    # 6. tempos extrêmes
    for nom, bpm in (('lent', s['bpm'][0]), ('rapide', s['bpm'][1])):
        arret(); f = bpm / s['bpm'][2]; cmd(CMD_TEMPO, s['q'] * f); cmd(CMD_SECTION, SEC_D); cmd(CMD_START); pk = 0; v = 0
        for _ in range(8): y = o.run(min(B / f * .4, 1.2)); pk = max(pk, np.abs(y).max()); v = max(v, S(ST_VOICES))
        M[nom] = [round(db(pk), 1), int(v)]; dit(pk < .999, f'saturation au tempo {nom}'); dit(v < 88, f'{v:.0f} voix au tempo {nom}')
    cmd(CMD_STOP); o.run(3.2); q = o.run(.4); dit(db(rms(q)) < -66, f'bruit après l’arrêt : {db(rms(q)):.0f} dB')
    return id, P, M

if __name__ == '__main__':
    ids = sys.argv[1:] or list(ST); R_ = {}; bad = 0
    with Pool(os.cpu_count()) as pool:
        for id, P, M in pool.imap(controle, ids, 2):
            R_[id] = dict(defauts=P, **M); bad += bool(P)
            if P: print(id.ljust(20), ' ; '.join(P))
    json.dump(R_, open(R + '/build/controle.json', 'w'), ensure_ascii=False, indent=0)
    print(f'{len(ids)} rythmes contrôlés, {bad} à revoir'); sys.exit(bad > 0)

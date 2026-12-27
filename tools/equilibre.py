"""Mesure chaque piste de chaque rythme avec le vrai moteur et écrit la correction de niveau (web/src/music/styles/niveaux.json) :
les percussions et la basse portent, les accords et les phrases restent derrière la main droite. À relancer après tout changement de rythme ou de banque."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'native'))
from multiprocessing import Pool
from groupe import *
from scipy import signal
PISTES = ['drums', 'perc', 'bass', 'oud', 'strings', 'pads', 'lead', 'chords', 'piano', 'back']
# niveau visé par piste, en LUFS, quand elle joue seule
# une batterie de jazz ou des balais accompagnent, une fanfare les pousse ; congas et maracas colorent une batterie qui porte déjà le rythme
KIT = {'kit_jazz': -24.5, 'kit_balais': -26}
A_PART = {'marche': -22, 'marche_68': -22, 'paso_doble': -23, 'polka': -24, 'balkan': -23.5, 'swing': -23, 'ballade_piano': -24, 'slow_rock': -23}
PERCU = {'peau': (-21, -19.5), 'conga': (-24.5, -22), 'petites': (-28, -23)}  # avec batterie, sans batterie
# rythmes de Tunisie et de Libye : darbouka et bendir devant, tout le reste derrière eux
TAMBOURS = {'perc': -19.5, 'bass': -23.5, 'oud': -29.5, 'strings': -29.5, 'lead': -27.5, 'chords': -31.5}
BUT = {'drums': -21.5, 'perc': -21, 'bass': -21.5, 'oud': -26, 'strings': -27, 'pads': -30, 'lead': -25.5, 'chords': -28, 'piano': -28.5, 'back': -30}

# stambeli : le guembri mène, le fer des chqacheq l'entoure
STAMBELI = {'perc': -21, 'bass': -19.5}

def lufs(y, sr=48000):
    z = signal.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], y, axis=1), axis=1) ** 2
    w = int(.4 * sr); c = np.cumsum(z.sum(0)); a = c[w::w // 4]; p = (a - c[:-w:w // 4][:len(a)]) / w
    L = -.691 + 10 * np.log10(p + 1e-12); g = p[L > -70]
    if not len(g): return -99.
    r = -.691 + 10 * np.log10(g.mean()) - 10; g = p[L > r]
    return float(-.691 + 10 * np.log10(g.mean()))

nom = lambda n: next((v['id'] for v in VO if v['n'] == int(n)), '')

def bandeleger(ids, sr=48000):
    """Ne charge que les sons nécessaires à ces rythmes."""
    o = Orgue(sr); n = {int(c[2]) for i in ids for c in ST[i]['cmds'] if c[0] == CMD_PART_PROG}
    for v in VO:
        if v['n'] not in n: continue
        if v.get('pack'):
            assert o.pack(v['n'], f"{R}/web/public/bank/{v['pack']}.obk") == 0; [o.cmd(CMD_PROG_PARAM, v['n'], i, x) for i, x in enumerate(v['p'])]
        else: o.synth(v['n'], v['p'])
        o.run(.003)
    return o

def mesure(id):
    o = bandeleger([id]); s = style(o, id); o.cmd(CMD_ROOT, 0); o.cmd(CMD_HUMAN, 0); o.cmd(CMD_REVERB, 1, .5, .5, 0); r = {}
    for i, t in enumerate(PISTES):
        if t not in ST[id]['pistes']: continue
        L = []
        for sec in (SEC_B, SEC_D):
            o.cmd(CMD_CH_PARAM, i, CH_SOLO, 1); o.cmd(CMD_SECTION, sec); o.cmd(CMD_START); L.append(lufs(o.run(min(7, max(2.2, bar(s) * s['bars'][sec]))))); o.cmd(CMD_STOP); o.run(.35); o.cmd(CMD_CH_PARAM, i, CH_SOLO, 0)
        L = [x for x in L if x > -58]
        # une contrebasse ou un guembri accompagne ; une basse électrique porte le rythme avec la batterie
        S = ST[id]; base = A_PART.get(id, KIT.get(S['kit'], BUT[t])) if t == 'drums' else PERCU[S['percu']]['drums' not in S['pistes']] if t == 'perc' else BUT[t]
        if S['region'] in ('tunisie', 'libye') or id == 'mariage_tunisien': base = TAMBOURS[t]
        gu = any(c[0] == CMD_PART_PROG and c[1] == OP_BASS and nom(c[2]) == 'guembri' for c in S['cmds'])
        if gu and S['region'] == 'tunisie': base = STAMBELI[t]
        but = base - (1.8 if t == 'bass' and not gu and ST[id]['harm'] == 'modal' and not any(c[0] == CMD_PART_PROG and c[1] == OP_BASS and nom(c[2]).startswith('basse') for c in ST[id]['cmds']) else 0)
        if L: r[t] = round(float(10 ** ((but - max(np.mean(L), max(L) - 1.5)) / 40)), 3)  # le volume du moteur agit au carré
    return id, r

if __name__ == '__main__':
    P = R + '/web/src/music/styles/niveaux.json'; ids = sys.argv[1:] or list(ST); old = json.load(open(P))  # les styles exportés portent déjà ces corrections : la mesure les complète
    with Pool(os.cpu_count()) as pool:
        for id, r in pool.imap_unordered(mesure, ids, 4):
            o = old.get(id, {}); old[id] = {t: round(max(.35, min(2.2, k * o.get(t, 1))), 3) for t, k in r.items()}
    json.dump({k: old[k] for k in ST if k in old}, open(P, 'w'), separators=(',', ':')); print(len(old), 'rythmes équilibrés')

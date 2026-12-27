"""Fabrique toutes les banques .obk de MyOrgue à partir d'enregistrements libres (voir README.md pour les sources et les licences).
Usage : MYORGUE_SOURCES=/chemin/sources python3 construire.py SORTIE [banque...]"""
import os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from multiprocess import Pool  # pip install multiprocess : sait transmettre les réglages propres à chaque instrument
except ImportError:
    class Pool:  # sans ce paquet, une note après l'autre
        def __init__(self, n): pass
        def __enter__(self): return self
        def __exit__(self, *a): pass
        def map(self, f, L): return [f(x) for x in L]

import batteries, instruments, percussions
from outils import *

SRC = instruments.SRC
KITS = {
    'kit_studio': lambda: batteries.studio(SRC),
    'kit_rock': lambda: batteries.studio(SRC, 'rock'),
    'kit_danse': lambda: batteries.studio(SRC, 'danse'),
    'kit_jazz': lambda: batteries.jazz(SRC),
    'kit_balais': lambda: batteries.jazz(SRC, True),
    'percussions': lambda: percussions.toutes(SRC),
}


def choeur():
    """Choeurs « ah » de FluidR3 (licence MIT) : la seule banque reprise d'une SoundFont."""
    from sf2 import SF
    F = SF(SRC + '/fluid/FluidR3_GM.sf2')
    P = Pack('choeur', 32000)
    L, vus = [], set()
    for z in F.zones(0, 52):
        if not (z['velRange'][0] <= 100 <= z['velRange'][1]) or z['pan'] > 0:
            continue
        s = F.sample(z['sample'])
        root = (z['root'] if z['root'] >= 0 else s['root']) - z['coarse'] - z['fine'] / 100 - s['corr'] / 100
        if round(root) in vus:
            continue
        vus.add(round(root))
        y = s['d'].astype(float)
        q = boucle(vers(y, s['sr'], 32000), 32000, .6, 1.0, 2.4)
        if q:
            y, ls, le, _ = q
            y = y * (.12 / force(y, 32000, ls / 32000, le / 32000))
            L.append((root, P.sample(y * min(1, .95 / np.abs(y).max()), ls, le), dict(loop=1)))
    P.etale(L)
    return P


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    noms = sys.argv[2:] or [*KITS, *instruments.TOUS, 'choeur']
    total = 0
    with Pool(os.cpu_count()) as pool:
        for n in noms:
            t = time.time()
            P = KITS[n]() if n in KITS else choeur() if n == 'choeur' else instruments.fabrique(n, pool)
            r = P.ecrit(f'{out}/{n}.obk', .55 if n in KITS else .5)
            total += r['ko']
            print(f"{n:18s} {r['ko']:5d} ko  {r['mo']:5.1f} Mo en mémoire  {r['sons']:3d} sons  {time.time() - t:3.0f} s", flush=True)
    print(f'{total / 1024:.1f} Mo')

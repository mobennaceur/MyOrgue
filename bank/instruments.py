"""Instruments mélodiques : enregistrements réels, accordés, égalisés, bouclés et arrêtés au silence.
Chaque instrument est décrit par ses prises (fichier, note annoncée, couche de force) et par le travail fait sur chaque note."""
import json
from outils import *

SRC = os.environ.get('MYORGUE_SOURCES', '/home/claude/sources')
G = SRC + '/git/'
KB = G + 'sfzinstruments~karoryfer.'
VS = SRC + '/vsco/VSCO-2-CE-master/'
VC = SRC + '/vcsl/VCSL-master/'
VN = G + 'sgossner~VCSL/'
TS = SRC + '/tinysol/x/'
ME = SRC + '/meta/'


def cherche(motif, rx, octave=0, garde=None):
    """Liste (fichier, note) d'un motif, la note étant lue dans le nom."""
    L = []
    for p in sorted(glob.glob(motif, recursive=True)):
        q = re.search(rx, os.path.basename(p))
        if q and (garde is None or garde(p)):
            n = q[1]
            L.append((p, (int(n) if n.isdigit() else note_de(n)) + 12 * octave))
    return L


def espace(L, lo, hi, pas=3, depart=None):
    """Ne garde qu'une note par pas de demi-tons entre lo et hi : la plus proche de chaque point de la grille."""
    N = sorted({m for _, m in L if lo <= m <= hi})
    if not N:
        return []
    but = np.arange(depart if depart is not None else N[0], N[-1] + pas, pas)
    pris = []
    for b in but:
        m = min(N, key=lambda x: abs(x - b))
        if m not in pris:
            pris.append(m)
    return [(p, m) for p, m in L if m in pris]


# ---------- traitement d'une note ----------
def note_pincee(a):
    p, m, o = a
    fs = o['fs']
    y, r = lire(p)
    y = stereo(y) if o.get('stereo') else mono(y)
    sec = o['sec'] * 2 ** (-max(0, m - o.get('pivot', 45)) / o.get('raccourci', 26))
    y = attaque(y[:int((sec + 1.2) * r)], r, o.get('entree', -36))
    q = juste(une(y), r, m, *(o.get('mesure') or (.12, .8)))
    y = vers(y, r, fs)
    if o.get('demi'):  # un instrument plus grand : la prise entière est lue plus lentement
        y, q, m = transpose(y, o['demi']), q + o['demi'], m + o['demi']
    if o.get('extra'):
        y = o['extra'](y, fs, q)
    y = coupe_bas(y, fs, min(o.get('bas', 60), hz(q) * .6))
    y = entree(queue(y, fs, o.get('seuil', -50), sec, o.get('fondu') and o['fondu'] * sec), fs, .0006)
    return q, niveau(y, fs, o.get('ref', .13), 0, o.get('fenetre', .35), .95), m


def note_tenue(a):
    p, m, o = a
    fs = o['fs']
    y, r = lire(p)
    y = attaque(mono(y)[:int(9 * r)], r, o.get('entree', -36))
    q = juste(y, r, m, .5, .8)
    y = vers(y, r, fs)
    if o.get('extra'):
        y = o['extra'](y, fs, q)
    y = coupe_bas(y, fs, min(o.get('bas', 120), hz(q) * .6))
    deb = o.get('debut', .6)
    y = tenue(y, fs, deb - .15, amount=o.get('stable', 1))
    L = boucle(y, fs, deb, o.get('mini', 1.0), o.get('maxi', 2.4), o.get('xf', .14))
    if L is None:
        return None
    y, ls, le, v = L
    y = entree(y, fs, .0015)
    k = o.get('ref', .12) / force(y, fs, ls / fs, le / fs)
    y = y * k
    return q, y * min(1, .95 / np.abs(y).max()), m, ls, le, v


def pince(nom, couches, pool, qualite=None, **o):
    """couches : [([(fichier, note)], (vlo, vhi), (rrN, rrI))]"""
    P = Pack(nom, o['fs'], 2 if o.get('stereo') else 1)
    for L, v, rr in couches:
        P.etale([(q, P.sample(y), dict(vlo=v[0], vhi=v[1], rr=rr)) for q, y, _ in pool.map(note_pincee, [(p, m, o) for p, m in L])], o.get('lo', 0), o.get('hi', 127))
    return P


def tenu(nom, couches, pool, **o):
    P = Pack(nom, o['fs'])
    for L, v, rr in couches:
        R = [x for x in pool.map(note_tenue, [(p, m, o) for p, m in L]) if x]
        P.etale([(q, P.sample(y, ls, le), dict(vlo=v[0], vhi=v[1], rr=rr, loop=1)) for q, y, _, ls, le, _ in R], o.get('lo', 0), o.get('hi', 127))
    return P


def une_rr(L):
    """Range les prises d'une même note par tour de rôle : rend une liste de listes, chaque note y figure une fois."""
    D = {}
    for p, m in L:
        D.setdefault(m, []).append(p)
    n = min(len(v) for v in D.values())
    return [[(v[i], m) for m, v in sorted(D.items())] for i in range(n)]


# ---------- couleurs ----------
def ampli_basse(y, fs, m):
    """Ampli de basse : un peu de saturation asymétrique, qui donne les harmoniques qu'un petit haut-parleur peut rendre."""
    y = y / (np.abs(y).max() + 1e-9)
    b = np.tanh(2.1 * y + .22) - np.tanh(.22)
    y = .6 * y + .5 * coupe_bas(b, fs, 30) / 1.1
    y = cloche(y, fs, 90, .9, 1.5)
    y = cloche(y, fs, 260, 1.0, -2)
    return cloche(y, fs, 850, .8, 5)


def bois_basse(y, fs, m):
    return cloche(cloche(y, fs, 110, .8, 2), fs, 1100, .8, 4)


def cab_clair(y, fs, m):
    """Ampli à lampes propre et haut-parleur de guitare."""
    y = y / (np.abs(y).max() + 1e-9)
    y = np.tanh(1.3 * y) / np.tanh(1.3)
    y = coupe_bas(y, fs, 95)
    y = cloche(cloche(plateau(y, fs, 1700, 7), fs, 420, .8, -2.5), fs, 2700, .9, 2.5)
    return coupe_haut(y, fs, 6800, 2)


def cab_muet(y, fs, m):
    y = cab_clair(y, fs, m)
    y = cloche(cloche(y, fs, 720, .8, 3), fs, 180, .9, -3)
    return coupe_haut(cloche(y, fs, 1600, .9, -7), fs, 3000, 2)


def cab_sature(y, fs, m):
    y = coupe_bas(y / (np.abs(y).max() + 1e-9), fs, 130)
    y = np.tanh(9 * y + .1 * np.sign(y) * y * y)
    y = coupe_haut(y, fs, 4600, 4)
    return cloche(cloche(y, fs, 2300, 1, 3), fs, 450, .9, -3)


def poli_sature(y, fs, m):
    return cloche(coupe_haut(coupe_bas(y, fs, 95), fs, 6500, 2), fs, 380, .9, -2)


def nylon_net(y, fs, m):
    return cloche(plateau(y, fs, 2400, 4), fs, 210, 1, -2)


def folk_net(y, fs, m):
    return cloche(plateau(y, fs, 3000, 4), fs, 200, .9, -3)


# ---------- cordes doubles : deux prises réelles d'une même note, comme deux cordes d'un choeur ----------
def choeur(y1, y2, fs, cents, retard, dose):
    a = transpose(y1, cents / 200)
    b = transpose(y2, -cents / 200)
    k = int(retard * fs)
    b = np.concatenate([np.zeros(k), b])
    n = min(len(a), len(b))
    a, b = a[:n], b[:n]
    return a / np.abs(a).max() + dose * b / np.abs(b).max()


def note_double(a):
    p1, p2, m, o = a
    fs = o['fs']
    Y = []
    for p in (p1, p2):
        y, r = lire(p)
        y = attaque(mono(y)[:int((o['sec'] + 1) * r)], r, -36)
        q = juste(y, r, m)
        Y.append(transpose(vers(y, r, fs), 0 if abs(q - m) > .5 else -(q - m)))  # les deux cordes d'abord à l'unisson exact
    y = choeur(Y[0], Y[1], fs, o['cents'], o['retard'] * (1 + .25 * ((m * 7) % 5 - 2) / 2), o['dose'])
    if o.get('octave') and m < o['octave']:
        z = transpose(Y[1], 12)
        k = int(.003 * fs)
        n = min(len(y) - k, len(z))
        y[k:k + n] += .42 * z[:n] / np.abs(z).max()
    y = o['extra'](y, fs, m)
    sec = o['sec'] * 2 ** (-max(0, m - o.get('pivot', 45)) / 24)
    y = coupe_bas(y, fs, min(o.get('bas', 70), hz(m) * .6))
    y = entree(queue(y, fs, o.get('seuil', -48), sec), fs, .0006)
    return float(m), niveau(y, fs, .13, 0, .35, .95), m


def courbe(T):
    return lambda f: np.interp(np.log(np.maximum(f, 20)), np.log([a for a, _ in T]), [b for _, b in T])


def vers_ltas(y, fs, gain):
    """Applique une courbe de gain (fonction de la fréquence, en dB) à phase minimale."""
    n = 4096
    f = np.fft.rfftfreq(n * 2, 1 / fs)
    L = np.log(10 ** (gain(f) / 20))
    c = np.fft.ifft(np.concatenate([L, L[-2:0:-1]])).real
    w = np.zeros(len(c))
    w[0] = 1
    w[1:len(c) // 2] = 2
    w[len(c) // 2] = 1
    h = np.fft.ifft(np.exp(np.fft.fft(c * w))).real[:n]
    h[-n // 4:] *= np.linspace(1, 0, n // 4)
    return passe(y, h)


def etouffe_aigus(y, fs, t60):
    """Fait décroître les aigus plus vite, bande par bande : une table légère et des cordes courtes tiennent moins."""
    bornes = [0, 350, 800, 1800, 4000, fs / 2]
    o = np.zeros(len(y))
    t = np.arange(len(y)) / fs
    reste = y
    for i in range(len(bornes) - 1):
        if i < len(bornes) - 2:
            b = signal.sosfiltfilt(signal.butter(2, bornes[i + 1] / (fs / 2), output='sos'), reste)
        else:
            b = reste
        reste = reste - b
        o += b * 10 ** (-3 * np.maximum(0, t - .015) / t60[i])
    return o


# caisse de l'oud, mesurée sur trois ouds réels (projet Mizan, docs/SOUND.md), relative à la guitare nylon
OUD_CAISSE = courbe([(60, -11), (90, -2), (110, 4), (147, 5), (183, 3), (215, 3), (264, 6), (320, 7), (400, 5), (470, 0), (560, -1), (700, 2), (900, 2), (1200, -1), (1700, 1), (2400, -3), (3200, -2), (4500, -2), (6500, -6), (9000, -11), (12000, -18)])
BUZUQ = courbe([(80, -12), (150, -8), (220, -2), (300, 1), (420, -3), (700, 0), (1100, 4), (1900, 5), (3000, 7), (4500, 6), (7000, 2), (11000, -4)])
MANDOLE = courbe([(70, -6), (110, -1), (180, 2), (260, 1), (420, -2), (800, 1), (1500, 3), (2600, 5), (4200, 4), (7000, 0), (11000, -6)])
SAZ = courbe([(80, -12), (150, -6), (230, 1), (330, 2), (450, -3), (900, 0), (1600, 4), (2600, 6), (4000, 6), (6500, 1), (10000, -6)])


def deux_temps(y, fs, part, vite, lent):
    """Par bande : une part de l'énergie s'éteint vite, le reste traîne. part 0..1, vitesses en dB par seconde."""
    bornes = [0, 220, 500, 1100, 2400, 4200, fs / 2]
    o = np.zeros(len(y))
    t = np.maximum(0, np.arange(len(y)) / fs - .006)
    reste = y
    for i in range(6):
        b = signal.sosfiltfilt(signal.butter(2, bornes[i + 1] / (fs / 2), output='sos'), reste) if i < 5 else reste
        reste = reste - b
        o += b * (part[i] * 10 ** (-vite[i] * t / 20) + (1 - part[i]) * 10 ** (-lent[i] * t / 20))
    return o


def col_oud(y, fs, m):
    y = vers_ltas(y, fs, OUD_CAISSE)
    return deux_temps(y, fs, (.3, .35, .35, .3, .2, .05), (60, 70, 80, 90, 120, 150), (4, 7, 3, 2, 28, 60))


def col_buzuq(y, fs, m):
    return etouffe_aigus(vers_ltas(y, fs, BUZUQ), fs, (2.2, 2.0, 1.6, 1.1, .6))


def col_mandole(y, fs, m):
    return etouffe_aigus(vers_ltas(y, fs, MANDOLE), fs, (3.4, 2.8, 2.1, 1.3, .7))


def col_saz(y, fs, m):
    return etouffe_aigus(vers_ltas(y, fs, SAZ), fs, (2.6, 2.2, 1.7, 1.1, .6))


def positions(motif, lo, hi, pas):
    """Meta Open Sound : pour chaque note, la corde la plus grave qui l'atteint à la quatrième case ou avant."""
    L = {}
    vide = {'LowE': 40, 'E': 28, 'A': 45, 'D': 50, 'G': 55, 'B': 59, 'HighE': 64}
    basse = 'Bass' in motif
    if basse:
        vide = {'E': 28, 'A': 33, 'D': 38, 'G': 43}
    for p in sorted(glob.glob(motif)):
        q = re.search(r'String([A-Za-z]+?)_.*_([A-G]s?\d)_\d+\.wav', os.path.basename(p))
        c, m = q[1], note_de(q[2])
        case = m - vide[c]
        note = (case if case <= 4 else 100 + case)
        L.setdefault(m, []).append((note, p))
    N = [m for m in range(lo, hi + 1, pas) if m in L]
    return [(min(L[m])[1], m) for m in N]


# ---------- accordéon : deux anches réelles légèrement désaccordées donnent le trémolo musette ----------
def note_anches(a):
    p, m, o = a
    fs = o['fs']
    y, r = lire(p)
    y = attaque(mono(y)[:int(8 * r)], r, -34)
    q = juste(y, r, m, .5, .8)
    y = vers(y, r, fs)
    if o.get('battement'):
        c = o['battement'] / hz(m) * 1731 * .5  # battement constant en hertz : c'est ainsi que se règle un accordéon
        c = min(c, 14)
        z = transpose(y, c / 100)
        z = z[int(.004 * fs):]
        n = min(len(y), len(z))
        y = y[:n] + .82 * z[:n]
        q += c / 100 * .45
    if o.get('basse_anche') and m - 12 >= 34:
        g = o['grave'].get(m - 12)
        if g:
            z, r2 = lire(g)
            z = vers(attaque(mono(z)[:int(8 * r2)], r2, -34), r2, fs)
            n = min(len(y), len(z))
            y = y[:n] / np.abs(y).max() + o['basse_anche'] * z[:n] / np.abs(z).max()
    y = plateau(y, fs, 2600, o.get('eclat', 2))
    y = coupe_bas(y, fs, min(130, hz(q) * .6))
    if o.get('battement'):  # la boucle couvre un nombre entier de battements
        y = y  # le recouvrement long suffit : la corrélation cherche déjà la même phase
    y = tenue(y, fs, .45, win=.5)
    L = boucle(y, fs, .55, 1.0, 2.2, .2)
    if L is None:
        return None
    y, ls, le, v = L
    y = entree(y, fs, .003)
    y = y * (.12 / force(y, fs, ls / fs, le / fs))
    return q, y * min(1, .95 / np.abs(y).max()), m, ls, le, v


# ---------- cuivres : une section, plusieurs musiciens ----------
def note_section(a):
    m, L, o = a
    fs = o['fs']
    n = int(o['sec'] * fs)
    y = np.zeros(n)
    for i, (p, mm, demi, g, d) in enumerate(L):
        z, r = lire(p)
        z = attaque(mono(z)[:int(7 * r)], r, -32)
        q = juste(z, r, mm, .4, .6)
        z = transpose(vers(z, r, fs), (m - q) + demi)
        z = z / force(z, fs, .1, .8)
        k = int(d * fs)
        w = min(n - k, len(z))
        y[k:k + w] += g * z[:w]
    y = coupe_bas(plateau(y, fs, 3000, o.get('eclat', 1)), fs, min(110, hz(m - 12) * .7))
    if o.get('court'):
        y = fondu(y[:int(o['court'] * fs)], fs, o['court'] * .5)
        y = niveau(y, fs, .13, 0, .25, .95)
        return float(m), y, m, 0, 0, 1
    y = tenue(y, fs, .5, win=.4)
    B = boucle(y, fs, .6, .9, 2.0, .3)
    if B is None:
        return None
    y, ls, le, v = B
    y = entree(y, fs, .003) * (.12 / force(y, fs, ls / fs, le / fs))
    return float(m), y * min(1, .95 / np.abs(y).max()), m, ls, le, v


def proche(D, m):
    k = min(D, key=lambda x: (abs(x - m), x))
    return D[k], k


def section(nom, notes, couches, pool, **o):
    P = Pack(nom, o['fs'])
    for faire, v in couches:
        R = [x for x in pool.map(note_section, [(m, faire(m), o) for m in notes]) if x]
        P.etale([(q, P.sample(y, ls, le), dict(vlo=v[0], vhi=v[1], loop=1 if le else 0)) for q, y, _, ls, le, _ in R])
    return P


def sol(dossier, nuance, alt='N'):
    D = {}
    for p in sorted(glob.glob(f'{TS}{dossier}/ordinario/*.wav')):
        q = re.match(r'[A-Za-z]+-ord-([A-G]#?\d)-(\w+)-([\w]+)-', os.path.basename(p))
        if q and q[2] == nuance and (q[3] == alt or (q[3] not in D and alt is None)):
            D.setdefault(note_de(q[1]), p)
    return D


# ---------- les instruments ----------
# temps que met chaque instrument à parler, en millisecondes
PAROLE = dict(guembri=12, guitare=5, guitare_folk=6, guitare_etouffee=5, guitare_rock=6, mandole=8, buzuq=8, saz=8, qanun=6, oud=6, cordes_pincees=8, cordes_courtes=22, cuivres_courts=20, cuivres=30,
              trompette=25, trombone=28, tuba=26, saxophone=28, saxo_tenor=28, clarinette=26, flute=30, harmonica=30, accordeon=28, accordeon_sec=22, violon=36, kamanja=32, firqa=44, cordes=54, nay=24, mizmar=18, zurna=18, ghaita=16, mezoued=18)


def fabrique(nom, pool):
    P = instrument(nom, pool)
    return P.resserre(PAROLE[nom] / 1000) if nom in PAROLE else P


def instrument(nom, pool):
    tout = (0, 127)
    if nom in ('basse', 'basse_mediator', 'basse_ronde'):
        s = {'basse': 'Finger', 'basse_mediator': 'Pick', 'basse_ronde': 'Vintage'}[nom]
        return pince(nom, [(positions(f'{ME}bass/INSBassElectric_String*_{s}_*.wav', 28, 55, 2), tout, (1, 0))], pool, fs=26000, sec=3.2, pivot=36, extra=ampli_basse, bas=30, ref=.15, seuil=-46, fenetre=.3)
    if nom == 'contrebasse':
        L = lambda v, r: cherche(f'{KB}meatbass/Samples/pizz/*_vl{v}_rr{r}.wav', r'^([a-g]b?\d)_vl', 0)
        vs = sorted({int(re.search(r'_vl(\d+)', p)[1]) for p, _ in cherche(f'{KB}meatbass/Samples/pizz/*.wav', r'^([a-g]b?\d)_vl')})
        h, b = vs[-1], vs[len(vs) // 2]
        return pince(nom, [(espace(L(b, 1), 24, 62, 3), (0, 78), (2, 0)), (espace(L(b, 2), 24, 62, 3), (0, 78), (2, 1)), (espace(L(h, 1), 24, 62, 3), (79, 127), (2, 0)), (espace(L(h, 2), 24, 62, 3), (79, 127), (2, 1))], pool, fs=26000, sec=2.2, pivot=36, extra=bois_basse, bas=30, ref=.15, seuil=-44, fenetre=.3)
    if nom == 'guembri':
        L = lambda d, n, r: cherche(f'{G}sfzinstruments~Karoryfer.HorsePulse/**/{d}/*_{n}_rr{r}.wav', r'^([a-g]b?\d)_', 0)
        g = lambda y, fs, m: cloche(cloche(plateau(amortit(y, fs, .12, 1.1), fs, 1800, 5), fs, 95, .9, 3), fs, 420, 1, 3)
        return pince(nom, [(L('mp', 'mp', 1), (0, 62), (2, 0)), (L('mp', 'mp', 2), (0, 62), (2, 1))] + [(L('f', 'f', r), (63, 127), (3, r - 1)) for r in (1, 2, 3)], pool, fs=26000, sec=1.4, pivot=48, demi=-14, extra=g, bas=32, ref=.15, seuil=-40, fenetre=.3)
    if nom == 'guitare':
        f = lambda s: positions(f'{ME}nylon-guitar/*_{s}_*.wav', 40, 83, 3)
        P = pince(nom, [(f('Vel01Finger'), (0, 58), (1, 0)), (f('Vel02Pick'), (59, 95), (1, 0)), (f('Vel03Pick'), (96, 127), (1, 0))], pool, fs=32000, sec=3.4, extra=nylon_net, seuil=-46, lo=30)
        return grattes(P, 32000, 'nylon')
    if nom == 'guitare_folk':
        f = lambda s: positions(f'{ME}steel-guitar/*_{s}_*.wav', 40, 84, 3)
        P = pince(nom, [(f('Vel01'), (0, 56), (1, 0)), (f('Vel02'), (57, 95), (1, 0)), (f('Vel03'), (96, 127), (1, 0))], pool, fs=34000, sec=3.4, extra=folk_net, seuil=-46, lo=30)
        return grattes(P, 34000, 'folk')
    if nom == 'guitare_claire':
        L = lambda v, r: cherche(f'{KB}shinyguitar/Samples/electric/*_vl{v}_rr{r}_2.wav', r'^([a-g]b?\d)_vl', 0)
        P = pince(nom, [(espace(L(2, 1), 37, 84, 3), (0, 68), (2, 0)), (espace(L(2, 2), 37, 84, 3), (0, 68), (2, 1)), (espace(L(4, 1), 37, 84, 3), (69, 127), (2, 0)), (espace(L(4, 2), 37, 84, 3), (69, 127), (2, 1))], pool, fs=32000, sec=3.0, extra=cab_clair, seuil=-44, lo=30)
        grattes(P, 32000)
        return P
    if nom == 'guitare_etouffee':
        R = une_rr(cherche(f'{KB}black-and-green-guitars/Samples/green/stac/*.wav', r'staccato_([a-g]b?\d)_', -1))
        P = pince(nom, [(espace(R[i], 40, 86, 2), tout, (4, i)) for i in range(4)], pool, fs=32000, sec=.5, raccourci=60, extra=cab_muet, seuil=-42, bas=80, fenetre=.16, lo=30)
        grattes(P, 32000)
        return P
    if nom == 'guitare_saturee':
        L = lambda r: cherche(f'{G}freepats~electric-guitar-FSBS-dist1/samples/*/*_{r:02d}.flac', r'^([A-G]#?\d)_', 0, lambda p: 'soft' not in p)
        return pince(nom, [(espace(L(1), 36, 84, 3), tout, (2, 0)), (espace(L(2), 36, 84, 3), tout, (2, 1))], pool, fs=30000, sec=3.6, raccourci=60, extra=poli_sature, seuil=-40, fenetre=.5)
    if nom == 'guitare_rock':  # cordes étouffées de la paume, prises en direct et passées dans un ampli saturé
        R = une_rr(cherche(f'{KB}black-and-green-guitars/Samples/green/stac/*.wav', r'staccato_([a-g]b?\d)_', -1))
        return pince(nom, [(espace(R[i], 40, 76, 3), tout, (3, i)) for i in range(3)], pool, fs=30000, sec=.5, raccourci=60, extra=cab_sature, seuil=-36, bas=80, fenetre=.16)
    if nom == 'piano':
        V = lambda v: espace(cherche(f'{G}sfzinstruments~SalamanderGrandPiano/Samples/*v{v}.flac', r'^([A-G]#?\d)v'), 24, 105, 3)
        e = lambda y, fs, m: plateau(cloche(y, fs, 250, .8, -1.5), fs, 3500, 2)
        return pince(nom, [(V(4), (0, 48), (1, 0)), (V(8), (49, 80), (1, 0)), (V(12), (81, 106), (1, 0)), (V(15), (107, 127), (1, 0))], pool, fs=34000, sec=5.5, pivot=33, raccourci=20, extra=e, seuil=-44, bas=28, fenetre=.5)
    if nom == 'droit':
        L = [(p, m + 12) for p, m in cherche(VC + 'Chordophones/Zithers/Upright Piano, Knight/**/Player_vl2_rr1_*.wav', r'_([A-G]#?-?\d)\.')]
        return pince(nom, [(espace(L, 28, 102, 4), tout, (1, 0))], pool, fs=32000, sec=4, pivot=33, raccourci=20, seuil=-42, bas=28, fenetre=.5)
    if nom == 'rhodes':
        T = {}
        for p in glob.glob(f'{G}sfzinstruments~jlearman.jRhodes3c/jRhodes3c-looped-flac-sfz/*-mono.flac'):
            q = re.match(r'As_(\d+)__\w+#?b?\d?_(\d+)-', os.path.basename(p)) or re.match(r'As_(\d+)_.*_(\d+)-mono', os.path.basename(p))
            T.setdefault(int(q[1]), []).append((int(q[2]), p))
        R = [[], [], []]
        for m, L in sorted(T.items()):
            L.sort()
            # le numéro finit par le rang de force : du plus doux au plus fort
            for i, f in enumerate((.3, .65, 1)):
                R[i].append((L[min(len(L) - 1, int(round((len(L) - 1) * f)))][1], m))
        return pince(nom, [(espace(R[0], 28, 96, 4), (0, 60), (1, 0)), (espace(R[1], 28, 96, 4), (61, 98), (1, 0)), (espace(R[2], 28, 96, 4), (99, 127), (1, 0))], pool, fs=32000, sec=4, pivot=36, raccourci=26, extra=lambda y, fs, m: plateau(y, fs, 2200, 4), seuil=-44, bas=35, fenetre=.5)
    if nom == 'vibraphone':
        L = lambda v: cherche(f'{VN}Idiophones/Struck Idiophones/Vibraphone/Hard Mallets/*_{v}_rr1_*.wav', r'_([A-G]#?\d)_v', 1)
        return pince(nom, [(L('v2'), (0, 80), (1, 0)), (L('v3'), (81, 127), (1, 0))], pool, fs=34000, sec=4, raccourci=40, seuil=-44)
    if nom == 'banjo':
        L = cherche(f'{G}sfzinstruments~ganjo/Common/Banjo_Common - *.wav', r'- ([A-G]#?\d)', 0)
        R = une_rr(L)
        return pince(nom, [(espace(R[0], 40, 90, 2), tout, (1, 0))], pool, fs=36000, sec=1.8, extra=lambda y, fs, m: cloche(plateau(y, fs, 1900, 9), fs, 220, .9, -2), seuil=-46, fenetre=.25)
    if nom == 'harmonica':
        L = cherche(f'{VN}Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal/*.wav', r'_([A-G]#?\d)\.', 1)
        return tenu(nom, [(L, tout, (1, 0))], pool, fs=34000, debut=.6, extra=lambda y, fs, m: plateau(y, fs, 3000, -1))
    # ---------- cordes frottées ----------
    vib = lambda d, s: cherche(f'{VS}Strings/{d}/{s}', r'_([A-G]#?\d)[_.]', 1 if 'Section' in d else 0)
    if nom == 'violon':
        return tenu(nom, [(espace(vib('Solo Violin/Arco Vib', '*_p.wav'), 50, 98, 3), (0, 72), (1, 0)), (espace(vib('Solo Violin/Arco Vib', '*_f.wav'), 50, 98, 3), (73, 127), (1, 0))], pool, fs=38000, extra=lambda y, fs, m: plateau(y, fs, 2600, 2))
    if nom == 'kamanja':
        P = tenu(nom, [([(p, m) for p, m in vib('Solo Violin/Arco Vib', '*_f.wav')], tout, (1, 0))], pool, fs=36000, extra=lambda y, fs, m: cloche(cloche(plateau(y, fs, 2800, 1), fs, 1500, 1.1, 4.5), fs, 420, .9, -3))
        P.z = [(*z[:8], z[8], *z[9:]) for z in P.z]
        return P
    if nom == 'firqa':
        return tenu(nom, [(vib('Violin Section/susVib', '*_v2.wav'), tout, (1, 0))], pool, fs=38000, debut=.6, extra=lambda y, fs, m: plateau(y, fs, 2600, 2.5))
    if nom == 'cordes':
        P = Pack(nom, 32000)
        o = dict(fs=32000, debut=.6, extra=lambda y, fs, m: plateau(y, fs, 2600, 2))
        L = [(p, m) for p, m in vib('Cello Section/susvib', '*_v3_1.wav') if m <= 56] + [(p, m) for p, m in vib('Viola Section/susvib', '*_v2_1.wav') if 56 < m <= 66] + [(p, m) for p, m in vib('Violin Section/susVib', '*_v2.wav') if m > 66]
        P = tenu(nom, [(L, tout, (1, 0))], pool, **o)
        return P
    if nom in ('cordes_courtes', 'cordes_pincees'):
        d = 'spic' if nom == 'cordes_courtes' else 'pizz'
        def L(v, r):
            a = cherche(f'{VS}Strings/Cello Section/{"spic" if d == "spic" else "pizzT"}/*_v{v}_RR{r}.wav', r'_([A-G]#?\d)[_.]', 1)
            b = [x for x in cherche(f'{VS}Strings/Viola Section/{d}/*_v{v}_*.wav', r'_([A-G]#?\d)[_.]', 1) if re.search(rf'(rr|RR)?{r}\.wav$', x[0])]
            c = [x for x in cherche(f'{VS}Strings/Violin Section/{d.capitalize()}/*_v{v}_*.wav', r'_([A-G]#?\d)[_.]', 1) if re.search(rf'(rr|RR)?{r}\.wav$', x[0])]
            return [x for x in a if x[1] <= 56] + [x for x in b if 56 < x[1] <= 66] + [x for x in c if x[1] > 66]
        return pince(nom, [(L(2, 1), tout, (2, 0)), (L(2, 2), tout, (2, 1))], pool, fs=34000, sec=.7 if d == 'spic' else 1.4, raccourci=60, extra=lambda y, fs, m: plateau(y, fs, 2600, 2), seuil=-40, fenetre=.2, entree=-28)
    # ---------- vents ----------
    if nom == 'accordeon' or nom == 'accordeon_sec':
        mf, ff = sol('Keyboards/Accordion', 'mf'), sol('Keyboards/Accordion', 'ff')
        P = Pack(nom, 34000)
        for D, v in ((mf, (0, 84)), (ff, (85, 127))):
            L = espace([(p, m) for m, p in D.items()], 45, 96, 3)
            o = dict(fs=34000, eclat=3, grave=D, battement=0 if nom.endswith('sec') else 2.4, basse_anche=.45 if nom.endswith('sec') else 0)
            R = [x for x in pool.map(note_anches, [(p, m, o) for p, m in L]) if x]
            P.etale([(q, P.sample(y, ls, le), dict(vlo=v[0], vhi=v[1], loop=1)) for q, y, _, ls, le, _ in R])
        return P
    if nom in ('trompette', 'trombone', 'tuba', 'saxophone', 'clarinette', 'flute'):
        d, lo, hi, fs = {'trompette': ('Brass/Trumpet_C', 52, 86, 36000), 'trombone': ('Brass/Trombone', 34, 74, 30000), 'tuba': ('Brass/Bass_Tuba', 28, 62, 26000), 'saxophone': ('Winds/Sax_Alto', 48, 84, 36000), 'clarinette': ('Winds/Clarinet_Bb', 50, 92, 34000), 'flute': ('Winds/Flute', 58, 96, 36000)}[nom]
        mf, ff = sol(d, 'mf'), sol(d, 'ff')
        c = [(espace([(p, m) for m, p in sorted(mf.items())], lo, hi, 3), (0, 84), (1, 0)), (espace([(p, m) for m, p in sorted(ff.items())], lo, hi, 3), (85, 127), (1, 0))]
        # au tuba, les notes fortes durent une seconde et demie : la boucle est plus courte
        o = dict(debut=.32, mini=.35, maxi=.75, xf=.1, bas=30) if nom == 'tuba' else dict(debut=.5)
        return tenu(nom, c, pool, fs=fs, extra=lambda y, fs, m: plateau(y, fs, 3000, 1.5), **o)
    if nom == 'saxo_tenor':
        L = lambda s: cherche(f'{VN}Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato/*{s}*.wav', r'_([A-G]#?\d)_', 1)
        q = L('')
        return tenu(nom, [(espace(q, 44, 84, 3), tout, (1, 0))], pool, fs=36000, debut=.8)
    if nom in ('cuivres', 'cuivres_courts'):
        T = {v: sol('Brass/Trumpet_C', v) for v in ('mf', 'ff')}
        B = {v: sol('Brass/Trombone', v) for v in ('mf', 'ff')}
        S = {v: sol('Winds/Sax_Alto', v) for v in ('mf', 'ff')}

        def faire(v):
            def f(m):
                t, tm = proche(T[v], max(54, m))
                t2, tm2 = proche({k: x for k, x in T[v].items() if k != tm}, max(54, m))
                b, bm = proche(B[v], m - 12 if m >= 60 else m)
                s, sm = proche(S[v], max(49, min(80, m)))
                return [(t, tm, .05, 1, 0), (t2, tm2, -.06, .7, .011), (s, sm, .03, .75, .006), (b, bm, -12 if m >= 60 else 0, .7, .009)]
            return f
        N = list(range(48, 87, 3))
        if nom == 'cuivres':
            return section(nom, N, [(faire('mf'), (0, 88)), (faire('ff'), (89, 127))], pool, fs=34000, sec=3.2, eclat=1)
        return section(nom, N, [(faire('mf'), (0, 80)), (faire('ff'), (81, 127))], pool, fs=34000, sec=1.0, eclat=2, court=.42)
    # ---------- orient ----------
    if nom == 'qanun':
        L = [(p, int(os.path.basename(p)[4:7])) for p in sorted(glob.glob(SRC + '/reel/qanun_rec/*.wav'))]
        e = lambda y, fs, m: plateau(cloche(y, fs, 300, .8, -1), fs, 3200, 3)
        A = pince(nom, [(L, tout, (2, 0))], pool, fs=40000, sec=3, pivot=57, raccourci=22, extra=e, seuil=-46, fenetre=.25)
        # seconde prise : la note voisine ramenée à la hauteur, pour que le trémolo ne répète jamais le même son
        Z = list(A.z)
        for i, z in enumerate(Z):
            j = i + 1 if i + 1 < len(Z) else i - 1
            y = A.s[Z[j][11]][0]
            A.z.append((*z[:4], 2, 1, *z[6:8], Z[j][8], *z[9:11], Z[j][11], *z[12:]))
        return A
    if nom == 'nay':
        P = Pack(nom, 36000)
        R = []
        for p in sorted(glob.glob(SRC + '/reel/ney_rec/*.wav')):
            m = int(os.path.basename(p)[4:7])
            x = note_tenue((p, m, dict(fs=36000, debut=.35, mini=.35, maxi=1.6, xf=.12, bas=200, stable=.8, extra=lambda y, fs, q: plateau(y, fs, 3200, 1))))
            if x:
                R.append(x)
        P.etale([(q, P.sample(y, ls, le), dict(loop=1)) for q, y, _, ls, le, _ in R])
        return P
    if nom in ('oud', 'mandole', 'buzuq', 'saz'):
        nylon = nom == 'oud'
        d = ME + ('nylon-guitar/*_{}_*.wav' if nylon else 'steel-guitar/*_{}_*.wav')
        c = dict(oud=(40, 80, 2, 5, .0034, .78, col_oud, 0, 2.6), mandole=(40, 82, 3, 7, .0028, .8, col_mandole, 0, 3.0), buzuq=(43, 84, 3, 6, .0022, .8, col_buzuq, 0, 2.4), saz=(43, 84, 3, 7, .0021, .75, col_saz, 58, 2.4))[nom]
        lo, hi, pas, cents, ret, dose, col, octv, sec = c
        couches = (('Vel02Pick', 'Vel03Pick', (0, 78), (1, 0)), ('Vel03Pick', 'Vel02Pick', (79, 127), (1, 0))) if nylon else (('Vel02', 'Vel01', (0, 72), (1, 0)), ('Vel03', 'Vel02', (73, 127), (1, 0)))
        P = Pack(nom, 32000)
        o = dict(fs=32000, sec=sec, cents=cents, retard=ret, dose=dose, extra=col, octave=octv)
        for a, b, v, rr in couches:
            A, B = positions(d.format(a), lo, hi, pas), dict((m, p) for p, m in positions(d.format(b), lo, hi, pas))
            R = pool.map(note_double, [(p, B[m], m, o) for p, m in A if m in B])
            P.etale([(q, P.sample(y), dict(vlo=v[0], vhi=v[1], rr=rr)) for q, y, _ in R])
        return P
    if nom in ('mizmar', 'zurna', 'ghaita', 'mezoued'):
        L = cherche(G + 'freepats~bagpipe/samples/*_31.flac', r'^([A-G]#?\d)_')
        L2 = dict((m, p) for p, m in cherche(G + 'freepats~bagpipe/samples/*_32.flac', r'^([A-G]#?\d)_'))
        P = Pack(nom, 38000)
        c = dict(mizmar=(7, .5, lambda y, fs: cloche(cloche(plateau(y, fs, 2600, 5), fs, 1150, 1, 4), fs, 420, .8, -4)), zurna=(4, .3, lambda y, fs: cloche(plateau(y, fs, 3000, 7), fs, 1600, .9, 5)), ghaita=(9, .7, lambda y, fs: cloche(plateau(y, fs, 2600, 6), fs, 1400, .9, 5)), mezoued=(15, .9, lambda y, fs: cloche(cloche(plateau(y, fs, 2400, 3), fs, 900, .9, 4), fs, 2600, 1, 3)))[nom]
        R = pool.map(note_double_vent, [(p, L2.get(m, p), m, nom, c[0], c[1]) for p, m in L])
        P.etale([(q, P.sample(y, ls, le), dict(loop=1)) for q, y, ls, le in R if y is not None])
        return P
    raise SystemExit('instrument inconnu : ' + nom)


COULEUR_VENT = dict(mizmar=lambda y, fs: cloche(cloche(plateau(y, fs, 2600, 5), fs, 1150, 1, 4), fs, 420, .8, -4), zurna=lambda y, fs: cloche(plateau(y, fs, 3000, 7), fs, 1600, .9, 5), ghaita=lambda y, fs: cloche(plateau(y, fs, 2600, 6), fs, 1400, .9, 5), mezoued=lambda y, fs: cloche(cloche(plateau(y, fs, 2400, 3), fs, 900, .9, 4), fs, 2600, 1, 3))


def note_double_vent(a):
    """Deux chalumeaux joués ensemble, comme deux ghaitas ou les deux tuyaux d'un mezoued."""
    p1, p2, m, nom, cents, dose = a
    fs = 38000
    Y = []
    for p in (p1, p2):
        y, r = lire(p)
        y = attaque(mono(y)[:int(7 * r)], r, -30)
        q = juste(y, r, m, .5, .8)
        Y.append((vers(y, r, fs), q))
    (y, q), (z, q2) = Y
    z = transpose(z, q - q2 + cents / 100)[int(.009 * fs):]
    n = min(len(y), len(z))
    y = y[:n] / force(y, fs, .3, 1.5) + dose * z[:n] / force(z, fs, .3, 1.5)
    y = coupe_bas(COULEUR_VENT[nom](y, fs), fs, 220)
    y = tenue(y, fs, .4, win=.4)
    L = boucle(y, fs, .5, .9, 2.2, .2)
    if L is None:
        return q, None, 0, 0
    y, ls, le, v = L
    y = entree(y, fs, .002) * (.12 / force(y, fs, ls / fs, le / fs))
    return q + cents / 100 * dose / (1 + dose), y * min(1, .95 / np.abs(y).max()), ls, le


def grattes(P, fs, corps=''):
    """Cordes étouffées grattées sans note, sur les touches 12 à 14 : le « tchic » de la guitare rythmique.
    Guitare électrique : prise directe. Nylon et folk : prise au micro devant la caisse de la même guitare."""
    S = KB + 'shinyguitar/Samples/' + ('acoustic/' if corps else 'electric/')
    for k, n in ((12, 'mute_strings1'), (13, 'mute_strings2'), (14, 'mute_strings3')):
        L = sorted(glob.glob(S + n + '_rr*.wav'))[:4]
        for i, p in enumerate(L):
            y, r = lire(p)
            y = attaque(vers(mono(y), r, fs), fs, -30)
            if corps:
                y = coupe_bas(y, fs, 140)
                y = coupe_haut(y, fs, 5200) if corps == 'nylon' else y
            else:
                y = coupe_bas(plateau(cab_clair(y, fs, 60), fs, 2000, 6), fs, 300)
            y = entree(queue(y, fs, -40, .12), fs, .0005)
            P.zone(P.sample(niveau(y, fs, .07, 0, .05, .9)), k, k, k, 0, 127, (len(L), i))
    return P


TOUS = ['basse', 'basse_mediator', 'basse_ronde', 'contrebasse', 'guembri', 'guitare', 'guitare_folk', 'guitare_claire', 'guitare_etouffee', 'guitare_saturee', 'guitare_rock', 'piano', 'droit', 'rhodes', 'vibraphone', 'banjo', 'harmonica', 'violon', 'kamanja', 'firqa', 'cordes', 'cordes_courtes', 'cordes_pincees',
        'accordeon', 'accordeon_sec', 'trompette', 'trombone', 'tuba', 'saxophone', 'saxo_tenor', 'clarinette', 'flute', 'cuivres', 'cuivres_courts', 'qanun', 'nay', 'oud', 'mandole', 'buzuq', 'saz', 'mizmar', 'zurna', 'ghaita', 'mezoued']

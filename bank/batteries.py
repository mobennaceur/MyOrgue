"""Batteries : prises réelles à plusieurs micros, mixées, égalisées sur une cible et arrêtées au silence.
kit_studio : Naked Drums (Wilkinson Audio, CC BY 4.0). kit_jazz et kit_balais : Virtuosity Drums et Swirly Drums (Versilian Studios, Karoryfer, CC0)."""
import json
from outils import *

FS = 44100
VIDE = (-70,) * 9
REF = .15  # force d'une frappe pleine ; la grosse caisse, seule jugée sur son grave, occupe toute la hauteur disponible


def mixe(micros, gains, dossier=''):
    """Somme des micros d'une même frappe, en stéréo. Les micros gardent leur retard naturel."""
    T = []
    for m, fichiers in micros.items():
        g = gains.get(m)
        if not g:
            continue
        for f in fichiers:
            y, r = lire(dossier + f)
            y = stereo(vers(y, r, FS))
            if m == 'cr':  # le micro d'ambiance arrive 8 ms plus tard : on le rapproche pour garder l'attaque nette
                y = y[int(.006 * FS):]
            T.append(y * (g / len(fichiers)))
    n = max(len(y) for y in T)
    return sum(np.pad(y, ((0, n - len(y)), (0, 0))) for y in T)


def frappe(P, touche, prises, cible=None, force=.7, seuil=-58, maxi=1.2, niv=0, pan=0, excl=0, large=1.0, bas=28, sature=0, extra=None, fenetre=.06, crete_max=.97, grave=False):
    """prises : [(vlo, vhi, [signal, ...])] ; niv : niveau en décibels sous la référence du kit."""
    forts = prises[-1][2]
    if cible is not None:
        a = np.mean([profil(attaque(y, FS), FS) for y in forts], 0)
        h = filtre_vers(a, cible, FS, force)
    for n, (vlo, vhi, L) in enumerate(prises):
        vhi = 127 if n == len(prises) - 1 else vhi
        for i, y in enumerate(L):
            y = attaque(y, FS)
            if cible is not None:
                y = passe(y, h)
            y = coupe_bas(y, FS, bas)
            if extra:
                y = extra(y)
            if y.ndim == 2 and large != 1:
                m = y.mean(1, keepdims=True)
                y = m + (y - m) * large
            if sature:
                y = chaleur(y / (np.abs(y).max() + 1e-9), sature)
            y = entree(queue(y, FS, seuil, maxi), FS, .0005)
            # même force perçue pour toutes les prises : la nuance vient du jeu, le timbre vient de la prise
            # une grosse caisse se règle sur son grave : jugée à l'oreille entière, la prise la plus forte, plus claquante, perdrait son poids
            y = y * (lin(niv) * REF / (np.sqrt(np.mean(coupe_haut(une(y), FS, 160, 4)[:int(.11 * FS)] ** 2)) if grave else force_attaque(y, fenetre)))
            p = np.abs(y).max()
            if p > crete_max:
                y = y * (crete_max / p)
            P.zone(P.sample(y), touche, touche, touche, vlo, vhi, (len(L), i), pan=pan, excl=excl)


def force_attaque(y, t):
    return force(y, FS, 0, t)


# ---------- kits de studio : la même batterie, trois prises de son ----------
def studio(SRC, genre='studio'):
    """studio : mat et précis. rock : caisse claire ouverte, micro d'ambiance, plus de poids. danse : grosse caisse courte, caisse claire doublée de vraies mains."""
    D = SRC + '/naked/'
    J = json.load(open(SRC + '/naked.json'))
    P = Pack('kit_' + genre, FS, 2)
    rock, danse = genre == 'rock', genre == 'danse'

    def prises(k, gains, rr=9, couches=None):
        q = {}
        for x in J:
            if x['key'] == k:
                q.setdefault((x['lo'], x['hi']), []).append(x['mics'])
        L = sorted(q)
        if couches:
            L = [L[i] for i in couches]
        o = []
        for n, (lo, hi) in enumerate(L):
            o.append((0 if n == 0 else L[n - 1][1] + 1, 127 if n == len(L) - 1 else hi, [mixe(m, gains, D) for m in q[(lo, hi)][:rr]]))
        return o

    # cibles d'équilibre par bande : 20 60 120 250 500 1k 2k 4k 8k 16k
    GC = {'studio': (-2.4, -5, -10, -19, -23, -22, -20, -21.5, -29), 'rock': (-3.6, -4, -8, -17, -19.5, -18, -15, -18.5, -27), 'danse': (-2, -5, -10.5, -21, -23, -21, -17, -19, -28)}[genre]
    CC = {'studio': (-50, -24, -4.5, -8, -8.5, -14, -12, -9.5, -6.5), 'rock': (-46, -20, -4.5, -7, -8.5, -11, -10.5, -10, -11), 'danse': (-55, -30, -6.5, -9, -9, -9.5, -8.5, -8, -9.5)}[genre]
    HH = (-60, -56, -46, -31, -20, -17, -11, -5, -3.4)
    TO = lambda b: (-24, -7 if b < 95 else -14, -3 if b >= 95 else -5, -9, -14, -18, -19, -22, -30)
    air = 2.6 if rock else .6 if danse else 1
    grosse = prises(36, dict(zip(('in', 'sub', 'oh', 'cr'), (1, .75, .22 * air, .12 * air))), 2)
    if danse:
        grosse = [(a, b, [amortit(y, FS, .05, .3) for y in L]) for a, b, L in grosse[2:]]
    frappe(P, 36, grosse, GC, .85, maxi=.3 if danse else .7 if rock else .55, niv=3.5, sature=3.6 if danse else 3.2, seuil=-50, grave=True)
    frappe(P, 35, grosse[:3], (-5, -2.6, -11, -20, -25, -26, -24, -28, -38), .85, maxi=.6, niv=2, sature=2, seuil=-52, grave=True)
    cc = dict(top=.6, bot=.45, oh=.55 * (1.3 if rock else 1), cr=.18 * air)
    anneau = lambda y: cloche(y, FS, 269, 9, -5)
    if danse:
        mains = [attaque(z, FS) for z in groupe_mains(SRC, 3)]
        base = prises(38, cc, 3, (2, 3, 4))
        claire = []
        for a, b, L in base:
            M = []
            for i, y in enumerate(L):
                y = attaque(y, FS)
                m = mains[i % 3]
                n = min(len(y), len(m))
                o = amortit(y, FS, .05, .5).copy()
                o[:n] += m[:n] / np.abs(m).max() * np.abs(y).max() * .75
                M.append(o)
            claire.append((a, b, M))
    else:
        claire = prises(38, cc, 3)
    frappe(P, 38, claire, CC, .75, maxi=.9 if rock else .4 if danse else .62, niv=-.5 if rock else -1, extra=anneau, seuil=-50, sature=.9 if rock else 0)
    frappe(P, 40, prises(40, cc, 2), (-50, -24, -4.5, -8, -9, -10, -10, -9, -13), .7, maxi=.7, niv=-1, seuil=-52)
    frappe(P, 37, prises(37, dict(top=.8, bot=.25, oh=.4), 4), (-60, -40, -16, -12, -13, -5, -6, -8, -13), .5, maxi=.3, niv=-6)
    ch = dict(hat=.8, oh=.7, cr=.15 * air)
    frappe(P, 42, prises(39 if danse else 42, ch, 4), HH, .7, maxi=.2 if danse else .3, niv=-11.5, pan=.16, excl=2, bas=260)
    frappe(P, 44, prises(44, ch, 3), HH, .6, maxi=.3, niv=-14, pan=.16, excl=2, bas=260)
    frappe(P, 46, prises(49, ch, 2, (0, 1, 2)), HH, .6, maxi=.6 if danse else 1.3, niv=-11.5, pan=.16, excl=2, bas=260, fenetre=.15)
    frappe(P, 60, prises(46, ch, 3, (1, 2)), HH, .6, maxi=.8, niv=-12, pan=.16, excl=2, bas=260, fenetre=.15)  # entrouverte, touche propre au kit
    for k, t, b, pn in ((50, 48, 150, .28), (48, 48, 135, .22), (47, 47, 120, .08), (45, 45, 105, -.06), (43, 43, 86, -.2), (41, 41, 74, -.3)):
        q = prises(t, {'t%d' % t: 1, 'oh': .5, 'cr': .12 * air}, 2, (0, 1, 2) if k in (48, 45, 41) else (2,))
        if k == 50:
            q = [(lo, hi, [transpose(y, 2.4) for y in L]) for lo, hi, L in q]
        frappe(P, k, q, TO(b), .6, maxi=1.0, niv=-2.5, pan=pn, seuil=-48, fenetre=.1)
    cy = lambda c: (-60, -60, -46, -30, -20, -15, -7.5, -4, -6 if c else -7)
    frappe(P, 51, prises(51, dict(ride=.8, oh=.8, cr=.2), 2), (-60, -60, -46, -24, -18, -13, -5, -5.5, -7), .5, maxi=3.2, niv=-12, pan=-.22, bas=260, seuil=-50)
    frappe(P, 53, prises(53, dict(ride=.8, oh=.8, cr=.2), 2), None, maxi=2.2, niv=-11, pan=-.22, bas=260, seuil=-48)
    frappe(P, 49, prises(57, dict(oh=1, cr=.4), 1, (0, 1, 2)), cy(1), .5, maxi=3.4, niv=-7, bas=220, seuil=-50, fenetre=.3)
    frappe(P, 57, prises(55, dict(oh=1, cr=.4), 1, (1, 2)), cy(0), .5, maxi=2.8, niv=-7, bas=220, seuil=-50, fenetre=.3)
    frappe(P, 55, prises(54, dict(oh=1, cr=.4), 1), cy(1), .4, maxi=1.4, niv=-8, bas=300, seuil=-50, fenetre=.2)
    complete(P, SRC)
    return P


def groupe_mains(SRC, n):
    """Un battement de mains réel est fait de plusieurs personnes : quatre prises décalées de quelques millisecondes."""
    main = sorted(glob.glob(SRC + '/git/sfzinstruments~body_percussion/**/handclap_vl*_rr*.wav', recursive=True))
    un = lambda p: stereo(vers(*lire(p), FS))
    G = []
    for i in range(n):
        y = np.zeros((int(.5 * FS), 2))
        for j, (d, pn) in enumerate(((0, -.4), (.009, .45), (.019, 0), (.027, .2))):
            z = attaque(un(main[(i * 3 + j * 2) % len(main)]), FS).mean(1)[:int(.35 * FS)]
            z = z / np.abs(z).max()
            a = int(d * FS)
            y[a:a + len(z), 0] += z[:len(y) - a] * np.sqrt(.5 * (1 - pn))
            y[a:a + len(z), 1] += z[:len(y) - a] * np.sqrt(.5 * (1 + pn))
        G.append(y)
    return G


def complete(P, SRC):
    """Petites percussions de la carte General MIDI, communes à tous les kits : utiles aux styles et aux fichiers MIDI importés."""
    G = SRC + '/git/'
    V = SRC + '/vcsl/VCSL-master/Idiophones/Struck Idiophones/'
    un = lambda p: stereo(vers(*lire(p), FS))
    groupe = groupe_mains(SRC, 3)
    if groupe:
        frappe(P, 39, [(0, 127, groupe)], (-60, -50, -26, -14, -9, -4, -6, -10, -16), .5, maxi=.35, niv=-5, bas=160)
    T = sorted(glob.glob(V + 'Tambourine 1/Tamb1_Hit*.wav')) + sorted(glob.glob(V + 'Tambourine 2/Tamb2_Hit*.wav'))
    frappe(P, 54, [(0, 127, [un(p) for p in T[:4]])], None, maxi=.4, niv=-11, pan=.3, bas=300)
    C = G + 'sfzinstruments~virtuosity_drums/Samples/perc/close/'
    clo = sorted(glob.glob(C + 'cowbell/*.wav'))
    frappe(P, 56, [(0, 127, [un(p) for p in clo[12:15]])], None, maxi=.5, niv=-9, pan=.18, bas=200)


# ---------- jazz ----------
def jazz(SRC, balais=False):
    S = SRC + '/git/sfzinstruments~virtuosity_drums/Samples/'
    P = Pack('kit_balais' if balais else 'kit_jazz', FS, 2)

    def fic(m, inst, son):
        p = glob.glob(f'{S}{m}/{inst}/{m}_{inst}_{son}.*')
        return [os.path.relpath(p[0], S)] if p else []

    def prises(inst, sons, gains):
        o = []
        for lo, hi, L in sons:
            o.append((lo, hi, [mixe({m: fic(m, inst, s) for m in gains if fic(m, inst, s)}, gains, S) for s in L]))
        return o

    G = dict(kickmic=1, snaremic=.0, oh=.7, mid=0)
    r4 = lambda n, v, k=2: [f'{n}_vl{v}_rr{i}' for i in range(1, k + 1)]
    frappe(P, 36, prises('kick', [(0, 45, r4('kick_snoff', 1) if False else [f'snoff_vl1_rr{i}' for i in (1, 2)]), (46, 80, [f'snoff_vl2_rr{i}' for i in (1, 2)]), (81, 110, [f'snoff_vl3_rr{i}' for i in (1, 2)]), (111, 127, [f'snoff_vl4_rr{i}' for i in (1, 2)])], dict(kickmic=1, oh=.5)),
           (-11, -3, -6, -11, -17, -21, -22, -26, -34), .6, maxi=.7, niv=-2, seuil=-50)
    P.z += [(35, 35, *z[2:8], 35.0, *z[9:]) for z in P.z if z[0] == 36]
    if balais:
        W = SRC + '/git/sfzinstruments~karoryfer.swirly-drums/Samples/'
        un = lambda *p: sum(np.pad(q, ((0, int(3 * FS) - len(q)), (0, 0))) for q in [stereo(vers(*lire(x), FS))[:int(3 * FS)] for x in p])
        n = lambda k, v, r: un(f'{W}snare_main/snare_hit_vl{v}_rr{r}_top.wav', f'{W}snare_main/snare_hit_vl{v}_rr{r}_btm.wav')
        nv = max(int(re.search(r'vl(\d+)', p)[1]) for p in glob.glob(W + 'snare_main/*.wav'))
        c = [max(1, round(nv * q)) for q in (.25, .5, .8, 1)]
        frappe(P, 38, [(0, 40, [n(0, c[0], r) for r in (1, 2)]), (41, 74, [n(0, c[1], r) for r in (1, 2)]), (75, 104, [n(0, c[2], r) for r in (1, 2)]), (105, 127, [n(0, c[3], r) for r in (1, 2)])], (-50, -30, -9, -9, -9, -10, -9, -7, -8), .5, maxi=.5, niv=-5, seuil=-50)
        st = sorted(glob.glob(W + 'snare_stir/stir_dl*_rr*.wav'))
        st = [p for p in st if 'skin' not in p]
        L = []
        for p in st[:4]:  # le balai qui tourne : une vague par temps, pas un souffle continu
            y = un(p)[:int(.62 * FS)]
            t = np.linspace(0, 1, len(y))
            L.append(y * (np.sin(np.pi * np.clip(t * 1.04, 0, 1)) ** 1.2)[:, None])
        for i, y in enumerate(L):
            y = coupe_bas(y, FS, 300)
            y = y * (lin(-17) * REF / force(y, FS))
            P.zone(P.sample(fondu(y, FS, .05)), 40, 40, 40, 0, 127, (len(L), i), excl=5)
    else:
        q = [(0, 24, (4, 6)), (25, 48, (10, 12)), (49, 74, (17, 19)), (75, 100, (25, 27)), (101, 127, (33, 35))]
        frappe(P, 38, prises('snare', [(a, b, [f'center_vl{i}' for i in L]) for a, b, L in q], dict(snaremic=1, oh=.8)), (-55, -28, -7, -8, -9, -10, -9, -8, -10), .55, maxi=.6, niv=-3, seuil=-50)
        frappe(P, 40, prises('snare', [(0, 80, ['rimshot_vl4', 'rimshot_vl5']), (81, 127, ['rimshot_vl10', 'rimshot_vl11'])], dict(snaremic=1, oh=.8)), (-55, -30, -8, -8, -8, -8, -9, -9, -11), .5, maxi=.6, niv=-1, seuil=-50)
    frappe(P, 37, prises('snare', [(0, 70, ['crossstick_vl6', 'crossstick_vl7']), (71, 127, ['crossstick_vl12', 'crossstick_vl13'])], dict(snaremic=1, oh=.6)), None, maxi=.3, niv=-7)
    h = dict(mid=.7, oh=.9)
    ce = lambda s, k: [(0, 40, [f'{s}_vl1_rr{i}' for i in range(1, k)]), (41, 72, [f'{s}_vl2_rr{i}' for i in range(1, k)]), (73, 104, [f'{s}_vl3_rr{i}' for i in range(1, k)]), (105, 127, [f'{s}_vl4_rr{i}' for i in range(1, k)])]
    HH = (-60, -56, -44, -28, -19, -16, -10, -5, -4)
    frappe(P, 42, prises('hh', ce('closed', 4), h), HH, .6, maxi=.35, niv=-12, pan=.18, excl=2, bas=260)
    frappe(P, 44, prises('hh', [(0, 60, ['pedal_vl1_rr1', 'pedal_vl1_rr2']), (61, 127, ['pedal_vl3_rr1', 'pedal_vl3_rr2', 'pedal_vl3_rr3'])], h), HH, .5, maxi=.35, niv=-11, pan=.18, excl=2, bas=260)
    frappe(P, 46, prises('hh', [(0, 70, ['open_vl2_rr1', 'open_vl2_rr2']), (71, 127, ['open_vl3_rr1', 'open_vl3_rr2'])], h), HH, .5, maxi=1.4, niv=-11, pan=.18, excl=2, bas=260, fenetre=.15)
    RI = (-60, -60, -44, -24, -18, -13, -6, -5, -7)
    frappe(P, 51, prises('ride', [(0, 55, ['ride_vl1_rr1', 'ride_vl1_rr2', 'ride_vl1_rr3']), (56, 95, ['ride_vl2_rr1', 'ride_vl2_rr2', 'ride_vl2_rr3']), (96, 127, ['ride_vl3_rr1', 'ride_vl3_rr2'])], h), RI, .4, maxi=2.6, niv=-10, pan=-.24, bas=260, seuil=-50)
    frappe(P, 53, prises('ride', [(0, 127, ['bell_vl2_rr1', 'bell_vl2_rr2'])], h), None, maxi=2.2, niv=-10, pan=-.24, bas=260, seuil=-48)
    frappe(P, 59, prises('flatride', [(0, 70, ['ride_vl1_rr1', 'ride_vl1_rr2']), (71, 127, ['ride_vl3_rr1', 'ride_vl3_rr2'])], dict(oh=1, snaremic=.2)), RI, .4, maxi=1.8, niv=-11, pan=.26, bas=260, seuil=-50)
    frappe(P, 49, prises('crash', [(0, 80, ['crash_vl2_rr1']), (81, 127, ['crash_vl3_rr1', 'crash_vl3_rr2'])], dict(oh=1, snaremic=.2)), None, maxi=3.2, niv=-7, bas=220, seuil=-50, fenetre=.3)
    frappe(P, 57, prises('crash', [(0, 127, ['sizzle_vl3_rr1'])], dict(oh=1, snaremic=.2)), None, maxi=3.0, niv=-8, bas=220, seuil=-50, fenetre=.3)
    for k, t, dem, pn in ((50, 'htom', 3, .26), (48, 'htom', 0, .2), (47, 'htom', -2.5, .06), (45, 'ltom', 3, -.06), (43, 'ltom', 0, -.2), (41, 'ltom', -2.5, -.28)):
        c = [(0, 60, ['center_vl5']), (61, 127, ['center_vl12', 'center_vl13'])] if dem == 0 else [(0, 127, ['center_vl12'])]
        q = prises(t, c, dict(oh=1, snaremic=.4))
        if dem:
            q = [(a, b, [transpose(y, dem) for y in L]) for a, b, L in q]
        frappe(P, k, q, None, maxi=1.0, niv=-3, pan=pn, seuil=-48, fenetre=.1)
    complete(P, SRC)
    return P

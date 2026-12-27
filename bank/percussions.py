"""Percussions orientales et maghrébines, percussions latines : uniquement des frappes enregistrées.
Les touches des percussions orientales ne changent pas (les rythmes et les morceaux du répertoire s'y réfèrent)."""
from outils import *
from batteries import force_attaque

FS = 44100
# touche -> (instrument, frappe)
CARTE = {0: ('darbouka', 'doum'), 1: ('darbouka', 'tek'), 2: ('darbouka', 'ka'), 3: ('darbouka', 'claque'), 4: ('darbouka', 'doum étouffé'), 6: ('dohola', 'doum'), 7: ('dohola', 'tek'), 8: ('darbouka tunisienne', 'doum'), 9: ('darbouka tunisienne', 'tek'), 10: ('darbouka tunisienne', 'ka'), 11: ('darbouka tunisienne', 'claque'),
         12: ('riq', 'doum'), 13: ('riq', 'tek'), 14: ('riq', 'ka'), 15: ('riq', 'cymbalettes'), 16: ('riq', 'cymbalettes douces'), 17: ('riq', 'roulement'), 20: ('daf', 'doum'), 21: ('daf', 'tek'), 22: ('daf', 'ka'), 23: ('mazhar', 'doum'), 24: ('mazhar', 'tek'),
         26: ('bendir', 'doum'), 27: ('bendir', 'tek'), 28: ('bendir', 'ka'), 29: ('bendir', 'claque'), 30: ('tabl baladi', 'doum'), 31: ('tabl baladi', 'baguette'), 32: ('tabl baladi', 'baguette douce'), 84: ('sagat', 'ouvert'), 85: ('sagat', 'fermé'), 86: ('claquements', 'groupe'), 87: ('claquements', 'seul'), 88: ('claquements', 'serrés'),
         90: ('mirwas', 'doum'), 91: ('mirwas', 'tek'), 92: ('mirwas', 'ka'), 94: ('tar khaliji', 'doum'), 95: ('tar khaliji', 'tek'), 96: ('tar khaliji', 'ka'), 98: ('tabl bahri', 'doum'), 99: ('tabl bahri', 'tek'), 100: ('qraqeb', 'ouvert'), 101: ('qraqeb', 'fermé'), 104: ('naqqarat', 'grave'), 105: ('naqqarat', 'aigu'), 106: ('shaker', 'aller'), 107: ('shaker', 'retour'),
         109: ('taarija', 'doum'), 110: ('taarija', 'tek')}


def poser(P, touche, couches, niv=0, pan=0, excl=0, seuil=-54, maxi=1.4, fenetre=.06, bas=35, pic=13):
    """couches : [(vlo, vhi, [mono])] ; même force perçue pour toutes, arrêt au silence."""
    for n, (lo, hi, L) in enumerate(couches):
        hi = 127 if n == len(couches) - 1 else hi
        for i, y in enumerate(L):
            y = coupe_bas(attaque(une(y), FS), FS, bas)
            y = entree(queue(y, FS, seuil, maxi), FS, .0004)
            g = lin(niv) * .2 / force_attaque(y, fenetre)
            y = y * g
            haut = lin(niv) * .2 * lin(pic)  # une crête isolée ne doit pas dominer la frappe
            p = np.abs(y).max()
            if p > haut:
                y = np.tanh(y / haut) * haut
            p = np.abs(y).max()
            if p > .97:
                y = y * (.97 / p)
            P.zone(P.sample(y), touche, touche, touche, lo, hi, (len(L), i), pan=pan, excl=excl)


def marie(*L):
    """Additionne des prises en alignant les polarités : deux graves opposés s'annuleraient."""
    n = max(len(y) for y, _ in L)
    o = np.zeros(n)
    for y, g in L:
        y = y / (np.abs(y).max() + 1e-9) * g
        k = min(len(y), int(.06 * FS))
        s = -1 if np.dot(o[:k], y[:k]) < 0 else 1
        o[:len(y)] += s * y
    return o


def toutes(SRC):
    return latines(SRC, orientales(SRC))


def orientales(SRC):
    P = Pack('percussions', FS)
    G = SRC + '/git/'
    W = G + 'freepats~world-percussion/samples/'
    SW = G + 'sfzinstruments~karoryfer.swirly-drums/Samples/darbouka/'
    V = SRC + '/vcsl/VCSL-master/'
    M = V + 'Membranophones/Struck Membranophones/'
    I = V + 'Idiophones/Struck Idiophones/'
    N = G + 'sgossner~VCSL/'
    R = SRC + '/reel/'
    VP = G + 'sfzinstruments~virtuosity_drums/Samples/perc/close/'

    def un(p, demi=0, coupe=None):
        y, r = lire(p)
        y = attaque(vers(mono(y), r, FS), FS)
        if demi:
            y = transpose(y, demi)
        if coupe:
            y = fondu(y[:int(coupe * FS)], FS, coupe * .45)
        return y

    clair = lambda y, f=2600, g=6: plateau(y, FS, f, g)
    liste = lambda *m: [p for q in m for p in sorted(glob.glob(q))]
    # ---------- darbouka égyptienne en aluminium : peau et fût réels (métal pour la résonance, second enregistrement pour le doigt) ----------
    met = lambda k, d=0: [un(p, d) for p in liste(f'{R}darbuka_metal/{k:03d}_{k:03d}_*')]
    doom = liste(W + 'Darbuka/doom_01_*.flac')
    tak = liste(W + 'Darbuka/tak_02_*.flac')
    pa = liste(W + 'Darbuka/pa_03_*.flac')
    bord = lambda v, r: un(f'{SW}darbouka_vl{v}_rr{r}.wav')
    grave = met(84, -.9)
    # cible d'une darbouka de studio : grave plein, attaque nette
    vise = lambda L, c, f=.6: [passe(y, h) for h in [filtre_vers(np.mean([profil(attaque(z, FS), FS) for z in L], 0), c, FS, f, 9)] for y in L]
    dm = []
    for i, p in enumerate(doom[:8]):
        a = amortit(grave[i % len(grave)], FS, .09, .42)
        b = un(p, -6.6)
        doigt = coupe_bas(un(p), FS, 1400)
        dm.append(marie((a, 1), (b, .62), (doigt, .3)))
    # les partiels de la peau, entre 400 et 2000 Hz, portent le doum sur un petit haut-parleur
    dm = vise(dm, (-30, -1.7, -8, -13.5, -13.5, -15, -17.5, -22, -31), .8)
    poser(P, 0, [(0, 66, dm[:3]), (67, 127, dm[3:7])], 0, seuil=-50, maxi=.6)
    tk = [marie((un(p), 1), (coupe_bas(bord(10 + i % 3, 1 + i % 4), FS, 2600), .5)) for i, p in enumerate(tak)]
    tk = vise(tk, (-60, -48, -20, -8, -6, -5, -7, -9, -15))
    poser(P, 1, [(0, 60, tk[4:]), (61, 127, tk[:4])], -2, pan=.04, maxi=.4)
    ka = [marie((un(p, -.8, .2), 1), (coupe_bas(bord(6 + i, 1 + i % 4), FS, 2600), .4)) for i, p in enumerate(tak[2:6])]
    ka = vise(ka, (-60, -48, -20, -8, -5, -5, -8, -11, -18))
    poser(P, 2, [(0, 127, ka)], -4, pan=-.05, maxi=.24)
    sl = [marie((un(p), 1), (coupe_bas(bord(11, 1 + i % 4), FS, 2200), .5)) for i, p in enumerate(pa)]
    sl = vise(sl, (-60, -40, -12, -8, -6, -5, -7, -9, -16))
    poser(P, 3, [(0, 127, sl[:4])], -.5, maxi=.3)
    poser(P, 4, [(0, 127, [amortit(y, FS, .025, .11) for y in dm[:3]])], -1, maxi=.2)
    # ---------- dohola : la grande darbouka, une quinte plus bas ----------
    dh = [marie((amortit(met(84, -6.5)[i % 3], FS, .12, .5), 1), (un(doom[i + 4], -12), .5), (coupe_bas(un(doom[i]), FS, 900), .16)) for i in range(3)]
    dh = vise(dh, (-14, -1.8, -9, -14, -14, -16, -19, -24, -34), .8)
    poser(P, 6, [(0, 127, dh)], .5, pan=-.12, seuil=-50, maxi=.7, bas=32)
    poser(P, 7, [(0, 127, [clair(un(p, -5, .3), 2200, 5) for p in tak[:3]])], -4, pan=-.12, maxi=.35)
    # ---------- darbouka tunisienne en terre cuite ----------
    # accordée sur les démonstrations de Nasreddine Chebli : doum à 116 Hz avec ses partiels à 600 et 1150 Hz, tak clair sans aucun grave
    vers2 = lambda L, c: [passe(y, h) for h in [filtre_vers(np.mean([profil(attaque(z, FS), FS) for z in L], 0), c, FS, 1, 15)] for y in L]
    regle = lambda L, c: vers2(vers2(L, c), c)
    modes = lambda y, g: cloche(cloche(cloche(y, FS, 618, 7, g), FS, 1144, 8, g), FS, 1888, 9, g * .7)
    allonge = lambda y, pente, maxi: y * 10 ** (np.clip(np.arange(len(y)) / FS - .02, 0, maxi) * pente / 20)
    # le doum : grave d'un vrai doum, sans son claquement, et partiels d'une frappe claire qui sonnent aussi longtemps que chez Chebli (attaque 3 dB sous celle du tak)
    corps = lambda i: entree(allonge(coupe_bas(un(tak[i % len(tak)], 4.2), FS, 330, 4), 110, .35), FS, .006)
    dt = regle([marie((coupe_haut(un(p, -2.37), FS, 320, 4), 1), (corps(i), .3), (coupe_bas(bord(9 + i % 3, 1 + i % 4), FS, 2400, 3), .02)) for i, p in enumerate(doom[:8])], (-41, -2.2, -11.2, -10.5, -8.6, -12, -16.3, -21, -33))
    dt = [modes(y, 2) for y in dt]
    poser(P, 8, [(0, 70, dt[:3]), (71, 127, dt[3:7])], -1.5, maxi=.6)
    t2 = regle([marie((coupe_bas(un(p, 4.5), FS, 340, 4), 1), (coupe_bas(bord(10 + i % 3, 1 + i % 4), FS, 2600, 3), .12)) for i, p in enumerate(tak)], (-50, -42, -42, -16.5, -3, -4.5, -10.5, -17, -30))
    t2 = [allonge(modes(y, 4), 85, .3) for y in t2]
    poser(P, 9, [(0, 70, t2[4:]), (71, 127, t2[:4])], -1.5, pan=.04, maxi=.36)
    k2 = regle([marie((coupe_bas(un(p, 4.1, .17), FS, 320, 4), 1), (coupe_bas(bord(6 + i % 3, 1 + i % 4), FS, 2600, 3), .1)) for i, p in enumerate(tak[1:6])], (-50, -40, -30, -10, -4.5, -5, -10, -16, -30))
    poser(P, 10, [(0, 127, [modes(y, 3) for y in k2])], -4, pan=-.05, maxi=.2)
    c2 = regle([marie((coupe_bas(un(p, 3.6), FS, 260, 4), 1), (coupe_bas(bord(12, 1 + i % 4), FS, 2000, 3), .4)) for i, p in enumerate(pa)], (-50, -45, -30, -12, -4.8, -4.6, -7, -11, -20))
    poser(P, 11, [(0, 127, c2[:5])], -.5, pan=.02, maxi=.3)
    # ---------- riq : frappes réelles, cymbalettes réelles ----------
    rq = lambda k: [un(p) for p in liste(f'{R}percussion/{k:03d}_{k:03d}_*')]
    cy5 = liste(I + 'Tambourine 5 - Legacy/tamb3_rr*.wav')
    cy4 = liste(I + 'Tambourine 4 - Legacy/tamb2_rr*.wav')
    cyw = liste(W + 'Tambourine/[01][0-9]*.flac')
    jing = lambda i, t=.22: plateau(un(cy5[i % len(cy5)], 1.5, t), FS, 6000, 2)
    rd = [marie((y, 1), (jing(i, .16), .16)) for i, y in enumerate(rq(96)[-3:])]
    poser(P, 12, [(0, 127, rd)], -2, pan=.2, maxi=.3, seuil=-46)
    rt = [marie((y, 1), (jing(3 + i, .22), .42)) for i, y in enumerate(rq(97)[-3:])]
    poser(P, 13, [(0, 127, rt)], -4, pan=.2, maxi=.35, seuil=-46)
    poser(P, 14, [(0, 127, [marie((fondu(y[:int(.12 * FS)], FS, .07), 1), (jing(5 + i, .1), .4)) for i, y in enumerate(rq(97)[:3])])], -8, pan=.2, maxi=.2, seuil=-46)
    poser(P, 15, [(0, 127, [jing(i, .3) for i in range(5)])], -10, pan=.22, maxi=.34, bas=500)
    poser(P, 16, [(0, 127, [jing(3 + i, .11) for i in range(5)])], -14, pan=.22, maxi=.14, bas=700)
    poser(P, 17, [(0, 127, [un(I + 'Tambourine 5 - Legacy/tamb3_roll.wav', 1.5)])], -10, pan=.22, maxi=1.1, bas=500, fenetre=.3)
    # ---------- tambours sur cadre ----------
    F = lambda n: un(f'{M}Frame Drum/{n}.wav')
    dl = [F(f'HDrumL_Hit_v3_rr{r}_Sum') for r in (1, 2)]
    dl2 = [F(f'HDrumL_Hit_v2_rr{r}_Sum') for r in (1, 2)]
    sm = [F(f'HDrumS_HitMuted_v3_rr{r}_Sum') for r in (1, 2)] + [F(f'HDrumS_HitMuted_v2_rr{r}_Sum') for r in (1, 2)]
    sh = [F(f'HDrumS_Hit_v3_rr{r}_Sum') for r in (1, 2)]
    lm = [F(f'HDrumL_HitMuted_v3_rr{r}_Sum') for r in (1, 2)]
    peau = lambda y, g=8: clair(y, 1800, g)
    DOUM, TAK = (-40, -1.2, -13, -14, -14, -16, -21, -27, -37), (-55, -28, -12, -7, -6, -6, -8.5, -12.5, -20)
    poser(P, 20, [(0, 66, vise([peau(y, 4) for y in dl2], DOUM)), (67, 127, vise([peau(y, 5) for y in dl], DOUM))], -.5, pan=-.18, seuil=-46, maxi=.8)
    poser(P, 21, [(0, 127, vise([peau(transpose(y, 2), 9) for y in sm], TAK, .8))], -4, pan=-.18, maxi=.3)
    poser(P, 22, [(0, 127, vise([peau(transpose(fondu(y[:int(.16 * FS)], FS, .08), 3.4), 9) for y in sm], TAK, .8))], -8, pan=-.18, maxi=.18)
    mz = rq(103)[-3:]
    cg = lambda i, t=.4: un(cy4[i % len(cy4)], -2, t)
    poser(P, 23, [(0, 127, [marie((clair(y, 1500, 6), 1), (cg(i), .24)) for i, y in enumerate(mz)])], -.5, pan=-.24, seuil=-42, maxi=.7)
    mt = rq(104)
    poser(P, 24, [(0, 127, [marie((clair(y, 1800, 9), .8), (cg(i + 1, .5), .55)) for i, y in enumerate(mt[-3:])])], -3.5, pan=-.24, seuil=-42, maxi=.6)
    # bendir : les cordes de timbre tendues sous la peau grésillent avec elle ; on les prend au timbre d'une caisse claire réelle
    timbre = [coupe_bas(une(lire(p)[0]), FS, 1600) for p in liste(SRC + '/naked/*Bot*Snare*.flac', SRC + '/naked/*BottomSnare*.flac')[:0]]
    if not timbre:
        import json
        J = json.load(open(SRC + '/naked.json'))
        timbre = [attaque(coupe_bas(une(lire(SRC + '/naked/' + x['mics']['bot'][0])[0]), FS, 1500), FS) for x in J if x['key'] == 38 and x['lo'] in (28, 53)][:5]
    gres = lambda i, t: amortit(timbre[i % len(timbre)], FS, .02, t)
    bd = regle([marie((clair(amortit(y, FS, .1, .7), 1500, 5), 1), (gres(i, .4), .42)) for i, y in enumerate([un(liste(f'{R}percussion/101_*')[0])] + [transpose(y, d) for y, d in zip(dl, (1.2, 1.4))])], (-38, -1.5, -11, -13.5, -13.5, -15, -17, -21, -29))
    poser(P, 26, [(0, 127, bd)], 0, pan=-.16, seuil=-44, maxi=.75)
    bt = regle([marie((clair(amortit(y, FS, .05, .4), 1800, 8), 1), (gres(i + 2, .3), .5)) for i, y in enumerate([un(liste(f'{R}percussion/102_*')[0])] + [transpose(y, 1) for y in sh])], (-45, -22, -13, -7, -5.5, -6.5, -9, -12, -19))
    poser(P, 27, [(0, 127, bt)], -3, pan=-.16, seuil=-46, maxi=.45)
    poser(P, 28, [(0, 127, vise([marie((clair(fondu(y[:int(.14 * FS)], FS, .08), 1800, 8), 1), (gres(i, .15), .34)) for i, y in enumerate([transpose(y, 1.6) for y in sm[:3]])], (-52, -34, -14, -7, -5, -7, -10, -13, -20), .8))], -7, pan=-.16, maxi=.18)
    # frappe claquée (طقّ) : la paume arrête la peau
    bs = regle([marie((clair(amortit(coupe_bas(transpose(y, 2.2), FS, 220, 3), FS, .03, .2), 1800, 8), 1), (coupe_bas(un(pa[i % len(pa)], 3.2), FS, 500), .7), (gres(i, .16), .55)) for i, y in enumerate(sm)], (-60, -40, -19, -9, -5.5, -5, -6.5, -10, -17))
    poser(P, 29, [(0, 127, bs)], -1, pan=-.16, maxi=.3)
    # ---------- gros tambours à deux peaux : mailloche d'un côté, baguette fine de l'autre ----------
    B = lambda v, r: un(f'{M}Bass Drum 1/BDrumNew_hit_v{v}_rr{r}_Sum.wav')
    bois = [un(p) for p in liste(N + 'Membranophones/Struck Membranophones/Snare Drum, Rope Tension/**/*stick_Main*.wav', N + 'Membranophones/Struck Membranophones/Snare Drum, Rope Tension/RopeSnare_stick_Main*.wav')]
    timb = lambda t, v: [un(p) for p in liste(f'{G}manueljcamargop~donkey-salsa-perc/assets/samples/{t}_v{v}_rr*.wav')]
    tb = [marie((amortit(transpose(B(v, r), 1.5), FS, .1, .5), 1), (peau(lm[r - 1], 8), .4)) for v, r in ((5, 1), (5, 2), (7, 1))]
    tb = vise(tb, (-14, -2, -8, -11.5, -11.5, -13, -16, -21, -30), .8)
    poser(P, 30, [(0, 127, tb)], .5, pan=-.08, seuil=-46, maxi=.7)
    st = [marie((transpose(y, 1), 1), (coupe_bas(bord(9 + i, 1), FS, 2400), .5)) for i, y in enumerate(timb('timb13', 4) + timb('timb13', 3))]
    st = vise(st, (-60, -44, -18, -8, -6, -6, -6, -9, -15))
    poser(P, 31, [(0, 127, st)], -3.5, pan=.02, maxi=.22)
    poser(P, 32, [(0, 127, [fondu(y[:int(.12 * FS)], FS, .07) for y in st[2:]])], -9, pan=.02, maxi=.14)
    poser(P, 98, [(0, 127, vise([marie((amortit(B(5, r), FS, .12, .7), 1), (peau(transpose(dl[r - 1], -4), 4), .5)) for r in (1, 2)], (-12, -2, -8, -12, -12.5, -14.5, -18, -24, -33), .8))], .5, seuil=-46, maxi=.8)
    poser(P, 99, [(0, 127, vise([peau(transpose(y, 2), 8) for y in lm], (-41, -7, -9, -9, -8, -8.5, -11, -15.5, -24), .8))], -3, maxi=.35)
    # tar khaliji : grand cadre sans cymbalettes
    poser(P, 94, [(0, 127, vise([peau(amortit(transpose(y, -1.8), FS, .12, .8), 5) for y in dl], DOUM))], 0, pan=-.2, seuil=-46, maxi=.9)
    poser(P, 95, [(0, 127, vise([peau(transpose(y, 4.5), 9) for y in lm], TAK, .8))], -3.5, pan=-.2, maxi=.3)
    poser(P, 96, [(0, 127, vise([peau(transpose(fondu(y[:int(.16 * FS)], FS, .09), 6.5), 9) for y in lm], TAK, .8))], -8, pan=-.2, maxi=.17)
    # ---------- petits tambours ----------
    bh = liste(VP + 'bongoh/*.wav')
    bl = liste(VP + 'bongol/*.wav')
    ch = lambda L, a: [L[int(len(L) * q)] for q in a]
    poser(P, 90, [(0, 127, vise([marie((un(p, 1.5), 1), (un(doom[i], 5), .5)) for i, p in enumerate(ch(bl, (.6, .72, .85)))], (-56, -42, -5, -4, -8, -13, -18, -24, -33), .8))], -2, pan=.05, maxi=.25)
    poser(P, 91, [(0, 127, vise([marie((un(p, 2), 1), (un(tak[i], 4), .6)) for i, p in enumerate(ch(bh, (.6, .72, .85)))], (-60, -50, -22, -9, -4.5, -5.5, -8, -12, -20), .8))], -3.5, pan=.05, maxi=.2)
    poser(P, 92, [(0, 127, vise([marie((un(p, 3, .1), 1), (un(tak[i], 5, .1), .35)) for i, p in enumerate(ch(bh, (.45, .55, .65)))], (-60, -50, -26, -8, -4.5, -6, -10, -15, -24), .8))], -8, pan=.05, maxi=.12)
    poser(P, 109, [(0, 127, vise([marie((un(p, 3), 1), (un(bl[int(len(bl) * .7)], 4), .5)) for p in doom[2:5]], (-52, -40, -3, -10, -9, -12, -16, -22, -31), .8))], -3, pan=.3, maxi=.22)
    poser(P, 110, [(0, 127, [un(p, 6, .16) for p in tak[:3]])], -5, pan=.3, maxi=.18)
    poser(P, 104, [(0, 127, vise([transpose(y, -1) for y in timb('timb14', 4) + timb('timb14', 3)], (-54, -25, -2.5, -12, -12, -14, -18, -25, -36), .8))], -3, pan=-.3, maxi=.45)
    poser(P, 105, [(0, 127, vise([transpose(y, 2) for y in timb('timb13', 3) + timb('timb13', 2)], (-50, -45, -4, -6, -9, -11, -14, -19, -30), .8))], -4, pan=-.26, maxi=.35)
    # ---------- métal, mains, grains ----------
    fc = un(I + 'Finger Cymbals/Fing_Cymb.wav')
    poser(P, 84, [(0, 127, [transpose(fc, d) for d in (0, .25)])], -13, pan=.36, excl=3, maxi=1.1, bas=700, seuil=-46)
    poser(P, 85, [(0, 127, [fondu(transpose(fc, d)[:int(.075 * FS)], FS, .05) for d in (0, .3)])], -13, pan=.36, excl=3, maxi=.09, bas=700)
    fer = liste(N + 'Idiophones/Struck Idiophones/Brake Drum/BrakeDrum*_Hammer*_v3*.wav', N + 'Idiophones/Struck Idiophones/Brake Drum/BrakeDrum*_Hammer*_v2*.wav')
    fr = lambda i, d: coupe_bas(un(fer[i % len(fer)], d), FS, 1500, 4)

    def qraqeb(i, t):  # deux plaques de fer qui se referment : deux chocs à quelques millisecondes
        a, b = amortit(fr(i, 3 + .4 * i), FS, .004, t), amortit(fr(i + 1, 6 + .3 * i), FS, .004, t * .8)
        k = int((.006 + .0015 * i) * FS)
        o = np.zeros(int(.4 * FS))
        a, b = a[:len(o)], b[:len(o) - k]
        o[:len(a)] += a / np.abs(a).max()
        o[k:k + len(b)] += b / np.abs(b).max() * .8
        return o
    q1 = vise([qraqeb(i, .3) for i in range(3)], (-70, -70, -60, -40, -16, -8, -4, -5, -10))
    q2 = vise([qraqeb(i, .09) for i in range(3)], (-70, -70, -60, -40, -16, -8, -4, -5, -10))
    poser(P, 100, [(0, 127, q1)], -4, pan=.3, maxi=.3, bas=900)
    poser(P, 101, [(0, 127, q2)], -5, pan=.3, maxi=.12, bas=900)
    cl = liste(I + 'Claps/Clap_rr*.wav')
    so = liste(I + 'Claps/SoloClap_vl[34].wav')
    BP = liste(G + 'sfzinstruments~body_percussion/**/handclap_vl*_rr*.wav') or liste(G + 'sfzinstruments~body_percussion/handclap*/*.wav')
    hc = [un(p, 0, .22) for p in (glob.glob(G + 'sfzinstruments~body_percussion/**/handclap_vl[45]_rr*.wav', recursive=True) or so)]
    groupe = lambda i: marie((un(cl[i % len(cl)], 0, .3), 1), (np.concatenate([np.zeros(int(.012 * FS)), hc[i % len(hc)]]), .5))
    poser(P, 86, [(0, 127, [groupe(i) for i in range(5)])], -4, pan=.12, maxi=.32, bas=250)
    poser(P, 87, [(0, 127, hc[:3])], -5, pan=-.28, maxi=.2, bas=250)
    poser(P, 88, [(0, 127, [marie((fondu(hc[i % len(hc)][:int(.12 * FS)], FS, .06), 1), (transpose(hc[(i + 1) % len(hc)], 2.5)[:int(.1 * FS)], .6)) for i in range(4)])], -5, pan=.24, maxi=.14, bas=350)
    s2 = lambda w: [un(p, 0, .16) for p in liste(f'{I}Shaker, Small/Mid_ShakerHighFaster_{w}_rr[1234].wav')]
    poser(P, 106, [(0, 127, s2('Down'))], -14, pan=.3, maxi=.17, bas=900, fenetre=.09)
    poser(P, 107, [(0, 127, s2('Up'))], -17, pan=.3, maxi=.17, bas=900, fenetre=.09)
    return P


def latines(SRC, P):
    """Congas, bongos, timbales, cloches, claves, güiro… sur les touches General MIDI 54 à 83, puis 40 à 45."""
    G = SRC + '/git/'
    S = G + 'manueljcamargop~donkey-salsa-perc/assets/samples/'
    VP = G + 'sfzinstruments~virtuosity_drums/Samples/perc/close/'
    W = G + 'freepats~world-percussion/samples/'
    I = SRC + '/vcsl/VCSL-master/Idiophones/Struck Idiophones/'
    liste = lambda *m: [p for q in m for p in sorted(glob.glob(q))]

    def un(p, demi=0, coupe=None):
        y, r = lire(p)
        y = attaque(vers(mono(y), r, FS), FS)
        y = transpose(y, demi) if demi else y
        return fondu(y[:int(coupe * FS)], FS, coupe * .45) if coupe else y

    s = lambda n, d=0, c=None: [un(p, d, c) for p in liste(S + n)]
    couches = lambda *L: [(0 if i == 0 else L[i - 1][0] + 1, v, ys) for i, (v, ys) in enumerate(L)]
    poser(P, 60, couches((64, s('bongo_hi_v1_*')), (100, s('bongo_hi_v2_*')), (127, s('bongo_hi_v3_*'))), -3, pan=.22, maxi=.4)
    poser(P, 61, couches((64, s('bongo_lo_v1_*')), (100, s('bongo_lo_v2_*')), (127, s('bongo_lo_v3_*'))), -3, pan=.14, maxi=.45)
    poser(P, 58, [(0, 127, s('bongo_hi_mute_v[23]_*'))], -7, pan=.22, maxi=.18)
    vise = lambda L, c: [passe(y, h) for h in [filtre_vers(np.mean([profil(attaque(z, FS), FS) for z in L], 0), c, FS, .8, 12)] for y in L]
    poser(P, 62, [(0, 127, vise(s('conga_mute_v2_*') + s('conga_mute_v1_*'), (-50, -16, -3, -7, -10, -12, -14, -20, -28)))], -4, pan=-.2, maxi=.3)
    poser(P, 63, couches((64, s('conga_open_v1_*')), (100, s('conga_open_v2_*')), (127, s('conga_open_v3_*'))), -2, pan=-.2, maxi=.6)
    poser(P, 64, couches((64, s('tumba_open_v1_*')), (100, s('tumba_open_v2_*')), (127, s('tumba_open_v3_*'))), -1.5, pan=-.3, maxi=.7)
    poser(P, 59, [(0, 127, vise(s('quinto_slap_v2_*') + s('quinto_slap_v1_*'), (-60, -24, -7, -7, -6, -5, -6, -11, -18)))], -2.5, pan=-.2, maxi=.3)
    poser(P, 57, [(0, 127, [un(p, 0, .14) for p in liste(S + 'conga17_hm_v*_rr*.wav')])], -8, pan=-.2, maxi=.16)
    poser(P, 65, couches((50, s('timb13_v2_*')), (90, s('timb13_v3_*')), (127, s('timb13_v5_*'))), -2.5, pan=.26, maxi=.6)
    poser(P, 66, couches((50, s('timb14_v2_*')), (127, s('timb14_v4_*'))), -2.5, pan=.32, maxi=.7)
    poser(P, 73, couches((80, s('cascara_v1_*')), (127, s('cascara_v2_*'))), -8, pan=.28, maxi=.2)
    poser(P, 56, couches((80, s('campana_timbal_v1_*')), (127, s('campana_timbal_v3_*'))), -7, pan=.18, maxi=.5)
    poser(P, 55, [(0, 127, s('campana_timbal_mute_v*'))], -9, pan=.18, maxi=.2)
    poser(P, 80, [(0, 127, s('campana_bongo_v[23]_*'))], -7, pan=.1, maxi=.4)
    poser(P, 75, couches((80, s('clave_v1_*')), (127, s('clave_v3_*'))), -6, pan=-.1, maxi=.25)
    poser(P, 76, [(0, 127, s('jamblock_hi_*'))], -7, pan=.2, maxi=.25)
    poser(P, 77, [(0, 127, s('jamblock_lo_*'))], -7, pan=.2, maxi=.25)
    ag = lambda h: [un(p) for p in liste(f'{VP}agogo/*{h}*.wav')]
    for k, h in ((67, 'High'), (68, 'Low')):
        L = ag(h)
        poser(P, k, [(0, 127, [L[int(len(L) * q)] for q in (.55, .75)])], -8, pan=.24, maxi=.5)
    poser(P, 74, [(0, 127, s('guiro_med_*'))], -9, pan=.3, maxi=.5, fenetre=.25)
    poser(P, 79, [(0, 127, s('guiro_fast_*'))], -10, pan=.3, maxi=.2, fenetre=.1)
    sk = lambda d: [un(p, 0, .15) for p in liste(f'{VP}shaker/*1{d}*.wav')]
    poser(P, 70, [(0, 127, sk('D')[:5])], -13, pan=-.3, maxi=.16, bas=900, fenetre=.09)
    poser(P, 71, [(0, 127, sk('U')[:5])], -16, pan=-.3, maxi=.16, bas=900, fenetre=.09)
    cb = liste(VP + 'cabasa/*.wav')
    poser(P, 69, [(0, 127, [un(p, 0, .13) for p in cb[4:9]])], -13, pan=-.26, maxi=.14, bas=900, fenetre=.09)
    tr = [un(p) for p in liste(VP + 'triangle/*Hit_*.wav', VP + 'triangle/*Hit*.wav')]
    poser(P, 81, [(0, 127, tr[8:10])], -14, pan=.34, excl=6, maxi=1.4, bas=900, seuil=-46)
    poser(P, 82, [(0, 127, [fondu(y[:int(.07 * FS)], FS, .045) for y in tr[8:10]])], -14, pan=.34, excl=6, maxi=.08, bas=900)
    vb = liste(VP + 'vibraslap/*71_127*.wav')
    poser(P, 83, [(0, 127, [un(p) for p in vb[:2]])], -9, pan=.3, maxi=1.0, bas=500, fenetre=.2)
    ta = liste(I + 'Tambourine 1/Tamb1_Hit*.wav', I + 'Tambourine 2/Tamb2_Hit*.wav')
    poser(P, 54, [(0, 127, [un(p, 0, .3) for p in ta[:4]])], -10, pan=.28, maxi=.3, bas=400)
    sf_ = liste(VP + 'whistle/*Short*.wav')
    poser(P, 72, [(0, 127, [un(p) for p in sf_[:3]])], -12, pan=.1, maxi=.35, bas=700, fenetre=.1)
    lg = liste(VP + 'whistle/*Long*.wav')
    poser(P, 78, [(0, 127, [un(p) for p in lg[:1]])], -12, pan=.1, maxi=.8, bas=700, fenetre=.2)
    cj = liste(W + 'CajonFlamenco/*.flac')
    grv = [p for p in cj if os.path.basename(p)[0] == '1'][:4]
    clq = [p for p in cj if os.path.basename(p)[0] == '2'][:5]
    poser(P, 40, [(0, 127, [un(p) for p in grv])], 0, maxi=.5)
    poser(P, 41, [(0, 127, [plateau(un(p), FS, 2500, 4) for p in clq])], -2.5, maxi=.35)
    cs = liste(W + 'Castanets/*.flac')
    poser(P, 42, [(0, 127, [un(p, 0, .15) for p in cs[:4]])], -8, pan=.2, maxi=.16, bas=500)
    pl = liste(W + 'HandClap/*.flac')
    if pl:
        poser(P, 43, [(0, 127, [un(p, 0, .2) for p in pl[:4]])], -6, pan=-.15, maxi=.2, bas=400)
    tb = sorted(glob.glob(G + 'sgossner~VCSL/Membranophones/Struck Membranophones/Bass Drum 2/**/*rr1*.wav', recursive=True))
    B1 = SRC + '/vcsl/VCSL-master/Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v'
    poser(P, 44, [(0, 127, [amortit(un(B1 + f'5_rr{r}_Sum.wav'), FS, .16, .7) for r in (1, 2)])], .5, maxi=.8, seuil=-46)
    poser(P, 45, [(0, 127, [amortit(un(B1 + f'3_rr{r}_Sum.wav', 1), FS, .04, .16) for r in (1, 2)])], -2, maxi=.3, seuil=-46)
    return P

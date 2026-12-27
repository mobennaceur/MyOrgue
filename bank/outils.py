"""Outils communs de la fabrique de sons : lecture, justesse, boucles, égalisation sur cible, contrôle du bruit, écriture des banques .obk."""
import glob, io, os, re, struct
from math import gcd

import numpy as np
import soundfile as sf
from scipy import signal

NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
BANDES = [(20, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def midi(f):
    return 69 + 12 * np.log2(f / 440)


def db(x):
    return 20 * np.log10(max(float(x), 1e-12))


def lin(d):
    return 10 ** (d / 20)


def note_de(nom):
    """« C#3 », « eb4 » : numéro MIDI, do 4 = 60"""
    m = re.match(r'^([A-Ga-g])([#bs]?)(-?\d)$', nom)
    return NOTE[m[1].upper() + {'s': '#'}.get(m[2], m[2])] + 12 * (int(m[3]) + 1)


# ---------- lecture ----------
def lire(p):
    d, r = sf.read(p, always_2d=True, dtype='float64')
    return d, r


def vers(y, r, fs):
    a, b = int(round(fs)), int(round(r))
    g = gcd(a, b)
    return signal.resample_poly(y, a // g, b // g, axis=0) if a != b else y


def mono(d):
    """Deux micros espacés s'annulent en partie : on garde le plus fort plutôt que la somme."""
    if d.ndim == 1:
        return d
    return d[:, 0] if d.shape[1] == 1 or np.sum(d[:, 0] ** 2) >= np.sum(d[:, 1] ** 2) else d[:, 1]


def stereo(d):
    d = d.reshape(len(d), -1)
    return np.repeat(d, 2, axis=1) if d.shape[1] == 1 else d[:, :2]


def une(y):
    return y if y.ndim == 1 else y.mean(1)


# ---------- découpe ----------
def attaque(y, fs, seuil=-40, avant=.0012):
    """Coupe le silence d'entrée : la note part au moment exact où le séquenceur la demande."""
    e = np.abs(une(y))
    w = max(1, int(.0004 * fs))
    e = np.convolve(e, np.ones(w) / w, 'same')
    i = int(np.argmax(e > e.max() * lin(seuil)))
    return y[max(0, i - int(avant * fs)):]


def entree(y, fs, t=.0008):
    n = min(len(y), max(2, int(t * fs)))
    y = y.copy()
    w = .5 - .5 * np.cos(np.linspace(0, np.pi, n))
    y[:n] *= w if y.ndim == 1 else w[:, None]
    return y


def fondu(y, fs, t):
    n = min(len(y), max(2, int(t * fs)))
    y = y.copy()
    w = .5 + .5 * np.cos(np.linspace(0, np.pi, n))
    y[-n:] *= w if y.ndim == 1 else w[:, None]
    return y


def enveloppe(y, fs, t=.01):
    w = max(1, int(t * fs))
    return np.sqrt(np.convolve(une(y) ** 2, np.ones(w) / w, 'same') + 1e-20)


def queue(y, fs, seuil=-58, maxi=None, t=None):
    """Arrête le son quand il passe sous le seuil, avec un fondu : aucun souffle ne reste après la note."""
    if maxi:
        y = y[:int(maxi * fs)]
    e = enveloppe(y, fs)
    haut = np.where(e > e.max() * lin(seuil))[0]
    fin = min(len(y), int(haut[-1]) + int(.01 * fs)) if len(haut) else len(y)
    y = y[:max(fin, int(.02 * fs))]
    return fondu(y, fs, t if t else min(.25, .35 * len(y) / fs))


def amortit(y, fs, tenue, t60):
    """Raccourcit une résonance : intacte pendant la tenue, puis décroissance ajoutée."""
    t = np.arange(len(y)) / fs
    g = np.where(t < tenue, 1, 10 ** (-3 * (t - tenue) / t60))
    return y * (g if y.ndim == 1 else g[:, None])


# ---------- filtres ----------
def coupe_bas(y, fs, f, n=2):
    return signal.sosfilt(signal.butter(n, f / (fs / 2), 'high', output='sos'), y, axis=0)


def coupe_haut(y, fs, f, n=2):
    return signal.sosfilt(signal.butter(n, min(.98, f / (fs / 2)), output='sos'), y, axis=0)


def plateau(y, fs, f, gain, haut=True):
    A = 10 ** (gain / 40)
    w = 2 * np.pi * f / fs
    c, s = np.cos(w), np.sin(w)
    al = s / 2 * np.sqrt((A + 1 / A) * (1 / .8 - 1) + 2)
    k = -1 if haut else 1
    q = 2 * np.sqrt(A) * al
    b = [A * ((A + 1) - k * (A - 1) * c + q), k * 2 * A * ((A - 1) - k * (A + 1) * c), A * ((A + 1) - k * (A - 1) * c - q)]
    a = [(A + 1) + k * (A - 1) * c + q, -2 * k * ((A - 1) + k * (A + 1) * c), (A + 1) + k * (A - 1) * c - q]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], y, axis=0)


def cloche(y, fs, f, q, gain):
    A = 10 ** (gain / 40)
    w = 2 * np.pi * f / fs
    al = np.sin(w) / (2 * q)
    c = np.cos(w)
    a0 = 1 + al / A
    return signal.lfilter([(1 + al * A) / a0, -2 * c / a0, (1 - al * A) / a0], [1, -2 * c / a0, (1 - al / A) / a0], y, axis=0)


def profil(y, fs, duree=.25):
    """Énergie par bande, en décibels par rapport au total."""
    m = une(y)[:int(duree * fs)]
    F, P = signal.welch(m, fs, nperseg=min(8192, len(m)), nfft=16384)
    T = P.sum() + 1e-30
    return np.array([10 * np.log10(P[(F >= a) & (F < b)].sum() / T + 1e-9) for a, b in BANDES])


def filtre_vers(actuel, cible, fs, force=1.0, limite=12, taps=2048):
    """Filtre à phase minimale qui rapproche un profil d'une cible. Le même filtre sert à toutes les prises d'un instrument."""
    d = np.clip((np.asarray(cible, float) - actuel) * force, -limite, limite)
    ok = np.asarray(actuel) > -55  # une bande vide ne se fabrique pas : on n'amplifie pas du bruit
    d = np.where(ok | (d < 0), d, 0)
    c = np.log2([np.sqrt(a * b) for a, b in BANDES])
    f = np.fft.rfftfreq(taps * 4, 1 / fs)
    g = np.interp(np.log2(np.maximum(f, 15)), c, d)
    L = np.log(10 ** (g / 20))
    full = np.concatenate([L, L[-2:0:-1]])
    cep = np.fft.ifft(full).real
    n = len(cep)
    w = np.zeros(n)
    w[0] = 1
    w[1:n // 2] = 2
    w[n // 2] = 1
    h = np.fft.ifft(np.exp(np.fft.fft(cep * w))).real[:taps]
    h[-taps // 4:] *= np.linspace(1, 0, taps // 4)
    return h


def passe(y, h):
    return signal.fftconvolve(y, h if y.ndim == 1 else h[:, None], axes=0)[:len(y)]


def chaleur(y, gain):
    """Saturation douce : épaissit sans casser l'attaque."""
    return np.tanh(y * gain) / np.tanh(gain)


def lisse_bruit(y, fs, plancher_db=-72):
    """Expansion douce sous le plancher : ce qui reste entre les notes devient du silence."""
    e = enveloppe(y, fs, .02)
    r = e / (e.max() + 1e-12)
    g = np.clip((20 * np.log10(r + 1e-9) - (plancher_db - 12)) / 12, 0, 1)
    k = int(.02 * fs)
    g = np.convolve(g, np.ones(k) / k, 'same')
    return y * (g if y.ndim == 1 else g[:, None])


# ---------- hauteur ----------
def f0(y, fs, near=None, at=.25, span=.5):
    """Fréquence fondamentale par autocorrélation ; near (midi) fixe la note attendue, à l'octave près."""
    y = une(y)
    a = int(at * fs)
    x = y[a:a + int(span * fs)]
    x = x if len(x) > fs * .12 else y[:int(span * fs)]
    x = x - x.mean()
    n = 1 << int(np.ceil(np.log2(2 * len(x))))
    S = np.abs(np.fft.rfft(x, n)) ** 2
    r = np.fft.irfft(S)[:len(x)]
    k = np.arange(len(x))
    r = r / (r[0] + 1e-12) * len(x) / (len(x) - k)
    C = []
    for o in (0,) if near is None else (24, 12, 0, -12):
        lo, hi = (int(fs / 2200), int(fs / 38)) if near is None else (int(fs / hz(near + o) * .955), int(fs / hz(near + o) * 1.047) + 2)
        hi = min(hi, len(r) // 2 - 2)
        if lo < 2 or hi <= lo:
            continue
        i = lo + int(np.argmax(r[lo:hi]))
        C.append((i, r[i]))
    if not C:
        return hz(near if near is not None else 60), 0
    top = max(v for _, v in C)
    i, v = next((q for q in C if q[1] >= top * .93), C[0])
    d = (r[i - 1] - r[i + 1]) / (2 * (r[i - 1] - 2 * r[i] + r[i + 1]) + 1e-12)
    return fs / (i + d), v


def fine(y, fs, m, at=.12, span=1.0):
    """Hauteur perçue : moyenne des harmoniques 1 à 8, pondérées par leur force et par l'oreille ; rend un écart à la note m, en demi-tons."""
    x = une(y)[int(at * fs):int((at + span) * fs)]
    if len(x) < 2048:
        return 0.0
    x = x * np.hanning(len(x))
    N = 1 << 19
    S = np.abs(np.fft.rfft(x, N))
    a = b = 0
    for h in range(1, 9):
        f = hz(m) * h
        lo, hi = int(f * .968 * N / fs), int(f * 1.033 * N / fs) + 1
        if hi >= len(S) - 2:
            break
        i = lo + int(np.argmax(S[lo:hi]))
        d = (S[i - 1] - S[i + 1]) / (2 * (S[i - 1] - 2 * S[i] + S[i + 1]) + 1e-12)
        w = S[i] ** .6 * min(1, f / 160)
        a += w * (midi((i + d) * fs / N / h) - m)
        b += w
    return a / b if b else 0.0


def juste(y, fs, m, at=.12, span=.8):
    """Hauteur réelle d'une note annoncée m. Une mesure incertaine garde l'annonce."""
    f, c = f0(y, fs, m, at=at, span=span)
    q = midi(f)
    if c > .7 and abs(q - m) < .6:
        return q
    d = fine(y, fs, m, at, span)
    return m + d if abs(d) < .5 else m


def transpose(y, demi):
    n = int(len(y) / 2 ** (demi / 12))
    if demi > 0:
        y = signal.sosfiltfilt(signal.butter(6, min(.97, 1 / 2 ** (demi / 12)), output='sos'), y, axis=0)
    x = np.arange(n) * 2 ** (demi / 12)
    if y.ndim == 1:
        return np.interp(x, np.arange(len(y)), y)
    return np.stack([np.interp(x, np.arange(len(y)), y[:, c]) for c in range(y.shape[1])], 1)


# ---------- niveau ----------
def force(y, fs, a=0, b=None):
    """Valeur efficace pondérée comme l'oreille."""
    x = une(y)[int(a * fs):int(b * fs) if b else None]
    return np.sqrt(np.mean(plateau(coupe_bas(x, fs, 90), fs, 1500, 4) ** 2) + 1e-18)


def niveau(y, fs, ref=.12, a=0, b=None, maxi=.93):
    y = y * (ref / force(y, fs, a, b))
    p = np.abs(y).max()
    return y * min(1, maxi / p)


def crete(y, p):
    return y / (np.abs(y).max() + 1e-12) * p


def tenue(y, fs, start, win=.35, amount=1.0):
    """Efface la lente dérive de niveau d'une note tenue, sans toucher au vibrato."""
    m = une(y)
    w = int(win * fs)
    k = np.hanning(2 * w)
    e = np.sqrt(np.convolve(np.pad(m, w, mode='reflect') ** 2, k / k.sum(), 'same')[w:-w] + 1e-12)
    i = int(start * fs)
    g = np.ones(len(m))
    g[i:] = (e[i] / e[i:]) ** amount
    q = int(.1 * fs)
    g[max(0, i - q):i + q] = np.convolve(g, np.ones(q) / q, 'same')[max(0, i - q):i + q]
    return y * (g if y.ndim == 1 else g[:, None])


def boucle(y, fs, start=.7, minlen=1.0, maxlen=2.6, xf=.12):
    """Cherche la meilleure boucle sur un signal allégé, l'affine à l'échantillon, puis fond la jonction dans le son."""
    m = une(y)
    D = max(1, int(fs / 11025))
    x = signal.decimate(m - np.mean(m), D, ftype='fir') if D > 1 else m - np.mean(m)
    r = fs / D
    W = int(.045 * r)
    n0 = int(minlen * r)
    end = min(len(x) - W - int(.15 * r), int((start + .7 + maxlen) * r))
    best = (-2, 0, 0)
    E = np.sqrt(np.convolve(x ** 2, np.ones(2 * W), 'same')) + 1e-9
    for s0 in range(int(start * r) + W, min(int((start + .7) * r), end - n0 - W), max(1, int(.03 * r))):
        seg = x[s0 + n0 - W:min(end, s0 + int(maxlen * r)) + W]
        c = signal.fftconvolve(seg, x[s0 - W:s0 + W][::-1], 'valid')
        q = c / (E[s0] * E[s0 + n0:s0 + n0 + len(c)])
        i = int(np.argmax(q))
        if q[i] > best[0]:
            best = (q[i], s0 * D, (s0 + n0 + i) * D)
    v, s0, e = best
    if e == 0:
        return None
    w = int(.03 * fs)
    ref = m[s0 - w:s0 + w]
    k = [(np.dot(ref, m[e + j - w:e + j + w]) / (np.linalg.norm(ref) * np.linalg.norm(m[e + j - w:e + j + w]) + 1e-9), j) for j in range(-2 * D, 2 * D + 1)]
    v, j = max(k)
    e += j
    n = min(int(xf * fs), s0 - 1, (e - s0) // 2)
    w = np.linspace(0, 1, n)
    p = np.clip(v, 0, 1)
    g = 1 / np.sqrt((1 - w) ** 2 + w ** 2 + 2 * w * (1 - w) * p)
    y = y.copy()
    if y.ndim == 1:
        y[e - n:e] = (y[e - n:e] * (1 - w) + y[s0 - n:s0] * w) * g
    else:
        y[e - n:e] = (y[e - n:e] * (1 - w)[:, None] + y[s0 - n:s0] * w[:, None]) * g[:, None]
    return np.concatenate([y[:e], y[s0:s0 + 64]]), s0, e, v


# ---------- écriture ----------
class Pack:
    def __init__(s, name, fs=44100, ch=1):
        s.name, s.fs, s.ch, s.z, s.s = name, fs, ch, [], []

    def sample(s, y, ls=0, le=0):
        s.s.append((np.asarray(y, float), ls, le))
        return len(s.s) - 1

    def zone(s, i, root, klo=0, khi=127, vlo=0, vhi=127, rr=(1, 0), gain=1, pan=0, loop=0, excl=0, env=(-1, 0, -1, -1, -1), fc=0):
        s.z.append((klo, khi, vlo, vhi, rr[0], rr[1], loop, excl, root, gain, pan, i, *env, fc))

    def resserre(s, vise):
        """Met toutes les notes d'un instrument à la même distance du temps : le son atteint la moitié de sa force « vise » secondes après le départ.
        Une prise réelle commence par un souffle ou une montée d'archet ; laissée telle quelle, elle traînerait derrière la batterie."""
        gratte = {z[11] for z in s.z if z[1] < 20}
        for i, (y, ls, le) in enumerate(s.s):
            if i in gratte:
                continue
            e = enveloppe(y, s.fs, .006)[:int(.45 * s.fs)]
            c = int(np.argmax(e > .5 * e.max())) - int(vise * s.fs)
            if c > .0015 * s.fs and (not le or ls - c > .05 * s.fs):
                s.s[i] = (entree(y[c:], s.fs, min(vise * .8, .02)), ls - c if le else ls, le - c if le else le)
        return s

    def etale(s, items, lo=0, hi=127):
        """items : [(note réelle, échantillon, options)] ; chaque note couvre la moitié de l'écart avec ses voisines."""
        roots = sorted({round(r) for r, _, _ in items})
        for r, i, o in items:
            k = roots.index(round(r))
            a = lo if k == 0 else (roots[k - 1] + roots[k]) // 2 + 1
            b = hi if k == len(roots) - 1 else (roots[k] + roots[k + 1]) // 2
            s.zone(i, r, a, b, **o)

    def ecrit(s, path, qualite=.5):
        gap = np.zeros((1600, s.ch))
        parts = [gap]
        at = 1600
        S = []
        for y, ls, le in s.s:
            y = y.reshape(-1, s.ch)
            S.append((at, len(y), ls, le))
            parts += [y, gap]
            at += len(y) + 1600
        d = np.clip(np.concatenate(parts), -.999, .999).astype('float32')
        b = io.BytesIO()
        with sf.SoundFile(b, 'w', s.fs, s.ch, format='OGG', subtype='VORBIS', compression_level=1 - qualite) as f:
            for i in range(0, len(d), 65536):
                f.write(d[i:i + 65536])
        o = b.getvalue()
        h = struct.pack('<4s7I', b'OBK2', len(s.z), len(s.s), 1, s.ch, s.fs, len(d), len(o))
        Z = b''.join(struct.pack('<8B3fi6f4I', *z, 0, 0, 0, 0) for z in s.z)
        T = b''.join(struct.pack('<4I', *x) for x in S)
        open(path, 'wb').write(h + Z + T + o)
        return dict(nom=s.name, ko=round((len(h) + len(Z) + len(T) + len(o)) / 1024), mo=round(len(d) * s.ch * 2 / 1e6, 1), s=round(len(d) / s.fs), sons=len(s.s), zones=len(s.z))

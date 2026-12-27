# Boîte à sons : vrais enregistrements CC0 (FSD50K / Freesound) + textures calculées. Tout est accordé sur le morceau (sol mineur, 123 BPM).
import os, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfiltfilt, fftconvolve, stft, istft
RAC = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../..')); PUB = RAC + '/lab/public/surmesure-elzak/film/'; R = 48000; DUREE = 38.7; NB = int(DUREE * R)
rng = np.random.default_rng(1950); dB = lambda x: 10 ** (x / 20)
NOTE = {n: 440 * 2 ** ((k - 69) / 12) for n, k in dict(G1=31, Bb1=34, D2=38, G2=43, D3=50, F3=53, G3=55, Bb3=58, C4=60, D4=62, Eb4=63, F4=65, G4=67, Bb4=70, C5=72, D5=74, F5=77, G5=79, Bb5=82, D6=86).items()}
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfiltfilt(butter(o, lo, 'hp', fs=R, output='sos'), x, axis=0)
    if hi: x = sosfiltfilt(butter(o, min(hi, 23000), 'lp', fs=R, output='sos'), x, axis=0)
    return x
def fondu(x, a=.005, b=.03):
    x = x.copy(); n, m = max(2, int(a * R)), max(2, int(b * R)); n, m = min(n, len(x) // 2), min(m, len(x) // 2); w = np.ones(len(x)); w[:n] = np.sin(np.linspace(0, np.pi / 2, n)) ** 2; w[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return x * (w[:, None] if x.ndim > 1 else w)
_c = {}
def clip(i, a=0., b=None, haut=1., lo=None, hi=None, fa=.004, fb=.05):   # extrait mono ; haut = rapport de hauteur
    if i not in _c: x, r = sf.read(PUB + f'son-v2/cc0/{i}.wav', always_2d=True); x = x.mean(1); _c[i] = librosa.resample(x, orig_sr=r, target_sr=R) if r != R else x
    x = _c[i][int(a * R):None if b is None else int(b * R)]
    if haut != 1: x = np.interp(np.arange(0, len(x) - 1, haut), np.arange(len(x)), x)
    return fondu(filt(x, lo, hi) if lo or hi else x, fa, fb)
def niveau(x, cible):   # niveau = moyenne la plus forte sur 50 ms (dB)
    m = x if x.ndim == 1 else np.sqrt((x ** 2).mean(1)); n = 2400; e = np.sqrt(np.convolve(m ** 2, np.ones(n) / n, 'same').max() + 1e-14); return x * min(dB(cible) / e, dB(cible + 13) / (abs(x).max() + 1e-12))   # crête plafonnée : aucun clic agressif
def pan(x, p):   # -1 gauche … 1 droite ; p peut varier dans le temps
    a = (np.asarray(p) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def reverbe(x, duree, hi=9000, lo=180, avance=.012, graine=1):
    g = np.random.default_rng(graine); n = int(duree * R); t = np.arange(n) / R; y = np.zeros((len(x) + n - 1 + int(avance * R), 2))
    for c in range(2):
        h = g.standard_normal(n); h = .55 * filt(h, lo, hi, 1) * 10 ** (-3 * t / duree) + .45 * filt(h, lo, hi * .3, 1) * 10 ** (-2.2 * t / duree); h[:240] *= np.linspace(0, 1, 240); h /= np.sqrt((h ** 2).sum())
        z = x[:, c] if x.ndim > 1 else x; y[int(avance * R):, c] = fftconvolve(z, h)
    return y
def souffle(d, f0, f1, pic=.5, larg=.55, p0=0., p1=0., dur=2.):   # air qui bouge : bruit dont la couleur glisse, volume en cloche (jamais un « whoosh » agressif)
    n = int(d * R); f, t, Z = stft(rng.standard_normal(n + 4096), R, nperseg=2048, noverlap=1536); u = np.clip(t / d, 0, 1); fc = f0 * (f1 / f0) ** u
    Z *= np.exp(-(np.log((f[:, None] + 1) / fc[None])) ** 2 / (2 * larg ** 2)); x = istft(Z, R, noverlap=1536)[1][:n]; u = np.arange(n) / n; e = np.where(u < pic, (u / pic) ** dur, ((1 - u) / (1 - pic)) ** (dur * .9))
    return pan(x / abs(x).max() * e, p0 + (p1 - p0) * u)
def frotte(f, d, graine=0, a=.6, b=1.2):   # vrai verre à pied frotté (si bémol 3), posé à la note voulue ; f peut glisser (tableau)
    x = clip('256222', 0, None, lo=120, hi=5000); n = int(d * R); r = np.broadcast_to(np.asarray(f, float) / 233.4, (n,)); p = (6 + graine * 2.3) * R + np.cumsum(r); L = int(5.2 * R); p = 6 * R + abs((p - 6 * R) % (2 * L) - L)
    y = np.interp(p, np.arange(len(x)), x); return fondu(y / np.sqrt((y ** 2).mean() + 1e-12) * .1, a, b)
def choeur(notes, d, a=.8, b=1.5, larg=.7):
    y = np.zeros((int(d * R), 2)); k = len(notes)
    for i, n in enumerate(notes):
        f = NOTE[n] if isinstance(n, str) else n
        for s in (-1, 1): y += pan(frotte(f * (1 + s * .0012), d, i * 2 + (s > 0), a, b), s * larg * (i + 1) / k) / k
    return y
TAPE = ('255659', '255662', '255648', '427389')
def tinte(f, d=2.2, dur=1., k=0):   # coup de verre : attaque réelle, corps accordé (partiels resserrés sur la note pour rester juste avec le morceau)
    n = int(d * R); t = np.arange(n) / R; x = sum(g * np.sin(2 * np.pi * f * m * t + p) * np.exp(-t * v / d) for m, g, v, p in ((1, 1, 5, 0), (1.003, .5, 4.4, 1), (2, .32, 9, 2), (3, .13, 14, .5), (4.99, .07, 24, 1.1)))
    c = clip(TAPE[k % 4], 0, .09, lo=1800, hi=9000, fa=.0005, fb=.07); x[:len(c)] += c / abs(c).max() * .33 * dur; return fondu(x, .0015, .3)
def grave(d, f0, f1=None, a=.01, dec=3.5):   # poids : grave rond, sans claquement
    n = int(d * R); t = np.arange(n) / R; f1 = f1 or f0; f = f1 + (f0 - f1) * np.exp(-t * 9); return fondu((np.sin(2 * np.pi * np.cumsum(f) / R) + .16 * np.sin(4 * np.pi * np.cumsum(f) / R)) * np.exp(-t * dec / d), a, d * .3)
def boucle(i, d, a=0., b=None, **k):   # fond continu sans raccord audible
    x = clip(i, a, b, fa=.01, fb=.01, **k); f = min(int(.8 * R), len(x) // 3); y = np.zeros(int(d * R) + len(x)); w = np.ones(len(x)); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)); w[-f:] = np.cos(np.linspace(0, np.pi / 2, f))
    for p in range(0, int(d * R), len(x) - f): y[p:p + len(x)] += x * w
    return y[:int(d * R)]
class Piste:
    def __init__(s): s.b = np.zeros((NB + 6 * R, 2)); s.j = []
    def pose(s, x, t, niv, nom, p=0., cale=0., rev=None, mel=0., env=None):   # cale = seconde du son qui tombe sur t ; rev = (durée, brillance) ; mel = dB de salle
        x = pan(x, p) if x.ndim == 1 else x; x = niveau(x, niv)
        if env: u = np.arange(len(x)) / R + t - cale; x = x * np.interp(u, *zip(*env))[:, None]
        if rev: y = reverbe(x, *rev, graine=len(s.j) + 3); z = niveau(y, niv + mel); z[:len(x)] += x; x = z
        i = int((t - cale) * R); d = max(0, -i); e = min(len(s.b), i + len(x)); s.b[i + d:e] += x[d:e - i]; s.j.append((round(t, 3), nom, niv))

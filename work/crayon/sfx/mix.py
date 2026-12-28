# « Crayon » — mixage : tension synthétique (0–8 s) + 4 sons ElevenLabs de Connect V2 réutilisés + voix Anna P (recette Dev-Cherche).
# Aucune musique. Écrit studio/public/crayon/mix.wav (−14 LUFS, −1,2 dBTP) + cues.json.
import json, math, numpy as np, soundfile as sf
from scipy.signal import lfilter, resample_poly, butter, sosfilt
from numpy.lib.stride_tricks import sliding_window_view
SR = 48000; FPS = 60; V0 = 6.6; DUREE = 28.8; N = int(DUREE * SR)
RAC = '/home/user/zacharyjaffe6-creator/'
MOTS = [(w, a + V0, b + V0) for w, a, b in json.load(open(RAC + 'work/crayon/voix/mots.json'))]
def T(deb, n=0): return [a for w, a, b in MOTS if w.lower().startswith(deb.lower())][n]
R = {k: T(v) for k, v in dict(huit='huit', pour='pour', existe="n'existe", on='On', imagine='Imagine', site='site', action="l'action",
                              logiciel='logiciel', taches='tâches', assistant='assistant', elzak='Elzak', devis='devis').items()}
SC = dict(site=R['site'] - 0.45, logiciel=R['logiciel'] - 0.35, taches=R['taches'] - 0.3, ia=R['assistant'] - 0.3, fin=R['elzak'] - 0.35)
FREEZE = 8.0

def load(n):
    x, sr = sf.read(RAC + f'work/connect2/sfx/sfx_{n}.wav'); assert sr == SR
    x = x[96:].copy(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-960:] *= np.linspace(1, 0, 960)[:, None]
    return x
S = {n: load(n) for n in ['whoosh', 'impact', 'riser', 'pop']}
OFF = {'whoosh': 0.29, 'impact': 0.0, 'pop': 0.0}
sfx = np.zeros((N + SR, 2)); imp = np.zeros((N + SR, 2)); cues = []
def place(n, t, gain, tail=None, bus=None):
    x = S[n].copy()
    if tail:
        k = int(tail * SR); x = x[:k]; f = int(0.3 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
    i = int(round((t - OFF.get(n, 0)) * SR)); i = max(i, 0)
    (bus if bus is not None else sfx)[i:i + len(x)] += x * gain
    cues.append({'son': n, 't': round(t, 3), 'image': round(t * FPS), 'gain': gain})

# ---- 0–8 s : tension (bourdon grave qui monte + souffle filtré + tic du chrono à chaque seconde), coupée net au gel ----
t = np.arange(int(FREEZE * SR)) / SR
monte = (t / FREEZE) ** 1.6
bour = 0.10 * np.sin(2 * np.pi * 46 * t) + 0.05 * np.sin(2 * np.pi * 46.6 * t + 1) + 0.03 * np.sin(2 * np.pi * 92.3 * t)
bour *= (0.35 + 0.65 * monte) * np.clip(t / 1.2, 0, 1)
rng = np.random.default_rng(3); bruit = rng.standard_normal(len(t))
sos = butter(2, [300, 2400], btype='band', fs=SR, output='sos'); souffle = sosfilt(sos, bruit) * 0.045 * monte ** 2
ten = bour + souffle
for k in range(1, 8):  # tic sec (clic synthétique) à chaque seconde
    i = int(k * SR); n = int(0.012 * SR)
    clic = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.0018 * SR)) * 0.22
    ten[i:i + n] += sosfilt(butter(2, 3000, btype='high', fs=SR, output='sos'), clic)
ten[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
sfx[:len(ten)] += np.stack([ten, ten], 1)
cues.append({'son': 'tension', 't': 0, 'fin': FREEZE})
place('impact', FREEZE, 0.55, tail=1.4, bus=imp)                 # le temps se fige

# ---- crayon → modèle 3D ----
place('whoosh', R['existe'] + 0.28, 0.55)                       # balayage violet
place('whoosh', R['existe'] + 0.75, 0.22)                       # la caméra recule
# ---- l'écran se dessine ----
place('whoosh', R['imagine'] + 0.35, 0.42)
place('pop', R['imagine'] + 0.75, 0.30)
# ---- site ----
place('whoosh', SC['site'] + 0.2, 0.45)
place('pop', R['action'] - 0.05, 0.50)                          # clic
place('pop', R['action'] + 0.15, 0.26)                          # notification
# ---- logiciel : changement de métier ----
place('whoosh', SC['logiciel'] + 0.2, 0.45)
t0 = SC['logiciel'] + 0.35; pas = (R['taches'] - 0.45 - t0) / 4
for i in range(4): place('pop', t0 + i * pas, 0.20)
# ---- tâches ----
place('whoosh', SC['taches'] + 0.2, 0.45)
for i in range(5): place('pop', R['taches'] + 0.45 + i * 0.36, 0.30)
# ---- assistant ----
place('whoosh', SC['ia'] + 0.2, 0.45)
place('pop', SC['ia'] + 0.3 + 0.75, 0.28)
# ---- fin : riser jusqu'au « DEVIS », impact ----
place('whoosh', SC['fin'] + 0.2, 0.40)
r = S['riser'][:int(1.4 * SR)].copy(); n = len(r); r *= (np.linspace(0, 1, n) ** 2.4)[:, None]; r[-240:] *= np.linspace(1, 0, 240)[:, None]
i = int((R['devis'] - 1.4) * SR); sfx[i:i + n] += r * 0.42; cues.append({'son': 'riser', 't': round(R['devis'] - 1.4, 3), 'fin': round(R['devis'], 3)})
place('impact', R['devis'], 0.95, bus=imp)
sfx = sfx[:N]; imp = imp[:N]

# ---- voix ----
v, sr = sf.read(RAC + 'work/crayon/voix/voix_finale.wav'); assert sr == SR
if v.ndim > 1: v = v.mean(1)
voix = np.zeros(N); i = int(V0 * SR); voix[i:i + len(v)] = v[:N - i]

def kw(x):
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = math.tan(math.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a1 = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    f0, Q = 38.13547087602444, 0.5003270373238773; K = math.tan(math.pi * f0 / SR)
    b2 = [1, -2, 1]; a2 = [1, 2 * (K * K - 1) / (1 + K / Q + K * K), (1 - K / Q + K * K) / (1 + K / Q + K * K)]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)
def lufs(x):
    if x.ndim == 1: x = np.stack([x, x], 1)
    y = kw(x); bl = int(0.4 * SR); hop = int(0.1 * SR)
    z = np.array([(y[i:i + bl] ** 2).mean(0).sum() for i in range(0, len(y) - bl, hop)])
    l = -0.691 + 10 * np.log10(z + 1e-12); z = z[l > -70]
    rel = -0.691 + 10 * np.log10(z.mean()) - 10; l = -0.691 + 10 * np.log10(z + 1e-12)
    return -0.691 + 10 * np.log10(z[l > rel].mean())

voix *= 10 ** ((-15.5 - lufs(voix)) / 20)
env = np.abs(voix); att = np.exp(-1 / (0.025 * SR)); rel = np.exp(-1 / (0.28 * SR))
e = np.zeros(N); c = 0.0
for k in range(0, N, 48):
    vv = env[k:k + 48].max(); c = att * c + (1 - att) * vv if vv > c else rel * c + (1 - rel) * vv; e[k:k + 48] = c
duck = 1 - (1 - 10 ** (-7 / 20)) * np.clip(e / 0.05, 0, 1)
mix = sfx * duck[:, None] + imp * (0.6 + 0.4 * duck[:, None]) + np.stack([voix, voix], 1) * 0.9
mix *= 10 ** ((-14.0 - lufs(mix)) / 20)
seuil = 10 ** (-1.2 / 20)
os_ = np.abs(resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:N]
need = np.minimum(1, seuil / np.maximum(os_, 1e-9)); la = int(0.003 * SR)
mn = sliding_window_view(np.concatenate([need, np.ones(la)]), la).min(1)[:N]
gk = np.ones(N); cur = 1.0; r = np.exp(-1 / (0.12 * SR))
for k in range(N):
    cur = mn[k] if mn[k] < cur else r * cur + (1 - r) * mn[k]; gk[k] = cur
mix *= gk[:, None]
mix[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
sf.write(RAC + 'studio/public/crayon/mix.wav', mix, SR, subtype='PCM_24')
json.dump(cues, open(RAC + 'work/crayon/sfx/cues.json', 'w'), indent=1)
tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
print('LUFS', round(lufs(mix), 2), '| crête vraie', round(tp, 2), 'dBTP | limiteur max', round(20 * np.log10(gk.min()), 2), 'dB')

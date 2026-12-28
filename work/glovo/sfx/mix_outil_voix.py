# « Choisis ton outil » V3 : voix Anna P + les mêmes 53 sons (mix_outil.py relu, non modifié) — SANS musique
# (la musique « Let Him Cook » sera ajoutée dans Instagram). Écrit studio/public/outil/mix_voix.wav (nouveau fichier)
# + voix_mots.json (temps absolus de chaque mot, pour les sous-titres cinétiques).
# Voix : découpes aux silences entre phrases/mots seulement (montage), AUCUNE accélération ni étirement.
# Ducking : pops / whooshes / riser baissés sous la voix (-6 dB), impacts jamais baissés. Cible -14 LUFS, crête vraie <= -1 dBTP.
import json, re, numpy as np, soundfile as sf
from scipy.signal import lfilter, resample_poly
SR = 48000; DUREE = 17.5
V = '/home/user/zacharyjaffe6-creator/work/glovo/voix/'
src = open('/home/user/zacharyjaffe6-creator/work/glovo/sfx/mix_outil.py').read()
src = src.split('out=out[:int(DUREE*SR)]')[0]
src = src.replace("out[i:i+len(x)]+=x*gain", "(imp if n=='impact' else out)[i:i+len(x)]+=x*gain")
src = src.replace("out=np.zeros((int((DUREE+2)*SR),2)); cues=[]", "out=np.zeros((int((DUREE+2)*SR),2)); imp=np.zeros_like(out); cues=[]")
g = {}; exec(src, g)
sfx, imp, cues = g['out'], g['imp'], g['cues']
N = int(DUREE * SR); sfx = sfx[:N]; imp = imp[:N]
norm = 10 ** (-1 / 20) / np.abs(sfx + imp).max()  # même niveau relatif que le mix V1/V2
sfx *= norm; imp *= norm

def mots(nom):
    al = json.load(open(V + nom + '_align.json'))
    out, w, s, e = [], '', 0, 0
    for c, a0, a1 in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if c == ' ':
            if w: out.append([w, s, e]); w = ''
        else:
            if not w: s = a0
            w += c; e = a1
    if w: out.append([w, s, e])
    return out

voix = np.zeros(N); MOTS = []
# (prise, début dans la prise, fin dans la prise, instant dans le film, phrase)
PLAN = [
    ('p1_1', 0.00, 0.385, 0.12, 'p1'),   # « Voici » sur les lettres
    ('p1_1', 0.385, None, 1.30 - 0.41 + 0.385, 'p1'),  # « Elzak. » juste après l'impact du logo (1,16)
    ('p2_2', 0.00, None, 2.64, 'p2'),    # « CRM » dit pendant que C-R-M se tape (3,31-3,45)
    ('p3c_1', 0.00, None, 4.93, 'p3'),   # « construit » juste après l'impact 6,35
    ('p4_2', 0.00, None, 7.40, 'p4'),    # après le whoosh 7,30, fini avant 8,70
    ('p5_2', 0.00, None, 9.05, 'p5'),    # l'impact 11,13 tombe entre « et » et « de »
    ('p6_2', 0.00, None, 15.26, 'p6'),   # juste après l'attaque du hit 15,18
]
for nom, a, b, t0, ph in PLAN:
    x = np.frombuffer(open(V + nom + '.pcm', 'rb').read(), np.int16).astype(float) / 32768
    ia = int(a * SR); ib = len(x) if b is None else int(b * SR); x = x[ia:ib].copy()
    f = int(0.008 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(round(t0 * SR)); voix[i:i + len(x)] += x
    for w, s, e in mots(nom):
        if a - 0.01 <= s < (99 if b is None else b):
            MOTS.append({'mot': w, 'debut': round(t0 + s - a, 3), 'fin': round(t0 + e - a, 3), 'phrase': ph})
# filtre passe-haut doux 90 Hz (bruits de bouche graves), rien d'autre
bh = np.array([1, -1]); ah = np.array([1, -(1 - 2 * np.pi * 90 / SR)]); voix = lfilter(bh, ah, voix)

# ---- mesure LUFS (BS.1770-4) ----
def kw(x):
    import math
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

voix *= 10 ** ((-15.5 - lufs(voix)) / 20)  # voix seule ~ -15,5 LUFS
# ---- ducking (enveloppe de la voix, attaque 25 ms, relâche 280 ms) ----
env = np.abs(voix); att = np.exp(-1 / (0.025 * SR)); rel = np.exp(-1 / (0.28 * SR))
e = np.zeros(N); c = 0.0
for k in range(0, N, 48):  # par blocs de 1 ms
    v = env[k:k + 48].max()
    c = att * c + (1 - att) * v if v > c else rel * c + (1 - rel) * v
    e[k:k + 48] = c
duck = 1 - (1 - 10 ** (-6 / 20)) * np.clip(e / 0.05, 0, 1)
mix = sfx * duck[:, None] + imp + np.stack([voix, voix], 1) * 0.9

gain = 10 ** ((-14.0 - lufs(mix)) / 20); mix *= gain
# ---- limiteur crête vraie (suréchantillonnage x4, anticipation 3 ms, relâche 120 ms) ----
seuil = 10 ** (-1.2 / 20)
os_ = np.abs(resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:N]
need = np.minimum(1, seuil / np.maximum(os_, 1e-9))
la = int(0.003 * SR); need = np.minimum.accumulate(np.concatenate([need[la:], np.ones(la)])[::-1])[::-1] if False else need
gk = np.ones(N); cur = 1.0; r = np.exp(-1 / (0.12 * SR))
nd = np.array([need[k:k + la].min() for k in range(0, N, 1)]) if False else None
# anticipation : minimum glissant sur la fenêtre de 3 ms à venir
from numpy.lib.stride_tricks import sliding_window_view
pad = np.concatenate([need, np.ones(la)]); mn = sliding_window_view(pad, la).min(1)[:N]
for k in range(N):
    cur = mn[k] if mn[k] < cur else r * cur + (1 - r) * mn[k]
    gk[k] = cur
mix *= gk[:, None]
# silence avant le hit : vrai silence 14,83-15,16 (riser coupé net à 14,80)
s0, s1 = int(14.83 * SR), int(15.16 * SR); mix[s0:s1] = 0
mix[-int(0.3 * SR):] *= np.linspace(0, 1, int(0.3 * SR))[::-1, None]
sf.write('/home/user/zacharyjaffe6-creator/studio/public/outil/mix_voix.wav', mix, SR, subtype='PCM_24')
json.dump(MOTS, open('/home/user/zacharyjaffe6-creator/work/glovo/voix/voix_mots.json', 'w'), ensure_ascii=False, indent=1)
tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
print('LUFS', round(lufs(mix), 2), '| crête vraie', round(tp, 2), 'dBTP | réduction max limiteur', round(20 * np.log10(gk.min()), 2), 'dB')
for m in MOTS: print(m['phrase'], m['mot'], m['debut'], m['fin'])

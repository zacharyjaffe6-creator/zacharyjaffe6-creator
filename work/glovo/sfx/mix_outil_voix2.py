# « Choisis ton outil » V3, voix 2 (même voix que les dernières vidéos) : voix Anna P eleven_v3 traitée + les mêmes 53 sons (mix_outil.py relu, non modifié) — SANS musique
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
# Voix des dernières vidéos (Dev-Cherche, Impact, Tech) : Anna P sur eleven_v3 (stability 0.5, similarity 0.8), texte entier
# d'un souffle, prise 1, puis la même chaîne « pub » (passe-haut 80 Hz, -2 dB à 200 Hz, +2,5 dB à 3,5 kHz, +2 dB au-dessus
# de 11 kHz, compresseur 3:1, loudnorm) -> v3_prise_1_traitee.wav. SANS atempo (aucune accélération, demande de Zachary).
# Découpes uniquement dans les silences entre phrases (et entre « Voici » et « Elzak »).
x0, sr0 = sf.read(V + 'v3_prise_1_traitee.wav'); assert sr0 == SR
# (début, fin dans la prise, décalage vers le film)
PLAN = [
    (0.00, 0.80, 0.02, 'p1'),    # « Voici » sur les lettres (0,12)
    (0.86, 1.80, 0.30, 'p1'),    # « Elzak. » à 1,24, juste après l'impact du logo 1,16
    (1.82, 4.14, 0.70, 'p2'),    # « CRM » à 3,28 pendant que C-R-M se tape (3,31-3,45)
    (4.40, 6.52, 0.52, 'p3'),    # « construit » à 6,40, juste après l'impact 6,35
    (6.82, 8.66, 0.24, 'p4'),    # « toi. » fini à 8,74, avant les éclats 8,77
    (8.72, 12.45, 0.10, 'p5'),   # « Conçu » à 8,90 ; l'impact 11,13 tombe dans la pause entre « Valais » et « et »
    (12.55, None, 2.64, 'p6'),   # « Commente » à 15,26, après l'attaque du hit 15,18
]
for a0, b0, d, ph in PLAN:
    x = x0[int(a0 * SR): len(x0) if b0 is None else int(b0 * SR)].copy()
    f = int(0.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(round((a0 + d) * SR)); voix[i:i + len(x)] += x[:max(0, N - i)]
# instants des mots dans la prise (attaques mesurées, recoupées avec la transcription), puis décalés vers le film
MOTS_PRISE = [('p1', ['Voici', 0.10], ['Elzak.', 0.94]),
    ('p2', ['Un', 1.90], ['site,', 1.99], ['un', 2.48], ['CRM,', 2.58], ['un', 3.34], ['agent', 3.50], ['IA ?', 3.74]),
    ('p3', ['Choisis', 4.54], ['ton', 4.94], ['outil,', 5.10], ['on', 5.66], ['le', 5.76], ['construit.', 5.88]),
    ('p4', ['Un', 6.92], ['logiciel', 7.03], ['pensé', 7.62], ['pour', 8.00], ['toi.', 8.23]),
    ('p5', ['Conçu', 8.80], ['à', 9.20], ['Sion,', 9.30], ['pour', 9.86], ['les', 10.01], ['PME', 10.16], ['du', 10.54],
     ['Valais', 10.72], ['et', 11.24], ['de', 11.36], ['Suisse', 11.50], ['romande.', 11.80]),
    ('p6', ['Commente', 12.62], ['devis.', 12.96])]
for ph, *ws in MOTS_PRISE:
    for w, t in ws:
        d = [p[2] for p in PLAN if p[3] == ph and p[0] <= t and (p[1] is None or t < p[1])][0]
        MOTS.append({'mot': w, 'debut': round(t + d, 3), 'phrase': ph})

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
sf.write('/home/user/zacharyjaffe6-creator/studio/public/outil/mix_voix2.wav', mix, SR, subtype='PCM_24')
json.dump(MOTS, open('/home/user/zacharyjaffe6-creator/work/glovo/voix/voix_mots2.json', 'w'), ensure_ascii=False, indent=1)
tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
print('LUFS', round(lufs(mix), 2), '| crête vraie', round(tp, 2), 'dBTP | réduction max limiteur', round(20 * np.log10(gk.min()), 2), 'dB')
for m in MOTS: print(m['phrase'], m['mot'], m['debut'])

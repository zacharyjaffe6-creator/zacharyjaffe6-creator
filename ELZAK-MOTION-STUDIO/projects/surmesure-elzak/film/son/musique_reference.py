# Musique exacte de la réf., sans la voix anglaise. Entrées : audio d'origine, musique séparée, voix séparée (audio-separator, UVR-MDX-NET-Inst_HQ_3, recouvrement 0,75).
# Là où personne ne parle : échantillons d'ORIGINE, inchangés. Sous la voix anglaise : version séparée, fondus de 40 ms. Sortie HORS git (droits : ../DROITS-MUSIQUE.md).
import sys, numpy as np, soundfile as sf
o, r = sf.read(sys.argv[1], always_2d=True); s, _ = sf.read(sys.argv[2], always_2d=True); v, _ = sf.read(sys.argv[3], always_2d=True)
w = int(.02 * r); e = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(w) / w, 'same')); bas = e > 10 ** (-46 / 20)
# zone retenue si elle contient de la vraie voix (> -30 dB) : évite de traiter la musique pour de simples fuites
d = np.flatnonzero(np.diff(np.r_[0, bas, 0])).reshape(-1, 2); parle = np.zeros(len(e), bool)
for i, j in d:
    if e[i:j].max() > 10 ** (-30 / 20): parle[i:j] = True
k = int(.12 * r); c = np.cumsum(np.r_[np.zeros(k + 1), parle, np.zeros(k)]); parle = (c[2*k+1:] - c[:-(2*k+1)]) > 0        # marge 0,12 s
f = int(.04 * r); g = np.convolve(parle.astype(float), np.ones(f) / f, 'same')[:, None]
libre = g[:, 0] == 0; a = (o[libre] * s[libre]).sum() / (s[libre] ** 2).sum()
print('gain de recalage', round(a, 4), '| ecart separe/origine hors voix', round(10*np.log10(((o[libre]-a*s[libre])**2).mean()/(o[libre]**2).mean()), 1), 'dB | origine intacte', round(100*libre.mean()), '% du temps')
d = np.flatnonzero(np.diff(np.r_[0, parle, 0])); print('voix anglaise :', [(round(float(i/r), 2), round(float(j/r), 2)) for i, j in d.reshape(-1, 2)])
sf.write(sys.argv[4], o * (1 - g) + a * s * g, r, subtype='FLOAT')

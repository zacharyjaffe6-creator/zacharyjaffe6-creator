# Aperçu PRIVÉ (hors git, non publiable sans accord écrit) : musique exacte de la réf. + prise 1 de Gabriel. Musique : volume seulement (aucun filtre, coupe, vitesse ni hauteur).
import json, os, sys, numpy as np, soundfile as sf, librosa
I = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(I, '../../../..')); R = 48000
m, r = sf.read(sys.argv[1], always_2d=True); m = librosa.resample(m.T, orig_sr=r, target_sr=R).T
v, _ = sf.read(RAC + '/lab/public/surmesure-elzak/film/voix_placee.wav'); v = np.pad(v, (0, len(m) - len(v)))
J = json.load(open(I + '/repliques.json')); t = np.arange(len(m)) / R
CIBLE, HORS = float(sys.argv[2]), float(sys.argv[3])   # voix au-dessus de la musique (dB) sous chaque réplique ; musique hors répliques (dB)
GV = 10 ** (float(sys.argv[4]) / 20); L = lambda s: 10 * np.log10((s ** 2).mean() + 1e-12); gdb = np.full(len(m), HORS)
for j in J:   # chaque réplique : la musique baisse juste assez pour laisser CIBLE dB d'avance à la voix
    a, b = int(j['debut'] * R), int(j['fin'] * R); bas = min(HORS, L(v[a:b] * GV) - CIBLE - L(m[a:b].mean(1)))
    p = np.interp(t, [j['debut'] - .25, j['debut'] - .04, j['fin'] + .06, j['fin'] + .45], [0, 1, 1, 0]); gdb = np.minimum(gdb, HORS + (bas - HORS) * p * p * (3 - 2 * p))
g = 10 ** (gdb / 20)
x = m * g[:, None] + v[:, None] * GV; c = abs(librosa.resample(x.T, orig_sr=R, target_sr=2 * R)).max(); k = min(1, 10 ** (-1.2 / 20) / c); x *= k
print('crete', round(20*np.log10(c), 2), 'gain final', round(20*np.log10(k), 2))
for j in J:
    a, b = int(j['debut']*R), int(j['fin']*R); f = lambda s: 10*np.log10((s**2).mean()+1e-12)
    print(j['texte'], 'voix/musique', round(f(v[a:b]*GV) - f((m*g[:, None])[a:b].mean(1)), 1), 'dB')
sf.write(sys.argv[5], x, R, subtype='PCM_24')

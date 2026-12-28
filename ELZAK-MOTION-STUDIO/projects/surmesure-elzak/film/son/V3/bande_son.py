# Bande son V3 (28.12.2026) : voix continue Gabriel_V2_1 (posée d'un seul bloc à 0,30 s, chaîne voix des films agence / uber), même morceau (volume seul, aucun arrêt), gestes calés sur le nouveau montage.
import json, subprocess
from outils_son import *
from scipy.ndimage import minimum_filter1d, gaussian_filter1d
I = os.path.dirname(os.path.abspath(__file__)); G = NOTE; O = PUB + 'son-v3/'; T0 = .30
A, V, T, L = Piste(), Piste(), Piste(), Piste()
SALLE, STUDIO, DEHORS = (2.4, 9500), (1.1, 11000), (2.2, 4500)
inv = lambda x: fondu(x[::-1], .05, .008)
# 1 · le cadre rigide, puis le verre
for t, f in ((.98, 96), (1.62, 88), (2.14, 80)): L.pose(grave(.5, f, G['G1']), t, -22, 'le cadre change de forme'); T.pose(clip('332668', hi=900), t, -27, 'choc mat')
T.pose(souffle(.6, 1200, 160, .7, .55), 2.8, -24, 'écrasé en goutte', cale=.42); T.pose(clip('420220', 0, .5, .8), 2.82, -21, 'goutte', rev=SALLE, mel=-7); L.pose(grave(1.4, 92, G['Bb1']), 2.86, -20, 'le verre s’ouvre')
V.pose(tinte(G['Bb4'], 2.6), 2.88, -27, 'verre', -.25, rev=SALLE, mel=-5); A.pose(choeur(['Bb3', 'D4', 'F4'], 8.2, 1., 1.2), 2.8, -31, 'chœur de verres', rev=SALLE, mel=-4)
T.pose(clip('387930', 1.05, 1.62, lo=250), 5.85, -30, 'frappe', .1, rev=STUDIO, mel=-12); T.pose(clip('333575', .12, .3, lo=300, hi=9000), 6.76, -26, 'clic', .3, rev=STUDIO, mel=-12)
for i, t in enumerate((7.0, 7.25, 7.5, 7.75, 8.0, 8.75, 8.95, 9.15, 9.62, 9.82, 10.02)): V.pose(tinte(G[('D5', 'F5', 'Bb5', 'D6', 'F5')[i % 5]], 1., 1.2, i), t, -34, 'bloc de verre', (-.6, .5, -.2, .6, .1)[i % 5], rev=SALLE, mel=-5)
T.pose(souffle(.75, 1400, 140, .62, .6, .1, 0), 10.92, -23, 'tout se range en un point', cale=.5)
# 2 · métiers, tablette
L.pose(grave(.8, 78, G['G1']), 10.97, -19, 'clé'); T.pose(clip('386206', .1, .7, lo=200), 11.02, -23, 'vraie clé à cliquet', rev=STUDIO, mel=-9)
for t, p in ((11.72, -.4), (12.22, .4), (13.05, 0)): T.pose(souffle(.42, 300, 1100, .55, .6, p, -p), t, -27, 'objet suivant', cale=.23)
T.pose(clip('127555', 4.72, 5.2, .92, lo=90, hi=6000), 11.84, -24, 'cuir', .15, rev=STUDIO, mel=-10); T.pose(clip('332112', .1, .7, lo=250), 12.34, -24, 'papier', .1, rev=STUDIO, mel=-10)
T.pose(souffle(1.3, 200, 1500, .42, .6, -.3, .3), 13.1, -25, 'le studio s’ouvre', cale=.5); A.pose(choeur(['G3', 'Bb3', 'D4'], 4.2, .8, 1., .9), 12.9, -31, 'verres', rev=SALLE, mel=-3)
# 3 · recopier, terminé, le fil
T.pose(souffle(.8, 900, 90, .72, .6), 16.86, -24, 'noir', cale=.55)
for i, t in enumerate((17.1, 17.42, 17.7, 17.9, 18.06, 18.2, 18.32, 18.43, 18.53)): T.pose(clip('387930', 1.05 + .06 * (i % 4), 1.2 + .06 * (i % 4), lo=250), t + .02, -28 + i * .3, 'recopier', (-.3, .3)[i % 2], rev=STUDIO, mel=-14)
T.pose(souffle(.4, 900, 200, .7, .5), 18.86, -26, 'tout se referme', cale=.28); L.pose(grave(.9, 84, G['G1']), 18.98, -18, 'TERMINÉ'); V.pose(tinte(G['D5'], 2.2), 19.06, -26, 'anneau fermé', rev=SALLE, mel=-4)
for t, m, p in ((19.88, 'G4', -.6), (20.97, 'Bb4', 0), (22.12, 'D5', .6), (22.32, 'G4', -.6), (22.68, 'Bb4', 0), (22.95, 'D5', .6)): V.pose(tinte(G[m], 1.6), t, -26, 'étape', p, rev=STUDIO, mel=-6)
# 4 · l'atelier
pous = np.zeros(int(2.0 * R)); q = rng.integers(0, len(pous) - 500, 340); pous[q] = rng.uniform(.15, 1, 340) ** 2 * rng.choice([-1, 1], 340); T.pose(np.stack([filt(pous, 1800, 7500), filt(np.roll(pous, 5000), 1800, 7500)], 1), 22.85, -36, 'poussière', rev=STUDIO, mel=-3, env=[(22.8, 0), (23.4, 1), (24.2, .8), (24.9, 0)])
A.pose(boucle('398820', 2.4, lo=50, hi=500), 22.9, -32, 'air chaud', env=[(22.9, 0), (23.5, 1), (24.8, 1), (25.2, 0)]); T.pose(clip('256953', 1.88, 2.7, lo=120), 24.0, -29, 'ciseau sur le bois', .4, rev=STUDIO, mel=-6)
# 5 · Sion, visio, vos locaux
T.pose(souffle(1., 240, 1100, .55, .55), 25.0, -25, 'on plonge sur Sion', cale=.5); L.pose(grave(1.3, 74, G['G1']), 25.05, -20, 'vallée'); A.pose(boucle('407013', 2.4, 1., 12.5, lo=110, hi=1800), 24.8, -33, 'vent', env=[(24.8, 0), (25.3, 1), (26.6, 1), (27.1, 0)])
T.pose(souffle(.5, 1100, 200, .5, .5), 26.95, -27, 'fenêtre', cale=.25); V.pose(tinte(G['D5'], 1.), 27.04, -28, 'appel 1', -.15, rev=STUDIO, mel=-8); V.pose(tinte(G['G5'], 1.2), 27.26, -28, 'appel 2', .15, rev=STUDIO, mel=-8)
T.pose(clip('273466', 3.1, 4.4, .8, lo=70, hi=5000), 27.9, -28, 'vraie porte', -.2, rev=DEHORS, mel=-6); T.pose(souffle(1.4, 220, 800, .5, .55), 28.4, -26, 'on passe la porte', cale=.5); A.pose(boucle('407013', 2., 2., 13., lo=90, hi=1500), 27.8, -32, 'air du dehors', env=[(27.8, 0), (28.3, 1), (29.2, .9), (29.7, 0)])
# 6 · l'IA prépare, vous décidez, Elzak
L.pose(grave(.6, 62, G['G1'], .02), 29.66, -20, 'et l’IA'); T.pose(clip('420220', 0, .5, .75), 30.28, -21, 'goutte', rev=SALLE, mel=-6); L.pose(grave(1., 80, G['G1']), 30.9, -20, 'robot'); V.pose(choeur(['G3', 'D4', 'G4'], 2.4, .9, .4, .9), 30.1, -29, 'le verre se remplit', rev=SALLE, mel=-4)
T.pose(clip('333575', .12, .3, lo=250), 31.58, -21, 'VALIDER', .1, rev=SALLE, mel=-12); T.pose(souffle(.6, 260, 1500, .8, .5), 32.3, -26, 'vers le logo', cale=.5)
L.pose(grave(2., 74, G['G1'], .008), 32.3, -17, 'ELZAK')
for i, (m, p, q) in enumerate((('Bb4', -.35, 32.32), ('D5', .35, 32.52), ('G5', 0, 32.72))): V.pose(tinte(G[m], 3.), q, -25, f'SIGNATURE {i + 1}/3', p, rev=(3., 9500), mel=-4)
A.pose(choeur(['G3', 'D4', 'Bb4'], 6.3, .1, 1.6, .9), 32.3, -32, 'chœur final', rev=SALLE, mel=-3); L.pose(grave(.9, 72, G['G1']), 34.88, -20, 'COMMENTEZ DEVIS'); V.pose(tinte(G['G5'], 2.4), 37.5, -27, 'dernier reflet', rev=SALLE, mel=-3)

# ---- voix : un seul bloc, aucune coupe, aucune vitesse
x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', I + '/../../texte-v2/Gabriel_V2_1.mp3', '-af', 'highpass=f=70,equalizer=f=100:t=q:w=1:g=2,equalizer=f=320:t=q:w=1:g=-2,equalizer=f=4000:t=q:w=1:g=2,equalizer=f=11000:t=q:w=1:g=2,'
    'acompressor=threshold=-26dB:ratio=3:attack=5:release=80:makeup=1', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
N = lambda s: 10 * np.log10((s ** 2).mean() + 1e-12); e = np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, 'same')); parle = e > e.max() * .12; x *= dB(-16.0 - N(x[parle])); v = np.zeros(NB); i = int(T0 * R); v[i:i + len(x)] = x[:NB - i]
act = np.zeros(NB); act[i:i + len(x)] = parle[:NB - i]; act = np.clip(gaussian_filter1d(act, 5000) * 1.6, 0, 1)   # 1 quand il parle
# ---- musique : volume seul, sans jamais s'arrêter ; sous la voix ≈ 7 dB dessous, remonte dans chaque respiration ; le final du morceau (très fort) est contenu
m, r = sf.read(RAC + '/references/ref-1225/musique/musique-reference.wav'); m = librosa.resample(m.T, orig_sr=r, target_sr=R).T; m = np.pad(m, ((0, max(0, NB - len(m))), (0, 0)))[:NB]
env = 10 * np.log10(gaussian_filter1d((m ** 2).mean(1), 12000) + 1e-9); cible = -23.0; g = np.clip(cible - env, -9, 1.5) * act + np.clip(-18.5 - env, -8, 1) * (1 - act); g = gaussian_filter1d(g, 7000)
mus = m * dB(g)[:, None]
P = dict(ambiances=A.b[:NB], verre=V.b[:NB], matieres=T.b[:NB], graves=L.b[:NB]); sons = sum(P.values()) * dB(1.5 - 1.5 * act)[:, None]; t = np.arange(NB) / R; fin = np.interp(t, [0, 37.9, 38.68], [1, 1, 0])[:, None]
def limite(bus, voix):
    pl = dB(-1.6); q = np.ones(NB)
    for _ in range(6):
        X = librosa.resample((bus * q[:, None] + voix).T, orig_sr=R, target_sr=2 * R); X = abs(X).max(0).reshape(-1, 2).max(1)[:NB]
        if X.max() <= dB(-1.3): break
        W = abs(librosa.resample(voix[:, 0], orig_sr=R, target_sr=2 * R)).reshape(-1, 2).max(1)[:NB]; k = np.where(X > pl, np.clip((pl - W) / np.maximum(X - W, 1e-6), .2, 1), 1); q *= gaussian_filter1d(minimum_filter1d(k, 960), 160)
    return bus * q[:, None] + voix
vx = v[:, None]; pic = abs(v).max(); print('crete voix %.1f' % (20 * np.log10(pic))); vx = np.where(abs(vx) > dB(-3), np.sign(vx) * (dB(-3) + (dB(-1.8) - dB(-3)) * np.tanh((abs(vx) - dB(-3)) / (dB(-1.8) - dB(-3)))), vx)
sf.write(O + 'mix_v3_prive.wav', limite((mus + sons) * fin, vx), R, subtype='PCM_24'); sf.write(O + 'mix_v3_sans_musique.wav', limite(sons * fin, vx), R, subtype='PCM_24')
for a in range(0, 38, 2):
    s = slice(a * R, (a + 2) * R); print(f'{a:2d}s voix {N(v[s]):.0f} musique {N(mus[s]):.0f} sons {N(sons[s]):.0f}', end=' | ')
json.dump([dict(t=a, son=b, niveau=c, piste=n) for n, q in (('ambiance', A), ('verre', V), ('matiere', T), ('grave', L)) for a, b, c in q.j], open(I + '/evenements.json', 'w'), ensure_ascii=False, indent=0)

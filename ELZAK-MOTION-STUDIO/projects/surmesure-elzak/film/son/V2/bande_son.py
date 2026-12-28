# Direction sonore V2 (27.12.2026). Voix : prise 1 intacte, mêmes instants, moins de phrases. Musique : même morceau, volume seul. Images : inchangées.
import json, sys, subprocess
from outils_son import *
I = os.path.dirname(os.path.abspath(__file__)); G = NOTE
A, V, T, L = Piste(), Piste(), Piste(), Piste()   # A ambiances · V verre (signature) · T matières et gestes · L poids grave
SALLE, STUDIO, ATELIER, DEHORS = (3.2, 9500), (1.3, 11000), (.7, 5000), (2.4, 4500)
inv = lambda x: fondu(x[::-1], .05, .008)

# 1 · NUIT DE VERRE (0–6,5) : le silence d'un studio, puis on entre dans le verre
A.pose(filt(boucle('398820', 2.2), 60, 900), 0, -44, 'air de studio', env=[(0, 0), (.3, 1), (1.1, 1), (1.5, 0)])
V.pose(inv(reverbe(tinte(G['D5'], 1.6), 1.6)), 1.26, -23, 'verre à l’envers : la lettre se resserre', cale=2.9)
T.pose(clip('420220', 0, .5, .8), 1.22, -20, 'vraie goutte', rev=SALLE, mel=-7)
V.pose(tinte(G['Bb4'], 3), 1.27, -26, 'signature 1/3', -.25, rev=SALLE, mel=-5); L.pose(grave(1.6, 92, G['Bb1']), 1.27, -23, 'la goutte s’ouvre')
A.pose(choeur(['Bb3', 'D4', 'F4'], 6.6, 1.0, 1.4), 1.0, -29, 'chœur de verres frottés', rev=SALLE, mel=-4)
A.pose(souffle(6., 180, 320, .5, .5, dur=.8), .9, -36, 'profondeur sous le verre')
for i, t in enumerate((1.62, 1.78, 1.9, 2.06, 2.3, 3.44, 3.56, 3.7, 3.84, 3.99, 4.12)): V.pose(tinte(G[('D5', 'F5', 'Bb5', 'D6', 'F5')[i % 5]], 1.1, 1.3, i), t, -33 + (i % 3), 'bloc de verre qui se pose', (-.7, .5, -.2, .75, .1)[i % 5], rev=SALLE, mel=-4)
T.pose(clip('387930', 1.05, 1.62, lo=250), 3.1, -29, 'frappe', .1, rev=STUDIO, mel=-12); T.pose(clip('333575', .12, .3, lo=300, hi=9000), 3.93, -25, 'clic', .3, rev=STUDIO, mel=-12)
T.pose(souffle(1.7, 160, 900, .58, .5, -.7, .7), 5.2, -23, 'la caméra traverse le verre', cale=.95, rev=SALLE, mel=-8)
V.pose(pan(frotte(np.geomspace(G['F4'], G['Bb4'], int(1.5 * R)), 1.5, 1, .5, .6), np.linspace(-.7, .7, int(1.5 * R))), 4.7, -28, 'verre qui glisse avec la caméra', rev=SALLE, mel=-4)
T.pose(souffle(.75, 1400, 140, .62, .6, .1, 0), 6.6, -22, 'tout se range en un point', cale=.5)

# 2a · PLATEAU BLANC (6,6–8,6) : mat, proche, tactile ; un métier = une matière
L.pose(grave(.9, 78, G['G1']), 6.62, -18, 'poids de la clé'); T.pose(clip('386206', .1, .75, lo=200), 6.7, -20, 'vraie clé à cliquet', -.1, rev=STUDIO, mel=-9)
for t, p in ((6.6, .4), (7.09, -.4), (7.58, .4), (8.26, 0)): T.pose(souffle(.42, 300, 1100, .55, .6, p, -p), t, -27, 'l’objet entre', cale=.23)
T.pose(clip('127555', 4.72, 5.3, .92, lo=90, hi=6000), 7.17, -21, 'vrai cuir du fauteuil', .15, rev=STUDIO, mel=-10); T.pose(clip('332668', hi=700), 7.12, -24, 'il se pose')
T.pose(clip('332112', .1, .75, lo=250), 7.66, -20, 'vrai papier du carnet', .1, rev=STUDIO, mel=-10)
V.pose(tinte(G['G4'], 1.8), 8.3, -27, 'la tablette', rev=STUDIO, mel=-6)

# 2b · ATELIER (8,3–11,2) : chaud, boisé, habité
A.pose(boucle('402557', 4.2, 1.5, 15, lo=90, hi=1300), 8.2, -30, 'scie au loin', -.45, rev=ATELIER, mel=-2, env=[(8.2, 0), (9.3, 1), (10.7, 1), (11.3, 0)])
A.pose(boucle('398820', 4.4, lo=50, hi=500), 8.1, -31, 'air chaud de l’atelier', env=[(8.1, 0), (9.2, 1), (10.9, 1), (11.35, 0)])
for t, a, b, p in ((9.12, 1.88, 2.7, .5), (10.1, 3.8, 4.6, -.35)): T.pose(clip('256953', a, b, lo=120), t, -25, 'ciseau sur le bois', p, rev=ATELIER, mel=-6)
pous = np.zeros(int(2.6 * R)); q = rng.integers(0, len(pous) - 500, 420); pous[q] = rng.uniform(.15, 1, 420) ** 2 * rng.choice([-1, 1], 420); T.pose(np.stack([filt(pous, 1800, 7500), filt(np.roll(pous, 5000), 1800, 7500)], 1), 8.62, -37, 'la poussière se rassemble', rev=ATELIER, mel=-3, env=[(8.6, 0), (9.6, 1), (10.4, .8), (11.2, 0)])
A.pose(choeur(['G3', 'D4'], 3.6, 1.2, .8, .5), 8.3, -33, 'verre grave, fil conducteur')
T.pose(souffle(1.0, 900, 90, .72, .6), 11.16, -22, 'le noir aspire l’atelier', cale=.72); L.pose(grave(1.3, 70, G['G1']), 11.2, -18, 'noir')

# 2c · L'ANNEAU (11,2–15,5) : vide, orbite
n = int(1.0 * R); V.pose(pan(frotte(np.geomspace(G['G3'], G['G4'], n), 1., 2, .12, .25), np.sin(np.linspace(0, 2 * np.pi, n)) * .8), 11.84, -23, 'l’anneau se ferme : le verre monte', rev=SALLE, mel=-4)
V.pose(tinte(G['D5'], 2.6), 12.58, -24, 'anneau fermé', rev=SALLE, mel=-4)
n = int(3.4 * R); w = np.arange(n) / R; tour = np.sin(2 * np.pi * w / 2.4); V.pose(pan(sum(frotte(G[k], 3.4, i, .7, .9) for i, k in enumerate(('G3', 'D4', 'G4'))) * (.62 + .38 * np.cos(2 * np.pi * w / .8)), tour * .85), 12.6, -25, 'il tourne autour de toi', rev=SALLE, mel=-5)
A.pose(souffle(4.6, 90, 130, .5, .5, dur=.7), 11.3, -33, 'grand vide'); T.pose(souffle(.6, 700, 260, .4, .55, 0, 0), 13.0, -28, 'les lettres partent', cale=.24)
T.pose(souffle(.9, 260, 900, .5, .5, .1, -.8), 15.4, -27, 'l’anneau rejoint le fil', cale=.45)

# 2d · LE FIL (15,4–18,5) : précision, tension, puis la mélodie s'enchaîne seule
A.pose(boucle('408741', 3.4, .3, 9.3, lo=500, hi=5000), 15.4, -40, 'petite mécanique', .3, env=[(15.4, 0), (15.9, 1), (17.2, 1), (17.24, 0)])
k = np.interp(np.arange(int(1.42 * R)) / R + 15.78, [15.8, 16.2, 16.42, 16.8, 16.95, 17.18], [0, .85, 1, 1.95, 2.05, 3]); V.pose(pan(frotte(G['G3'] * 2 ** (k * 4 / 12), 1.42, 3, .15, .012), k / 3 * 1.2 - .6), 15.78, -27, 'le fil se tend', rev=STUDIO, mel=-9)
for t, m, p in ((16.42, 'G4', -.2), (16.82, 'Bb4', .2)): V.pose(tinte(G[m], 1.2), t, -25, 'étape', p, rev=STUDIO, mel=-7)
T.pose(clip('333575', .12, .3, lo=250), 17.2, -20, '« là » : clic net', .5, rev=STUDIO, mel=-14); L.pose(grave(.6, 84, G['G2'] / 2), 17.2, -21, '« là »')
for t, m, p in ((17.52, 'G4', -.7), (17.82, 'Bb4', -.25), (18.12, 'D5', .25), (18.42, 'G5', .7)): V.pose(tinte(G[m], 2.4), t, -21, 'tout s’enchaîne seul', p, rev=SALLE, mel=-5)

# 2e · APESANTEUR (18,5–22,9) : 5 secondes sans un mot, de l'air et des matières
T.pose(souffle(1.4, 200, 1500, .42, .6, -.3, .3), 18.62, -23, 'le studio s’ouvre', cale=.5); L.pose(grave(2., 64, G['G1'], .05), 18.6, -19, 'souffle grave')
A.pose(choeur(['G3', 'Bb3', 'D4', 'F4'], 5.2, 1.0, 1.2, .9), 18.3, -26, 'chœur de verres, large', rev=SALLE, mel=-2); A.pose(boucle('400992', 5., 1., 9., lo=150, hi=2600), 18.3, -36, 'air', env=[(18.3, 0), (19.3, 1), (22.2, 1), (23.0, 0)])
for i, t, a, b, h, p, m, nm in (('127555', 19.15, .95, 1.9, .8, -.8, -29, 'cuir qui flotte'), ('386203', 19.95, .02, .45, .7, .75, -31, 'acier au loin'), ('408741', 20.4, .4, 2.6, .8, .7, -31, 'réveil'), ('332112', 21.05, 1.35, 2.1, .85, -.75, -29, 'pages au ralenti'), ('386206', 21.75, .1, .6, .6, -.3, -32, 'clé')): T.pose(clip(i, a, b, h, lo=150, hi=5000, fa=.05, fb=.2), t, m, nm, p, rev=SALLE, mel=0)
T.pose(souffle(.9, 1300, 160, .6, .55), 22.75, -25, 'on entre dans l’écran', cale=.5)

# 3a · VU DU CIEL (23,1–27,2) : altitude, une ville = une couleur
for i in range(5): T.pose(clip('332112', .12, .42, 1.15 + i * .05, lo=500), 23.16 + i * .055, -27, 'photo posée', (-.8, -.4, 0, .4, .8)[i], rev=STUDIO, mel=-10)
T.pose(souffle(1.0, 240, 1100, .55, .55), 24.12, -26, 'on plonge', cale=.5)
A.pose(boucle('407013', 4.6, 1., 12.5, lo=110, hi=1800), 23.7, -30, 'vent d’altitude', env=[(23.7, 0), (24.3, 1), (26.9, 1), (27.3, 0)])
for t, p in ((25.29, -.6), (25.78, .6), (26.27, -.6), (26.76, .6)): T.pose(souffle(.55, 380, 1300, .5, .5, p, -p), t, -25, 'ville suivante', cale=.3)
T.pose(clip('316579', .2, 1.2, .85, hi=5000), 25.33, -28, 'Lausanne : le lac', .3, rev=DEHORS, mel=-4); T.pose(boucle('138277', 1., 3.4, 5.4, lo=120), 25.8, -29, 'Genève : la ville', -.2, env=[(25.8, 0), (26, 1), (26.3, 0)])
T.pose(clip('426217', 1.55, 3.4, hi=4000), 26.3, -29, 'Fribourg : une cloche', .3, rev=DEHORS, mel=-3, env=[(26.2, 1), (27., .4), (28., 0)]); T.pose(clip('389742', .6, 1.3, hi=7000), 26.85, -33, 'Neuchâtel : le bord du lac', -.5, rev=DEHORS, mel=-2)

# 3b · VISIO puis VALÈRE (27,2–30,5) : une pièce fermée, puis l'air du dehors
T.pose(souffle(.5, 1100, 200, .5, .5), 27.24, -26, 'la vue se range dans la fenêtre', cale=.25); V.pose(tinte(G['D5'], 1.2), 27.4, -25, 'l’appel : note 1', -.15, rev=STUDIO, mel=-8); V.pose(tinte(G['G5'], 1.6), 27.64, -25, 'l’appel : note 2', .15, rev=STUDIO, mel=-8)
A.pose(filt(boucle('398820', 1.9), 90, 700), 27.2, -40, 'pièce calme', env=[(27.2, 0), (27.5, 1), (28.5, 1), (28.8, 0)])
T.pose(clip('273466', 3.1, 4.5, .8, lo=70, hi=5000), 28.62, -25, 'vraie vieille porte', -.2, rev=DEHORS, mel=-6); L.pose(clip('213392', .8, 1.8, .85, hi=300), 28.78, -20, 'bois lourd')
T.pose(souffle(1.5, 220, 800, .5, .55), 29.05, -24, 'on passe la porte', cale=.5)
A.pose(boucle('407013', 3.2, 2., 13., lo=90, hi=1500), 28.6, -29, 'vent sur la colline', env=[(28.6, 0), (29.1, 1), (30.2, .9), (30.8, 0)])
A.pose(clip('393655', .3, 3., .95, lo=1200, hi=7000), 28.95, -36, 'oiseaux du soir', .6, rev=DEHORS, mel=0); T.pose(clip('426217', 4.7, 7.6, .84, hi=2600), 29.5, -29, 'cloche au loin, le jour tombe', -.4, rev=(3.5, 2800), mel=0, env=[(29.4, 1), (30.6, .7), (31.6, 0)])

# 3c · LE POINT (30,5–33) : presque rien. Un battement.
for i, t in enumerate((30.86, 31.91, 32.96)): L.pose(grave(.5, 62, G['G1'], .02), t, (-21, -20, -18)[i], 'le point bat'); L.pose(grave(.35, 54, G['G1'], .02), t + .17, -27, 'écho du battement')
T.pose(clip('387930', 1.05, 1.58, lo=250), 32.36, -30, 'frappe', rev=SALLE, mel=-10); T.pose(clip('333575', .12, .3, lo=250), 33.05, -22, 'clic', .1, rev=SALLE, mel=-10)

# 3d · LE VERRE REVIENT, PUIS ELZAK (33–38,7)
V.pose(choeur(['G3', 'D4', 'G4', 'Bb4'], 2.2, 1.45, .35, .9), 33.05, -24, 'le verre se remplit', rev=SALLE, mel=-4)
T.pose(clip('420220', 0, .5, .75), 33.86, -19, 'la goutte devient le robot', rev=SALLE, mel=-6); L.pose(grave(1.2, 80, G['G1']), 33.88, -18, 'robot')
V.pose(inv(reverbe(tinte(G['G5'], 1.4), 1.2)), 34.74, -26, 'aspiration avant le logo', cale=2.3)
L.pose(grave(2.4, 74, G['G1'], .008), 34.75, -23, 'ELZAK : poids')
V.pose(tinte(G['G4'], 2.), 34.75, -29, 'le logo touche le verre', rev=SALLE, mel=-4)
for i, (m, p, q) in enumerate((('Bb4', -.35, 35.41), ('D5', .35, 35.65), ('G5', 0, 35.9))): V.pose(tinte(G[m], 3.4), q, (-22, -22, -21)[i], f'SIGNATURE {i + 1}/3 : le verre répond à « Elzak »', p, rev=(3.6, 9500), mel=-4)
V.pose(clip('415136', 0, 5., G['G4'] / 518., hi=3000), 34.75, -34, 'bol chantant', rev=SALLE, mel=-6, env=[(34.7, .6), (35.3, .7), (35.6, 1.3), (36.5, .3), (39, 0)])
A.pose(choeur(['G3', 'D4', 'Bb4'], 3.9, .1, 2., .9), 34.75, -30, 'chœur qui se pose', rev=SALLE, mel=-3, env=[(34.7, .5), (35.35, .6), (35.7, 1), (36.45, .2), (36.86, .12), (36.95, .8), (38.4, 0)])
L.pose(grave(1.4, 66, G['G1']), 36.88, -23, 'accord final'); V.pose(tinte(G['G5'], 2.), 36.9, -24, 'dernier reflet', rev=SALLE, mel=-4)

# ---- voix : mêmes extraits, mêmes instants, gain fixe +1,8 dB (+2,7 avant) ; seules les phrases déjà écrites à l'écran sont retirées
J = json.load(open(I + '/../repliques.json')); GARDE = ('Un logiciel standard ?', 'Non. Le mien.', 'Maintenant, automatise.', 'Encore un peu… là.', 'Partout en Suisse romande.', 'Surprends-moi.', 'Elzak.')
v0, _ = sf.read(PUB + 'voix_placee.wav'); v0 = np.pad(v0, (0, NB))[:NB]; v = np.zeros(NB); K = []
for i, j in enumerate(J):
    if j['texte'] not in GARDE: continue
    a = 0 if not i else (J[i - 1]['fin'] + j['debut']) / 2; b = (j['fin'] + J[i + 1]['debut']) / 2 if i + 1 < len(J) else DUREE; v[int(a * R):int(b * R)] = v0[int(a * R):int(b * R)]; K.append(j)
v *= dB(1.8)
# ---- musique : volume seul. +2,8 dB partout ; sous la voix une inflexion lente (avant : jusqu'à 7 dB, 10 fois)
m, r = sf.read(RAC + '/references/ref-1225/musique/musique-reference.wav'); m = librosa.resample(m.T, orig_sr=r, target_sr=R).T; m = np.pad(m, ((0, max(0, NB - len(m))), (0, 0)))[:NB]
BL = []
for j in K:
    if BL and j['debut'] - BL[-1][1] < 1: BL[-1][1] = j['fin']
    else: BL.append([j['debut'], j['fin']])
GM = -1.5; N = lambda s: 10 * np.log10((s ** 2).mean() + 1e-12); t = np.arange(NB) / R; c = np.zeros(NB)
for a, b in BL:   # inflexion lente, juste ce qu'il faut pour 4,5 dB d'avance à la voix : jamais moins de 1,5 ni plus de 4,5 dB
    q = [k for k in K if a <= k['debut'] < b]; D = max(4.5 - N(v[int(k['debut'] * R):int(k['fin'] * R)]) + N(m[int(k['debut'] * R):int(k['fin'] * R)].mean(1)) + GM for k in q); D = min(4.8, max(1.5, D)); print('creux %.1f dB a %.1f s' % (D, a))
    p = np.interp(t, [a - .6, a + .02, b - .05, b + 1.], [0, 1, 1, 0]); c = np.maximum(c, D * p * p * (3 - 2 * p))
mus = m * dB(GM - c)[:, None]
P = dict(ambiances=A.b[:NB], verre=V.b[:NB], matieres=T.b[:NB], graves=L.b[:NB]); REG = dict(ambiances=float(os.environ.get('GA', 3)), verre=float(os.environ.get('GV', 1.5)), matieres=float(os.environ.get('GT', 1)), graves=float(os.environ.get('GL', .5)))
sons = sum(P[k] * dB(REG[k]) for k in P); fin = np.interp(t, [0, 36.12, 36.55, 36.84, 36.9, 38.35, 38.69], [1, 1, .06, .06, 1, 1, 0])[:, None]; sons = sons * fin * dB(-2.5 * np.interp(t, [34.8, 34.95, 35.3, 35.4], [0, 1, 1, 0]) - 2 * np.clip(c / 3, 0, 1))[:, None]
g = 1.0; bus = (mus + sons) * g; voix = v[:, None] * g; x = bus + voix; cr = abs(x).max()
# crêtes : on baisse un instant le volume de musique + sons (jamais la voix) pour rester sous -1,4 dB
from scipy.ndimage import minimum_filter1d, gaussian_filter1d
pl = dB(-1.6); q = np.ones(NB)
for _ in range(6):
    X = librosa.resample((bus * q[:, None] + voix).T, orig_sr=R, target_sr=2 * R); X = abs(X).max(0).reshape(-1, 2).max(1)[:NB]; W = librosa.resample(voix[:, 0], orig_sr=R, target_sr=2 * R); W = abs(W).reshape(-1, 2).max(1)[:NB]
    if X.max() <= dB(-1.3): break
    k = np.where(X > pl, np.clip((pl - W) / np.maximum(X - W, 1e-6), .3, 1), 1); q = q * gaussian_filter1d(minimum_filter1d(k, 960), 160)
x = bus * q[:, None] + voix; print('baisse max sur les cretes %.1f dB, duree %.2f s' % (20 * np.log10(q.min()), (q < .97).mean() * DUREE), 'crete %.2f' % (20 * np.log10(abs(librosa.resample(x.T, orig_sr=R, target_sr=2 * R)).max())))
O = PUB + 'son-v2/'; sf.write(O + 'mix_v2_prive.wav', x, R, subtype='PCM_24'); sf.write(O + 'sons_seuls.wav', sons * g, R, subtype='PCM_24'); sf.write(O + 'mix_v2_sans_musique.wav', (sons + v[:, None]) * g, R, subtype='PCM_24')
for k in P: sf.write(O + f'piste_{k}.wav', P[k] * dB(REG[k]) * g, R, subtype='PCM_24')
y = abs(x).max(1); print('sommets', [(round(i / 10, 1), round(20 * np.log10(y[i * 4800:(i + 1) * 4800].max()), 1)) for i in np.argsort([-y[i * 4800:(i + 1) * 4800].max() for i in range(387)])[:12]]); print('crete %.1f gain %.1f' % (20 * np.log10(cr), 20 * np.log10(g)), 'evenements', sum(len(q.j) for q in (A, V, T, L)))
for j in K: a, b = int(j['debut'] * R), int(j['fin'] * R); print(j['texte'], 'voix/musique %.1f  voix/sons %.1f' % (N(v[a:b]) - N(mus[a:b].mean(1)), N(v[a:b]) - N(sons[a:b].mean(1))))
for a, b, nm in ((0, 1.2, 'blanc'), (1.3, 6.5, 'verre'), (6.6, 8.3, 'plateau'), (8.6, 11.1, 'atelier'), (11.3, 15.4, 'anneau'), (15.5, 18.5, 'fil'), (18.6, 22.8, 'apesanteur'), (23.1, 27.2, 'ciel'), (27.3, 28.6, 'visio'), (28.7, 30.5, 'valere'), (30.6, 33, 'point'), (33.1, 34.7, 'montee'), (34.75, 36.4, 'logo'), (36.85, 38.3, 'fin')):
    s = slice(int(a * R), int(b * R)); print(f'{nm:11s} musique {N(mus[s]):.1f} sons {N(sons[s]):.1f} |', ' '.join(f'{k[:3]} {N(P[k][s]):.0f}' for k in P))
json.dump([dict(t=a, son=b, niveau=c, piste=n) for n, q in (('ambiance', A), ('verre', V), ('matiere', T), ('grave', L)) for a, b, c in q.j], open(I + '/evenements.json', 'w'), ensure_ascii=False, indent=0)
np.save(O + 'gain_musique.npy', (20 * np.log10(g * q) + GM - c)[::480]); json.dump(K, open(I + '/repliques_v2.json', 'w'), ensure_ascii=False, indent=1); print('voix %.1f s -> %.1f s' % (sum(j['fin'] - j['debut'] for j in J), sum(j['fin'] - j['debut'] for j in K)))

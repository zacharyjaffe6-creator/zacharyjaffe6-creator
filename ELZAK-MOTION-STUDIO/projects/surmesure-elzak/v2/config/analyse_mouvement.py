# Lit mesures_*.json (controle_cinema.py) → chiffres lisibles + graphique. Usage : python3 analyse_mouvement.py mesures.json graphique.png
import json, sys, numpy as np
R = json.load(open(sys.argv[1])); T = [np.array(t) for t in R['tuiles']]; n = len(R['cam'])
def d(a): return np.linalg.norm(np.diff(a, axis=0), axis=1)
W = [np.array(t) for t in R['monde']]
for L, (a, b) in enumerate(R['TR'], 1):
    for i in range(1, 5):
        s = a + i * R['DEC'] - 1; v = d(W[i][s:s + (b - a) + 6]); p = int(v.argmax()); tot = v.sum()
        seuil = v.max() * 0.1; act = np.where(v > seuil)[0]; acc = np.diff(v)
        print(f'geste {L} bloc {i}: montée {p - act[0] + 1} im., descente {act[-1] - p} im., rapport {(act[-1]-p)/max(1,p-act[0]+1):.1f}, inversions de vitesse {int(((acc[1:]*acc[:-1])<0).sum())}, accél. max / vitesse max {abs(acc).max()/v.max():.2f}')
c = np.array(R['cam']); vc = d(c); ac = np.abs(np.diff(vc)); print(f'caméra : vitesse min {vc.min():.3f} max {vc.max():.3f}, à-coup max {ac.max():.4f} ({ac.max()/vc.max()*100:.0f} % du pic) image {ac.argmax()+2}')
print('caméra vitesse toutes 10 im. :', np.round(vc[::10], 3).tolist())
fo = np.array(R['foyer']); print('foyer : saut max/image', round(np.abs(np.diff(fo)).max(), 3)); D = np.array(R['dof'])
for f in (10, 60, 86, 110, 130, 165, 178): print('flou (px) image', f, np.round(D[f - 1], 1).tolist())
P = np.array(R['plaque']); larg = P[:, 1] - P[:, 0]; print('largeur plaque / cadre : ', {f: round(float(larg[f - 1]), 2) for f in (10, 40, 70, 110, 150, 178)}, 'marge mini', round(float(np.minimum.reduce([P[:, 0], 1 - P[:, 1], P[:, 2], 1 - P[:, 3]]).min()), 3), 'image', int(np.minimum.reduce([P[:, 0], 1 - P[:, 1], P[:, 2], 1 - P[:, 3]]).argmin()) + 1)

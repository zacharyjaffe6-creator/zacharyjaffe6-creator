# Rétro-projette sur la page les centres d'éléments lus sur la grille (image redressée 1280x720) avec la caméra mesurée.
import json, numpy as np
from scipy.spatial.transform import Rotation as Rot
T = json.load(open('references/ordi-elzak/traj2.json')); f = T['f']; W, Hh = 1280, 720
def bp(t, x, y):
    u, v, d, p, yw, r = T['Q'][t]; R = Rot.from_euler('ZYX', [r, yw, p], degrees=True).as_matrix(); C = np.array([u, v, 0.]) - d * (R.T @ [0, 0, 1.])
    ray = np.array([(x - W / 2) / f, (y - Hh / 2) / f, 1]) @ R; P = C + (-C[2] / ray[2]) * ray; return P[:2]
L = [('hero_titre', 18, 640, 420), ('hero_haut_dalle', 18, 640, 290), ('hero_bas_dalle', 18, 640, 660),
     ('focus_titre', 46, 200, 320), ('focus_cartes', 46, 640, 470), ('focus_carte_droite', 46, 1150, 470),
     ('cat_titre', 72, 636, 340), ('cat_pilule', 72, 640, 420), ('feat_titre', 94, 310, 270), ('feat_cartes', 94, 1000, 420),
     ('why_titre', 104, 640, 430), ('why_citation', 112, 630, 300), ('tools_titre', 126, 650, 420), ('faq_titre', 146, 160, 440),
     ('faq_questions', 146, 540, 450), ('prix_titre', 176, 640, 250), ('prix_carte', 176, 640, 460), ('prix_0', 184, 220, 170),
     ('prix_100', 184, 900, 140), ('pret_titre', 206, 640, 340), ('plume', 206, 640, 580)]
res = {}
for n, t, x, y in L:
    X, Y = bp(t, x, y); res[n] = [round(X), round(Y)]; print(f'{n:20s} image {t:3d} -> page X {X:6.0f} Y {Y:6.0f}')
json.dump(res, open('projects/ordi-elzak/mesures/positions_page.json', 'w'), indent=1)

# Largeur sur la page (unités) des éléments de la réf. : bords gauche/droite lus sur la grille, rétro-projetés avec la caméra mesurée.
import json, numpy as np
from scipy.spatial.transform import Rotation as Rot
T = json.load(open('references/ordi-elzak/traj2.json')); f = T['f']
def bp(t, x, y):
    u, v, d, p, yw, r = T['Q'][t]; R = Rot.from_euler('ZYX', [r, yw, p], degrees=True).as_matrix(); C = np.array([u, v, 0.]) - d * (R.T @ [0, 0, 1.])
    ray = np.array([(x - 640) / f, (y - 360) / f, 1]) @ R; P = C + (-C[2] / ray[2]) * ray; return P[:2]
L = [('cat_titre', 72, 410, 856, 340), ('why_titre', 104, 400, 890, 430), ('tools_titre', 126, 370, 930, 420), ('faq_titre_min', 146, 10, 350, 440),
     ('prix_titre', 176, 456, 820, 250), ('prix_carte', 176, 360, 900, 520), ('prix_0_barre', 184, 160, 430, 170), ('pret_titre', 206, 480, 800, 340),
     ('plume_mot', 206, 120, 1180, 580), ('plume_dalle_min', 206, 0, 1280, 580), ('feat_titre', 94, 140, 480, 270), ('feat_cartes', 94, 660, 1240, 420),
     ('focus_titre', 46, 60, 300, 330), ('focus_carte_milieu', 46, 410, 850, 470), ('hero_titre_300', 300, 410, 860, 160), ('hero_dalle_300', 300, 130, 1130, 300)]
out = {}
for n, t, xa, xb, y in L:
    a, b = bp(t, xa, y), bp(t, xb, y); w = float(np.linalg.norm(b - a)); out[n] = round(w)
    print(f'{n:20s} image {t:3d} largeur page {w:6.0f} u')
json.dump(out, open('projects/ordi-elzak/mesures/tailles_page.json', 'w'), indent=1)

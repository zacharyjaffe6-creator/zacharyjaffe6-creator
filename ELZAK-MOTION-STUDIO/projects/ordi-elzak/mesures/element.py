# Suit un élément sombre (texte) dans une zone de l'image redressée et rétro-projette son centre sur le plan de la page
# avec la caméra mesurée -> position page (X,Y) par image. Usage : element.py traj.json t0 t1 y0 y1 [x0 x1] [seuil]
import sys, json, cv2, numpy as np
from scipy.spatial.transform import Rotation as Rot
T = json.load(open(sys.argv[1])); f = T['f']; W, Hh = 1280, 720
t0, t1, y0, y1 = map(int, sys.argv[2:6]); x0, x1 = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (0, 1280)
seuil = int(sys.argv[8]) if len(sys.argv) > 8 else 80
def cam(q):
    u, v, d, p, y, r = q; R = Rot.from_euler('ZYX', [r, y, p], degrees=True).as_matrix(); fw = R.T @ [0, 0, 1.]
    return R, np.array([u, v, 0.]) - d * fw
for t in range(t0, t1 + 1):
    im = cv2.imread(f'references/ordi-elzak/plat/{t+1:04d}.jpg', 0)
    m = np.zeros_like(im, bool); m[y0:y1, x0:x1] = im[y0:y1, x0:x1] < seuil
    m[60:460, 880:] = False
    ys, xs = np.nonzero(m)
    if len(xs) < 50: print(t, '-'); continue
    sx, sy = xs.mean(), ys.mean(); wdt = np.percentile(xs, 97) - np.percentile(xs, 3)
    R, C = cam(T['Q'][t]); ray = np.array([(sx - W / 2) / f, (sy - Hh / 2) / f, 1]) @ R
    P = C + (-C[2] / ray[2]) * ray
    def bp(x, y):
        r_ = np.array([(x - W / 2) / f, (y - Hh / 2) / f, 1]) @ R; return C + (-C[2] / r_[2]) * r_
    xl, xr = np.percentile(xs, 3), np.percentile(xs, 97)
    pw = np.linalg.norm(bp(xr, sy)[:2] - bp(xl, sy)[:2])
    print(t, f'larg. page {pw:.0f}', f'écran ({sx:.0f},{sy:.0f}) largeur {wdt:.0f} px  -> page X {P[0]:.0f} Y {P[1]:.0f}')

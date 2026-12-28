# Logo (pomme) et mot « Widgets » : boîte du logo, bord gauche/droit du mot visible, gris moyen, images 20 -> 146.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(20, 147):
    im = cv2.imread(fs[i]).astype(int); g = im.max(2)
    # logo : composant très sombre (< 40) de taille 40..140 près du centre-gauche
    m = (g < 60).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    logo = None
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if 30 < w < 130 and 30 < h < 145 and 150 < x < 560 and 330 < y < 560 and a > 600:
            v = float(im[lab == k].mean())
            if v < 60 and (logo is None or a > logo[4]): logo = [int(x), int(y), int(w), int(h), int(a), round(v, 1)]
    r = dict(i=i, t=round(i/60, 4), logo=logo)
    # mot : bande y 440..540 à droite du logo, pixels plus sombres que 170 (texte gris -> noir)
    x0 = (logo[0] + logo[2] + 4) if logo else 300
    band = g[430:545, x0:790] < 170
    cols = np.nonzero(band.sum(0) > 2)[0]
    rows = np.nonzero(band.sum(1) > 2)[0]
    if len(cols) > 5:
        r['mot'] = [int(x0 + cols.min()), int(x0 + cols.max()), int(430 + rows.min()), int(430 + rows.max()),
                    round(float(g[430:545, x0:790][band].mean()), 1)]
    out.append(r); print(r)
json.dump(out, open('logo_texte.json', 'w'))

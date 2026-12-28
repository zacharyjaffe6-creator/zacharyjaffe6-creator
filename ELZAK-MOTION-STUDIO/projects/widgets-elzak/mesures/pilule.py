# Mot -> pilule (images 128 -> 147) : étendue réelle (sans coupure à 790 : icônes = blanc, la pilule = gris foncé).
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png')); L = {r['i']: r for r in json.load(open('logo_texte.json'))}
out = []
for i in range(128, 147):
    im = cv2.imread(fs[i]).astype(int); g = im.max(2)
    lg = L[i]['logo']; x0 = (lg[0] + lg[2] + 6) if lg else 330
    band = (g[425:550, x0:960] < 175)
    cols = np.nonzero(band.sum(0) > 12)[0]; rows = np.nonzero(band.sum(1) > 12)[0]
    r = dict(i=i)
    if len(cols): r['p'] = [int(x0 + cols.min()), int(x0 + cols.max()), int(425 + rows.min()), int(425 + rows.max()), round(float(g[425:550, x0:960][band].mean()), 1)]
    out.append(r); print(r)
json.dump(out, open('pilule.json', 'w'))

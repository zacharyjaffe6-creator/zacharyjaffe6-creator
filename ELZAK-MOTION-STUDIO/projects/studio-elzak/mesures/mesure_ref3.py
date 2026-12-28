# Mesure v3 (panneaux + mots + fin) : fractions navy/blanc, bords des panneaux (colonne/ligne > 50 %), boîte du texte clair sur
# navy et du texte sombre sur blanc, flou horizontal du texte (largeur de transition). Repère réf. 1080x608, 30 i/s.
import numpy as np, json, glob, sys
from PIL import Image
F = sorted(glob.glob(sys.argv[1] + '/*.png')); n0, n1 = int(sys.argv[2]), int(sys.argv[3])
res = []
for i in range(n0, n1):
    a = np.asarray(Image.open(F[i]).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; lum = a @ np.array([.299, .587, .114], np.float32)
    H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
    navy = (b > 70) & (b - r > 50) & (b - g > 50) & (lum < 90)
    blanc = lum > 235
    wm = (xx > 560) & (yy < 300)  # icône + pseudo du tiers exclus
    d = {'i': i, 'navy': round(float(navy.mean()), 3), 'blanc': round(float(blanc.mean()), 3), 'coin': [int(v) for v in a[300, 20]]}
    for nom, m in [('navy', navy), ('blanc', blanc)]:
        col = m.mean(0); row = m.mean(1)
        if 0.02 < m.mean() < 0.98:
            cx = np.nonzero(col > 0.5)[0]; ry = np.nonzero(row > 0.5)[0]
            d[nom + '_x'] = [int(cx.min()), int(cx.max())] if len(cx) else None
            d[nom + '_y'] = [int(ry.min()), int(ry.max())] if len(ry) else None
    # texte : pixels très clairs entourés de navy, ou très sombres sur blanc (hors filigrane)
    for nom, m in [('txt_clair', (lum > 200) & ~wm), ('txt_sombre', (lum < 70) & ~wm)]:
        # ne garder que les zones où le fond est de l'autre couleur
        if nom == 'txt_clair': fond = navy
        else: fond = blanc
        from scipy import ndimage as ndi
        prox = ndi.uniform_filter(fond.astype(np.float32), 25) > 0.35
        mm = m & prox
        if 30 < mm.sum() < 60000:
            ys, xs = np.nonzero(mm)
            d[nom] = [int(np.percentile(xs, 1)), int(np.percentile(xs, 99)), int(np.percentile(ys, 1)), int(np.percentile(ys, 99)), int(mm.sum())]
    res.append(d)
json.dump(res, open(f'mesures3_{n0}_{n1}.json', 'w'))
for d in res:
    print(d['i'], 'N', d['navy'], d.get('navy_x'), d.get('navy_y'), 'B', d['blanc'], d.get('blanc_x'), d.get('blanc_y'), 'Tc', d.get('txt_clair'), 'Ts', d.get('txt_sombre'), d['coin'])

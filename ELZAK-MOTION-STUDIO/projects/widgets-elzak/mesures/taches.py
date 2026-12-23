# Taches de couleur du fond (vert, bleu, rouge) : pour chaque image 262 -> 545, aire et centre par quart (haut-gauche, haut-droit, bas-gauche, bas-droit).
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(262, 546):
    im = cv2.small = cv2.resize(cv2.imread(fs[i]), (240, 240), interpolation=cv2.INTER_AREA).astype(int)
    B, G, Rr = im[..., 0], im[..., 1], im[..., 2]
    ms = {'vert': (G > 225) & (Rr < 225) & (B < 200), 'bleu': (B > 215) & (Rr < 190) & (G < 225),
          'rouge': (Rr > 225) & (G < 140), 'rose': (Rr > 235) & (G >= 140) & (G < 215) & (B > G)}
    r = dict(i=i)
    for k, m in ms.items():
        m[:, 200:] = False
        q = []
        for (y0, y1, x0, x1) in [(0, 120, 0, 100), (0, 120, 100, 200), (120, 240, 0, 100), (120, 240, 100, 200)]:
            mm = m[y0:y1, x0:x1]; a = int(mm.sum())
            if a > 15:
                ys, xs = np.nonzero(mm); q.append([a * 16, round(float((xs.mean() + x0) * 4), 0), round(float((ys.mean() + y0) * 4), 0)])
            else: q.append(None)
        r[k] = q
    out.append(r)
json.dump(out, open('taches.json', 'w'))
for r in out[::8]:
    print(r['i'], {k: [x if x is None else [x[0] // 100, int(x[1]), int(x[2])] for x in r[k]] for k in ('vert', 'bleu', 'rouge')})

# Images 540 -> 642 : luminance du fond ; texte bleu final (étendue, intensité) ; particules.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(540, 643):
    im = cv2.imread(fs[i]).astype(int); B, G, Rr = im[..., 0], im[..., 1], im[..., 2]
    bleu = ((B - Rr) > 60) & (B > 90); bleu[:, 790:] = False
    r = dict(i=i, t=round(i/60, 4), fond=[int(v) for v in np.median(im[20:120, 20:300].reshape(-1, 3), 0)[::-1]])
    if bleu.sum() > 30:
        ys, xs = np.nonzero(bleu); fort = ((B - Rr) > 150)[:, :790]
        r['bleu'] = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), int(bleu.sum()), int(fort.sum())]
        r['couleur'] = [int(v) for v in im[bleu & ((B - Rr) > 150)].mean(0)[::-1]] if fort.sum() > 10 else None
    out.append(r)
json.dump(out, open('texte_fin.json', 'w'))
for r in out: print(r)

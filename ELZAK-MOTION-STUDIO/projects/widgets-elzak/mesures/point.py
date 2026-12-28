# Images 116 -> 180 : logo -> disque noir -> point rouge + particules ; texte -> pilule grise. Mesures de forme et de couleur.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(116, 181):
    im = cv2.imread(fs[i]).astype(int); B, G, Rr = im[..., 0], im[..., 1], im[..., 2]
    im8 = im[:, :790]
    rouge = ((Rr > 140) & (G < 150) & (Rr - G > 60))[:, :790]
    sombre = (im8.max(2) < 120) & ~rouge
    r = dict(i=i, t=round(i/60, 4))
    if rouge.sum() > 20:
        ys, xs = np.nonzero(rouge); w = (Rr[:, :790][rouge] - G[:, :790][rouge]).astype(float)
        # coeur = pixels les plus saturés
        cm = rouge & ((Rr - G)[:, :790] > 150)
        if cm.sum() > 5:
            yc, xc = np.nonzero(cm); r['coeur'] = [round(xc.mean(), 1), round(yc.mean(), 1), round(float(np.sqrt(cm.sum() / np.pi)), 1)]
        r['rouge'] = [round(float((xs * w).sum() / w.sum()), 1), round(float((ys * w).sum() / w.sum()), 1), int(rouge.sum()),
                      int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())]
    n, lab, st, cen = cv2.connectedComponentsWithStats(sombre.astype(np.uint8))
    cs = []
    for k in range(1, n):
        x, y, w_, h, a = st[k]
        if a < 150 or w_ > 700: continue
        cs.append(dict(b=[int(x), int(y), int(w_), int(h)], a=int(a), g=round(float(im8[lab == k].mean()), 1)))
    r['sombres'] = sorted(cs, key=lambda c: c['b'][0])
    out.append(r)
    print(r)
json.dump(out, open('point.json', 'w'))

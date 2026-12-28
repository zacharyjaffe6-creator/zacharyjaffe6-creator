# Mesures de base de la réf. « suis-elzak » (663 images 960x960, 60 i/s) :
# 1) composantes sombres / colorées par image (zone x < 820 : à droite = icônes Instagram de la capture)
# 2) similarité image -> image (SIFT + RANSAC) : échelle, rotation, translation de la « caméra »
# 3) masques couleur : rouge (trait), bleu (lueur, points)
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
sift = cv2.SIFT_create(1500)
M = np.zeros((960, 960), np.uint8); M[:, :810] = 255
comps, sims, coul = [], [], []
prev = None
for i, f in enumerate(fs):
    im = cv2.imread(f); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    sat = hsv[..., 1].astype(int); val = hsv[..., 2].astype(int)
    m = ((g < 150) | ((sat > 90) & (val > 60))).astype(np.uint8); m[:, 810:] = 0
    n, lab, st, ce = cv2.connectedComponentsWithStats(m, 8)
    L = []
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if a < 6: continue
        mm = lab[y:y + h, x:x + w] == k
        c = im[y:y + h, x:x + w][mm].mean(axis=0)
        L.append([int(x), int(y), int(x + w), int(y + h), round(float(ce[k][0]), 1), round(float(ce[k][1]), 1), int(a), [int(c[2]), int(c[1]), int(c[0])]])
    L.sort(key=lambda r: -r[6]); comps.append(L[:40])
    rouge = (im[..., 2] > 180) & (im[..., 1] < 90) & (im[..., 0] < 90); rouge[:, 810:] = False
    bleu = (im[..., 0] > 170) & (im[..., 2] < 120) & (im[..., 1] < 190); bleu[:, 810:] = False
    def st_(mk):
        a = int(mk.sum())
        if a < 5: return None
        ys, xs = np.nonzero(mk); return [a, int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), round(float(xs.mean()), 1), round(float(ys.mean()), 1)]
    coul.append({'rouge': st_(rouge), 'bleu': st_(bleu), 'lum': round(float(g[:, :810].mean()), 1)})
    kp, de = sift.detectAndCompute(g, M)
    s = None
    if prev is not None and de is not None and prev[1] is not None and len(kp) > 8 and len(prev[0]) > 8:
        mt = cv2.BFMatcher().knnMatch(prev[1], de, k=2)
        good = [a for a, b in (p for p in mt if len(p) == 2) if a.distance < 0.75 * b.distance]
        if len(good) >= 8:
            A = np.float32([prev[0][a.queryIdx].pt for a in good]); B = np.float32([kp[a.trainIdx].pt for a in good])
            T, inl = cv2.estimateAffinePartial2D(A, B, method=cv2.RANSAC, ransacReprojThreshold=2.5)
            if T is not None:
                sc = float(np.hypot(T[0, 0], T[1, 0])); th = float(np.degrees(np.arctan2(T[1, 0], T[0, 0])))
                s = [round(sc, 5), round(th, 3), round(float(T[0, 2]), 2), round(float(T[1, 2]), 2), int(inl.sum()), len(good)]
    sims.append(s); prev = (kp, de)
    if i % 100 == 0: print(i, len(L), s, coul[-1], flush=True)
json.dump(comps, open('comps.json', 'w')); json.dump(sims, open('sims.json', 'w')); json.dump(coul, open('coul.json', 'w'))

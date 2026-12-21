# Mesure image par image : composants sombres (widgets, logo, texte) sur fond clair.
# Entrée : references/ref-0521/c/*.png (recadrage 960x960 de la vidéo dans la capture). Sortie : composants.json
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]
fs = sorted(glob.glob(R + '/c/*.png'))
pts = [float(l.strip().strip(',')) for l in open(R + '/pts.txt') if l.strip()]
out = []
for i, f in enumerate(fs):
    im = cv2.imread(f)
    mx = im.max(2)
    m = (mx < 95).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    comps = []
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if a < 250: continue
        cnt, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        hull = cv2.convexHull(max(cnt, key=cv2.contourArea))
        (cx, cy), (rw, rh), ang = cv2.minAreaRect(hull)
        g = float(im[lab == k].mean())
        comps.append(dict(b=[int(x), int(y), int(w), int(h)], a=int(a), c=[round(float(cen[k][0]), 1), round(float(cen[k][1]), 1)],
                          r=[round(cx, 1), round(cy, 1), round(rw, 1), round(rh, 1), round(ang, 2)], g=round(g, 1)))
    bg = [int(v) for v in np.median(im[[5, 5, 950, 950], [5, 700, 5, 700]], 0)]
    out.append(dict(i=i, t=round(pts[i], 4), bg=bg, lum=round(float(im.mean()), 1), comps=comps))
json.dump(out, open('composants.json', 'w'))
print(len(out))

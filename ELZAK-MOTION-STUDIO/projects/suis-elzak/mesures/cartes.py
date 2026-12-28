# Séquence « cartes en 3D » (376–531) : 4 coins de chaque contenu sombre (dock / pilule / carré, barre d'onglets / carte « payer »)
import cv2, numpy as np, json, glob, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
def coins(cnt):
    h = cv2.convexHull(cnt); P = h.reshape(-1, 2).astype(float)
    # 4 coins extrêmes : max/min de x+y et x−y
    s = P[:, 0] + P[:, 1]; d = P[:, 0] - P[:, 1]
    TL = P[np.argmin(s)]; BR = P[np.argmax(s)]; TR = P[np.argmax(d)]; BL = P[np.argmin(d)]
    return [[round(p[0], 1), round(p[1], 1)] for p in (TL, TR, BR, BL)]
out = {}
for i in range(376, 532):
    im = cv2.imread(fs[i]); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((g < 110) | ((hsv[..., 1] > 110) & (hsv[..., 2] > 90))).astype(np.uint8); m[:, 805:] = 0; m[:3] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, ce = cv2.connectedComponentsWithStats(m)
    L = []
    for k in range(1, n):
        if st[k][4] < 500: continue
        cnt, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cnt, key=cv2.contourArea)
        L.append({'c': coins(c), 'a': int(st[k][4]), 'cx': round(float(ce[k][0]), 1), 'cy': round(float(ce[k][1]), 1),
                  'bb': [int(st[k][0]), int(st[k][1]), int(st[k][0] + st[k][2]), int(st[k][1] + st[k][3])]})
    L.sort(key=lambda r: r['cx']); out[i] = L
json.dump(out, open('cartes.json', 'w'))
for i in range(376, 532, 4): print(i, [(r['bb'], r['a']) for r in out[i]])

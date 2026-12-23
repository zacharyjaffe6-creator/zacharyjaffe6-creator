# Détecte les 4 coins du viewer After Effects filmé (zone claire) sur chaque image 720x1280 de la référence.
import sys, json, glob, cv2, numpy as np
src = sys.argv[1]; out = sys.argv[2]
res = []
for i, p in enumerate(sorted(glob.glob(src + '/*.png'))):
    im = cv2.imread(p)
    m = (im.max(axis=2) > 120).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    best = None
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if w > 300 and h > 150 and h < 600 and (best is None or a > st[best][4]):
            best = k
    if best is None:
        res.append(None); continue
    cs, _ = cv2.findContours((lab == best).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hull = cv2.convexHull(max(cs, key=cv2.contourArea))
    eps = 0.01 * cv2.arcLength(hull, True); q = None
    for _ in range(60):
        a = cv2.approxPolyDP(hull, eps, True)
        if len(a) == 4: q = a.reshape(4, 2); break
        eps *= 1.15 if len(a) > 4 else 0.9
    if q is None:
        res.append(None); continue
    s = q.sum(1); d = q[:, 1] - q[:, 0]
    tl, br = q[np.argmin(s)], q[np.argmax(s)]
    tr, bl = q[np.argmin(d)], q[np.argmax(d)]
    res.append([tl.tolist(), tr.tolist(), br.tolist(), bl.tolist(), int(st[best][4])])
json.dump(res, open(out, 'w'))
ok = [r for r in res if r]
print(len(ok), 'sur', len(res))
for i in range(0, len(res), 24): print(i, res[i])

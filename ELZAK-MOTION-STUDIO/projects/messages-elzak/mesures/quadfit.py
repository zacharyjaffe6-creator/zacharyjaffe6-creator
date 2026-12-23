"""Mesure d'un objet (bulle, carte, bouton) image par image.
Modèle : rectangle arrondi W x H, échelle (sx, sy), rotations 3D (rz, rx, ry, perspective 1000 px), centre (cx, cy).
Ajusté à la silhouette de l'objet, hors zones cachées par l'interface Instagram (occlusion.png).
Usage : quadfit.py <nom> <a> <b> <masque> <x> <y> <rayon/H> [pas]"""
import cv2, numpy as np, json, sys, os
from scipy.optimize import minimize
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
nom, a, b, typ, sx0, sy0, rr = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5]), int(sys.argv[6]), float(sys.argv[7])
pas = int(sys.argv[8]) if len(sys.argv) > 8 else 1
OCC = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occlusion.png'), 0) > 0
OCC[:3, :] = True
F = 1000.0

def masque(im):
    f = im.astype(np.int16); bch, r = f[..., 0], f[..., 2]
    mx = f.max(2); mn = f.min(2)
    if typ == 'gris': m = (mx > 22) & (mx < 120) & (mx - mn < 30)
    elif typ == 'neutre': m = (mx > 22) & (mx - mn < 40)
    elif typ == 'fond':
        bg = f[4:12, 4:12].reshape(-1, 3).mean(0)
        m = np.abs(f - bg).max(2) > 22
    elif typ == 'bleu': m = (bch - r > 60) & (bch > 110)
    elif typ in ('clair', 'clair2'): m = mx < 249
    elif typ == 'noir': m = mx < 140
    elif typ == 'blanc': m = mn > 190
    m = m.astype(np.uint8) * 255
    m[OCC] = 0
    k = 31 if typ == 'clair2' else 9
    return cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((k, k), np.uint8))

def contour_rr(W, H, r, n=8):
    r = min(r, W / 2, H / 2); pts = []
    for (cx, cy, a0) in [(W/2 - r, -H/2 + r, -90), (W/2 - r, H/2 - r, 0), (-W/2 + r, H/2 - r, 90), (-W/2 + r, -H/2 + r, 180)]:
        for t in np.linspace(a0, a0 + 90, n):
            pts.append((cx + r * np.cos(np.radians(t)), cy + r * np.sin(np.radians(t))))
    return np.array(pts)

def projette(P, p):
    cx, cy, sx, sy, rz, rx, ry = p
    x = P[:, 0] * sx; y = P[:, 1] * sy; z = np.zeros_like(x)
    a = np.radians(rz); x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    a = np.radians(rx); y, z = y * np.cos(a) - z * np.sin(a), y * np.sin(a) + z * np.cos(a)
    a = np.radians(ry); x, z = x * np.cos(a) + z * np.sin(a), -x * np.sin(a) + z * np.cos(a)
    k = F / (F + z)
    return np.stack([cx + x * k, cy + y * k], 1)

res = {}; p = None; W = H = None
for j in range(a, b + pas, pas):
    im = cv2.imread(R % j); m = masque(im)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cs = [c for c in cs if cv2.contourArea(c) > 120]
    if not cs: res[j] = None; print(j, None); continue
    if p is None:
        c = [c for c in cs if cv2.pointPolygonTest(c, (sx0, sy0), False) >= 0]
        c = max(c, key=cv2.contourArea) if c else min(cs, key=lambda c: abs(cv2.pointPolygonTest(c, (sx0, sy0), True)))
        (cx, cy), (w, h), ang = cv2.minAreaRect(c)
        if w < h: w, h, ang = h, w, ang + 90
        if ang > 45: ang -= 90
        if ang < -45: ang += 90
        W, H = w, h; p = np.array([cx, cy, 1, 1, ang, 0, 0], float)
    else:
        prev = np.zeros_like(m); cv2.fillPoly(prev, [projette(contour_rr(W, H, rr * H), p).astype(np.int32)], 255)
        def ov(c):
            t = np.zeros_like(m); cv2.drawContours(t, [c], -1, 255, -1); return ((t > 0) & (prev > 0)).sum()
        sc = [(ov(c), c) for c in cs]; o, c = max(sc, key=lambda t: t[0])
        if o == 0: res[j] = None; print(j, None); continue
    sil = np.zeros_like(m); cv2.drawContours(sil, [c], -1, 255, -1)
    x, y, w, h = cv2.boundingRect(c)
    x0, y0 = max(0, x - 60), max(0, y - 60); x1, y1 = min(960, x + w + 60), min(540, y + h + 60)
    S = cv2.GaussianBlur(sil[y0:y1, x0:x1], (0, 0), 1.5).astype(np.float32) / 255
    Wt = (~OCC[y0:y1, x0:x1]).astype(np.float32)
    base = contour_rr(W, H, rr * H)
    def perte(v):
        q = projette(base, v) - [x0, y0]
        P = np.zeros(S.shape, np.uint8); cv2.fillPoly(P, [(q * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        P = cv2.GaussianBlur(P, (0, 0), 1.5).astype(np.float32) / 255
        return float((((P - S) ** 2) * Wt).sum()) + 0.02 * (v[5] ** 2 + v[6] ** 2)
    r = minimize(perte, p, method='Powell', options={'xtol': 0.01, 'ftol': 1e-5, 'maxfev': 6000})
    p = r.x
    coins = projette(np.array([[-W/2, -H/2], [W/2, -H/2], [W/2, H/2], [-W/2, H/2]]), p)
    res[j] = {'p': [round(float(v), 3) for v in p], 'coins': [[round(float(u), 1), round(float(v), 1)] for u, v in coins]}
    print(j, res[j]['p'], round(r.fun, 1), flush=True)
os.makedirs('quads', exist_ok=True)
json.dump({'W': W, 'H': H, 'r': rr, 'type': typ, 'images': res}, open('quads/%s.json' % nom, 'w'))

# Phase rapide (images 60 -> 136) : gabarits sur image élargie (bords remplis), prédiction quadratique, recherche d'échelle fine.
import json, numpy as np, cv2, glob, sys
R = sys.argv[1]
fs = sorted(glob.glob(R + '/c/*.png'))
N = json.load(open('nuage.json')); N2 = json.load(open('nuage2.json'))
REF = 50; P = 700
ref = [r for r in N['ref'] if r[2] > 100]
g0 = cv2.imread(fs[REF], 0)
tpl = [g0[int(cy - s/2):int(cy + s/2), int(cx - s/2):int(cx + s/2)] for cx, cy, s in ref]
hist = [r for r in N2 if r['i'] <= 62]
def model(r, p):
    th = np.radians(r['th']); s = r['s']; c = np.array([480., 480.])
    Rm = s * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    return Rm @ (np.array(p) - c) + c + np.array([r['tx'], r['ty']])
out = []
for i in range(63, 137):
    g = cv2.copyMakeBorder(cv2.imread(fs[i], 0), P, P, P, P, cv2.BORDER_CONSTANT, value=200)
    g[P:P+960, P+800:P+960] = 200  # icônes Instagram neutralisées
    a, b, c = hist[-3], hist[-2], hist[-1]
    pr = {k: 3 * c[k] - 3 * b[k] + a[k] for k in ('s', 'th', 'tx', 'ty')}
    src, dst, sc = [], [], []
    for k, (cx, cy, s0) in enumerate(ref):
        best = None
        for ds in np.linspace(0.94, 1.06, 7):
            s = pr['s'] * ds
            t = cv2.resize(tpl[k], None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            pc = model(pr, (cx, cy)) + P; hw = t.shape[1] / 2; W = 60 + 20 * s
            x0, y0 = int(pc[0] - hw - W), int(pc[1] - hw - W); x1, y1 = int(pc[0] + hw + W), int(pc[1] + hw + W)
            if x0 < 0 or y0 < 0 or x1 > g.shape[1] or y1 > g.shape[0]: continue
            # au moins 45 % du widget visible dans l'image
            vx = max(0, min(x1, P+800) - max(x0, P)); vy = max(0, min(y1, P+960) - max(y0, P))
            if vx * vy < 0.45 * (x1 - x0) * (y1 - y0): continue
            m = cv2.matchTemplate(g[y0:y1, x0:x1], t, cv2.TM_CCOEFF_NORMED)
            _, v, _, l = cv2.minMaxLoc(m)
            if best is None or v > best[0]: best = (v, (x0 + l[0] + t.shape[1]/2 - P, y0 + l[1] + t.shape[0]/2 - P), s)
        if best and best[0] > 0.5:
            src.append((cx, cy)); dst.append(best[1]); sc.append(best[2])
    if len(src) >= 2:
        M, _ = cv2.estimateAffinePartial2D(np.float32(src), np.float32(dst), method=cv2.LMEDS if len(src) > 3 else cv2.RANSAC)
        s = float(np.hypot(M[0, 0], M[1, 0])); th = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
        cc = np.array([480, 480]); tc = M[:, :2] @ cc + M[:, 2] - cc
        err = float(np.median(np.linalg.norm((np.float32(src) @ M[:, :2].T + M[:, 2]) - np.float32(dst), axis=1)))
        r = dict(i=i, t=round(i/60, 4), n=len(src), s=round(s, 4), th=round(th, 3), tx=round(float(tc[0]), 1), ty=round(float(tc[1]), 1), err=round(err, 2), s_med=round(float(np.median(sc)), 4))
    else:
        r = dict(i=i, t=round(i/60, 4), n=len(src), **{k: round(pr[k], 4) for k in pr}, err=-1)
    out.append(r); hist.append(r); print(r)
json.dump(out, open('nuage3.json', 'w'))

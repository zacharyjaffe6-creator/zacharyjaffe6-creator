# Suite du suivi du nuage (images 50 -> 140) par corrélation de gabarits mis à l'échelle (les widgets se touchent).
import json, numpy as np, cv2, glob, sys
R = sys.argv[1]
fs = sorted(glob.glob(R + '/c/*.png'))
N = json.load(open('nuage.json'))
REF = 50
ref = [r for r in N['ref'] if r[2] > 100 and r[0] + r[2] / 2 < 790]
g0 = cv2.imread(fs[REF], 0)
tpl = []
for cx, cy, s in ref:
    h = s / 2; tpl.append(g0[int(cy - h):int(cy + h), int(cx - h):int(cx + h)])
par = {r['i']: r for r in N['par_image']}
def model(r, p):
    th = np.radians(r['th']); s = r['s']; c = np.array([480., 480.])
    Rm = s * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    return Rm @ (np.array(p) - c) + c + np.array([r['tx'], r['ty']])
prev = [par[REF], par[REF]]
out = []
for i in range(REF + 1, 141):
    g = cv2.imread(fs[i], 0)
    # prédiction linéaire
    a, b = prev[-2], prev[-1]
    pr = {k: 2 * b[k] - a[k] for k in ('s', 'th', 'tx', 'ty')}
    src, dst, sc = [], [], []
    for k, (cx, cy, s0) in enumerate(ref):
        best = None
        for ds in (0.97, 1.0, 1.03):
            s = pr['s'] * ds
            t = cv2.resize(tpl[k], None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            pc = model(pr, (cx, cy)); hw = t.shape[1] / 2; W = 45
            x0, y0 = int(pc[0] - hw - W), int(pc[1] - hw - W)
            x1, y1 = int(pc[0] + hw + W), int(pc[1] + hw + W)
            if x0 < 0 or y0 < 0 or x1 > 790 or y1 > 960: continue
            m = cv2.matchTemplate(g[y0:y1, x0:x1], t, cv2.TM_CCOEFF_NORMED)
            _, v, _, l = cv2.minMaxLoc(m)
            if best is None or v > best[0]: best = (v, (x0 + l[0] + t.shape[1] / 2, y0 + l[1] + t.shape[0] / 2), s)
        if best and best[0] > 0.6:
            src.append((cx, cy)); dst.append(best[1]); sc.append(best[2])
    if len(src) >= 2:
        M, _ = cv2.estimateAffinePartial2D(np.float32(src), np.float32(dst), method=cv2.LMEDS if len(src) > 3 else cv2.RANSAC)
        s = float(np.hypot(M[0, 0], M[1, 0])); th = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
        c = np.array([480, 480]); tc = M[:, :2] @ c + M[:, 2] - c
        err = float(np.median(np.linalg.norm((np.float32(src) @ M[:, :2].T + M[:, 2]) - np.float32(dst), axis=1)))
        r = dict(i=i, t=round(i / 60, 4), n=len(src), s=round(s, 4), th=round(th, 3), tx=round(float(tc[0]), 1), ty=round(float(tc[1]), 1), err=round(err, 2))
    else:
        r = dict(i=i, t=round(i / 60, 4), n=len(src), **{k: round(pr[k], 4) for k in pr}, err=-1)
    out.append(r); prev.append(r); print(r)
json.dump(out, open('nuage2.json', 'w'))

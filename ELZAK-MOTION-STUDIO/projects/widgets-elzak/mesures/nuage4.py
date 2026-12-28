# Phase rapide (images 63 -> 136) : gabarits recadrés sur la partie visible prévue (les widgets sortent du cadre).
import json, numpy as np, cv2, glob, sys
R = sys.argv[1]
fs = sorted(glob.glob(R + '/c/*.png'))
N = json.load(open('nuage.json')); N2 = json.load(open('nuage2.json'))
REF = 50; XMAX = 800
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
    g = cv2.imread(fs[i], 0)
    a, b, c = hist[-3], hist[-2], hist[-1]
    pr = {k: 3 * c[k] - 3 * b[k] + a[k] for k in ('s', 'th', 'tx', 'ty')}
    pr['s'] = max(pr['s'], c['s'])
    src, dst, sc, vis = [], [], [], []
    for k, (cx, cy, s0) in enumerate(ref):
        best = None
        for ds in np.linspace(0.95, 1.05, 5):
            s = pr['s'] * ds
            t = cv2.resize(tpl[k], None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            th_, tw_ = t.shape
            pc = model(pr, (cx, cy)); bx, by = pc[0] - tw_/2, pc[1] - th_/2
            # partie visible prévue
            vx0, vy0 = max(0, bx), max(0, by); vx1, vy1 = min(XMAX, bx + tw_), min(960, by + th_)
            if vx1 - vx0 < 70 or vy1 - vy0 < 70: continue
            if (vx1 - vx0) * (vy1 - vy0) < 0.2 * tw_ * th_: continue
            # marge pour la recherche
            W = 40 + 25 * s
            tx0, ty0 = int(vx0 - bx + (W if vx0 == 0 else 0)), int(vy0 - by + (W if vy0 == 0 else 0))
            tx1, ty1 = int(vx1 - bx - (W if vx1 == XMAX else 0)), int(vy1 - by - (W if vy1 == 960 else 0))
            if tx1 - tx0 < 50 or ty1 - ty0 < 50: continue
            sub = t[ty0:ty1, tx0:tx1]
            X0, Y0 = int(bx + tx0 - W), int(by + ty0 - W); X1, Y1 = int(bx + tx1 + W), int(by + ty1 + W)
            X0, Y0, X1, Y1 = max(0, X0), max(0, Y0), min(XMAX, X1), min(960, Y1)
            if X1 - X0 <= sub.shape[1] or Y1 - Y0 <= sub.shape[0]: continue
            m = cv2.matchTemplate(g[Y0:Y1, X0:X1], sub, cv2.TM_CCOEFF_NORMED)
            _, v, _, l = cv2.minMaxLoc(m)
            if best is None or v > best[0]:
                best = (v, (X0 + l[0] - tx0 + tw_/2, Y0 + l[1] - ty0 + th_/2), s, sub.size / t.size)
        if best and best[0] > 0.55:
            src.append((cx, cy)); dst.append(best[1]); sc.append(best[2]); vis.append(best[3])
    if len(src) >= 2:
        M, _ = cv2.estimateAffinePartial2D(np.float32(src), np.float32(dst), method=cv2.LMEDS if len(src) > 3 else cv2.RANSAC)
        s = float(np.hypot(M[0, 0], M[1, 0])); th = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
        cc = np.array([480, 480]); tc = M[:, :2] @ cc + M[:, 2] - cc
        err = float(np.median(np.linalg.norm((np.float32(src) @ M[:, :2].T + M[:, 2]) - np.float32(dst), axis=1)))
        r = dict(i=i, t=round(i/60, 4), n=len(src), s=round(s, 4), th=round(th, 3), tx=round(float(tc[0]), 1), ty=round(float(tc[1]), 1), err=round(err, 2), s_med=round(float(np.median(sc)), 4))
    else:
        r = dict(i=i, t=round(i/60, 4), n=len(src), **{k: round(pr[k], 4) for k in pr}, err=-1)
    out.append(r); hist.append(r); print(r)
json.dump(out, open('nuage4.json', 'w'))

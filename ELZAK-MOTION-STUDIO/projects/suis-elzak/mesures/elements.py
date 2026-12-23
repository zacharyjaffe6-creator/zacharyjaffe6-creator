# Pistes d'éléments mesurées image par image (réf. suis-elzak).
import cv2, numpy as np, json, glob, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
C = json.load(open('comps.json'))
im_ = lambda i: cv2.imread(fs[i])
out = {}
# 1) barre de chargement (0–24) : composante longue sous la barre + partie orange
lb = {}
for i in range(0, 26):
    im = im_(i); L = [c for c in C[i] if c[1] > 520 and c[3] < 600 and (c[2] - c[0]) > 30]
    o = (im[..., 2] > 190) & (im[..., 1] > 70) & (im[..., 1] < 170) & (im[..., 0] < 90); o[:, 810:] = False; o[:520] = False
    xs = np.nonzero(o)[1]
    lb[i] = [L[0][0], L[0][2], L[0][1], L[0][3]] + ([int(xs.min()), int(xs.max())] if len(xs) > 5 else [None, None]) if L else None
out['chargement'] = lb
# 2) point (18–57) : petite tache ronde au-dessus / dans la barre, près de x 480
pt = {}
for i in range(18, 58):
    L = [c for c in C[i] if 430 < c[4] < 530 and 330 < c[5] < 560 and 60 < c[6] < 1600 and (c[2] - c[0]) < 70]
    if L: c = max(L, key=lambda c: c[6]); pt[i] = [c[4], c[5], c[2] - c[0], c[3] - c[1]]
out['point'] = pt
# 3) chevron + curseur + bord droit du texte tapé (57–111)
ch, cu, tx = {}, {}, {}
for i in range(57, 112):
    L = C[i]
    a = [c for c in L if 40 < (c[3] - c[1]) < 70 and 25 < (c[2] - c[0]) < 40 and c[6] > 400 and c[1] > 400]
    if a: c = min(a, key=lambda c: c[0]); ch[i] = [c[0], c[1], c[2], c[3]]
    b = [c for c in L if (c[3] - c[1]) > 55 and (c[2] - c[0]) <= 16 and c[6] > 300]
    if b: c = max(b, key=lambda c: c[0]); cu[i] = [c[0], c[1], c[2], c[3]]
    t = [c for c in L if 30 <= (c[3] - c[1]) <= 50 and c[1] > 455 and c[3] < 510 and (ch.get(i) is None or c[0] > ch[i][2] + 20)]
    if t: tx[i] = [min(c[0] for c in t), max(c[2] for c in t)]
out['chevron'] = ch; out['curseur'] = cu; out['texte'] = tx
# 4) avatar : cercle (Hough) 112–272
av = {}
for i in range(112, 274):
    g = cv2.cvtColor(im_(i), cv2.COLOR_BGR2GRAY); g = cv2.medianBlur(g, 5)
    m = ((g > 110) & (g < 165)).astype(np.uint8) * 255; m[:, 810:] = 0
    n, lab, st, ce = cv2.connectedComponentsWithStats(m)
    if n < 2: continue
    k = 1 + int(np.argmax(st[1:, 4])); x, y, w, h, a = st[k]
    if a < 3000: continue
    ys, xs = np.nonzero(lab == k)
    av[i] = [int(x), int(y), int(x + w), int(y + h), int(a), round(float(xs.mean()), 1), round(float(ys.mean()), 1)]
out['avatar'] = av
# 5) trait rouge : ligne médiane (points ordonnés) 156–274
rg = {}
for i in range(156, 275):
    im = im_(i); m = (im[..., 2] > 170) & (im[..., 1] < 110) & (im[..., 0] < 110); m[:, 810:] = False
    if m.sum() < 30: continue
    ys, xs = np.nonzero(m); P = []
    for cx in range(0, 810, 14):
        for cy in range(0, 960, 14):
            sel = (xs >= cx) & (xs < cx + 14) & (ys >= cy) & (ys < cy + 14)
            if sel.sum() > 12: P.append([float(xs[sel].mean()), float(ys[sel].mean())])
    if len(P) < 2: continue
    P = np.array(P)
    # chaîne du plus proche voisin depuis l'extrémité la plus à gauche / en bas
    d0 = P[:, 0] - 0.001 * P[:, 1]; cur = int(np.argmin(d0)); used = {cur}; ch_ = [P[cur]]
    while len(used) < len(P):
        dd = np.hypot(P[:, 0] - ch_[-1][0], P[:, 1] - ch_[-1][1]); dd[list(used)] = 1e9
        k = int(np.argmin(dd))
        if dd[k] > 60: break
        used.add(k); ch_.append(P[k])
    w = int(m.sum()) / max(1.0, sum(np.hypot(*(ch_[j + 1] - ch_[j])) for j in range(len(ch_) - 1)))
    rg[i] = {'pts': [[round(p[0], 1), round(p[1], 1)] for p in ch_], 'ep': round(float(w), 1)}
out['rouge'] = rg
# 6) mots (274–374) : boîte des composantes sombres + boîte bleue
mo = {}
for i in range(272, 378):
    im = im_(i); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    d = (g < 120); d[:, 810:] = False; d[:4] = False
    b = (im[..., 0] > 150) & (im[..., 2] < 140) & (im[..., 0].astype(int) - im[..., 2] > 60); b[:, 810:] = False
    r = {}
    for k, mk in (('noir', d), ('bleu', b)):
        if mk.sum() > 20:
            ys, xs = np.nonzero(mk); r[k] = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), int(mk.sum())]
    # bleu saturé fort = lettres de « brand. »
    bl = (im[..., 0] > 200) & (im[..., 2] < 60); bl[:, 810:] = False
    if bl.sum() > 20: ys, xs = np.nonzero(bl); r['lettres'] = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), int(bl.sum())]
    mo[i] = r
out['mots'] = mo
# 7) dock d'icônes (374–432) et curseur main
dk = {}
for i in range(372, 434):
    im = im_(i); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 1] > 100) & (hsv[..., 2] > 80)) | (cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) < 60); m[:, 810:] = False; m[:4] = False
    if m.sum() > 30: ys, xs = np.nonzero(m); dk[i] = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), int(m.sum())]
out['dock'] = dk
# 8) points bleus (536–600) et nom (588–652)
pb, nm = {}, {}
for i in range(530, 663):
    im = im_(i); b = (im[..., 0] > 150) & (im[..., 2] < 90) & (im[..., 1] < 150); b[:, 810:] = False
    n, lab, st, ce = cv2.connectedComponentsWithStats(b.astype(np.uint8))
    pb[i] = [[round(float(ce[k][0]), 1), round(float(ce[k][1]), 1), int(st[k][4])] for k in range(1, n) if st[k][4] >= 8]
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); d = g < 80; d[:, 810:] = False; d[:645] = False
    if d.sum() > 30: ys, xs = np.nonzero(d); nm[i] = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()), int(d.sum())]
out['points_bleus'] = pb; out['nom'] = nm
json.dump(out, open('elements.json', 'w'))
for k, v in out.items():
    ks = sorted(v, key=int); print(k, len(ks), [(j, v[j]) for j in ks[::max(1, len(ks) // 8)]][:9] if k != 'rouge' else [(j, len(v[j]['pts']), v[j]['ep']) for j in ks[::10]])

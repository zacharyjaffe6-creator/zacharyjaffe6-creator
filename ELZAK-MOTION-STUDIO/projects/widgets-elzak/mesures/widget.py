# Images 170 -> 575 : widget principal (plus grand objet sombre) -> 4 coins (quadrilatère, perspective), centre, largeur/hauteur, angle ;
# fond : couleur moyenne dans une grille 6x6 (hors widget) ; luminance globale.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(170, 643):
    im = cv2.imread(fs[i]); g = im.max(2)
    r = dict(i=i, t=round(i/60, 4), lum=round(float(im[:, :790].mean()), 1))
    m = (g < 80).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1 and r['lum'] > 90:
        k = 1 + int(np.argmax(st[1:, 4]))
        if st[k, 4] > 3000:
            cnt, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            hull = cv2.convexHull(max(cnt, key=cv2.contourArea))
            (cx, cy), (w, h), a = cv2.minAreaRect(hull)
            if w < h: w, h, a = h, w, a - 90
            # quadrilatère : 4 points extrêmes selon les diagonales (coins arrondis -> intersection des côtés approchée)
            p = hull[:, 0, :].astype(float)
            q = [p[np.argmin(p[:, 0] + p[:, 1])], p[np.argmax(p[:, 0] - p[:, 1])], p[np.argmax(p[:, 0] + p[:, 1])], p[np.argmin(p[:, 0] - p[:, 1])]]
            x, y, bw, bh = st[k, :4]
            r['w'] = dict(b=[int(x), int(y), int(bw), int(bh)], rect=[round(cx, 1), round(cy, 1), round(w, 1), round(h, 1), round(a, 2)],
                          quad=[[round(v, 1) for v in pt] for pt in q], aire=int(st[k, 4]))
            mask = lab == k
        else: mask = np.zeros(g.shape, bool)
    else: mask = np.zeros(g.shape, bool)
    grid = []
    for gy in range(6):
        row = []
        for gx in range(6):
            sl = (slice(gy * 160, gy * 160 + 160), slice(gx * 132, gx * 132 + 132))
            sel = ~mask[sl]
            px = im[sl][sel]
            row.append([int(v) for v in (px.mean(0) if len(px) > 50 else [-1, -1, -1])][::-1])
        grid.append(row)
    r['fond'] = grid
    out.append(r)
json.dump(out, open('widget.json', 'w'))
for r in out[::6]:
    print(r['i'], r['t'], r['lum'], r.get('w', {}).get('b'), r.get('w', {}).get('rect'), r['fond'][0][0], r['fond'][3][3])

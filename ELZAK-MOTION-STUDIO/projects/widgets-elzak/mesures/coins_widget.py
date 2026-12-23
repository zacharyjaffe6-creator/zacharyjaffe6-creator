# Coins exacts du widget (droites ajustées sur les 4 côtés, coins arrondis ignorés), images 170 -> 560.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
def inter(l1, l2):
    (vx1, vy1, x1, y1), (vx2, vy2, x2, y2) = l1, l2
    A = np.array([[vx1, -vx2], [vy1, -vy2]]); b = np.array([x2 - x1, y2 - y1])
    s = np.linalg.solve(A, b); return [float(x1 + s[0] * vx1), float(y1 + s[0] * vy1)]
out = []
for i in range(170, 561):
    im = cv2.imread(fs[i]).astype(int); g = im.max(2); Rr, G = im[..., 2], im[..., 1]
    lum = float(im[:, :790].mean())
    coin = np.median([g[5, 5], g[5, 700], g[950, 5], g[950, 700], g[480, 5]])
    seuil = 115 if coin > 150 else None
    r = dict(i=i, t=round(i/60, 4))
    if seuil is None: out.append(r); continue
    m = ((g < seuil) & ~((Rr - G) > 80)).astype(np.uint8)
    m[:, 800:] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n < 2: out.append(r); continue
    k = 1 + int(np.argmax(st[1:, 4]))
    if st[k, 4] < 5000: out.append(r); continue
    cnt, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cnt, key=cv2.contourArea)[:, 0, :].astype(float)
    hull = cv2.convexHull(c.astype(np.float32))[:, 0, :]
    q = np.array([hull[np.argmin(hull[:, 0] + hull[:, 1])], hull[np.argmax(hull[:, 0] - hull[:, 1])],
                  hull[np.argmax(hull[:, 0] + hull[:, 1])], hull[np.argmin(hull[:, 0] - hull[:, 1])]], float)
    lines = []
    ok = True
    for s in range(4):
        a, b = q[s], q[(s + 1) % 4]; d = b - a; L = np.linalg.norm(d); u = d / L; nrm = np.array([-u[1], u[0]])
        rel = c - a; along = rel @ u; dist = np.abs(rel @ nrm)
        sel = (along > 0.2 * L) & (along < 0.8 * L) & (dist < 0.06 * L + 6)
        # côté touchant le bord droit (icônes masquées) : pas fiable
        pts = c[sel]
        if len(pts) < 10: ok = False; break
        lines.append(cv2.fitLine(pts.astype(np.float32), cv2.DIST_HUBER, 0, 0.01, 0.01)[:, 0])
    if not ok: r['quad_brut'] = q.tolist(); out.append(r); continue
    corners = [inter(lines[(s - 1) % 4], lines[s]) for s in range(4)]  # TL, TR, BR, BL
    r['quad'] = [[round(x, 1), round(y, 1)] for x, y in corners]
    r['bord_droit'] = bool(st[k, 0] + st[k, 2] >= 798)
    out.append(r)
json.dump(out, open('coins_widget.json', 'w'))
for r in out[::5]: print(r['i'], r['t'], r.get('quad'), r.get('bord_droit'))

# Quadrilatère complet du widget pour chaque image 175 -> 553.
#  - images sans inclinaison : coins mesurés ; bord droit caché par les icônes -> boîte de widget.json (masque sans coupure)
#  - images inclinées 446 -> 489 : modèle 3D (rotations rx, ry, rz, échelle, translation, focale ajustée) sur coins gauches + côtés.
import json, numpy as np
from scipy.optimize import least_squares
C = {r['i']: r for r in json.load(open('coins_widget.json'))}
W = {r['i']: r for r in json.load(open('widget.json'))}
def proj(p, Wr, Hr, f):
    rx, ry, rz, s, tx, ty = p
    pts = np.array([[-Wr/2, -Hr/2, 0], [Wr/2, -Hr/2, 0], [Wr/2, Hr/2, 0], [-Wr/2, Hr/2, 0]]) * s
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    q = pts @ (Rz @ Ry @ Rx).T
    z = f + q[:, 2]
    return np.stack([480 + tx + f * q[:, 0] / z, 480 + ty + f * q[:, 1] / z], 1)
def side_y(quad, s0, s1, x):
    a, b = np.array(quad[s0]), np.array(quad[s1]); t = (x - a[0]) / (b[0] - a[0]); return a[1] + t * (b[1] - a[1])
out = {}
F = 1500.0
prev = [0, 0, 0, 1, 0, 0]
for i in range(175, 554):
    c = C.get(i, {}); q = c.get('quad')
    if q is None: continue
    if not c.get('bord_droit'):
        out[i] = dict(quad=q, mode='mesure'); continue
    if i < 446:
        b = W[i]['w']['b']; xr = b[0] + b[2] - 1
        q2 = [q[0], [xr, q[1][1]], [xr, q[2][1]], q[3]]
        out[i] = dict(quad=q2, mode='bord_droit_boite'); continue
    if i >= 490: out[i] = dict(quad=q, mode='mesure'); continue
    # incliné : TL, BL mesurés ; haut et bas mesurés jusqu'à x = 790
    Wr, Hr = 728, 764
    obs_TL, obs_BL = np.array(q[0]), np.array(q[3])
    xs = np.linspace(min(q[0][0], q[3][0]) + 80, 790, 5)
    top = [(x, side_y(q, 0, 1, x)) for x in xs]; bot = [(x, side_y(q, 3, 2, x)) for x in xs]
    def res(p):
        P = proj(p, Wr, Hr, F)
        r = list(P[0] - obs_TL) + list(P[3] - obs_BL)
        for (x, y) in top: r.append(y - side_y(P.tolist(), 0, 1, x))
        for (x, y) in bot: r.append(y - side_y(P.tolist(), 3, 2, x))
        return r
    sol = least_squares(res, prev); prev = list(sol.x)
    P = proj(sol.x, Wr, Hr, F)
    out[i] = dict(quad=[[round(float(x), 1), round(float(y), 1)] for x, y in P], mode='modele3d',
                  rot=[round(float(np.degrees(v)), 2) for v in sol.x[:3]], s=round(float(sol.x[3]), 4), err=round(float(np.abs(sol.fun).max()), 2))
json.dump(out, open('quads.json', 'w'))
for i in sorted(out):
    if i % 4 == 0 or out[i]['mode'] == 'modele3d': print(i, out[i]['mode'], out[i]['quad'], out[i].get('rot'), out[i].get('err'))

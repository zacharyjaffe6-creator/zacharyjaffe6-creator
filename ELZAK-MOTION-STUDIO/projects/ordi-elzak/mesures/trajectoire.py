# Trajectoire caméra rigide (6 ddl/image + focale) ajustée sur les homographies locales image->image mesurées.
# Repère page : image 310 = page de face, 1 unité = 1 px redressé (largeur 1280). Ancre : image 310 de face, distance = f.
import sys, json, os, numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
from scipy.sparse import lil_matrix
Hm = json.load(open(sys.argv[1])); P0 = json.load(open(sys.argv[2])); out = sys.argv[3]
N = 311; W, Hh = 1280, 720
xs, ys = np.meshgrid(np.linspace(100, W - 100, 7), np.linspace(80, Hh - 80, 5))
S = np.stack([xs.ravel(), ys.ravel()], 1)
def Rm(p, y, r): return Rot.from_euler('ZYX', [r, y, p], degrees=True).as_matrix()  # Rz Ry Rx
def cam(q, f):
    u, v, d, p, y, r = q
    R = Rm(p, y, r); fw = R.T @ [0, 0, 1.]
    C = np.array([u, v, 0.]) - d * fw
    return R, C
def proj(R, C, f, X):
    Pc = (X - C) @ R.T
    return np.c_[f * Pc[:, 0] / Pc[:, 2] + W / 2, f * Pc[:, 1] / Pc[:, 2] + Hh / 2], Pc[:, 2]
def back(R, C, f, s):
    ray = np.c_[(s[:, 0] - W / 2) / f, (s[:, 1] - Hh / 2) / f, np.ones(len(s))] @ R  # direction monde
    lam = -C[2] / ray[:, 2]
    return C + lam[:, None] * ray
wts = np.array([min(1.0, h['inl'] / 60) if h['meth'] != 'echec' else 0 for h in Hm])
tgt = []
for h in Hm:
    Hh_ = np.array(h['H']); a = np.c_[S, np.ones(len(S))] @ Hh_.T; tgt.append(a[:, :2] / a[:, 2:])
CL = float(os.environ.get('CLIP','400'))
LAM = float(sys.argv[4]) if len(sys.argv) > 4 else 3.0
import os
REP = {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reperes.json'))).items() if not k.startswith('_')} if os.environ.get('REPERES') else {}
NR = len(REP); RK = list(REP)
def unpack(x): return x[:N * 6].reshape(N, 6), x[N * 6]
def resid(x):
    Q, f = unpack(x); res = []
    cams = [cam(Q[t], f) for t in range(N)]
    for t in range(1, N):
        R0, C0 = cams[t - 1]; R1, C1 = cams[t]
        X = back(R0, C0, f, S); p, z = proj(R1, C1, f, X)
        e = (p - tgt[t - 1]) * wts[t - 1]
        res.append(np.clip(e, -CL, CL).ravel())
    sc = np.array([30, 30, 30, 1.0, 1.0, 1.0])  # échelle lissage (px, px, px, deg)
    d2 = (Q[2:] - 2 * Q[1:-1] + Q[:-2]) / sc * LAM
    res.append(d2.ravel())
    a = (Q[-1] - [0, 0, f, 0, 0, 0]) * [10, 10, 10, 100, 100, 100]
    res.append(a)
    for j, k in enumerate(RK):
        Pp = np.array([x[N * 6 + 1 + 2 * j], x[N * 6 + 2 + 2 * j], 0.])
        for t, sx, sy in REP[k]:
            R_, C_ = cams[t]; pp, _ = proj(R_, C_, f, Pp[None]); res.append((pp[0] - [sx, sy]) * 3.0)
    return np.concatenate(res)
# initialisation
Q = np.zeros((N, 6)); rows = P0['rows']; f0 = 2200.
keys = [(0, 30), (60, 900), (90, 1700), (120, 2700), (140, 3500), (160, 4324)]
for t in range(N):
    r = rows[t]
    if t >= 160:
        Q[t] = [r['u'], r['v'], np.linalg.norm([r['cx'] - r['u'], r['cy'] - r['v'], r['cz']]), r['pitch'], r['yaw'], r['roll']]
    else:
        v = np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
        Q[t] = [-150, v, 1800, -72, -2, 5]
import os
if os.environ.get('INIT'):
    I = json.load(open(os.environ['INIT'])); Q = np.array(I['Q']); f0 = I['f']
x0 = np.r_[Q.ravel(), f0]
for k in RK:
    t, sx, sy = REP[k][0]; R_, C_ = cam(Q[t], f0); x0 = np.r_[x0, back(R_, C_, f0, np.array([[sx, sy]]))[0, :2]]
# motif de creux du jacobien
m = 2 * len(S); nres = (N - 1) * m + (N - 2) * 6 + 6 + sum(2 * len(REP[k]) for k in RK)
J = lil_matrix((nres, x0.size), dtype=int)
for t in range(1, N):
    J[(t - 1) * m:t * m, (t - 1) * 6:(t + 1) * 6] = 1; J[(t - 1) * m:t * m, -1] = 1
o = (N - 1) * m
for t in range(N - 2):
    for k in range(6): J[o + t * 6 + k, [(t) * 6 + k, (t + 1) * 6 + k, (t + 2) * 6 + k]] = 1
J[o + (N - 2) * 6:o + (N - 2) * 6 + 6, (N - 1) * 6:N * 6] = 1
rr = o + (N - 2) * 6 + 6
for j, k in enumerate(RK):
    for t, _, _ in REP[k]:
        J[rr:rr + 2, t * 6:t * 6 + 6] = 1; J[rr:rr + 2, N * 6] = 1; J[rr:rr + 2, N * 6 + 1 + 2 * j:N * 6 + 3 + 2 * j] = 1; rr += 2
sol = least_squares(resid, x0, jac_sparsity=J, loss=os.environ.get('LOSS','soft_l1'), f_scale=4.0, max_nfev=int(os.environ.get('NFEV','60')), verbose=1, x_scale='jac')
Q, f = unpack(sol.x)
for j, k in enumerate(RK): print('repère', k, np.round(sol.x[N * 6 + 1 + 2 * j:N * 6 + 3 + 2 * j]), 'résidus px', np.round(resid(sol.x)[-sum(2 * len(REP[q]) for q in RK):] / 3.0, 1).tolist() if j == 0 else '')
r = resid(sol.x)[:(N - 1) * m].reshape(N - 1, -1, 2)
err = np.sqrt((r ** 2).sum(2).mean(1))
print('f =', round(f, 1), 'erreur médiane px', round(np.median(err), 2), 'p90', round(np.percentile(err, 90), 2))
json.dump(dict(f=f, W=W, H=Hh, Q=Q.tolist(), err=err.tolist()), open(out, 'w'))
for t in range(0, N, 10): print(t, np.round(Q[t], 1).tolist(), round(err[max(t - 1, 0)], 1))

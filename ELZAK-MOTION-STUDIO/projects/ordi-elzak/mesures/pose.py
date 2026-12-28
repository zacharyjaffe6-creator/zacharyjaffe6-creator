# Chaîne les homographies vers l'image 310 (page à plat, de face) puis ajuste une pose caméra 3D par image (solvePnP),
# focale choisie par erreur minimale. Sortie : inclinaison, roulis, position caméra en unités page (largeur page = 1280).
import sys, json, cv2, numpy as np
H = json.load(open(sys.argv[1])); out = sys.argv[2]
N = 311; W, Hh = 1280, 720
G = [None] * N; G[N - 1] = np.eye(3)
for t in range(N - 1, 0, -1):
    Ht = np.array(H[t - 1]['H']); G[t - 1] = np.linalg.inv(Ht) @ G[t]; G[t - 1] /= G[t - 1][2, 2]
xs, ys = np.meshgrid(np.linspace(80, W - 80, 9), np.linspace(60, Hh - 60, 6))
scr = np.stack([xs.ravel(), ys.ravel()], 1).astype(np.float64)
def fit(f, t):
    K = np.array([[f, 0, W / 2], [0, f, Hh / 2], [0, 0, 1.]])
    Gi = np.linalg.inv(G[t]); p = cv2.perspectiveTransform(scr[None], Gi)[0]  # écran -> page (coord. image 310)
    obj = np.c_[p - [W / 2, Hh / 2], np.zeros(len(p))]
    ok, rv, tv = cv2.solvePnP(obj, scr, K, None, flags=cv2.SOLVEPNP_IPPE)
    pr, _ = cv2.projectPoints(obj, rv, tv, K, None)
    return float(np.sqrt(((pr[:, 0] - scr) ** 2).sum(1).mean())), rv, tv
best = None
for f in [700, 900, 1100, 1300, 1500, 1778, 2000, 2400, 3000]:
    e = np.mean([fit(f, t)[0] for t in range(0, N, 3)])
    print('f', f, 'err', round(e, 3))
    if best is None or e < best[1]: best = (f, e)
# affinage
for f in np.linspace(best[0] * 0.8, best[0] * 1.2, 9):
    e = np.mean([fit(f, t)[0] for t in range(0, N, 3)])
    if e < best[1]: best = (f, e)
f = best[0]; print('focale retenue', round(f, 1), 'err', round(best[1], 3))
# référence : pose de l'image 310 (pour exprimer la page de face exacte)
rows = []
for t in range(N):
    e, rv, tv = fit(f, t)
    R, _ = cv2.Rodrigues(rv); C = (-R.T @ tv).ravel()  # position caméra dans le repère page
    pitch = np.degrees(np.arctan2(R[2, 1], R[2, 2])); yaw = np.degrees(np.arcsin(-R[2, 0])); roll = np.degrees(np.arctan2(R[1, 0], R[0, 0]))
    # point de la page au centre de l'écran
    c = cv2.perspectiveTransform(np.array([[[W / 2, Hh / 2]]]), np.linalg.inv(G[t]))[0, 0] - [W / 2, Hh / 2]
    rows.append(dict(t=t, err=e, pitch=pitch, yaw=yaw, roll=roll, cx=C[0], cy=C[1], cz=C[2], u=c[0], v=c[1], G=G[t].tolist()))
json.dump(dict(f=f, W=W, H=Hh, rows=rows), open(out, 'w'))
for r in rows[::10]: print(r['t'], *(f"{k}={r[k]:.1f}" for k in ['err', 'pitch', 'yaw', 'roll', 'cx', 'cy', 'cz', 'u', 'v']))

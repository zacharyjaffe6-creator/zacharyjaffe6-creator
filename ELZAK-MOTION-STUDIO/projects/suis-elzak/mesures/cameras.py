# Caméra cumulée par plan (similarité image -> image composée depuis une image d'ancrage) + homographies du plan « cartes en 3D ».
import cv2, numpy as np, json, glob, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
S = json.load(open('sims.json'))
def mat(s):
    sc, th, tx, ty = s[0], np.radians(s[1]), s[2], s[3]
    return np.array([[sc*np.cos(th), -sc*np.sin(th), tx], [sc*np.sin(th), sc*np.cos(th), ty], [0, 0, 1]])
def ok(i):
    s = S[i]; return s is not None and s[4] >= 8 and 0.9 < s[0] < 1.1 and abs(s[1]) < 15
def pas(i, j):  # transformation image i -> image j (j = i+1)
    if ok(j): return mat(S[j])
    # trou : on reprend le pas valide le plus proche
    for d in range(1, 6):
        for k in (j - d, j + d):
            if 0 < k < len(S) and ok(k): return mat(S[k])
    return np.eye(3)
def cam(anc, a, b):
    out = {}
    M = np.eye(3); out[anc] = M.copy()
    for j in range(anc + 1, b + 1): M = pas(j - 1, j) @ M; out[j] = M.copy()
    M = np.eye(3)
    for j in range(anc - 1, a - 1, -1): M = M @ pas(j, j + 1); out[j] = np.linalg.inv(M)
    res = {}
    for j in range(a, b + 1):
        m = out[j]; sc = float(np.hypot(m[0, 0], m[1, 0])); th = float(np.degrees(np.arctan2(m[1, 0], m[0, 0])))
        res[j] = [round(sc, 5), round(th, 3), round(float(m[0, 2]), 2), round(float(m[1, 2]), 2)]
    return res
PLANS = {'P1': (9, 0, 56), 'P2': (75, 72, 111), 'P3': (136, 116, 158), 'P4': (178, 164, 201), 'P5': (230, 208, 272),
         'P6': (300, 276, 371), 'P7': (400, 380, 430), 'P9': (620, 534, 652)}
out = {k: cam(*v) for k, v in PLANS.items()}
# homographies cumulées (plan des cartes) ancre 400, images 400 -> 532
sift = cv2.SIFT_create(2500); Mk = np.zeros((960, 960), np.uint8); Mk[:, :810] = 255
def kd(i):
    g = cv2.cvtColor(cv2.imread(fs[i]), cv2.COLOR_BGR2GRAY); return sift.detectAndCompute(g, Mk)
H = np.eye(3); hs = {400: H.tolist()}; prev = kd(400)
for j in range(401, 532):
    cur = kd(j); good = []
    if prev[1] is not None and cur[1] is not None:
        mt = cv2.BFMatcher().knnMatch(prev[1], cur[1], k=2)
        good = [a for a, b in (p for p in mt if len(p) == 2) if a.distance < 0.75 * b.distance]
    Hs = None
    if len(good) >= 10:
        A = np.float32([prev[0][a.queryIdx].pt for a in good]); B = np.float32([cur[0][a.trainIdx].pt for a in good])
        Hs, inl = cv2.findHomography(A, B, cv2.RANSAC, 3.0)
        if Hs is not None and inl.sum() < 10: Hs = None
    if Hs is None: Hs = hs.get('dernier_pas', np.eye(3).tolist()); Hs = np.array(Hs); print('trou', j)
    H = Hs @ H; H = H / H[2, 2]; hs[j] = H.tolist(); hs['dernier_pas'] = Hs.tolist(); prev = cur
del hs['dernier_pas']
out['H8'] = {k: [round(x, 8) for x in np.array(v).ravel()] for k, v in hs.items()}
json.dump(out, open('cameras.json', 'w'))
for k in PLANS: 
    d = out[k]; ks = sorted(d); print(k, [(j, d[j]) for j in ks[::6]])

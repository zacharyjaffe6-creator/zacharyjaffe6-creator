# Homographie image -> image suivante du plan de la page (images redressées), masque du filigrane.
import sys, glob, json, cv2, numpy as np
src, out = sys.argv[1:3]
fs = sorted(glob.glob(src + '/*.jpg'))[:311]
S = 0.5
def prep(p):
    g = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2GRAY)
    g = cv2.resize(g, None, fx=S, fy=S, interpolation=cv2.INTER_AREA)
    return g
mask = np.full((360, 640), 255, np.uint8)
mask[60:230, 430:] = 0; mask[250:, :250] = 0; mask[:8] = 0; mask[-8:] = 0
det = cv2.SIFT_create(nfeatures=3000, contrastThreshold=0.01)
bf = cv2.BFMatcher(cv2.NORM_L2)
res = []
prev = prep(fs[0]); kp0, d0 = det.detectAndCompute(prev, mask)
for i in range(1, len(fs)):
    cur = prep(fs[i]); kp1, d1 = det.detectAndCompute(cur, mask)
    H = None; ninl = 0; meth = 'akaze'
    if d0 is not None and d1 is not None and len(kp0) > 10 and len(kp1) > 10:
        m = bf.knnMatch(d0, d1, k=2)
        good = [a for a, b in (x for x in m if len(x) == 2) if a.distance < 0.8 * b.distance]
        if len(good) >= 12:
            A = np.float32([kp0[g.queryIdx].pt for g in good]); B = np.float32([kp1[g.trainIdx].pt for g in good])
            H, inl = cv2.findHomography(A, B, cv2.RANSAC, 2.0)
            ninl = int(inl.sum()) if inl is not None else 0
    if H is None or ninl < 15:
        meth = 'ecc'
        a = cv2.GaussianBlur(prev, (0, 0), 2).astype(np.float32); b = cv2.GaussianBlur(cur, (0, 0), 2).astype(np.float32)
        W = np.eye(3, dtype=np.float32) if H is None else H.astype(np.float32)
        try:
            _, W = cv2.findTransformECC(a, b, W, cv2.MOTION_HOMOGRAPHY, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-5), mask, 5)
            H = W.astype(np.float64)
        except cv2.error:
            meth = 'echec'; H = np.eye(3)
    Hs = np.diag([1 / S, 1 / S, 1]) @ H @ np.diag([S, S, 1])
    res.append({'i': i, 'H': (Hs / Hs[2, 2]).tolist(), 'inl': ninl, 'meth': meth})
    prev, kp0, d0 = cur, kp1, d1
json.dump(res, open(out, 'w'))
from collections import Counter
print(Counter(r['meth'] for r in res))
for r in res[::10]: print(r['i'], r['meth'], r['inl'], np.round(np.array(r['H']), 3).tolist())

# Zoom / translation globale du nuage de widgets image à image (SIFT + similarité RANSAC), masque sans les icônes Instagram.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; a, b = int(sys.argv[2]), int(sys.argv[3])
fs = sorted(glob.glob(R + '/c/*.png'))
sift = cv2.SIFT_create(3000)
mask = np.zeros((960, 960), np.uint8); mask[:, :790] = 255
def feat(i):
    g = cv2.imread(fs[i], 0); return sift.detectAndCompute(g, mask)
bf = cv2.BFMatcher()
res = []
k0, d0 = feat(a)
for i in range(a + 1, b + 1):
    k1, d1 = feat(i)
    s, tx, ty, rot, n = 1, 0, 0, 0, 0
    if d0 is not None and d1 is not None and len(k0) > 8 and len(k1) > 8:
        m = [x for x, y in bf.knnMatch(d0, d1, k=2) if x.distance < 0.75 * y.distance]
        if len(m) >= 8:
            p0 = np.float32([k0[x.queryIdx].pt for x in m]); p1 = np.float32([k1[x.trainIdx].pt for x in m])
            M, inl = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC, ransacReprojThreshold=2.0)
            if M is not None:
                s = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
                # translation exprimée autour du centre (480,480)
                c = np.array([480, 480]); tc = M[:, :2] @ c + M[:, 2] - c
                tx, ty = float(tc[0]), float(tc[1]); n = int(inl.sum())
    res.append(dict(i=i, s=round(s, 5), tx=round(tx, 2), ty=round(ty, 2), rot=round(rot, 3), n=n))
    k0, d0 = k1, d1
json.dump(res, open(f'zoom_{a}_{b}.json', 'w'))
for r in res: print(r)

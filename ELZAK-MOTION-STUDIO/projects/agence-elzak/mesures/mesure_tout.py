"""Mesure image par image d'une vidéo entière (bande 16:9) : coupe, décalage, échelle, netteté, flou horizontal.
usage : python -I mesure_tout.py video.mp4 x y w h sortie.json [largeur_analyse]"""
import sys, json, subprocess, numpy as np, cv2
v, x, y, w, h, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
W = int(sys.argv[7]) if len(sys.argv) > 7 else 480; H = int(round(h * W / w / 2) * 2)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', v, '-vf', f'crop={w}:{h}:{x}:{y},scale={W}:{H},format=gray', '-r', '30', '-f', 'rawvideo', '-'])
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W)
orb = cv2.ORB_create(1200); bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True); win = cv2.createHanningWindow((W, H), cv2.CV_32F)
res = []
for i in range(len(F)):
    f = F[i].astype(np.float32)
    gx = cv2.Sobel(f, cv2.CV_32F, 1, 0); gy = cv2.Sobel(f, cv2.CV_32F, 0, 1)
    ex, ey = float((gx ** 2).mean()), float((gy ** 2).mean())
    r = {'i': i, 't': round(i / 30, 3), 'nett': round(float(cv2.Laplacian(f, cv2.CV_32F).var()), 1),
         'flouH': round(ey / (ex + 1e-6), 3), 'lum': round(float(f.mean()), 1)}
    if i:
        a = F[i - 1].astype(np.float32)
        r['diff'] = round(float(np.abs(f - a).mean()), 2)
        (dx, dy), c = cv2.phaseCorrelate(a, f, win); r.update(dx=round(dx * w / W, 1), dy=round(dy * w / W, 1), conf=round(c, 3))
        s = 1.0
        ka, da = orb.detectAndCompute(F[i - 1], None); kb, db = orb.detectAndCompute(F[i], None)
        if da is not None and db is not None and len(da) > 25 and len(db) > 25:
            m = bf.match(da, db)
            if len(m) > 25:
                pa = np.float32([ka[k.queryIdx].pt for k in m]); pb = np.float32([kb[k.trainIdx].pt for k in m])
                M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=1.5)
                if M is not None and inl.sum() > 20: s = float(np.hypot(M[0, 0], M[0, 1]))
        r['ech'] = round(s, 4)
    res.append(r)
json.dump(res, open(out, 'w'))
print(len(res), 'images ->', out)

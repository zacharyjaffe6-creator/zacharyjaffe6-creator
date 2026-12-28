"""Mesure le mouvement de caméra d'une vidéo de référence, image par image.
Usage : python mesure_mouvement.py video.mp4 debut_s duree_s x y w h sortie.json
Pour chaque paire d'images : décalage horizontal/vertical (corrélation de phase, robuste au flou de vitesse) et
changement d'échelle (points ORB + transformation similitude). Sert à reproduire les vraies courbes d'un motion designer
(vitesse, accélération, temps de pose) au lieu de les deviner."""
import sys, json, subprocess, numpy as np, cv2
v, t0, d, x, y, w, h, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), *map(int, sys.argv[4:8]), sys.argv[8]
fps = float(eval(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', v]).decode().split()[0].strip(',')))
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(d), '-i', v, '-vf', f'crop={w}:{h}:{x}:{y},format=gray', '-f', 'rawvideo', '-'])
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
orb = cv2.ORB_create(1500); bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
win = cv2.createHanningWindow((w, h), cv2.CV_32F)
res = []
for i in range(1, len(F)):
    a, b = F[i - 1].astype(np.float32), F[i].astype(np.float32)
    (dx, dy), rep = cv2.phaseCorrelate(a, b, win)
    s = 1.0
    ka, da = orb.detectAndCompute(F[i - 1], None); kb, db = orb.detectAndCompute(F[i], None)
    if da is not None and db is not None and len(da) > 20 and len(db) > 20:
        m = bf.match(da, db)
        if len(m) > 20:
            pa = np.float32([ka[k.queryIdx].pt for k in m]); pb = np.float32([kb[k.trainIdx].pt for k in m])
            M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=2)
            if M is not None and inl.sum() > 15: s = float(np.hypot(M[0, 0], M[0, 1]))
    nett = float(cv2.Laplacian(F[i], cv2.CV_64F).var())   # netteté : chute = flou de vitesse
    res.append({'t': round(t0 + i / fps, 4), 'dx': round(dx, 2), 'dy': round(dy, 2), 'confiance': round(rep, 3), 'echelle': round(s, 4), 'nettete': round(nett, 1)})
json.dump({'video': v, 'fps': fps, 'zone': [x, y, w, h], 'images': res}, open(out, 'w'), indent=1)
print(len(res), 'paires mesurées ->', out)

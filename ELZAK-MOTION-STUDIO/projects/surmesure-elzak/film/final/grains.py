# Poussière du plan 6, version finale : 45 000 grains tirés de l'image d'atelier de la maquette (tailles liées à la lumière). Écrit lab/public/surmesure-elzak/film/final/grains_{h,v}.json
import cv2, numpy as np, json, os
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../lab/public/surmesure-elzak/film')); os.makedirs(R + '/final', exist_ok=True); rng = np.random.default_rng(11)
for n in 'hv':
    a = cv2.imread(f'{R}/atelier_{n}.jpg').astype('float32') / 255; h, w = a.shape[:2]; g = cv2.GaussianBlur(a.mean(2), (0, 0), 1.0); e = abs(cv2.Laplacian(g, cv2.CV_32F, ksize=5))
    p = (e / e.mean()).clip(0, 7) + 2.0 * g / g.mean(); p = (p / p.sum()).ravel().astype(float); p /= p.sum(); i = rng.choice(w * h, 45000, p=p, replace=False); c = (np.clip(a.reshape(-1, 3)[i] * 1.45 + .05, 0, 1) * 255).astype(int)
    json.dump([[int(q % w), int(q // w), int(r), int(v), int(b)] for q, (b, v, r) in zip(i, c)], open(f'{R}/final/grains_{n}.json', 'w'), separators=(',', ':'))

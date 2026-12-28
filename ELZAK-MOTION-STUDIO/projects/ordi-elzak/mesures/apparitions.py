# Résidu entre l'image t et l'image t-1 recalée par l'homographie mesurée : pics = éléments qui apparaissent / bougent sur la page.
import sys, json, cv2, numpy as np
H = json.load(open('references/ordi-elzak/H.json'))
prev = None; out = []
for t in range(311):
    im = cv2.imread(f'references/ordi-elzak/plat/{t+1:04d}.jpg', 0).astype(np.float32)
    if prev is not None:
        w = cv2.warpPerspective(prev, np.array(H[t - 1]['H']), (1280, 720), borderValue=-1)
        m = (w >= 0); m[60:460, 880:] = False; m[500:, :350] = False
        d = np.abs(im - w)[m]
        # séparément haut / milieu / bas de l'écran
        rows = [np.abs(im - w)[a:b][m[a:b]].mean() for a, b in [(0, 240), (240, 480), (480, 720)]]
        out.append((t, float(d.mean()), *[float(x) for x in rows]))
    prev = im
json.dump(out, open('references/ordi-elzak/residus.json', 'w'))
a = np.array(out)
for r in a:
    if r[1] > np.median(a[:, 1]) * 1.8: print(int(r[0]), f'{r[0]/30:.2f}s', np.round(r[1:], 1))

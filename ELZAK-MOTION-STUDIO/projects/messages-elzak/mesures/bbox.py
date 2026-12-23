# bbox de tout ce qui diffère du fond (fond = pixel (5,5)), zone x<810, filigrane masqué
import cv2, numpy as np, json, sys
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
out = {}
for j in range(687):
    im = cv2.imread(R % j).astype(np.int16)
    bg = im[5:15, 5:15].reshape(-1, 3).mean(0)
    d = np.abs(im - bg).max(2)
    d[:, 810:] = 0
    d[500:535, 430:530] = 0
    m = d > 18
    ys, xs = np.where(m)
    if len(xs) < 30:
        out[j] = None; continue
    out[j] = [int(np.percentile(xs, 0.5)), int(np.percentile(ys, 0.5)), int(np.percentile(xs, 99.5)), int(np.percentile(ys, 99.5)), int(bg.mean())]
json.dump(out, open('bbox.json', 'w'))
for j in range(0, 687, 1):
    print(j, out[j])

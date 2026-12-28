# Redresse le viewer filmé (homographie, coins lissés) en images 1280x720 à plat.
import sys, json, glob, os, cv2, numpy as np
from scipy.ndimage import median_filter, uniform_filter1d
src, cj, out = sys.argv[1:4]
r = json.load(open(cj)); os.makedirs(out, exist_ok=True)
N = len(r); last = max(i for i, x in enumerate(r) if x)
C = np.array([np.array(r[min(i, last)][:4], float) if r[min(i, last)] else np.nan * np.ones((4, 2)) for i in range(N)])
C = C.reshape(N, 8)
C = median_filter(C, size=(5, 1), mode='nearest'); C = uniform_filter1d(C, 3, axis=0, mode='nearest')
W, H = 1280, 720
# marge intérieure de 3 px pour retirer le bord du viewer
for i, p in enumerate(sorted(glob.glob(src + '/*.png'))):
    im = cv2.imread(p); q = C[i].reshape(4, 2).astype(np.float32)
    M = cv2.getPerspectiveTransform(q, np.float32([[-4, -4], [W + 4, -4], [W + 4, H + 4], [-4, H + 4]]))
    cv2.imwrite(f'{out}/{i+1:04d}.jpg', cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_CUBIC), [cv2.IMWRITE_JPEG_QUALITY, 92])
json.dump(C.tolist(), open(cj.replace('.json', '_lisses.json'), 'w'))

# planche : contour mesuré (vert) dessiné sur la référence
import cv2, numpy as np, json, sys
sys.path.insert(0, '.')
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
noms = sys.argv[1].split(','); out = sys.argv[2]; pas = int(sys.argv[3]) if len(sys.argv) > 3 else 1
F = 1000.0
def contour_rr(W, H, r, n=8):
    r = min(r, W / 2, H / 2); pts = []
    for (cx, cy, a0) in [(W/2 - r, -H/2 + r, -90), (W/2 - r, H/2 - r, 0), (-W/2 + r, H/2 - r, 90), (-W/2 + r, -H/2 + r, 180)]:
        for t in np.linspace(a0, a0 + 90, n): pts.append((cx + r * np.cos(np.radians(t)), cy + r * np.sin(np.radians(t))))
    return np.array(pts)
def projette(P, p):
    cx, cy, sx, sy, rz, rx, ry = p
    x = P[:, 0] * sx; y = P[:, 1] * sy; z = np.zeros_like(x)
    a = np.radians(rz); x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    a = np.radians(rx); y, z = y * np.cos(a) - z * np.sin(a), y * np.sin(a) + z * np.cos(a)
    a = np.radians(ry); x, z = x * np.cos(a) + z * np.sin(a), -x * np.sin(a) + z * np.cos(a)
    k = F / (F + z); return np.stack([cx + x * k, cy + y * k], 1)
D = [json.load(open('quads/%s.json' % n)) for n in noms]
fr = sorted(set(int(k) for d in D for k in d['images']))[::pas]
ims = []
cols = [(0, 255, 0), (255, 0, 255), (0, 200, 255), (255, 128, 0)]
for j in fr:
    im = cv2.imread(R % j)
    for i, d in enumerate(D):
        e = d['images'].get(str(j))
        if not e: continue
        q = projette(contour_rr(d['W'], d['H'], d['r'] * d['H']), e['p'])
        cv2.polylines(im, [q.astype(np.int32)], True, cols[i % 4], 1, cv2.LINE_AA)
    cv2.putText(im, str(j), (6, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
    ims.append(cv2.resize(im, (480, 270)))
c = 4
while len(ims) % c: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + c]) for i in range(0, len(ims), c)]), [cv2.IMWRITE_JPEG_QUALITY, 85])

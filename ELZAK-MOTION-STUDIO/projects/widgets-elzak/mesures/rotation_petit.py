# Images 480 -> 553 : rectangle minimal du widget (sans couper les icônes) -> centre, côtés, angle brut.
import cv2, numpy as np, glob, json, sys
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png'))
out = []
for i in range(480, 554):
    im = cv2.imread(fs[i]).astype(int); g = im.max(2); Rr, G = im[..., 2], im[..., 1]
    m = ((g < 115) & ~((Rr - G) > 80)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + int(np.argmax(st[1:, 4]))
    cnt, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    (cx, cy), (w, h), a = cv2.minAreaRect(max(cnt, key=cv2.contourArea))
    a = ((a + 45) % 90) - 45
    out.append(dict(i=i, c=[round(cx, 1), round(cy, 1)], cotes=[round(w, 1), round(h, 1)], a=round(a, 2), aire=int(st[k, 4])))
    print(out[-1])
json.dump(out, open('rotation_petit.json', 'w'))

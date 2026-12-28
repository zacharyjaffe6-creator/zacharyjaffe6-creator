import cv2, numpy as np, json
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
ref = cv2.imread(R % 500).astype(np.float32)
OCC = cv2.imread('occlusion.png', 0) > 0
# fond sans voiture : 500, et la zone haute (y<340) prise sur 447
f447 = cv2.imread(R % 447).astype(np.float32)
bg = ref.copy(); bg[200:340, 280:400] = f447[200:340, 280:400]
out = {}
zone = np.zeros((540, 960), bool); zone[:, :790] = True; zone[150:450, 250:560] = False
for j in range(438, 560):
    im = cv2.imread(R % j).astype(np.float32)
    e = {}
    # opacité de la carte : contraste des rues (zone sans objets) par rapport à 500
    d0 = (255 - ref[..., 1])[zone]; d1 = (255 - im[..., 1])[zone]
    e['op'] = round(float((d1 * d0).sum() / (d0 * d0).sum()), 3)
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    dot = (b > 200) & (r < 60) & (g < 150) & ~OCC
    n, lab, st, cen = cv2.connectedComponentsWithStats(dot.astype(np.uint8))
    if n > 1:
        i = 1 + np.argmax(st[1:, 4]); a = st[i, 4]
        if a > 8:
            e['point'] = [round(float(cen[i][0]), 1), round(float(cen[i][1]), 1), round(float(np.sqrt(a / np.pi)), 2)]
            cone = (b - r > 40) & (b > 150) & ~dot
            cone = cone & (np.hypot(*np.mgrid[0:540, 0:960][::-1] - np.array(cen[i])[:, None, None]) > np.sqrt(a / np.pi) + 4)
            cone &= ~OCC
            ys, xs = np.where(cone)
            if len(xs) > 20:
                w = (b - r)[ys, xs]
                cx, cy = (xs * w).sum() / w.sum(), (ys * w).sum() / w.sum()
                e['cone'] = [round(float(np.degrees(np.arctan2(cy - cen[i][1], cx - cen[i][0]))), 1), round(float(np.hypot(cx - cen[i][0], cy - cen[i][1])), 1), int(len(xs))]
    if 444 <= j <= 531:
        dd = np.abs(im - bg).max(2); dd[dot] = 0; dd[OCC] = 0
        cone_m = (b - r > 25)
        dd[cone_m] = 0
        m = (dd > 40).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cs = [c for c in cs if cv2.contourArea(c) > 60]
        if cs:
            c = max(cs, key=cv2.contourArea)
            (cx, cy), (w, h), ang = cv2.minAreaRect(c)
            e['voiture'] = [round(cx, 1), round(cy, 1), round(w, 1), round(h, 1), round(ang, 1)]
    out[j] = e
    print(j, e)
json.dump(out, open('carte.json', 'w'))

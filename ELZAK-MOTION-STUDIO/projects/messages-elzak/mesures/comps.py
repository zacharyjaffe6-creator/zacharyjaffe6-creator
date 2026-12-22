import cv2, numpy as np, sys
sys.argv += []
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
typ = sys.argv[1]
OCC = cv2.imread('occlusion.png', 0) > 0
for j in map(int, sys.argv[2:]):
    f = cv2.imread(R % j).astype(np.int16); bch, r = f[..., 0], f[..., 2]; mx = f.max(2); mn = f.min(2)
    m = {'gris': (mx > 22) & (mx - mn < 30), 'bleu': (bch - r > 60) & (bch > 110), 'clair': mx < 249, 'noir': mx < 140, 'blanc': mn > 190}[typ]
    m = m.astype(np.uint8) * 255; m[OCC] = 0; m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    print(j, [cv2.boundingRect(c) for c in cs if cv2.contourArea(c) > 120])

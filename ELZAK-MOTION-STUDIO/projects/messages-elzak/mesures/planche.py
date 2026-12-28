import cv2, numpy as np, sys
R = '/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/references/ref-1201/reel/%04d.png'
a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
step = int(sys.argv[4]) if len(sys.argv) > 4 else 1
w = int(sys.argv[5]) if len(sys.argv) > 5 else 320
cols = 1920 // w
ims = []
for k in range(a, b, step):
    im = cv2.imread(R % k)[:, :820]; im = cv2.resize(im, (w, int(w * 540 / 820)))
    cv2.putText(im, str(k), (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2); ims.append(im)
while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 85])

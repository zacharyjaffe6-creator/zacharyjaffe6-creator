# Maquette : prépare l'atelier (vue réelle Poly Haven carpentry_shop_02, CC0, redressée et éclairée à contre-jour), ses grains de poussière et les largeurs de lettres.
import cv2, numpy as np, json, os, io
from fontTools.ttLib import TTFont
from PIL import ImageFont
I = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(I, '../../../..')); O = RAC + '/lab/public/surmesure-elzak/film/'
im = cv2.imread(RAC + '/references/ref-1225/polyhaven/carpentry_shop_02.jpg'); H, W = im.shape[:2]
def vue(yaw, pitch, f, w, h):
    x, y = np.meshgrid(np.arange(w) - w / 2, np.arange(h) - h / 2); d = np.stack([x, y, np.full_like(x, f)], -1).astype(float); d /= np.linalg.norm(d, axis=-1, keepdims=True); p, r = np.radians(pitch), np.radians(yaw)
    Y = d[..., 1] * np.cos(p) - d[..., 2] * np.sin(p); Z = d[..., 1] * np.sin(p) + d[..., 2] * np.cos(p); X = d[..., 0] * np.cos(r) + Z * np.sin(r); Z = -d[..., 0] * np.sin(r) + Z * np.cos(r)
    return cv2.remap(im, ((np.arctan2(X, Z) / 2 / np.pi + .5) * W).astype('float32'), ((np.arcsin(np.clip(Y, -1, 1)) / np.pi + .5) * H).astype('float32'), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)
rng = np.random.default_rng(7)
for nom, w, h, f, yaw in (('h', 1920, 1080, 1150, 66), ('v', 1080, 1920, 1250, 66)):
    a = vue(yaw, -2, f, w, h).astype('float32') / 255; g = a.mean(2, keepdims=True); a = g + (a - g) * .55
    x, y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h)); lum = np.exp(-((x - .25) ** 2 / .28 + (y + .22) ** 2 / .22))[..., None]
    a = np.clip(a, 0, 1) ** 1.45 * np.array([.62, .84, 1.12]) * (.38 + 1.25 * lum) + lum ** 2 * np.array([.22, .42, .66]) * .55
    a = np.clip(a * (1 - .55 * (x ** 2 + y ** 2)[..., None].clip(0, 1.3) / 1.3), 0, 1); fl = cv2.GaussianBlur(a, (0, 0), 9); k = np.clip((abs(x) - .5) * 2.4 + (y - .55).clip(0) * 2, 0, 1)[..., None]; a = a * (1 - k) + fl * k
    x0, x1, y0, y1 = [int(q * z) for q, z in zip({'h': (.645, .725, .78, .98), 'v': (.77, .95, .69, .81)}[nom], (w, w, h, h))]; a[y0:y1, x0:x1] = cv2.GaussianBlur(a[y0:y1, x0:x1], (0, 0), 16)   # marque du pot illisible
    a = np.clip(a * 1.45, 0, 1)
    cv2.imwrite(f'{O}atelier_{nom}.jpg', (a * 255).astype('uint8'), [1, 92])
    gr = cv2.GaussianBlur(a.mean(2), (0, 0), 1.2); e = abs(cv2.Laplacian(gr, cv2.CV_32F, ksize=5)); p = (e / e.mean()).clip(0, 6) + 2.2 * gr / gr.mean(); p = (p / p.sum()).ravel()
    i = rng.choice(w * h, 15000, p=p, replace=False); c = (np.clip(a.reshape(-1, 3)[i] * 1.5 + .06, 0, 1) * 255).astype(int)
    json.dump([[int(q % w), int(q // w), int(b), int(gg), int(r)] for q, (r, gg, b) in zip(i, c)], open(f'{O}grains_{nom}.json', 'w'), separators=(',', ':'))
t = TTFont(RAC + '/lab/public/fonts/hanken-grotesk-latin-wght-normal.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0); F = ImageFont.truetype(b, 1000); F.set_variation_by_axes([700])
json.dump({m: F.getlength(m) / 1000 for m in ('Standard', 'St', 'a', 'ndard', 'Aut', 'o', 'matise', 'ELZAK')}, open(I + '/largeurs.json', 'w'), indent=1); print(open(I + '/largeurs.json').read())

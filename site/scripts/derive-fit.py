#!/usr/bin/env python3
"""Passe 12 — versions dérivées pour la section « paires au pied » (originaux intacts) :
détourage (fond uni → alpha) de la vue de profil de chaque paire + de la jambe générée (FLUX schnell, illustration),
calcul de la ligne de cheville (jambe) et du col (chaussure). Sortie : public/img/fit/*.webp + src/fit.json.
Usage : <venv>/bin/python scripts/derive-fit.py [jambe.png]"""
import json, os, sys, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f'{ROOT}/public/img/fit'; os.makedirs(OUT, exist_ok=True)
META = f'{ROOT}/src/fit.json'; meta = json.load(open(META)) if os.path.exists(META) else {'leg': None, 'shoes': {}}
def cut(im, thr, er):
    a = np.asarray(im).astype(np.int16); h, w = a.shape[:2]
    bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    fg = cv2.morphologyEx((np.abs(a - bg).max(axis=2) > thr).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    pad = cv2.copyMakeBorder((1 - fg).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); cv2.floodFill(pad, np.zeros((h + 4, w + 4), np.uint8), (0, 0), 2)
    m = (pad[1:-1, 1:-1] != 2).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8); m = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=er)
    core = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=2); _, l2 = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lut = np.zeros((l2.max() + 1, 3), np.uint8); lut[l2[core > 0]] = np.asarray(im)[core > 0]
    ys, xs = np.where(m > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    al = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.0) * 255).astype(np.uint8)
    return np.dstack([lut[l2], al])[y0:y1, x0:x1], m[y0:y1, x0:x1]
def save(rgba, name, side):
    s = side / max(rgba.shape[:2]); size = (round(rgba.shape[1] * s), round(rgba.shape[0] * s))
    Image.fromarray(rgba, 'RGBA').resize(size, Image.LANCZOS).save(f'{OUT}/{name}.webp', 'WEBP', quality=90, method=4, exact=True)
for it in json.load(open(f'{ROOT}/src/shop.json'))['pin']:
    name = os.path.basename(it['image']).rsplit('.', 1)[0]
    rgba, m = cut(Image.open(f"{ROOT}/public/{it['image']}").convert('RGB'), 16, 2); h, w = m.shape
    top = np.where(m.any(axis=0), m.argmax(axis=0), h).astype(float); cx = .71 * w; cy = float(np.median(top[int(.66 * w):int(.76 * w)]))   # col : ouverture côté talon
    save(rgba, name, 1000); meta['shoes'][name] = {'w': w, 'h': h, 'cx': round(float(cx / w), 4), 'cy': round(float(cy / h), 4)}; print(name, meta['shoes'][name], flush=True)
if len(sys.argv) > 1:
    # jambe générée sur fond vert (chroma) : on retire le vert, la chaussette blanche reste ; bords dévertis
    im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).copy(); r, g, bl = [a[..., k].astype(np.int16) for k in range(3)]
    m = (~((g > r + 35) & (g > bl + 35))).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8); m = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=2)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]).astype(np.int16)).astype(np.uint8)   # décontamination du vert
    lum = a.max(axis=2); wsk = lum > 120; a[wsk] = np.repeat(np.maximum(a[wsk][:, 0], a[wsk][:, 2])[:, None], 3, axis=1)   # chaussette : blanc neutre (plus de reflet vert)
    ys, xs = np.where(m > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    al = (np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5) - .5) * 4 + .5, 0, 1) * 255).astype(np.uint8)
    rgba, m = np.dstack([a, al])[y0:y1, x0:x1], m[y0:y1, x0:x1]; h, w = m.shape
    cen = lambda r: np.where(m[r])[0].mean() if m[r].any() else w / 2
    if np.mean([cen(r) for r in range(int(.93 * h), h - 2)]) > cen(int(.6 * h)): rgba, m = rgba[:, ::-1].copy(), m[:, ::-1].copy()   # pied vers la gauche, comme les chaussures
    wd = m.sum(axis=1).astype(float); wd = np.convolve(wd, np.ones(9) / 9, 'same'); r0, r1 = int(.84 * h), int(.9 * h); ay = r0 + int(np.argmin(wd[r0:r1])); xs = np.where(m[ay])[0]
    cols = np.where(m[ay:].any(axis=0))[0]
    save(rgba, 'leg', 1200); meta['leg'] = {'src': 'img/fit/leg.webp', 'w': w, 'h': h, 'ax': round(float(xs.mean()) / w, 4), 'ay': round(ay / h, 4), 'foot': round(float(cols.max() - cols.min()) / w, 4), 'fx': round(float(cols.min()) / w, 4)}; print('leg', meta['leg'])
json.dump(meta, open(META, 'w'), indent=1)

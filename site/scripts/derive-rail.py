#!/usr/bin/env python3
"""Passe 11 — versions dérivées des 8 photos du portant (originaux intacts) :
détourage (fond studio uni → alpha, remplissage depuis les bords) + carte de profondeur Depth Anything V2 Small.
Sortie : public/img/derive/<nom>.webp (RGBA recadré) et <nom>-d.jpg (profondeur, même cadrage).
Usage : <venv>/bin/python scripts/derive-rail.py"""
import json, os, sys, numpy as np, cv2
from PIL import Image
os.environ.setdefault('HF_HUB_OFFLINE', '1')
from transformers import pipeline
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
shop = json.load(open(f'{ROOT}/src/shop.json'))
pipe = pipeline('depth-estimation', model='depth-anything/Depth-Anything-V2-Small-hf')
ALL = '--all' in sys.argv   # passe 13 : toutes les photos de la boutique (fiches produit en relief)
items = [it for k, v in shop.items() if isinstance(v, list) for it in v if isinstance(it, dict) and it.get('image')] if ALL else shop['hero']
if isinstance(shop.get('feature'), dict) and ALL: items.append(shop['feature'])
seen = set()
for it in items:
    src = f"{ROOT}/public/{it['image']}"; name = os.path.basename(src).rsplit('.', 1)[0]
    if name in seen or (ALL and os.path.exists(f'{ROOT}/public/img/derive/{name}.webp')): continue
    seen.add(name)
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16); h, w = a.shape[:2]
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), axis=0)
    diff = np.abs(a - bg).max(axis=2)
    fg = (diff > 9).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    # le fond = ce qui est « couleur de fond » ET relié au bord
    inv = (1 - fg).astype(np.uint8); pad = cv2.copyMakeBorder(inv, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
    m = np.zeros((pad.shape[0] + 2, pad.shape[1] + 2), np.uint8); cv2.floodFill(pad, m, (0, 0), 2)
    mask = (pad[1:-1, 1:-1] != 2).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask); keep = np.zeros_like(mask)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 0.002 * h * w: keep[lab == i] = 1
    mask = cv2.erode(keep, np.ones((5, 5), np.uint8), iterations=3)
    # couleurs prolongées hors de la silhouette (plus proche pixel du vêtement) : pas de liseré de fond sur la tranche du relief
    core = cv2.erode(mask, np.ones((5, 5), np.uint8), iterations=2); _, lab2 = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lut = np.zeros((lab2.max() + 1, 3), np.uint8); lut[lab2[core > 0]] = np.asarray(im)[core > 0]; bled = lut[lab2]
    alpha = np.clip((cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 5) - .5) * 5 + .5, 0, 1)   # contour lissé (l'érosion carrée laissait des marches)
    ys, xs = np.where(mask > 0); x0, x1, y0, y1 = max(xs.min() - 4, 0), min(xs.max() + 5, w), max(ys.min() - 4, 0), min(ys.max() + 5, h)
    d = np.asarray(pipe(im)['depth'].resize((w, h))).astype(np.float32)
    lo, hi = np.percentile(d[mask > 0], [2, 98]); d = np.clip((d - lo) / max(hi - lo, 1e-3), 0, 1)
    dome = cv2.distanceTransform(mask, cv2.DIST_L2, 5); dome = np.clip(dome / (0.06 * w), 0, 1) ** 0.6   # bords qui s'arrondissent
    d = cv2.GaussianBlur((0.55 * d + 0.45) * dome, (0, 0), 2.0) * cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 3)
    rgba = np.dstack([bled, (alpha * 255).astype(np.uint8)])[y0:y1, x0:x1]; dc = (d[y0:y1, x0:x1] * 255).astype(np.uint8)
    s = 900 / max(rgba.shape[:2]); size = (round(rgba.shape[1] * s), round(rgba.shape[0] * s))
    out = f'{ROOT}/public/img/derive/{name}'
    Image.fromarray(rgba, 'RGBA').resize(size, Image.LANCZOS).save(out + '.webp', 'WEBP', quality=90, method=4, exact=True)  # exact : couleurs prolongées conservées sous l'alpha (sinon liseré)
    Image.fromarray(dc, 'L').resize((size[0] // 2, size[1] // 2), Image.LANCZOS).save(out + '-d.jpg', quality=88)
    print(name, size, flush=True)

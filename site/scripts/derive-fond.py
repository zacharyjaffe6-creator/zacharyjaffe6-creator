#!/usr/bin/env python3
"""Passe 15A — détourage en lot de tout le catalogue par le fond (gratuit, local, ~1 min pour 362 images), WebP transparent.
Les photos du catalogue ont toutes le même fond uni (#efefef). Le fond relié au bord devient transparent ;
la zone d'ombre claire autour du produit devient un noir semi-transparent (même rendu qu'un fondu « multiply », mais sans carré).
Les photos d'origine (public/img/c/) ne sont pas modifiées ; sortie dans public/img/c/k/, rognée au produit, 720 px max. Cache : une image déjà faite n'est pas refaite.
Le détourage par réseau de neurones (scripts/derive-catalogue.py, rembg) reste disponible : ~3 s par image avec isnet, ~20 s avec BiRefNet sur ce Mac.
Usage : rb/bin/python scripts/derive-fond.py"""
import os, glob, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out = 'public/img/c/', 'public/img/c/k/'
os.makedirs(out, exist_ok=True); n = 0
for f in sorted(glob.glob(src + '*.webp')):
    o = out + os.path.basename(f)
    if os.path.exists(o): continue
    im = Image.open(f).convert('RGB'); im.thumbnail((900, 900)); a = np.asarray(im).astype(np.int16); h, w, _ = a.shape
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0)
    lum = a.mean(axis=2); bl = bg.mean(); sat = a.max(axis=2) - a.min(axis=2); dist = np.abs(a - bg).max(axis=2)
    soft = (sat < 14) & (lum <= bl + 4) & (lum > bl - 34)  # fond et ombre claire
    lab, _ = ndi.label(soft); ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); ids = ids[ids > 0]
    reg = np.isin(lab, ids)
    alpha = np.full((h, w), 255.0); alpha[reg] = np.clip((bl - lum[reg]) / bl, 0, 1) * 255
    alpha[reg & (dist < 5)] = 0
    rgb = a.copy(); rgb[reg] = 0
    alpha = ndi.gaussian_filter(alpha, 0.6)
    r = Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), 'RGBA')
    bb = Image.fromarray((alpha > 40).astype(np.uint8) * 255).getbbox()
    if bb: p = 14; r = r.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(w, bb[2] + p), min(h, bb[3] + p)))
    r.thumbnail((720, 720)); r.save(o, 'WEBP', quality=88); n += 1
print(n, 'images')

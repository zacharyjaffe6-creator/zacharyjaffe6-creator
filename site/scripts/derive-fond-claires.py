#!/usr/bin/env python3
"""Correction 15A — pièces claires (scripts/claires.txt) : seul le fond RELIÉ AU BORD de l'image devient transparent.
Aucune zone blanche ou claire à l'intérieur du vêtement n'est retirée (pas de « matte d'ombre » comme dans derive-fond.py).
Le fond est d'abord érodé avant de chercher ce qui touche le bord : une fuite par un passage étroit (bord du vêtement de la couleur du fond) est bloquée.
Quand le détourage rembg de la pièce existe (public/img/c/r/) ET qu'il conserve tout le produit, c'est lui qui est copié dans k/.
Usage : rb/bin/python scripts/derive-fond-claires.py"""
import os, shutil, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out, rb = 'public/img/c/', 'public/img/c/k/', 'public/img/c/r/'
n = m = 0; rej = []
for name in [l.strip() for l in open('scripts/claires.txt') if l.strip()]:
    im = Image.open(src + name).convert('RGB'); im.thumbnail((900, 900)); a = np.asarray(im).astype(np.int16); h, w, _ = a.shape
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0)
    cand = np.abs(a - bg).max(axis=2) < 7
    core = ndi.binary_erosion(cand, iterations=4, border_value=1)
    lab, _ = ndi.label(core); ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); ids = ids[ids > 0]
    fond = ndi.binary_dilation(np.isin(lab, ids), iterations=5) & cand
    fond = ndi.binary_dilation(fond, iterations=1)  # retire le liseré clair au bord
    alpha = ndi.gaussian_filter(np.where(fond, 0.0, 255.0), 0.7)
    r = Image.fromarray(np.dstack([a, alpha]).astype(np.uint8), 'RGBA')
    bb = Image.fromarray((alpha > 40).astype(np.uint8) * 255).getbbox()
    if bb: p = 14; r = r.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(w, bb[2] + p), min(h, bb[3] + p)))
    r.thumbnail((720, 720))
    if os.path.exists(rb + name):  # garde-fou : rembg n'est gardé que s'il conserve tout le produit (il efface parfois un vêtement blanc)
        g = Image.open(rb + name).convert('RGBA'); ka = np.asarray(r)[..., 3] > 128; ga = np.asarray(g)[..., 3] > 128
        same = abs(g.width / g.height - r.width / r.height) < 0.06 * (r.width / r.height) and ga.mean() > ka.mean() * 0.93
        if same: g.save(out + name, 'WEBP', quality=88); m += 1; continue
        rej.append(name)
    r.save(out + name, 'WEBP', quality=88); n += 1
print(n, 'par le fond,', m, 'par rembg ; rembg refusé :', rej)

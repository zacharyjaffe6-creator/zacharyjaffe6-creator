#!/usr/bin/env python3
"""Correction 15A — liste les pièces claires du catalogue (celles que le détourage par le fond troue).
Une pièce est « claire » si une part notable de ses pixels est proche du fond (#efefef) : blanc, crème, gris clair.
Sortie : scripts/claires.txt (un fichier par ligne), à passer à scripts/derive-catalogue.py (rembg).
Usage : rb/bin/python scripts/derive-claires.py"""
import glob, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
out = []
for f in sorted(glob.glob('public/img/c/*.webp')):
    im = Image.open(f).convert('RGB'); im.thumbnail((300, 300)); a = np.asarray(im).astype(np.int16)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0); bl = bg.mean()
    lum = a.mean(axis=2); sat = a.max(axis=2) - a.min(axis=2); dist = np.abs(a - bg).max(axis=2)
    exact = dist < 5; lab, _ = ndi.label(exact); ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); fond = np.isin(lab, ids[ids > 0])
    prod = ndi.binary_fill_holes(~fond); n = prod.sum()
    if not n: continue
    clair = prod & (sat < 22) & (lum > bl - 45)  # pixels du produit proches du fond
    if clair.sum() / n > 0.10: out.append(os.path.basename(f))
open('scripts/claires.txt', 'w').write('\n'.join(out) + '\n'); print(len(out), 'pièces claires')

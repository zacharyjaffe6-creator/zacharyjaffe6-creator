#!/usr/bin/env python3
"""Passe 15A — détourage en lot de tout le catalogue avec rembg (gratuit, local), WebP transparent.
Les photos d'origine (public/img/c/) ne sont pas modifiées ; sortie dans public/img/c/k/ (rognée au produit, 720 px max).
Résultat en cache : une image déjà détourée n'est pas refaite.
Usage : rb/bin/python scripts/derive-catalogue.py [modèle] [part] [parts]   (venv : voir scripts/derive-rembg.py)"""
import sys, os, glob, time
from PIL import Image
from rembg import remove, new_session
model = sys.argv[1] if len(sys.argv) > 1 else 'isnet-general-use'  # birefnet-general-lite : ~20 s par image sur ce Mac, trop lent pour 362 images
shard, shards = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1)  # plusieurs processus en parallèle
src, out = 'public/img/c/', 'public/img/c/r/'  # r/ = rembg ; copié ensuite dans k/
os.makedirs(out, exist_ok=True)
s = new_session(model); t0 = time.time(); n = 0
files = [src + l.strip() for l in open('scripts/claires.txt') if l.strip()] if os.path.exists('scripts/claires.txt') else sorted(glob.glob(src + '*.webp'))  # pièces claires seulement (scripts/derive-claires.py)
for f in files[shard::shards]:
    o = out + os.path.basename(f)
    if os.path.exists(o): continue
    im = Image.open(f).convert('RGB'); im.thumbnail((900, 900))
    r = remove(im, session=s, post_process_mask=True); bb = r.getbbox()
    if bb: p = 14; r = r.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(r.width, bb[2] + p), min(r.height, bb[3] + p)))
    r.thumbnail((720, 720)); r.save(o, 'WEBP', quality=86); n += 1
    if n % 10 == 0: print(n, round(time.time() - t0), 's', flush=True)
print('fini', n, round(time.time() - t0), 's', flush=True)

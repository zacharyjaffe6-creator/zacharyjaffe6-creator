# Détourages pleins de tout le catalogue pour le ciel : derive-nuit/<handle>.webp (BiRefNet, passe 16) rogné à la pièce. Sortie : public/img/c/o/<handle>.webp.
# Remplace img/c/k et img/c/m : « m » était fait pour un fond clair (le blanc y est transparent). Usage : python scripts/derive-voll.py
import glob, os, numpy as np
from PIL import Image
os.makedirs('public/img/c/o', exist_ok=True); n = 0
for f in sorted(glob.glob('derive-nuit/*.webp')):
    im = Image.open(f).convert('RGBA'); a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 12)
    if not len(ys): print('vide', f); continue
    im = im.crop((max(0, xs.min() - 6), max(0, ys.min() - 6), min(im.width, xs.max() + 7), min(im.height, ys.max() + 7))); im.save(f'public/img/c/o/{os.path.basename(f)}', quality=88, method=5); n += 1
print(n)

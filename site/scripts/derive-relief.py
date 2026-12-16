"""Passe 20 — relief réel (Depth Anything V2 Small, local) de quelques paires, pour les tourner en 3D sur Über uns. Sortie : public/img/relief/<h>.webp (image) et <h>-t.png (profondeur)."""
import sys, numpy as np, torch
from PIL import Image
from scipy import ndimage as N
from transformers import pipeline
d = pipeline('depth-estimation', 'depth-anything/Depth-Anything-V2-Small-hf', device='mps' if torch.backends.mps.is_available() else 'cpu')
for h in sys.argv[1:]:
    import os; src = next(p for p in (f'public/img/c/k/{h}.webp', f'public/img/c/m/{h}.webp') if os.path.exists(p)); a = Image.open(src).convert('RGBA'); print(h, a.size); b = Image.new('RGBA', (a.width + 160, a.height + 160), (236, 234, 230, 255)); b.alpha_composite(a, (80, 80)); z = np.asarray(d(b.convert('RGB'))['predicted_depth'].float().cpu()); z = np.asarray(Image.fromarray(z).resize(b.size, Image.BICUBIC))[80:-80, 80:-80]
    m = np.asarray(a)[..., 3] > 128; i = N.distance_transform_edt(~N.binary_erosion(m, iterations=5), return_distances=False, return_indices=True); z = z[tuple(i)]; lo, hi = np.percentile(z[m], [2, 99]); z = np.clip((z - lo) / (hi - lo), 0, 1); e = np.clip(N.distance_transform_edt(m) / (a.height * .16), 0, 1); z = (.55 * z + .45) * np.sqrt(1 - (1 - e) ** 2); z = N.gaussian_filter(z, a.height * .006)
    Image.fromarray((z * 255).astype('uint8')).resize((320, round(320 * a.height / a.width)), Image.LANCZOS).save(f'public/img/relief/{h}-t.png'); a.save(f'public/img/relief/{h}.webp', quality=92)

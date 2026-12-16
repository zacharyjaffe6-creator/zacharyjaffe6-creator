"""Passe 20 — pièces dont le détourage a échoué au contrôle : silhouette pleine tirée de la photo d'origine (fond blanc),
trous rebouchés, bord adouci. Nécessaire sur le portant du Shop, où le fond est sombre. Sortie : public/img/c/v/."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
for h in sys.argv[1:]:
    a = np.asarray(Image.open(f'public/img/c/m/{h}.webp').convert('RGBA')).astype(float) / 255; al = a[..., 3]
    rgb = a[..., :3] * al[..., None] + (1 - al[..., None]); m = al > .07; m = N.binary_closing(np.pad(m, 20), iterations=9)[20:-20, 20:-20]; m = N.binary_fill_holes(m); l, n = N.label(m); s = N.sum(m, l, range(1, n + 1)); m = l == 1 + np.argmax(s)
    m = N.binary_erosion(N.binary_opening(m, iterations=3), iterations=2); s = np.clip(N.gaussian_filter(m.astype(float), 1.1) * 1.6 - .5, 0, 1)
    Image.fromarray((np.dstack([rgb, s]) * 255).astype('uint8')).save(f'public/img/c/v/{h}.webp', quality=90, method=6)

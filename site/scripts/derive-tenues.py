# Détoure les vraies photos de looks de SN (pages publiques snstore.ch/pages/lookbook/…).
# v2 (haute définition) : masque BiRefNet, bord lissé en pleine résolution
# et retrait de la couleur du fond sur le contour (estimate_foreground_ml).
# Les photos d'origine restent intactes dans <dossier source> ; dérivés dans public/img/tenues/.
# Usage : <venv>/bin/python scripts/derive-tenues.py <dossier des photos téléchargées> [id …]
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
from pymatting import estimate_foreground_ml
SRC = sys.argv[1]; ONLY = sys.argv[2:]; OUT = 'public/img/tenues/'
LOOKS = {'vandy-womens': 'Lookbook1-Look3-Desktop-Vandythepink-2.jpg', 'thug-armor-tribal': 'Lookbook5-Look10-Desktop-Thugclub.jpg',
         'bape-womens': 'Lookbook3-Look2-Desktop-Bape.jpg', 'blackweek-1': 'Lookbook4-Look1-BlackWeek.jpg',
         'thug-all-white': 'Lookbook5-Look2-Desktop-Thugclub.jpg', 'blackweek-3': 'Lookbook4-Look3-BlackWeek.jpg'}
ses = new_session('birefnet-general')
for k, f in LOOKS.items():
    if ONLY and k not in ONLY: continue
    im = Image.open(os.path.join(SRC, f)).convert('RGB'); W, H = im.size
    a = np.asarray(remove(im, session=ses, only_mask=True)).astype(np.float64) / 255  # masque doux, pleine taille
    m = a > .5; lab, n = nd.label(m)
    if n > 1:  # ne garder que la personne (plus grand ensemble)
        sz = nd.sum(m, lab, range(1, n + 1)); keep = nd.binary_dilation(lab == (1 + int(np.argmax(sz))), iterations=12); a = np.where(keep, a, 0); m = a > .5
    ys, xs = np.where(m); p = 24; x0, y0, x1, y1 = max(0, xs.min() - p), max(0, ys.min() - p), min(W, xs.max() + p), min(H, ys.max() + p)
    rgb = np.asarray(im)[y0:y1, x0:x1].astype(np.float64) / 255; a = a[y0:y1, x0:x1]
    # Bord : masque doux BiRefNet en pleine taille, lissé (1 px) puis resserré d'environ 1 px vers l'intérieur
    # pour ne garder aucun liseré de fond. (L'alpha matting « forme close » a été essayé : il déchire le bas
    # des pantalons sombres sur l'ombre au sol, donc il n'est pas utilisé.)
    g = nd.gaussian_filter(a, max(1.0, H / 1600))
    al = np.clip((g - .42) / .36, 0, 1); al = al * al * (3 - 2 * al)
    fgc = estimate_foreground_ml(rgb, al)
    out = Image.fromarray((np.dstack([np.clip(fgc, 0, 1), al]) * 255).round().astype(np.uint8), 'RGBA')
    out.thumbnail((1400, 1800), Image.LANCZOS); out.save(OUT + k + '.webp', 'WEBP', quality=92, method=6); print(k, out.size, os.path.getsize(OUT + k + '.webp') // 1024, 'Ko', flush=True)

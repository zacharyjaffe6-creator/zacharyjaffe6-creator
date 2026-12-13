# Passe 15B : détoure les vraies photos de looks de SN (pages publiques snstore.ch/pages/lookbook/…)
# avec BiRefNet. Les photos d'origine restent intactes dans <dossier source> ; dérivés dans public/img/tenues/.
# Usage : <venv>/bin/python scripts/derive-tenues.py <dossier des photos téléchargées>
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
SRC = sys.argv[1]; OUT = 'public/img/tenues/'
LOOKS = {'vandy-womens': 'Lookbook1-Look3-Desktop-Vandythepink-2.jpg', 'thug-armor-tribal': 'Lookbook5-Look10-Desktop-Thugclub.jpg',
         'bape-womens': 'Lookbook3-Look2-Desktop-Bape.jpg', 'blackweek-1': 'Lookbook4-Look1-BlackWeek.jpg',
         'thug-all-white': 'Lookbook5-Look2-Desktop-Thugclub.jpg', 'blackweek-3': 'Lookbook4-Look3-BlackWeek.jpg'}
ses = new_session('birefnet-general')
for k, f in LOOKS.items():
    if os.path.exists(OUT + k + '.webp'): continue
    im = Image.open(os.path.join(SRC, f)).convert('RGB'); im.thumbnail((1500, 1500))
    r = remove(im, session=ses, post_process_mask=True)
    a = np.asarray(r)[..., 3]; m = a > 128
    lab, n = nd.label(m)
    if n > 1:  # ne garder que la personne (plus grand ensemble)
        sz = nd.sum(m, lab, range(1, n + 1)); keep = lab == (1 + int(np.argmax(sz)))
        arr = np.asarray(r).copy(); arr[..., 3] = np.where(keep, a, 0); r = Image.fromarray(arr, 'RGBA'); m = keep
    ys, xs = np.where(m); r = r.crop((max(0, xs.min() - 8), max(0, ys.min() - 8), xs.max() + 9, ys.max() + 9))
    r.thumbnail((1100, 1300)); r.save(OUT + k + '.webp', 'WEBP', quality=90); print(k, r.size, flush=True)

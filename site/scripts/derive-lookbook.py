# Passe 15C : photos des Lookbooks publics de snstore.ch pour les Beiträge et le profil.
# Originaux intacts dans <dossier source> ; dérivés (4:5, 1000 px de large, WebP) dans public/img/lb/.
# Usage : <venv>/bin/python scripts/derive-lookbook.py <dossier des photos téléchargées>
import sys, os
from PIL import Image
SRC = sys.argv[1]; OUT = 'public/img/lb/'
for f in sorted(os.listdir(SRC)):
    if not f.lower().endswith('.jpg'): continue
    im = Image.open(os.path.join(SRC, f)).convert('RGB'); w, h = im.size
    if f.startswith('Lookbook4-Look3'):  # photo livrée dans un cadre noir : on garde l'image intérieure
        bb = im.point(lambda v: 255 if v > 24 else 0).convert('L').getbbox(); im = im.crop(bb); w, h = im.size
    t = min(h, int(w * 1.25)); tw = min(w, int(t / 1.25)); x = (w - tw) // 2; y = max(0, int((h - t) * .35))
    im = im.crop((x, y, x + tw, y + t)); im.thumbnail((1000, 1250)); n = f[:-4].lower() + '.webp'; im.save(OUT + n, 'WEBP', quality=84); print(n, im.size)

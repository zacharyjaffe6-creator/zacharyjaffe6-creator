#!/usr/bin/env python3
"""Passe 14A — détourage des chaussettes avec rembg (gratuit, local), en PNG transparent.
Les photos d'origine (public/img/p/) ne sont pas modifiées ; les dérivés vont dans public/img/sticker/ (conversion WebP : voir README).
Installation (Python 3.12, hors dépôt) : python3.12 -m venv rb && rb/bin/pip install "rembg[cpu]" pillow
Modèles : birefnet-general-lite pour la chaussette blanche (isnet et u2net la déchirent), isnet-general-use pour la noire.
Usage : rb/bin/python scripts/derive-rembg.py <dossier de sortie>"""
import sys
from PIL import Image
from rembg import remove, new_session

SRC = 'public/img/p/'
JOBS = {'sn-zuerich-crew-socks-white-1': 'birefnet-general-lite', 'sn-zuerich-crew-socks-black-1': 'isnet-general-use'}
out_dir = sys.argv[1] if len(sys.argv) > 1 else '.'
for handle, model in JOBS.items():
    im = Image.open(SRC + handle + '.jpg').convert('RGB')
    out = remove(im, session=new_session(model), post_process_mask=True)
    out = out.crop(out.getbbox())
    out.save(f'{out_dir}/{handle}.png')
    print(handle, model, out.size)

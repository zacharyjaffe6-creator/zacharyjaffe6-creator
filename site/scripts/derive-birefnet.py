#!/usr/bin/env python3
"""Passe 16-NUIT — détourage de qualité de tout le catalogue avec BiRefNet (rembg, gratuit, local), un seul processus.
Les photos d'origine (public/img/c/*.webp) ne sont pas modifiées. Sortie : derive-nuit/<produit>.webp (RGBA, image entière non rognée, 900 px max),
hors du dossier public : l'intégration et le contrôle pièce par pièce se font en passe 16A.
Cache : une image déjà faite n'est pas refaite, on peut donc relancer après une interruption.
Lancement (ne s'arrête pas à la fermeture de la session, empêche la mise en veille) :
  nohup caffeinate -i <venv>/bin/python scripts/derive-birefnet.py >> docs/detourage-nuit.log 2>&1 &
Le venv est décrit dans scripts/derive-rembg.py."""
import sys, os, glob, time
from PIL import Image
from rembg import remove, new_session
model = sys.argv[1] if len(sys.argv) > 1 else 'birefnet-general'
src, out = 'public/img/c/', 'derive-nuit/'
os.makedirs(out, exist_ok=True)
files = sorted(glob.glob(src + '*.webp')); todo = [f for f in files if not os.path.exists(out + os.path.basename(f))]
print(time.strftime('%F %T'), 'début', model, len(files), 'photos,', len(todo), 'à faire', flush=True)
s = new_session(model); print(time.strftime('%F %T'), 'modèle chargé', flush=True)
t0 = time.time()
for n, f in enumerate(todo, 1):
    t = time.time(); name = os.path.basename(f)
    try:
        im = Image.open(f).convert('RGB'); im.thumbnail((900, 900))
        r = remove(im, session=s, post_process_mask=True)
        r.save(out + name + '.tmp', 'WEBP', quality=92); os.replace(out + name + '.tmp', out + name)
        left = (time.time() - t0) / n * (len(todo) - n)
        print(time.strftime('%T'), f'{n}/{len(todo)}', name, f'{time.time() - t:.1f}s', f'reste ~{left / 60:.0f} min', flush=True)
    except Exception as e:
        print(time.strftime('%T'), 'ERREUR', name, repr(e), flush=True)
print(time.strftime('%F %T'), 'fini', len(glob.glob(out + '*.webp')), 'images', flush=True)

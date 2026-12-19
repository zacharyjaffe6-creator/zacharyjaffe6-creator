#!/usr/bin/env python3
"""Refaire le test de détourage (isnet-general-use vs birefnet-general) sur des photos choisies.

Les résultats sont écrits HORS du dépôt (par défaut /tmp/sn-cutout-test) : ne les ajoutez pas au dépôt
tant que les droits de modification des visuels ne sont pas établis (voir docs/IMAGE-RIGHTS.md).
Chaque image est traitée dans son propre processus (BiRefNet consomme beaucoup de mémoire).

Usage : python3 scripts/cutout-test.py --python /chemin/venv/bin/python [--out DIR] fichier1.jpg fichier2.jpg ...
(fichiers relatifs à public/img/p/ ; le venv doit contenir `rembg[cpu]` et Pillow)."""
import argparse, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKER = r'''
import sys
from rembg import remove, new_session
from PIL import Image
model, src, dst = sys.argv[1:4]
out = remove(Image.open(src).convert("RGB"), session=new_session(model)); out.save(dst)
h = out.getchannel("A").histogram(); n = sum(h)
print(f"{model:18} {src.rsplit('/',1)[1][:40]:40} opaque {sum(h[250:])/n*100:5.1f} %  semi {sum(h[6:250])/n*100:4.1f} %")
'''
BOARD = r'''
import sys, os
from PIL import Image, ImageDraw
out, models, names = sys.argv[1], sys.argv[2].split(","), sys.argv[3:]
S = 300
def checker(w, h, c=14):
    im = Image.new("RGB", (w, h), "#fff"); d = ImageDraw.Draw(im)
    for y in range(0, h, c):
        for x in range(0, w, c):
            if (x//c + y//c) % 2: d.rectangle([x, y, x+c-1, y+c-1], fill="#c8c8c8")
    return im
def on(bg, cut):
    b = bg.convert("RGBA"); b.alpha_composite(cut); return b.convert("RGB")
board = Image.new("RGB", (S*(1+2*len(models)), S*len(names)), "white")
for r, (src, stem) in enumerate((n.split("|") for n in names)):
    o = Image.open(src).convert("RGB"); W, H = o.size; cols = [o]
    for m in models:
        c = Image.open(f"{out}/{m}__{stem}.png").convert("RGBA")
        cols += [on(checker(W, H), c), on(Image.new("RGB", (W, H), "#1b1b1d"), c)]
    for i, im in enumerate(cols): board.paste(im.resize((S, S)), (i*S, r*S))
board.save(f"{out}/comparaison.jpg", quality=88); print("planche :", f"{out}/comparaison.jpg")
'''
ap = argparse.ArgumentParser(); ap.add_argument('--python', required=True); ap.add_argument('--out', default='/tmp/sn-cutout-test')
ap.add_argument('--models', default='isnet-general-use,birefnet-general'); ap.add_argument('files', nargs='+')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
if os.path.abspath(a.out).startswith(ROOT): raise SystemExit('Refusé : écrivez les résultats hors du dépôt.')
pairs = []
for f in a.files:
    src = f'{ROOT}/public/img/p/{f}'; stem = f.rsplit('.', 1)[0]; pairs.append(f'{src}|{stem}')
    for m in a.models.split(','):
        subprocess.run([a.python, '-I', '-c', WORKER, m, src, f'{a.out}/{m}__{stem}.png'], check=True)
subprocess.run([a.python, '-I', '-c', BOARD, a.out, a.models, *pairs], check=True)

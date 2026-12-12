#!/usr/bin/env python3
"""Passe 16A : planche-contact de TOUT le catalogue sur le fond du site (#f6f3ee), 48 pièces par page.
Détourages (k/) posés avec leur alpha ; replis (m/, photo d'origine) marqués d'un point noir.
Usage : <venv>/bin/python scripts/planche-tout.py <dossier de sortie>"""
import sys, os, json
from PIL import Image, ImageDraw
mul = set(json.load(open('src/multiply.json')))
names = sorted(f[:-5] for f in os.listdir('derive-nuit') if f.endswith('.webp'))
C, R, S = 8, 6, 225; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for p in range(0, len(names), C * R):
    sheet = Image.new('RGB', (C * S, R * S), (246, 243, 238)); d = ImageDraw.Draw(sheet)
    for i, n in enumerate(names[p:p + C * R]):
        x0, y0 = (i % C) * S, (i // C) * S
        if n in mul:
            im = Image.open('public/img/c/m/' + n + '.webp').convert('RGBA'); im.thumbnail((S - 12, S - 12))
            sheet.paste(im, (x0 + (S - im.width) // 2, y0 + (S - im.height) // 2), im); d.ellipse((x0 + 6, y0 + 6, x0 + 16, y0 + 16), fill=(0, 0, 0))
        else:
            im = Image.open('public/img/c/k/' + n + '.webp').convert('RGBA'); im.thumbnail((S - 12, S - 12))
            sheet.paste(im, (x0 + (S - im.width) // 2, y0 + (S - im.height) // 2), im)
    sheet.save(f'{out}/planche-{p // (C * R) + 1}.png')
print(len(names), 'pièces,', len(mul), 'en multiply')

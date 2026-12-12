#!/usr/bin/env python3
"""Planche-contact des pièces claires détourées, posées sur le fond du site (#f6f3ee). Usage : rb/bin/python scripts/planche-claires.py <sortie.png> [début] [fin]"""
import sys
from PIL import Image
names = [l.strip() for l in open('scripts/claires.txt') if l.strip()]; a, b = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, len(names)); names = names[a:b]
C, S = 10, 170; rows = (len(names) + C - 1) // C
sheet = Image.new('RGB', (C * S, rows * S), (246, 243, 238))
for i, n in enumerate(names):
    im = Image.open('public/img/c/k/' + n).convert('RGBA'); im.thumbnail((S - 14, S - 14))
    sheet.paste(im, ((i % C) * S + (S - im.width) // 2, (i // C) * S + (S - im.height) // 2), im)
sheet.save(sys.argv[1]); print(len(names), sheet.size)

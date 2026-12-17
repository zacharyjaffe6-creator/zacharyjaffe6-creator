"""Passe 22 — couleur dominante de chaque pièce (détourage), pour teinter son post et sa fiche. Sortie : src/farben.json {handle: "#rrggbb"}"""
import json, os, colorsys, numpy as np
from PIL import Image
c = json.load(open('public/catalogue.json')); out = {}
for p in c:
    f = next((x for x in (f'public/img/c/{d}/{p["handle"]}.webp' for d in ('k', 'v', 'm')) if os.path.exists(x)), None)
    if not f: continue
    a = np.asarray(Image.open(f).convert('RGBA').resize((72, 72))).reshape(-1, 4).astype(float); a = a[a[:, 3] > 200][:, :3] / 255
    if not len(a): continue
    mx, mn = a.max(1), a.min(1); s = (mx - mn) / np.maximum(mx, .02); w = .04 + s * mx; k = (a * 5.99).astype(int); key = k[:, 0] * 36 + k[:, 1] * 6 + k[:, 2]; best = max(set(key), key=lambda q: w[key == q].sum()); m = a[key == best]; r = np.average(m, axis=0, weights=w[key == best]); out[p['handle']] = '#%02x%02x%02x' % tuple(int(v * 255) for v in r)
json.dump(out, open('src/farben.json', 'w'), separators=(',', ':')); print(len(out))

"""Contrôle V3 — raccords entre passes, éclats, contraste des textes. À lancer depuis ELZAK-MOTION-STUDIO.
  python3 controle_raccords.py doubles   : même image rendue dans deux passes (écart de lumière, décalage en px)
  python3 controle_raccords.py eclats    : pixels quasi blancs par image dans la zone des blocs
  python3 controle_raccords.py contraste : contraste texte / verre (WCAG) là où un texte est affiché
  python3 controle_raccords.py suite     : saut d'image à image (lumière) comparé à ses voisins"""
import sys, os, numpy as np
from PIL import Image
R = 'renders/surmesure-elzak/'; REP = [('demo3-verre-eclats', range(73, 105)), ('demo3-verre-ouverture', range(13, 25)), ('demo3-verre-ouverture2', range(25, 37))]
def chemin(f):
    for d, r in REP:
        if f in r: return f'{R}{d}/f_{f:04d}.png'
    return f'{R}demo3-verre/f_{f:04d}.png'
def lit(p, t=(960, 540)): return np.asarray(Image.open(p).convert('RGB').resize(t, Image.BOX)).astype(np.float32)
def lum(a): a = (a / 255.0) ** 2.2; return a @ np.array([.2126, .7152, .0722])
def decal(a, b):
    a, b = a - a.mean(), b - b.mean(); c = np.fft.fft2(a) * np.conj(np.fft.fft2(b)); c = np.fft.ifft2(c / (abs(c) + 1e-6)).real
    y, x = np.unravel_index(c.argmax(), c.shape); return (x + 480) % 960 - 480, (y + 270) % 540 - 270
m = sys.argv[1]
if m == 'doubles':
    for d, r in REP:
        for f in r:
            p, q = f'{R}demo3-verre/f_{f:04d}.png', f'{R}{d}/f_{f:04d}.png'
            if not (os.path.exists(p) and os.path.exists(q)): continue
            a, b = lit(p), lit(q); e = abs(a - b)
            print(f, 'lumière moy. %.2f → %.2f /255' % (a.mean(), b.mean()), '| écart moyen %.2f, 99,9e centile %.0f' % (e.mean(), np.percentile(e, 99.9)), '| décalage', decal(a.mean(2), b.mean(2)))
elif m == 'eclats':
    for f in range(1, 181):
        if os.path.exists(chemin(f)):
            p = (lit(chemin(f), (480, 270)).min(2)[40:250, 125:420] > 150).mean() * 100
            if p > 1.0: print(f, '%.1f %%' % p, end=' | ')
elif m == 'contraste':
    for f in range(1, 181):
        t = f'{R}demo3-texte-final/f_{f:04d}.png'
        if not (os.path.exists(t) and os.path.exists(chemin(f))): continue
        T = np.asarray(Image.open(t).convert('RGBA')).astype(np.float32); G = np.asarray(Image.open(chemin(f)).convert('RGB')).astype(np.float32)
        k = (T[..., 3] > 235) & (T[..., :3].min(2) > 200)
        if k.sum() < 300: continue
        c = (lum(T[..., :3][k]) + .05) / (lum(G[k]) + .05); print(f, 'médian %.1f  pire 2 %% %.1f' % (np.median(c), np.percentile(c, 2)))
elif m == 'suite':
    M = {f: lit(chemin(f), (480, 270)).mean() for f in range(1, 181) if os.path.exists(chemin(f))}
    for f in (12, 13, 24, 25, 36, 37, 72, 73, 104, 105, 119, 120):
        if f in M and f + 1 in M and f - 1 in M: print(f, 'lumière %.2f | saut %+.2f | voisins %+.2f %+.2f' % (M[f], M[f] - M[f - 1], M.get(f - 1, 0) - M.get(f - 2, 0), M[f + 1] - M[f]))

"""Texte hors du bloc pendant les rotations : pixels de texte (hors textes fixes de la plaque) là où la silhouette pleine des blocs est vide. Depuis ELZAK-MOTION-STUDIO."""
import sys, numpy as np
from PIL import Image, ImageFilter
R = 'renders/surmesure-elzak/'
for d in sys.argv[1:] or ['demo3-texte', 'demo3-texte-mouvement']:
    L = []
    for f in [*range(69, 110), *range(119, 160)]:
        m = Image.open(f'{R}qa/silhouette/f_{f:04d}.png').convert('RGBA').getchannel('A').filter(ImageFilter.MaxFilter(3)); t = Image.open(f'{R}{d}/f_{f:04d}.png').convert('RGBA').getchannel('A').resize(m.size, Image.BOX)
        L.append((int(((np.asarray(t) > 90) & (np.asarray(m) < 40)).sum() * 4), f))
    print(d, '| images avec débord > 20 px² :', [(f, n) for n, f in L if n > 20], '| pire', max(L))

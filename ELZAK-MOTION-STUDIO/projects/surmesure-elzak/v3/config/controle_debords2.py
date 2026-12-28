"""Texte hors du bloc (2e méthode) : pixels où le texte est nettement plus présent que le bloc lui-même (alpha texte > alpha silhouette + 60).
Limite : ne signale PAS l’ancien défaut 129–130 (caché par le flou) → toujours regarder aussi les rotations agrandies. Depuis ELZAK-MOTION-STUDIO : python3 controle_debords2.py [dossiers]"""
import sys, os, numpy as np
from PIL import Image
R = 'renders/surmesure-elzak/'
for d in sys.argv[1:] or ['demo3-texte', 'demo3-texte-final']:
    L = []
    for f in range(1, 181):
        p, q = f'{R}qa/silhouette/f_{f:04d}.png', f'{R}{d}/f_{f:04d}.png'
        if not (os.path.exists(p) and os.path.exists(q)): continue
        s = Image.open(p).convert('RGBA').getchannel('A'); m = np.asarray(s).astype(int)
        m = np.max([np.roll(m, (y, x), (0, 1)) for y in (-1, 0, 1) for x in (-1, 0, 1)], 0)
        t = np.asarray(Image.open(q).convert('RGBA').getchannel('A').resize(s.size, Image.BOX)).astype(int); o = t > m + 60
        if o.sum() * 4 > 20: y, x = np.where(o); L.append((f, int(o.sum() * 4), f'x {x.min()*2}-{x.max()*2} y {y.min()*2}-{y.max()*2}'))
    print(d, '| images signalées :', L)

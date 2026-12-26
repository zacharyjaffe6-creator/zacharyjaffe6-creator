"""Raccords, mesure locale : plus forte variation par zone de 32 px, au raccord et autour. Une vraie marche = saut au raccord nettement plus fort que les voisins,
dans une zone calme. « seconde » = |c - 2b + a| : ce qui casse la continuité (un mouvement régulier l'annule)."""
import numpy as np
from PIL import Image
R = 'renders/surmesure-elzak/'
def ch(f):
    d = 'demo3-verre-eclats' if 73 <= f <= 104 else 'demo3-verre-ouverture' if 13 <= f <= 24 else 'demo3-verre-ouverture2' if 25 <= f <= 36 else 'demo3-verre'
    return f'{R}{d}/f_{f:04d}.png'
C = {}
def B(p):
    if p not in C: C[p] = np.asarray(Image.open(p).convert('L').resize((60, 34), Image.BOX)).astype(float)
    return C[p]
for r in (12, 24, 36, 72, 104, 119):
    print(f'raccord {r}→{r+1}')
    for f in range(r - 3, r + 4):
        try: a, b, c = B(ch(f - 1)), B(ch(f)), B(ch(f + 1))
        except FileNotFoundError: continue
        s = abs(c - b); d = abs(c - 2 * b + a)
        print('  %d→%d %s saut max %.1f moy %.2f médian %.2f | seconde max %.1f moy %.2f' % (f, f + 1, '<<' if f == r else '  ', s.max(), s.mean(), np.median(s), d.max(), d.mean()))
for f in (73, 104, 13, 24, 36):
    a, b = B(f'{R}demo3-verre/f_{f:04d}.png'), B(ch(f)); e = b - a; y, x = np.unravel_index(abs(e).argmax(), e.shape); print('même image, ancien→neuf', f, 'max %.1f à (%d,%d)' % (e[y, x], x * 32, y * 32), 'zones > 2 : %.1f %%' % ((abs(e) > 2).mean() * 100))

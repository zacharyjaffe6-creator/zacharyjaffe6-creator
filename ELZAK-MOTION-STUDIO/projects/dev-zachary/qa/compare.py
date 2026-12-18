# Planches côte à côte : référence (gauche) | notre film (droite), aux mêmes instants (pas de 0,25 s par défaut).
# usage : python compare.py <film.mp4> <dossier_sortie> [pas]
import sys, os, subprocess, glob
from PIL import Image, ImageDraw
film, out = sys.argv[1], sys.argv[2]; pas = float(sys.argv[3]) if len(sys.argv) > 3 else 0.25
ICI = os.path.dirname(os.path.abspath(__file__)); REF = os.path.abspath(os.path.join(ICI, '../../../references/dev-zachary/ref.mp4'))
os.makedirs(out, exist_ok=True)
def frames(src, d, w):
    os.makedirs(d, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', "select='not(mod(n\\,%d))',scale=%d:%d" % (round(pas * 30), w, w), '-vsync', 'vfr', os.path.join(d, '%04d.jpg')], check=True)
    return sorted(glob.glob(os.path.join(d, '*.jpg')))
A = frames(REF, os.path.join(out, '_ref'), 300); B = frames(film, os.path.join(out, '_film'), 300)
n = min(len(A), len(B)); par = 8  # 8 paires par planche (4 lignes x 2 paires)
for p in range(0, n, par):
    pl = Image.new('RGB', (1240, 4 * 320), 'white'); d = ImageDraw.Draw(pl)
    for j, i in enumerate(range(p, min(n, p + par))):
        x = (j % 2) * 620; y = (j // 2) * 320
        pl.paste(Image.open(A[i]), (x, y + 18)); pl.paste(Image.open(B[i]), (x + 305, y + 18))
        d.text((x + 4, y + 2), f'{i * pas:5.2f} s   REF | ELZAK', fill='red')
    pl.save(os.path.join(out, f'cmp_{p // par:02d}.jpg'), quality=85)
print(n, 'paires')

# Copie de maquette.py avec la voix + la musique de la réf. (aperçu PRIVÉ, hors git). Usage : maquette_musique.py mix.wav
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
I = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(I, '../../../..')); O = RAC + '/renders/surmesure-elzak/film/'
plan = json.load(open(I + '/../plan.json')); rep = json.load(open(I + '/../son/repliques.json'))
def F(n, s, w):
    f = ImageFont.truetype(f'{RAC}/assets/fonts/{n}-latin-wght-normal.woff2', s); f.set_variation_by_axes([w]); return f
G, M, P = F('hanken-grotesk', 104, 650), F('hanken-grotesk', 54, 560), F('inter', 32, 500)
C = {1: ('Scène 1 · Le logiciel', '#0B0820'), 2: ('Scène 2 · Ton métier', '#15151B'), 3: ('Scène 3 · Partout, puis Elzak', '#1B1420')}
def plie(d, t, f, l):
    r, c = [], ''
    for m in t.split():
        if d.textlength((c + ' ' + m).strip(), font=f) > l: r.append(c); c = m
        else: c = (c + ' ' + m).strip()
    return '\n'.join(r + [c])
p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', '30', '-i', '-', '-i', sys.argv[1],
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', '38.7', '-movflags', '+faststart', O + 'APERCU-PRIVE-maquette-musique-reference.mp4'], stdin=subprocess.PIPE)
N = 1161; cache = {}   # 38,7 s : la carte de fin tient jusqu'au bout de la musique
for n in range(N):
    t = n / 30; k = next(i for i, e in enumerate(plan) if e[0] - 1e-6 <= t < e[1] - 1e-6 or i == len(plan) - 1)
    r = next((i for i, e in enumerate(rep) if e['debut'] - .017 <= t <= e['fin'] + .35), None)
    if (k, r) not in cache:
        a, b, s, img, lum, geste, tech = plan[k]; im = Image.new('RGB', (1920, 1080), C[s][1]); d = ImageDraw.Draw(im)
        d.text((110, 90), C[s][0], font=P, fill='#A79FF7'); d.text((1810, 90), f'plan {k+1} / {len(plan)}', font=P, fill='#A79FF7', anchor='ra')
        d.multiline_text((110, 210), plie(d, img, M, 1650), font=M, fill='#F4F4F6', spacing=16)
        d.text((110, 420), 'Lumière : ' + lum, font=P, fill='#B9B9C4'); d.text((110, 475), 'Calage : ' + geste, font=P, fill='#B9B9C4')
        if r is not None: d.text((110, 690), '« ' + rep[r]['texte'] + ' »', font=G, fill='#FFFFFF')
        cache[(k, r)] = im
    im = cache[(k, r)].copy(); d = ImageDraw.Draw(im); y = 950
    d.rectangle((110, y, 1810, y + 6), fill='#3A3750')
    for e in rep: d.rectangle((110 + e['debut'] / 38.7 * 1700, y - 14, 110 + e['fin'] / 38.7 * 1700, y + 20), fill='#5B4BF0')
    x = 110 + t / 38.7 * 1700; d.rectangle((x - 2, y - 30, x + 2, y + 36), fill='#FFFFFF'); d.text((1810, y + 50), f'{t:05.2f} s'.replace('.', ','), font=P, fill='#F4F4F6', anchor='ra')
    p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait() == 0

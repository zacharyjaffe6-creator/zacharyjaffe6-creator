# Comparaison avant / après : 4 passages, chacun joué deux fois (avant puis après), à volume moyen égal. Frise : voix, sons, musique.
import json, os, subprocess, sys, numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
I = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(I, '../../../../..')); T = sys.argv[1]; O = RAC + '/renders/surmesure-elzak/film/'; D = RAC + '/lab/public/surmesure-elzak/film/son-v2/'
def pol(n, s, w):
    p = f'{T}/{n}.ttf'
    if not os.path.exists(p): f = TTFont(f'{RAC}/assets/fonts/{n}-latin-wght-normal.woff2'); f.flavor = None; f.save(p)
    f = ImageFont.truetype(p, s); f.set_variation_by_axes([w]); return f
J = [json.load(open(I + p)) for p in ('/../repliques.json', '/repliques_v2.json')]; m, r = sf.read(RAC + '/references/ref-1225/musique/musique-reference.wav'); m = m.mean(1); s, q = sf.read(D + 'sons_seuls.wav'); s = s.mean(1); ga = np.load(D + 'gain_musique.npy')
def gav(t):   # volume de la musique dans la version d'avant (mesuré)
    v = -4.3
    for j in J[0]: v = min(v, np.interp(t, [j['debut'] - .25, j['debut'], j['fin'], j['fin'] + .45], [-4.3, -8.5, -8.5, -4.3]))
    return v
def env(x, r, t): i = int(t * r); z = x[max(0, i - r // 20):i + r // 20]; return np.sqrt((z ** 2).mean()) if len(z) else 0
P = [('1 · Le verre et les métiers', 0, 11.2), ('2 · L’automatisation et l’apesanteur', 11.2, 23.1), ('3 · Partout en Suisse romande', 23.1, 30.6), ('4 · L’IA, puis ELZAK', 30.6, 38.7)]
def carte(k, v):
    n, a, b = P[k]; im = Image.new('RGB', (1920, 1080), '#0B0A12'); d = ImageDraw.Draw(im); X = lambda t: 260 + (t - a) / (b - a) * 1600
    d.text((40, 22), 'APRÈS' if v else 'AVANT', font=pol('hanken-grotesk', 54, 800), fill='#A89EFF' if v else '#FFFFFF'); d.text((260, 36), n, font=pol('hanken-grotesk', 36, 600), fill='#C9C4EA'); d.text((1880, 44), 'PRIVÉ · volume égal', font=pol('inter', 26, 500), fill='#77738C', anchor='ra')
    for i, l in enumerate(('Voix', 'Sons', 'Musique')): d.text((40, 906 + i * 56), l, font=pol('inter', 30, 600), fill='#C9C4EA'); d.rounded_rectangle([260, 902 + i * 56, 1860, 944 + i * 56], 8, fill='#16141F')
    for j in J[v]:
        if a - .01 <= j['debut'] < b: x = X(j['debut']); d.rounded_rectangle([x, 902, max(x + 8, X(j['fin'])), 944], 8, fill='#FFFFFF')
    for x in range(260, 1860, 4):
        t = a + (x - 260) / 1600 * (b - a)
        if v: h = min(20, env(s, q, t) * 10 ** (-2 / 20) * 260); d.line([x, 979 - h, x, 979 + h], fill='#A89EFF', width=3)
        g = np.interp(t, np.arange(len(ga)) / 100, ga) - 2 if v else gav(t); h = min(20, env(m, r, t) * 10 ** (g / 20) * 130); d.line([x, 1035 - h, x, 1035 + h], fill='#5B4BF0', width=3)
    p = f'{T}/c{k}{v}.png'; im.save(p); return p
def seg(kv):
    k, v = kv; n, a, b = P[k]; p = f'{T}/s{k}{v}.mp4'; au = D + 'mix_v2_prive.wav' if v else O + 'mix-prive.wav'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', carte(k, v), '-ss', str(a), '-t', str(b - a), '-i', O + 'PRIVE-maquette-animee-16x9.mp4', '-ss', str(a), '-t', str(b - a), '-i', au, '-f', 'lavfi', '-i', 'color=c=white:s=4x166:r=30',
        '-filter_complex', f"[1:v]scale=1386:780[v];[0:v][v]overlay=267:104[w];[w][3:v]overlay=x='260+1600*t/{b - a}':y=900:shortest=0,format=yuv420p[o];[2:a]volume={-2 if v else 0}dB,afade=t=in:d=0.02,afade=t=out:st={b - a - .25}:d=0.25,apad=pad_dur=0.6[a]", '-map', '[o]', '-map', '[a]', '-t', str(round(b - a + .5, 3)), '-r', '30',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-ar', '48000', '-b:a', '256k', p], check=True); return p
pol('hanken-grotesk', 10, 600); pol('inter', 10, 500)
L = list(ThreadPoolExecutor(2).map(seg, [(k, v) for k in range(4) for v in (0, 1)])); open(T + '/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in L))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/l.txt', '-c', 'copy', '-movflags', '+faststart', O + 'PRIVE-COMPARAISON-son-avant-apres.mp4'], check=True)

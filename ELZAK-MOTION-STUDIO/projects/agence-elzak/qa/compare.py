# Planche réf. | ELZAK aux mêmes instants de la réf. (ancres lues dans Film.tsx).
# usage : python compare.py <rendu.mp4> <sortie.jpg> [hauteur rendu 960|1920]
import re, subprocess, sys, os, tempfile
ici = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(ici, '..', 'Film.tsx')).read()
A = [tuple(map(float, m)) for m in re.findall(r'\[(\d+\.?\d*), (\d+\.?\d*)\]', src.split('const ANCRES')[1].split('];')[0])]
def nous(r):
    for (a0, r0), (a1, r1) in zip(A, A[1:]):
        if a1 > a0 and r0 <= r <= r1: return a0 + (a1 - a0) * (r - r0) / (r1 - r0)
REF = os.path.join(ici, '..', '..', '..', 'references', 'ref-0223', 'ref.mp4')
rendu, sortie = sys.argv[1], sys.argv[2]
H = int(sys.argv[3]) if len(sys.argv) > 3 else 960
TS = [float(x) for x in (sys.argv[4].split(',') if len(sys.argv) > 4 else
      '1.5 3.1 3.6 4.0 4.6 5.8 6.1 7.4 8.4 9.0 9.8 10.6 11.8 12.3 13.4 14.2 15.4 16.8 18.0 19.8 20.8 22.6 23.6 24.6 26.4 27.8 28.6 29.3 31.0 33.0 35.8 37.0 37.8 41.6 43.6 45.0 47.8 49.4 49.9 52.6'.split())]
d = tempfile.mkdtemp(); paires = []
for i, t in enumerate(TS):
    u = nous(t)
    s = H / 1920
    if t < 2.93:
        cr, crn = 'scale=360:640', 'scale=360:640'
    else:
        cr = 'crop=720:405:0:437,scale=640:360'; crn = f'crop={int(1080*s)}:{int(608*s)}:0:{int(656*s)},scale=640:360'
    a, b = f'{d}/r{i}.png', f'{d}/n{i}.png'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(t), '-i', REF, '-frames:v', '1', '-vf', cr + f",drawtext=text='réf {t}':x=6:y=6:fontsize=20:fontcolor=red:box=1", a])
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{u:.3f}', '-i', rendu, '-frames:v', '1', '-vf', crn + f",drawtext=text='ELZAK {u:.2f}':x=6:y=6:fontsize=20:fontcolor=red:box=1", b])
    paires.append((a, b))
lignes = []
for k in range(0, len(paires), 4):
    grp = paires[k:k + 4]
    ins = sum([['-i', a, '-i', b] for a, b in grp], [])
    n = len(grp) * 2
    f = ''.join(f'[{j}]scale=640:360,pad=644:364:2:2:white[s{j}];' for j in range(n)) + ''.join(f'[s{j}]' for j in range(n)) + f'hstack={n}'
    o = f'{d}/l{k}.png'; subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', f, o]); lignes.append(o)
ins = sum([['-i', l] for l in lignes], [])
# dernière ligne peut être plus courte : on remplit
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ('[0]pad=5152:364,scale=2576:-2' if len(lignes) == 1 else None) or ''.join(f'[{j}]pad=5152:364[p{j}];' for j in range(len(lignes))) + ''.join(f'[p{j}]' for j in range(len(lignes))) + f'vstack={len(lignes)},scale=2576:-2', sortie])
print(sortie)

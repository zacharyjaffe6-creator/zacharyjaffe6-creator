# V4 (voix « je ») : copie de mix.py, ancres de Film4.tsx, voix_je.wav → mix_je.wav (mix.wav intact).
# Son « agence-elzak » : voix Gabriel (posée à 2,80 s, déjà traitée dans voix.wav) + souffles doux sur les transitions fouettées
# (instants = transitions de la réf. converties dans notre temps par les ancres de Film.tsx). Aucune musique intégrée.
import numpy as np, soundfile as sf, os, re
from scipy.signal import butter, sosfiltfilt
R = 48000; ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
src = open(os.path.join(ICI, '..', 'Film4.tsx')).read()
A = [tuple(map(float, m)) for m in re.findall(r'\[(\d+\.?\d*), (\d+\.?\d*)\]', src.split('const ANCRES')[1].split('];')[0])]
def nous(r):
    for (a0, r0), (a1, r1) in zip(A, A[1:]):
        if a1 > a0 and r0 <= r <= r1: return a0 + (a1 - a0) * (r - r0) / (r1 - r0)
v, sr = sf.read(os.path.join(RAC, 'lab/public/agence-elzak/voix_je.wav'), always_2d=True); assert sr == R
out = v.copy()
w, _ = sf.read(os.path.join(RAC, 'assets/audio/sfx_whoosh.wav'), always_2d=True)
w = sosfiltfilt(butter(4, 5000, 'low', fs=R, output='sos'), w, axis=0); w = sosfiltfilt(butter(2, 200, 'high', fs=R, output='sos'), w, axis=0)
w /= np.abs(w).max(); pic = int(np.argmax(np.abs(w).sum(1)))
p, _ = sf.read(os.path.join(RAC, 'assets/audio/sfx_pop.wav'), always_2d=True); p = sosfiltfilt(butter(4, 6000, 'low', fs=R, output='sos'), p, axis=0); p /= np.abs(p).max()
def place(x, t, g, k=0):
    i = int(round(t * R)) - k; a, b = max(0, i), min(len(out), i + len(x))
    if b > a: out[a:b] += x[a - i:b - i] * g
# transitions de la réf. (fin de plan) — souffle centré sur la coupe
for r in [3.36, 3.78, 4.30, 5.12, 6.24, 7.86, 11.32, 12.44, 13.62, 14.66, 16.36, 17.16, 20.44, 21.32, 23.02, 23.94, 24.82, 26.72, 27.96, 28.9, 31.34, 34.42, 36.48, 37.2, 40.0, 42.34, 44.47]:
    place(w, nous(r) - 0.02, 0.10, pic)
for r in [2.93, 9.98, 17.2, 49.62, 50.4]:   # coupes franches : petit pop
    place(p, nous(r), 0.10)
out *= min(1.0, 10 ** (-1.0 / 20) / np.abs(out).max())
sf.write(os.path.join(RAC, 'lab/public/agence-elzak/mix_je.wav'), out.astype(np.float32), R, subtype='PCM_24')
print('ok', len(out) / R)

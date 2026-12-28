# V5 (YouTube) : copie de mix_D.py ; « Commentez DEVIS » coupé dans le silence, tout le reste au même instant. Sortie mix_E.wav.
# V4 : copie de mix_C.py, voix_D.wav → mix_E.wav ; bruitages de la ville recalés (épingle, cartes, visio, « Tes locaux »), bulles retirées.
# V3 : copie de mix_B.py, bruitages recalés sur Film3 (plans 8–11 à +0,55 s, P3/P4 avancés), sortie mix_E.wav.
# V2 (texte B) : copie de mix.py, voix_D.wav → mix_B.wav, bruitages recalés.
# Mix « uber-elzak » : voix Gabriel posée aux instants de la réf. (placer_voix.py → voix.wav) + bruitages DOUX (règle de Zachary :
# pas d'impacts graves ni de riser ; souffles filtrés sur les grands gestes, pops discrets sur les clics, coches, bulles, frappe).
# 4 sons ElevenLabs déjà payés (assets/audio). Aucune musique. Sortie : lab/public/uber-elzak/mix.wav (−14 LUFS visé, crête −1 dBFS).
import numpy as np, soundfile as sf, os, json, subprocess
from scipy.signal import butter, sosfiltfilt
R = 48000; DUREE = 30.0
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
S = {}
for n in ['whoosh', 'pop']:
    x, sr = sf.read(os.path.join(RAC, 'assets/audio', f'sfx_{n}.wav'), always_2d=True); assert sr == R; S[n] = x
S['whoosh'] = sosfiltfilt(butter(4, 5000, 'low', fs=R, output='sos'), S['whoosh'], axis=0)
S['whoosh'] = sosfiltfilt(butter(2, 180, 'high', fs=R, output='sos'), S['whoosh'], axis=0)
S['pop'] = sosfiltfilt(butter(4, 6000, 'low', fs=R, output='sos'), S['pop'], axis=0)
PIC = {n: int(np.argmax(np.abs(S[n]).sum(1))) / R for n in S}
sfx = np.zeros((int(DUREE * R), 2)); cues = []
def place(n, t, g, pic=True):
    i = int(round((t - (PIC[n] if pic else 0)) * R)); x = S[n] * g
    a, b = max(0, i), min(len(sfx), i + len(x))
    if b > a: sfx[a:b] += x[a - i:b - i]
    cues.append({'son': n, 't': round(t, 3), 'gain': g})
# souffles : carte qui arrive, point qui file, logo, carte d'archive, téléphone, feuilles, sorties, tache, zoom, X → ville, rétractation
for t, g in [(0.85, .22), (1.95, .30), (2.95, .24), (3.85, .26), (5.85, .26), (6.95, .30), (7.35, .24), (8.2, .24), (8.85, .22),
             (10.7, .20), (12.3, .30), (14.9, .22), (16.45, .30), (17.2, .28), (18.2, .2), (20.4, .18), (21.9, .14), (25.85, .26), (26.5, .2)]:
    place('whoosh', t, g)
# pops : mots, clics, coches, bulles, fin
for t, g in [(0.05, .10), (1.3, .12), (2.2, .16), (3.4, .16), (4.9, .12), (5.45, .2), (7.72, .18), (9.05, .1), (9.15, .1), (9.25, .1),
             (9.35, .1), (9.45, .1), (9.55, .1), (12.9, .1), (13.3, .1), (15.0, .18), (15.8, .2), (16.25, .1), (18.45, .14), (19.2, .12), (20.45, .12),
             (22.5, .16), (23.42, .16), (26.65, .16), (27.25, .2)]:
    place('pop', t, g, pic=False)
for k in range(19):  # frappe « Vous gardez la main »
    place('pop', 10.98 + k * 0.7 / 19, 0.04, pic=False)
voix, sr = sf.read(os.path.join(RAC, 'lab/public/uber-elzak/voix_D.wav'), always_2d=True); assert sr == R
voix[int(23.30 * R):int(24.36 * R)] = 0
out = voix[:len(sfx)] + sfx * 0.5
tmp = os.path.join(ICI, '_tmp.wav'); sf.write(tmp, out.astype(np.float32), R, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(R), '-c:a', 'pcm_s24le',
                os.path.join(RAC, 'lab/public/uber-elzak/mix_E.wav')], check=True)
os.remove(tmp)
json.dump({'cues': cues}, open(os.path.join(ICI, 'cues_E.json'), 'w'), indent=1)
print(len(cues), 'sons placés')

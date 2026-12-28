# Bruitages de la reconstruction arpit → ELZAK (18.12.2026). 4 sons ElevenLabs déjà payés (assets/audio), réutilisés.
# Placés sur les événements visuels du film (coups de fouet, coupes au noir, pilules, frappe), riser → impact sur « DEVIS ».
# Pas de musique (ajoutée par Zachary dans Instagram), pas de voix. Sortie : lab/public/arpit-elzak/mix.wav
import numpy as np, soundfile as sf, os, json
R = 48000; DUREE = 26.4
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
S = {}
for n in ['whoosh', 'impact', 'riser', 'pop']:
    x, sr = sf.read(os.path.join(RAC, 'assets/audio', f'sfx_{n}.wav'), always_2d=True); assert sr == R; S[n] = x
PIC = {n: int(np.argmax(np.abs(S[n]).sum(1))) / R for n in S}
out = np.zeros((int(DUREE * R), 2)); cues = []
def place(n, t, g, pic=True):
    i = int(round((t - (PIC[n] if pic else 0)) * R)); x = S[n] * g
    a, b = max(0, i), min(len(out), i + len(x))
    if b > a: out[a:b] += x[a - i:b - i]
    cues.append({'son': n, 't': round(t, 3), 'gain': g})
# coups de fouet / glissements (pic du whoosh = pic de vitesse)
for t, g in [(1.30, .55), (1.88, .5), (3.62, .45), (4.60, .45), (5.40, .45), (6.25, .45), (7.15, .4), (8.15, .55), (10.66, .45),
             (13.20, .4), (13.76, .6), (16.98, .5), (18.58, .55), (19.42, .5), (21.0, .25)]:
    place('whoosh', t, g)
# coupes au noir et temps forts
for t, g in [(3.60, .55), (8.30, .5), (15.0, .55), (17.80, .55)]: place('impact', t, g)
# pops : tuile, coupe-zoom, remplissage, apparitions
for t, g in [(0.50, .35), (2.67, .3), (5.30, .3), (9.10, .2), (11.15, .2), (13.30, .25), (14.18, .3), (19.55, .3), (10.20, .15), (12.08, .15), (15.62, .2)]:
    place('pop', t, g, pic=False)
# frappe : un tic doux toutes les 2 lettres (22 lettres/s)
for a, nb in [(1.34, 15), (5.36, 11), (17.86, 28), (22.82, 21)]:
    for k in range(0, nb, 2): place('pop', a + k / 22, 0.07, pic=False)
# fin : montée puis impact sur « DEVIS » (24,65)
riser = S['riser']; fin = 24.6; i = int((fin - len(riser) / R) * R)
out[i:i + len(riser)] += riser * np.linspace(0.12, 0.55, len(riser))[:, None]; cues.append({'son': 'riser', 'fin': fin})
place('impact', 24.66, 1.0)
place('pop', 25.0, 0.2, pic=False)
out *= 10 ** (-1.0 / 20) / np.abs(out).max()
os.makedirs(os.path.join(RAC, 'lab/public/arpit-elzak'), exist_ok=True)
sf.write(os.path.join(RAC, 'lab/public/arpit-elzak/mix.wav'), out.astype(np.float32), R, subtype='PCM_24')
json.dump({'pics': PIC, 'cues': cues}, open(os.path.join(ICI, 'cues.json'), 'w'), indent=1)
print(len(cues), 'sons placés')

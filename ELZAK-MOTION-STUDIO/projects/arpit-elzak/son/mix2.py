# Bruitages adoucis (V2b, 18.12.2026) — Zachary : « enlève les bruitages moches, trop agressifs », la musique (Let Him Cook,
# ajoutée par lui dans Instagram) porte le film. mix.wav (V1) reste intact. Retirés : tous les impacts graves et le riser.
# Gardés, plus bas : souffles (whoosh filtré, sans claquement) sur les grands gestes, pops très doux, tics de frappe.
import numpy as np, soundfile as sf, os, json
from scipy.signal import butter, sosfiltfilt
R = 48000; DUREE = 26.4
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
S = {}
for n in ['whoosh', 'pop']:
    x, sr = sf.read(os.path.join(RAC, 'assets/audio', f'sfx_{n}.wav'), always_2d=True); assert sr == R; S[n] = x
# whoosh adouci : passe-bas 5 kHz + passe-haut 180 Hz (ni sifflement ni grondement)
S['whoosh'] = sosfiltfilt(butter(4, 5000, 'low', fs=R, output='sos'), S['whoosh'], axis=0)
S['whoosh'] = sosfiltfilt(butter(2, 180, 'high', fs=R, output='sos'), S['whoosh'], axis=0)
S['pop'] = sosfiltfilt(butter(4, 6000, 'low', fs=R, output='sos'), S['pop'], axis=0)
PIC = {n: int(np.argmax(np.abs(S[n]).sum(1))) / R for n in S}
out = np.zeros((int(DUREE * R), 2)); cues = []
def place(n, t, g, pic=True):
    i = int(round((t - (PIC[n] if pic else 0)) * R)); x = S[n] * g
    a, b = max(0, i), min(len(out), i + len(x))
    if b > a: out[a:b] += x[a - i:b - i]
    cues.append({'son': n, 't': round(t, 3), 'gain': g})
# seulement les grands gestes de caméra, plus bas
for t, g in [(1.30, .30), (4.60, .22), (5.40, .22), (6.25, .22), (8.15, .28), (13.76, .28), (16.98, .25), (18.58, .25)]:
    place('whoosh', t, g)
for t, g in [(0.50, .18), (2.67, .15), (9.10, .12), (13.30, .12), (14.18, .15), (19.55, .15)]:
    place('pop', t, g, pic=False)
for a, nb in [(1.34, 15), (5.36, 11), (17.86, 28), (22.82, 21)]:
    for k in range(0, nb, 2): place('pop', a + k / 22, 0.045, pic=False)
place('pop', 24.66, 0.22, pic=False)          # « DEVIS » : petit pop, pas d'impact
out *= 10 ** (-1.0 / 20) / np.abs(out).max()
sf.write(os.path.join(RAC, 'lab/public/arpit-elzak/mix2.wav'), out.astype(np.float32), R, subtype='PCM_24')
json.dump({'cues': cues}, open(os.path.join(ICI, 'cues2.json'), 'w'), indent=1)
print(len(cues), 'sons placés')

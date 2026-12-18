# Mixage des bruitages de la pub « gestes mesurés » (18.12.2026). 4 sons ElevenLabs déjà payés (assets/audio), réutilisés.
# Chaque whoosh est placé pour que SON pic tombe sur le pic de vitesse du panoramique mesuré (≈ 0,30 s après son départ).
# Pas de musique (ajoutée par Zachary dans Instagram), pas de voix. Sortie : lab/public/pub-gestes/mix.wav
import numpy as np, soundfile as sf, os, json
R = 48000; DUREE = 12.5
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
def lit(n):
    x, sr = sf.read(os.path.join(RAC, 'assets/audio', f'sfx_{n}.wav'), always_2d=True); assert sr == R; return x
S = {n: lit(n) for n in ['whoosh', 'impact', 'riser', 'pop']}
PIC = {n: int(np.argmax(np.abs(S[n]).sum(1))) / R for n in S}
out = np.zeros((int(DUREE * R), 2))
cues = []
def place(n, t, g, pic=True):
    d = t - (PIC[n] if pic else 0); i = int(round(d * R)); x = S[n] * g
    a, b = max(0, i), min(len(out), i + len(x)); out[a:b] += x[a - i:b - i]; cues.append({'son': n, 't': round(t, 3), 'gain': g})
# phrases (un pop doux quand chaque ligne apparaît)
for t in [0.10, 0.30, 3.45, 3.52, 8.20, 8.33]: place('pop', t, 0.22, pic=False)
place('impact', 0.45, 0.35)          # « Tu fais tout à la main… » lisible
place('impact', 3.62, 0.45)          # « On l'automatise. » lisible
place('impact', 8.50, 0.35)          # « Sur mesure, à Sion. » lisible
# rangée 1 (départ 1,62) : 3 panoramiques + sortie
for d, g in [(0.0, 0.45), (0.52, 0.5), (1.04, 0.5), (1.52, 0.7)]: place('whoosh', 1.62 + d + 0.30, g)
# rangée 2 (départ 4,85) : 3 panoramiques + recul
for d, g in [(0.5, 0.45), (1.15, 0.5), (2.2, 0.5), (2.78, 0.6)]: place('whoosh', 4.85 + d + 0.30, g)
for k in range(4): place('pop', 4.85 + 1.27 + k * 0.15, 0.14, pic=False)   # frappe « Automatisation »
place('pop', 4.85 + 1.27 + 0.68, 0.3, pic=False)                           # mot complet
# fin : montée puis quasi-silence puis impact sur « DEVIS »
riser = S['riser']; fin_r = 9.62; i = int((fin_r - len(riser) / R) * R)
env = np.linspace(0.15, 0.55, len(riser))[:, None]; out[i:i + len(riser)] += riser * env; cues.append({'son': 'riser', 't': round(fin_r - len(riser) / R, 3), 'fin': fin_r})
place('impact', 9.86, 1.0)           # DEVIS lisible (9,85 + 1 image)
place('pop', 10.32, 0.25, pic=False) # elzak.ch · Sion, Valais
pk = np.abs(out).max(); out *= 10 ** (-1.0 / 20) / pk
sf.write(os.path.join(RAC, 'lab/public/pub-gestes/mix.wav'), out.astype(np.float32), R, subtype='PCM_24')
json.dump({'pics': PIC, 'cues': cues}, open(os.path.join(ICI, 'cues.json'), 'w'), indent=1, ensure_ascii=False)
print('pics', PIC, 'gain norm', 10 ** (-1 / 20) / pk)

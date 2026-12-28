# Voix Gabriel (prise 1) découpée dans les silences et posée phrase par phrase AUX MÊMES INSTANTS que les répliques de la réf.
# (instants relevés par transcription mot à mot de la réf.). Sortie : lab/public/uber-elzak/voix.wav (48 kHz stéréo, chaîne voix agence).
import json, os, subprocess, numpy as np, soundfile as sf
ICI = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(ICI, '../voix'); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
R = 48000; DUREE = 31.0
tmp = '/tmp/claude-0/-home-user-zacharyjaffe6-creator/d4e5da0a-2af5-507a-a74e-0441c4d0f6b5/scratchpad/g1_traite.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(V, 'Gabriel_1.mp3'), '-af', 'highpass=f=70,equalizer=f=100:t=q:w=1:g=2,equalizer=f=320:t=q:w=1:g=-2,'
    'equalizer=f=4000:t=q:w=1:g=2,equalizer=f=11000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.2:LRA=9',
    '-ar', str(R), '-ac', '2', tmp], check=True)
x, _ = sf.read(tmp, always_2d=True)
mots = [w for s in json.load(open(os.path.join(V, 'mots_1.json'))) for w in s['mots']]
# (index du 1er mot, index du dernier mot, instant de la réf. où la réplique commence)
def idx(t): return min(range(len(mots)), key=lambda i: abs(mots[i][0] - t))
PH = [(0.00, 1.50, 0.00), (1.72, 1.72, 2.06), (2.70, 2.94, 2.74), (3.72, 3.98, 3.94), (4.64, 7.36, 4.64), (7.92, 8.26, 7.84), (8.80, 8.80, 9.12),
      (9.68, 9.76, 9.90), (10.52, 10.92, 10.84), (11.60, 11.60, 12.36), (12.34, 13.06, 12.92), (13.58, 13.58, 14.10), (14.10, 14.10, 14.72),
      (15.16, 15.68, 18.30), (16.36, 17.34, 20.28)]
bornes = []
for k, (a, b, t) in enumerate(PH):
    i, j = idx(a), idx(b)
    deb = (mots[i - 1][1] + mots[i][0]) / 2 if i > 0 else 0.0
    fin = (mots[j][1] + mots[j + 1][0]) / 2 if j + 1 < len(mots) else len(x) / R
    bornes.append((deb, fin, t - (mots[i][0] - deb)))
out = np.zeros((int(DUREE * R), 2)); fin_prec = 0
journal = []
for deb, fin, t in bornes:
    seg = x[int(deb * R):int(fin * R)].copy(); n = len(seg); f = int(0.012 * R)
    seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    t = max(t, fin_prec + 0.05); a = int(t * R); out[a:a + n] += seg; fin_prec = t + n / R
    journal.append([round(t, 3), round(deb, 3), round(fin, 3)])
sf.write(os.path.join(RAC, 'lab/public/uber-elzak/voix.wav'), out.astype(np.float32), R, subtype='PCM_24')
json.dump(journal, open(os.path.join(ICI, 'placement_voix.json'), 'w'))
for j in journal: print(j)

# V4 (texte B + phrase « ville ») : copie de placer_voix_B.py. Phrases 1–14 aux mêmes instants ; « Certaines demandes… » avancée dans le zoom du X (15,85) ;
# nouvelle phrase Gabriel_ville_1 (« Basé à Sion, je vous réponds moi-même. En visio… ou, en Valais, dans vos locaux. », eleven_v4) posée à 18,20 sur la ville ;
# « Commentez DEVIS… » à 23,45. Sortie voix_D.wav.
# V2 (texte B) : même méthode que placer_voix.py. Voix Gabriel (texte B, prise 1) découpée dans les silences et posée phrase par phrase AUX MÊMES INSTANTS que les répliques de la réf.
# (instants relevés par transcription mot à mot de la réf.). Sortie : lab/public/uber-elzak/voix.wav (48 kHz stéréo, chaîne voix agence).
import json, os, subprocess, numpy as np, soundfile as sf
ICI = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(ICI, '../voix'); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
R = 48000; DUREE = 31.0
tmp = '/tmp/claude-0/-home-user-zacharyjaffe6-creator/d4e5da0a-2af5-507a-a74e-0441c4d0f6b5/scratchpad/gB1_traite.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(V, 'Gabriel_B_1.mp3'), '-af', 'highpass=f=70,equalizer=f=100:t=q:w=1:g=2,equalizer=f=320:t=q:w=1:g=-2,'
    'equalizer=f=4000:t=q:w=1:g=2,equalizer=f=11000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.2:LRA=9',
    '-ar', str(R), '-ac', '2', tmp], check=True)
x, _ = sf.read(tmp, always_2d=True)
mots = [w for s in json.load(open(os.path.join(V, 'mots_B_1.json'))) for w in s['mots']]
# (index du 1er mot, index du dernier mot, instant de la réf. où la réplique commence)
def idx(t): return min(range(len(mots)), key=lambda i: abs(mots[i][0] - t))
PH = [(0.00, 1.98, 0.05), (2.42, 2.70, 2.15), (3.12, 3.80, 2.80), (4.20, 4.86, 3.94), (5.52, 6.06, 4.64), (6.78, 7.34, 5.95),
      (8.08, 8.68, 7.00), (9.40, 9.86, 8.07), (10.78, 11.10, 9.12), (11.78, 11.88, 9.95), (12.46, 13.06, 10.84), (13.62, 13.62, 12.20),
      (14.34, 15.72, 12.90), (16.14, 17.22, 14.60), (17.88, 19.38, 15.85), (20.02, 20.62, 23.45), (21.06, 22.14, 24.30)]
bornes = []
for k, (a, b, t) in enumerate(PH):
    i, j = idx(a), idx(b)
    # bornes serrées : 0,08 s avant le 1er mot, 0,2 s après le dernier (sans empiéter sur les mots voisins)
    deb = max(mots[i - 1][1] if i > 0 else 0.0, mots[i][0] - 0.08)
    fin = min(mots[j + 1][0] - 0.02 if j + 1 < len(mots) else len(x) / R, mots[j][1] + 0.2)
    bornes.append((deb, fin, t - (mots[i][0] - deb)))
out = np.zeros((int(DUREE * R), 2)); fin_prec = 0
journal = []
for deb, fin, t in bornes:
    seg = x[int(deb * R):int(fin * R)].copy()
    # coupe le silence de fin d'après l'énergie réelle (fenêtres de 10 ms, seuil −42 dB sous la crête), garde 0,07 s de queue
    env = np.sqrt(np.convolve(seg.mean(1) ** 2, np.ones(480) / 480, mode='same')); seuil = env.max() * 10 ** (-42 / 20)
    der = np.nonzero(env > seuil)[0][-1]; seg = seg[:min(len(seg), der + int(0.07 * R))]
    n = len(seg); f = int(0.012 * R)
    seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    t = max(t, fin_prec + 0.03); a = int(t * R); out[a:a + n] += seg; fin_prec = t + n / R
    journal.append([round(t, 3), round(deb, 3), round(fin, 3)])
tv = tmp.replace('gB1_traite_D', 'gville1_traite')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(V, 'Gabriel_ville_1.mp3'), '-af', 'highpass=f=70,equalizer=f=100:t=q:w=1:g=2,equalizer=f=320:t=q:w=1:g=-2,'
    'equalizer=f=4000:t=q:w=1:g=2,equalizer=f=11000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.2:LRA=9',
    '-ar', str(R), '-ac', '2', tv], check=True)
xv, _ = sf.read(tv, always_2d=True)
env = np.sqrt(np.convolve(xv.mean(1) ** 2, np.ones(480) / 480, mode='same')); nz = np.nonzero(env > env.max() * 10 ** (-42 / 20))[0]
seg = xv[max(0, nz[0] - int(0.06 * R)):nz[-1] + int(0.07 * R)].copy(); f = int(0.012 * R)
seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
TV = 18.20; out[int(TV * R):int(TV * R) + len(seg)] += seg
journal.append(['ville', TV, round(len(seg) / R, 3)])
sf.write(os.path.join(RAC, 'lab/public/uber-elzak/voix_D.wav'), out.astype(np.float32), R, subtype='PCM_24')
json.dump(journal, open(os.path.join(ICI, 'placement_voix_D.json'), 'w'))
for j in journal: print(j)

"""APERÇU V7b — voix STRICTEMENT identique à la V7 (aucun réglage de volume automatique sur le mélange :
la musique est ajoutée sous la voix, puis un seul gain fixe si besoin). Pour le reste, comme l'aperçu V6 :
APERÇU V6 — musique PLUS FORTE et VIVANTE (demande de Zachary) : forte au départ, elle baisse et s'étouffe sur
« Je ne sais pas combien de temps ça va me prendre » (tension), revient fort sur « Et c'est ça qui est excitant », et encore plus
fort sur la fin (logo). La voix garde sa place : la musique baisse et se creuse (1–5 kHz) pendant qu'il parle.
APERÇU (contrôle seulement, jamais publié) : V5 (voix clarté) + « On Your Own » (Lil Tecca) en fond.
La musique (capture fournie par Zachary) reste HORS git (references/) et la sortie aussi (renders/).
Choix du départ : décalage qui fait tomber le plus de coupes de la V3 sur un temps du morceau.
Fond : musique −14 dB, −23 dB sous la voix + creux 1–5 kHz quand Zachary parle (sa voix passe devant le rap), remonte sur la fin."""
import json, os, subprocess, numpy as np, soundfile as sf, librosa
ICI = os.path.dirname(os.path.abspath(__file__)); ST = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
SR = 48000
W = json.load(open(f'{ICI}/warp7.json')); DUREE = W['duree']; W = W['warp']
def nouveau(o):
    for (n0, o0), (n1, o1) in zip(W, W[1:]):
        if n1 > n0 and o0 <= o <= o1: return n0 + (o - o0) / (o1 - o0) * (n1 - n0)
coupes = [x for x in (nouveau(o) for o in [1.9, 3.55, 7.33, 15.9, 19.43, 22.9, 23.6, 24.37, 24.8, 27.24, 30.03, 31.03, 32.1, 33.63]) if x]
coupes.append(8.05)  # saut vers les pilules
m, sr = sf.read(f'{ST}/references/dev-zachary/musique/musique.wav', always_2d=True)
mono = librosa.resample(m.mean(1), orig_sr=sr, target_sr=22050)
_, bf = librosa.beat.beat_track(y=mono, sr=22050); beats = librosa.frames_to_time(bf, sr=22050)
def score(off):  # distance moyenne coupe -> temps le plus proche
    return np.mean([np.min(np.abs(beats - (c + off))) for c in coupes if c + off < beats[-1]])
offs = np.arange(0.0, max(0.01, len(m) / sr - DUREE), 0.01); sc = [score(o) for o in offs]
OFF = float(offs[int(np.argmin(sc))]); print(f'départ dans le morceau : {OFF:.2f} s, écart moyen coupe/temps {min(sc)*1000:.0f} ms')
mus = m[int(OFF * sr):, :]
if sr != SR: mus = librosa.resample(mus.T, orig_sr=sr, target_sr=SR).T
N = int(DUREE * SR); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
voix, vsr = sf.read(f'{ST}/lab/public/dev-zachary/mix_film7.wav', always_2d=True); voix = voix[:N]
# enveloppe de présence de la voix (voix_placee3) -> ducking doux
vp, _ = sf.read(f'{ST}/lab/public/dev-zachary/voix_placee7.wav'); vp = vp if vp.ndim == 1 else vp.mean(1)
vp = librosa.resample(vp, orig_sr=_, target_sr=SR) if _ != SR else vp
h = int(0.02 * SR); e = np.array([np.sqrt(np.mean(vp[i:i + h] ** 2)) for i in range(0, len(vp), h)])
act = (e > 0.02).astype(float)
k = int(0.35 / 0.02); act = np.convolve(act, np.ones(k) / k, 'same').clip(0, 1); act = np.minimum(1, act * 2)
env = np.interp(np.arange(N), np.arange(len(act)) * h, act)
from scipy.signal import butter, sosfiltfilt
bande = sosfiltfilt(butter(2, [1000, 5000], 'bandpass', fs=SR, output='sos'), mus, axis=0)
mus = mus - 0.75 * env[:, None] * bande                          # creux là où la voix parle
# courbe de la musique (dB) : base + baisse sous la voix ; points (instant V3, niveau de base)
seg = json.load(open(f'{ICI}/segments7.json')); p7, p8 = seg[6]['film'], seg[7]['film']
T = np.arange(N) / SR
base = np.interp(T, [0, p7[0] - 0.35, p7[0] + 0.25, p7[1] - 0.1, p8[0] - 0.05, p8[1] + 0.1, p8[1] + 0.6, DUREE],
                    [-9, -9, -21, -21, -8, -8, -3, -3])
sous = np.interp(T, [0, p7[0] - 0.35, p7[0] + 0.25, p7[1] - 0.1, p8[0] - 0.05], [-8, -8, -4, -4, -7])  # baisse sous la voix
gain = 10 ** ((base + sous * env) / 20)
# « étouffée » pendant la baisse : mélange vers une version passe-bas 500 Hz
from scipy.signal import butter as _b
etouffe = sosfiltfilt(_b(2, 500, 'lowpass', fs=SR, output='sos'), mus, axis=0)
w = np.interp(T, [0, p7[0] - 0.35, p7[0] + 0.25, p7[1] - 0.15, p8[0] - 0.02, DUREE], [0, 0, 0.85, 0.85, 0, 0])
mus = mus * (1 - w)[:, None] + etouffe * w[:, None]
fin = np.clip((T - (DUREE - 0.9)) / 0.9, 0, 1)                   # fondu de sortie court
deb = np.clip(T / 0.15, 0, 1)
mus = mus * (gain * (1 - fin) * deb)[:, None]
mix = voix + mus; g = min(1.0, 0.89 / np.max(np.abs(mix))); mix *= g; print('gain fixe global', round(20 * np.log10(g), 2), 'dB')
os.makedirs(f'{ST}/renders/dev-zachary', exist_ok=True)
tmp = f'{ST}/renders/dev-zachary/_apercu.wav'; sf.write(tmp, mix, SR)
out = f'{ST}/renders/dev-zachary/APERCU-dev-zachary-V7b-musique.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{ST}/renders/dev-zachary/ELZAK-dev-zachary-carre-V7.mp4', '-i', tmp,
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                '-ar', '48000', '-shortest', out], check=True)
os.remove(tmp); print('ok', out)

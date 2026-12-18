"""APERÇU (contrôle seulement, jamais publié) : V5 (voix clarté) + « On Your Own » (Lil Tecca) en fond.
La musique (capture fournie par Zachary) reste HORS git (references/) et la sortie aussi (renders/).
Choix du départ : décalage qui fait tomber le plus de coupes de la V3 sur un temps du morceau.
Fond : musique −14 dB, −23 dB sous la voix + creux 1–5 kHz quand Zachary parle (sa voix passe devant le rap), remonte sur la fin."""
import json, os, subprocess, numpy as np, soundfile as sf, librosa
ICI = os.path.dirname(os.path.abspath(__file__)); ST = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
SR = 48000
W = json.load(open(f'{ICI}/warp5.json')); DUREE = W['duree']; W = W['warp']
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
voix, vsr = sf.read(f'{ST}/lab/public/dev-zachary/mix_film5.wav', always_2d=True); voix = voix[:N]
# enveloppe de présence de la voix (voix_placee3) -> ducking doux
vp, _ = sf.read(f'{ST}/lab/public/dev-zachary/voix_placee5.wav'); vp = vp if vp.ndim == 1 else vp.mean(1)
vp = librosa.resample(vp, orig_sr=_, target_sr=SR) if _ != SR else vp
h = int(0.02 * SR); e = np.array([np.sqrt(np.mean(vp[i:i + h] ** 2)) for i in range(0, len(vp), h)])
act = (e > 0.02).astype(float)
k = int(0.35 / 0.02); act = np.convolve(act, np.ones(k) / k, 'same').clip(0, 1); act = np.minimum(1, act * 2)
env = np.interp(np.arange(N), np.arange(len(act)) * h, act)
from scipy.signal import butter, sosfiltfilt
bande = sosfiltfilt(butter(2, [1000, 5000], 'bandpass', fs=SR, output='sos'), mus, axis=0)
mus = mus - 0.75 * env[:, None] * bande                          # creux là où la voix parle
gain = 10 ** ((-14 - 9 * env) / 20)                               # −14 dB, −23 dB sous la voix
fin = np.clip((np.arange(N) / SR - (DUREE - 1.6)) / 1.6, 0, 1)    # fondu de sortie
deb = np.clip(np.arange(N) / SR / 0.15, 0, 1)
mus = mus * (gain * (1 - fin) * deb)[:, None]
mix = voix + mus; mix /= max(1, np.max(np.abs(mix)) / 0.95)
os.makedirs(f'{ST}/renders/dev-zachary', exist_ok=True)
tmp = f'{ST}/renders/dev-zachary/_apercu.wav'; sf.write(tmp, mix, SR)
out = f'{ST}/renders/dev-zachary/APERCU-dev-zachary-V5-musique.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{ST}/renders/dev-zachary/ELZAK-dev-zachary-carre-V5.mp4', '-i', tmp,
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                '-ar', '48000', '-shortest', out], check=True)
os.remove(tmp); print('ok', out)

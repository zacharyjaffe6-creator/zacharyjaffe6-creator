# APERÇU DE CONTRÔLE (hors git, jamais publié) : V2 + bruitages adoucis + « Let Him Cook » (extrait studio/public/tech/musique_ref.wav,
# hors git). Départ 9,27 s de l'extrait : ses accents tombent sur nos coupes 3,6 · 8,13 · 15,0 · 17,8 · 24,66. Musique jamais intégrée au fichier à publier.
import numpy as np, soundfile as sf, os, subprocess
R = 48000; DUREE = 26.4; DEP = 9.27
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..')); DEPOT = os.path.dirname(RAC)
sfx, _ = sf.read(os.path.join(RAC, 'lab/public/arpit-elzak/mix2.wav'), always_2d=True)
m, sr = sf.read(os.path.join(DEPOT, 'studio/public/tech/musique_ref.wav'), always_2d=True)
if sr != R:
    import librosa; m = np.stack([librosa.resample(m[:, c], orig_sr=sr, target_sr=R) for c in range(m.shape[1])], 1)
if m.shape[1] == 1: m = np.repeat(m, 2, 1)
m = m[int(DEP * R):][:len(sfx)]; m = np.pad(m, ((0, len(sfx) - len(m)), (0, 0)))
n = len(m); env = np.ones(n); f = int(1.4 * R); env[-f:] = np.linspace(1, 0, f) ** 2; env[:int(0.03 * R)] = np.linspace(0, 1, int(0.03 * R))
mix = m * env[:, None] * 10 ** (-3 / 20) + sfx * 10 ** (-9 / 20)
mix *= 10 ** (-1.0 / 20) / np.abs(mix).max()
o = os.path.join(RAC, 'renders/arpit-elzak'); w = os.path.join(o, 'apercu_musique.wav')
sf.write(w, mix.astype(np.float32), R, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(o, 'ELZAK-arpit-V2.mp4'), '-i', w, '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', os.path.join(o, 'APERCU-arpit-V2b-musique-LetHimCook.mp4')], check=True)
print('ok')

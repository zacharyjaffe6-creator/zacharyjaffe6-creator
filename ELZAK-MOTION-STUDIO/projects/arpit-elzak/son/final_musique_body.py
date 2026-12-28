# Version AVEC MUSIQUE demandée explicitement par Zachary le 18.12.2026 (« je veux cette musique au final ») : « Body » (Don Toliver),
# passage de sa capture Instagram (references/arpit-elzak/musique/, hors git) = work/bk/ana/c48.wav (corrélation 0,96, hors git).
# Départ 0,905 s dans c48 (accents au plus près de nos coupes). Sortie HORS git (renders/), jamais commitée.
import numpy as np, soundfile as sf, os, subprocess
R = 48000; DEP = 0.905
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..')); DEPOT = os.path.dirname(RAC)
sfx, _ = sf.read(os.path.join(RAC, 'lab/public/arpit-elzak/mix2.wav'), always_2d=True)
m, sr = sf.read(os.path.join(DEPOT, 'work/bk/ana/c48.wav'), always_2d=True); assert sr == R
if m.shape[1] == 1: m = np.repeat(m, 2, 1)
m = m[int(DEP * R):][:len(sfx)]; m = np.pad(m, ((0, len(sfx) - len(m)), (0, 0)))
env = np.ones(len(m)); f = int(1.2 * R); env[-f:] = np.linspace(1, 0, f) ** 2
mix = m * env[:, None] + sfx * 10 ** (-8 / 20)
mix *= 10 ** (-1.0 / 20) / np.abs(mix).max()
o = os.path.join(RAC, 'renders/arpit-elzak'); w = os.path.join(o, 'mix_body.wav')
sf.write(w, mix.astype(np.float32), R, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(o, 'ELZAK-arpit-V2b-mobile.mp4'), '-i', w, '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart',
                os.path.join(o, 'ELZAK-arpit-V2b-musique-Body.mp4')], check=True)
print('ok')

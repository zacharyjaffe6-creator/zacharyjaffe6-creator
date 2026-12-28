# dev-zachary — mix V6 (voix clarté + chaleur) (voix resserrée voix_placee6.wav ; instants des bruitages V2 reportés via son/warp6.json) : voix de Zachary placée (voix_placee2.wav) + bruitages légers aux transitions de la référence.
# Aucune musique intégrée (Zachary ajoute son morceau dans Instagram). Sortie : lab/public/dev-zachary/mix_film2.wav (48 kHz stéréo).
import numpy as np, soundfile as sf, subprocess, os
ICI = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
import json
W = json.load(open(os.path.join(ICI, 'warp6.json'))); DUREE = W['duree']; W = W['warp']
SR = 48000
def nouveau(o):  # instant V2 -> instant V3 (None si l'instant tombe dans la partie sautée)
    for (n0, o0), (n1, o1) in zip(W, W[1:]):
        if n1 > n0 and o0 <= o <= o1: return n0 + (o - o0) / (o1 - o0) * (n1 - n0)
    return None
def charge(p):
    x, sr = sf.read(p, always_2d=True)
    x = x.mean(1) if x.shape[1] > 1 else x[:, 0]
    if sr != SR:
        import librosa; x = librosa.resample(x, orig_sr=sr, target_sr=SR)
    return x
voix = charge(os.path.join(STUDIO, 'lab/public/dev-zachary/voix_placee6.wav'))
sfx = {n: charge(os.path.join(STUDIO, f'assets/audio/sfx_{n}.wav')) for n in ['whoosh', 'pop', 'impact', 'riser']}
pic = {n: int(np.argmax(np.abs(x))) for n, x in sfx.items()}
mix = np.zeros(int(DUREE * SR)); mix[:min(len(voix), len(mix))] += voix[:len(mix)]
def pose(n, t, db, au_pic=True):
    t = nouveau(t)
    if t is None: return
    x = sfx[n] * 10 ** (db / 20); d = int(t * SR) - (pic[n] if au_pic else 0)
    a, b = max(0, d), min(len(mix), d + len(x)); mix[a:b] += x[a - d:b - d]
# whooshes : coups de fouet / flous de transition de la référence
for t in [1.88, 3.55, 9.2, 15.85, 19.36, 22.55, 24.37, 24.65, 28.75, 30.03, 32.1]:
    pose('whoosh', t, -17)
# pops : apparitions (pilule, carte, bulles, carte réseau, clic, point du calendrier, « ? »)
for t, db in [(0.05, -24), (0.33, -24), (0.58, -24), (3.65, -20), (5.25, -21), (16.0, -18), (16.88, -18), (20.25, -20), (21.45, -16), (27.25, -19), (29.0, -17)]:
    pose('pop', t, db)
pose('impact', 7.33, -16); pose('impact', 33.63, -13)
pose('riser', 30.5, -22, au_pic=False)
pk = np.max(np.abs(mix)); mix = mix / max(1.0, pk / 0.95)
tmp = os.path.join(ICI, '_mix_brut.wav'); sf.write(tmp, np.stack([mix, mix], 1), SR)
out = os.path.join(STUDIO, 'lab/public/dev-zachary/mix_film6.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', out], check=True)
os.remove(tmp); print('ok', out)

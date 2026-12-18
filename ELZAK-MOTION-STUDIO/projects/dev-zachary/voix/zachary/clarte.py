"""Clarté de la voix (sans IA générative, mots jamais modifiés) :
1. base = graves/médiums réels (débruités ou non) + aigus restaurés (hybride) ;
2. renfort des consonnes (technique d'intelligibilité : on remonte les sons faibles et aigus — s, ch, f, t, k — par rapport
   aux voyelles), renfort des attaques (t, k, p) ;
3. renfort ciblé des « s » (bande 4,5–8 kHz seulement quand le son est sifflant) pour compenser le zozotement ;
4. égalisation de présence + compression douce (pas de dé-esseur : il affaiblit les s).
Usage : python clarte.py <nom> <base.wav> <gain_consonnes_dB> <gain_s_dB>"""
import sys, numpy as np, soundfile as sf, librosa, subprocess
nom, base, gc, gs = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
x, sr = sf.read(base); x = x if x.ndim == 1 else x.mean(1)
if sr != 48000: x = librosa.resample(x, orig_sr=sr, target_sr=48000); sr = 48000
nf, hop = 1024, 240                                   # 5 ms
X = librosa.stft(x, n_fft=nf, hop_length=hop); f = librosa.fft_frequencies(sr=sr, n_fft=nf); P = np.abs(X) ** 2
e = P.sum(0) + 1e-12; hi = P[f > 2500].sum(0) / e; sib = P[(f > 4500) & (f < 9000)].sum(0) / e
edb = 10 * np.log10(e); lisse = lambda v, k: np.convolve(v, np.ones(k) / k, 'same')
pic = np.maximum.accumulate(edb)                       # niveau des voyelles : maximum glissant 300 ms
from scipy.ndimage import maximum_filter1d
pic = maximum_filter1d(edb, 60); parole = edb > pic - 35
cons = parole & (edb < pic - 6) & (hi > 0.25)          # faible et aigu = consonne
gcons = lisse(cons.astype(float), 6) * gc
flux = np.r_[0, np.maximum(0, np.diff(edb))]; att = lisse((flux > 6).astype(float), 4) * (gc * 0.6)
s_frames = lisse((parole & (sib > 0.12)).astype(float), 6)
G = 10 ** ((gcons + att)[None, :] / 20) * np.ones_like(P)
bande = ((f > 4500) & (f < 9000)).astype(float)[:, None]
G *= 10 ** ((bande * s_frames[None, :] * gs) / 20)
y = librosa.istft(X * G, hop_length=hop, length=len(x))
sf.write(f'_tmp_{nom}.wav', y / max(1, np.max(np.abs(y)) / 0.97), sr, subtype='PCM_24')
chaine = ("highpass=f=75,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=320:t=q:w=1.2:g=-3,equalizer=f=2500:t=q:w=1.2:g=2.5,"
          "equalizer=f=5000:t=q:w=1.5:g=1.5,highshelf=f=10000:g=1.5,"
          "acompressor=threshold=-22dB:ratio=2.5:attack=5:release=80:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=6")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'_tmp_{nom}.wav', '-af', chaine, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s24le',
                f'VOIX_zachary_clarte_{nom}.wav'], check=True)
import os; os.remove(f'_tmp_{nom}.wav'); print('ok', nom, 'consonnes', round(cons.mean() * 100, 1), '% des trames')

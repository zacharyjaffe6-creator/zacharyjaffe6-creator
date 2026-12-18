"""Voix HD hybride : graves/médiums (les mots) = enregistrement réel débruité (enregistrement_dfn_doux.wav),
aigus (« air », brillance perdue par le téléphone) = restauration IA (VOIX_zachary_restauree_naturel.wav).
Filtres de coupure à phase linéaire (FFT, transition douce) : pas de déphasage, mots intacts.
Sortie : VOIX_zachary_hybride_<coupure>.wav (48 kHz, brut, avant chaîne de traitement)."""
import sys, numpy as np, soundfile as sf, librosa
a, sa = sf.read('enregistrement_dfn_doux.wav'); a = a if a.ndim == 1 else a.mean(1)
b, sb = sf.read('VOIX_zachary_restauree_naturel.wav'); b = b if b.ndim == 1 else b.mean(1)
b = librosa.resample(b, orig_sr=sb, target_sr=sa); n = min(len(a), len(b)); a, b = a[:n], b[:n]
# alignement fin (décalage éventuel du modèle) par corrélation sur la bande 1-3 kHz
A, B = np.fft.rfft(a), np.fft.rfft(b); f = np.fft.rfftfreq(n, 1 / sa)
m = (f > 1000) & (f < 3000); xc = np.fft.irfft(A * np.conj(B) * m, n); lag = int(np.argmax(np.r_[xc[:200], xc[-200:]]))
lag = lag if lag < 200 else lag - 400; b = np.roll(b, lag); B = np.fft.rfft(b); print('décalage IA', lag, 'échantillons')
ga = np.sqrt(np.mean(a ** 2)); gb = np.sqrt(np.mean(b ** 2))
for fc in [float(x) for x in sys.argv[1:]]:
    w = 1 / (1 + np.exp(-(f - fc) / (fc * 0.08)))        # 0 en dessous de fc, 1 au-dessus (transition douce)
    # niveau des aigus IA aligné sur celui de l'enregistrement dans la zone de transition
    z = (f > fc * 0.8) & (f < fc * 1.25); k = np.sqrt(np.sum(np.abs(A[z]) ** 2) / max(1e-12, np.sum(np.abs(B[z]) ** 2)))
    y = np.fft.irfft(A * (1 - w) + B * k * w, n)
    sf.write(f'VOIX_zachary_hybride_{int(fc)}.wav', (y / max(1, np.max(np.abs(y)) / 0.97)).astype(np.float32), sa, subtype='PCM_24')
    print('ok', fc, 'gain aigus', round(k, 2))

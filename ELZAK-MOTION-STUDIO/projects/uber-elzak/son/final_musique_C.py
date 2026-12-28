# V3 (25.12.2026) : musique +2,5 dB (« un tout petit peu plus forte ») ; reste identique à final_musique.py.
# uber-elzak : même recette que agence-elzak V3b/V4 (validée), sans étirement (notre film suit les temps de la réf.), fondu 28,8–30 s.
# Version AVEC la musique de la référence (demande de Zachary, 23.12.2026) — HORS git, jamais dans le fichier à publier.
# Musique = piste instrumentale de la réf. (voix off anglaise retirée par séparation BS-Roformer, audio-separator, gratuit, local),
# posée telle quelle (mêmes temps que la réf.) ; sous la voix ELZAK : baisse + creux 1–4 kHz, remonte hors voix.
# Usage : python final_musique_v3.py <instrumental.wav> <mix_voix.wav> <video.mp4> <sortie.mp4>
import sys, subprocess, numpy as np, soundfile as sf, scipy.signal as sg
inst, voix, video, out = sys.argv[1:5]
tmp = out + '.inst.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', inst, '-af', 'aresample=48000', '-ac', '2', tmp], check=True)
m, sr = sf.read(tmp); v, sr2 = sf.read(voix); assert sr == sr2 == 48000
n = len(v); m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
if v.ndim == 1: v = np.stack([v, v], 1)
# enveloppe de la voix (fenêtre 0,25 s) → ducking
e = np.sqrt(np.maximum(sg.convolve(np.mean(v, 1) ** 2, np.ones(12000) / 12000, mode='same'), 0))
parle = np.clip((20 * np.log10(e + 1e-9) + 45) / 10, 0, 1)
parle = sg.convolve(parle, np.ones(9600) / 9600, mode='same')
b, a = sg.butter(2, [1000, 4000], 'bandpass', fs=sr)
creux = sg.filtfilt(b, a, m, axis=0)
g = 10 ** ((5.5 - 4 * parle) / 20)[:, None]
mus = (m - 0.35 * creux * parle[:, None]) * g
t = np.arange(n) / sr
mus *= np.clip((30.0 - t) / 1.2, 0, 1)[:, None]   # fondu final
mix = v + mus
pk = np.max(np.abs(mix)); mix *= min(1, 0.89 / pk)
sf.write(out + '.wav', mix, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', out + '.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                '-shortest', '-movflags', '+faststart', out], check=True)
print('ok', out, 'crête', round(20 * np.log10(np.max(np.abs(mix))), 2), 'dBFS')

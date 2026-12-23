"""rideflow-elzak — version AVEC musique (demande explicite de Zachary, 22.12.2026). Sortie HORS git.

Morceau : capture d'écran fournie par Zachary (« On Your Own », ~129 BPM), copiée dans
references/ref-rideflow/musique/ (hors git). Jamais intégré à un fichier versionné.

Calage : départ à 4,01 s de la capture = meilleur accord entre les attaques du morceau et les coupes de la
vidéo (recherche par pas de 5 ms) ; le temps fort le plus marqué tombe sur l'image noire 440 (14,67 s, ±15 ms).
Voix : strictement identique à la V1 (aucun traitement, aucun réglage global de volume).
Musique : un peu plus forte (V2 : −13 dB au lieu de −17 + creux 1–5 kHz), remonte après la voix, pleine sur la carte de fin, fondu final.

Usage : python -I apercu_musique.py <musique.wav> <voix.wav> <sortie.wav>
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

SR = 48000
DUREE = 561 / 30
DEPART = 4.01

mus_path, voix_path, out_path = sys.argv[1:4]
m, sr = sf.read(mus_path, always_2d=True)
assert sr == SR
m = m[int(DEPART * SR): int(DEPART * SR) + int(DUREE * SR)]
n = len(m)
t = np.arange(n) / SR

v, sr = sf.read(voix_path, always_2d=True)
assert sr == SR
voix = np.zeros((n, 2))
voix[: len(v)] = v[:, :1] if v.shape[1] == 1 else v
if v.shape[1] == 1:
    voix[: len(v), 1] = v[:, 0]

# creux 1–5 kHz (laisse la place aux consonnes de la voix)
sos = butter(2, [1000, 5000], btype="bandpass", fs=SR, output="sos")
bande = sosfiltfilt(sos, m, axis=0)


def courbe(points):
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)

# gain musique en dB dans le temps (voix 0–13,1 s)
g_db = courbe([(0, -40), (0.12, -13), (12.9, -13), (13.6, -7), (14.62, -7), (14.67, -5),
               (17.0, -5), (DUREE, -40)])
creux_db = courbe([(0, -7), (13.1, -7), (13.6, 0), (DUREE, 0)])
creux = 1 - 10 ** (creux_db / 20)
mus = (m - bande * creux[:, None]) * (10 ** (g_db / 20))[:, None]

mix = voix + mus
pk = np.abs(mix).max()
if pk > 10 ** (-1 / 20):  # gain fixe unique si nécessaire (pas de compression)
    mix *= 10 ** (-1 / 20) / pk
print("crête dBFS", round(20 * np.log10(np.abs(mix).max()), 2))
sf.write(out_path, mix.astype(np.float32), SR, subtype="PCM_24")

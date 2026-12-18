"""Signature sonore ELZAK — synthèse pure (aucun sample tiers), calée sur les images clés de layout.ts.
Usage : .motion/venv/bin/python studio/scripts/elzak_sound.py studio/public/elzak/audio/elzak-sound.wav
Cues : tick (point signal), glissés de bascule (disque), balayage (scène 3), notes de validation, accord final."""
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR, FPS, DUR = 44100, 30, 31.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)           # bus sec
WL = np.zeros(N); WR = np.zeros(N)         # bus réverb
t_of = lambda f: f / FPS

def add(sig, t0, gain=1.0, pan=0.0, wet=0.0):
    i = int(t0 * SR)
    if i >= N: return
    s = sig[: N - i]
    gl, gr = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    L[i:i + len(s)] += s * gain * gl; R[i:i + len(s)] += s * gain * gr
    WL[i:i + len(s)] += s * wet * gl; WR[i:i + len(s)] += s * wet * gr

def env(n, atk, rel, curve=3.0):
    a = int(atk * SR); e = np.ones(n)
    if a > 0: e[:a] = np.linspace(0, 1, a) ** 1.5
    r = n - a
    e[a:] = np.exp(-curve * np.linspace(0, 1, r)) * (1 - np.linspace(0, 1, r) ** 8)
    return e

def tone(freq, dur, amp=0.5, atk=0.004, harm=(1.0, 0.35, 0.12), curve=4.0, glide=None):
    n = int(dur * SR); tt = np.arange(n) / SR
    fr = freq if glide is None else np.linspace(freq, glide, n)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fr, (n,))) / SR
    s = sum(h * np.sin(ph * (k + 1)) for k, h in enumerate(harm))
    return s / sum(harm) * env(n, atk, dur, curve) * amp

def band_sweep(dur, f0, f1, amp=0.3, q=0.9, atk=0.05):
    n = int(dur * SR); noise = rng.standard_normal(n); out = np.zeros(n)
    segs = 28; w = np.hanning(2 * (n // segs))
    for k in range(segs):
        fc = f0 * (f1 / f0) ** (k / (segs - 1))
        sos = butter(2, [fc / (1 + q), min(fc * (1 + q), SR / 2 - 100)], btype='band', fs=SR, output='sos')
        a = k * (n // segs); b = a + len(w)
        seg = sosfilt(sos, noise)[a:b] * w[: max(0, min(len(w), n - a))]
        out[a:a + len(seg)] += seg
    return out / (np.abs(out).max() + 1e-9) * amp * env(n, atk, dur, 2.2)

def whoosh(dur, f0, f1, amp=0.25, sub=True):
    s = band_sweep(dur, f0, f1, amp)
    if sub: s = s + tone(130, dur, amp * 0.9, 0.06, harm=(1,), curve=3, glide=48)
    return s

def tick(freq=2400, amp=0.35):
    a = tone(freq, 0.18, amp, 0.001, harm=(1, 0.5, 0.25), curve=9)
    b = tone(freq * 1.5, 0.12, amp * 0.4, 0.001, harm=(1,), curve=11)
    a[: len(b)] += b
    return a
def plink(freq, amp=0.2): return tone(freq, 0.5, amp, 0.002, harm=(1, 0.3, 0.1), curve=5)
def pad(dur, freqs, amp):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for i, fq in enumerate(freqs):
        s += np.sin(2 * np.pi * fq * tt + i) * (0.7 + 0.3 * np.sin(2 * np.pi * (0.07 + 0.03 * i) * tt + i))
    sos = butter(2, 900, btype='low', fs=SR, output='sos')
    s = sosfilt(sos, s); s /= np.abs(s).max()
    fade = np.minimum(1, np.minimum(tt / 1.5, (dur - tt) / 1.0)); return s * fade * amp

# --- nappe (D2, A2, D3, F#3) très discrète
add(pad(DUR, [73.4, 110.0, 146.8, 185.0], 0.20), 0, 1.0, 0.0, 0.35)

# --- Scène 1 : le point signal atterrit (image 26), onde
add(whoosh(0.5, 3000, 700, 0.12, sub=False), t_of(2), 1.0, 0.1, 0.2)
add(tick(2400, 0.5), t_of(26), 1.0, -0.1, 0.5)
add(tone(98, 1.1, 0.5, 0.01, harm=(1, 0.2), curve=4), t_of(26), 0.8, 0.0, 0.2)
for i, p in enumerate(range(44, 100, 5)):       # papiers qui s'empilent : petits « froissés » doux
    add(band_sweep(0.16, 1800 + 120 * i, 500, 0.10, atk=0.01), t_of(p), 1.0, -0.4 + 0.08 * i, 0.15)

# --- Bascules par disque (S2, S4, S5, S6) : glissé grave + souffle
for f in (96, 396, 600, 756):
    add(whoosh(0.85, 400, 3400, 0.30), t_of(f - 2), 1.0, 0.0, 0.3)
    add(tick(1800, 0.25), t_of(f + 24), 0.8, 0.0, 0.4)

# --- Scène 2 : arrivées du carrousel (154, 202, 250) = 3 notes qui montent (D, F#, A)
for f, fq in ((124, 587.3), (154, 740.0), (202, 880.0), (250, 1108.7)):
    add(plink(fq, 0.22), t_of(f), 1.0, 0.1, 0.5)
    add(band_sweep(0.35, 800, 2200, 0.12), t_of(f - 18), 1.0, 0.0, 0.1)

# --- Scène 3 : balayage ; fermeture du cadre
add(band_sweep(0.6, 600, 2600, 0.14), t_of(306), 1.0, 0.0, 0.2)
add(band_sweep(1.35, 400, 4200, 0.22, atk=0.4), t_of(336), 1.0, 0.0, 0.3)
add(whoosh(0.5, 700, 2600, 0.2), t_of(274), 1.0, 0.0, 0.15)
for i, f in enumerate((366, 378, 390)):
    add(plink((659.3, 783.99, 987.8)[i], 0.2), t_of(f), 1.0, -0.2 + 0.2 * i, 0.45)

# --- Scène 4 : nœud central (420), fils qui se tracent (5 notes pentatoniques), flux
add(tone(73.4, 1.6, 0.6, 0.01, harm=(1, 0.3), curve=3), t_of(420), 1.0, 0.0, 0.3)
add(tick(2000, 0.35), t_of(420), 1.0, 0.0, 0.5)
for i, fq in enumerate((587.3, 659.3, 740.0, 880.0, 987.8)):
    add(plink(fq, 0.18), t_of(396 + 78 + i * 8 + 12), 1.0, -0.4 + 0.2 * i, 0.5)
for i, f in enumerate(range(420 + 12, 420 + 12 + 6 * 7, 7)):
    add(band_sweep(0.14, 1500, 900, 0.07, atk=0.01), t_of(396 + 26 + i * 7), 1.0, -0.5 + 0.2 * i, 0.1)

for i in range(0, 14):
    f = 396 + 118 + i * 14
    if f < 596: add(plink((587.3, 659.3, 740.0, 880.0, 987.8)[i % 5], 0.13), t_of(f), 1.0, -0.5 + 0.25 * (i % 5), 0.5)

# --- Scène 5 : frappe douce, étapes qui se remplissent, « Approuver » = deux notes montantes, accord de validation
for i in range(0, 14):
    add(tick(3200 + 120 * (i % 3), 0.07), t_of(600 + 20 + i * 2.1), 1.0, 0.2, 0.05)
for i, fq in enumerate((523.3, 587.3, 659.3, 783.99)):
    add(plink(fq, 0.17), t_of(600 + 48 + i * 12), 1.0, 0.0, 0.4)
add(tone(659.3, 0.9, 0.42, 0.003, harm=(1, 0.4, 0.15), curve=3.2), t_of(718 + 2), 1.0, -0.1, 0.55)   # Approuver : E5 → B5
add(tone(987.8, 1.6, 0.46, 0.003, harm=(1, 0.4, 0.15), curve=2.4), t_of(718 + 6), 1.0, 0.1, 0.6)
add(tick(2600, 0.3), t_of(722), 1.0, 0.0, 0.4)

# --- Scène 6 : lignes qui montent (3 petits glissés), le point rejoint l'antenne, accord final long
for i, f in enumerate((764, 768, 772, 780)):
    add(band_sweep(0.3, 500, 1800, 0.10), t_of(f), 1.0, -0.3 + 0.2 * i, 0.2)
add(whoosh(0.8, 900, 4200, 0.14, sub=False), t_of(824), 1.0, 0.0, 0.2)
add(tick(2800, 0.5), t_of(840), 1.0, 0.0, 0.7)
for fq, g, pn in ((146.8, 0.55, 0.0), (220.0, 0.40, -0.2), (293.7, 0.38, 0.2), (369.99, 0.30, -0.1), (440.0, 0.26, 0.25), (587.3, 0.24, 0.1)):
    add(tone(fq, 3.6, 0.5, 0.05, harm=(1, 0.3, 0.1), curve=1.6), t_of(840), g, pn, 0.55)

# --- réverbe courte (IR bruitée décroissante)
ir_n = int(1.6 * SR); d = np.exp(-4.2 * np.linspace(0, 1, ir_n))
irL = rng.standard_normal(ir_n) * d; irR = rng.standard_normal(ir_n) * d
sos = butter(2, 5500, btype='low', fs=SR, output='sos'); irL = sosfilt(sos, irL); irR = sosfilt(sos, irR)
wl = fftconvolve(WL, irL)[:N] * 0.02; wr = fftconvolve(WR, irR)[:N] * 0.02
Lm = L + wl; Rm = R + wr
# fondu d'entrée/sortie (pas de clic)
fo = np.minimum(1, np.linspace(0, DUR, N) / 0.02) * np.minimum(1, (DUR - np.linspace(0, DUR, N)) / 0.8)
Lm *= fo; Rm *= fo
pk = max(np.abs(Lm).max(), np.abs(Rm).max()); Lm /= pk; Rm /= pk; Lm *= 0.7; Rm *= 0.7
pcm = (np.stack([Lm, Rm], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', sys.argv[1])

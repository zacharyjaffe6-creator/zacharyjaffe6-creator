"""ELZAK V2.1 — STEMS (copie de elzak2_music.py, partition et son IDENTIQUES) : sort la musique et les effets sur deux pistes séparées.
La somme des deux pistes = la piste V2 (vérifié par test d'annulation). Le script V2 d'origine n'est pas modifié.
"""
"""ELZAK V2 — musique à 100 BPM, synthèse pure, calée à l'image près (1 temps = 18 images, T0 = image 6).
Usage : .motion/venv/bin/python studio/scripts/elzak2_music.py <dossier-sortie>
Produit track-full.wav (936+6 images) puis les extraits test1.wav, test45.wav, test10.wav."""
import sys, wave, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR, FPS = 44100, 30
BEAT, LEAD = 18, 6
TOTAL_F = LEAD + 43 * BEAT + 168
DUR = TOTAL_F / FPS
N = int(SR * DUR)
rng = np.random.default_rng(11)
BUSES = {b: [np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)] for b in ('music', 'sfx')}
BUS = 'sfx'
duck = np.ones(N)   # sidechain (pompage) appliqué aux nappes
tf = lambda f: f / FPS
tb = lambda b: tf(LEAD + b * BEAT)

def add(sig, t0, gain=1.0, pan=0.0, wet=0.0):
    i = int(round(t0 * SR))
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); s = sig[a: N - i] if a else sig[: N - i]
    i = max(0, i)
    gl, gr = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    L, R, WL, WR = BUSES[BUS]
    L[i:i + len(s)] += s * gain * gl; R[i:i + len(s)] += s * gain * gr
    WL[i:i + len(s)] += s * wet * gl; WR[i:i + len(s)] += s * wet * gr

def S(*a):
    n = max(len(x) for x in a); o = np.zeros(n)
    for x in a: o[: len(x)] += x
    return o

def envx(n, atk, curve):
    a = max(1, int(atk * SR)); e = np.exp(-curve * np.linspace(0, 1, n)); e[:a] *= np.linspace(0, 1, a) ** 1.4
    return e * (1 - np.linspace(0, 1, n) ** 10)

def tone(freq, dur, amp=0.5, atk=0.004, harm=(1.0, 0.35, 0.12), curve=4.0, glide=None):
    n = int(dur * SR)
    fr = np.full(n, freq) if glide is None else np.geomspace(freq, glide, n)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    s = sum(h * np.sin(ph * (k + 1)) for k, h in enumerate(harm)) / sum(harm)
    return s * envx(n, atk, curve) * amp

def noise(dur, lo, hi, amp=0.3, atk=0.004, curve=5.0, order=2):
    n = int(dur * SR); x = rng.standard_normal(n)
    sos = butter(order, [lo, min(hi, SR / 2 - 200)], btype='band', fs=SR, output='sos')
    y = sosfilt(sos, x); y /= np.abs(y).max() + 1e-9
    return y * envx(n, atk, curve) * amp

def sweep(dur, f0, f1, amp=0.25, q=0.8, atk=0.05, curve=2.0, rise=False):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n); segs = 26; w = np.hanning(2 * (n // segs))
    for k in range(segs):
        fc = f0 * (f1 / f0) ** (k / (segs - 1))
        sos = butter(2, [fc / (1 + q), min(fc * (1 + q), SR / 2 - 100)], btype='band', fs=SR, output='sos')
        a = k * (n // segs); seg = sosfilt(sos, x)[a:a + len(w)] * w[: n - a]
        out[a:a + len(seg)] += seg
    out /= np.abs(out).max() + 1e-9
    e = (np.linspace(0, 1, n) ** 2.2) if rise else envx(n, atk, curve)
    if rise: e = e * (1 - np.exp(-np.linspace(0, 1, n) * 30))
    return out * e * amp

def kick(amp=0.8):
    n = int(0.34 * SR); fr = np.geomspace(150, 46, n); ph = 2 * np.pi * np.cumsum(fr) / SR
    s = np.sin(ph) * np.exp(-6.0 * np.linspace(0, 1, n)) * amp
    c = noise(0.012, 2500, 9000, 0.25, 0.0005, 6)
    s[: len(c)] += c
    return s

def boom(amp=0.9, dur=1.2, f=58):
    return S(tone(f, dur, amp, 0.004, harm=(1, 0.15), curve=3.2, glide=f * 0.72), noise(0.18, 60, 900, amp * 0.35, 0.001, 6))

def clack(f=1900, amp=0.35): return S(tone(f, 0.12, amp, 0.0008, harm=(1, 0.5, 0.3), curve=10), noise(0.03, 3000, 9000, amp * 0.5, 0.0005, 8))
def tick(f=3200, amp=0.2): return tone(f, 0.09, amp, 0.0006, harm=(1, 0.4), curve=11)
def hat(open_=False, amp=0.12): return noise(0.22 if open_ else 0.05, 7000, 16000, amp, 0.0005, 5 if open_ else 12)
def clap(amp=0.3): return S(noise(0.14, 900, 4200, amp, 0.001, 7), tone(190, 0.1, amp * 0.5, 0.001, harm=(1,), curve=9))
def plink(f, amp=0.2): return tone(f, 0.5, amp, 0.002, harm=(1, 0.3, 0.1), curve=5)
def glass(f, amp=0.2, dur=1.4): return S(tone(f, dur, amp, 0.002, harm=(1, 0.28, 0.09), curve=4), tone(f * 2.76, dur * 0.4, amp * 0.18, 0.002, harm=(1,), curve=6))

def pluck(f, dur=1.6, amp=0.5):   # corde pincée (Karplus-Strong) : la droite qui se tend
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p) * np.hanning(p) ** 0.3
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.9965
    return out / (np.abs(out).max() + 1e-9) * amp * (1 - np.linspace(0, 1, n) ** 6)

def padwave(dur, freqs, amp):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for i, fq in enumerate(freqs):
        s += np.sin(2 * np.pi * fq * tt + i) + 0.4 * np.sin(2 * np.pi * fq * 2.003 * tt)
    sos = butter(2, 1400, btype='low', fs=SR, output='sos'); s = sosfilt(sos, s); s /= np.abs(s).max() + 1e-9
    return s * amp

def bass(f, dur=0.34, amp=0.42):
    return tone(f, dur, amp, 0.004, harm=(1, 0.5, 0.2), curve=4.5)

# ======================== PARTITION (film complet, 948 images) ========================
D2, F2, A2, D3, F3, A3, E4 = 73.42, 87.31, 110.0, 146.83, 174.61, 220.0, 329.63
def groove(b0, b1, full=True, kick_amp=0.78):
    global BUS
    prev, BUS = BUS, 'music'
    _groove(b0, b1, full, kick_amp)
    BUS = prev

def _groove(b0, b1, full=True, kick_amp=0.78):
    for b in range(b0, b1):
        t = tb(b)
        add(kick(kick_amp), t, 1.0, 0.0, 0.05)
        i = int(t * SR); n = int(0.28 * SR); duck[i:i + n] *= np.minimum(1, 0.28 + np.linspace(0, 1, n) ** 0.7 * 0.9)[: max(0, min(n, N - i))]
        add(hat(amp=0.1), t + 0.5 * BEAT / FPS, 1.0, 0.25, 0.1)
        if b % 2 == 1: add(clap(0.26), t, 1.0, 0.0, 0.25)
        if b % 4 == 3: add(hat(True, 0.12), t + 0.5 * BEAT / FPS, 1.0, -0.2, 0.15)
        root = (D2, D2, F2, A2)[b % 4]
        add(bass(root), t + 0.5 * BEAT / FPS, 1.0, 0.0, 0.05)
        if full: add(bass(D2 * 2, 0.2, 0.2), t, 1.0, 0.0, 0.04)

def pad(b0, b1, amp=0.2):
    dur = (b1 - b0) * BEAT / FPS
    p = padwave(dur, [D3, F3, A3, E4], amp)
    fade = np.minimum(1, np.minimum(np.arange(len(p)) / SR / 0.6, (dur - np.arange(len(p)) / SR) / 0.5))
    i = int(tb(b0) * SR); seg = p * fade; m = min(len(seg), N - i); d = duck[i:i + m]
    L, R, WL, WR = BUSES['music']
    L[i:i + m] += seg[:m] * d; R[i:i + m] += seg[:m] * d
    WL[i:i + m] += seg[:m] * d * 0.5; WR[i:i + m] += seg[:m] * d * 0.5

def whip(f0, d=9, amp=0.5, rev=False):   # traînée visuelle ↔ souffle de bruit filtré
    t = tf(f0); dur = d / FPS + 0.12
    add(sweep(dur, 700, 7000, amp, rise=True) if rev else sweep(dur, 6500, 600, amp, atk=0.01, curve=3), t, 1.0, 0.0, 0.2)

# ---- ACTE I : le bruit ------------------------------------------------------------
# P1 : mot géant qui entre en traînée (0→8), impact sur T0, registre qui s'emballe, whip de sortie (72)
whip(0, 8, 0.55, rev=True)
add(boom(0.95, 1.1, 58), tb(0), 1.0, 0.0, 0.2); add(clack(1800, 0.5), tb(0), 1.0, 0.0, 0.2)
for k, f in enumerate([18, 36, 54] + [54 + x for x in (2, 3, 4, 5, 6, 7, 8, 9, 9.5, 10, 10.5, 11, 11.5)]):
    add(clack(1500 + 90 * k, 0.55 + 0.03 * min(k, 8)), tb(0) + f / FPS, 1.0, -0.3 + 0.04 * k, 0.12)
add(sweep(1.0, 400, 3500, 0.45, rise=True), tb(3) - 0.1, 1.0, 0.0, 0.15)
whip(LEAD + 3 * BEAT + 12, 9, 0.6)
# P2 : odomètre – entrée T4, cliquetis qui s'emballent, impact T6, whip de sortie
add(boom(0.85, 0.9, 64), tb(4), 1.0, 0.0, 0.2); add(clack(1700, 0.35), tb(4), 1.0, 0.0, 0.2)
t = 0.0; step = 7.0
while t < 36:
    add(tick(2600 + 15 * t, 0.2), tb(4) + t / FPS, 1.0, -0.3 + 0.6 * (t / 36), 0.05); t += step; step = max(1.4, step * 0.86)
add(sweep(1.2, 500, 5200, 0.2, rise=True), tb(4), 1.0, 0.0, 0.1)
add(boom(1.0, 1.4, 54), tb(6), 1.0, 0.0, 0.3); add(clack(2100, 0.45), tb(6), 1.0, 0.0, 0.2)
BUS = 'music'
for b in range(4, 8): add(tone(55, 0.5, 0.3, 0.01, harm=(1,), curve=4), tb(b), 1.0, 0.0, 0.1)
BUS = 'sfx'
whip(LEAD + 4 * BEAT - 8 + 62, 9, 0.55)
# P3 : trois badges (T8, T9, T10), lignes, fils qui s'emmêlent ; tension montante
for k, f in enumerate((0, 18, 36)):
    add(boom(0.55, 0.45, 80 - 8 * k), tb(8) + f / FPS, 1.0, 0.0, 0.15); add(clack(1700 + 300 * k, 0.45), tb(8) + f / FPS, 1.0, -0.4 + 0.4 * k, 0.3)
    add(plink((659.3, 783.99, 987.8)[k], 0.16), tb(8) + (f + 4) / FPS, 1.0, -0.3 + 0.3 * k, 0.4)
add(sweep(2.2, 300, 5500, 0.3, rise=True), tb(8), 1.0, 0.0, 0.2)
whip(LEAD + 8 * BEAT - 8 + 72, 9, 0.5)
# P4 : nœud, riser, silence T15, tirage
add(sweep(3 * BEAT / FPS, 350, 8000, 1.0, rise=True), tb(12), 1.0, 0.0, 0.2)
add(tone(110, 3 * BEAT / FPS, 0.34, 0.05, harm=(1, 0.5), curve=0.3, glide=440), tb(12), 1.0, 0.0, 0.1)
add(tone(300, BEAT / FPS, 0.08, 0.05, harm=(1,), curve=0.5, glide=1500), tb(15), 1.0, 0.0, 0.2)
# P5 : le drop
add(boom(1.0, 1.5, 55), tb(16), 1.0, 0.0, 0.25)
add(pluck(146.83, 1.8, 0.55), tb(16), 1.0, 0.1, 0.3); add(pluck(293.66, 1.0, 0.18), tb(16) + 0.02, 1.0, -0.2, 0.3)
groove(16, 20); pad(16, 20, 0.22)
add(sweep(0.5, 1200, 9000, 0.12, atk=0.05, curve=3), tb(16), 1.0, 0.0, 0.2)
add(glass(2349.3, 0.26, 1.6), tb(18), 1.0, 0.15, 0.6); add(tick(3800, 0.3), tb(18), 1.0, 0.0, 0.4)
add(sweep(0.6, 200, 9000, 0.34, rise=True), tb(19) - 0.02, 1.0, 0.0, 0.2)
add(tone(90, 0.6, 0.45, 0.2, harm=(1,), curve=0.4, glide=30), tb(19), 1.0, 0.0, 0.1)
# ---- ACTE II : le signal (violet) -------------------------------------------------
groove(20, 36); pad(20, 36, 0.18)
# P6 : règle (entrée sur T20), tic de règle qui ralentit, cotes T21 / T22, titre T22
for k in range(14): add(tick(3600 - 90 * k, 0.12), tb(20) + (k * 1.1 + 0.4 * k * k / 14) / FPS, 1.0, -0.4 + 0.06 * k, 0.1)
add(glass(1568, 0.16, 0.9), tb(20) + 0.04, 1.0, 0.0, 0.5)
for f in (18, 30, 36, 48): add(tick(2800, 0.22), tb(20) + f / FPS, 1.0, 0.3, 0.2)
add(boom(0.5, 0.5, 92), tb(22), 1.0, 0.0, 0.2)
whip(LEAD + 20 * BEAT + 66, 9, 0.5)
# P7 : le cadre se remplit (T24) puis trois morphs (T25, T26, T27)
add(boom(0.6, 0.6, 70), tb(24), 1.0, 0.0, 0.2); add(glass(659.3, 0.2, 1.0), tb(24), 1.0, -0.2, 0.5)
for k, fq in enumerate((783.99, 987.8, 1174.7)):
    add(sweep(0.3, 1500, 600, 0.22, atk=0.01, curve=3), tb(25 + k) - 0.05, 1.0, 0.0, 0.1)
    add(boom(0.45, 0.4, 84), tb(25 + k), 1.0, 0.0, 0.1); add(glass(fq, 0.2, 1.0), tb(25 + k), 1.0, -0.1 + 0.1 * k, 0.5)
whip(LEAD + 24 * BEAT + 66, 9, 0.5)
# P8 : trois panneaux (entrée en traînée sur T28), liaisons, impulsions
whip(LEAD + 28 * BEAT - 8, 9, 0.5, rev=True)
add(boom(0.7, 0.6, 66), tb(28), 1.0, 0.0, 0.2)
for k, f in enumerate((0, 4, 8, 22, 40)): add(tick(2400 + 200 * k, 0.2), tb(29) + f / FPS, 1.0, -0.4 + 0.2 * k, 0.3)
add(glass(1318.5, 0.2, 1.0), tb(30) - 0.06, 1.0, -0.3, 0.5); add(glass(1568, 0.2, 1.0), tb(31) - 0.06, 1.0, 0.3, 0.5)
add(clack(1900, 0.4), tb(29) - 0.1, 1.0, 0.0, 0.2); add(boom(0.6, 0.5, 74), tb(30), 1.0, 0.0, 0.1)
whip(LEAD + 28 * BEAT - 8 + 66, 9, 0.5)
# P9 : titre T32, 5 étapes (plinks montants), carte, Approuver sur T34 (deux notes), coche, whip de sortie
add(boom(0.6, 0.6, 70), tb(32), 1.0, 0.0, 0.2)
for k, (f, fq) in enumerate(((4, 523.3), (14, 587.3), (24, 659.3), (32, 783.99))): add(plink(fq, 0.2), tb(32) + f / FPS, 1.0, -0.3 + 0.2 * k, 0.4)
BUS = 'music'
add(tone(220, 5 * BEAT / FPS * 0.9, 0.12, 0.3, harm=(1, 0.5), curve=0.5, glide=330), tb(32), 1.0, 0.0, 0.1)
BUS = 'sfx'
add(glass(659.3, 0.34, 1.2), tb(34), 1.0, -0.1, 0.5); add(glass(987.8, 0.38, 1.9), tb(34) + 0.09, 1.0, 0.1, 0.6)
add(sweep(0.3, 1200, 5200, 0.2, atk=0.02, curve=2), tb(34) + 10 / FPS, 1.0, 0.0, 0.3)
add(tick(3600, 0.3), tb(34) + 12 / FPS, 1.0, 0.2, 0.3)
add(sweep(0.30, 5000, 600, 0.45, atk=0.01, curve=3), tf(LEAD + 36 * BEAT - 8), 1.0, 0.0, 0.2)   # sortie du violet
# ---- ACTE III : la signature ------------------------------------------------------
# P10 : la propriété
groove(36, 40, full=True, kick_amp=0.9); pad(36, 40, 0.18)
for k in range(3):
    add(sweep(0.18, 4000, 900, 0.22, atk=0.005, curve=5), tb(36 + k) - 0.24, 1.0, -0.3 + 0.3 * k, 0.1)
    add(boom(0.55, 0.45, 80 - 8 * k), tb(36 + k), 1.0, 0.0, 0.15); add(clack(2100 + 200 * k, 0.4), tb(36 + k), 1.0, 0.0, 0.2)
add(boom(1.0, 1.6, 52), tb(39), 1.0, 0.0, 0.3); add(noise(1.6, 3500, 14000, 0.28, 0.002, 2.6), tb(39), 1.0, 0.0, 0.5)
add(sweep(17 / FPS, 900, 5200, 0.34, atk=0.04, curve=1.2), tb(39) + 2 / FPS, 1.0, 0.0, 0.2)
for k, f in enumerate((8, 12, 16)): add(tick(2800, 0.14), tb(39) + f / FPS, 1.0, -0.4 + 0.4 * k, 0.2)
# P11 : rupture (tout s'arrête), point qui apparaît puis monte
add(glass(2093, 0.16, 2.2), tb(40) + 2 / FPS, 1.0, 0.0, 0.7)
add(tone(55, 2.0, 0.3, 0.2, harm=(1,), curve=1.2), tb(40), 1.0, 0.0, 0.3)
add(tone(500, 30 / FPS, 0.1, 0.1, harm=(1, 0.3), curve=0.4, glide=2400), tb(40) + 24 / FPS, 1.0, 0.0, 0.5)
# P12 : tracé au crayon, mascotte, wordmark, tagline, accord final
for k in range(4): add(noise(0.16, 1800, 6500, 0.1, 0.01, 4), tb(43) + (2 + k * 5) / FPS, 1.0, -0.3 + 0.2 * k, 0.15)
BUS = 'music'
for fq, g, pn in ((D3, 0.5, 0), (A3, 0.34, -0.2), (D3 * 2, 0.34, 0.2), (F3 * 2, 0.26, -0.1), (A3 * 2, 0.22, 0.25), (D3 * 4, 0.2, 0.1)):
    add(tone(fq, 5.0, 0.5, 0.2, harm=(1, 0.3, 0.1), curve=1.3), tb(43), g, pn, 0.55)
BUS = 'sfx'
add(glass(1568, 0.22, 2.4), tb(43) + 18 / FPS, 1.0, 0.0, 0.6)
add(sweep(0.6, 1800, 9000, 0.14, atk=0.1, curve=2), tb(43) + 26 / FPS, 1.0, 0.0, 0.3)
add(glass(2093, 0.22, 2.4), tb(44) + 8 / FPS, 1.0, 0.1, 0.6); add(tick(3600, 0.25), tb(43) + 44 / FPS, 1.0, 0.0, 0.4)

# ---- bus final (identique à V2, appliqué piste par piste ; normalisation commune calculée sur la somme)
ir_n = int(1.7 * SR); d = np.exp(-4.0 * np.linspace(0, 1, ir_n)); sos = butter(2, 5200, btype='low', fs=SR, output='sos')
irL = sosfilt(sos, rng.standard_normal(ir_n) * d); irR = sosfilt(sos, rng.standard_normal(ir_n) * d)
ST = {}
for b, (L, R, WL, WR) in BUSES.items():
    ST[b] = [L + fftconvolve(WL, irL)[:N] * 0.022, R + fftconvolve(WR, irR)[:N] * 0.022]
TL = ST['music'][0] + ST['sfx'][0]; TR = ST['music'][1] + ST['sfx'][1]
pk = max(np.abs(TL).max(), np.abs(TR).max())
fade = int(0.9 * SR); fv = np.ones(N); fv[-fade:] = np.linspace(1, 0, fade)
import soundfile as sf
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for b, (l, r) in ST.items():
    sf.write(os.path.join(out, f'stem_{b}.wav'), np.stack([l / pk * 0.8 * fv, r / pk * 0.8 * fv], 1).astype(np.float32), SR, subtype='FLOAT')
sf.write(os.path.join(out, 'somme_stems.wav'), np.stack([TL / pk * 0.8 * fv, TR / pk * 0.8 * fv], 1).astype(np.float32), SR, subtype='FLOAT')
print('ok')

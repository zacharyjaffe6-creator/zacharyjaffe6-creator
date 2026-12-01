"""ELZAK V2 — musique à 100 BPM, synthèse pure, calée à l'image près (1 temps = 18 images, T0 = image 6).
Usage : .motion/venv/bin/python studio/scripts/elzak2_music.py <dossier-sortie>
Produit track-full.wav (936+6 images) puis les extraits test1.wav, test45.wav, test10.wav."""
import sys, wave, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR, FPS = 44100, 30
BEAT, LEAD = 18, 6
TOTAL_F = LEAD + 52 * BEAT + 12
DUR = TOTAL_F / FPS
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N); WL = np.zeros(N); WR = np.zeros(N)
duck = np.ones(N)   # sidechain (pompage) appliqué aux nappes
tf = lambda f: f / FPS
tb = lambda b: tf(LEAD + b * BEAT)

def add(sig, t0, gain=1.0, pan=0.0, wet=0.0):
    i = int(round(t0 * SR))
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); s = sig[a: N - i] if a else sig[: N - i]
    i = max(0, i)
    gl, gr = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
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

# ======================== PARTITION ========================
D2, F2, A2, D3, F3, A3, E4 = 73.42, 87.31, 110.0, 146.83, 174.61, 220.0, 329.63
def groove(b0, b1, full=True, kick_amp=0.78):
    for b in range(b0, b1):
        t = tb(b)
        add(kick(kick_amp), t, 1.0, 0.0, 0.05)
        i = int(t * SR); n = int(0.28 * SR); duck[i:i + n] *= np.minimum(1, 0.28 + np.linspace(0, 1, n) ** 0.7 * 0.9)[: max(0, min(n, N - i))]
        for h in (0.5,):
            add(hat(amp=0.1), t + h * BEAT / FPS, 1.0, 0.25, 0.1)
        if b % 2 == 1: add(clap(0.26), t, 1.0, 0.0, 0.25)
        if b % 4 == 3: add(hat(True, 0.12), t + 0.5 * BEAT / FPS, 1.0, -0.2, 0.15)
        root = (D2, D2, F2, A2)[b % 4]
        add(bass(root), t + 0.5 * BEAT / FPS, 1.0, 0.0, 0.05)
        if full: add(bass(D2 * 2, 0.2, 0.2), t, 1.0, 0.0, 0.04)

def pad(b0, b1, amp=0.2):
    dur = (b1 - b0) * BEAT / FPS
    p = padwave(dur, [D3, F3, A3, E4], amp)
    fade = np.minimum(1, np.minimum(np.arange(len(p)) / SR / 0.6, (dur - np.arange(len(p)) / SR) / 0.5))
    i = int(tb(b0) * SR); seg = (p * fade)
    m = min(len(seg), N - i)
    d = duck[i:i + m]
    L[i:i + m] += seg[:m] * d; R[i:i + m] += seg[:m] * d
    WL[i:i + m] += seg[:m] * d * 0.5; WR[i:i + m] += seg[:m] * d * 0.5

# ---- ACTE I : le bruit
add(sweep(0.30, 500, 6000, 0.22, rise=True), tf(0), 1.0, 0.0, 0.1)          # entrée en traînée du mot géant
add(boom(0.95, 1.1, 58), tb(0), 1.0, 0.0, 0.2); add(clack(1800, 0.45), tb(0), 1.0, 0.0, 0.2)
for b in range(1, 12): add(tick(3300 if b % 2 else 2300, 0.11), tb(b), 1.0, 0.3 if b % 2 else -0.3, 0.05)
for b in (4, 8, 12): add(tone(55, 0.7, 0.35, 0.01, harm=(1,), curve=4), tb(b), 1.0, 0.0, 0.1)
# plan 1 : registre qui s'emballe (images = LINES de Plan1Encore)
fr1 = [tb(1), tb(2), tb(3)] + [tb(3) + f / FPS for f in (3, 6, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)]
for k, t in enumerate(fr1): add(clack(1500 + 90 * k, 0.55 + 0.03 * min(k, 8)), t, 1.0, -0.3 + 0.04 * k, 0.12)
add(sweep(1.0, 400, 3500, 0.45, rise=True), tb(3) - 0.1, 1.0, 0.0, 0.15)
add(sweep(0.4, 6000, 700, 0.6, atk=0.01, curve=3), tf(LEAD + 3 * BEAT + 24), 1.0, 0.0, 0.2)   # whip de sortie
# plan 2-3 : bruit blanc de roues puis badges (génériques)
add(sweep(1.3, 600, 5000, 0.14, rise=True), tb(4) - 0.05, 1.0, 0.0, 0.1)
add(boom(0.8, 0.9, 62), tb(6), 1.0, 0.0, 0.2)
for k in range(3): add(clack(1700 + 300 * k, 0.28), tb(8 + k), 1.0, -0.4 + 0.4 * k, 0.3)
# plan 4 : nœud, riser, silence, tirage
add(sweep(0.0 + 3 * BEAT / FPS, 350, 8000, 1.0, rise=True), tb(12), 1.0, 0.0, 0.2)       # riser b12 → b15
add(tone(110, 3 * BEAT / FPS, 0.34, 0.05, harm=(1, 0.5), curve=0.3, glide=440), tb(12), 1.0, 0.0, 0.1)
# T15 : silence (le riser s'arrête net) ; seul un filet de tension pendant le tirage
add(tone(300, BEAT / FPS, 0.08, 0.05, harm=(1,), curve=0.5, glide=1500), tb(15), 1.0, 0.0, 0.2)
# plan 5 : le drop
add(boom(1.0, 1.5, 55), tb(16), 1.0, 0.0, 0.25)
add(pluck(146.83, 1.8, 0.55), tb(16), 1.0, 0.1, 0.3)                                          # la droite qui vibre (twang)
add(pluck(293.66, 1.0, 0.18), tb(16) + 0.02, 1.0, -0.2, 0.3)
groove(16, 20); pad(16, 20, 0.22)
add(sweep(0.5, 1200, 9000, 0.12, atk=0.05, curve=3), tb(16) + 0.0, 1.0, 0.0, 0.2)
add(glass(2349.3, 0.26, 1.6), tb(18), 1.0, 0.15, 0.6); add(tick(3800, 0.3), tb(18), 1.0, 0.0, 0.4)   # le point final tombe
add(sweep(0.6, 200, 9000, 0.34, rise=True), tb(19) - 0.02, 1.0, 0.0, 0.2)                    # plongée dans le point
add(tone(90, 0.6, 0.45, 0.2, harm=(1,), curve=0.4, glide=30), tb(19), 1.0, 0.0, 0.1)
# plans 6-9 : groupe + arpège (génériques, pour la suite)
groove(20, 36); pad(20, 36, 0.18)
for b in range(20, 36):
    add(glass((587.3, 740.0, 880.0, 1108.7)[b % 4], 0.12, 0.7), tb(b) + 0.25 * BEAT / FPS, 1.0, -0.4 + 0.2 * (b % 5), 0.4)
add(glass(659.3, 0.3, 1.2), tb(34), 1.0, -0.1, 0.5); add(glass(987.8, 0.34, 1.8), tb(34) + 0.08, 1.0, 0.1, 0.6)  # « Approuver »
# plan 10 : la propriété
add(sweep(0.30, 5000, 600, 0.3, atk=0.01, curve=3), tf(LEAD + 36 * BEAT - 8), 1.0, 0.0, 0.2)   # sortie du violet en traînée
groove(36, 40, full=True, kick_amp=0.9); pad(36, 40, 0.18)
for k in range(3):
    add(sweep(0.18, 4000, 900, 0.22, atk=0.005, curve=5), tb(36 + k) - 0.24, 1.0, -0.3 + 0.3 * k, 0.1)  # traînée d'entrée du mot
    add(boom(0.55, 0.45, 80 - 8 * k), tb(36 + k), 1.0, 0.0, 0.15); add(clack(2100 + 200 * k, 0.4), tb(36 + k), 1.0, 0.0, 0.2)
add(boom(1.0, 1.6, 52), tb(39), 1.0, 0.0, 0.3); add(noise(1.6, 3500, 14000, 0.28, 0.002, 2.6), tb(39), 1.0, 0.0, 0.5)   # « À vous. » : impact + cymbale
add(sweep(17 / FPS, 900, 5200, 0.34, atk=0.04, curve=1.2), tb(39) + 2 / FPS, 1.0, 0.0, 0.2)   # l'ellipse qui se trace
# plans 11-13 : rupture, accord final
for fq, g, pn in ((D3, 0.5, 0), (A3, 0.34, -0.2), (D3 * 2, 0.34, 0.2), (F3 * 2, 0.26, -0.1), (A3 * 2, 0.22, 0.25), (D3 * 4, 0.2, 0.1)):
    add(tone(fq, 4.2, 0.5, 0.18, harm=(1, 0.3, 0.1), curve=1.4), tb(43), g, pn, 0.55)
add(glass(2093, 0.22, 2.2), tb(44), 1.0, 0.0, 0.6)

# ---- bus final
ir_n = int(1.7 * SR); d = np.exp(-4.0 * np.linspace(0, 1, ir_n)); sos = butter(2, 5200, btype='low', fs=SR, output='sos')
irL = sosfilt(sos, rng.standard_normal(ir_n) * d); irR = sosfilt(sos, rng.standard_normal(ir_n) * d)
Lm = L + fftconvolve(WL, irL)[:N] * 0.022; Rm = R + fftconvolve(WR, irR)[:N] * 0.022
pk = max(np.abs(Lm).max(), np.abs(Rm).max()); Lm, Rm = Lm / pk * 0.8, Rm / pk * 0.8

def wavout(path, a, b):
    i0, i1 = int(a * SR), int(b * SR)
    seg = np.stack([Lm[i0:i1], Rm[i0:i1]], 1).copy()
    fo = min(len(seg), int(0.06 * SR)); seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((seg * 32767).astype('<i2').tobytes())

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
wavout(os.path.join(out, 'track-full.wav'), 0, DUR)
wavout(os.path.join(out, 'test1.wav'), tf(0), tf(98))
wavout(os.path.join(out, 'test45.wav'), tf(LEAD + 12 * BEAT), tf(LEAD + 12 * BEAT + 144))
wavout(os.path.join(out, 'test10.wav'), tf(LEAD + 36 * BEAT - 8), tf(LEAD + 36 * BEAT - 8 + 94))
print('ok')

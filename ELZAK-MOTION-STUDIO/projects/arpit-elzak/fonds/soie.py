# Fonds « soie » de la reconstruction arpit → ELZAK (18.12.2026) : surface ondulée (plis de tissu) éclairée image par image.
# Clair = violet saturé + grande zone de lumière blanche + plis fins ; noir = rubans satinés avec liseré lavande.
# Calcul numpy déterministe (aucun asset externe). Usage : soie.py clair|noir sortie.mp4 [duree] | soie.py essai dossier
import numpy as np, sys, subprocess, os
W, H = 540, 960                      # calcul en demi-résolution (dégradés lisses), mis à l'échelle 1080x1920 au montage
FPS = 30                              # interpolé à 60 i/s par Remotion (mouvement très lent)
ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
X = xs / H; Y = ys / H                # x ∈ [0, 0.5625], y ∈ [0, 1]

def champ(t, graine):
    a, b, c = graine
    # plis : ondes en diagonale déformées (domain warping) → courbes de tissu
    w1 = 0.20 * np.sin(2.3 * Y + 1.7 * X + 0.21 * t + a) + 0.12 * np.sin(3.7 * X - 1.1 * Y - 0.17 * t + b)
    u = 0.78 * X + 0.62 * Y + w1
    h = 0.55 * np.sin(5.2 * u + 0.12 * t + c) + 0.30 * np.sin(9.1 * u + 1.3 * np.sin(2.0 * Y - 0.13 * t) + a) + 0.15 * np.sin(15.0 * u - 0.2 * t + b)
    return h

def ombrage(h, lum=(-0.45, -0.55, 0.70), k=1.0):
    gy, gx = np.gradient(h)
    n = np.stack([-gx * 420 * k, -gy * 420 * k, np.ones_like(h)]); n /= np.linalg.norm(n, axis=0)
    l = np.array(lum, np.float32); l /= np.linalg.norm(l)
    diff = np.clip((n * l[:, None, None]).sum(0), 0, 1)
    hv = l + np.array([0, 0, 1.0]); hv /= np.linalg.norm(hv)
    spec = np.clip((n * hv[:, None, None]).sum(0), 0, 1) ** 40
    return diff, spec

def lerp(a, b, k): return a + (b - a) * k[..., None]
VIOLET = np.array([91, 75, 240], np.float32); SAT = np.array([112, 96, 246], np.float32)
LAV = np.array([184, 176, 255], np.float32); BLANC = np.array([253, 252, 255], np.float32)

def courbe(t, y0, pente, amp, freq, ph, vit):
    # un pli = une courbe lente qui traverse l'écran en diagonale ; renvoie la distance verticale signée
    return Y - (y0 + pente * X + amp * np.sin(freq * X + ph + vit * t) + 0.25 * amp * np.sin(2.3 * freq * X - 0.7 * vit * t + 2 * ph))

PLIS_CLAIR = [  # y0, pente, amp, freq, phase, vitesse, largeur du reflet, force — peu de plis, larges (réf. : 2 plis visibles)
    (0.36, -0.60, 0.080, 4.2, 0.4, 0.10, 0.016, 0.70),
    (0.78, -0.50, 0.090, 3.6, 4.0, 0.07, 0.022, 0.55),
]

def clair(t):
    # grande lumière douce en haut à droite qui respire, violet saturé dans le coin opposé (réf. : jaune → blanc)
    cx, cy = 0.44 + 0.03 * np.sin(0.15 * t), 0.30 + 0.04 * np.sin(0.11 * t + 1)
    d = np.sqrt(((X - cx) / 0.70) ** 2 + ((Y - cy) / 0.85) ** 2)
    v = np.clip(1.08 - d, 0, 1) ** 0.9
    hl = np.zeros_like(X); om = np.zeros_like(X)
    for y0, pe, am, fr, ph, vi, la, fo in PLIS_CLAIR:
        e = courbe(t, y0, pe, am, fr, ph, vi)
        hl += fo * np.exp(-(e / la) ** 2)                                   # crête brillante fine
        om += fo * np.clip(e / 0.05, 0, 1) * np.exp(-np.clip(e, 0, None) / 0.20)  # ombre douce sous le pli
    v = v - 0.22 * om * (0.3 + v)
    c = lerp(VIOLET, SAT, np.clip(v / 0.25, 0, 1))
    c = lerp(c, LAV, np.clip((v - 0.20) / 0.35, 0, 1))
    c = lerp(c, BLANC, np.clip((v - 0.55) / 0.35, 0, 1))
    c = c + (hl * (0.25 + 0.75 * np.clip(v + 0.2, 0, 1)))[..., None] * (BLANC - c) * 0.85
    return c

def ruban(t, y0, pente, amp, freq, ph, vit, larg):
    e = courbe(t, y0, pente, amp, freq, ph, vit)
    u = e / larg                                            # 0 = bord haut, 1 = bord bas
    dedans = np.clip(u * 8, 0, 1) * np.clip((1 - u) * 8, 0, 1)
    corps = np.clip(np.cos((u - 0.25) * 2.2), 0, 1) ** 2 * dedans  # satin : reflet large décalé vers le haut
    liser = np.exp(-(u / 0.035) ** 2) * (u > -0.1)                 # liseré brillant sur le bord éclairé
    return corps, liser

RUBANS = [(0.06, -0.30, 0.050, 4.5, 0.8, 0.09, 0.16), (0.26, -0.45, 0.040, 5.5, 3.1, -0.07, 0.10), (0.84, -0.30, 0.040, 5.0, 2.0, 0.06, 0.12)]

def noir(t):
    c = np.zeros((H, W, 3), np.float32) + np.array([5, 5, 7], np.float32)
    for i, r in enumerate(RUBANS):
        corps, liser = ruban(t, *r)
        # éclairé depuis le haut à droite (comme le liseré doré de la réf.)
        zone = np.clip((X - 0.05) / 0.45, 0, 1) ** 1.2 * (0.55 if i == 2 else 1.0)
        c += (corps * 0.34 * zone)[..., None] * np.array([150, 144, 190], np.float32)
        c += (np.clip(liser, 0, 1) * zone * 0.95)[..., None] * np.array([165, 150, 255], np.float32)
    g = np.clip(1 - np.sqrt(((X - 0.28) / 0.55) ** 2 + ((Y - 1.04) / 0.30) ** 2), 0, 1) ** 1.6
    c = c + g[..., None] * np.array([91, 75, 240], np.float32) * 0.85
    return c

def img(c):
    # léger grain fixe anti-bandes
    rng = np.random.default_rng(7); g = rng.normal(0, 1.2, (H, W, 1)).astype(np.float32)
    return np.clip(c + g, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'essai':
        from PIL import Image
        d = sys.argv[2]; os.makedirs(d, exist_ok=True)
        for t in [0, 6, 12]:
            Image.fromarray(img(clair(t))).save(f'{d}/clair_{t}.png'); Image.fromarray(img(noir(t))).save(f'{d}/noir_{t}.png')
        sys.exit()
    out = sys.argv[2]; duree = float(sys.argv[3]) if len(sys.argv) > 3 else 27
    f = clair if mode == 'clair' else noir
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-vf', 'scale=1080:1920:flags=bicubic', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for i in range(int(duree * FPS)):
        p.stdin.write(img(f(i / FPS)).tobytes())
    p.stdin.close(); p.wait()

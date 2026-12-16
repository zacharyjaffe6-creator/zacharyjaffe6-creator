"""Passe 21 — paires entièrement en 3D à partir des cinq vues studio de SN (extérieur, intérieur, dessus, talon, semelle), détourées en local (rembg BiRefNet).
Volume : silhouettes de côté (hauteur), de dessus (largeur) et de talon (largeur par hauteur), ouverture creusée. Couleur : chaque photo projetée sur sa face.
Usage : python scripts/derive-schuh3d.py <dossier des vues détourées nb-l.png …>   Sortie : public/schuh/<n>.bin, <n>-{l,m,t,b,s}.webp"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as N
D = sys.argv[1]; O = 'public/schuh/'; T = 1024
# ouverture (de, à), fond de l'ouverture, hauteur de semelle, vue de dessus à reprendre de l'autre pied (pampille)
C = {'nb': dict(o=(.045, .30), f=.20, s=.105, e=2.3, z=.10, spiegel=False), 'tb': dict(o=(.05, .33), f=.26, s=.125, e=2.5, z=.10, spiegel=False), 'wb': dict(o=(.045, .37), f=.135, s=.085, e=3.0, z=.075, spiegel=True)}
def lade(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def gross(m):
    l, n = N.label(m); return l == 1 + np.argmax(N.sum(m, l, range(1, n + 1)))
def crop(a):
    m = gross(a[..., 3] > 128); y, x = np.nonzero(m); a = a.copy(); a[..., 3] = np.where(m, a[..., 3], 0); return a[y.min():y.max() + 1, x.min():x.max() + 1]
def dreh(a, g): return crop(np.stack([N.rotate(a[..., c], g, order=1, reshape=True) for c in range(4)], -1))
def halb(a, seite):  # une paire côte à côte : garder un pied
    m = a[..., 3] > 128; s = m.sum(0); w = np.nonzero(s)[0]; mid = (w[0] + w[-1]) // 2; k = mid - 60 + np.argmin(s[mid - 60:mid + 60]); b = a.copy(); b[:, k:] = 0 if seite == 'l' else b[:, k:]; b[:, :k] = b[:, :k] if seite == 'l' else 0; return crop(b)
def norm(a, w, h): return np.asarray(Image.fromarray(a.astype('uint8')).resize((w, h), Image.LANCZOS)).astype(np.float32)
def profil(a):  # par colonne : haut, bas
    m = a[..., 3] > 128; h = m.shape[0]; t = np.argmax(m, 0); b = h - 1 - np.argmax(m[::-1], 0); ok = m.any(0); i = np.arange(m.shape[1]); return np.interp(i, i[ok], t[ok]), np.interp(i, i[ok], b[ok])
def iou(a, b):
    A, B = norm(a, 200, 120)[..., 3] > 128, norm(b, 200, 120)[..., 3] > 128; return (A & B).sum() / (A | B).sum()
def richte(a, ziel, spiegel):
    best = (-1, None); k = np.stack([N.zoom(a[..., c], 300 / a.shape[1], order=1) for c in range(4)], -1)
    for sx, sy in spiegel:
        q = k[::sy, ::sx]
        for g in np.arange(-15, 15.5, 1.):
            v = iou(dreh(q, g), ziel)
            if v > best[0]: best = (v, (sx, sy, g))
    v, (sx, sy, g) = best; print('   aligné', round(v, 3), sx, sy, g); return dreh(a[::sy, ::sx], g)
def fuell(a):  # couleur prolongée au-delà du bord : aucun gris de studio
    m = N.binary_erosion(a[..., 3] > 200, iterations=4); i = N.distance_transform_edt(~m, return_distances=False, return_indices=True); return a[..., :3][tuple(i)]
def spalten(a, ta, ba, tz, bz, h):  # recale chaque colonne sur une autre silhouette
    W = a.shape[1]; yy = np.arange(h)[:, None] * np.ones((1, W)); u = ta + (yy - tz) / np.maximum(1, bz - tz) * (ba - ta); xx = np.arange(W)[None] * np.ones((h, 1)); return np.stack([N.map_coordinates(a[..., c], [u, xx], order=1, mode='nearest') for c in range(a.shape[2])], -1)
def flach(b): return N.gaussian_filter1d(N.grey_closing(b, 220), 8)
def save(a, p): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(p, quality=88, method=6)
for n, c in C.items():
    print(n); l = crop(lade(f'{D}/{n}-l.png')); HL = round(T * l.shape[0] / l.shape[1]); l = norm(l, T, HL); tz, bz = profil(l); save(fuell(l), f'{O}{n}-l.webp')
    m = richte(crop(lade(f'{D}/{n}-m.png'))[:, ::-1], l, [(1, 1)]); m = norm(m, T, HL); mt, mb = profil(m); fm = fuell(m); save(spalten(fm, N.gaussian_filter1d(mt, 14), flach(mb), N.gaussian_filter1d(tz, 14), flach(bz), HL), f'{O}{n}-m.webp')
    p = lade(f'{D}/{n}-t.png'); t = halb(p, 'r')[:, ::-1] if c['spiegel'] else halb(p, 'l'); t = t.transpose(1, 0, 2); HT = round(T * t.shape[0] / t.shape[1]); t = norm(t, T, HT); ty0, ty1 = profil(t); save(fuell(t), f'{O}{n}-t.webp')
    b = halb(lade(f'{D}/{n}-b.png'), 'r'); hb = round(512 * b.shape[0] / b.shape[1]); b = norm(b, 512, hb); save(fuell(b), f'{O}{n}-b.webp'); bl, br = profil(b.transpose(1, 0, 2))
    s = richte(crop(lade(f'{D}/{n}-s.png')), t, [(1, 1), (-1, -1), (1, -1), (-1, 1)]); s = norm(s, T, HT); s0, s1 = profil(s); save(spalten(fuell(s), N.gaussian_filter1d(s0, 4), N.gaussian_filter1d(s1, 4), N.gaussian_filter1d(ty0, 4), N.gaussian_filter1d(ty1, 4), HT), f'{O}{n}-s.webp')
    # ---- géométrie, longueur = 1, talon en x=0, pointe en x=1, z vers le haut, extérieur en -y
    G = N.gaussian_filter1d; zt = (HL - G(N.median_filter(tz, 9), 5)) / T; zb = (HL - 1 - G(N.grey_closing(bz, 220), 10)) / T; y0 = G(ty0, 5) / T - HT / 2 / T; y1 = G(ty1, 5) / T - HT / 2 / T; zmax = zt.max()
    bw = G(N.median_filter((br - bl) / 2, 9), 6); Bz = (1 - np.arange(hb) / hb) * zmax; Bw = bw * zmax / hb
    X = (1 - np.cos(np.linspace(0, np.pi, 240))) / 2; X = .7 * X + .3 * np.linspace(0, 1, 240); ix = np.clip(X * (T - 1), 0, T - 1); f = lambda a: np.interp(ix, np.arange(T), a); ZT, ZB, Y0, Y1 = f(zt), f(zb), f(y0), f(y1); ss = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1))
    Yc, W = (Y0 + Y1) / 2, (Y1 - Y0) / 2; rund = lambda q, r: np.sqrt(np.clip(1 - (1 - np.clip(q / r, 0, 1)) ** 2, 0, 1)); W = W * rund(X, .085) * rund(1 - X, c['z'])  # talon et pointe refermés
    col = ss(c['o'][0] - .004, c['o'][0] + .012, X) * (1 - ss(c['o'][1] - .05, c['o'][1] + .03, X)); boden, wand, innen = 7, 34, 12; R = []
    for i, x in enumerate(X):
        zu, zo = ZB[i], max(ZT[i], ZB[i] + .012); w, k = max(W[i], 0.), col[i]; hs = min(c['s'], (zo - zu) * .8); z = zu + (zo - zu) * np.linspace(0, 1, wand) ** .85; q = np.clip((z - zu - hs) / max(1e-4, zo - zu - hs), 0, 1)
        offen = 1 - .16 * q ** 3; zug = np.sqrt(np.clip(1 - q ** c['e'], 0, 1)); d = k * offen + (1 - k) * zug; u = w * np.where(z < zu + hs, 1 - .05 * np.clip((z - zu) / hs - .6, 0, 1), .955) * d; g = np.interp(z, Bz[::-1], Bw[::-1]); u = (np.maximum(u, 1e-6) ** -8 + np.maximum(g, 1e-4) ** -8) ** (-1 / 8) if x < .62 else u * 1.0 if x > .8 else (lambda v, r: u * (1 - r) + v * r)((np.maximum(u, 1e-6) ** -8 + np.maximum(g, 1e-4) ** -8) ** (-1 / 8), 1 - ss(.62, .8, x))
        u = np.maximum(u, 0); u[0] *= .965; rand = u[-1]; tief = k * max(0, zo - c['f'] - .02 * np.sin(x * 9)); j = np.linspace(0, 1, innen + 1)[1:]; dick = .022 * k
        iw = np.where(j < .6, np.maximum(0, rand - dick * np.minimum(1, j / .12)), np.maximum(0, rand - dick) * (1 - (j - .6) / .4)); iz = zo + .006 * k * np.sin(np.clip(j / .12, 0, 1) * np.pi) - tief * np.clip((j - .06) / .54, 0, 1) ** .8
        if k < .02: iz = np.full(innen, zo); iw = rand * (1 - j)
        yb = np.linspace(0, 1, boden + 1)[:-1] * u[0]; hy = np.concatenate([yb, u, iw]); hz = np.concatenate([np.full(boden, zu), z, iz]); fl = np.concatenate([np.zeros(boden + wand), np.minimum(1, j * 8) * k])
        R.append(np.stack([np.full(len(hy) * 2, x), np.concatenate([Yc[i] - hy, (Yc[i] + hy)[::-1]]), np.concatenate([hz, hz[::-1]]), np.concatenate([fl, fl[::-1]])], -1))
    R = np.array(R, np.float32); R[..., 0] -= .5
    with open(f'{O}{n}.bin', 'wb') as fo: fo.write(np.array([R.shape[0], R.shape[1], HL / T, HT / T, zmax, (b.shape[1] / 2) * zmax / hb], np.float32).tobytes()); fo.write(R.tobytes())
    print('  ', R.shape, 'haut', round(zmax, 3), 'large', round(HT / T, 3))

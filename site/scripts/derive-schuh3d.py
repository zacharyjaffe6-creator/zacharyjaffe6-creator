"""Passe 22 — les vraies paires en 3D. Le volume vient de TripoSG (IA 3D libre, licence MIT, calculée en local à partir de la photo de côté), puis il est
recalé au millimètre sur les silhouettes des cinq photos studio de SN (extérieur, intérieur, dessus, talon, semelle). Chaque photo est projetée sur ce qu'elle voit vraiment
(test de visibilité par tampon de profondeur), avec un fondu aux raccords. Usage : python scripts/derive-schuh3d.py <dossier vues détourées> <dossier npz>   Sortie : public/schuh/"""
import sys, numpy as np, trimesh, fast_simplification as fs
from PIL import Image
from scipy import ndimage as N
from scipy.spatial import cKDTree
D, M = sys.argv[1:3]; O = 'public/schuh/'; T = 1400
C = {'nb': dict(spiegel=False), 'tb': dict(spiegel=False), 'wb': dict(spiegel=True, kappe=.905)}
lade = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def gross(m): l, n = N.label(m); return l == 1 + np.argmax(N.sum(m, l, range(1, n + 1)))
def crop(a): m = gross(a[..., 3] > 128); y, x = np.nonzero(m); a = a.copy(); a[..., 3] = np.where(m, a[..., 3], 0); return a[y.min():y.max() + 1, x.min():x.max() + 1]
def dreh(a, g): return crop(np.stack([N.rotate(a[..., c], g, order=1, reshape=True) for c in range(4)], -1))
def halb(a, s): m = a[..., 3] > 128; q = m.sum(0); w = np.nonzero(q)[0]; mid = (w[0] + w[-1]) // 2; k = mid - 60 + np.argmin(q[mid - 60:mid + 60]); b = a.copy(); b[:, k:] = 0 if s == 'l' else b[:, k:]; b[:, :k] = b[:, :k] if s == 'l' else 0; return crop(b)
norm = lambda a, w, h: np.asarray(Image.fromarray(a.astype('uint8')).resize((w, h), Image.LANCZOS)).astype(np.float32)
def profil(m): h = m.shape[0]; t = np.argmax(m, 0); b = h - 1 - np.argmax(m[::-1], 0); ok = m.any(0); i = np.arange(m.shape[1]); return np.interp(i, i[ok], t[ok]), np.interp(i, i[ok], b[ok])
def iou(a, b): A, B = norm(a, 200, 120)[..., 3] > 128, norm(b, 200, 120)[..., 3] > 128; return (A & B).sum() / (A | B).sum()
def richte(a, ziel, sp):
    best = (-1, None); k = np.stack([N.zoom(a[..., c], 300 / a.shape[1], order=1) for c in range(4)], -1)
    for sx, sy in sp:
        for g in np.arange(-15, 15.5, 1.):
            v = iou(dreh(k[::sy, ::sx], g), ziel)
            if v > best[0]: best = (v, (sx, sy, g))
    v, (sx, sy, g) = best; print('   vue alignée', round(v, 3), sx, sy, g); return dreh(a[::sy, ::sx], g)
def fuell(a): m = N.binary_erosion(a[..., 3] > 200, iterations=3); i = N.distance_transform_edt(~m, return_distances=False, return_indices=True); return a[..., :3][tuple(i)]
def zeile(a):  # hors de la paire : couleur du pixel le plus proche sur la même hauteur (la pointe garde la couleur du cuir, pas celle de la semelle)
    g = fuell(a); m = N.binary_erosion(a[..., 3] > 200, iterations=5)
    for y in range(a.shape[0]):
        i = np.nonzero(m[y])[0]
        if len(i) > 8: x = np.arange(a.shape[1]); g[y, :i[0]] = g[y, np.clip(2 * i[0] - x[:i[0]], i[0], min(i[0] + 40, i[-1]))]; g[y, i[-1]:] = g[y, np.clip(2 * i[-1] - x[i[-1]:], max(i[-1] - 40, i[0]), i[-1])]
    return g
save = lambda a, p: Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(p, quality=90, method=6)
def maske(u, v, F, w, h):  # silhouette du maillage (u,v normalisés)
    m = np.zeros((h, w), bool); P = np.stack([u * (w - 1), v * (h - 1)], -1); t = P[F]
    for k in np.linspace(0, 1, 7):
        for j in np.linspace(0, 1 - k, max(1, int(7 * (1 - k)) + 1)): q = t[:, 0] * k + t[:, 1] * j + t[:, 2] * (1 - k - j); m[np.clip(q[:, 1].round().astype(int), 0, h - 1), np.clip(q[:, 0].round().astype(int), 0, w - 1)] = 1
    return N.binary_fill_holes(N.binary_closing(m, iterations=2))
def voll(m, K=430):  # volume plein : les doubles peaux collées de l'IA deviennent un seul solide, puis surface lisse
    V, F = m.vertices, m.faces; lo, e = V.min(0), np.ptp(V, 0).max() / K; pad = 8; D3 = np.ceil(np.ptp(V, 0) / e).astype(int) + 2 * pad + 1; G = np.zeros(D3, bool); tr = (V[F] - lo) / e + pad
    L = np.linalg.norm(tr[:, 1] - tr[:, 0], axis=1) + np.linalg.norm(tr[:, 2] - tr[:, 0], axis=1); k = int(np.ceil(L.max())) + 2; k = min(k, 14)
    for a in np.linspace(0, 1, k):
        for b in np.linspace(0, 1 - a, max(1, int(round(k * (1 - a))))): q = np.round(tr[:, 0] * (1 - a - b) + tr[:, 1] * a + tr[:, 2] * b).astype(int); G[q[:, 0], q[:, 1], q[:, 2]] = 1
    # semelle : chaque tranche est remplie d'un bord à l'autre (longueur = x, hauteur = y, largeur = z dans le repère TripoSG)
    hs = pad + int((D3[1] - 2 * pad) * .27); B = G[:, :hs]; al = np.where(B, np.arange(D3[2])[None, None], 9999).min(2).astype(float); au = np.where(B, np.arange(D3[2])[None, None], -1).max(2).astype(float); ok = N.binary_fill_holes(N.binary_closing(np.pad(B.any(2), 30), iterations=9))[30:-30, 30:-30]; ok &= np.arange(hs)[None] >= pad
    al, au = np.where(al > 9000, np.nan, al), np.where(au < 0, np.nan, au); mitte = D3[2] / 2; al, au = np.where(np.isnan(al), mitte, al), np.where(np.isnan(au), mitte, au); al, au = N.grey_opening(al, (46, 15)), N.grey_closing(au, (46, 15)); al, au = N.gaussian_filter(al, 2.5), N.gaussian_filter(au, 2.5); UG = G[:, :int(D3[1] * .6)].any(1); wa = np.where(UG.any(1), UG.argmax(1), mitte); wb = np.where(UG.any(1), D3[2] - 1 - UG[:, ::-1].argmax(1), mitte); al, au = np.maximum(al, wa[:, None] + 1), np.minimum(au, wb[:, None] - 1); zz = np.arange(D3[2])[None, None]; G[:, :hs] |= ok[..., None] & (zz >= al[..., None] + 1) & (zz <= au[..., None] - 1)
    far = N.distance_transform_edt(~G); zu = far < 3.2; lab, _ = N.label(~zu); innen = lab != lab[0, 0, 0]  # dilaté puis rempli
    d = N.distance_transform_edt(innen) - N.distance_transform_edt(~innen); d = N.gaussian_filter(d.astype(np.float32), 1.5) - 3.2
    from skimage import measure; v, f, _, _ = measure.marching_cubes(d, 0); q = trimesh.Trimesh((v - pad) * e + lo, f[:, ::-1], process=True); q = max(q.split(only_watertight=False), key=lambda a: len(a.faces)); q.volume < 0 and q.invert(); print('   volume plein', len(q.faces), 'fermé', q.is_watertight); return q
def aussen(m, R=420):  # ne garde que ce qu'on peut voir depuis une des 90 directions autour de la paire
    V, F = m.vertices, m.faces; P = V[F].mean(1); Q = np.concatenate([P, V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]]); seen = np.zeros(len(F), bool); i = np.arange(90) + .5; ph = np.arccos(1 - 2 * i / 90); th = np.pi * (1 + 5 ** .5) * i
    for d in np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1):
        a = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0]); a /= np.linalg.norm(a); b = np.cross(d, a); f = lambda q: np.clip(((q + 1.2) / 2.4 * R).astype(int), 0, R - 1); u, v, w = f(Q @ a), f(Q @ b), Q @ d; D = np.full((R, R), -9.); np.maximum.at(D, (u, v), w); D = N.maximum_filter(D, 2); k = len(F); seen |= (P @ d > D[u[:k], v[:k]] - .02)
    E = m.face_adjacency  # un cran de voisins en plus, sans trous
    for _ in range(3): s = seen.copy(); s[E[:, 0]] |= seen[E[:, 1]]; s[E[:, 1]] |= seen[E[:, 0]]; seen = s
    m.update_faces(seen); m.remove_unreferenced_vertices(); P = m.split(only_watertight=False); return trimesh.util.concatenate([q for q in P if len(q.faces) > 600])
for n, c in C.items():
    try: z = np.load(f'{M}/{n}-l.npz')
    except FileNotFoundError: print('pas encore', n); continue
    print(n); V, F = z['v'].astype(np.float32), z['f'][:, ::-1].astype(np.int64) if False else z['f'].astype(np.int64); m = trimesh.Trimesh(V, F, process=True); P = m.split(only_watertight=False); m = max(P, key=lambda q: len(q.faces)) if len(P) > 1 else m
    if m.volume < 0: m.invert()
    m = voll(m); m = m if m.is_watertight else aussen(m); trimesh.smoothing.filter_taubin(m, iterations=10); v2, f2 = fs.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), target_count=80000); m = trimesh.Trimesh(v2, f2, process=True); V, F = m.vertices.copy(), m.faces
    l = crop(lade(f'{D}/{n}-l.png')); HL = round(T * l.shape[0] / l.shape[1]); l = norm(l, T, HL); L4 = norm(l, 160, 110)[..., 3] > 128
    # axes : chercher l'orientation dont la silhouette de côté colle à la photo
    best = (-1,)
    for up in range(3):
        for ln in range(3):
            if ln == up: continue
            for su in (1, -1):
                for sl in (1, -1):
                    for r in (0,): u, h = V[:, ln] * sl, V[:, up] * su; u, h = (u - u.min()) / np.ptp(u), 1 - (h - h.min()) / np.ptp(h); q = maske(u, h, F, 160, 110); s = (q & L4).sum() / (q | L4).sum(); best = max(best, (s, up, ln, su, sl))
    s, up, ln, su, sl = best; qu = 3 - up - ln; print('   silhouette IA / photo', round(s, 3)); X, Z = V[:, ln] * sl, V[:, up] * su; Y = np.cross(np.eye(3)[ln] * sl, np.eye(3)[up] * su); Y = -(V @ Y)  # extérieur (face à la photo) en -y
    sc = 1 / np.ptp(X); X, Y, Z = (X - X.min()) * sc, (Y - (Y.max() + Y.min()) / 2) * sc, (Z - Z.min()) * sc
    t = lade(f'{D}/{n}-t.png'); t = halb(t, 'r')[:, ::-1] if c['spiegel'] else halb(t, 'l'); t = t.transpose(1, 0, 2); HT = round(T * t.shape[0] / t.shape[1]); t = norm(t, T, HT); b = halb(lade(f'{D}/{n}-b.png'), 'r'); hb = round(700 * b.shape[0] / b.shape[1]); b = norm(b, 700, hb); md = richte(crop(lade(f'{D}/{n}-m.png'))[:, ::-1], l, [(1, 1)]); md = norm(md, T, HL); so = richte(crop(lade(f'{D}/{n}-s.png')), t, [(1, 1), (-1, -1), (1, -1), (-1, 1)]); so = norm(so, T, HT)
    G = N.gaussian_filter1d; tz, bz = profil(l[..., 3] > 128); ty0, ty1 = profil(t[..., 3] > 128); hM, yM = np.ptp(Z), np.ptp(Y); ty0, ty1 = N.grey_closing(ty0, 420), N.grey_opening(ty1, 420)
    # recalage colonne par colonne : hauteur sur la photo de côté, largeur sur la photo de dessus
    q = maske(X, 1 - Z / hM, F, T // 2, 500); a0, a1 = profil(q); xi = np.linspace(0, 1, T // 2); f = lambda a, s: G(N.median_filter(a, 9), s); XZ = np.clip(X, .035, .965); zo, zu = np.interp(XZ, xi, f((1 - a0 / 499) * hM, 7)), np.interp(XZ, xi, f((1 - a1 / 499) * hM, 9)); po, pu = np.interp(XZ, np.linspace(0, 1, T), f((HL - 1 - tz) / T, 12)), np.interp(XZ, np.linspace(0, 1, T), f((HL - 1 - bz) / T, 16)); Z2 = pu + (Z - zu) / np.maximum(zo - zu, .02) * (po - pu); Z = np.clip(Z2, min(0, pu.min()), po.max() * 1.03)
    q = maske(X, Y / yM + .5, F, T // 2, 400); a0, a1 = profil(q); a0, a1 = N.grey_closing(a0, 230), N.grey_opening(a1, 230); XY = np.clip(X, .05, .95); y0, y1 = np.interp(XY, xi, f((a0 / 399 - .5) * yM, 9)), np.interp(XY, xi, f((a1 / 399 - .5) * yM, 9)); p0, p1 = np.interp(XY, np.linspace(0, 1, T), f(ty0 / T - HT / 2 / T, 16)), np.interp(XY, np.linspace(0, 1, T), f(ty1 / T - HT / 2 / T, 16)); Y2 = p0 + (Y - y0) / np.maximum(y1 - y0, .02) * (p1 - p0); Y = Y2
    V = np.stack([X, Y, Z], -1); m = trimesh.Trimesh(V, F, process=False); nn = np.array(m.vertex_normals); E = m.edges_unique; sn = nn.copy()
    def glatt(a, k):
        for _ in range(k): acc = a * 1.; cnt = np.ones(len(a)); np.add.at(acc, E[:, 0], a[E[:, 1]]); np.add.at(acc, E[:, 1], a[E[:, 0]]); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1); a = acc / (cnt[:, None] if a.ndim > 1 else cnt)
        return a
    sn = glatt(sn, 14); sn /= np.linalg.norm(sn, axis=1, keepdims=True) + 1e-9; zm = Z.max(); bw = 700 / hb * zm
    # photos dans le même repère (u, v) que le maillage ; l'intérieur et la semelle suivent leur propre contour
    def spalten(a, ref, axis0, axis1): A0, A1 = profil(a[..., 3] > 128); h = a.shape[0]; yy = np.arange(h)[:, None] * np.ones((1, a.shape[1])); s0, s1, r0, r1 = (G(q, 12) for q in (A0, A1, axis0, axis1)); u = s0 + (yy - r0) / np.maximum(1, r1 - r0) * (s1 - s0); xx = np.arange(a.shape[1])[None] * np.ones((h, 1)); g = fuell(a); return np.stack([N.map_coordinates(g[..., k], [u, xx], order=1, mode='nearest') for k in range(3)], -1)
    fl = lambda q: G(N.grey_closing(q, 260), 8); A0, A1 = profil(md[..., 3] > 128); gm = zeile(md); yy = np.arange(HL)[:, None] * np.ones((1, T)); u = G(A0, 14) + (yy - G(tz, 14)) / np.maximum(1, fl(bz) - G(tz, 14)) * (fl(A1) - G(A0, 14)); xx = np.arange(T)[None] * np.ones((HL, 1)); gm = np.stack([N.map_coordinates(gm[..., k], [u, xx], order=1, mode='nearest') for k in range(3)], -1)
    tt = fuell(t)
    if 'kappe' in c: k0 = int(T * c['kappe']); i = np.clip(2 * k0 - np.arange(k0, T), k0 - 60, k0); tt[:, k0:] = tt[:, i]  # bout : le dessus garde la couleur du cuir
    B = {'l': zeile(l), 'm': gm, 't': tt, 'b': fuell(b), 's': spalten(so, t, ty0, ty1)}; [save(a, f'{O}{n}-{k}.webp') for k, a in B.items()]
    UV = {'l': (X, Z / (HL / T)), 'm': (X, Z / (HL / T)), 't': (X, .5 + Y / (HT / T)), 's': (X, .5 + Y / (HT / T)), 'b': (.5 - Y / bw, Z / zm)}; tief = {'l': -Y, 'm': Y, 't': Z, 's': -Z, 'b': -X}; ri = {'l': (0, -1, 0), 'm': (0, 1, 0), 't': (0, 0, 1), 's': (0, 0, -1), 'b': (-1, 0, 0)}; W = []
    for k in 'lmtbs':
        u, v = UV[k]; R = 620; d = np.full((R, R), -9.); pu2, pv2 = np.clip((u * (R - 1)), 0, R - 1), np.clip(v * (R - 1), 0, R - 1); tr = np.stack([pu2, pv2, tief[k]], -1)[F]
        for i in np.linspace(0, 1, 6):
            for j in np.linspace(0, 1 - i, max(1, int(6 * (1 - i)) + 1)): q = tr[:, 0] * i + tr[:, 1] * j + tr[:, 2] * (1 - i - j); np.maximum.at(d, (q[:, 1].astype(int), q[:, 0].astype(int)), q[:, 2])
        d = N.maximum_filter(d, 3); fehl = d[pv2.astype(int), pu2.astype(int)] - tief[k]; sicht = np.maximum(np.clip(1 - (fehl - .02) / .02, 0, 1), .25 * np.clip(1 - (fehl - .02) / .07, 0, 1)); co = np.clip(sn @ np.array(ri[k], float), 0, 1); w = sicht * np.clip((co - .15) / .85, 0, 1) ** 4
        if k == 'b': w = w * np.clip((.22 - X) / .12, 0, 1) * 1.6
        if k == 's': w = w * np.clip((.1 - Z) / .05, 0, 1) * 1.4
        if k == 't': w = w * 1.15
        W.append(w)
    W = glatt(np.array(W).T, 3); W = W * (W > .25 * W.max(1, keepdims=True)); adj = [[] for _ in range(0)]; E = m.edges_unique; leer = W.sum(1) < .012  # zones vues par aucune photo : couleur prolongée depuis le voisinage
    W0 = W.copy(); W[leer] = 0
    for _ in range(60):
        acc = np.zeros_like(W); cnt = np.zeros(len(W)); np.add.at(acc, E[:, 0], W[E[:, 1]]); np.add.at(acc, E[:, 1], W[E[:, 0]]); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1); W[leer] = (acc / np.maximum(cnt, 1)[:, None])[leer]
    W = W / np.maximum(W.sum(1, keepdims=True), 1e-5)
    for _ in range(5): acc = W * 2; cnt = np.full(len(W), 2.); np.add.at(acc, E[:, 0], W[E[:, 1]]); np.add.at(acc, E[:, 1], W[E[:, 0]]); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1); W = acc / cnt[:, None]
    ao = np.clip(1 - leer * .25, 0, 1)
    for _ in range(6): acc = ao * 2; cnt = np.full(len(W), 2.); np.add.at(acc, E[:, 0], ao[E[:, 1]]); np.add.at(acc, E[:, 1], ao[E[:, 0]]); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1); ao = acc / cnt
    head = np.array([len(V), len(F), HL / T, HT / T, zm, bw], np.float32); q = np.round(np.stack([X - .5, Y, Z], -1) * 32000).astype(np.int16); nq = np.round(nn * 127).astype(np.int8); wq = np.round(np.concatenate([W, ao[:, None]], 1) * 255).astype(np.uint8)
    with open(f'{O}{n}.bin', 'wb') as fo: fo.write(head.tobytes() + q.tobytes() + (b'\0\0' if len(V) % 2 else b'') + F.astype(np.uint32).tobytes() + nq.tobytes() + wq.tobytes())
    print('  ', len(V), 'sommets', len(F), 'faces, vu', round(1 - leer.mean(), 3))

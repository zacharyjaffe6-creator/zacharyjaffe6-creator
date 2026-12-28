# Quads des 2 tuiles (A gauche, B droite) 400–531, déduits des coins des contenus sombres mesurés (cartes.json)
# et d'un rectangle de repos du contenu dans la tuile (404 x 404) : homographie contenu -> image, appliquée au carré de la tuile.
import cv2, numpy as np, json, glob, sys
C = {int(k): v for k, v in json.load(open('cartes.json')).items()}
T = 404.0
def H(src, dst): return cv2.getPerspectiveTransform(np.float32(src), np.float32(dst))
def rect(x0, y0, x1, y1): return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def app(M, pts):
    P = cv2.perspectiveTransform(np.float32(pts).reshape(-1, 1, 2), M).reshape(-1, 2); return [[round(float(a), 1), round(float(b), 1)] for a, b in P]
TUILE = rect(0, 0, T, T)
# repos (coord. tuile) : dock (réf. image 400, tuile A = 271..675 x 275..679)
Q400 = [[350, 460], [587, 450], [589, 493], [352, 499]]
DOCK = [[x - 271, y - 275] for x, y in Q400]
ONGLETS = rect(0, 127, T, 236)
PILULE = rect(40, 172, 364, 232); CARRE = rect(107, 107, 297, 297); PAYER = rect(36, 136, 368, 270)
A, B = {}, {}
for i in range(400, 532):
    L = C[i]
    big = [r for r in L if r['a'] > 12000]
    right = big[-1] if big else None
    lefts = [r for r in L if r is not right and r['a'] > 400]
    if right:
        rest = ONGLETS if i <= 494 else PAYER
        if 495 <= i <= 503 or i < 440: rest = None  # morphose onglets -> carte : interpolée ensuite
        if rest: B[i] = app(H(rest, right['c']), TUILE)
    if i <= 456 and lefts:
        P = np.array([p for r in lefts for p in r['c']], float)
        s = P[:, 0] + P[:, 1]; d = P[:, 0] - P[:, 1]
        q = [P[np.argmin(s)], P[np.argmax(d)], P[np.argmax(s)], P[np.argmin(d)]]
        if min(p[0] for p in q) > 2 and len(lefts) >= 3: A[i] = app(H(DOCK, q), TUILE)
    if i >= 466 and lefts:
        r = lefts[-1]
        k = min(1, max(0, (i - 508) / 6)); rest = [[PILULE[j][0] * (1 - k) + CARRE[j][0] * k, PILULE[j][1] * (1 - k) + CARRE[j][1] * k] for j in range(4)]
        if min(p[0] for p in r['c']) > 2: A[i] = app(H(rest, r['c']), TUILE)
def bouche(D):
    ks = sorted(D); out = {}
    for i in range(400, 532):
        if i in D: out[i] = D[i]; continue
        a = max([k for k in ks if k < i], default=None); b = min([k for k in ks if k > i], default=None)
        if b is None: out[i] = D[a]; continue
        if a is None:  # avant la 1re mesure : on prolonge le mouvement des 6 premières mesures (entrée par la droite)
            k0, k1 = ks[0], ks[6]; v = [[(D[k1][j][0] - D[k0][j][0]) / (k1 - k0), (D[k1][j][1] - D[k0][j][1]) / (k1 - k0)] for j in range(4)]
            out[i] = [[D[k0][j][0] + v[j][0] * (i - k0), D[k0][j][1] + v[j][1] * (i - k0)] for j in range(4)]; continue
        f = (i - a) / (b - a); out[i] = [[D[a][j][0] * (1 - f) + D[b][j][0] * f, D[a][j][1] * (1 - f) + D[b][j][1] * f] for j in range(4)]
    return out
json.dump({'A': bouche(A), 'B': bouche(B), 'mesuresA': sorted(A), 'mesuresB': sorted(B)}, open('tuiles.json', 'w'))
print('A mesurées', len(A), sorted(A)[:5], '…', 'B', len(B))
# contrôle visuel
R = sys.argv[1]; fs = sorted(glob.glob(R + '/c/*.png')); tiles = []
J = json.load(open('tuiles.json'))
for i in [404, 424, 436, 448, 456, 464, 472, 484, 494, 500, 512, 524]:
    im = cv2.imread(fs[i])
    for k, c in (('A', (255, 0, 255)), ('B', (0, 160, 255))):
        q = np.int32(J[k][str(i)]); cv2.polylines(im, [q], True, c, 3)
    cv2.putText(im, str(i), (10, 40), 0, 1.3, (0, 0, 255), 3); tiles.append(cv2.resize(im, (320, 320)))
rows = [np.hstack(tiles[j:j + 4]) for j in range(0, 12, 4)]
cv2.imwrite(sys.argv[2], np.vstack(rows))

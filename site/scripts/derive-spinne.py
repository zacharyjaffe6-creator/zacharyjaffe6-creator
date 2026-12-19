# Passe 25 — la vraie araignée : photo du Muséum de Toulouse (Citharacanthus spinicrus, Didier Descouens, CC BY-SA 4.0) découpée en corps, abdomen,
# pédipalpes et pattes (4 segments chacune), redressés un par un. Sortie : public/img/spinne/teile.webp + src/spinne.json (position dans l'atlas, longueurs, hanches).
# usage : python derive-spinne.py photo.jpg
import sys, json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
im = Image.open(sys.argv[1]).convert('RGB'); F = im.width / 1500; A = np.asarray(im).astype(float)
lum = A @ [.3, .59, .11]; sat = A.max(2) - A.min(2); a = np.clip((232 - lum + sat * .6) / 92, 0, 1); a = a * a * (3 - 2 * a)
lab, n = N.label(a > .12); gr = N.sum(a > .12, lab, range(1, n + 1)); a *= np.isin(lab, [np.argmax(gr) + 1]) | (N.gaussian_filter((lab == np.argmax(gr) + 1).astype(float), 5) > .05)
C = np.clip((A - (1 - a[..., None]) * 250) / np.maximum(a[..., None], .08), 0, 255)
# un peu de relief et de lumière : la photo du muséum est très égale
C = np.clip(C * 1.12 + 5, 0, 255)
L = {'p': [[(668, 498), (632, 328), (626, 165), (623, 70)], [(850, 498), (866, 325), (868, 155), (870, 62)]],
     'b0': [[(652, 548), (478, 372), (300, 190), (232, 100), (178, 40)], [(857, 545), (1036, 382), (1203, 195), (1248, 100), (1302, 28)]],
     'b1': [[(662, 608), (440, 611), (245, 609), (140, 604), (58, 600)], [(852, 607), (1064, 580), (1268, 541), (1370, 530), (1449, 512)]],
     'b2': [[(660, 678), (512, 742), (346, 834), (268, 888), (193, 927)], [(856, 664), (1020, 742), (1175, 792), (1276, 836), (1344, 878)]],
     'b3': [[(690, 735), (572, 892), (486, 1092), (398, 1240), (364, 1322)], [(842, 735), (962, 886), (1062, 1086), (1126, 1222), (1174, 1314)]]}
Z = .8; teile = []; M = {'s': Z, 'legs': [], 'palp': []}
def stueck(p, q, r0, r1):
    p, q = np.array(p, float), np.array(q, float); l = np.hypot(*(q - p)); u = (q - p) / l; v = np.array([-u[1], u[0]]); R = 46; w, h = int((l + 2 * R) * Z), int(2 * R * Z)
    X, Y = np.meshgrid((np.arange(w) + .5) / Z - R, (np.arange(h) + .5) / Z - R); P = p[:, None, None] + u[:, None, None] * X + v[:, None, None] * Y; co = [P[1] * F, P[0] * F]
    rgb = np.stack([N.map_coordinates(C[..., k], co, order=1, mode='nearest') for k in range(3)], -1); al = N.map_coordinates(a, co, order=1, mode='constant')
    t = np.clip(X / l, 0, 1); d = np.hypot(X - t * l, Y); r = r0 + (r1 - r0) * t; al *= 1 - np.clip((d - r + 7) / 7, 0, 1)
    return Image.fromarray(np.dstack([rgb, al * 255]).astype('uint8'), 'RGBA'), l, R
for key, rr in [('b0', [(40, 34), (33, 29), (32, 30), (30, 34)]), ('b1', [(38, 34), (33, 29), (31, 30), (30, 32)]), ('b2', [(40, 34), (33, 29), (31, 30), (30, 32)]), ('b3', [(40, 33), (32, 28), (30, 28), (29, 30)]), ('p', [(36, 32), (30, 28), (29, 32)])]:
    for s, J in enumerate(L[key]):
        seg = []
        for i in range(len(J) - 1): I, l, R = stueck(J[i], J[i + 1], *rr[i]); seg.append([len(teile), round(l, 1)]); teile.append(I)
        (M['palp'] if key == 'p' else M['legs']).append({'s': s, 'i': 0 if key == 'p' else int(key[1]), 'h': [J[0][0] - 758, 720 - J[0][1]], 'j': seg, 'w': [J[-1][0] - 758, 720 - J[-1][1]]})
def flaeche(poly, box, weich):
    from PIL import ImageDraw
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x * F, y * F) for x, y in poly], fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(weich * F))) / 255.; x0, y0, x1, y1 = [int(v * F) for v in box]
    I = Image.fromarray(np.dstack([C, a * m * 255]).astype('uint8')[y0:y1, x0:x1], 'RGBA'); return I.resize((int((box[2] - box[0]) * Z), int((box[3] - box[1]) * Z)), Image.LANCZOS)
K = [(668, 400), (700, 380), (745, 395), (757, 455), (775, 395), (815, 380), (842, 395), (850, 470), (872, 520), (872, 620), (868, 690), (845, 730), (760, 748), (680, 735), (652, 690), (645, 610), (648, 520), (668, 470)]
H = [(700, 705), (760, 690), (825, 705), (862, 780), (862, 900), (815, 975), (790, 1003), (758, 1003), (715, 965), (670, 890), (672, 780)]
M['kopf'] = [len(teile), 630 - 758, 720 - 370, 260, 390]; teile.append(flaeche(K, (630, 370, 890, 760), 3)); M['leib'] = [len(teile), 650 - 758, 720 - 680, 230, 335]; teile.append(flaeche(H, (650, 680, 880, 1015), 5))
# atlas : rangées ; seconde moitié = ombre floutée
W = 1024; x = y = hh = 0; pos = []
for I in teile:
    if x + I.width + 4 > W: x = 0; y += hh + 4; hh = 0
    pos.append([x, y, I.width, I.height]); x += I.width + 4; hh = max(hh, I.height)
Hh = y + hh; at = Image.new('RGBA', (W, Hh), 0)
for I, p in zip(teile, pos): at.paste(I, p[:2])
at.save('public/img/spinne/teile.webp', quality=88, method=6, exact=False); M['t'] = pos; M['g'] = [W, Hh]; json.dump(M, open('src/spinne.json', 'w'), separators=(',', ':')); bg = Image.new('RGB', at.size, '#f6f3ee'); bg.paste(at, (0, 0), at); bg.save('/private/tmp/claude-501/s/434511421485/scratchpad/sp/atlas.png'); print(at.size, len(teile))
# l'araignée entière, pour l'autocollant du colis
g = Image.fromarray(np.dstack([C, a * 255]).astype('uint8'), 'RGBA').crop((int(40 * F), int(15 * F), int(1470 * F), int(1330 * F))); g.thumbnail((620, 620), Image.LANCZOS); g.save('public/img/spinne/ganz.webp', quality=86)

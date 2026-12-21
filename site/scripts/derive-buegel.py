"""Passe 23 — où le cintre entre dans chaque vêtement. h = pantalon/short (pinces : bords de la taille), k = capuche (le crochet sort derrière), o = col ouvert (le cou du cintre descend dans l'encolure :
centre, demi-largeur, profondeur de l'ouverture). Tout en fractions de la largeur / hauteur de l'image. Sortie : src/buegel.json"""
import json, re, sys, numpy as np
from PIL import Image
from scipy import ndimage as N
# relevé à l'œil sur la planche de contrôle (l'étiquette trompe parfois la mesure)
HAND = {'bape-': .078, 'icecream-': .088, 'ice-cream-': .07, 'legend-ls': .12, '40659': .105, '39750': .12, 'flexair': .1, 'foundry': .1, '180-': .1, 'ranger': .085, 'defend': .085, 'off-road': .075, 'honda-195': .085, 'miami': .085, 'bb-': .08, 'vd1113': .07, 'bone-knit': .05, 'tc-pk': .08}
cat = json.load(open('public/catalogue.json')); mul = set(json.load(open('src/multiply.json'))); out = {}; sheet = []
for p in cat:
    if p['category'] != 'vetements': continue
    h = p['handle']; im = Image.open(f"public/img/c/{'m' if h in mul else 'k'}/{h}.webp").convert('RGBA'); a = np.asarray(im).astype(float); A = a[..., 3] > 140; H, W = A.shape
    if h in mul: A = A & (a[..., :3].mean(2) < 246)
    ys = np.nonzero(A.sum(1) > W * .02)[0]; y0, y1 = ys[0], ys[-1]; hh = y1 - y0; sp = lambda f: (lambda r: (r[0], r[-1]) if len(r) else (0, W))(np.nonzero(A[min(H - 1, int(y0 + f * hh))])[0]); t = (p['type'] + ' ' + p['title']).lower()
    if re.search(r'pant|short|jean|denim|trouser|jogger|hose', t) and not re.search(r'jacket|shirt|hoodie|sweater', t):
        l, r = sp(.02); out[h] = ['h', round(l / W, 3), round(r / W, 3), round(y0 / H, 3)]; continue
    l, r = sp(.1); ww = sp(.5); breit = (r - l) / max(1, ww[1] - ww[0]); lt, rt = sp(.012); cx = (lt + rt) / 2
    if breit < .5 or re.search(r'hood|parka|puffer|poncho', t): out[h] = ['k', round(cx / W, 3), round(y0 / H, 3)]; continue
    # col : bord avant = plus fort saut vertical au centre ; largeur = bord haut du col
    L = N.gaussian_filter(a[..., :3].mean(2), 1.0); x = int(cx); s = max(2, int(W * .012)); col = L[:, x - s:x + s + 1].mean(1); g = np.abs(np.gradient(col)); ya, yb = int(y0 + W * .035), int(y0 + W * (.3 if re.search(r'cardigan|hockey|polo|v-neck', t) else .15)); g2 = g[ya:yb]; d = (ya + int(np.argmax(g2)) - y0) if len(g2) else int(W * .07); d = int(W * (next((v for k, v in HAND.items() if k in h), None) or max(.06, min(.1, d / W)))); lc, rc = sp(.008); out[h] = ['o', round(cx / W, 3), round(max(.06, min(.2, (rc - lc) / 2 / W)), 3), round(d / W, 3), round(y0 / H, 3)]; sheet.append((h, im, out[h]))
for h, o in out.items(): w, g = Image.open(f"public/img/c/{'m' if h in mul else 'k'}/{h}.webp").size; o.append(round(w / g, 3))  # proportions de l'image
json.dump(out, open('src/buegel.json', 'w'), separators=(',', ':')); from collections import Counter; print(Counter(v[0] for v in out.values()))
if len(sys.argv) > 1:
    from PIL import ImageDraw; T = 190; R = Image.new('RGB', (9 * T, -(-len(sheet) // 9) * 150), (205, 215, 225)); dr = ImageDraw.Draw(R)
    for i, (h, im, o) in enumerate(sheet):
        W, H = im.size; y0 = o[4] * H; b = (o[1] * W - W * .27, y0 - 4, o[1] * W + W * .27, y0 + W * .36); c = im.crop(tuple(map(int, b))); k = T / c.width; c = c.resize((T - 4, int(c.height * k))); X, Y = i % 9 * T, i // 9 * 150; R.paste(c, (X, Y), c); cx = X + T / 2; w, d = o[2] * W * k, o[3] * W * k; dr.ellipse((cx - w, Y + 4 * k - d, cx + w, Y + 4 * k + d), outline=(255, 0, 60), width=2); dr.text((X + 2, Y + 136), f'{i} {h[:26]}', fill=(0, 0, 120))
    R.save(sys.argv[1])

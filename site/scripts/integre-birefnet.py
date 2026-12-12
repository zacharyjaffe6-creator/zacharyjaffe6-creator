# Passe 16A : intègre les détourages BiRefNet (derive-nuit/) après un contrôle pièce par pièce.
#   réussi  -> public/img/c/k/<nom>.webp  (RGBA, rogné au produit + 14 px, 720 px max)
#   échoué  -> public/img/c/m/<nom>.webp  (photo d'origine sans détourage : fond blanc rendu transparent, ombre du studio gardée, mix-blend-mode: multiply)
# Liste des pièces en repli : src/multiply.json ; détail des mesures : docs/controle-detourage.json
# Lancer depuis site/ :  <venv>/bin/python scripts/integre-birefnet.py
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, NUIT, K, M = 'public/img/c/', 'derive-nuit/', 'public/img/c/k/', 'public/img/c/m/'
os.makedirs(M, exist_ok=True)
rep, fails = {}, []


def perim(m):
    return int((m & ~nd.binary_erosion(m)).sum())


def crop_box(mask, pad=14):
    ys, xs = np.where(mask)
    h, w = mask.shape
    return max(0, xs.min() - pad), max(0, ys.min() - pad), min(w, xs.max() + 1 + pad), min(h, ys.max() + 1 + pad)


for name in sorted(os.listdir(NUIT)):
    if not name.endswith('.webp'): continue
    o = Image.open(SRC + name).convert('RGB'); o.thumbnail((900, 900))
    c = Image.open(NUIT + name).convert('RGBA')
    if c.size != o.size: c = c.resize(o.size, Image.LANCZOS)
    rgb = np.asarray(o).astype(np.int16); a = np.asarray(c)[..., 3]
    h, w = a.shape
    edge = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    bg = np.median(edge, axis=0)
    diff = np.abs(rgb - bg).max(axis=2)
    mask = a > 128
    r = {}
    if mask.sum() < 0.02 * h * w:
        r = {'vide': True}; ok = False
    else:
        # petits éclats détachés : retirés (moins de 0,4 % du produit)
        lab, n = nd.label(mask)
        if n > 1:
            sz = nd.sum(mask, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.where(sz >= 0.004 * mask.sum())[0])
            a = np.where(mask & ~keep, 0, a).astype(np.uint8); mask = keep
        filled = nd.binary_fill_holes(mask)
        # 1. trou : zone fermée dans la silhouette, transparente, alors que la photo y montre autre chose que le fond
        hole = filled & ~mask
        r['trou'] = round(float((hole & (diff > 9)).sum()) / filled.sum(), 4)
        # 2. produit entier : matière nette de la photo (loin du fond) restée hors du détourage
        # l'ombre du studio (grise, plus sombre que le fond, sans couleur) n'est pas du produit
        chroma = rgb.max(axis=2) - rgb.min(axis=2); lum = rgb.mean(axis=2)
        ombre = (chroma < 14) & (lum < bg.mean()) & (lum > 95)
        fg = nd.binary_opening((diff > 34) & ~ombre, iterations=2)
        r['manque'] = round(float((fg & ~nd.binary_dilation(mask, iterations=3)).sum()) / max(1, fg.sum()), 4)
        # 3. contour lisse : périmètre réel comparé au périmètre du masque lissé ; bord flou (alpha intermédiaire)
        sm = nd.gaussian_filter(mask.astype(float), 2.2) > .5
        r['dents'] = round(perim(mask) / max(1, perim(sm)), 3)
        r['flou'] = round(float(((a > 30) & (a < 225)).sum()) / max(1, perim(mask)), 2)
        ok = r['trou'] < .004 and r['manque'] < .02 and r['dents'] < 1.22 and r['flou'] < 4.5
    r = {k: (v if isinstance(v, bool) else float(v)) for k, v in r.items()}; r['ok'] = bool(ok); rep[name[:-5]] = r
    if ok:
        out = np.dstack([np.asarray(o), a]).astype(np.uint8)
        im = Image.fromarray(out, 'RGBA').crop(crop_box(mask)); im.thumbnail((720, 720)); im.save(K + name, 'WEBP', quality=88)
        if os.path.exists(M + name): os.remove(M + name)
    else:
        fails.append(name[:-5])
        # photo d'origine, fond ramené au blanc pur : en multiply il se fond dans le beige, l'ombre du studio reste
        # Fond ramené au blanc pur, puis blanc converti en transparence : même rendu qu'un multiply
        # (le fond disparaît, l'ombre du studio reste en gris translucide, aucun bord), et il tient aussi
        # quand un parent animé (transform, will-change) isole l'image et rend mix-blend-mode sans effet.
        lv = np.clip(rgb * (1.0 / np.maximum(bg - 1, 1)), 0, 1)
        al = 1 - lv.min(axis=2); al[al < .015] = 0
        col = np.where(al[..., None] > 0, (lv - (1 - al[..., None])) / np.maximum(al[..., None], 1e-6), 0)
        out = (np.dstack([np.clip(col, 0, 1), al]) * 255).round().astype(np.uint8)
        fgm = nd.binary_opening(diff > 12, iterations=1)
        im = Image.fromarray(out, 'RGBA')
        if fgm.sum() > 100: im = im.crop(crop_box(fgm, 22))
        im.thumbnail((720, 720)); im.save(M + name, 'WEBP', quality=90)

json.dump(sorted(fails), open('src/multiply.json', 'w'))
json.dump(rep, open('docs/controle-detourage.json', 'w'), indent=0)
print(len(rep), 'pièces,', len(rep) - len(fails), 'détourées,', len(fails), 'en multiply')
for f in fails: print(' ', f, {k: float(v) for k, v in rep[f].items()})

# Mesure image par image (30 i/s) de la référence « studio de création » : projecteur (corps + tête), faisceau, panneaux, textes.
# Entrée : references/studio-creation/f30/*.png (hors git). Sortie : mesures.json (repère de la réf. 1080x608).
import numpy as np, json, glob, sys
from PIL import Image
F = sorted(glob.glob(sys.argv[1] + '/*.png'))
out = []
for i, p in enumerate(F):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b; sat = a.max(2) - a.min(2)
    H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
    wm = (xx > 880) & (yy < 115)                                # filigrane en haut à droite exclu
    noir = (lum < 60) & (sat < 30) & ~wm
    viol = (b > r + 25) & (b > g + 40) & ~wm                   # faisceau / panneaux / fonds violets
    navy = (b > 80) & (r < 60) & (g < 60) & (b - r > 60)
    d = {'i': i, 't': round(i / 30, 4), 'fond_lum': float(np.median(lum)), 'viol': float(viol.mean()), 'navy': float(navy.mean()),
         'noir': float(noir.mean())}
    if noir.sum() > 40 and noir.mean() < 0.08:
        ys, xs = np.nonzero(noir)
        d['spot'] = dict(cx=float(xs.mean()), cy=float(ys.mean()), x0=int(xs.min()), x1=int(xs.max()), y0=int(ys.min()), y1=int(ys.max()), n=int(noir.sum()))
        # orientation (axe principal)
        c = np.cov(np.stack([xs - xs.mean(), ys - ys.mean()]))
        w, v = np.linalg.eigh(c); ax = v[:, 1]; d['spot']['ang'] = float(np.degrees(np.arctan2(ax[1], ax[0])))
        # composantes : tête et corps séparés par une rangée vide ?
        rows = noir.sum(1); occ = np.nonzero(rows)[0]
        gaps = np.nonzero(np.diff(occ) > 2)[0]
        d['spot']['morceaux'] = [[int(occ[0]), int(occ[gaps[k]])] if k == 0 else None for k in range(len(gaps))][:1] if len(gaps) else []
        if len(gaps):
            g0 = occ[gaps[0]]; g1 = occ[gaps[0] + 1]
            top = noir[:g0 + 1]; bot = noir[g1:]
            ty, tx = np.nonzero(top); by, bx = np.nonzero(bot)
            d['tete'] = dict(cx=float(tx.mean()), cy=float(ty.mean()), y0=int(ty.min()), y1=int(ty.max()), x0=int(tx.min()), x1=int(tx.max()))
            d['corps'] = dict(cx=float(bx.mean()), cy=float(by.mean() + g1), y0=int(by.min() + g1), y1=int(by.max() + g1), x0=int(bx.min()), x1=int(bx.max()))
    if 0.002 < viol.mean() < 0.95 and 'spot' in d:
        ys, xs = np.nonzero(viol); s = d['spot']
        ang = np.degrees(np.arctan2(ys - s['cy'], xs - s['cx']))
        # direction du faisceau = angle moyen (circulaire), ouverture = étendue 5–95 %
        m = np.degrees(np.arctan2(np.sin(np.radians(ang)).mean(), np.cos(np.radians(ang)).mean()))
        rel = (ang - m + 180) % 360 - 180
        d['faisceau'] = dict(dir=float(m), ouv=float(np.percentile(rel, 97) - np.percentile(rel, 3)), aire=float(viol.mean()),
                             long=float(np.percentile(np.hypot(xs - s['cx'], ys - s['cy']), 97)))
    # bords de panneau : fraction navy par colonne / ligne
    if 0.01 < navy.mean() < 0.99:
        col = navy.mean(0); row = navy.mean(1)
        d['panneau'] = dict(col_x0=int(np.argmax(col > 0.5)) if (col > 0.5).any() else None, col_x1=int(W - np.argmax(col[::-1] > 0.5)) if (col > 0.5).any() else None,
                            row_y0=int(np.argmax(row > 0.5)) if (row > 0.5).any() else None, row_y1=int(H - np.argmax(row[::-1] > 0.5)) if (row > 0.5).any() else None)
    out.append(d)
json.dump(out, open('mesures.json', 'w'), indent=0)
print(len(out))

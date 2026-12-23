# Mesure v2 : projecteur = plus grande tache noire pleine (lum<22, érosion 2 px contre le grain), faisceau = pixels sombres/violets
# hors projecteur, vus depuis le centre du projecteur (direction, ouverture 3–97 %). Repère réf. 1080x608, 30 i/s.
import numpy as np, json, glob, sys
from PIL import Image
from scipy import ndimage as ndi
F = sorted(glob.glob(sys.argv[1] + '/*.png')); n0, n1 = int(sys.argv[2]), int(sys.argv[3])
out = []
for i in range(n0, n1):
    a = np.asarray(Image.open(F[i]).convert('RGB')).astype(np.float32)
    lum = a @ np.array([.299, .587, .114], np.float32)
    H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
    wm = (xx > 600) & (yy < 280) & (lum > 120)
    noir = ndi.binary_opening(lum < 22, iterations=2)
    lab, nb = ndi.label(noir); d = {'i': i, 't': round(i / 30, 4)}
    if nb:
        tailles = ndi.sum(noir, lab, range(1, nb + 1)); ordre = np.argsort(tailles)[::-1]
        comps = []
        for k in ordre[:2]:
            if tailles[k] < 150 or tailles[k] > 60000: continue
            ys, xs = np.nonzero(lab == k + 1)
            c = np.cov(np.stack([xs - xs.mean(), ys - ys.mean()])); w, v = np.linalg.eigh(c); ax = v[:, 1]
            comps.append(dict(cx=round(float(xs.mean()), 1), cy=round(float(ys.mean()), 1), n=int(tailles[k]), x0=int(xs.min()), x1=int(xs.max()),
                              y0=int(ys.min()), y1=int(ys.max()), ang=round(float(np.degrees(np.arctan2(ax[1], ax[0]))), 1),
                              allong=round(float(np.sqrt(w[1] / max(w[0], 1e-6))), 2)))
        if comps: d['comps'] = comps
    spot = ndi.binary_dilation(lab > 0, iterations=4) if nb else np.zeros_like(noir)
    faisc = (lum < 200) & ~spot & ~wm
    d['faisc_aire'] = round(float(faisc.mean()), 4)
    if 'comps' in d and 0.003 < faisc.mean() < 0.97:
        c0 = d['comps'][0]; ys, xs = np.nonzero(faisc)
        ang = np.degrees(np.arctan2(ys - c0['cy'], xs - c0['cx']))
        m = np.degrees(np.arctan2(np.sin(np.radians(ang)).mean(), np.cos(np.radians(ang)).mean()))
        rel = (ang - m + 180) % 360 - 180
        d['faisc'] = dict(dir=round(float(m), 1), a0=round(float(m + np.percentile(rel, 3)), 1), a1=round(float(m + np.percentile(rel, 97)), 1))
    # couleur moyenne du fond (coins)
    d['coins'] = [int(v) for v in a[5:40, 5:40].reshape(-1, 3).mean(0)]
    out.append(d)
json.dump(out, open(f'mesures2_{n0}_{n1}.json', 'w'))
for d in out:
    cs = d.get('comps', []); f = d.get('faisc')
    print(d['i'], ' | '.join(f"({c['cx']:.0f},{c['cy']:.0f}) n{c['n']} {c['x1']-c['x0']}x{c['y1']-c['y0']} a{c['ang']:.0f} L{c['allong']}" for c in cs),
          f"| F {f['dir']:.0f} [{f['a0']:.0f},{f['a1']:.0f}]" if f else '', d['coins'])

# Suivi des widgets du nuage (centres + tailles) et ajustement d'une similarité (zoom s, rotation d'orbite th, translation)
# par rapport à l'image de référence 50. Les widgets restent droits : seule leur POSITION tourne.
import json, numpy as np, cv2
d = json.load(open('composants.json'))
REF = 50
def widgets(f):
    out = []
    for c in f['comps']:
        x, y, w, h = c['b']
        if c['g'] < 12: continue          # logo noir
        if x <= 1 or y <= 1 or x + w >= 959 or y + h >= 959: continue  # coupé par le bord
        if abs(w - h) > 0.12 * max(w, h): continue  # pas carré = fusion / déformation
        out.append(((x + w / 2, y + h / 2), (w + h) / 2))
    return out
ref = widgets(d[REF])
print('ref', len(ref), [(round(c[0]), round(c[1]), round(s)) for c, s in ref])
pos = {k: {REF: ref[k]} for k in range(len(ref))}
res = {}
for sens in (1, -1):
    last = {k: ref[k] for k in range(len(ref))}
    vel = {k: (0, 0) for k in last}
    i = REF
    while 26 <= i + sens <= 136:
        i += sens
        cs = widgets(d[i]); used = set(); A = []
        for k, (c, s) in list(last.items()):
            pc = (c[0] + vel[k][0], c[1] + vel[k][1])
            best = None
            for j, (c2, s2) in enumerate(cs):
                if j in used: continue
                dd = np.hypot(c2[0] - pc[0], c2[1] - pc[1])
                if dd < 0.35 * s and abs(s2 / s - 1) < 0.15 and (best is None or dd < best[0]): best = (dd, j)
            if best:
                j = best[1]; used.add(j)
                vel[k] = (cs[j][0][0] - c[0], cs[j][0][1] - c[1]); last[k] = cs[j]; pos[k][i] = cs[j]
        # similarité sur les widgets vus à i et à REF
        src = []; dst = []; sz = []
        for k in pos:
            if i in pos[k]:
                src.append(pos[k][REF][0]); dst.append(pos[k][i][0]); sz.append(pos[k][i][1] / pos[k][REF][1])
        if len(src) >= 3:
            M, _ = cv2.estimateAffinePartial2D(np.float32(src), np.float32(dst), method=cv2.LMEDS)
            s = float(np.hypot(M[0, 0], M[1, 0])); th = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
            c = np.array([480, 480]); tc = M[:, :2] @ c + M[:, 2] - c
            err = float(np.median(np.linalg.norm((np.float32(src) @ M[:, :2].T + M[:, 2]) - np.float32(dst), axis=1)))
            res[i] = dict(i=i, t=d[i]['t'], n=len(src), s=round(s, 4), taille=round(float(np.median(sz)), 4), th=round(th, 3),
                          tx=round(float(tc[0]), 1), ty=round(float(tc[1]), 1), err=round(err, 2))
res[REF] = dict(i=REF, t=d[REF]['t'], n=len(ref), s=1, taille=1, th=0, tx=0, ty=0, err=0)
out = [res[k] for k in sorted(res)]
json.dump(dict(ref=[[c[0], c[1], s] for c, s in ref], par_image=out,
               pistes={k: {i: [v[0][0], v[0][1], v[1]] for i, v in p.items()} for k, p in pos.items()}), open('nuage.json', 'w'))
for r in out: print(r)

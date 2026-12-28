# Sortie du nuage (images 116 -> 136) : coins intérieurs des deux widgets du bas (seuls visibles) -> zoom s et orbite th.
import json, numpy as np
from scipy.optimize import least_squares
d = json.load(open('composants.json')); N = json.load(open('nuage.json')); N4 = {r['i']: r for r in json.load(open('nuage4.json'))}
ref = [r for r in N['ref'] if r[2] > 100]
def boxes(p):
    th = np.radians(p[1]); s = p[0]; c = np.array([480., 480.]); T = np.array([p[2], p[3]])
    Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    return [(s * Rm @ (np.array([cx, cy]) - c) + c + T, s * w) for cx, cy, w in ref]
p0 = N4[116]; P = [p0['s'], p0['th'], p0['tx'], p0['ty']]
bx = boxes(P)
for k, (c, w) in enumerate(bx): print(k, np.round(c), round(w))
out = []
for i in range(116, 137):
    f = d[i]
    bot = [c['b'] for c in f['comps'] if c['b'][1] + c['b'][3] >= 958 and c['a'] > 1500]
    bl = [b for b in bot if b[0] <= 1]; br = [b for b in bot if b[0] > 500]
    if not bl or not br: break
    bl, br = bl[0], br[0]
    obs = [(bl[0] + bl[2], bl[1]), (br[0], br[1])]   # coin haut-droit du widget bas-gauche, coin haut-gauche du bas-droit
    def r(q):
        B = boxes([q[0], q[1], P[2], P[3]])
        (c1, w1), (c2, w2) = B[KL], B[KR]
        return [c1[0] + w1/2 - obs[0][0], c1[1] - w1/2 - obs[0][1], c2[0] - w2/2 - obs[1][0], c2[1] - w2/2 - obs[1][1]]
    if i == 116:
        # identification : widget dont le coin prévu est le plus proche
        B = boxes(P)
        KL = min(range(len(B)), key=lambda k: np.hypot(B[k][0][0] + B[k][1]/2 - obs[0][0], B[k][0][1] - B[k][1]/2 - obs[0][1]))
        KR = min(range(len(B)), key=lambda k: np.hypot(B[k][0][0] - B[k][1]/2 - obs[1][0], B[k][0][1] - B[k][1]/2 - obs[1][1]))
        print('widgets', KL, KR)
    q = least_squares(r, [P[0], P[1]]).x
    res = r(q)
    out.append(dict(i=i, t=round(i/60, 4), s=round(float(q[0]), 4), th=round(float(q[1]), 3), tx=P[2], ty=P[3], err=round(float(np.abs(res).max()), 2)))
    P = [q[0], q[1], P[2], P[3]]
    print(out[-1], 'nuage4:', N4.get(i, {}).get('s'), N4.get(i, {}).get('th'), N4.get(i, {}).get('n'))
json.dump(out, open('nuage5.json', 'w'))

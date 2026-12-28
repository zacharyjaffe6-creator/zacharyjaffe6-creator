import json, sys, numpy as np
D = json.load(open(sys.argv[1])); fin = float(sys.argv[2]) if len(sys.argv) > 2 else 99
D = [d for d in D if d['t'] <= fin]
diff = np.array([d.get('diff', 0) for d in D]); fl = np.array([d['flouH'] for d in D]); dx = np.array([d.get('dx', 0) for d in D])
ech = np.array([d.get('ech', 1) for d in D]); conf = np.array([d.get('conf', 0) for d in D])
# coupes : saut de diff fort par rapport au voisinage
med = np.array([np.median(diff[max(0, i - 6):i + 7]) for i in range(len(diff))])
cut = [i for i in range(1, len(diff)) if diff[i] > 18 and diff[i] > 3 * med[i] and diff[i] >= diff[max(0, i - 1)] and diff[i] >= diff[min(len(diff) - 1, i + 1)]]
print('nb coupes', len(cut))
b = [0] + cut + [len(D)]
for a, z in zip(b, b[1:]):
    seg = slice(a + 1, z)
    s = np.prod(ech[seg]) if z - a > 1 else 1
    flou = (fl[a:z] > 1.6).sum()
    vit = np.abs(dx[seg]); vmax = vit.max() if z - a > 1 else 0
    print(f"{D[a]['t']:6.2f}–{D[z-1]['t']:6.2f} ({(z-a)/30:4.2f}s) échelle×{s:5.3f} dxΣ={dx[seg].sum():7.0f} |dx|max={vmax:5.0f} imgsFlouH={flou:2d} diffMoy={diff[seg].mean() if z-a>1 else 0:5.1f}")

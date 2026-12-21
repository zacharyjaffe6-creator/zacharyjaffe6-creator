"""Passe 20 — maisons réelles le long du trajet Central–SN (OpenStreetMap, ODbL), une par une : contour, hauteur, teinte. Sortie : public/rundgang/haeuser.json"""
import json, math, urllib.request, urllib.parse
W = json.load(open('src/wege.json'))['central']; pts = ','.join(f'{y},{x}' for x, y in W[::3] + [W[-1]])
q = f'[out:json][timeout:60];(way(around:135,{pts})[building];relation(around:135,{pts})[building];);out geom;'
d = json.load(urllib.request.urlopen(urllib.request.Request('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'static-map-build/1.0'}), timeout=90))['elements']; F = []
def num(v):
    try: return float(str(v).replace('m', '').strip())
    except ValueError: return None
for e in d:
    t = e.get('tags', {}); rings = [e['geometry']] if e['type'] == 'way' else [m['geometry'] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]
    for r in rings:
        c = [[round(p['lon'], 6), round(p['lat'], 6)] for p in r if p]
        if len(c) < 4 or c[0] != c[-1]: continue
        h = num(t.get('height')) or (num(t.get('building:levels')) or 0) * 3.2 or 12.8 + (e['id'] * 7 % 3) * 1.6
        if h < 5: continue  # abris et kiosques
        F.append({'type': 'Feature', 'properties': {'h': round(h, 1), 'k': e['id'] % 5, 'l': e['id'] // 5 % 5}, 'geometry': {'type': 'Polygon', 'coordinates': [c]}})
# le tracé ne doit traverser ni frôler aucun bâtiment (abri du tram au Central)
kx, ky = 111320 * math.cos(math.radians(47.37)), 110570; P = []
for (x1, y1), (x2, y2) in zip(W, W[1:]):
    n = max(1, int(math.hypot((x2 - x1) * kx, (y2 - y1) * ky) / 1.5)); P += [((x1 + (x2 - x1) * i / n) * kx, (y1 + (y2 - y1) * i / n) * ky) for i in range(n)]
def frei(f):
    r = [(x * kx, y * ky) for x, y in f['geometry']['coordinates'][0]]; ins = 0; near = 9e9
    for j, p in enumerate(P):
        c = False
        for (a, b), (e, g) in zip(r, r[1:]):
            if (b > p[1]) != (g > p[1]) and p[0] < (e - a) * (p[1] - b) / (g - b) + a: c = not c
            if j < 60: q = (e - a) ** 2 + (g - b) ** 2 or 1; t = max(0, min(1, ((p[0] - a) * (e - a) + (p[1] - b) * (g - b)) / q)); near = min(near, math.hypot(p[0] - a - t * (e - a), p[1] - b - t * (g - b)))
        ins += c
    return ins <= 3 and near >= 2.2
F = [f for f in F if frei(f)]
json.dump({'type': 'FeatureCollection', 'features': F}, open('public/rundgang/haeuser.json', 'w'), separators=(',', ':')); print(len(F), sum('height' in e.get('tags', {}) or 'building:levels' in e.get('tags', {}) for e in d))

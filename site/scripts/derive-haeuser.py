"""Passe 20 — maisons réelles le long du trajet Central–SN (OpenStreetMap, ODbL), une par une : contour, hauteur, teinte. Sortie : public/rundgang/haeuser.json"""
import json, math, urllib.request, urllib.parse
W = json.load(open('src/wege.json'))['central']; pts = ','.join(f'{y},{x}' for x, y in W[::3] + [W[-1]])
q = f'[out:json][timeout:60];(way(around:60,{pts})[building];relation(around:60,{pts})[building];);out geom;'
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
json.dump({'type': 'FeatureCollection', 'features': F}, open('public/rundgang/haeuser.json', 'w'), separators=(',', ':')); print(len(F), sum('height' in e.get('tags', {}) or 'building:levels' in e.get('tags', {}) for e in d))

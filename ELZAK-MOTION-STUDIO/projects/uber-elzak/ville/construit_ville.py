# Construit lab/public/uber-elzak/ville.json : rues + bâtiments réels du centre de Sion (OSM via Overture, © OpenStreetMap contributors, ODbL)
# en mètres autour du carrefour Avenue de la Gare × Rue de Lausanne (46.23206, 7.35731), tournés pour que les 2 rues forment un X.
import json, math, os
from shapely.geometry import shape, Point, mapping
from shapely.ops import unary_union
ICI = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(ICI, '../../messages-elzak/carte')
LAT0, LON0 = 46.23206, 7.35731; RAY = 520
kx = 111320 * math.cos(math.radians(LAT0)); ky = 110540
def xy(lon, lat): return ((lon - LON0) * kx, (lat - LAT0) * ky)
rues = json.load(open(f'{C}/rues.geojson'))['features']
def dirn(nom):
    g = unary_union([shape(f['geometry']) for f in rues if f['properties']['nom'] == nom]); p0 = Point(LON0, LAT0)
    best = min(g.geoms if hasattr(g, 'geoms') else [g], key=lambda s: s.distance(p0)); c = list(best.coords)
    (x0, y0), (x1, y1) = xy(*c[0]), xy(*c[-1]); return math.atan2(y1 - y0, x1 - x0)
a1, a2 = dirn('Avenue de la Gare'), dirn('Rue de Lausanne')
bis = (a1 + a2) / 2   # on tourne pour que la bissectrice soit verticale -> les 2 rues font un X symétrique
ROT = math.pi / 2 - bis
print('angles', math.degrees(a1), math.degrees(a2), 'rot', math.degrees(ROT))
def P(lon, lat):
    x, y = xy(lon, lat); c, s = math.cos(ROT), math.sin(ROT); return [round(x * c - y * s, 1), round(x * s + y * c, 1)]
LARG = {'primary': 14, 'secondary': 12, 'tertiary': 11, 'residential': 8, 'unclassified': 8, 'living_street': 7, 'pedestrian': 6, 'service': 5}
out_r = []
for f in rues:
    k = f['properties']['class']
    if k not in LARG: continue
    gs = [f['geometry']['coordinates']] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates']
    for g in gs:
        pts = [P(*c) for c in g]
        if any(math.hypot(*p) < RAY for p in pts): out_r.append({'w': LARG[k], 'p': pts, 'g': f['properties']['nom'] in ('Avenue de la Gare', 'Rue de Lausanne')})
out_b = []
for f in json.load(open(os.path.join(ICI, 'batiments_h.geojson')))['features']:
    g = shape(f['geometry']); g = max(g.geoms, key=lambda q: q.area) if g.geom_type == 'MultiPolygon' else g
    if g.geom_type != 'Polygon': continue
    c = g.centroid; pc = P(c.x, c.y)
    if math.hypot(*pc) > RAY: continue
    pr = f['properties']; h = pr['height'] or ((pr['num_floors'] or 0) * 3.2) or 12
    out_b.append({'h': round(min(h, 45), 1), 'p': [P(*q) for q in list(g.exterior.coords)[:-1]]})
os.makedirs(os.path.join(ICI, '../../../lab/public/uber-elzak'), exist_ok=True)
json.dump({'rues': out_r, 'bat': out_b, 'source': '© OpenStreetMap contributors (ODbL), via Overture Maps 2026-11-18.0'},
          open(os.path.join(ICI, '../../../lab/public/uber-elzak/ville.json'), 'w'), separators=(',', ':'))
print(len(out_r), 'rues', len(out_b), 'bâtiments')

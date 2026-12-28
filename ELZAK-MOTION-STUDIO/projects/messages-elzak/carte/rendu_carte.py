"""Rend la vraie carte de Sion (OpenStreetMap via Overture, © OpenStreetMap contributors, ODbL) aux deux styles de la référence.
Usage : rendu_carte.py <clair|sombre> <sortie.png>. Image 2400x1400 (échelle 2 du reel 960x540 + marge), centre = point bleu."""
import json, sys, math, cv2, numpy as np
style, out = sys.argv[1], sys.argv[2]
LAT0, LON0 = float(sys.argv[3]) if len(sys.argv) > 3 else 46.2331, float(sys.argv[4]) if len(sys.argv) > 4 else 7.3557  # point bleu (Sion)
ROT = math.radians(18)   # rues de Sion tournées de ~18° : l'avenue de la Gare devient verticale, comme les rues de la réf.
PPM = (float(sys.argv[5]) if len(sys.argv) > 5 else {'clair': 2.46, 'sombre': 1.2}[style]) * 2   # pixels par mètre (échelle 2)
Wc, Hc = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (2400, 1400)
cx, cy = Wc / 2, Hc / 2
mlat = 111320.0; mlon = 111320.0 * math.cos(math.radians(LAT0))
def px(c):
    r = []
    for lon, lat in c:
        x = (lon - LON0) * mlon; y = -(lat - LAT0) * mlat
        x, y = x * math.cos(ROT) - y * math.sin(ROT), x * math.sin(ROT) + y * math.cos(ROT)
        r.append((cx + x * PPM, cy + y * PPM))
    return r
def polys(g):
    t = g['type']; cs = g['coordinates']
    if t == 'Polygon': return [cs]
    if t == 'MultiPolygon': return cs
    return []
def lignes(g):
    t = g['type']; cs = g['coordinates']
    if t == 'LineString': return [cs]
    if t == 'MultiLineString': return cs
    return []
S = 8  # sous-pixels (shift) pour un tracé lisse
def P(c): return (np.array(px(c)) * (1 << 3)).astype(np.int32)
C = {
 'clair':  dict(fond=(253, 253, 253), parc=(208, 236, 192), bat=(244, 243, 243), batb=(233, 232, 232), route=(224, 206, 200), petite=(238, 230, 227), eau=(240, 216, 180)),
 'sombre': dict(fond=(80, 78, 77), parc=(55, 76, 50), bat=(94, 92, 91), batb=(70, 68, 67), route=(48, 45, 44), petite=(60, 58, 57), eau=(90, 72, 52)),
}[style]   # BGR
im = np.full((Hc, Wc, 3), C['fond'], np.uint8)
def remplit(fic, filtre, coul, bord=None):
    for f in json.load(open(fic))['features']:
        if not filtre(f['properties']): continue
        for p in polys(f['geometry']):
            cv2.fillPoly(im, [P(r) for r in p[:1]], coul, cv2.LINE_AA, 3)
            for r in p[1:]: cv2.fillPoly(im, [P(r)], C['fond'], cv2.LINE_AA, 3)
            if bord: cv2.polylines(im, [P(p[0])], True, bord, max(1, int(PPM * 0.25)), cv2.LINE_AA, 3)
remplit('usage.geojson', lambda p: p.get('class') in ('park', 'grass', 'garden', 'playground', 'pitch', 'vineyard'), C['parc'])
remplit('sol.geojson', lambda p: p.get('class') in ('forest', 'grass'), C['parc'])
remplit('eau.geojson', lambda p: True, C['eau'])
LARG = {'primary': 9, 'secondary': 8, 'tertiary': 7, 'residential': 5.5, 'living_street': 5, 'unclassified': 5, 'pedestrian': 4.5, 'service': 3.5}
rues = json.load(open('rues.geojson'))['features']
for f in rues:
    l = LARG.get(f['properties'].get('class'))
    if not l: continue
    e = max(2, int(l * PPM * (1.55 if style == 'clair' else 1.25)))
    coul = C['route'] if l >= 5 else C['petite']
    for c in lignes(f['geometry']): cv2.polylines(im, [P(c)], False, coul, e, cv2.LINE_AA, 3)
remplit('batiments.geojson', lambda p: True, C['bat'], C['batb'])
if style == 'clair':
    im = cv2.GaussianBlur(im, (0, 0), 0.6)
cv2.imwrite(out, im)
print(out, im.shape)

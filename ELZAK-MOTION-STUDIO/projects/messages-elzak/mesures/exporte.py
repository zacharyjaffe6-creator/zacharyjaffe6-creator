"""Regroupe toutes les mesures (quads/*.json, curseur.json, carte.json, carte_sombre.json) en ../donnees.ts.
Piste = une ligne par image depuis `d` : [cx, cy, largeur, hauteur, rz, rx, ry] (repère du reel 960x540), null = non mesuré
(trous comblés par interpolation linéaire, rx/ry lissés sur 5 images car peu contraints pour les objets fins)."""
import json, numpy as np
def charge(noms, exclure=()):
    out = {}
    for n in noms:
        d = json.load(open('quads/%s.json' % n)); W, H = d['W'], d['H']
        for k, v in d['images'].items():
            k = int(k)
            if v is None or k in exclure: continue
            p = v['p']
            if p[2] < 0.1 or p[3] < 0.1 or abs(p[5]) > 50 or abs(p[6]) > 50: continue
            out[k] = [p[0], p[1], W * p[2], H * p[3], p[4], p[5], p[6]]
    a, b = min(out), max(out)
    M = np.full((b - a + 1, 7), np.nan)
    for k, v in out.items(): M[k - a] = v
    for c in range(7):
        x = np.arange(len(M)); ok = ~np.isnan(M[:, c])
        M[:, c] = np.interp(x, x[ok], M[ok, c])
    for c in (5, 6):
        M[:, c] = np.convolve(np.pad(M[:, c], 2, mode='edge'), np.ones(5) / 5, mode='valid')
    return a, [[round(float(v), 2) for v in r] for r in M]
P = {
 'yo': charge(['yo'], range(167, 177)),
 'bleu1': charge(['bleu1'], range(206, 213)),
 'bleu2': charge(['bleu2'], range(209, 213)),
 'gris3a': charge(['gris3a']),
 'gris3b': charge(['gris3b']),
 'tuile': charge(['tuile']),
 'barre': charge(['barreB', 'barreA'], [247, 248, 249, 250, 257, 258, 259, 260, 261, 262]),
 'liste': charge(['listeB', 'listeA']),
 'bouton': charge(['bouton'], range(360, 415)),
 'progres': charge(['carteB', 'carteA'], range(388, 397)),
 'arrive': charge(['arriveA'], [425, 439, 440, 441]),
 'notif': charge(['notif'], [530, 531, 532]),
}
cu = json.load(open('curseur.json'))
def piste_curseur(a, b, smin):
    r = []
    for j in range(a, b + 1):
        v = cu.get(str(j)); r.append([v['x'], v['y']] if v and v['score'] >= smin else None)
    return a, r
CB = piste_curseur(185, 204, 0.3); CN = piste_curseur(299, 315, 0.5)
ca = json.load(open('carte.json')); cs = json.load(open('carte_sombre.json'))
carte = []
for j in range(438, 531):
    v = ca.get(str(j), {}); carte.append([v.get('op', 1), *(v.get('point') or [None] * 3), *(v.get('cone') or [None] * 3), *(v.get('voiture') or [None] * 5)])
with open('../donnees.ts', 'w') as f:
    f.write('// Mesures image par image de la référence (reel 960x540, 30 i/s) — généré par mesures/exporte.py, ne pas éditer à la main.\n')
    f.write('export type Piste = {d: number; v: number[][]};\n')
    for k, (a, v) in P.items(): f.write('export const %s: Piste = {d: %d, v: %s};\n' % (k.upper(), a, json.dumps(v, separators=(',', ':'))))
    for k, (a, v) in (('CURSEUR_BLANC', CB), ('CURSEUR_NOIR', CN)): f.write('export const %s = {d: %d, v: %s as (number[] | null)[]};\n' % (k, a, json.dumps(v)))
    f.write('// carte claire : [opacité, point x, y, rayon, cône angle, longueur, aire, voiture x, y, l, h, angle]\n')
    f.write('export const CARTE = {d: 438, v: %s as (number | null)[][]};\n' % json.dumps(carte))
    f.write('export const CARTE_SOMBRE = %s as Record<string, number[]>;\n' % json.dumps(cs))
print({k: (a, a + len(v) - 1) for k, (a, v) in P.items()})

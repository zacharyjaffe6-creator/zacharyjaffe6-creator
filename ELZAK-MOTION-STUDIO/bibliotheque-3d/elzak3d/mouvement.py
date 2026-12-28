# Mouvement : courbe mesurée sur un motion designer (source unique : presets/courbes-mesurees.ts), lissages, trajectoires de caméra.
import math, os, re
from . import studio_verre as S
_ts = open(os.path.join(S.RAC, 'presets/courbes-mesurees.ts')).read()
_P = [float(x) for x in re.search(r'PANO_ARPIT_PROPRE: number\[\] = \[([^\]]+)\]', _ts).group(1).split(',')]

def geste(u):
    """Déplacement mesuré (départ doux, pic rapide, longue décélération) ; u de 0 à 1."""
    x = min(1, max(0, u)) * (len(_P) - 1); i = min(int(x), len(_P) - 2); return _P[i] + (_P[i + 1] - _P[i]) * (x - i)
def lisse(a, b, x):
    x = min(1, max(0, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10)
def mix(a, b, k): return a + (b - a) * k
def trajet(cles, f):
    """Courbe continue (vitesse continue, jamais d'arrêt aux points de passage) par les clés [image, v1, v2…]."""
    n = len(cles); i = max(0, min(n - 2, max([k for k in range(n) if cles[k][0] <= f] or [0]))); a, b = cles[i], cles[i + 1]; d = b[0] - a[0]; t = (f - a[0]) / d; o = []
    def pente(k, j):
        p, q = cles[max(0, k - 1)], cles[min(n - 1, k + 1)]; return (q[j] - p[j]) / (q[0] - p[0])
    for j in range(1, len(a)):
        m0, m1 = pente(i, j) * d, pente(i + 1, j) * d
        o.append((2*t**3 - 3*t**2 + 1) * a[j] + (t**3 - 2*t**2 + t) * m0 + (3*t**2 - 2*t**3) * b[j] + (t**3 - t**2) * m1)
    return o
def respiration(f, graine, ampl):
    """Micro-mouvement d'opérateur (somme de sinus lents), déterministe."""
    return ampl * (math.sin(f * 0.043 + graine) + 0.5 * math.sin(f * 0.091 + 2.3 * graine)) / 1.5
def lineaire(ids):
    for i in ids:
        if i.animation_data and i.animation_data.action:
            for fc in i.animation_data.action.fcurves:
                for k in fc.keyframe_points: k.interpolation = 'LINEAR'      # poses déjà calculées image par image

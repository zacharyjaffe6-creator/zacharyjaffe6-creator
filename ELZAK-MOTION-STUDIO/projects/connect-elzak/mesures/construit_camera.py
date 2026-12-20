"""Caméra mesurée de la réf. (mesure_mouvement.py → camera.json) → camera.ts.
Pour chaque scène : échelle et décalage cumulés depuis l'image de début de scène (repère = écran à cette image).
Les sauts aberrants (> 100 px, changements de plan) sont mis à zéro."""
import json, sys
d = json.load(open('mesures/camera.json'))['images']
SCENES = [0, 36, 87, 138, 216, 251, 332, 366, 447, 486, 546, 666]
S = [1.0]; X = [0.0]; Y = [0.0]
for i, r in enumerate(d, start=1):
    if i in SCENES:
        S.append(1.0); X.append(0.0); Y.append(0.0); continue
    dx, dy, s = r['dx'], r['dy'], r['echelle']
    if abs(dx) > 100 or abs(dy) > 100: dx = dy = 0
    if abs(s - 1) > 0.15: s = 1
    if i in (178, 179, 180): dx, dy, s = 0.0, -11.0, 1.0   # la fenêtre qui monte trompe la mesure (faux zoom ×1,14) : vitesse interpolée
    S.append(S[-1] * s); X.append(X[-1] + dx); Y.append(Y[-1] + dy)
f = lambda a, n: '[' + ','.join(f'{v:.{n}f}' for v in a) + ']'
open('camera.ts', 'w').write('// GÉNÉRÉ par mesures/construit_camera.py (ne pas éditer) : caméra mesurée de la réf., 30 i/s, repère 720 px.\n'
  f'export const SCENES = {SCENES};\nexport const CAM_S = {f(S,4)};\nexport const CAM_X = {f(X,1)};\nexport const CAM_Y = {f(Y,1)};\n')
print(len(S))

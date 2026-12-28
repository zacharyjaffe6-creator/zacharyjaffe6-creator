# Vérifie la bibliothèque : une scène en 10 lignes.  blender -b --python bibliotheque-3d/exemple.py -- bibliotheque-3d/reglages/exemple.json
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from elzak3d import objets as O, studio_verre as S
A = S.reglages(); S.scene(A); O.studio_nuit()
g, _ = O.goutte_verre(); g.location = (-1.3, 0, 0.2); g.rotation_euler.x = math.pi / 2
b = O.bloc_verre(texture=os.path.join(S.RAC, 'lab/public/surmesure-elzak/tuiles/relances_1.png')); b.location = (0.75, 0, 0.45); b.rotation_euler = (math.pi / 2, 0, -0.2)
p = O.pastille_violette(); p.location = (0.2, 0, -0.1); p.rotation_euler = (math.pi / 2, 0, -0.2)
cam, c = S.camera(70, 0.5); cam.location = (0.6, -8.5, 0.9); S.rendre(A)

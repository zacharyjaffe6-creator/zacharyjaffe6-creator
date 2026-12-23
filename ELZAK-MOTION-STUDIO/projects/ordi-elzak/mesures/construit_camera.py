# Écrit camera.ts : trajectoire mesurée (311 images) + focale + positions page des éléments + instants d'apparition.
import json
T = json.load(open('references/ordi-elzak/traj2.json'))
P = json.load(open('projects/ordi-elzak/mesures/positions_page.json'))
Q = [list(q) for q in T['Q']]
# Retour en arrière très flou (213–262) : la réf. montre une page droite (planche pl/retour.jpg) ; le lacet/roulis mesurés
# (jusqu'à ±17°) viennent du flou → interpolés linéairement entre les valeurs nettes 213 et 262 ; idem U entre 229 et 257.
def interp(col, a, b):
    for t in range(a + 1, b):
        k = (t - a) / (b - a); Q[t][col] = Q[a][col] + (Q[b][col] - Q[a][col]) * k
interp(4, 213, 262); interp(5, 213, 262); interp(0, 229, 257)
cols = list(zip(*Q))
noms = ['U', 'V', 'D', 'PITCH', 'YAW', 'ROLL']
with open('projects/ordi-elzak/camera.ts', 'w') as o:
    o.write('// GÉNÉRÉ par mesures/construit_camera.py — ne pas éditer à la main.\n')
    o.write('// Caméra mesurée sur la référence (images 0–310 redressées, homographies image à image, caméra rigide ajustée,\n')
    o.write(f"// erreur médiane {sorted(T['err'])[len(T['err'])//2]:.2f} px). Unités : px de l'écran redressé 1280x720 (page de face à l'image 310).\n")
    o.write(f"export const FOCALE = {T['f']:.2f};\n")
    for n, c in zip(noms, cols):
        o.write(f"export const CAM_{n} = [{','.join(f'{x:.2f}' for x in c)}];\n")
    o.write(f'export const POSITIONS: Record<string, [number, number]> = {json.dumps(P)};\n')
print('ok', len(Q))

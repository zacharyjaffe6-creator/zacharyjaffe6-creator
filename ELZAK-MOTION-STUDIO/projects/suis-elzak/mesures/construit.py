# Assemble les mesures en un module TypeScript (../donnees.ts) : une ligne par image, depuis l'image *_DEBUT.
import json
CA = json.load(open('cameras.json')); E = json.load(open('elements.json')); T = json.load(open('tuiles.json'))
def serie(d, a, b, f=lambda v: v):
    return [f(d[str(i)]) if str(i) in d else None for i in range(a, b + 1)]
out, deb = {}, {}
for p in ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P9']:
    ks = sorted(map(int, CA[p])); out['CAM_' + p] = serie(CA[p], ks[0], ks[-1]); deb['CAM_' + p] = ks[0]
out['CHARGEMENT'] = serie(E['chargement'], 0, 24); deb['CHARGEMENT'] = 0
out['POINT'] = serie(E['point'], 18, 57); deb['POINT'] = 18
out['CHEVRON'] = serie(E['chevron'], 57, 111); deb['CHEVRON'] = 57
out['CURSEUR'] = serie(E['curseur'], 57, 111); deb['CURSEUR'] = 57
out['AVATAR'] = serie(E['avatar'], 112, 273, lambda v: v[:4]); deb['AVATAR'] = 112
# trait : points simplifiés (≤ 40 par image) + épaisseur
def simp(v):
    p = v['pts']; k = max(1, len(p) // 40); q = p[::k]
    if q[-1] != p[-1]: q.append(p[-1])
    return {'p': q, 'e': v['ep']}
out['TRAIT'] = serie(E['rouge'], 156, 274, simp); deb['TRAIT'] = 156
def mot(v):
    b = v.get('lettres') or v.get('noir')
    return None if not b else [b[0], b[1], b[2], b[3], 1 if 'lettres' in v else 0]
out['MOTS'] = serie(E['mots'], 272, 377, mot); deb['MOTS'] = 272
out['TUILE_A'] = serie(T['A'], 400, 531); out['TUILE_B'] = serie(T['B'], 400, 531); deb['TUILE_A'] = deb['TUILE_B'] = 400
out['POINTS_BLEUS'] = serie(E['points_bleus'], 530, 662); deb['POINTS_BLEUS'] = 530
out['NOM'] = serie(E['nom'], 588, 662); deb['NOM'] = 588
L = ['// Généré par mesures/construit.py — mesures image par image de la référence (ne pas éditer à la main).']
for k, v in out.items():
    L.append(f'export const {k}_DEBUT = {deb[k]};'); L.append(f'export const {k}: any[] = {json.dumps(v, separators=(",", ":"))};')
open('../donnees.ts', 'w').write('\n'.join(L) + '\n')
print({k: len(v) for k, v in out.items()})

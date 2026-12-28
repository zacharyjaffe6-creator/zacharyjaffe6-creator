# Contrôle géométrique image par image, sans rendu : intersections (BVH), traversée de la plaque, sortie de cadre, vitesse à l'écran.
#   blender -b --python controle_mouvement.py -- <reglages.json> [rapport.json]
import bpy, json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ICI, os.path.join(ICI, '../../v2/blender')]
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view as proj
import studio_verre as S
S.rendre = lambda A: None
OBJ = os.path.join(ICI, S.reglages().get('objet', 'objet_tuiles.py')); exec(compile(open(OBJ).read(), OBJ, 'exec'))
sc = bpy.context.scene; noms = ['EZ_Plaque', 'EZ_Pastille'] + [f'EZ_Tuile{i}' for i in range(5)]
F = []; av = {}
for f in range(sc.frame_start, sc.frame_end + 1):
    sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); arb = {}; r = {'f': f, 'chocs': [], 'v': {}, 'hors': []}
    noms_f = [n for n in noms if bpy.data.objects[n].scale.x > 0.02]
    for n in noms_f:
        o = bpy.data.objects[n].evaluated_get(dg); me = o.to_mesh(); vs = [o.matrix_world @ v.co for v in me.vertices]
        arb[n] = BVHTree.FromPolygons(vs, [tuple(p.vertices) for p in me.polygons])
        ec = [proj(sc, sc.camera, v) for v in vs]; xs = [e.x for e in ec]; ys = [e.y for e in ec]
        if min(xs) < 0 or max(xs) > 1 or min(ys) < 0 or max(ys) > 1: r['hors'].append(n)
        c = ((min(xs) + max(xs)) / 2 * 1920, (min(ys) + max(ys)) / 2 * 1080)
        if n in av: r['v'][n] = round(((c[0] - av[n][0]) ** 2 + (c[1] - av[n][1]) ** 2) ** .5, 1)
        av[n] = c; o.to_mesh_clear()
    for i, a in enumerate(noms_f):
        for b in noms_f[i + 1:]:
            if arb[a].overlap(arb[b]): r['chocs'].append(a[3:] + '×' + b[3:])
    F.append(r)
args = sys.argv[sys.argv.index('--') + 1:]
if len(args) > 1: json.dump(F, open(args[1], 'w'))
par = {}
for r in F:
    for c in r['chocs']: par.setdefault(c, []).append(r['f'])
def plages(l):
    o = []; 
    for x in l:
        if o and x == o[-1][1] + 1: o[-1][1] = x
        else: o.append([x, x])
    return ' '.join(f'{a}-{b}' for a, b in o)
print('CTRL images avec choc :', sum(bool(r['chocs']) for r in F))
for c, l in par.items(): print('CTRL ', c, plages(l))
for n in noms: print('CTRL hors cadre', n, ':', plages([r['f'] for r in F if n in r['hors']]))
for n in noms: print('CTRL vitesse max', n, max((r['v'].get(n, 0), r['f']) for r in F))
imm = [r['f'] for r in F if r['v'] and max(r['v'].values()) < 0.6]; print('CTRL quasi immobile :', plages(imm))

# Contrôle cinématographique chiffré, sans rendu : vitesse, accélération, à-coup, montée/descente de chaque geste, caméra, foyer, cadre.
#   blender -b --python controle_cinema.py -- <reglages.json> <sortie.json>
import bpy, json, math, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ICI, os.path.join(ICI, '../../v2/blender')]
from bpy_extras.object_utils import world_to_camera_view as proj
from mathutils import Vector
import studio_verre as S
S.rendre = lambda A: None
OBJ = os.path.join(ICI, S.reglages().get('objet', 'objet_tuiles2.py')); exec(compile(open(OBJ).read(), OBJ, 'exec'))
sc = bpy.context.scene; cam = sc.camera; R = {'cam': [], 'foyer': [], 'plaque': [], 'tuiles': [[] for _ in range(5)], 'monde': [[] for _ in range(5)], 'dof': []}
for f in range(sc.frame_start, sc.frame_end + 1):
    sc.frame_set(f); c = cam.matrix_world.translation.copy(); R['cam'].append(list(c)); d = cam.data.dof.focus_distance; R['foyer'].append(d)
    ax = -(cam.matrix_world.to_3x3() @ Vector((0, 0, 1)))
    pl = bpy.data.objects['EZ_Plaque']; dg = bpy.context.evaluated_depsgraph_get(); e = pl.evaluated_get(dg); me = e.to_mesh(); P = [proj(sc, cam, e.matrix_world @ v.co) for v in me.vertices]; e.to_mesh_clear()
    R['plaque'].append([min(p.x for p in P), max(p.x for p in P), min(p.y for p in P), max(p.y for p in P)]); dd = []
    for i in range(5):
        w = bpy.data.objects[f'EZ_Tuile{i}'].matrix_world.translation; p = proj(sc, cam, w); R['tuiles'][i].append([p.x * 1920, p.y * 1080]); R['monde'][i].append(list(w))
        z = (w - c).dot(ax); fl = cam.data.lens / 1000; dd.append(abs(fl * fl / cam.data.dof.aperture_fstop * (z - d) / (z * (d - fl))) / 0.036 * 1920)      # rayon de flou (diamètre, px)
    R['dof'].append(dd)
R['TR'] = TR; R['DEC'] = DEC; R['NAIS'] = NAIS
json.dump(R, open(sys.argv[-1], 'w')); print('CINE ok')

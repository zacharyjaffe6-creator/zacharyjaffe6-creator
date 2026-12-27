# Aperçus légers (maquette) des objets de métier : vrais modèles Poly Haven (CC0), fond transparent, rotation lente. blender -b --python objets_apercu.py -- <modele> <images> <px> <echantillons>
import bpy, sys, os, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; nom, N, PX, ECH = a[0], int(a[1]), int(a[2]), int(a[3])
RAC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
src = f'{RAC}/references/ref-1225/polyhaven/{nom}/{nom}'
if os.path.exists(src + '.gltf'):   # .blend trop récent pour la 4.2 -> glTF
    bpy.ops.import_scene.gltf(filepath=src + '.gltf'); tous = list(sc.collection.all_objects)
else:
    with bpy.data.libraries.load(src + '.blend') as (s, d): d.objects = s.objects
    tous = [o for o in d.objects if o]
    for o in tous: sc.collection.objects.link(o)
print('OBJETS', [(o.name, len(o.data.vertices), [round(v, 2) for v in o.dimensions]) for o in tous if o.type == 'MESH'])
JETER = {'alarm_clock_01': lambda o: 'alarm_clock' not in o.name.lower(), 'binder_notebook': lambda o: 'closed' in o.name.lower()}.get(nom, lambda o: False)
for o in list(tous):
    if JETER(o): tous.remove(o); bpy.data.objects.remove(o)
obs = [o for o in tous if o.type == 'MESH']
bpy.context.view_layer.update()
P = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]; mn = Vector([min(p[i] for p in P) for i in range(3)]); mx = Vector([max(p[i] for p in P) for i in range(3)])
E = bpy.data.objects.new('axe', None); sc.collection.objects.link(E); C = (mn + mx) / 2; L = (mx - mn).length
for o in tous:
    if o.parent is None: o.parent = E; o.matrix_parent_inverse.identity(); o.location = o.location - C
E.scale = [2 / L] * 3
D = {'adjustable_wrench': (8, -34, -24, 42), 'BarberShopChair_01': (4, 0, -48, 46), 'binder_notebook': (62, 12, 20, 45), 'metal_toolbox': (14, 0, 25, 45), 'alarm_clock_01': (8, 6, -25, 45)}[nom]
for f, z in ((1, D[2]), (N, D[2] + D[3])): E.rotation_euler = [math.radians(v) for v in (D[0], D[1], z)]; E.keyframe_insert('rotation_euler', frame=f)
for c in E.animation_data.action.fcurves:
    for k in c.keyframe_points: k.interpolation = 'LINEAR'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; e = n.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(RAC + '/assets/hdri/studio_small_09_1k.hdr'); b = n.nodes['Background']; b.inputs[1].default_value = .9; n.links.new(e.outputs[0], b.inputs[0])
l = bpy.data.lights.new('cle', 'AREA'); l.energy = 260; l.size = 2.4; lo = bpy.data.objects.new('cle', l); lo.location = (-2.6, -2.6, 3.6); lo.rotation_euler = (Vector((0, 0, 0)) - lo.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(lo)
c = bpy.data.cameras.new('c'); c.lens = 85; co = bpy.data.objects.new('c', c); co.location = (0, -4.5, .9); co.rotation_euler = (-co.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(co); sc.camera = co
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; r.film_transparent = True; r.resolution_x = r.resolution_y = PX; r.threads_mode = 'FIXED'; r.threads = 4
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .4
sc.frame_start = 1; sc.frame_end = N; r.use_persistent_data = True; r.use_overwrite = False; r.filepath = f'{RAC}/lab/public/surmesure-elzak/film/objets/{nom}/f_'
bpy.ops.render.render(animation=True)

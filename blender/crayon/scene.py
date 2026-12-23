"""« Crayon » — plan macro 3D : pointe de crayon qui descend vers une aiguille, sans jamais la toucher.
Blender 4.0, Eevee, sans écran (xvfb). Unités : mètres, tailles réelles.
Usage : blender -b -P scene.py -- <mode> <sortie_dossier> [debut fin] [res%]
  mode = beaute (0–10,5 s à 30 i/s) | fil (fil de fer, la caméra recule, 3 s)"""
import bpy, bmesh, math, sys, os, random
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
MODE = argv[0]; OUT = argv[1]
F0 = int(argv[2]) if len(argv) > 2 else 1
F1 = int(argv[3]) if len(argv) > 3 else (315 if MODE == 'beaute' else 90)
RES = int(argv[4]) if len(argv) > 4 else 100
MM = 0.001
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if bpy.app.version < (4, 2, 0) else 'BLENDER_EEVEE_NEXT'
if os.environ.get('MOTEUR') == 'cycles':
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = int(os.environ.get('ECH', '48')); sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
    sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 4; sc.cycles.transmission_bounces = 2; sc.cycles.diffuse_bounces = 2
    sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = RES
sc.render.fps = 30
sc.frame_start, sc.frame_end = F0, F1
e = sc.eevee
def regle(o, **kw):
    for k, v in kw.items():
        try: setattr(o, k, v)
        except Exception: pass
regle(e, taa_render_samples=64, use_gtao=True, gtao_distance=0.002, gtao_factor=1.0, use_ssr=True, use_ssr_halfres=False,
      use_bloom=True, bloom_intensity=0.02, bloom_threshold=1.5, bloom_radius=5, use_soft_shadows=True,
      shadow_cube_size='2048', shadow_cascade_size='2048', bokeh_max_size=160)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
w = bpy.data.worlds.new('monde'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.004, 0.005, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 1.0

def nodes(m):
    m.use_nodes = True; return m.node_tree.nodes, m.node_tree.links

# ───────── crayon : prisme hexagonal ∩ cône (bordure festonnée naturelle) ─────────
L_CONE = 19 * MM          # longueur du cône taillé
R_HEX = 3.6 * MM          # rayon (sommets) de l'hexagone ≈ 7 mm entre plats
TAN = 3.75 * MM / L_CONE
def lathe(nom, prof, segs=128):
    me = bpy.data.meshes.new(nom); ob = bpy.data.objects.new(nom, me); sc.collection.objects.link(ob)
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], axis=(0, 0, 1), cent=(0, 0, 0), steps=segs, angle=math.tau)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bm.to_mesh(me); bm.free()
    return ob
# cône pointe à z=0, avec une pointe très légèrement arrondie
prof = [(0, 0), (0.035 * MM, 0.012 * MM), (0.09 * MM, 0.09 * MM)] + [(TAN * z, z) for z in [0.3 * MM, 1 * MM, 3 * MM, 8 * MM, 14 * MM, L_CONE, 60 * MM]] + [(TAN * 60 * MM * 1.6, 60 * MM), (TAN * 60 * MM * 1.6, 160 * MM), (0, 160 * MM)]
cone = lathe('cone', prof)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=R_HEX, depth=150 * MM, location=(0, 0, 75 * MM))
crayon = bpy.context.object; crayon.name = 'crayon'
crayon.rotation_euler.z = math.radians(30 + 8)
bpy.ops.object.transform_apply(rotation=True)
bo = crayon.modifiers.new('inter', 'BOOLEAN'); bo.object = cone; bo.operation = 'INTERSECT'; bo.solver = 'EXACT'
bpy.context.view_layer.objects.active = crayon; bpy.ops.object.modifier_apply(modifier='inter')
bpy.data.objects.remove(cone)
bev = crayon.modifiers.new('bev', 'BEVEL'); bev.width = 0.12 * MM; bev.segments = 3; bev.limit_method = 'ANGLE'; bev.angle_limit = math.radians(25)
for p in crayon.data.polygons: p.use_smooth = True
regle(crayon.data, use_auto_smooth=True, auto_smooth_angle=math.radians(30))
crayon.modifiers.new('wn', 'WEIGHTED_NORMAL')

m = bpy.data.materials.new('crayon'); N, Lk = nodes(m)
bsdf = N['Principled BSDF']
tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Object'], sep.inputs[0])
# rayon depuis l'axe
mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'; Lk.new(sep.outputs[0], mx.inputs[0]); Lk.new(sep.outputs[0], mx.inputs[1])
my = N.new('ShaderNodeMath'); my.operation = 'MULTIPLY'; Lk.new(sep.outputs[1], my.inputs[0]); Lk.new(sep.outputs[1], my.inputs[1])
ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; Lk.new(mx.outputs[0], ad.inputs[0]); Lk.new(my.outputs[0], ad.inputs[1])
rr = N.new('ShaderNodeMath'); rr.operation = 'SQRT'; Lk.new(ad.outputs[0], rr.inputs[0])
# graphite = rayon < 1 mm (sur le cône)
gr = N.new('ShaderNodeMath'); gr.operation = 'LESS_THAN'; Lk.new(rr.outputs[0], gr.inputs[0]); gr.inputs[1].default_value = 1.0 * MM
# face peinte = normale horizontale ; cône = normale vers le bas
geo = N.new('ShaderNodeNewGeometry')
vt = N.new('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'OBJECT'
Lk.new(geo.outputs['Normal'], vt.inputs[0])
sn = N.new('ShaderNodeSeparateXYZ'); Lk.new(vt.outputs[0], sn.inputs[0])
az = N.new('ShaderNodeMath'); az.operation = 'ABSOLUTE'; Lk.new(sn.outputs[2], az.inputs[0])
pc = N.new('ShaderNodeMath'); pc.operation = 'GREATER_THAN'; Lk.new(az.outputs[0], pc.inputs[0]); pc.inputs[1].default_value = 0.08
# bois : cernes (onde radiale + bruit)
mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 1.0, 0.06)
Lk.new(tc.outputs['Object'], mp.inputs['Vector'])
wv = N.new('ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 2600; wv.inputs['Detail'].default_value = 8; wv.inputs['Roughness'].default_value = 0.65
Lk.new(mp.outputs['Vector'], wv.inputs['Vector'])
nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4000; nz.inputs['Detail'].default_value = 6
Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
rb = N.new('ShaderNodeValToRGB'); rb.color_ramp.elements[0].color = (0.62, 0.40, 0.22, 1); rb.color_ramp.elements[1].color = (0.80, 0.58, 0.36, 1)
mxw = N.new('ShaderNodeMixRGB'); mxw.blend_type = 'MULTIPLY'; mxw.inputs[0].default_value = 0.35
Lk.new(wv.outputs['Fac'], rb.inputs[0]); rb.color_ramp.elements[0].position = 0.35; rb.color_ramp.elements[1].position = 0.65; Lk.new(rb.outputs[0], mxw.inputs[1]); Lk.new(nz.outputs['Color'], mxw.inputs[2])
# mélanges : peinture (noir laqué) / bois / graphite
c1 = N.new('ShaderNodeMixRGB'); Lk.new(gr.outputs[0], c1.inputs[0]); Lk.new(mxw.outputs[0], c1.inputs[1]); c1.inputs[2].default_value = (0.16, 0.16, 0.17, 1)
c2 = N.new('ShaderNodeMixRGB'); Lk.new(pc.outputs[0], c2.inputs[0]); c2.inputs[1].default_value = (0.012, 0.012, 0.014, 1); Lk.new(c1.outputs[0], c2.inputs[2])
Lk.new(c2.outputs[0], bsdf.inputs['Base Color'])
r1 = N.new('ShaderNodeMapRange'); Lk.new(gr.outputs[0], r1.inputs[0]); r1.inputs[3].default_value = 0.62; r1.inputs[4].default_value = 0.22
r2 = N.new('ShaderNodeMapRange'); Lk.new(pc.outputs[0], r2.inputs[0]); r2.inputs[3].default_value = 0.22; Lk.new(r1.outputs[0], r2.inputs[4])
Lk.new(r2.outputs[0], bsdf.inputs['Roughness'])
mt = N.new('ShaderNodeMath'); mt.operation = 'MULTIPLY'; Lk.new(gr.outputs[0], mt.inputs[0]); Lk.new(pc.outputs[0], mt.inputs[1])
mm2 = N.new('ShaderNodeMath'); mm2.operation = 'MULTIPLY'; Lk.new(mt.outputs[0], mm2.inputs[0]); mm2.inputs[1].default_value = 0.85
Lk.new(mm2.outputs[0], bsdf.inputs['Metallic'])
cc = N.new('ShaderNodeMath'); cc.operation = 'SUBTRACT'; cc.inputs[0].default_value = 1.0; Lk.new(pc.outputs[0], cc.inputs[1])
Lk.new(cc.outputs[0], bsdf.inputs['Coat Weight'])
bsdf.inputs['Coat Roughness'].default_value = 0.08
crayon.data.materials.append(m)

# ───────── aiguille : tube inox Ø 0,5 mm, biseau ─────────
R_A = 0.26 * MM; R_I = 0.13 * MM
tube = lathe('aiguille', [(R_I, -40 * MM), (R_A, -40 * MM), (R_A, 1.6 * MM), (R_I, 1.6 * MM), (R_I, -40 * MM)], segs=96)
bpy.ops.mesh.primitive_cube_add(size=20 * MM, location=(0, 0, 0))
cut = bpy.context.object
cut.rotation_euler.x = math.radians(90 - 14)   # biseau 14°
cut.location = (0, 0, 10 * MM / math.sin(math.radians(90 - 14)) * 0 + 0)
bpy.context.view_layer.update()
# plan du biseau passe par (0, R_A, 0) : on décale le cube pour que sa face basse passe par la pointe
n = cut.matrix_world.to_3x3() @ Vector((0, 0, -1))
cut.location = Vector((0, R_A * 0.9, 0)) - n * 10 * MM
bo = tube.modifiers.new('biseau', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
bpy.context.view_layer.objects.active = tube; bpy.ops.object.modifier_apply(modifier='biseau')
bpy.data.objects.remove(cut)
for p in tube.data.polygons: p.use_smooth = True
regle(tube.data, use_auto_smooth=True, auto_smooth_angle=math.radians(40))
tube.modifiers.new('wn', 'WEIGHTED_NORMAL')
# la pointe du biseau est au point le plus haut : on le place à z=0
zmax = max(v.co.z for v in tube.data.vertices)
for v in tube.data.vertices: v.co.z -= zmax
tube.rotation_euler.z = math.radians(-60)
ma = bpy.data.materials.new('inox'); N2, L2 = nodes(ma); b2 = N2['Principled BSDF']
b2.inputs['Base Color'].default_value = (0.86, 0.87, 0.89, 1); b2.inputs['Metallic'].default_value = 1.0; b2.inputs['Roughness'].default_value = 0.09
b2.inputs['Anisotropic'].default_value = 0.6
tube.data.materials.append(ma)

# ───────── fond (toile de studio, loin derrière, très floue) ─────────
bpy.ops.mesh.primitive_plane_add(size=0.5, location=(0, 0.12, 0)); fond = bpy.context.object
fond.rotation_euler.x = math.radians(90)
mf = bpy.data.materials.new('fond'); N3, L3 = nodes(mf); b3 = N3['Principled BSDF']
b3.inputs['Base Color'].default_value = (0.05, 0.05, 0.055, 1); b3.inputs['Roughness'].default_value = 0.9
fond.data.materials.append(mf)

# ───────── poussières en suspension (bokeh) ─────────
random.seed(7)
md = bpy.data.materials.new('poussiere'); N4, L4 = nodes(md); b4 = N4['Principled BSDF']
b4.inputs['Base Color'].default_value = (0.8, 0.78, 0.74, 1); b4.inputs['Emission Color'].default_value = (1, 0.97, 0.92, 1); b4.inputs['Emission Strength'].default_value = 0.6
pous = []
for i in range(70):
    x = random.uniform(-14, 14) * MM; y = random.uniform(-40, 30) * MM; z = random.uniform(-26, 26) * MM
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(0.02, 0.06) * MM, location=(x, y, z))
    o = bpy.context.object; o.data.materials.append(md); pous.append((o, Vector((x, y, z)), random.uniform(0, 6.28), random.uniform(0.3, 1.0)))

# ───────── lumières ─────────
def lum(nom, loc, e, sx, sy, coul, cible=(0, 0, 0)):
    l = bpy.data.lights.new(nom, 'AREA'); l.energy = e; l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.color = coul
    o = bpy.data.objects.new(nom, l); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(cible) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
lum('key', (-0.09, -0.07, 0.05), 0.30, 0.03, 0.12, (1.0, 0.95, 0.88))
lum('rim', (0.08, 0.05, 0.02), 0.32, 0.02, 0.14, (0.62, 0.58, 1.0))       # liseré violet discret (accent ELZAK)
lum('dos', (0.0, 0.06, 0.0), 0.012, 0.18, 0.12, (0.85, 0.85, 0.9), cible=(0, 0.2, 0))  # éclaire la toile derrière
lum('haut', (0.0, -0.02, 0.12), 0.10, 0.05, 0.05, (1, 1, 1))

# ───────── caméra ─────────
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cd.lens = 100; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.clip_start = 0.002; cd.clip_end = 5
cd.dof.use_dof = True; cd.dof.aperture_fstop = 16.0; cd.dof.aperture_blades = 7

FIN_GAP = 0.12 * MM
def gap(t):
    # approche exponentielle : rapide au début, puis presque immobile — jamais de contact
    return FIN_GAP + 15.5 * MM * math.exp(-t * 0.72)
def ease(x):
    x = max(0, min(1, x)); return 1 - (1 - x) ** 3

def pose(frame):
    t = (frame - 1) / 30.0
    g = gap(t) if MODE == 'beaute' else FIN_GAP
    crayon.location = (0, 0, g)
    tube.location = (0, 0, 0)
    for o, p0, ph, sp in pous:
        o.location = p0 + Vector((math.sin(t * 0.3 * sp + ph) * 0.6 * MM, 0, t * 0.35 * MM * sp))
    if MODE == 'beaute':
        # poussée lente : de 260 mm à 175 mm, légère orbite, petite vibration « caméra tenue »
        k = ease(t / 8.5)
        d = 0.075 + (0.030 - 0.075) * k
        a = math.radians(-14 + 10 * k)
        cz = g * 0.5 + 0.08 * MM * math.sin(t * 0.7)
        cam.location = (math.sin(a) * d, -math.cos(a) * d, cz + 1.5 * MM * (1 - k))
        target = Vector((0, 0, g * 0.45 + 3.5 * MM * (1 - k)))
        cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
        cam.rotation_euler.rotate_axis('Z', 0) if False else None
        cd.dof.focus_distance = (target - cam.location).length
    else:
        # fil de fer : depuis la position finale, la caméra recule et tourne (on découvre le modèle 3D)
        k = ease(t / 2.6)
        d = 0.030 + (0.16 - 0.030) * k
        a = math.radians(-4 + 38 * k)
        el = math.radians(0 + 14 * k)
        cam.location = (math.sin(a) * d * math.cos(el), -math.cos(a) * d * math.cos(el), FIN_GAP * 0.5 + math.sin(el) * d + 10 * MM * k)
        target = Vector((0, 0, 9 * MM * k))
        cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
        cd.dof.focus_distance = (target - cam.location).length
        cd.dof.aperture_fstop = 16 + 40 * k

if MODE == 'fil':
    # Plan « modèle 3D » : maillage propre (anneaux réguliers) en fil de fer lumineux sur noir.
    fond.hide_render = True
    for o, *_ in pous: o.hide_render = True
    for ob in list(sc.objects):
        if ob.type == 'LIGHT': ob.hide_render = True
    crayon.hide_render = True; tube.hide_render = True
    def emis(nom, coul, force):
        mw = bpy.data.materials.new(nom); Nw, Lw = nodes(mw)
        Nw.remove(Nw['Principled BSDF']); em = Nw.new('ShaderNodeEmission'); em.inputs[0].default_value = coul; em.inputs[1].default_value = force
        Lw.new(em.outputs[0], Nw['Material Output'].inputs[0]); return mw
    blanc = emis('fil', (0.9, 0.9, 0.95, 1), 2.2); violet = emis('fil_v', (0.36, 0.29, 1.0, 1), 5.0)
    def grille(nom, prof, segs, mat, ep, parent):
        o = lathe(nom, prof, segs=segs)
        wf = o.modifiers.new('wf', 'WIREFRAME'); wf.thickness = ep; wf.use_replace = True; wf.use_even_offset = True
        o.data.materials.append(mat); o.parent = parent; return o
    # cône du crayon : anneaux tous les 1,2 mm, 24 méridiens ; corps : prisme à 6 pans, anneaux tous les 3 mm
    zc = [0.0] + [0.25 * MM] + [i * 1.2 * MM for i in range(1, 17)]
    vide = bpy.data.objects.new('pivot_crayon', None); sc.collection.objects.link(vide)
    grille('fil_cone', [(0, 0)] + [(TAN * z, z) for z in zc[1:]], 24, blanc, 0.028 * MM, vide)
    zb = [zc[-1] + i * 3 * MM for i in range(0, 40)]
    grille('fil_corps', [(R_HEX * 0.93, z) for z in zb], 6, blanc, 0.028 * MM, vide)
    # aiguille : 12 méridiens, anneaux tous les 0,6 mm, en violet
    za = [-i * 0.6 * MM for i in range(0, 70)]
    pa = grille('fil_aig', [(R_A, z) for z in za], 12, violet, 0.012 * MM, None)
    crayon_suivi = vide; vide.location = (0, 0, FIN_GAP)
    def pose_fil(t):
        vide.location = (0, 0, FIN_GAP)
    sc.render.film_transparent = False
    regle(e, use_bloom=True, bloom_intensity=0.06, bloom_threshold=0.8)

os.makedirs(OUT, exist_ok=True)
sc.render.image_settings.file_format = 'PNG'
STEP = int(os.environ.get('PAS', '1'))
for f in range(F0, F1 + 1, STEP):
    p = os.path.join(OUT, f'{f:04d}.png')
    if os.path.exists(p): continue
    sc.frame_set(f); pose(f)
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    print('IMG', f, flush=True)

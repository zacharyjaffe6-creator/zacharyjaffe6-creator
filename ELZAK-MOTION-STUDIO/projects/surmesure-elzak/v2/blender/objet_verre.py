# surmesure-elzak V2 — objet héros en verre (Blender 4.2, Cycles CPU).
# Module autonome piloté par un fichier de réglages JSON (direction, caméra, rendu, plage d'images) :
#   blender -b --python objet_verre.py -- <reglages.json>
# Objet : bloc de verre épais aux bords arrondis (géométrie réelle : contour arrondi + chanfrein arrondi), l'écran ELZAK flotte DANS le verre
# (émissif, net). Les fonctions changent par un fondu « liquide » (masque de bruit animé + liseré violet + ondulation de réfraction),
# pendant que le bloc change de proportions (clés de forme qui déplacent les moitiés : les coins restent ronds).
# Sortie : PNG (fond studio) ou RGBA (fond transparent + ombre sur « shadow catcher ») pour l'intégration Remotion.
import bpy, bmesh, json, math, os, sys
from mathutils import Vector

ARGS = json.load(open(sys.argv[sys.argv.index('--') + 1]))
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(os.path.join(ICI, '../../../..'))          # ELZAK-MOTION-STUDIO
UI = os.path.join(RAC, 'lab/public/surmesure-elzak/ui')
G = lambda k, d: ARGS.get(k, d)

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)

# ── scène ──
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = G('samples', 96); sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 16; sc.cycles.transmission_bounces = 16; sc.cycles.glossy_bounces = 8; sc.cycles.transparent_max_bounces = 16
sc.cycles.caustics_reflective = True; sc.cycles.caustics_refractive = G('caustiques', True); sc.cycles.blur_glossy = 0.5
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.render.resolution_x, sc.render.resolution_y = G('res', [1920, 1080]); sc.render.resolution_percentage = G('pct', 50)
sc.render.fps = 30; sc.frame_start, sc.frame_end = G('images', [1, 120])
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = G('look', 'AgX - Medium High Contrast')
sc.render.film_transparent = G('transparent', False)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if G('transparent', False) else 'RGB'
sc.render.use_motion_blur = G('flou_mouvement', True); sc.render.motion_blur_shutter = 0.5

D = G('direction', {})
W, H, P, R = 3.2, 2.0, G('epaisseur', 0.30), 0.26          # largeur, hauteur, épaisseur, rayon des coins (unités ≈ décimètres)

# ── géométrie : contour arrondi extrudé + chanfrein arrondi des arêtes avant/arrière ──
def bloc(nom, w, h, p, r, chanfrein=0.06):
    bm = bmesh.new(); pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(17):
            a = math.radians(a0 + 90 * k / 16); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    vs = [bm.verts.new((x, y, -p / 2)) for x, y in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.z += p
    bm.normal_update()
    bord = [e for e in bm.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.z) + abs(e.link_faces[1].normal.z) > 0.9
            and min(abs(e.link_faces[0].normal.z), abs(e.link_faces[1].normal.z)) < 0.1]
    bmesh.ops.bevel(bm, geom=bord, offset=chanfrein, segments=8, profile=0.5, affect='EDGES')
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o)
    for pg in me.polygons: pg.use_smooth = True
    o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o

verre = bloc('EZ_Verre', W, H, P, R)
# clés de forme : proportions par fonction (les moitiés glissent → coins intacts)
FORMES = G('formes', [[0, 0], [-0.35, 0.18], [0.25, -0.1]])
verre.shape_key_add(name='base')
for i, (dx, dy) in enumerate(FORMES[1:], 1):
    k = verre.shape_key_add(name=f'f{i}')
    for v, kv in zip(verre.data.vertices, k.data):
        kv.co.x = v.co.x + (dx / 2 if v.co.x > 0 else -dx / 2); kv.co.y = v.co.y + (dy / 2 if v.co.y > 0 else -dy / 2)

# ── matériau verre physique : transmission, IOR 1,5, dispersion, rugosité infime, ondulation pendant les transitions ──
def noeud(nt, t, loc, **kw):
    n = nt.nodes.new(t); n.location = loc
    for k, v in kw.items(): setattr(n, k, v)
    return n
mv = bpy.data.materials.new('EZ_VerrePhysique'); mv.use_nodes = True; nt = mv.node_tree; nt.nodes.clear()
out = noeud(nt, 'ShaderNodeOutputMaterial', (900, 0)); bsdf = noeud(nt, 'ShaderNodeBsdfPrincipled', (600, 0))
bsdf.inputs['Base Color'].default_value = srgb(D.get('teinte_verre', '#F4F3FF'))
bsdf.inputs['Transmission Weight'].default_value = 1.0; bsdf.inputs['Roughness'].default_value = D.get('rugosite', 0.015)
bsdf.inputs['IOR'].default_value = 1.5
if 'Dispersion' in bsdf.inputs: bsdf.inputs['Dispersion'].default_value = D.get('dispersion', 0.25)
bsdf.inputs['Coat Weight'].default_value = 0.2
nt.links.new(bsdf.outputs[0], out.inputs[0])
# valeur animée « onde » (0 → 1 → 0 pendant chaque transition) → relief de bruit sur la normale = la réfraction ondule
coord = noeud(nt, 'ShaderNodeTexCoord', (-600, -300)); bruit = noeud(nt, 'ShaderNodeTexNoise', (-400, -300))
bruit.inputs['Scale'].default_value = 3.0; bruit.inputs['Detail'].default_value = 4
nt.links.new(coord.outputs['Object'], bruit.inputs['Vector'])
onde = noeud(nt, 'ShaderNodeValue', (-400, -520)); onde.name = 'onde'; onde.label = 'onde'
relief = noeud(nt, 'ShaderNodeBump', (300, -300)); relief.inputs['Distance'].default_value = 0.02
mul = noeud(nt, 'ShaderNodeMath', (100, -400), operation='MULTIPLY')
nt.links.new(onde.outputs[0], mul.inputs[0]); mul.inputs[1].default_value = D.get('onde_force', 0.3)
nt.links.new(mul.outputs[0], relief.inputs['Strength']); nt.links.new(bruit.outputs['Fac'], relief.inputs['Height'])
nt.links.new(relief.outputs[0], bsdf.inputs['Normal'])
verre.data.materials.append(mv)

# ── écran ELZAK dans le verre : 3 écrans enchaînés par fondu liquide (masque = dégradé + bruit, liseré violet au front) ──
ECRANS = G('ecrans', ['relances', 'planning', 'tableau'])
ecran = bpy.data.objects.new('EZ_Ecran', bpy.data.meshes.new('ecran'))
sc.collection.objects.link(ecran)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1.0); bm.to_mesh(ecran.data); bm.free()
ecran.data.uv_layers.new(name='UV')
for poly in ecran.data.polygons:
    for li in poly.loop_indices:
        vi = ecran.data.loops[li].vertex_index; co = ecran.data.vertices[vi].co
        ecran.data.uv_layers['UV'].data[li].uv = ((co.x + 1) / 2, (co.y + 1) / 2)
EW, EH = W - 0.36, (W - 0.36) * 1000 / 1600
ecran.scale = (EW / 2, EH / 2, 1); ecran.location = (0, 0, P * 0.12); ecran.parent = verre
me_ = bpy.data.materials.new('EZ_EcranELZAK'); me_.use_nodes = True; et = me_.node_tree; et.nodes.clear()
eo = noeud(et, 'ShaderNodeOutputMaterial', (1400, 0)); uv = noeud(et, 'ShaderNodeUVMap', (-900, 0)); uv.uv_map = 'UV'
imgs = []
for i, e in enumerate(ECRANS):
    t = noeud(et, 'ShaderNodeTexImage', (-600, 300 - i * 300)); t.image = bpy.data.images.load(os.path.join(UI, e + '.png')); t.interpolation = 'Cubic'
    et.links.new(uv.outputs[0], t.inputs['Vector']); imgs.append(t)
sep = noeud(et, 'ShaderNodeSeparateXYZ', (-600, -700)); et.links.new(uv.outputs[0], sep.inputs[0])
ebr = noeud(et, 'ShaderNodeTexNoise', (-600, -950)); ebr.inputs['Scale'].default_value = 4.0; ebr.inputs['Detail'].default_value = 6
et.links.new(uv.outputs[0], ebr.inputs['Vector'])
coul = imgs[0].outputs['Color']; liseres = []
for i in range(1, len(ECRANS)):
    p = noeud(et, 'ShaderNodeValue', (-300, -700 - i * 200)); p.name = f'p{i}'; p.label = f'p{i}'
    # front = x + 0,35·bruit − (p·1,7 − 0,35) ; masque = lissage du front
    a = noeud(et, 'ShaderNodeMath', (-100, -700 - i * 200), operation='MULTIPLY_ADD'); a.inputs[1].default_value = 0.35
    et.links.new(ebr.outputs['Fac'], a.inputs[0]); et.links.new(sep.outputs['X'], a.inputs[2])
    pp = noeud(et, 'ShaderNodeMath', (-100, -800 - i * 200), operation='MULTIPLY_ADD'); pp.inputs[1].default_value = 1.9; pp.inputs[2].default_value = -0.35
    et.links.new(p.outputs[0], pp.inputs[0])
    d = noeud(et, 'ShaderNodeMath', (100, -700 - i * 200), operation='SUBTRACT'); et.links.new(pp.outputs[0], d.inputs[0]); et.links.new(a.outputs[0], d.inputs[1])
    m = noeud(et, 'ShaderNodeMapRange', (300, -700 - i * 200)); m.inputs['From Min'].default_value = -0.02; m.inputs['From Max'].default_value = 0.02
    m.interpolation_type = 'SMOOTHSTEP'; et.links.new(d.outputs[0], m.inputs['Value'])
    # liseré : bande étroite autour du front
    l = noeud(et, 'ShaderNodeMapRange', (300, -900 - i * 200)); l.inputs['From Min'].default_value = 0.0; l.inputs['From Max'].default_value = 0.035
    l.inputs['To Min'].default_value = 1.0; l.inputs['To Max'].default_value = 0.0
    ab = noeud(et, 'ShaderNodeMath', (100, -900 - i * 200), operation='ABSOLUTE'); et.links.new(d.outputs[0], ab.inputs[0]); et.links.new(ab.outputs[0], l.inputs['Value'])
    mx = noeud(et, 'ShaderNodeMix', (600, 300 - i * 200)); mx.data_type = 'RGBA'
    et.links.new(m.outputs[0], mx.inputs['Factor']); et.links.new(coul, mx.inputs[6]); et.links.new(imgs[i].outputs['Color'], mx.inputs[7])
    coul = mx.outputs[2]; liseres.append(l.outputs[0])
lis = liseres[0]
for x in liseres[1:]:
    mxx = noeud(et, 'ShaderNodeMath', (700, -600), operation='MAXIMUM'); et.links.new(lis, mxx.inputs[0]); et.links.new(x, mxx.inputs[1]); lis = mxx.outputs[0]
viol = noeud(et, 'ShaderNodeMix', (900, 100)); viol.data_type = 'RGBA'; viol.inputs[7].default_value = srgb('#8C80FF')
et.links.new(lis, viol.inputs['Factor']); et.links.new(coul, viol.inputs[6])
em = noeud(et, 'ShaderNodeEmission', (1100, 100)); em.inputs['Strength'].default_value = D.get('ecran_force', 1.6)
et.links.new(viol.outputs[2], em.inputs['Color'])
# coins arrondis de l'écran (SDF de rectangle arrondi en UV) → transparent hors de l'écran
cx = noeud(et, 'ShaderNodeVectorMath', (-300, -1300), operation='SUBTRACT'); cx.inputs[1].default_value = (0.5, 0.5, 0)
et.links.new(uv.outputs[0], cx.inputs[0])
sc2 = noeud(et, 'ShaderNodeVectorMath', (-150, -1300), operation='MULTIPLY'); sc2.inputs[1].default_value = (1.6, 1.0, 0)
et.links.new(cx.outputs[0], sc2.inputs[0])
ab2 = noeud(et, 'ShaderNodeVectorMath', (0, -1300), operation='ABSOLUTE'); et.links.new(sc2.outputs[0], ab2.inputs[0])
sb = noeud(et, 'ShaderNodeVectorMath', (150, -1300), operation='SUBTRACT'); sb.inputs[1].default_value = (0.8 - 0.05, 0.5 - 0.05, 0)
et.links.new(ab2.outputs[0], sb.inputs[0])
mxv = noeud(et, 'ShaderNodeVectorMath', (300, -1300), operation='MAXIMUM'); mxv.inputs[1].default_value = (0, 0, 0)
et.links.new(sb.outputs[0], mxv.inputs[0])
ln = noeud(et, 'ShaderNodeVectorMath', (450, -1300), operation='LENGTH'); et.links.new(mxv.outputs[0], ln.inputs[0])
cm = noeud(et, 'ShaderNodeMath', (600, -1300), operation='LESS_THAN'); cm.inputs[1].default_value = 0.05; et.links.new(ln.outputs['Value'], cm.inputs[0])
tr = noeud(et, 'ShaderNodeBsdfTransparent', (1100, -100)); ms = noeud(et, 'ShaderNodeMixShader', (1250, 0))
et.links.new(cm.outputs[0], ms.inputs[0]); et.links.new(tr.outputs[0], ms.inputs[1]); et.links.new(em.outputs[0], ms.inputs[2])
et.links.new(ms.outputs[0], eo.inputs[0])
ecran.data.materials.append(me_)
ecran.visible_shadow = False

# ── studio : cyclorama (sol courbé vers le mur), lumières douces + bandes de contour, HDRI pour les reflets ──
def cyclo(couleur, rug):
    bm = bmesh.new(); prof = [(-0, 12, 0)]
    prof = [(y, 0.0) for y in (-12, -2, 2)] + [(2 + 2.5 * math.sin(math.radians(a)), 2.5 - 2.5 * math.cos(math.radians(a))) for a in range(10, 91, 10)] + [(4.5, 9)]
    rows = []
    for x in (-14, 14):
        rows.append([bm.verts.new((x, y, z)) for y, z in prof])
    for i in range(len(prof) - 1):
        bm.faces.new((rows[0][i], rows[1][i], rows[1][i + 1], rows[0][i + 1]))
    me = bpy.data.meshes.new('cyclo'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('EZ_Cyclo', me); sc.collection.objects.link(o)
    for pg in me.polygons: pg.use_smooth = True
    o.location = (0, 0, -1.55)
    m = bpy.data.materials.new('EZ_Fond'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(couleur); b.inputs['Roughness'].default_value = rug
    o.data.materials.append(m)
    if G('transparent', False): o.is_shadow_catcher = True
    return o
cyclo(D.get('fond', '#0E0E14'), D.get('fond_rugosite', 0.35))

def zone(nom, loc, puissance, taille, couleur='#FFFFFF', cible=(0, 0, 0), sx=None, forme='RECTANGLE'):
    l = bpy.data.lights.new(nom, 'AREA'); l.energy = puissance; l.color = srgb(couleur)[:3]; l.shape = forme
    l.size = taille; l.size_y = sx if sx else taille; l.spread = math.radians(D.get('etalement', 180))
    o = bpy.data.objects.new(nom, l); sc.collection.objects.link(o); o.location = loc
    d = Vector(cible) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return o
k = D.get('lumiere', 1.0)
zone('cle', (-3.2, -3.4, 4.0), 900 * k, 3.2, D.get('cle_couleur', '#FFF6EC'))                  # grande boîte à lumière haut-gauche
zone('contour_g', (-4.2, 1.6, 0.4), 420 * k, 0.18, '#FFFFFF', sx=4.5)                            # bandes fines derrière → liserés sur les chanfreins
zone('contour_d', (4.2, 1.6, 0.4), 420 * k, 0.18, D.get('contour_couleur', '#B9B0FF'), sx=4.5)
zone('bande_haut', (0, -2.0, 4.8), 260 * k, 0.25, '#FFFFFF', sx=5.0)                             # ligne de reflet sur la face avant
zone('remplissage', (2.5, -5.0, 0.6), 60 * k, 4.0, '#E8E6FF')
w = sc.world = bpy.data.worlds.new('monde'); w.use_nodes = True; wt = w.node_tree
bg = wt.nodes['Background']; env = wt.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(RAC, 'assets/hdri/studio_small_09_1k.hdr'))
wt.links.new(env.outputs[0], bg.inputs[0]); bg.inputs['Strength'].default_value = D.get('hdri', 0.25)

# ── caméra : 85 mm, profondeur de champ (mise au point sur la face avant), légère dérive ──
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = G('focale', 85); cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = G('fstop', 2.0)
cam.data.dof.aperture_blades = 7
cible = bpy.data.objects.new('cible', None); sc.collection.objects.link(cible)
cam.data.dof.focus_object = cible
tc = cam.constraints.new('TRACK_TO'); tc.target = cible; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'

# ── animation ──
pivot = bpy.data.objects.new('EZ_Pivot', None); sc.collection.objects.link(pivot)
verre.parent = pivot; verre.rotation_euler = (math.radians(90), 0, 0)
pivot.rotation_mode = 'XYZ'
def cle(o, attr, f, v):
    setattr(o, attr, v); o.keyframe_insert(attr, frame=f)
CAM = G('camera', [[1, [1.6, -9.6, 1.6]], [120, [0.6, -8.4, 1.1]]])
for f, loc in CAM: cle(cam, 'location', f, loc)
ROT = G('rotation', [[1, [10, 0, 26]], [120, [4, -2, 8]]])   # degrés : (tangage, roulis, lacet) du pivot
for f, r in ROT: cle(pivot, 'rotation_euler', f, [math.radians(x) for x in r])
for f, z in G('hauteur', [[1, 0.0], [120, 0.12]]): cle(pivot, 'location', f, (0, 0, z))
nd = me_.node_tree.nodes; on = mv.node_tree.nodes['onde']
TR = G('transitions', [[30, 62], [72, 104]])     # images début/fin de chaque fondu liquide
for i, (a, b) in enumerate(TR, 1):
    p = nd[f'p{i}'].outputs[0]
    p.default_value = 0; p.keyframe_insert('default_value', frame=a); p.default_value = 1; p.keyframe_insert('default_value', frame=b)
    on.outputs[0].default_value = 0; on.outputs[0].keyframe_insert('default_value', frame=a - 2)
    on.outputs[0].default_value = 1; on.outputs[0].keyframe_insert('default_value', frame=(a + b) // 2)
    on.outputs[0].default_value = 0; on.outputs[0].keyframe_insert('default_value', frame=b + 2)
    if i < len(FORMES):
        kb = verre.data.shape_keys.key_blocks[f'f{i}']
        kb.value = 0; kb.keyframe_insert('value', frame=a)
        kb.value = 1; kb.keyframe_insert('value', frame=b)
        if i > 1:
            kp = verre.data.shape_keys.key_blocks[f'f{i - 1}']; kp.value = 1; kp.keyframe_insert('value', frame=a); kp.value = 0; kp.keyframe_insert('value', frame=b)
# courbes : sortie douce partout (jamais linéaire)
for o in (cam, pivot, verre.data.shape_keys, me_.node_tree, mv.node_tree):
    ad = o.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'; kp.easing = 'AUTO'; kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
cible.parent = pivot; cible.location = (0, -P / 2, 0)

# ── rendu ──
sortie = os.path.join(RAC, G('sortie', 'renders/surmesure-elzak/tests/x_'))
os.makedirs(os.path.dirname(sortie), exist_ok=True)
sc.render.filepath = sortie
if G('fixes', None):
    for f in G('fixes', []):
        sc.frame_set(f); sc.render.filepath = f'{sortie}{f:04d}.png'; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
if G('sauver_blend', False): bpy.ops.wm.save_as_mainfile(filepath=sortie + 'scene.blend')

# Module commun (importable) : scène Cycles, boîte arrondie, verre physique, studio, caméra, courbes, rendu.
# Chaque objet (objet_tuiles.py, plus tard tablette, robot…) s'appuie dessus ; tout est piloté par un JSON de réglages.
import bpy, bmesh, json, math, os, sys
from mathutils import Vector

RAC = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))   # ELZAK-MOTION-STUDIO

def reglages():
    return json.load(open(sys.argv[sys.argv.index('--') + 1]))

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)

def scene(A):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; c = sc.cycles
    sc.render.engine = 'CYCLES'; c.device = 'CPU'; c.samples = A.get('samples', 64)
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.adaptive_threshold = A.get('seuil', 0.02)
    c.max_bounces = A.get('rebonds', 9); c.transmission_bounces = A.get('rebonds', 9); c.glossy_bounces = 4; c.diffuse_bounces = 1
    c.caustics_reflective = False; c.caustics_refractive = False; c.transparent_max_bounces = 24; c.blur_glossy = 0.5
    c.sample_clamp_indirect = 8.0
    sc.render.resolution_x, sc.render.resolution_y = A.get('res', [1920, 1080]); sc.render.resolution_percentage = A.get('pct', 100)
    sc.render.fps = 30; sc.frame_start, sc.frame_end = A.get('images', [1, 150]); sc.frame_step = A.get('pas', 1)
    sc.view_settings.view_transform = A.get('vue', 'Khronos PBR Neutral'); sc.view_settings.look = A.get('look', 'None')   # couleurs de marque exactes
    sc.view_settings.exposure = A.get('exposition', 0.0)
    tr = A.get('transparent', False); sc.render.film_transparent = tr
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if tr else 'RGB'
    sc.render.use_motion_blur = A.get('flou_mouvement', True); sc.render.motion_blur_shutter = 0.5
    sc.render.use_persistent_data = True
    return sc

def boite(nom, w, h, p, r, chanfrein, seg_coin=10, seg_ch=5):
    """Boîte aux coins arrondis (rayon r) et arêtes adoucies ; centrée, épaisseur selon Z."""
    bm = bmesh.new(); pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg_coin + 1):
            a = math.radians(a0 + 90 * k / seg_coin); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    f = bm.faces.new([bm.verts.new((x, y, -p / 2)) for x, y in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.z += p
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    bord = [e for e in bm.edges if len(e.link_faces) == 2 and abs(abs(e.link_faces[0].normal.z) - abs(e.link_faces[1].normal.z)) > 0.9]
    bmesh.ops.bevel(bm, geom=bord, offset=chanfrein, segments=seg_ch, profile=0.5, affect='EDGES')
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    for pg in me.polygons: pg.use_smooth = True
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o

def cle_taille(o, nom, w0, h0, w, h):
    """Clé de forme qui change la taille sans déformer les coins (les moitiés glissent)."""
    if not o.data.shape_keys: o.shape_key_add(name='base')
    k = o.shape_key_add(name=nom)
    for v, kv in zip(o.data.vertices, k.data):
        kv.co = v.co.copy(); kv.co.x += (w - w0) / 2 * (1 if v.co.x > 0 else -1); kv.co.y += (h - h0) / 2 * (1 if v.co.y > 0 else -1)
    return k

def goutte(nom, w, h, p, rx, rz, rho, n=17):
    """Bloc aux bords ronds ET sphère dans le même maillage : chaque point = rayon × normale, puis les huitièmes de sphère s'écartent.
    La clé de forme « goutte » (0 → 1) va donc du bloc à la sphère de verre sans couture ni déformation des coins."""
    bm = bmesh.new(); g = [math.tan((2 * i / n - 1) * math.pi / 4) for i in range(n + 1)]          # n impair : aucun point sur les axes
    for ax in range(3):
        for sg in (-1, 1):
            q = [[None] * (n + 1) for _ in g]
            for i, a in enumerate(g):
                for j, b in enumerate(g):
                    c = [0, 0, 0]; c[ax] = sg; c[(ax + 1) % 3] = a; c[(ax + 2) % 3] = b; q[i][j] = bm.verts.new(Vector(c).normalized())
            for i in range(n):
                for j in range(n):
                    f = (q[i][j], q[i + 1][j], q[i + 1][j + 1], q[i][j + 1]); bm.faces.new(f if sg > 0 else f[::-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); N = [v.co.copy() for v in me.vertices]
    sg = lambda x: 1 if x > 0 else -1
    for v, k in zip(me.vertices, N): v.co = (rx * k.x + sg(k.x) * (w / 2 - rx), rx * k.y + sg(k.y) * (h / 2 - rx), rz * k.z + sg(k.z) * (p / 2 - rz))
    for pg in me.polygons: pg.use_smooth = True
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); o.modifiers.new('wn', 'WEIGHTED_NORMAL')
    o.shape_key_add(name='base'); kg = o.shape_key_add(name='goutte')
    for k, kv in zip(N, kg.data): kv.co = k * rho
    return o, kg

def verre(nom, teinte='#F4F3FF', rugosite=0.03, ior=1.47, dispersion=0.0, emission=None, force=0.0, coat=0.0, grain=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(teinte); b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['Roughness'].default_value = rugosite; b.inputs['IOR'].default_value = ior; b.inputs['Coat Weight'].default_value = coat
    if 'Dispersion' in b.inputs: b.inputs['Dispersion'].default_value = dispersion
    if emission: b.inputs['Emission Color'].default_value = srgb(emission); b.inputs['Emission Strength'].default_value = force
    if grain:                                                      # verre dépoli : micro-relief procédural
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 220; n.inputs['Detail'].default_value = 2
        c = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = grain; bp.inputs['Distance'].default_value = 0.002
        nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    lp = nt.nodes.new('ShaderNodeLightPath'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
    tr.inputs[0].default_value = tuple(0.62 * x for x in srgb(teinte)[:3]) + (1,); out = nt.nodes['Material Output']
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    return m

def decalque(nom, images, force=1.4):
    """Matériau « texte lumineux dans le verre » : émission × alpha du PNG. Plusieurs images → interrupteurs animables s1, s2… (0/1)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'UV'; col = alp = None
    for i, chemin in enumerate(images):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(chemin, check_existing=True); t.extension = 'CLIP'
        t.interpolation = 'Cubic'; nt.links.new(uv.outputs[0], t.inputs['Vector'])
        if col is None: col, alp = t.outputs['Color'], t.outputs['Alpha']; continue
        v = nt.nodes.new('ShaderNodeValue'); v.name = f's{i}'; v.outputs[0].default_value = 0
        mc = nt.nodes.new('ShaderNodeMix'); mc.data_type = 'RGBA'; ma = nt.nodes.new('ShaderNodeMix')
        nt.links.new(v.outputs[0], mc.inputs['Factor']); nt.links.new(v.outputs[0], ma.inputs['Factor'])
        nt.links.new(col, mc.inputs[6]); nt.links.new(t.outputs['Color'], mc.inputs[7]); nt.links.new(alp, ma.inputs[2]); nt.links.new(t.outputs['Alpha'], ma.inputs[3])
        col, alp = mc.outputs[2], ma.outputs[0]
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = force; nt.links.new(col, e.inputs['Color'])
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    g = nt.nodes.new('ShaderNodeNewGeometry'); av = nt.nodes.new('ShaderNodeMath'); av.operation = 'SUBTRACT'
    op = nt.nodes.new('ShaderNodeValue'); op.name = 'opacite'; op.outputs[0].default_value = 1; nt.links.new(op.outputs[0], av.inputs[0]); av.use_clamp = True
    nt.links.new(g.outputs['Backfacing'], av.inputs[1]); ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'
    nt.links.new(av.outputs[0], ml.inputs[0]); nt.links.new(alp, ml.inputs[1]); alp = ml.outputs[0]          # invisible de dos
    nt.links.new(alp, mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    return m

def plan(nom, w, h):
    me = bpy.data.meshes.new(nom); me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UV')
    for li, c in zip(range(4), ((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[li].uv = c
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); o.scale = (w, h, 1); o.visible_shadow = False
    return o

def cyclo(couleur, rug, z, catcher=False):
    prof = [(y, 0.0) for y in (-14, -2, 3)] + [(3 + 3 * math.sin(math.radians(a)), 3 - 3 * math.cos(math.radians(a))) for a in range(6, 91, 6)] + [(6, 14)]
    me = bpy.data.meshes.new('cyclo'); vs = [(x, y, zz) for x in (-20, 20) for y, zz in prof]; n = len(prof)
    me.from_pydata(vs, [], [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)])
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('EZ_Cyclo', me); bpy.context.scene.collection.objects.link(o); o.location.z = z
    m = bpy.data.materials.new('EZ_Fond'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(couleur); b.inputs['Roughness'].default_value = rug; me.materials.append(m)
    o.is_shadow_catcher = catcher
    return o

def zone(nom, loc, puissance, w, h=None, couleur='#FFFFFF', cible=(0, 0, 0)):
    l = bpy.data.lights.new(nom, 'AREA'); l.energy = puissance; l.color = srgb(couleur)[:3]; l.shape = 'RECTANGLE'; l.size = w; l.size_y = h or w
    o = bpy.data.objects.new(nom, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(cible) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def exclure(lumiere, objets):
    """Light linking : cette lumière n'éclaire pas ces objets (ex. la boîte à lumière ne salit pas le fond)."""
    col = bpy.data.collections.new('sans_' + lumiere.name)
    for o in objets: col.objects.link(o)
    lumiere.light_linking.receiver_collection = col
    for c in col.collection_objects: c.light_linking.link_state = 'EXCLUDE'

def monde(force, hdri=True):
    w = bpy.context.scene.world = bpy.data.worlds.new('monde'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
    if hdri:
        e = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(RAC, 'assets/hdri/studio_small_09_1k.hdr'))
        w.node_tree.links.new(e.outputs[0], bg.inputs[0])
    bg.inputs['Strength'].default_value = force

def camera(focale, fstop, cible_parent=None, cible=(0, 0, 0)):
    sc = bpy.context.scene; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = focale; d = cam.data.dof; d.use_dof = True; d.aperture_fstop = fstop; d.aperture_blades = 9
    c = bpy.data.objects.new('cible', None); sc.collection.objects.link(c); c.parent = cible_parent; c.location = cible; d.focus_object = c
    t = cam.constraints.new('TRACK_TO'); t.target = c; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    return cam, c

def cle(o, attr, f, v, interp='BEZIER', idx=-1):
    if idx >= 0: getattr(o, attr)[idx] = v
    else: setattr(o, attr, v)
    o.keyframe_insert(attr, frame=f, index=idx)
    if interp != 'BEZIER':
        ident = o.id_data; chemin = attr if ident == o else o.path_from_id(attr)
        for fc in ident.animation_data.action.fcurves:
            if fc.data_path == chemin:
                for kp in fc.keyframe_points:
                    if abs(kp.co.x - f) < 0.01: kp.interpolation = interp

def courbes(objets, sortie_longue=0.75, depart=0.18):
    """Aucune courbe linéaire : départ franc, longue décélération (poignées asymétriques) comme les gestes mesurés sur les références."""
    for o in objets:
        ad = getattr(o, 'animation_data', None)
        if not (ad and ad.action): continue
        for fc in ad.action.fcurves:
            ks = fc.keyframe_points
            for a, b in zip(ks, ks[1:]):
                if a.interpolation == 'CONSTANT': continue
                a.interpolation = 'BEZIER'; a.handle_right_type = b.handle_left_type = 'FREE'
                dx = b.co.x - a.co.x
                a.handle_right = (a.co.x + dx * depart, a.co.y); b.handle_left = (b.co.x - dx * sortie_longue, b.co.y)

def rendre(A):
    sc = bpy.context.scene; s = os.path.join(RAC, A['sortie']); os.makedirs(os.path.dirname(s), exist_ok=True)
    if A.get('sauver_blend'): bpy.ops.wm.save_as_mainfile(filepath=s + 'scene.blend')
    if A.get('fixes'):
        for f in A['fixes']: sc.frame_set(f); sc.render.filepath = f'{s}{f:04d}.png'; bpy.ops.render.render(write_still=True)
    else: sc.render.use_overwrite = False; sc.render.filepath = s; bpy.ops.render.render(animation=True)

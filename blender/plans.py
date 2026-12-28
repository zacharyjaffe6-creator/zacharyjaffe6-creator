"""Plans animés « Suisse ». Usage :
xvfb-run -a blender -b --factory-startup -P plans.py -- <plan> <res%> [frames]
  frames : 'all' (défaut, reprend là où le rendu s'est arrêté) ou une liste '1,40,75' pour des images de contrôle.
Sortie : work/suisse/rendu/<res>/<plan>/####.png
"""
import bpy, sys, math, random
from mathutils import Vector
sys.path.insert(0, '/home/user/zacharyjaffe6-creator/blender')
from lib import *

args = sys.argv[sys.argv.index('--') + 1:]
PLAN, RES = args[0], int(args[1])
FRAMES = args[2] if len(args) > 2 else 'all'

DUREES = {'alpes': 90, 'vigne': 75, 'rouages': 60, 'croix': 63, 'sion': 120, 'bulle': 108, 'coffre': 96}


def cle(o, attr, f, val, interp='BEZIER'):
    setattr(o, attr, val)
    o.keyframe_insert(attr, frame=f)
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            if fc.data_path == attr:
                for k in fc.keyframe_points:
                    if k.co.x == f:
                        k.interpolation = interp


def lineaire(o):
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = 'LINEAR'


def flou_mouvement():
    e = bpy.context.scene.eevee
    e.use_motion_blur = True; e.motion_blur_shutter = 0.5; e.motion_blur_steps = 1


def suivre(c, cible):
    bpy.ops.object.empty_add(location=cible); e = bpy.context.object
    t = c.constraints.new('TRACK_TO'); t.target = e; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    return e


def relief(pics, taille=60, sub=360, graine=0):
    import mathutils.noise as nz
    m = bpy.data.materials.new('alpes'); m.use_nodes = True; nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.6
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.62; ramp.color_ramp.elements[0].color = (0.10, 0.08, 0.08, 1)
    ramp.color_ramp.elements[1].position = 0.78; ramp.color_ramp.elements[1].color = (0.93, 0.94, 0.97, 1)
    nt.links.new(geo.outputs['Normal'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bsdf.inputs['Base Color'])
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=sub, y_subdivisions=sub, size=taille)
    t = bpy.context.object
    for v in t.data.vertices:
        x, y = v.co.x, v.co.y
        h = 0
        for px, py, A, R in pics:
            d = math.hypot(x - px, y - py) / R
            h = max(h, A * max(0, 1 - d) ** 1.25)
        r = nz.ridged_multi_fractal(Vector((x * 0.18 + graine, y * 0.18, 0)), 1.0, 2.1, 6, 0.9, 2.2)
        v.co.z = h * (0.6 + 0.32 * r) + 0.35 * nz.noise(Vector((x * 0.4, y * 0.4, 1 + graine)))
    for p in t.data.polygons: p.use_smooth = True
    return donner(t, m)


def brume(dens=0.006):
    w = bpy.context.scene.world; wn = w.node_tree
    vol = wn.nodes.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (0.95, 0.35, 0.3, 1); vol.inputs['Density'].default_value = dens
    wn.links.new(vol.outputs[0], wn.nodes['World Output'].inputs['Volume'])
    bpy.context.scene.eevee.volumetric_end = 120


PICS = [(0, 8, 8.5, 6.5), (-9, 14, 6.5, 7), (8, 13, 7, 6.5), (-15, 4, 4.5, 6), (14, 3, 4.8, 6), (3, 22, 7.5, 9), (-5, -3, 2.8, 5), (6, -5, 2.4, 5), (-13, 20, 7, 8), (15, 19, 6, 8)]


def alpes():
    sc = reset(fond=(0.62, 0.03, 0.025, 1), res=RES, fin=DUREES['alpes'])
    relief(PICS); brume()
    s = lumiere((-14, 2, 5), 5, 1, (1, 0.9, 0.8), (0, 6, 0), 'SUN'); s.data.angle = math.radians(3)
    c = camera((0, -24, 5.2), (0, 8, 4.0), focale=38, dof=11)
    cle(c, 'location', 1, Vector((0, -24, 5.2))); cle(c, 'location', 90, Vector((0.6, -18.5, 6.6)))
    lineaire(c)
    # cible qui monte doucement (la caméra « lève les yeux »)
    bpy.ops.object.empty_add(location=(0, 8, 3.6)); cib = bpy.context.object
    cle(cib, 'location', 1, Vector((0, 8, 3.6))); cle(cib, 'location', 90, Vector((0.3, 8, 4.6))); lineaire(cib)
    tc = c.constraints.new('TRACK_TO'); tc.target = cib; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
    c.data.dof.focus_object = cib


def vigne():
    sc = reset(fond=(0.62, 0.03, 0.025, 1), res=RES, fin=DUREES['vigne'])
    brume(0.01)
    pierre = mat('pierre', (0.55, 0.5, 0.46, 1), rough=0.9)
    terre = mat('terre', (0.32, 0.22, 0.17, 1), rough=0.95)
    feuille = mat('feuille', (0.16, 0.32, 0.08, 1), rough=0.6)
    bois = mat('bois', (0.25, 0.16, 0.1, 1), rough=0.8)
    raisin = mat('raisin', (0.09, 0.012, 0.035, 1), rough=0.22, coat=0.9)
    random.seed(7)
    # Terrasses : murs de pierre sèche en escalier + rangs de ceps
    for k in range(8):
        y = k * 2.2; z = k * 1.1
        boite((30, 0.5, 1.1), (0, y, z + 0.55 - 1.1), pierre, 0.08)
        boite((30, 1.7, 0.2), (0, y + 1.1, z - 0.1), terre, 0.05)
        for i in range(-13, 14):
            x = i * 1.1 + random.uniform(-0.1, 0.1)
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.035, depth=0.75, location=(x, y + 1.1, z + 0.3))
            donner(bpy.context.object, bois)
        # rang de vigne palissé : haie basse continue le long de la terrasse
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y + 1.1, z + 0.62))
        o = bpy.context.object; o.scale = (29, 0.5, 0.6); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        o.modifiers.new('sub', 'SUBSURF').levels = 4
        tx = bpy.data.textures.new(f'f{k}', 'CLOUDS'); tx.noise_scale = 0.12; tx.noise_depth = 4
        dm = o.modifiers.new('feuillage', 'DISPLACE'); dm.texture = tx; dm.strength = 0.5
        donner(o, feuille)
        for p in o.data.polygons: p.use_smooth = True
    # Grappe en gros plan
    bpy.ops.object.empty_add(location=(0.9, -3.4, 2.9)); g = bpy.context.object
    for i in range(70):
        t = i / 70
        r = 0.42 * (1 - t) + 0.06
        a = i * 2.4
        z = -t * 1.35
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.13, location=(r * math.cos(a) + random.uniform(-0.05, 0.05), r * math.sin(a) + random.uniform(-0.05, 0.05), z))
        b = bpy.context.object; b.scale = (1, 1, 1.12); donner(b, raisin); b.parent = g
        for p in b.data.polygons: p.use_smooth = True
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.035, depth=0.6, location=(0, 0, 0.35)); st = bpy.context.object; donner(st, bois); st.parent = g
    cle(g, 'rotation_euler', 1, Vector((0, 0, -0.25))); cle(g, 'rotation_euler', 75, Vector((0.05, 0, 0.35)))
    s = lumiere((-10, -6, 9), 5, 1, (1, 0.92, 0.82), (0, 4, 0), 'SUN'); s.data.angle = math.radians(4)
    lumiere((4, -6, 3), 300, 3, (1, 0.8, 0.75), (1.2, -3.2, 2))
    c = camera((-0.4, -8.5, 2.6), (0.4, 2, 2.6), focale=45)
    c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 2.2; c.data.dof.focus_object = g
    cle(c, 'location', 1, Vector((-0.6, -8.8, 2.5))); cle(c, 'location', 75, Vector((0.2, -7.6, 2.9))); lineaire(c)


def rouages():
    sc = reset(fond=(0.05, 0.04, 0.04, 1), res=RES, fin=DUREES['rouages'])
    flou_mouvement()
    fond_studio(mat('fond', ROUGE_SOMBRE, rough=0.7))
    acier = mat('acier', (0.85, 0.85, 0.87, 1), rough=0.22, metal=1)
    laiton = mat('laiton', (0.95, 0.72, 0.42, 1), rough=0.38, metal=1)
    rouge = mat('rouge', ROUGE, rough=0.3, coat=0.6)
    specs = [(24, 1.6, (0, 0, 2.2), laiton, 0.42, 5), (14, 0.95, (2.62, -0.3, 2.2), acier, 0.26, 0), (10, 0.62, (-2.15, -0.15, 3.2), rouge, 0.18, 0)]
    N = DUREES['rouages']
    for dents, r, loc, m, r0, ray in specs:
        bpy.ops.object.empty_add(location=loc, rotation=(math.radians(72), 0, 0)); piv = bpy.context.object
        g = donner(engrenage(dents, r, 0.25, 0.16 if dents > 10 else 0.14, 0.3 if dents == 24 else 0.15, ray), m)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r0, depth=0.42); h = donner(biseau(bpy.context.object, 0.03), acier)
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r0 * 0.4, depth=0.5); h2 = donner(biseau(bpy.context.object, 0.02), rouge)
        for o in (g, h, h2):
            o.parent = piv; o.location = (0, 0, 0)
        # vitesse angulaire inversement proportionnelle au nombre de dents, sens alterné
        sens = 1 if dents == 24 else -1
        tours = 0.35 * 24 / dents
        cle(g, 'rotation_euler', 1, Vector((0, 0, 0))); cle(g, 'rotation_euler', N, Vector((0, 0, sens * tours * 2 * math.pi))); lineaire(g)
    lumiere((4, -5, 7), 900, 4)
    lumiere((-5, -2, 4), 400, 6, (1, 0.6, 0.55))
    lumiere((0, 4, 6), 600, 3)
    c = camera((0.2, -11.5, 4.6), (0.15, 0, 2.5), focale=50, dof=4)
    cle(c, 'location', 1, Vector((0.6, -12.2, 4.9))); cle(c, 'location', N, Vector((-0.2, -10.4, 4.3))); lineaire(c)


def briques_croix(rouge, blanc, gris, cx=0.0, seed=4):
    random.seed(seed)
    h = 0.32; out = []
    for z in range(15):
        y0 = 4.6 - z * h
        dans = 5 <= z <= 9
        x_min, x_max = (-2.4, 2.4) if dans else (-0.8, 0.8)
        x = x_min
        while x < x_max - 0.05:
            L = min(random.choice([0.3, 0.5, 0.7, 0.9, 1.2]), x_max - x)
            m = random.choice([rouge, rouge, rouge, gris]) if random.random() < 0.85 else blanc
            out.append((z, x + L / 2 + cx, y0, L, m))
            x += L
    return out


def croix():
    sc = reset(fond=CREME, res=RES, fin=DUREES['croix'])
    flou_mouvement()
    fond_studio(mat('fond', CREME, rough=0.8))
    rouge = mat('rouge', ROUGE, rough=0.32, coat=0.5); blanc = mat('blanc', BLANC, rough=0.4); gris = mat('gris', (0.35, 0.33, 0.34, 1), rough=0.4)
    br = briques_croix(rouge, blanc, gris)
    # Chaque ligne « s'écrit » de gauche à droite, de haut en bas, comme du code
    for i, (z, x, y0, L, m) in enumerate(br):
        b = boite((L - 0.06, 0.28, 0.26), (x, 0, y0), m, 0.06)
        debut = 1 + z * 2.4 + (x + 2.4) * 1.3
        fin = debut + 9
        cle(b, 'location', int(debut), Vector((x - 1.8, -2.5, y0 + 0.2)))
        cle(b, 'location', int(fin), Vector((x, 0, y0)))
        cle(b, 'scale', int(debut), Vector((0.01, 0.01, 0.01))); cle(b, 'scale', int(debut) + 4, Vector((1, 1, 1)))
    lumiere((3, -6, 8), 900, 5); lumiere((-6, -3, 3), 300, 6)
    c = camera((2.6, -13.5, 3.2), (0, 0, 2.4), focale=55, dof=5)
    suivre(c, (0, 0, 2.35))
    cle(c, 'location', 1, Vector((3.0, -14.5, 3.0))); cle(c, 'location', DUREES['croix'], Vector((0.9, -13.6, 3.3))); lineaire(c)


def sion():
    sc = reset(fond=(0.62, 0.03, 0.025, 1), res=RES, fin=DUREES['sion'])
    flou_mouvement()
    # Vallée : deux chaînes de part et d'autre d'un fond plat (le Valais est une vallée)
    pics = [(x, y, A, R) for (x, y, A, R) in [(-11, 4, 6, 6), (-12, 12, 7.5, 7), (-10, 20, 7, 7), (11, 3, 5.5, 6), (12, 11, 7, 7), (10, 19, 7.5, 7), (-13, -4, 4, 5), (12, -5, 4, 5)]]
    relief(pics, graine=3); brume(0.005)
    rouge = mat('rougep', ROUGE, rough=0.25, coat=0.7); metal = mat('metal', (0.9, 0.9, 0.92, 1), rough=0.2, metal=1); blanc = mat('blancp', BLANC, rough=0.3)
    bpy.ops.object.empty_add(location=(0, 6, 0)); pin = bpy.context.object
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.75, location=(0, 0, 2.6)); tete = bpy.context.object; donner(tete, rouge); tete.parent = pin
    for p in tete.data.polygons: p.use_smooth = True
    boite((0.55, 0.12, 0.16), (0, -0.7, 2.6), blanc, 0.02).parent = pin
    boite((0.16, 0.12, 0.55), (0, -0.7, 2.6), blanc, 0.02).parent = pin
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.12, radius2=0.0, depth=1.9, location=(0, 0, 0.95), rotation=(math.pi, 0, 0)); ai = bpy.context.object; donner(ai, metal); ai.parent = pin
    # chute + rebond
    cle(pin, 'location', 1, Vector((0, 6, 22)))
    cle(pin, 'location', 28, Vector((0, 6, 22)))
    cle(pin, 'location', 44, Vector((0, 6, -0.3)), 'LINEAR')
    cle(pin, 'location', 52, Vector((0, 6, 0.5)))
    cle(pin, 'location', 60, Vector((0, 6, 0.0)))
    # onde au sol
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.04, location=(0, 6, 0.15)); onde = bpy.context.object
    donner(onde, mat('onde', (1, 1, 1, 1), rough=0.5, emission=((1, 0.9, 0.9, 1), 3)))
    cle(onde, 'scale', 43, Vector((0.01, 0.01, 0.01))); cle(onde, 'scale', 75, Vector((6, 6, 1)))
    onde.hide_render = True; onde.keyframe_insert('hide_render', frame=43); onde.hide_render = False; onde.keyframe_insert('hide_render', frame=44)
    onde.hide_render = True; onde.keyframe_insert('hide_render', frame=76)
    s = lumiere((-14, 2, 6), 5, 1, (1, 0.9, 0.8), (0, 6, 0), 'SUN'); s.data.angle = math.radians(3)
    lumiere((3, 0, 6), 400, 4, (1, 0.95, 0.9), (0, 6, 1))
    c = camera((0, -14, 9), (0, 6, 1.5), focale=40, dof=9)
    cle(c, 'location', 1, Vector((0, -16, 11))); cle(c, 'location', DUREES['sion'], Vector((1.5, -9.5, 6.0))); lineaire(c)


def bulle():
    sc = reset(fond=CREME, res=RES, fin=DUREES['bulle'])
    flou_mouvement()
    fond_studio(mat('fond', CREME, rough=0.8))
    blanc = mat('blancb', (0.97, 0.97, 0.97, 1), rough=0.35, coat=0.3); rouge = mat('rougeb', ROUGE, rough=0.3, coat=0.5); gris = mat('grisb', (0.35, 0.33, 0.34, 1), rough=0.4)
    # Bulle de dialogue : boîte très arrondie + pointe, avec trois points rouges qui « écoutent »
    bpy.ops.object.empty_add(location=(0, 0, 3.0)); B = bpy.context.object
    corps = boite((3.2, 0.9, 2.0), (0, 0, 0), blanc, 0.45); corps.parent = B
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.45, depth=0.9, location=(-0.9, 0, -1.25), rotation=(math.pi, 0, math.radians(45))); p = bpy.context.object; donner(biseau(p, 0.08), blanc); p.parent = B
    for i in range(3):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, location=(-0.75 + i * 0.75, -0.5, 0)); d = bpy.context.object; donner(d, rouge); d.parent = B
        for pp in d.data.polygons: pp.use_smooth = True
        for f in range(1, 55, 18):
            cle(d, 'scale', f + i * 5, Vector((1, 1, 1))); cle(d, 'scale', f + i * 5 + 6, Vector((1.35, 1.35, 1.35))); cle(d, 'scale', f + i * 5 + 12, Vector((1, 1, 1)))
    cle(B, 'location', 1, Vector((0, 0, 3.0))); cle(B, 'location', 40, Vector((0, 0, 3.2)))
    cle(B, 'scale', 1, Vector((0.6, 0.6, 0.6))); cle(B, 'scale', 10, Vector((1, 1, 1)))
    cle(B, 'scale', 46, Vector((1, 1, 1))); cle(B, 'scale', 56, Vector((0.01, 0.01, 0.01)))
    # « …c'est celui qui le construit » : des briques sortent de la bulle et bâtissent un mur
    random.seed(11)
    rangs = 4
    for r in range(rangs):
        x = -1.6 + (0.35 if r % 2 else 0)
        k = 0
        while x < 1.6:
            L = min(random.choice([0.6, 0.8, 1.0]), 1.6 - x + 0.4)
            m = random.choice([rouge, rouge, gris, blanc])
            b = boite((L - 0.06, 0.6, 0.42), (x + L / 2, 0, 0.25 + r * 0.46), m, 0.07)
            dep = 50 + r * 9 + k * 3
            cle(b, 'location', dep, Vector((0, 0, 3.2))); cle(b, 'scale', dep, Vector((0.01, 0.01, 0.01)))
            cle(b, 'scale', dep + 4, Vector((1, 1, 1)))
            cle(b, 'location', dep + 12, Vector((x + L / 2, 0, 0.25 + r * 0.46)))
            x += L; k += 1
    lumiere((3, -6, 8), 900, 5); lumiere((-6, -3, 3), 300, 6)
    c = camera((1.6, -12.5, 3.6), (0, 0, 2.2), focale=50, dof=5)
    suivre(c, (0, 0, 1.9))
    cle(c, 'location', 1, Vector((2.2, -13, 3.8))); cle(c, 'location', DUREES['bulle'], Vector((0.8, -11.8, 3.0))); lineaire(c)


def coffre():
    sc = reset(fond=ROUGE, res=RES, fin=DUREES['coffre'])
    flou_mouvement()
    fond_studio(mat('fond', ROUGE, rough=0.75))
    metal = mat('metal', (0.9, 0.9, 0.92, 1), rough=0.25, metal=1); blanc = mat('blanc', BLANC, rough=0.35, coat=0.4)
    rouge = mat('rougec', ROUGE, rough=0.3, coat=0.6)
    lum = mat('lum', (1, 1, 1, 1), rough=0.5, emission=((1, 0.95, 0.9, 1), 6))
    boite((3.4, 2.6, 3.4), (0, 0.6, 1.7), blanc, 0.18)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.15, depth=0.2, location=(0, -0.62, 1.75), rotation=(math.radians(90), 0, 0)); donner(bpy.context.object, lum)
    # Porte sur charnière (pivot au bord gauche)
    bpy.ops.object.empty_add(location=(-1.25, -0.75, 1.75)); ch = bpy.context.object
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.25, depth=0.3, location=(0, -0.75, 1.75), rotation=(math.radians(90), 0, 0))
    porte = donner(biseau(bpy.context.object, 0.05), metal)
    cr1 = boite((0.95, 0.12, 0.3), (0, -0.95, 1.75), rouge, 0.03); cr2 = boite((0.3, 0.12, 0.95), (0, -0.95, 1.75), rouge, 0.03)
    bpy.ops.object.empty_add(location=(0, -1.05, 1.75)); vol = bpy.context.object
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.3
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.06, depth=0.9, location=(0.45 * math.cos(a), -1.05, 1.75 + 0.45 * math.sin(a)), rotation=(0, -a + math.pi / 2, 0))
        o = donner(biseau(bpy.context.object, 0.02), metal); o.parent = vol; o.location = (0.45 * math.cos(a), 0, 0.45 * math.sin(a))
    vol.parent = ch; vol.location = Vector((0, -1.05, 1.75)) - ch.location
    for o in (porte, cr1, cr2):
        o.parent = ch; o.location = o.location - ch.location
    # le volant tourne, puis la porte s'ouvre
    cle(vol, 'rotation_euler', 1, Vector((0, 0, 0))); cle(vol, 'rotation_euler', 26, Vector((0, math.radians(-200), 0)))
    cle(ch, 'rotation_euler', 28, Vector((0, 0, 0))); cle(ch, 'rotation_euler', 50, Vector((0, 0, math.radians(-115))))
    # la clé sort et vient vers la caméra
    bpy.ops.object.empty_add(location=(0, 0.2, 1.75)); K = bpy.context.object
    bpy.ops.mesh.primitive_torus_add(major_radius=0.32, minor_radius=0.1, location=(0, 0, 0.55), rotation=(math.radians(90), 0, 0)); a1 = donner(bpy.context.object, rouge); a1.parent = K
    tige = boite((0.12, 0.12, 0.95), (0, 0, -0.1), metal, 0.03); tige.parent = K
    for j, (dz, l) in enumerate(((-0.45, 0.22), (-0.3, 0.16))):
        dd = boite((l, 0.1, 0.1), (0.1, 0, dz), metal, 0.02); dd.parent = K
    boite((0.16, 0.13, 0.05), (0, -0.1, 0.55), blanc, 0.01).parent = K
    boite((0.05, 0.13, 0.16), (0, -0.1, 0.55), blanc, 0.01).parent = K
    cle(K, 'location', 1, Vector((0, 0.2, 1.75))); cle(K, 'location', 50, Vector((0, 0.2, 1.75)))
    cle(K, 'location', 78, Vector((0.35, -4.0, 1.9)))
    cle(K, 'rotation_euler', 50, Vector((0, 0, 0))); cle(K, 'rotation_euler', 78, Vector((math.radians(-10), math.radians(20), math.radians(25))))
    cle(K, 'scale', 50, Vector((0.6, 0.6, 0.6))); cle(K, 'scale', 78, Vector((1.2, 1.2, 1.2)))
    lumiere((4, -6, 7), 1100, 5); lumiere((-6, -2, 3), 400, 6)
    c = camera((3.0, -9.5, 3.4), (0, 0, 1.8), focale=55, dof=4)
    c.data.dof.focus_object = K
    cle(c, 'location', 1, Vector((3.4, -10.0, 3.5))); cle(c, 'location', DUREES['coffre'], Vector((1.6, -9.0, 2.9))); lineaire(c)


{'alpes': alpes, 'vigne': vigne, 'rouages': rouages, 'croix': croix, 'sion': sion, 'bulle': bulle, 'coffre': coffre}[PLAN]()

sc = bpy.context.scene
OUT = f'/home/user/zacharyjaffe6-creator/work/suisse/rendu/{RES}/{PLAN}/'
sc.render.image_settings.file_format = 'PNG'
sc.render.use_overwrite = False; sc.render.use_placeholder = True
if FRAMES == 'all':
    sc.render.filepath = OUT + '####'
    bpy.ops.render.render(animation=True)
else:
    for f in [int(x) for x in FRAMES.split(',')]:
        sc.frame_set(f)
        sc.render.filepath = OUT + f'controle_{f:04d}.png'
        bpy.ops.render.render(write_still=True)

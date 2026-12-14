"""Styleframes : 4 plans fixes pour valider le look 3D avant l'animation.
Usage : xvfb-run -a blender -b --factory-startup -P styleframes.py -- <n>"""
import bpy, sys, math, random
sys.path.insert(0, '/home/user/zacharyjaffe6-creator/blender')
from lib import *

n = int(sys.argv[sys.argv.index('--') + 1])
OUT = '/home/user/zacharyjaffe6-creator/work/suisse/styleframes/'


def montagnes():
    import mathutils.noise as nz
    from mathutils import Vector as V
    sc = reset(fond=(0.62, 0.03, 0.025, 1))
    # Neige sur les pentes douces, roche sur les pentes raides (selon la normale)
    m = bpy.data.materials.new('alpes'); m.use_nodes = True; nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.6
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.62; ramp.color_ramp.elements[0].color = (0.10, 0.08, 0.08, 1)
    ramp.color_ramp.elements[1].position = 0.78; ramp.color_ramp.elements[1].color = (0.93, 0.94, 0.97, 1)
    nt.links.new(geo.outputs['Normal'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bsdf.inputs['Base Color'])
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=400, y_subdivisions=400, size=60)
    t = bpy.context.object
    pics = [(0, 8, 8.5, 6.5), (-9, 14, 6.5, 7), (8, 13, 7, 6.5), (-15, 4, 4.5, 6), (14, 3, 4.8, 6), (3, 22, 7.5, 9), (-5, -3, 2.8, 5), (6, -5, 2.4, 5), (-13, 20, 7, 8), (15, 19, 6, 8)]
    for v in t.data.vertices:
        x, y = v.co.x, v.co.y
        h = 0
        for px, py, A, R in pics:
            d = math.hypot(x - px, y - py) / R
            h = max(h, A * max(0, 1 - d) ** 1.25)
        r = nz.ridged_multi_fractal(V((x * 0.18, y * 0.18, 0)), 1.0, 2.1, 6, 0.9, 2.2)
        v.co.z = h * (0.6 + 0.32 * r) + 0.35 * nz.noise(V((x * 0.4, y * 0.4, 1)))
    for p in t.data.polygons: p.use_smooth = True
    donner(t, m)
    w = bpy.context.scene.world; wn = w.node_tree
    vol = wn.nodes.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (0.95, 0.35, 0.3, 1); vol.inputs['Density'].default_value = 0.006
    wn.links.new(vol.outputs[0], wn.nodes['World Output'].inputs['Volume'])
    sc.eevee.volumetric_end = 120
    s = lumiere((-14, 2, 5), 5, 1, (1, 0.9, 0.8), (0, 6, 0), 'SUN'); s.data.angle = math.radians(3)
    camera((0, -20, 6.5), (0, 8, 4.0), focale=38, dof=11)
    rendre(OUT + 'sf1_montagnes.png')


def rouages():
    sc = reset(fond=(0.05, 0.04, 0.04, 1))
    fond_studio(mat('fond', ROUGE_SOMBRE, rough=0.7))
    acier = mat('acier', (0.85, 0.85, 0.87, 1), rough=0.22, metal=1)
    laiton = mat('laiton', (0.95, 0.72, 0.42, 1), rough=0.38, metal=1)
    rouge = mat('rouge', ROUGE, rough=0.3, coat=0.6)
    g1 = donner(engrenage(24, 1.6, 0.25, 0.16, 0.3, 5), laiton); g1.location = (0, 0, 2.2); g1.rotation_euler = (math.radians(72), 0, 0)
    g2 = donner(engrenage(14, 0.95, 0.25, 0.16, 0.2, 0), acier); g2.location = (2.62, -0.3, 2.2); g2.rotation_euler = (math.radians(72), 0, math.radians(7))
    g3 = donner(engrenage(10, 0.62, 0.25, 0.14, 0.15, 0), rouge); g3.location = (-2.15, -0.15, 3.2); g3.rotation_euler = (math.radians(72), 0, 0)
    # moyeux + vis sur chaque roue
    for g, r0 in ((g1, 0.42), (g2, 0.26), (g3, 0.18)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r0, depth=0.42, location=g.location, rotation=g.rotation_euler)
        donner(biseau(bpy.context.object, 0.03), acier)
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r0 * 0.4, depth=0.5, location=g.location, rotation=g.rotation_euler)
        donner(biseau(bpy.context.object, 0.02), rouge)
    lumiere((4, -5, 7), 900, 4)
    lumiere((-5, -2, 4), 400, 6, (1, 0.6, 0.55))
    lumiere((0, 4, 6), 600, 3)
    camera((0.2, -11.5, 4.6), (0.15, 0, 2.5), focale=50, dof=4)
    rendre(OUT + 'sf2_rouages.png')


def croix_code():
    sc = reset(fond=CREME)
    fond_studio(mat('fond', CREME, rough=0.8))
    rouge = mat('rouge', ROUGE, rough=0.32, coat=0.5)
    blanc = mat('blanc', BLANC, rough=0.4)
    gris = mat('gris', (0.35, 0.33, 0.34, 1), rough=0.4)
    random.seed(4)
    # Croix suisse 5×5 (bras = 1/6 plus longs que larges) faite de « lignes de code » (barres arrondies)
    h = 0.32
    rang = 0
    for z in range(15):
        y0 = 4.6 - z * h
        dans_barre = 5 <= z <= 9
        x_min, x_max = (-2.4, 2.4) if dans_barre else (-0.8, 0.8)
        x = x_min
        while x < x_max - 0.05:
            L = min(random.choice([0.3, 0.5, 0.7, 0.9, 1.2]), x_max - x)
            m = random.choice([rouge, rouge, rouge, gris]) if random.random() < 0.85 else blanc
            boite((L - 0.06, 0.28, h - 0.06), (x + L / 2, 0, y0), m, 0.06)
            x += L
    lumiere((3, -6, 8), 900, 5)
    lumiere((-6, -3, 3), 300, 6)
    camera((2.6, -13.5, 3.2), (0, 0, 2.4), focale=55, dof=5)
    rendre(OUT + 'sf3_croix_code.png')


def coffre():
    sc = reset(fond=ROUGE)
    fond_studio(mat('fond', ROUGE, rough=0.75))
    metal = mat('metal', (0.9, 0.9, 0.92, 1), rough=0.25, metal=1)
    blanc = mat('blanc', BLANC, rough=0.35, coat=0.4)
    rouge = mat('rougec', ROUGE, rough=0.3, coat=0.6)
    corps = boite((3.4, 2.6, 3.4), (0, 0.6, 1.7), blanc, 0.18)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.25, depth=0.3, location=(0, -0.75, 1.75), rotation=(math.radians(90), 0, 0))
    porte = biseau(bpy.context.object, 0.05); donner(porte, metal)
    # croix suisse sur la porte
    boite((0.95, 0.12, 0.3), (0, -0.95, 1.75), rouge, 0.03)
    boite((0.3, 0.12, 0.95), (0, -0.95, 1.75), rouge, 0.03)
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.3
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.06, depth=0.9, location=(1.55 * math.cos(a) * 0 + 0.45 * math.cos(a), -1.05, 1.75 + 0.45 * math.sin(a)), rotation=(0, -a + math.pi / 2, 0))
        donner(biseau(bpy.context.object, 0.02), metal)
    lumiere((4, -6, 7), 1100, 5)
    lumiere((-6, -2, 3), 400, 6)
    camera((3.0, -9.5, 3.4), (0, 0, 1.8), focale=55, dof=4)
    rendre(OUT + 'sf4_coffre.png')


[montagnes, rouages, croix_code, coffre][n]()

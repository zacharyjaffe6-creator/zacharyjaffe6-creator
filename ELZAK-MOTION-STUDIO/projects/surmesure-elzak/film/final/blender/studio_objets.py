# Film final, plans 5 (« metier » : clé, fauteuil, carnet) et 9 (« tablette » + objets en apesanteur). Une seule scène, une seule lumière, vraies ombres et vrai flou.
#   blender -b --python studio_objets.py -- <reglages.json>     Modèles Poly Haven (CC0). L'écran est noir et brillant : le logiciel est posé au montage (coins exportés), les reflets passent devant.
import bpy, sys, os, math, json
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as proj
ICI = os.path.dirname(os.path.abspath(sys.argv[sys.argv.index('--python') + 1])); sys.path[:0] = [os.path.join(ICI, '../../../v2/blender')]
import studio_verre as S, mouvement as M
A = S.reglages(); sc = S.scene(A); V = A['res'][1] > A['res'][0]; T = lambda f: (f + A['decal']) / 30.0
g = lambda t, t0, d: M.geste((t - t0) / d); cl = lambda x: max(0.0, min(1.0, x)); lin = lambda t, a, b: cl((t - a) / (b - a)); rad = math.radians
PH = S.RAC + '/references/ref-1225/polyhaven'

def objet(nom, base):
    src = f'{PH}/{nom}/{nom}'
    if os.path.exists(src + '.gltf'): bpy.ops.import_scene.gltf(filepath=src + '.gltf'); tous = list(bpy.context.selected_objects)
    else:
        with bpy.data.libraries.load(src + '.blend') as (s, d): d.objects = s.objects
        tous = [o for o in d.objects if o]
        for o in tous: sc.collection.objects.link(o)
    jeter = {'alarm_clock_01': lambda o: 'alarm_clock' not in o.name.lower(), 'binder_notebook': lambda o: 'closed' in o.name.lower()}.get(nom, lambda o: False)
    for o in [o for o in tous if jeter(o)]: tous.remove(o); bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); P = [o.matrix_world @ Vector(c) for o in tous if o.type == 'MESH' for c in o.bound_box]
    mn = Vector([min(p[i] for p in P) for i in range(3)]); mx = Vector([max(p[i] for p in P) for i in range(3)]); C, L = (mn + mx) / 2, (mx - mn).length
    b = bpy.data.objects.new('base_' + nom, None); e = bpy.data.objects.new('axe_' + nom, None)
    for x in (b, e): sc.collection.objects.link(x)
    b.parent = e; b.rotation_euler = [rad(v) for v in base]; b.scale = [1 / L] * 3
    for o in tous:
        if o.parent is None: o.parent = b; o.matrix_parent_inverse.identity(); o.location = o.location - C
    return e                                                                       # diagonale = 1

def poser(o, f, loc, rot, ech):
    o.location = loc; o.rotation_euler = rot; o.scale = [max(ech, 1e-4)] * 3
    for a in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(a, frame=f)
def cacher(o, f, c):
    for x in o.children_recursive: x.hide_render = c; x.keyframe_insert('hide_render', frame=f)

F = range(sc.frame_start - 1, sc.frame_end + 2); anim = []
clair = A.get('fond', '#F1EFF6')
if A['plan'] == 'metier':
    fond = S.cyclo(clair, 0.55, -1.02)
    O = [(objet('adjustable_wrench', (8, -20, -24)), 2.45, 0), (objet('BarberShopChair_01', (0, 0, -48)), 2.6, 1), (objet('binder_notebook', (70, 0, 12)), 2.2, 2)]
    P0 = Vector((0, 0, 0.42)) if V else Vector((1.12, 0, 0.0)); SW = [6.50, 7.10, 7.60, 8.30]
    def tour(t): return 26 * (t - 6.5) + sum(200 * M.lisse(-0.21, 0.21, t - s) for s in SW)                       # une seule rotation continue, qui s'emballe à chaque changement
    for f in F:
        t = T(f)
        for o, e, i in O:
            a, b = SW[i], SW[i + 1]; k = 1.0
            k *= M.mix(0.0 if i == 0 else 0.72, 1, M.lisse(0, 0.24, t - a)) * M.mix(1, 0.0 if i == 2 else 0.72, M.lisse(-0.22, 0.02, t - b))
            poser(o, f, P0 + Vector((0.12 * (i == 2) * (not V), 0, 0.035 * math.sin(t * 2.1) + 0.10 * (1 - M.lisse(0, 0.35, t - a)))), (0, 0, rad(tour(t) - tour((a + b) / 2))), e * k)
            cacher(o, f, not (a <= t < b))
        anim += [x[0] for x in O]
    cam_ = lambda t: ((0.0, -7.6, 0.55 - 0.10 * (t - 6.5)), (0, 0, 0.02 if not V else 0.1)); foy = 7.5; foc = 52
else:
    fond = S.cyclo(clair, 0.6, -3.2); fond.rotation_euler.x = 0; fond.location.y = -1.0
    LT = 2.5 if not V else 2.12; HT = LT * 800 / 1200; mg = 0.022 * LT; ep = 0.026 * LT
    piv = bpy.data.objects.new('tab', None); sc.collection.objects.link(piv); corps = bpy.data.objects.new('corps', None); sc.collection.objects.link(corps); corps.parent = piv; corps.rotation_euler.x = rad(90)
    def mat(n, c, r, m=0.0, coat=0.0):
        x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = S.srgb(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat; return x
    W, H = LT + 2 * mg, HT + 2 * mg; R = 0.052 * LT
    al = S.boite('alu', W + 0.012 * LT, H + 0.012 * LT, ep, R + 0.006 * LT, ep * 0.32, 14, 6); al.data.materials.append(mat('alu', '#A9A7B4', 0.26, 1.0))
    ve = S.boite('dalle', W, H, 0.006 * LT, R, 0.0022 * LT, 14, 4); ve.location.z = ep / 2; ve.data.materials.append(mat('dalle', '#000000', 0.10))
    ob = S.boite('bouton', 0.09 * LT, 0.012 * LT, ep * 0.4, 0.005 * LT, 0.002 * LT); ob.location = (-0.36 * LT, H / 2 + 0.006 * LT, 0); ob.data.materials.append(al.data.materials[0])
    for x in (al, ve, ob): x.parent = corps
    zf = ep / 2 + 0.0032 * LT; coins = [Vector((sx * LT / 2, sy * HT / 2, zf)) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    #    modèle, base, position (x, y vers le fond, z), taille, tangage
    L = [('BarberShopChair_01', (0, 0, -48), (-1.95, .3, .42), 1.3), ('metal_toolbox', (14, 0, 25), (1.72, -.6, -.76), 1.15), ('alarm_clock_01', (8, 6, -25), (1.98, .6, .88), .86), ('binder_notebook', (62, 12, 20), (-1.62, -.7, -.84), 1.0), ('adjustable_wrench', (8, -66, -24), (-.62, .8, 1.22), 1.25)]
    if V: L = [(n, b, p, s) for (n, b, _, s), p in zip(L, [(-.66, .5, 1.42), (.62, -.35, -1.50), (.80, .6, 1.36), (-.66, -.5, -1.38), (.05, 1.0, 2.12)])]
    O = [(objet(n, b), Vector(p), s * (1.0 if V else 1), i) for i, (n, b, p, s) in enumerate(L)]
    CO = {}
    for f in F:
        t = T(f); e = g(t, 18.62, 1.0); fin = g(t, 22.66, 0.62); u = lin(t, 18.8, 22.8)
        ry = M.mix(M.mix(-42, 15, e) - 13 * u, 0, fin); rx = M.mix(M.mix(26, 7, e) - 2.5 * u, 0, fin); rz = M.mix(M.mix(-9, -3, e) + 3 * u, 0, fin)
        k = M.mix(M.mix(0.5, 1, e) + 0.05 * u, A['fin_ech'], fin)
        piv.location = Vector((0, 0, 0.03 * math.sin(t * 1.5) * (1 - fin))) + Vector(A['fin_pos']) * fin; piv.rotation_euler = (rad(rx), rad(-rz), rad(ry)); piv.scale = [k] * 3
        for a in ('location', 'rotation_euler', 'scale'): piv.keyframe_insert(a, frame=f)
        for o, p, s, i in O:
            q = g(t, 18.85 + i * 0.09, 1.0); x = cl(lin(t, 22.5, 22.98)) ** 2.4; r = M.mix(0.15, 1, q) * (1 + 0.07 * u) * (1 + 1.5 * x)
            poser(o, f, Vector((p.x * r, M.mix(1.3, p.y, q), p.z * r + 0.045 * math.sin(t * 1.5 + i * 1.9))), (rad(6 * math.sin(t * 0.8 + i)), rad(5 * math.sin(t * 0.7 + i * 2)), rad((1 - q) * -110 + (t - 20.8) * (13, -11, 15, -12, 14)[i])), s * M.mix(0.25, 1, q))
            cacher(o, f, q <= 0.002 or x >= 1)
    anim = [piv] + [x[0] for x in O]
    cam_ = lambda t: ((0.10 * math.sin((t - 18.5) * 0.6), -7.4, 0.12), (0, 0, 0)); foy = 7.4 - 0.1; foc = 50
M.lineaire(anim)
# ── lumière du jour de studio : grande boîte en haut à gauche, contre-jour à droite, reflet long pour le métal ──
k = A.get('lumiere', 1.0)
c1 = S.zone('cle', (-3.4, -3.4, 4.6), 330 * k, 3.4); c2 = S.zone('contre', (3.8, -0.6, 2.6), 120 * k, 0.6, 3.6, '#E4DEFF'); c3 = S.zone('face', (1.6, -6.0, 1.0), 30 * k, 2.5)
lf = S.zone('fond_l', (0, -2.0, 5.5), A.get('fond_l', 420) * k, 7, 3, '#FFFFFF', (0, 3.2, 0.2))
if A['plan'] == 'tablette':                                                                  # un long reflet glisse une fois sur l'écran
    b = S.zone('reflet', (0, -5.5, 3.0), 60 * k, 0.5, 5.0); S.exclure(b, [fond, *[x for o in O for x in o[0].children_recursive if x.type == 'MESH']])
    for f in F: b.location = (M.mix(-5.5, 5.5, lin(T(f), 18.7, 22.6)), -5.0, 1.6); b.keyframe_insert('location', frame=f)
    M.lineaire([b])
S.monde(A.get('hdri', 0.55))
cam, cible = S.camera(foc, A.get('fstop', 2.8), None, (0, 0, 0)); cam.data.dof.focus_object = None; cam.data.dof.focus_distance = foy
for f in F:
    p, q = cam_(T(f)); cam.location = p; cible.location = q; cam.keyframe_insert('location', frame=f); cible.keyframe_insert('location', frame=f)
M.lineaire([cam, cible])
if A['plan'] == 'tablette' and A.get('coins'):
    for f in range(sc.frame_start, sc.frame_end + 1):
        sc.frame_set(f); CO[f + A['decal']] = [[round(c_ * n, 3) for c_, n in ((q.x, A['res'][0]), (1 - q.y, A['res'][1]))] for q in (proj(sc, cam, corps.matrix_world @ c) for c in coins)]
    json.dump(CO, open(os.path.join(S.RAC, A['coins']), 'w'))
S.rendre(A)

# Film final, plan 15 : la goutte de verre s'ouvre en bloc, le robot d'elzak.ch (tracé du site, en relief) est dedans. blender -b --python goutte_robot.py -- <reglages.json>
import bpy, sys, os, math
from mathutils import Vector
ICI = os.path.dirname(os.path.abspath(sys.argv[sys.argv.index('--python') + 1])); sys.path[:0] = [os.path.join(ICI, '../../../v2/blender'), os.path.join(ICI, '../../../../../bibliotheque-3d')]
import studio_verre as S, mouvement as M
from elzak3d import objets as E
A = S.reglages(); sc = S.scene(A); T = lambda f: (f + A['decal']) / 30.0; g = lambda t, t0, d: M.geste((t - t0) / d); rad = math.radians
V = A['res'][1] > A['res'][0]; COTE = 1.72
def vide(n, p=None): o = bpy.data.objects.new(n, None); sc.collection.objects.link(o); o.parent = p; return o
def mat(n, c, r=0.3, coat=0.6, em=0.0):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = S.srgb(c); b.inputs['Roughness'].default_value = r; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Emission Color'].default_value = S.srgb(c); b.inputs['Emission Strength'].default_value = em; return x
piv = vide('piv'); corps = vide('corps', piv); corps.rotation_euler.x = rad(90)                     # face vers la caméra
bloc, kg = S.goutte('EZ_Goutte', COTE, COTE, 0.46, 0.40, 0.10, 0.62, 31); bloc.parent = corps; bloc.data.materials.append(S.verre('verre', '#F1EFFF', 0.008, 1.42, 0.12, coat=0.3))
fond_t = S.boite('EZ_Tuile', COTE - .10, COTE - .10, 0.05, 0.36, 0.015, 16); fond_t.parent = corps; fond_t.location.z = -0.16
m = mat('violet', '#5B3FE0', 0.35, 0.3, 0.38); nt = m.node_tree; c = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeSeparateXYZ'); ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'SUBTRACT'
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1.2; mr.inputs[2].default_value = 1.2; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = S.srgb('#7350F4'); mx.inputs[7].default_value = S.srgb('#2A1784')
nt.links.new(c.outputs['Object'], gr.inputs[0]); nt.links.new(gr.outputs[0], ad.inputs[0]); nt.links.new(gr.outputs[1], ad.inputs[1]); nt.links.new(ad.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], mx.inputs[0])
for s_ in ('Base Color', 'Emission Color'): nt.links.new(mx.outputs[2], nt.nodes['Principled BSDF'].inputs[s_])
fond_t.data.materials.append(m)
# ── robot, coordonnées du SVG du site (64 × 64) ──
rob = vide('robot', corps); U = 0.74 * COTE / 64; X = lambda x: (x - 32) * U; Y = lambda y: (32 - y) * U
MARINE, BLEU, BLANC, ROSE, OEIL = mat('marine', '#16279B', .28), mat('bleu', '#3155CE', .28), mat('blanc', '#FFFFFF', .32, .8, .22), mat('rose', '#DE72E8', .25, .6, .7), mat('oeil', '#1360EE', .12, 1, .5)
def rect(n, x, y, w, h, r, p, z, mt): o = S.boite(n, w * U, h * U, p, r * U, p * .22, 14, 5); o.parent = rob; o.location = (X(x + w / 2), Y(y + h / 2), z); o.data.materials.append(mt); return o
def trait(n, pts, l, mt, z=0.0):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = l * U / 2; cu.bevel_resolution = 6; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for q, (x, y) in zip(sp.points, pts): q.co = (X(x), Y(y), z, 1)
    o = bpy.data.objects.new(n, cu); sc.collection.objects.link(o); o.parent = rob; cu.materials.append(mt)
    for x, y in (pts[0], pts[-1]): boule(n + 'b', x, y, l / 2, z, mt)
def boule(n, x, y, r, z, mt, k=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r * U); o = bpy.context.object; o.name = n; o.parent = rob; o.location = (X(x), Y(y), z); o.scale.z = k; o.data.materials.append(mt)
    for f in o.data.polygons: f.use_smooth = True
def bez(a, b, c_, d, n=24): return [tuple((1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c_[i] + t ** 3 * d[i] for i in (0, 1)) for t in [k / n for k in range(n + 1)]]
rect('oreilleG', 4.5, 26, 11.5, 15, 5.6, .13, 0, MARINE); rect('oreilleD', 48, 26, 11.5, 15, 5.6, .13, 0, BLEU)
trait('antenne', [(32, 13), (32, 6)], 2.6, ROSE); boule('lampe', 32, 4, 3.1, 0, ROSE)
trait('arceau', bez((9.5, 34), (9.5, 19.5), (19, 13), (32, 13)) + bez((32, 13), (45, 13), (54.5, 19.5), (54.5, 34))[1:], 3, MARINE)
trait('jambeG', bez((28, 46), (22, 51), (18.5, 54), (18, 61)), 3.1, MARINE); trait('jambeD', bez((36, 46), (42, 51), (45.5, 54), (46, 61)), 3.1, MARINE)
rect('contour', 12.45, 15.45, 39.1, 35.1, 14.5, .17, .02, MARINE); rect('visage', 15.55, 18.55, 32.9, 28.9, 11.4, .17, .045, BLANC)
yeux = vide('yeux', rob)
for x in (25, 39): boule('oeil', x, 33, 3.4, .13, OEIL, .5)
E.studio_nuit(-1.9)
if V: bpy.data.objects['EZ_Lueur2'].visible_camera = False                                        # en vertical, la lueur blanche entrait dans le cadre ; le verre la réfracte toujours
F = range(sc.frame_start - 1, sc.frame_end + 2)
for f in F:
    t = T(f); n = g(t, 33.08, .62); o = M.lisse(33.62, 34.12, t); d = max(0, t - 33.1)
    kg.value = 1 - g(t, 33.60, .62); kg.keyframe_insert('value', frame=f)
    tr = .10 * math.exp(-d * 4.2) * math.sin(d * 24) * (t > 33.1)                                    # la goutte tremble en naissant
    e = max(.02, n) * (1 + .035 * M.lisse(33.4, 33.62, t) * (1 - M.lisse(33.62, 33.9, t)) * -1.6)
    piv.scale = (e * (1 + tr), e * (1 - tr * .5), e * (1 - tr)); piv.location = (0, 0, M.mix(A.get('depart_z', .44), 0, g(t, 33.2, .7)))
    a = g(t, 33.5, 1.15); piv.rotation_euler = (rad(M.mix(-10, 0, a)), 0, rad(M.mix(-62, 0, a) + 3.0 * math.sin((t - 34.6) * 1.6) * o))
    r_ = M.mix(.34, 1, g(t, 33.62, .66)); rob.scale = (r_, r_, r_); rob.location.z = M.mix(0, .03, o); q = max(.001, g(t, 33.66, .6)); fond_t.scale = (q, q, max(.2, q))
    cl = 1 - .92 * max(0, 1 - abs(t - 34.38) / .075)                                                 # un clignement d'yeux
    for y in [x for x in rob.children if x.name.startswith('oeil')]: y.scale.y = cl; y.keyframe_insert('scale', frame=f)
    for x, at in ((piv, 'scale'), (piv, 'location'), (piv, 'rotation_euler'), (rob, 'scale'), (rob, 'location'), (fond_t, 'scale')): x.keyframe_insert(at, frame=f)
cam, cible = S.camera(70, .9, None, (0, 0, 0)); cam.data.dof.focus_object = None
for f in F:
    t = T(f); dist = A.get('dist', 7.4) - .5 * M.lisse(32.9, 35.2, t); cam.location = (.25 * math.sin((t - 34.6) * .9), -dist, .12); cam.data.dof.focus_distance = dist - .25; cam.keyframe_insert('location', frame=f); cam.data.dof.keyframe_insert('focus_distance', frame=f)
M.lineaire([piv, rob, fond_t, bloc.data.shape_keys, cam, cam.data, *[x for x in rob.children if x.name.startswith('oeil')]])
S.rendre(A)

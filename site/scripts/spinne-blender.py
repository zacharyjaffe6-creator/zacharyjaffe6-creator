"""Passe 23 — l'araignée, modélisée en code et rendue en lancer de rayons (Blender Cycles, gratuit). Corps vu de dessus, corps vu de face (pour le bond) et trois articles de patte.
Usage : Blender -b --python scripts/spinne-blender.py -- <dossier de sortie> <hdri studio Poly Haven CC0>"""
import bpy, sys, math, random
from mathutils import Vector, noise, Matrix
OUT, HDR = sys.argv[sys.argv.index('--') + 1:][:2]; random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.samples = 160; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'; sc.view_settings.exposure = -.35; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDR); nt.links.new(env.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = .75
def licht(p, e, s, c=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
licht((-90, 110, 170), 420000, 70, (1, .97, .92)); licht((120, -60, 90), 120000, 90, (.85, .92, 1)); licht((0, 160, 40), 120000, 50)
def mat(name, base, rough, coat=.0, bump=.35, scale=3., sss=0, hell=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .18; b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Specular IOR Level'].default_value = .5
    tc = n.nodes.new('ShaderNodeTexCoord'); a = n.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale; a.inputs['Detail'].default_value = 9; a.inputs['Roughness'].default_value = .68; n.links.new(tc.outputs['Object'], a.inputs['Vector']); v = n.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale * 2.2; n.links.new(tc.outputs['Object'], v.inputs['Vector']); mx = n.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .55; n.links.new(v.outputs['Distance'], mx.inputs[0]); n.links.new(a.outputs['Fac'], mx.inputs[2]); bp = n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .35; n.links.new(mx.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], b.inputs['Normal'])
    if hell:  # marbrure : la carapace n'est jamais d'un noir uniforme
        r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .42; r.color_ramp.elements[0].color = (*base, 1); r.color_ramp.elements[1].position = .78; r.color_ramp.elements[1].color = (*hell, 1); a2 = n.nodes.new('ShaderNodeTexNoise'); a2.inputs['Scale'].default_value = scale * .09; a2.inputs['Detail'].default_value = 6; n.links.new(tc.outputs['Object'], a2.inputs['Vector']); n.links.new(a2.outputs['Fac'], r.inputs[0]); n.links.new(r.outputs[0], b.inputs['Base Color'])
        rr = n.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = rough - .08; rr.inputs[4].default_value = rough + .2; n.links.new(a.outputs['Fac'], rr.inputs[0]); n.links.new(rr.outputs[0], b.inputs['Roughness'])
    return m
HINT = mat('hinten', (.007, .006, .0055), .3, .28, .22, 1.6, hell=(.028, .02, .015)); VORN = mat('vorn', (.009, .007, .006), .4, .15, .5, 2.2, hell=(.035, .022, .014)); BEIN = mat('bein', (.009, .007, .006), .38, .15, .45, 2.4, hell=(.05, .026, .014)); HAAR = mat('haar', (.045, .034, .026), .5, 0, 0, 1); AUGE = mat('auge', (.002, .002, .002), .02, 1, 0, 1); ZAHN = mat('zahn', (.05, .008, .004), .16, .7, .1, 1)
def netz(name, f, nu, nv, m, cu=True):
    V, F = [], []
    for j in range(nv + 1):
        for i in range(nu): V.append(f(i / nu * math.tau, j / nv))
    for j in range(nv):
        for i in range(nu): a, b = j * nu + i, j * nu + (i + 1) % nu; F.append((a, b, b + nu, a + nu))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update(); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(m); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def interp(P, t):
    for a, b in zip(P, P[1:]):
        if t <= b[0]: k = (t - a[0]) / max(1e-6, b[0] - a[0]); k = k * k * (3 - 2 * k) if False else k; return [a[q] + (b[q] - a[q]) * k for q in range(1, len(a))]
    return P[-1][1:]
def glatt(P, t, d=.035): L = [interp(P, min(1, max(0, t + o * d))) for o in (-2, -1, 0, 1, 2)]; return [sum(l[q] for l in L) / 5 for q in range(len(L[0]))]
def haare(o, n, la, lb, dick, neig=.75, wohin=Vector((0, -1, 0)), filt=None, dorn=0):
    me = o.data; P = [p for p in me.polygons if filt is None or filt(p.center)]; A = [p.area for p in P]; cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = dick; cu.bevel_resolution = 1; cu.resolution_u = 3
    for k, p in enumerate(random.choices(P, A, k=n)):
        vs = [me.vertices[i].co for i in p.vertices]; a, b = random.random(), random.random(); c = vs[0].lerp(vs[1], a).lerp(vs[3 % len(vs)].lerp(vs[2], a), b); N = p.normal; l = random.uniform(la, lb) * (2.3 if k < dorn else 1); d = (N * (1.15 if k < dorn else 1 - neig * .6) + wohin * neig + Vector([random.uniform(-.28, .28) for _ in range(3)])).normalized(); s = cu.splines.new('POLY'); s.points.add(3); e = wohin * .3 - N * .12
        for q in range(4): t = q / 3; s.points[q].co = (*(c + d * l * t + e * l * t * t), 1); s.points[q].radius = (1.9 if k < dorn else 1) * (1 - t * .86)
    h = bpy.data.objects.new('h', cu); sc.collection.objects.link(h); cu.materials.append(HAAR); h.matrix_world = o.matrix_world; return h
def weg():
    for o in list(sc.collection.objects):
        if o.type in ('MESH', 'CURVE', 'CAMERA'): bpy.data.objects.remove(o)
def bild(name, cx, cy, bw, bh, px, von=None, hin=None):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(bw, bh); c.clip_end = 2000; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    if von: o.location = von; o.rotation_euler = (Vector(hin) - Vector(von)).to_track_quat('-Z', 'Y').to_euler()
    else: o.location = (cx, cy, 300)
    sc.render.resolution_x = int(bw * px); sc.render.resolution_y = int(bh * px); sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('RENDU', name, flush=True)
def rausch(v, s, a): return noise.noise(Vector(v) * s) * a
# ---------- corps : tête vers +y, dos vers +z, unités = pixels du site
def hinterleib():
    P = [(0, .05), (.03, 3.2), (.1, 8.2), (.22, 13), (.38, 16.6), (.55, 17.6), (.72, 15.6), (.86, 11.6), (.94, 8), (1, 5)]
    def f(a, t):
        r, = glatt(P, t); r *= math.sqrt(max(0, 1 - max(0, (t - .9) / .1) ** 2)); y = -51 + 56 * t; x, z = math.cos(a) * r, math.sin(a) * r * .92; z *= 1.06 if z > 0 else .84; k = 1 + rausch((x, y, z), .09, .05)
        for qy in (-12, -21, -30):  # les points d'attache des muscles : de petits creux en paires sur le dos
            for sx in (-1, 1): d = (x - sx * 4.6) ** 2 + (y - qy) ** 2; z -= .42 * math.exp(-d / 1.1) if z > 0 else 0
        z -= .2 * math.exp(-x * x / 2.2) if z > 0 and -40 < y < 0 else 0; return (x * k, y, z * k + 4)
    o = netz('hinten', f, 180, 220, HINT); haare(o, 1500, .35, .95, .03, .95, Vector((0, -1, 0)), dorn=0)
    for x, y, r in ((-1.5, -51, 1.15), (1.5, -51, 1.15), (0, -50.4, 1.), (-1.1, -49.6, 1), (1.1, -49.6, 1)): s = netz('sp', lambda a, t, x=x, y=y, r=r: (x + math.cos(a) * r * (1 - t * .7), y + 1.5 - t * 4.2, 3 + math.sin(a) * r * (1 - t * .7)), 20, 10, VORN)
def kopf():
    P = [(0, .2), (.06, 4.4), (.18, 8.6), (.34, 11), (.5, 11.2), (.64, 9.2), (.76, 7.2), (.88, 6.4), (.96, 4.6), (1, 1)]
    def f(a, t):
        r, = glatt(P, t); y = -13 + 31 * t; x = math.cos(a) * r; z = math.sin(a) * r * (.62 if math.sin(a) > 0 else .42); z += 1.9 * math.exp(-((y - 10) / 5.5) ** 2) * max(0, math.sin(a))
        if z > 0:  # fossette et sillons rayonnants
            d = math.hypot(x, y + 1); an = math.atan2(y + 1, x); z -= 1.3 * math.exp(-d * d / 2.6) + .42 * max(0, math.cos(an * 8)) ** 8 * math.exp(-((d - 5.2) / 3.2) ** 2)
        return (x * (1 + rausch((x, y, z), .16, .05)), y, z + 9)
    o = netz('vorn', f, 160, 160, VORN); haare(o, 500, .35, .9, .03, .8, Vector((0, .9, .1)), lambda c: c.y > 1); haare(o, 420, .3, .8, .03, .9, Vector((0, -1, 0)), lambda c: c.y <= 1)
    netz('stiel', lambda a, t: (math.cos(a) * 2.6, -17 + t * 8, 6.5 + math.sin(a) * 2.4), 24, 6, VORN)
    for x, y, z, r in ((1.75, 17, 12.3, 1.35), (-1.75, 17, 12.3, 1.35), (4.1, 15.8, 12.4, .95), (-4.1, 15.8, 12.4, .95), (1.5, 14.4, 15.1, .9), (-1.5, 14.4, 15.1, .9), (4.2, 12.6, 14.4, .82), (-4.2, 12.6, 14.4, .82)): netz('a', lambda a, t, x=x, y=y, z=z, r=r: (x + math.cos(a) * math.sin(t * math.pi) * r, y + math.cos(t * math.pi) * r, z + math.sin(a) * math.sin(t * math.pi) * r), 28, 18, AUGE)
    for s in (1, -1):  # chélicères, crochets, palpes
        c = netz('che', lambda a, t: (s * (2.5 + t * .5) + math.cos(a) * 2.5 * math.sin(min(1, .18 + t) * math.pi * .86) ** .6, 16.5 + t * 3.4 + math.sin(a) * 2.1, 10 - t * 8.5), 40, 30, VORN); haare(c, 180, .5, 1.2, .035, .5, Vector((0, .3, -.8)))
        def zahn(a, t, s=s): r = .85 * (1 - t) ** .7 + .03; q = t * 1.9; return (s * (3.2 - math.sin(q) * 2.6) + math.cos(a) * r, 19.6 + math.sin(a) * r - t * .8, 1.6 - t * 4.6 + math.sin(q) * .6)
        netz('zahn', zahn, 20, 24, ZAHN); pts = [Vector((s * 5.5, 14, 7)), Vector((s * 8.6, 20.5, 10)), Vector((s * 7.4, 27, 6.5)), Vector((s * 5.6, 30, 3))]
        def palpe(a, t, p=pts): k = min(2, int(t * 3)); u = t * 3 - k; c = p[k].lerp(p[k + 1], u); d = (p[k + 1] - p[k]).normalized(); n1 = d.cross(Vector((0, 0, 1))).normalized(); n2 = d.cross(n1); r = [1.35, 1.15, 1.1][k] * (1 + .22 * math.cos(u * math.tau)) * (1 if t < .93 else max(.1, (1 - t) / .07)); return tuple(c + n1 * math.cos(a) * r + n2 * math.sin(a) * r)
        q = netz('palpe', palpe, 24, 60, BEIN); haare(q, 240, .4, 1.1, .032, .7, Vector((0, .9, -.3)))
# ---------- pattes : article le long de +x, longueur 40
def glied(P, nh, dorn, la, lb, knie):
    def f(a, t): r, = glatt(P, t, .02); e = min(t, 1 - t) / .03; r *= math.sqrt(max(.02, 1 - (1 - min(1, e)) ** 2)); x = t * 40; return (x, math.cos(a) * r * (1 + rausch((x, a, 0), .4, .07)), math.sin(a) * r)
    o = netz('g', f, 64, 260, BEIN); haare(o, nh, la, lb, .032, .8, Vector((1, 0, 0)), dorn=dorn)
TEILE = {'ober': ([(0, 1.9), (.05, 2.5), (.12, 2.2), (.35, 2.75), (.7, 2.35), (.9, 1.95), (.965, 2.35), (1, 1.7)], 300, 6, .5, 1.15, 1), 'mitte': ([(0, 1.6), (.05, 2.2), (.17, 2.15), (.215, 1.55), (.26, 1.95), (.55, 1.75), (.9, 1.3), (.965, 1.6), (1, 1.1)], 330, 9, .55, 1.25, 1), 'fuss': ([(0, 1.1), (.04, 1.45), (.12, 1.15), (.5, .86), (.62, .95), (.66, .78), (.93, .52), (1, .14)], 380, 6, .45, 1., 0)}
for n, a in TEILE.items(): glied(*a); bild(n, 20, 0, 46, 14, 12); weg()
hinterleib(); bild('hinten', 0, -24, 44, 66, 10); weg(); kopf(); bild('vorn', 0, 8, 40, 52, 10); weg()
hinterleib(); kopf(); bild('gesicht', 0, 0, 52, 52, 14, (0, 190, 62), (0, 8, 8)); weg()

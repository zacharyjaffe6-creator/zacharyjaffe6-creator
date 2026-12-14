"""Boîte à outils commune des plans 3D « Suisse » (Blender 4.0, Eevee, rendu sans écran via xvfb)."""
import bpy, bmesh, math
from mathutils import Vector

ROUGE = (0.70, 0.035, 0.03, 1)      # rouge suisse (#DA291C, linéaire)
ROUGE_SOMBRE = (0.38, 0.012, 0.01, 1)
BLANC = (0.88, 0.87, 0.86, 1)
CREME = (0.93, 0.90, 0.85, 1)


def reset(fond=ROUGE, res=50, fin=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.resolution_percentage = res
    sc.render.fps = 30
    sc.frame_start, sc.frame_end = 1, fin
    e = sc.eevee
    import os
    apercu = os.environ.get('QUALITE', 'apercu') == 'apercu'
    e.taa_render_samples = 16 if apercu else 48
    e.volumetric_samples = 24 if apercu else 64
    e.volumetric_tile_size = '16' if apercu else '8'
    e.use_gtao = True; e.gtao_distance = 0.6; e.gtao_factor = 1.2
    e.use_ssr = True; e.use_ssr_refraction = False
    e.use_bloom = True; e.bloom_intensity = 0.03; e.bloom_threshold = 1.2
    e.use_soft_shadows = True; e.shadow_cube_size = '1024' if apercu else '2048'; e.shadow_cascade_size = '1024' if apercu else '2048'
    sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('monde'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = fond
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    return sc


def mat(nom, couleur, rough=0.45, metal=0.0, coat=0.0, emission=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = couleur
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    if emission:
        b.inputs['Emission Color'].default_value = emission[0]
        b.inputs['Emission Strength'].default_value = emission[1]
    return m


def donner(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o


def biseau(o, w=0.03, seg=4):
    b = o.modifiers.new('biseau', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'
    b.harden_normals = True
    for p in o.data.polygons: p.use_smooth = True
    o.data.use_auto_smooth = True; o.data.auto_smooth_angle = math.radians(35)
    return o


def boite(dim, loc=(0, 0, 0), m=None, bev=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.scale = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    biseau(o, bev)
    if m: donner(o, m)
    return o


def fond_studio(m, taille=60, courbe=8):
    """Cyclorama : sol qui remonte en mur arrondi derrière les objets."""
    verts = []
    n = 40
    for i in range(n + 1):
        t = i / n
        if t < 0.5:
            y, z = -taille / 2 + t * 2 * (taille / 2), 0
        else:
            a = (t - 0.5) * 2 * math.pi / 2
            y, z = courbe * math.sin(a), courbe * (1 - math.cos(a))
        verts.append((y, z))
    me = bpy.data.meshes.new('cyclo')
    vs, fs = [], []
    for x in (-taille / 2, taille / 2):
        for y, z in verts:
            vs.append((x, y, z))
    nn = len(verts)
    for i in range(nn - 1):
        fs.append((i, i + 1, nn + i + 1, nn + i))
    # prolonge le mur vers le haut
    vs += [(-taille / 2, courbe, courbe + taille), (taille / 2, courbe, courbe + taille)]
    fs.append((nn - 1, len(vs) - 2, len(vs) - 1, 2 * nn - 1))
    me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new('cyclo', me); bpy.context.collection.objects.link(o)
    for p in o.data.polygons: p.use_smooth = True
    return donner(o, m)


def lumiere(loc, energie=600, taille=5, couleur=(1, 0.97, 0.93), cible=(0, 0, 0), type='AREA'):
    bpy.ops.object.light_add(type=type, location=loc)
    l = bpy.context.object; l.data.energy = energie; l.data.color = couleur
    if type == 'AREA': l.data.size = taille
    vise(l, cible)
    return l


def vise(o, cible):
    d = Vector(cible) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, cible=(0, 0, 0), focale=50, dof=None):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object; c.data.lens = focale
    vise(c, cible)
    if dof:
        c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector(cible) - Vector(loc)).length; c.data.dof.aperture_fstop = dof
    bpy.context.scene.camera = c
    return c


def engrenage(dents=16, r=1.0, ep=0.3, hauteur_dent=0.18, trou=0.25, rayons=0):
    """Roue dentée (couronne + dents trapézoïdales), extrudée."""
    bm = bmesh.new()
    pts = []
    for i in range(dents):
        a0 = 2 * math.pi * i / dents
        da = 2 * math.pi / dents
        for f, rr in ((0.0, r), (0.12, r + hauteur_dent), (0.38, r + hauteur_dent), (0.5, r)):
            a = a0 + f * da
            pts.append((rr * math.cos(a), rr * math.sin(a)))
        a = a0 + 0.75 * da
        pts.append((r * math.cos(a), r * math.sin(a)))
    vs = [bm.verts.new((x, y, -ep / 2)) for x, y in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.z += ep
    me = bpy.data.meshes.new('engrenage'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('engrenage', me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    if trou:
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=trou, depth=ep * 3)
        c = bpy.context.object
        b = o.modifiers.new('trou', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'
        c.hide_render = True; c.hide_viewport = True
    if rayons:
        for k in range(rayons):
            a = 2 * math.pi * k / rayons + math.pi / rayons
            rm = (trou + r * 0.8) / 2
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 0.22, depth=ep * 3, location=(rm * math.cos(a), rm * math.sin(a), 0))
            c = bpy.context.object
            b = o.modifiers.new(f'r{k}', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'
            c.hide_render = True; c.hide_viewport = True
    biseau(o, 0.015, 3)
    return o


def rendre(chemin):
    sc = bpy.context.scene
    sc.render.filepath = chemin
    sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(write_still=True)

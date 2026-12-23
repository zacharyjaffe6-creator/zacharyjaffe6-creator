# Scènes 3D réalistes « tech » pour ELZAK — Blender 4.2 LTS, Cycles + OIDN.
# Usage : blender42 -b --factory-startup -P scenes.py -- <scene> <largeur> <samples> [sortie.png]
import bpy, sys, os, math
from mathutils import Vector

ICI = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(ICI, 'tex')
HDRI = '/opt/blender-4.2.23-linux-x64/4.2/datafiles/studiolights/world/'
ROUGE = (0.80, 0.0, 0.02, 1)


# ---------- base ----------
def reset(largeur, samples, fond_hdri='interior.exr', force=1.0, rot=0.0, fond_visible=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8
    sc.cycles.transmission_bounces = 8
    sc.cycles.glossy_bounces = 4
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = largeur
    sc.render.resolution_y = int(largeur * 16 / 9)
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('monde'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI + fond_hdri)
    mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value[2] = rot
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = force
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    if fond_visible is not None:
        # la lumière vient de l'HDRI, mais la caméra voit une couleur unie
        lp = nt.nodes.new('ShaderNodeLightPath'); bg2 = nt.nodes.new('ShaderNodeBackground')
        bg2.inputs['Color'].default_value = fond_visible; bg2.inputs['Strength'].default_value = 1
        mx = nt.nodes.new('ShaderNodeMixShader')
        mxm = nt.nodes.new('ShaderNodeMath'); mxm.operation = 'MAXIMUM'
        nt.links.new(lp.outputs['Is Camera Ray'], mxm.inputs[0]); nt.links.new(lp.outputs['Is Glossy Ray'], mxm.inputs[1])
        nt.links.new(mxm.outputs[0], mx.inputs[0])
        nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(bg2.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs[0])
    else:
        nt.links.new(bg.outputs[0], out.inputs[0])
    return sc


def principled(nom, couleur=(0.8, 0.8, 0.8, 1), metal=0.0, rugo=0.4, transm=0.0, ior=1.45,
               emis=None, emis_force=0.0, coat=0.0, aniso=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = couleur
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rugo
    b.inputs['Transmission Weight'].default_value = transm
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Anisotropic'].default_value = aniso
    if emis:
        b.inputs['Emission Color'].default_value = emis
        b.inputs['Emission Strength'].default_value = emis_force
    return m


def mat_image(nom, fichier, emis_force=0.0, rugo=0.35, coat=0.0, alpha=True, ecran=False):
    """Matériau d'interface : l'image sert de couleur (+ émission optionnelle), l'alpha découpe."""
    m = bpy.data.materials.new(nom); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, fichier))
    im.interpolation = 'Cubic'
    if ecran:  # dalle noire brillante : l'image n'existe que par sa lumière
        b.inputs['Base Color'].default_value = (0.0, 0.0, 0.0, 1)
        b.inputs['Specular IOR Level'].default_value = 0.15
    else:
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rugo
    b.inputs['Coat Weight'].default_value = coat
    if emis_force:
        nt.links.new(im.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emis_force
    if alpha:
        nt.links.new(im.outputs['Alpha'], b.inputs['Alpha'])
    return m, im.image.size[0] / im.image.size[1]


def donner(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o


def boite(nom, dim, loc=(0, 0, 0), rot=(0, 0, 0), biseau=0.01, seg=6, m=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = nom; o.scale = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if biseau:
        bv = o.modifiers.new('biseau', 'BEVEL'); bv.width = biseau; bv.segments = seg
        bv.limit_method = 'ANGLE'; bv.harden_normals = True
        bpy.ops.object.shade_smooth()
    if m: donner(o, m)
    return o


def plan_image(nom, m, larg, ratio, loc, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = nom; o.scale = (larg, larg / ratio, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    donner(o, m)
    if parent: o.parent = parent
    return o


def carte_verre(nom, fichier, larg, loc, rot, verre, emis=0.6, epais=0.012, rayon=None):
    """Plaque de verre arrondie + interface posée dessus."""
    m, ratio = mat_image('ui_' + nom, fichier, emis_force=emis, rugo=0.3)
    h = larg / ratio
    vide = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(vide)
    vide.location = loc; vide.rotation_euler = rot
    plaque = boite(nom + '_verre', (larg * 1.02, h * 1.04, epais), biseau=rayon or min(larg, h) * 0.08, seg=8, m=verre)
    plaque.parent = vide
    ui = plan_image(nom + '_ui', m, larg, ratio, (0, 0, epais / 2 + 0.0008))
    ui.parent = vide
    return vide


def lumiere(nom, type_, loc, force, taille=1.0, couleur=(1, 1, 1), cible=None, rot=None):
    l = bpy.data.lights.new(nom, type_); l.energy = force; l.color = couleur
    if type_ == 'AREA': l.size = taille; l.shape = 'DISK'
    o = bpy.data.objects.new(nom, l); bpy.context.collection.objects.link(o); o.location = loc
    o.visible_camera = False
    if cible is not None: vise(o, cible)
    if rot: o.rotation_euler = rot
    return o


def vise(o, cible):
    d = Vector(cible) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, cible, focale=50, mise_au_point=None, ouverture=2.8):
    c = bpy.data.cameras.new('cam'); c.lens = focale; c.sensor_width = 36
    o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o)
    o.location = loc; vise(o, cible)
    bpy.context.scene.camera = o
    if mise_au_point is not None:
        c.dof.use_dof = True
        c.dof.focus_distance = (Vector(mise_au_point) - Vector(loc)).length
        c.dof.aperture_fstop = ouverture
    return o


def fond_studio(couleur, rugo=0.6, taille=20):
    """Cyclorama : sol qui remonte en arrière sans arête visible."""
    bpy.ops.mesh.primitive_plane_add(size=taille)
    o = bpy.context.object; o.name = 'cyclo'
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT')
    bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data
    for v in me.vertices:
        if v.co.y > 0: v.select = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.extrude_region_move(TRANSFORM_OT_translate={'value': (0, 0, taille / 2)})
    bpy.ops.object.mode_set(mode='OBJECT')
    bv = o.modifiers.new('courbe', 'BEVEL'); bv.width = 2.5; bv.segments = 24; bv.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth()
    o.location.y = 1.5
    donner(o, principled('fond', couleur, rugo=rugo))
    return o


def sol_brillant(couleur=(0.004, 0.004, 0.005, 1), rugo=0.18, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, z))
    o = bpy.context.object; o.name = 'sol'
    return donner(o, principled('sol', couleur, rugo=rugo, coat=0.6))


def glare(force=0.0, taille=8, seuil=0.9):
    sc = bpy.context.scene; sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear()
    rl = nt.nodes.new('CompositorNodeRLayers'); comp = nt.nodes.new('CompositorNodeComposite')
    g = nt.nodes.new('CompositorNodeGlare'); g.glare_type = 'FOG_GLOW'; g.quality = 'HIGH'
    g.size = taille; g.threshold = seuil; g.mix = force
    nt.links.new(rl.outputs['Image'], g.inputs['Image']); nt.links.new(g.outputs['Image'], comp.inputs['Image'])


# ---------- objets ----------
def portable(loc=(0, 0, 0), rot_z=0.0, ouverture=108, ecran='tableur.png', ecran_force=2.2):
    alu = principled('alu', (0.36, 0.37, 0.39, 1), metal=1.0, rugo=0.32, aniso=0.3)
    noir = principled('touches', (0.012, 0.012, 0.013, 1), rugo=0.55)
    bordure = principled('bordure', (0.005, 0.005, 0.006, 1), rugo=0.08, coat=1.0)
    racine = bpy.data.objects.new('portable', None); bpy.context.collection.objects.link(racine)
    L, P, E = 0.304, 0.212, 0.011
    base = boite('base', (L, P, E), (0, 0, E / 2), biseau=0.006, seg=8, m=alu); base.parent = racine
    # clavier : rangées de touches
    tw, gap = 0.0165, 0.0026
    k = boite('touche', (tw, tw, 0.0016), (-(L / 2) + 0.022 + tw / 2, P / 2 - 0.03, E + 0.0004), biseau=0.0011, seg=3, m=noir)
    a1 = k.modifiers.new('x', 'ARRAY'); a1.count = 14; a1.relative_offset_displace = (1 + gap / tw, 0, 0)
    a2 = k.modifiers.new('y', 'ARRAY'); a2.count = 5; a2.relative_offset_displace = (0, -(1 + gap / tw), 0)
    k.parent = racine
    pave = boite('pave', (0.12, 0.075, 0.0006), (0, -P / 2 + 0.05, E), biseau=0.003, seg=4,
                 m=principled('pave', (0.30, 0.31, 0.33, 1), metal=1.0, rugo=0.18)); pave.parent = racine
    # charnière + écran
    charn = bpy.data.objects.new('charniere', None); bpy.context.collection.objects.link(charn)
    charn.parent = racine; charn.location = (0, P / 2 - 0.004, E)
    charn.rotation_euler = (math.radians(ouverture - 90) * -1 + math.radians(0), 0, 0)
    charn.rotation_euler = (math.radians(90 - ouverture) + math.radians(0), 0, 0)
    capot = boite('capot', (L, 0.006, P - 0.004), (0, 0.003, (P - 0.004) / 2), biseau=0.004, seg=8, m=alu); capot.parent = charn
    cadre = boite('cadre', (L - 0.004, 0.0008, P - 0.008), (0, -0.0004, (P - 0.004) / 2), biseau=0.003, seg=4, m=bordure)
    cadre.parent = charn
    m, ratio = mat_image('ecran', ecran, emis_force=ecran_force, rugo=0.05, coat=0.0, alpha=False, ecran=True)
    lw = L - 0.024
    e = plan_image('ecran', m, lw, ratio, (0, -0.0012, (P - 0.004) / 2 + 0.002), rot=(math.radians(90), 0, 0))
    e.parent = charn
    racine.location = loc; racine.rotation_euler = (0, 0, rot_z)
    return racine


def tasse(loc):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.042, depth=0.095, location=(loc[0], loc[1], 0.0475))
    o = bpy.context.object
    s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = 0.004
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for p in o.data.polygons:
        if p.normal.z > 0.9: p.select = True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='FACE'); bpy.ops.object.mode_set(mode='OBJECT')
    bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.002; bv.segments = 4; bv.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth()
    donner(o, principled('ceramique', (0.9, 0.9, 0.88, 1), rugo=0.12, coat=0.5))
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.038, depth=0.002, location=(loc[0], loc[1], 0.08))
    donner(bpy.context.object, principled('cafe', (0.03, 0.012, 0.004, 1), rugo=0.05))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.024, minor_radius=0.0055, location=(loc[0] + 0.046, loc[1], 0.05),
                                     rotation=(math.radians(90), 0, 0))
    bpy.ops.object.shade_smooth(); donner(bpy.context.object, bpy.data.materials['ceramique'])


def orbe(loc, r=0.35, force=30):
    """Sphère de verre avec un cœur rouge et une croix suisse lumineuse."""
    verre = principled('verre_orbe', (1, 1, 1, 1), rugo=0.04, transm=1.0, ior=1.45)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=loc)
    bpy.ops.object.shade_smooth(); donner(bpy.context.object, verre)
    coeur = principled('coeur', (0, 0, 0, 1), emis=ROUGE, emis_force=force)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r * 0.55, location=loc)
    bpy.ops.object.shade_smooth(); donner(bpy.context.object, coeur)
    blanc = principled('croix', (0, 0, 0, 1), emis=(1, 1, 1, 1), emis_force=force * 3)
    a = r * 0.36; b = a * 0.33
    vers = Vector(loc) + Vector((0, -r * 0.58, 0))
    boite('croix_v', (b, 0.02, a), tuple(vers), biseau=0.004, seg=3, m=blanc)
    boite('croix_h', (a, 0.02, b), tuple(vers), biseau=0.004, seg=3, m=blanc)
    # anneaux de verre
    anneau = principled('anneau', (0.9, 0.92, 1, 1), metal=0.0, rugo=0.08, transm=1.0)
    for i, (rr, rx, ry) in enumerate([(1.55, 72, 10), (1.85, 64, -18), (2.2, 80, 25)]):
        bpy.ops.mesh.primitive_torus_add(major_radius=r * rr, minor_radius=r * 0.018, major_segments=160, minor_segments=16,
                                         location=loc, rotation=(math.radians(rx), math.radians(ry), 0))
        bpy.ops.object.shade_smooth(); donner(bpy.context.object, anneau)


# ---------- scènes ----------
def s1_tableur(L, S):
    reset(L, S, 'interior.exr', force=0.6, rot=1.2, fond_visible=None)
    fond_studio((0.40, 0.39, 0.37, 1), rugo=0.7)
    portable((0, 0, 0), rot_z=math.radians(-12), ouverture=110, ecran_force=1.0)
    tasse((-0.25, 0.10))
    lumiere('cle', 'AREA', (-0.9, -0.6, 1.1), 90, taille=1.2, couleur=(1, 0.95, 0.88), cible=(0, 0, 0.1))
    lumiere('contre', 'AREA', (0.8, 1.0, 0.8), 60, taille=0.8, couleur=(0.85, 0.9, 1), cible=(0, 0, 0.1))
    camera((0.30, -0.86, 0.30), (0.05, 0.03, 0.12), focale=50, mise_au_point=(0.0, 0.06, 0.10), ouverture=2.8)


def s2_chaos(L, S):
    reset(L, S, 'interior.exr', force=0.35, rot=1.2)
    fond_studio((0.42, 0.42, 0.43, 1), rugo=0.7)
    portable((0, 0.25, 0), rot_z=math.radians(-8), ouverture=110, ecran_force=0.9)
    verre = principled('verre_givre', (1, 1, 1, 1), rugo=0.32, transm=1.0, ior=1.45)
    fiches = [('fiche_tableur.png', (-0.09, -0.02, 0.20), (80, 0, 14)),
              ('fiche_mail.png', (0.03, -0.08, 0.27), (84, 0, -6)),
              ('fiche_dossier.png', (0.13, 0.00, 0.17), (78, 0, -22))]
    for i, (f, l, r) in enumerate(fiches):
        carte_verre(f'fiche{i}', f, 0.15, l, tuple(math.radians(x) for x in r), verre, emis=0.12)
    mails = [(-0.16, -0.14, 0.33, 86, 0, 18), (0.15, -0.16, 0.36, 82, 0, -20), (-0.13, -0.05, 0.42, 88, 6, 10),
             (0.16, -0.03, 0.10, 76, -4, -25), (-0.18, 0.02, 0.09, 74, 5, 28), (0.0, -0.20, 0.44, 90, 0, -3)]
    for i, (x, y, z, rx, ry, rz) in enumerate(mails):
        carte_verre(f'mail{i}', f'mail_{i}.png', 0.13, (x, y, z), tuple(math.radians(a) for a in (rx, ry, rz)), verre, emis=0.12)
    lumiere('cle', 'AREA', (-0.9, -0.8, 1.2), 60, taille=1.4, couleur=(1, 0.96, 0.9), cible=(0, 0, 0.2))
    lumiere('contre', 'AREA', (0.7, 0.9, 1.0), 90, taille=1.0, couleur=(0.85, 0.9, 1), cible=(0, 0, 0.2))
    camera((0.0, -0.78, 0.28), (0.0, 0.0, 0.255), focale=50, mise_au_point=(0.03, -0.08, 0.27), ouverture=2.2)


def s3_bascule(L, S):
    reset(L, S, 'night.exr', force=0.0, fond_visible=(0.0, 0.0, 0.0, 1))
    sol_brillant(z=0.0)
    orbe((0, 0, 0.55), r=0.32, force=6)
    lumiere('rim_g', 'AREA', (-1.6, 0.8, 1.2), 300, taille=1.0, couleur=(1, 0.2, 0.2), cible=(0, 0, 0.5))
    lumiere('rim_d', 'AREA', (1.6, 0.8, 1.4), 220, taille=1.0, couleur=(0.6, 0.7, 1), cible=(0, 0, 0.5))
    lumiere('haut', 'AREA', (0, -0.4, 2.4), 120, taille=1.5, couleur=(1, 1, 1), cible=(0, 0, 0.5))
    camera((0.0, -3.3, 0.62), (0, 0, 0.62), focale=50)
    glare(0.1, 8, 1.5)


def s4_metiers(L, S):
    reset(L, S, 'night.exr', force=0.0, fond_visible=(0.0, 0.0, 0.0, 1))
    sol_brillant(z=0.0)
    orbe((0, 0.9, 0.62), r=0.22, force=5)
    verre = principled('verre_fume', (0.55, 0.56, 0.6, 1), rugo=0.22, transm=1.0, ior=1.45)
    pos = [(-0.36, 0.0, 1.10, -10, 18), (0.34, 0.05, 0.86, 8, -16), (-0.30, -0.15, 0.58, -6, 14), (0.32, -0.10, 0.32, 10, -20)]
    for i, (x, y, z, rx, rz) in enumerate(pos):
        carte_verre(f'carte{i}', f'carte_{i}.png', 0.52, (x, y, z), (math.radians(90 + rx), 0, math.radians(rz)), verre,
                    emis=1.2, epais=0.02)
    lumiere('rim_g', 'AREA', (-1.6, 0.6, 1.3), 260, taille=1.2, couleur=(1, 0.18, 0.18), cible=(0, 0, 0.7))
    lumiere('rim_d', 'AREA', (1.6, 0.3, 1.5), 200, taille=1.2, couleur=(0.6, 0.7, 1), cible=(0, 0, 0.7))
    lumiere('face', 'AREA', (0, -2.0, 1.4), 60, taille=2.0, couleur=(1, 1, 1), cible=(0, 0, 0.7))
    camera((0.0, -3.0, 0.75), (0, 0.1, 0.72), focale=45, mise_au_point=(0, -0.05, 0.72), ouverture=4.0)
    glare(0.1, 8, 1.5)


SCENES = {'tableur': s1_tableur, 'chaos': s2_chaos, 'bascule': s3_bascule, 'metiers': s4_metiers}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    nom, L, S = a[0], int(a[1]), int(a[2])
    sortie = a[3] if len(a) > 3 else os.path.join(ICI, '..', '..', 'work', 'tech', 'styleframes', nom + '.png')
    SCENES[nom](L, S)
    sc = bpy.context.scene
    sc.render.filepath = os.path.abspath(sortie)
    bpy.ops.render.render(write_still=True)
    print('ECRIT', sc.render.filepath)

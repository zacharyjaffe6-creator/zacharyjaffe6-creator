"""ELZAK Motion Studio — bibliothèque Blender (4.2 LTS, Cycles/EEVEE Next).
Matériaux PBR, éclairages, caméras réutilisables. Import :
    import sys; sys.path.insert(0, '<chemin>/ELZAK-MOTION-STUDIO/shaders/blender'); import elzak_lib as ez
"""
import bpy, math
from mathutils import Vector

# ── couleurs de marque (linéaires approx. depuis sRGB) ──
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)
VIOLET, LAVANDE, ENCRE, FOND = srgb('#5B4BF0'), srgb('#8C80FF'), srgb('#111114'), srgb('#E7E6EB')

# ── scène ──
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene

def moteur(sc, nom='CYCLES', samples=64, res=(1080, 1920), pct=100, denoise=True):
    sc.render.engine = 'CYCLES' if nom == 'CYCLES' else 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = pct
    if nom == 'CYCLES':
        sc.cycles.samples = samples; sc.cycles.use_denoising = denoise
        sc.cycles.device = 'CPU'  # pas de GPU ici ; passer à 'GPU' sur machine équipée
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def _mat(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    return m, m.node_tree.nodes['Principled BSDF']

# ── matériaux ──
def verre_liquide(nom='EZ_VerreLiquide', teinte=(1, 1, 1, 1), ior=1.45, rugosite=0.02, dispersion=0.0):
    """Verre « liquid glass » : transmission totale, IOR verre, léger revêtement (coat) pour le reflet spéculaire."""
    m, b = _mat(nom)
    b.inputs['Base Color'].default_value = teinte; b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['IOR'].default_value = ior; b.inputs['Roughness'].default_value = rugosite
    b.inputs['Coat Weight'].default_value = 0.6; b.inputs['Coat Roughness'].default_value = 0.0
    return m

def verre_depoli(nom='EZ_VerreDepoli', teinte=(1, 1, 1, 1)):
    return verre_liquide(nom, teinte, rugosite=0.35)

def verre_teinte(nom='EZ_VerreViolet'):
    return verre_liquide(nom, (0.55, 0.5, 1.0, 1), rugosite=0.05)

def chrome(nom='EZ_Chrome'):
    m, b = _mat(nom); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.04
    b.inputs['Base Color'].default_value = (0.95, 0.95, 0.97, 1); return m

def metal_poli(nom='EZ_MetalPoli', couleur=(0.8, 0.8, 0.82, 1)):
    m, b = _mat(nom); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.12
    b.inputs['Base Color'].default_value = couleur; return m

def aluminium_brosse(nom='EZ_AluBrosse', couleur=(0.78, 0.78, 0.80, 1)):
    """Anisotropie + bruit étiré = brossage réaliste (Cycles)."""
    m, b = _mat(nom); nt = m.node_tree
    b.inputs['Metallic'].default_value = 1; b.inputs['Base Color'].default_value = couleur
    b.inputs['Anisotropic'].default_value = 0.8
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 400)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nz.inputs['Detail'].default_value = 8
    rmp = nt.nodes.new('ShaderNodeMapRange'); rmp.inputs['To Min'].default_value = 0.18; rmp.inputs['To Max'].default_value = 0.32
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], rmp.inputs['Value']); nt.links.new(rmp.outputs['Result'], b.inputs['Roughness'])
    return m

def translucide(nom='EZ_Translucide', couleur=LAVANDE):
    m, b = _mat(nom); b.inputs['Base Color'].default_value = couleur
    b.inputs['Subsurface Weight'].default_value = 0.6; b.inputs['Roughness'].default_value = 0.3
    b.inputs['Transmission Weight'].default_value = 0.3; return m

def plastique_mat(nom='EZ_Mat', couleur=ENCRE, rugosite=0.45):
    m, b = _mat(nom); b.inputs['Base Color'].default_value = couleur; b.inputs['Roughness'].default_value = rugosite; return m

def emission(nom='EZ_Ecran', couleur=(1, 1, 1, 1), force=1.0, image=None):
    """Écran : émission (image réelle d'interface si fournie)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = force
    if image:
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(image); nt.links.new(tx.outputs['Color'], em.inputs['Color'])
    else:
        em.inputs['Color'].default_value = couleur
    nt.links.new(em.outputs['Emission'], out.inputs['Surface']); return m

# ── monde / éclairages ──
def monde(couleur=(0.02, 0.02, 0.025, 1), force=1.0, hdri=None):
    w = bpy.data.worlds.new('EZ_Monde'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = force
    if hdri:
        env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hdri); nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = couleur
    return w

def _zone(nom, loc, puissance, taille, couleur=(1, 1, 1), cible=(0, 0, 0), forme='RECTANGLE', sx=None):
    d = bpy.data.lights.new(nom, 'AREA'); d.energy = puissance; d.size = taille; d.color = couleur; d.shape = forme
    if sx: d.size_y = sx
    o = bpy.data.objects.new(nom, d); bpy.context.collection.objects.link(o); o.location = loc
    vise(o, cible); return o

def vise(o, cible):
    o.rotation_euler = (Vector(cible) - o.location).to_track_quat('-Z', 'Y').to_euler()

def eclairage(preset='studio', cible=(0, 0, 0)):
    """Presets : studio (produit 3 points softbox), cinema (clé dure + contre violet), softbox (une grande boîte),
    contour (rim lights pour verre/métal), sombre (studio noir premium, bandes de lumière pour reflets)."""
    L = []
    if preset == 'studio':
        L += [_zone('Cle', (2.5, -3, 3), 900, 3, cible=cible), _zone('Remplissage', (-3, -2, 1.5), 250, 4, cible=cible),
              _zone('Contre', (0, 3, 3), 600, 2, cible=cible)]
    elif preset == 'cinema':
        L += [_zone('Cle', (3, -2, 2.5), 1200, 0.8, cible=cible), _zone('ContreViolet', (-2, 3, 2), 900, 1.5, VIOLET[:3], cible=cible)]
    elif preset == 'softbox':
        L += [_zone('Softbox', (0, -2.5, 3.5), 1500, 5, cible=cible)]
    elif preset == 'contour':
        L += [_zone('RimG', (-3, 1.5, 1), 800, 0.3, sx=4, cible=cible), _zone('RimD', (3, 1.5, 1), 800, 0.3, sx=4, cible=cible)]
    elif preset == 'sombre':
        L += [_zone('Bande1', (-2.5, -1, 2), 700, 0.25, sx=5, cible=cible), _zone('Bande2', (2.5, -1, 2), 700, 0.25, sx=5, cible=cible),
              _zone('Haut', (0, 0, 4), 400, 2, cible=cible)]
    return L

def volumetrique(densite=0.02):
    """Brume volumétrique (rayons de lumière). Coûteux : à n'activer que pour les plans qui l'exigent."""
    w = bpy.context.scene.world; nt = w.node_tree
    vol = nt.nodes.new('ShaderNodeVolumePrincipled'); vol.inputs['Density'].default_value = densite
    nt.links.new(vol.outputs['Volume'], nt.nodes['World Output'].inputs['Volume'])

# ── caméras ──
def camera(loc=(0, -6, 1.2), cible=(0, 0, 0.5), focale=50, dof=None, fstop=2.8):
    d = bpy.data.cameras.new('EZ_Cam'); d.lens = focale
    o = bpy.data.objects.new('EZ_Cam', d); bpy.context.collection.objects.link(o); o.location = loc; vise(o, cible)
    if dof is not None:
        d.dof.use_dof = True; d.dof.focus_distance = dof; d.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o; return o

CAMERAS = {  # presets (loc, cible, focale)
    'produit_face': ((0, -6, 1.0), (0, 0, 0.6), 85),
    'heros_34': ((3.5, -4.5, 1.8), (0, 0, 0.5), 50),
    'macro': ((0.6, -1.2, 0.4), (0, 0, 0.3), 100),
    'plongee': ((0, -2.5, 5), (0, 0, 0), 35),
}

def travelling(cam, cles):
    """cles = [(image, (x,y,z)), ...] — images-clés de position, interpolation Bézier douce."""
    for f, p in cles:
        cam.location = p; cam.keyframe_insert('location', frame=f)

def sol(couleur=FOND, rugosite=0.35, taille=40):
    bpy.ops.mesh.primitive_plane_add(size=taille); o = bpy.context.object
    o.data.materials.append(plastique_mat('EZ_Sol', couleur, rugosite)); return o

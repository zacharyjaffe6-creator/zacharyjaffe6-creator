# Objets ELZAK prêts à poser dans n'importe quelle scène Blender. Couleurs, verre et formes validés le 26.12.2026 (direction « nuit violette »).
import math
import bpy
from . import studio_verre as S
VIOLET = '#5B4BF0'

def goutte_verre(nom='EZ_Goutte', rayon=0.46):
    """Goutte de verre clair ; clé de forme « goutte » : 1 = sphère, 0 = plaque 3,5 × 2,25."""
    o, k = S.goutte(nom, 3.5, 2.25, 0.2, 0.2, 0.08, rayon); k.value = 1; o.data.materials.append(S.verre(nom + '_mat', '#F1EFFF', 0.01, 1.5, 0.15)); return o, k
def plaque_depolie(nom='EZ_Plaque', w=3.5, h=2.25):
    o, _ = S.goutte(nom, w, h, 0.2, 0.2, 0.08, 0.46); o.data.materials.append(S.verre(nom + '_mat', '#BDB7E2', 0.3, 1.45, grain=0.15)); return o
def bloc_verre(nom='EZ_Bloc', w=2.4, h=0.3, ep=0.15, texture=None):
    """Bloc de verre épais, avec contenu PNG transparent facultatif posé sur sa face."""
    o, _ = S.goutte(nom, w, h, ep, 0.08, 0.055, 0.105); o.data.materials.append(S.verre(nom + '_mat', '#F1EFFF', 0.02, 1.5, 0.15, coat=0.3))
    if texture: p = S.plan(nom + '_txt', w, h); p.parent = o; p.location.z = ep / 2 + 0.002; p.data.materials.append(S.decalque(nom + '_dec', [texture], 1.0))
    return o
def pastille_violette(nom='EZ_Pastille', w=0.73, h=0.19):
    o = S.boite(nom, w, h, 0.05, h / 2 - 0.005, 0.02); o.data.materials.append(S.verre(nom + '_mat', '#6C5DF5', 0.05, 1.3, emission='#7767EF', force=0.55)); return o
def studio_nuit(sol=-1.75):
    """Éclairage validé : boîte à lumière en haut à gauche, deux liserés, bande haute ; le fond n'est pas sali par les lampes."""
    fond = S.cyclo('#12111A', 0.22, sol); k = 1.2
    for a in (('cle', (-3.6, -4.2, 4.6), 800 * k, 3.0, 3.0), ('contour_g', (-4.4, 1.8, 0.6), 380 * k, 0.2, 5.0), ('contour_d', (4.4, 1.8, 0.8), 460 * k, 0.2, 5.0, '#A79CFF'), ('bande', (0.5, -2.6, 5.2), 240 * k, 5.0, 0.3)): S.exclure(S.zone(*a), [fond])
    S.monde(0.4); lueurs(); return fond
def lueurs(liste=(((-2.6, 3.4, 1.7), 8, 6, '#6250D0', 0.42), ((2.8, 3.2, 1.3), 5, 5, '#9A8FE0', 0.22), ((0.6, 3.6, 3.2), 6, 3, '#FFFFFF', 0.45))):
    """Grandes lueurs floues derrière l'objet : c'est ce que le verre réfracte (sans elles, le verre paraît vide)."""
    for n, (loc, w, h, coul, f) in enumerate(liste):
        p = S.plan(f'EZ_Lueur{n}', w, h); p.location = loc; p.rotation_euler.x = math.pi / 2
        m = bpy.data.materials.new(p.name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = lambda t: nt.nodes.new('ShaderNode' + t); lie = nt.links.new
        c, mp, g, r, e, t, x, o = [N(k) for k in ('TexCoord', 'Mapping', 'TexGradient', 'MapRange', 'Emission', 'BsdfTransparent', 'MixShader', 'OutputMaterial')]
        g.gradient_type = 'SPHERICAL'; mp.inputs['Scale'].default_value = (2, 2, 2); r.interpolation_type = 'SMOOTHERSTEP'; e.inputs[0].default_value = S.srgb(coul); e.inputs[1].default_value = f
        lie(c.outputs['Object'], mp.inputs[0]); lie(mp.outputs[0], g.inputs[0]); lie(g.outputs['Fac'], r.inputs['Value']); lie(r.outputs[0], x.inputs[0]); lie(t.outputs[0], x.inputs[1]); lie(e.outputs[0], x.inputs[2]); lie(x.outputs[0], o.inputs[0]); p.data.materials.append(m)

# Compléments V3 au module studio_verre (inchangé) : bloc aux faces vraiment planes, décalque qui se dévoile avec le bloc, ombre de contact.
import bpy, bmesh, math
from mathutils import Vector

def bloc(nom, w, h, p, rx, rz, rho, m=20):
    """Comme S.goutte (bloc ↔ sphère sans couture), mais les points d'axe sont dédoublés : les faces du bloc sont exactement planes,
    donc les reflets et les arêtes restent droits et précis."""
    bm = bmesh.new(); g = [(-1, math.tan(k / m * math.pi / 4)) for k in range(m, -1, -1)] + [(1, math.tan(k / m * math.pi / 4)) for k in range(m + 1)]
    vus = {}; infos = []
    def v(c, s):
        n = Vector([a * b for a, b in zip(c, s)]).normalized(); cle = (tuple(s), tuple(round(x, 5) for x in c))
        if cle not in vus: vus[cle] = bm.verts.new(n + Vector(s) * 0.01); infos.append((n, s))
        return vus[cle]
    for ax in range(3):
        for sg in (-1, 1):
            q = []
            for sa, a in g:
                l = []
                for sb, b in g:
                    c = [0, 0, 0]; s = [0, 0, 0]; c[ax], s[ax] = 1.0, sg; c[(ax + 1) % 3], s[(ax + 1) % 3] = a, sa; c[(ax + 2) % 3], s[(ax + 2) % 3] = b, sb; l.append(v(c, s))
                q.append(l)
            for i in range(len(g) - 1):
                for j in range(len(g) - 1):
                    f = (q[i][j], q[i + 1][j], q[i + 1][j + 1], q[i][j + 1]); bm.faces.new(f if sg > 0 else f[::-1])
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); r = (rx, rx, rz); d = (w / 2 - rx, h / 2 - rx, p / 2 - rz)
    for k, (n, s) in zip(me.vertices, infos): k.co = [r[a] * n[a] + s[a] * d[a] for a in range(3)]
    for pg in me.polygons: pg.use_smooth = True
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    so = o.modifiers.new('soude', 'WELD'); so.merge_threshold = 0.0004            # en sphère, les points dédoublés se rejoignent : aucune couture
    wn = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); wn.weight = 100
    o.shape_key_add(name='base'); kg = o.shape_key_add(name='goutte')
    for (n, s), kv in zip(infos, kg.data): kv.co = n * rho
    return o, kg

class _N:
    def __init__(self, nt): self.nt = nt
    def __call__(self, t, **k):
        n = self.nt.nodes.new('ShaderNode' + t)
        for a, b in k.items(): setattr(n, a, b)
        return n
    def op(self, quoi, a, b=None, clamp=False):
        n = self('Math', operation=quoi, use_clamp=clamp)
        for i, x in enumerate((a, b)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: self.nt.links.new(x, n.inputs[i])
        return n.outputs[0]
    def val(self, nom, v=1.0): n = self('Value', name=nom); n.outputs[0].default_value = v; return n.outputs[0]

def _mat(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; m.node_tree.nodes.clear(); return m, _N(m.node_tree), m.node_tree.links.new

def decalque(nom, image, w, h, bas=False, marge=0.02, doux=0.05):
    """Contenu lumineux qui ne dépasse jamais du bloc : « cw » et « ch » = taille actuelle du bloc ; le bord coupé est fondu."""
    m, N, lie = _mat(nom); uv = N('UVMap', uv_map='UV'); t = N('TexImage', extension='CLIP', interpolation='Cubic'); t.image = bpy.data.images.load(image, check_existing=True); lie(uv.outputs[0], t.inputs[0])
    s = N('SeparateXYZ'); lie(uv.outputs[0], s.inputs[0]); x = N.op('MULTIPLY', s.outputs[0], w); y = N.op('MULTIPLY', s.outputs[1] if bas else N.op('SUBTRACT', 1.0, s.outputs[1]), h)
    mx = N.op('DIVIDE', N.op('SUBTRACT', N.op('SUBTRACT', N.val('cw', w), marge), x), doux, True); my = N.op('DIVIDE', N.op('SUBTRACT', N.op('SUBTRACT', N.val('ch', h), marge), y), doux, True)
    g = N('NewGeometry'); face = N.op('SUBTRACT', 1.0, g.outputs['Backfacing'], True)
    al = N.op('MULTIPLY', N.op('MULTIPLY', N.op('MULTIPLY', mx, my), N.op('MULTIPLY', face, N.val('opacite'))), t.outputs['Alpha'])
    e = N('Emission'); lie(t.outputs['Color'], e.inputs[0]); tr = N('BsdfTransparent'); mi = N('MixShader'); o = N('OutputMaterial')
    lie(al, mi.inputs[0]); lie(tr.outputs[0], mi.inputs[1]); lie(e.outputs[0], mi.inputs[2]); lie(mi.outputs[0], o.inputs[0]); return m, m.node_tree.nodes

def ombre(nom):
    """Rectangle noir au bord fondu (largeur du fondu = « doux ») : l'ombre de contact qui donne du poids au verre."""
    m, N, lie = _mat(nom); uv = N('UVMap', uv_map='UV'); s = N('SeparateXYZ'); lie(uv.outputs[0], s.inputs[0]); d = N.val('doux', 0.1); r = []
    for i, k in enumerate('WH'):
        q = N.op('MULTIPLY', N.op('SUBTRACT', 0.5, N.op('ABSOLUTE', N.op('SUBTRACT', s.outputs[i], 0.5))), N.val(k)); q = N.op('DIVIDE', q, d, True)
        r.append(N.op('MULTIPLY', N.op('MULTIPLY', q, q), N.op('SUBTRACT', 3.0, N.op('MULTIPLY', q, 2.0))))
    al = N.op('MULTIPLY', N.op('MULTIPLY', r[0], r[1]), N.val('opacite')); e = N('Emission'); e.inputs[0].default_value = (0.0012, 0.0008, 0.006, 1); e.inputs[1].default_value = 1
    tr = N('BsdfTransparent'); mi = N('MixShader'); o = N('OutputMaterial'); lie(al, mi.inputs[0]); lie(tr.outputs[0], mi.inputs[1]); lie(e.outputs[0], mi.inputs[2]); lie(mi.outputs[0], o.inputs[0]); return m, m.node_tree.nodes

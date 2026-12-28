# surmesure-elzak FILM FINAL, plans 2 à 4 (repris de v3/blender/objet_tuiles3.py, intact) : l'ouverture de la plaque et la pose des blocs sont séparées.
# Entre les deux, cinq perles de verre tournent sur la plaque ouverte ; elles deviennent les blocs quand la demande est faite (« relances »).
# Le contenu est solidaire du bloc : il se dévoile à mesure que le bloc s'ouvre ; ancien contenu sur une face, nouveau sur l'autre → jamais de bloc vide.
#   blender -b --python objet_tuiles3.py -- <reglages.json>
import bpy, bmesh, json, math, os, random, sys
from mathutils import Matrix, Vector
ICI3 = os.path.join(os.path.dirname(os.path.abspath(sys.argv[sys.argv.index('--python') + 1])))
sys.path[:0] = [os.path.join(ICI3, '../../../v3/blender'), os.path.join(ICI3, '../../../v2/blender')]
import studio_verre as S
import mouvement as M
import verre3 as V

A = S.reglages(); D = A.get('direction', {})
DISP = json.load(open(os.path.join(S.RAC, A.get('disposition', 'projects/surmesure-elzak/v3/config/disposition3.json'))))
TEX = os.path.join(S.RAC, A.get('textures', 'lab/public/surmesure-elzak/tuiles3'))
FN = A.get('fonctions', ['relances', 'planning', 'tableau'])                    # ordre des fonctions
TR = A.get('transitions', [[34, 58], [84, 108]])                                 # [début, fin] de chaque transformation (images)
DEC = A.get('decalage', 3)                                                       # décalage entre tuiles (images)
EP, Z0 = A.get('ep_tuile', 0.19), A.get('avancee', 0.32)
sc = S.scene(A)

pivot = bpy.data.objects.new('EZ_Pivot', None); sc.collection.objects.link(pivot); pivot.rotation_mode = 'XYZ'
corps = bpy.data.objects.new('EZ_Corps', None); sc.collection.objects.link(corps); corps.parent = pivot
corps.rotation_euler = (math.radians(90), 0, 0)                                   # face vers la caméra (−Y)

# ── plaque arrière en verre dépoli + impression (logo, menu) ──
pw, ph = DISP['plaque']
NAIS = A.get('naissance')                                                        # [début, fin] : goutte de verre → logiciel
plaque, kgp = V.bloc('EZ_Plaque', pw, ph, 0.24, 0.2, 0.09, 0.46, 30); plaque.parent = corps
plaque.data.materials.append(S.verre('EZ_Depoli', D.get('plaque_teinte', '#B9B3E6'), D.get('plaque_rugosite', 0.28), 1.45, grain=0.15))
imp = S.plan('EZ_Impression', pw, ph); imp.parent = corps; imp.location.z = 0.186
imp.data.materials.append(S.decalque('EZ_Imp', [os.path.join(TEX, 'plaque.png')], D.get('texte_force', 1.5)))

# ── pastille violette du menu (verre teinté) qui glisse d'une fonction à l'autre ──
past = S.boite('EZ_Pastille', 0.73, 0.19, 0.05, 0.09, 0.02); past.parent = corps
past.data.materials.append(S.verre('EZ_Violet', D.get('pastille', '#6C5DF5'), 0.05, 1.3, emission=D.get('pastille_lueur', '#5B4BF0'), force=D.get('pastille_force', 0.7)))
ny = DISP['nav_y']; nx = -1.33
def nav(L): return (nx, ny[DISP['fonctions'][FN[L]]['nav']], 0.156)

# ── tuiles ──
mv = S.verre('EZ_VerreTuile', D.get('teinte_verre', '#F1EFFF'), D.get('rugosite', 0.012), 1.5, D.get('dispersion', 0.15), coat=0.3)
B0 = 0.6; RHO = 0.105; couloir = A['couloirs']; f0_, f1_ = sc.frame_start, sc.frame_end
AXES = A.get('axes', [['X'] * 5, ['X', 'Y', 'Y', 'Y', 'X']])                      # axe de retournement de chaque bloc, par transformation
BAS = {('tableau', 4)}                                                            # contenus ancrés en bas : les barres du graphique poussent
tuiles = []
for i in range(5):
    t, kg = V.bloc(f'EZ_Tuile{i}', B0, B0, EP, 0.075, 0.05, RHO); t.parent = corps; t.data.materials.append(mv); t.rotation_mode = 'QUATERNION'
    kw = S.cle_taille(t, 'W', B0, B0, B0 + 1, B0); kh = S.cle_taille(t, 'H', B0, B0, B0, B0 + 1); kw.slider_min = kh.slider_min = -1; kw.slider_max = kh.slider_max = 4
    lay = [DISP['fonctions'][f]['tuiles'][i] for f in FN]; rot = [Matrix.Identity(3)]; op = []
    for L in range(1, len(lay)): rot.append(Matrix.Rotation(math.pi, 3, AXES[L - 1][i]) @ rot[-1])
    for L, l in enumerate(lay):
        fp = S.plan(f'EZ_Txt{i}_{L}', l[2], l[3]); fp.parent = t; inv = rot[L].inverted(); fp.rotation_euler = inv.to_euler()
        m, n = V.decalque(f'EZ_Decalque{i}_{L}', os.path.join(TEX, f'{FN[L]}_{i}.png'), l[2], l[3], (FN[L], i) in BAS); fp.data.materials.append(m); op.append((fp, inv, n))
    om = S.plan(f'EZ_Ombre{i}', 1, 1); om.parent = corps; mo, no = V.ombre(f'EZ_MatOmbre{i}'); om.data.materials.append(mo)
    tuiles.append((t, kg, kw, kh, lay, rot, op, om, no))

BL = A['blocs']                                                                  # [début, fin] : les perles deviennent les blocs
CP = A.get('centre_perles', [0.36, -0.05])
def pose(i, lay, rot, f):
    """Pose complète d'un bloc à l'image f : position, rotation, rondeur, taille, faces visibles."""
    n = len(lay); L = 0; u = 1.0
    for k, (a, b) in enumerate(TR, 1):
        if f >= a + i * DEC: L, u = k, (f - a - i * DEC) / (b - a)
    q = lay[L]; x, y, z = q[0], q[1], Z0; w, h = q[2], q[3]; g = 0.0; R = rot[L].copy(); opa = [0.0] * n; opa[L] = 1.0; tx = ty = 0.0
    if L == 0:
        vp = (f - NAIS[0]) / (NAIS[1] - NAIS[0]); o_ = M.lisse(0.25, 0.95, vp)                                             # plaque : 0 goutte, 1 ouverte
        a, b = BL; an = (1.571, 0.314, 2.827, -0.942, 4.084)[i] - 0.006 * f - 1.1 * M.lisse(0, 1, (f - NAIS[0]) / 60); v = (f - a - i * A.get('dec_blocs', 2.0)) / (b - a)
        e = M.geste(v); r = M.mix(0.25, 0.30, o_) * (1 - 0.35 * M.lisse(-0.35, 0.0, v) * (1 - M.lisse(0.0, 0.2, v))) + M.respiration(f, i, 0.012)      # les perles se resserrent juste avant de partir
        x, y = M.mix(CP[0] * o_ + r * math.cos(an), x, e), M.mix(CP[1] * o_ + r * math.sin(an), y, e)
        z = M.mix(M.mix(0.02, 0.27, M.lisse(0.1, 0.6, vp)), Z0, M.lisse(0.0, 0.34, v)) + 0.6 * couloir[i] * M.lisse(0.05, 0.36, v) * (1 - M.lisse(0.45, 0.9, v))
        g = 1 - M.lisse(0.12, 0.46, v); e2 = M.geste((v - 0.12) / 0.88); w, h = M.mix(0.34, w, e2), M.mix(0.26, h, e2); opa[0] = M.lisse(0.26, 0.44, v)
    elif u < 2.2:
        p = lay[L - 1]; e = M.geste((u - 0.08) / 0.92); de = M.geste((u - 0.05) / 0.92) - M.geste((u - 0.11) / 0.92); uz = min(u, 1.6)
        x, y = M.mix(p[0], x, e), M.mix(p[1], y, e) + 0.10 * math.sin(math.pi * e) * A.get('arcs', [0] * 5)[i]
        z += couloir[i] * M.lisse(0.04, 0.44, u) * (1 - M.lisse(0.48, 1.0, u)) - (0.05 * M.lisse(-0.02, 0.09, u) * (1 - M.lisse(0.09, 0.24, u)) + 0.035 * M.lisse(0.88, 1.03, u) * (1 - M.lisse(1.03, 1.45, u))) * (i > 0)   # s'enfonce avant de décoller, s'écrase un peu en se posant
        bo = M.lisse(0.0, 0.26, u) * (1 - M.lisse(0.40, 0.95, u)); g = 0.13 * bo * (i > 0); sq = 1 - A.get('contraction', 0.24) * bo * (i > 0)
        dim = lambda a, b: M.mix(a, b, M.geste(u / 0.62) if b < a else M.geste((u - A.get('ouverture', 0.32)) / (1 - A.get('ouverture', 0.32)))); w, h = dim(p[2], w) * sq, dim(p[3], h) * sq   # se resserre vite, s'ouvre ensuite
        an = math.pi * M.lisse(0.05, 0.66, u); s = max(0.0, u - 0.70); an += 0.05 * math.sin(s * 11) * math.exp(-s * 6)      # retournement, puis très léger amorti
        ty = 0.9 * de * (q[0] - p[0]); tx = -0.9 * de * (q[1] - p[1])
        R = Matrix.Rotation(tx, 3, 'X') @ Matrix.Rotation(ty, 3, 'Y') @ Matrix.Rotation(an, 3, AXES[L - 1][i]) @ rot[L - 1]
        opa[L - 1] = float(an < 1.75); opa[L] = float(an > 1.40)
    return Vector((x, y, z)), R, g, w, h, opa

SIZ = {}
for i, (t, kg, kw, kh, lay, rot, op, om, no) in enumerate(tuiles):
    qp = None
    for f in range(f0_ - 1, f1_ + 2):
        loc, R, g, w, h, opa = pose(i, lay, rot, f); q = R.to_quaternion()
        if qp: q.make_compatible(qp)
        qp = q; t.location = loc; t.rotation_quaternion = q; t.keyframe_insert('location', frame=f); t.keyframe_insert('rotation_quaternion', frame=f)
        for k, v in ((kg, g), (kw, (1 - g) * (w - B0)), (kh, (1 - g) * (h - B0))): k.value = v; k.keyframe_insert('value', frame=f)
        cw, ch = (1 - g) * w + g * RHO, (1 - g) * h + g * RHO; face = (1 - g) * EP / 2 + g * RHO + 0.002
        co_, si_ = abs(R[2][2]), math.sqrt(max(0.0, 1 - R[2][2] ** 2)); rent = A.get('bord_rotation', 0) * (RHO + 0.5 * g) * (co_ + si_ - 1) / max(co_, 0.12)   # l'arête arrondie rentre quand le bloc tourne : le contenu rentre avec elle
        ax_ = next((AXES[k][i] for k, (a_, b_) in reversed(list(enumerate(TR))) if f >= a_ + i * DEC), 'X'); rx, ry = (rent, 0) if ax_ == 'Y' else (0, rent)
        for L, (fp, inv, n) in enumerate(op):
            l = lay[L]; bas = (FN[L], i) in BAS
            fp.location = inv @ Vector(((l[2] - cw) / 2, (l[3] - ch) / 2 * (1 if bas else -1), face)); fp.keyframe_insert('location', frame=f)
            for nom, v in (('cw', cw + 0.08 * M.lisse(A.get('marge_debut', 0.8), 1, cw / l[2]) * (rx <= 0 or 1 - M.lisse(0, 0.02, rx)) - rx), ('ch', ch + 0.08 * M.lisse(A.get('marge_debut', 0.8), 1, ch / l[3]) * (ry <= 0 or 1 - M.lisse(0, 0.02, ry)) - ry), ('opacite', opa[L])):
                n[nom].outputs[0].default_value = v; n[nom].outputs[0].keyframe_insert('default_value', frame=f)
            fp.hide_render = opa[L] <= 0; fp.keyframe_insert('hide_render', frame=f)
        # ombre de contact sur la plaque : nette et dense quand le bloc est posé, large et pâle quand il vole
        ha = max(0.0, loc.z - 0.22); X_, Y_, Z_ = R @ Vector((w / 2, 0, 0)), R @ Vector((0, h / 2, 0)), R @ Vector((0, 0, EP / 2))
        sw, sh = 2 * (abs(X_.x) + abs(Y_.x) + abs(Z_.x)), 2 * (abs(X_.y) + abs(Y_.y) + abs(Z_.y)); so = 0.07 + 0.22 * ha
        W_, H_ = sw + so, sh + so; vis = M.lisse(0.75, 1.15, (f - NAIS[0]) / (NAIS[1] - NAIS[0]))
        om.location = (loc.x + 0.03 + 0.10 * ha, loc.y - 0.05 - 0.14 * ha, 0.124); om.scale = (W_, H_, 1); om.keyframe_insert('location', frame=f); om.keyframe_insert('scale', frame=f)
        for nom, v in (('W', W_), ('H', H_), ('doux', so), ('opacite', vis * A.get('ombre', 0.5) / (1 + 1.6 * ha))): no[nom].outputs[0].default_value = v; no[nom].outputs[0].keyframe_insert('default_value', frame=f)
def nav_y(f):
    y = nav(0)[1]
    for L, (a, b) in enumerate(TR, 1): y += (nav(L)[1] - nav(L - 1)[1]) * M.geste((f - a - 1) / ((b - a) * 0.95))
    return y
kgv = plaque.data.materials[0].node_tree.nodes; rug = kgv['Principled BSDF'].inputs['Roughness']; gr = kgv['Bump'].inputs['Strength']; r1, g1 = rug.default_value, gr.default_value
oi = imp.data.materials[0].node_tree.nodes['opacite'].outputs[0]
for f in range(f0_ - 1, f1_ + 2):
    a, b = NAIS or (-99, -98); v = (f - a) / (b - a)
    kgp.value = 1 - M.geste(v * 0.95) if NAIS else 0; kgp.keyframe_insert('value', frame=f)
    rug.default_value = M.mix(0.008, r1, M.lisse(0.3, 1.0, v)); gr.default_value = M.mix(0, g1, M.lisse(0.3, 1.0, v)); oi.default_value = M.lisse(0.55, 1.0, v)
    for s in (rug, gr, oi): s.keyframe_insert('default_value', frame=f)
    past.location = (nx, nav_y(f), nav(0)[2]); past.keyframe_insert('location', frame=f)
    vit = min(1.0, abs(nav_y(f + 1) - nav_y(f - 1)) * 6); h = max(0.001, M.lisse(0.75, 1.15, v)); past.scale = (h * (1 - 0.12 * vit), h * (1 + 0.30 * vit), h); past.keyframe_insert('scale', frame=f)
# ── micro-gouttes : condensation qui rejoint la goutte avant la naissance ; poussière lumineuse hors foyer ──
random.seed(7); part = []
mp_ = S.verre('EZ_Micro', '#E9E6FF', 0.0, 1.45)
for i in range(A.get('micro_gouttes', 0)):
    o, _ = S.goutte(f'EZ_Micro{i}', 2, 2, 2, 1, 1, 1, 7); o.data.materials.append(mp_); o.parent = pivot; q = 0.012 + 0.05 * random.random() ** 3; o.scale = (q, q, q)
    th, ph, R = random.random() * 6.283, math.acos(random.uniform(-1, 1)), random.uniform(0.75, 1.9); u = lambda r, d: (r * math.sin(ph) * math.cos(th + d), r * math.sin(ph) * math.sin(th + d), r * math.cos(ph))
    f0, f1 = 1 - random.random() * 8, NAIS[0] - 6 + random.random() * 10
    S.cle(o, 'location', f0, u(R, 0)); S.cle(o, 'location', f1, u(0.3, 1.1)); part.append(o)
    S.cle(o, 'scale', f1 - 5, (q, q, q)); S.cle(o, 'scale', f1, (0.0005,) * 3); o.hide_render = False; o.keyframe_insert('hide_render', frame=1); o.hide_render = True; o.keyframe_insert('hide_render', frame=math.ceil(f1) + 1)
me_ = bpy.data.materials.new('EZ_Poussiere'); me_.use_nodes = True; me_.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = S.srgb('#B9B0FF')
me_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = D.get('poussiere_force', 2)
for i in range(A.get('poussiere', 0)):
    o, _ = S.goutte(f'EZ_Pous{i}', 2, 2, 2, 1, 1, 1, 3); o.data.materials.append(me_); q = random.uniform(0.003, 0.008); o.scale = (q, q, q)
    x = (random.uniform(-3.6, 3.6), random.uniform(1.0, 3.0), random.uniform(-1.5, 2.2)); v = [random.uniform(-.35, .35) for _ in range(3)]
    o.location = x; o.keyframe_insert('location', frame=1); o.location = [a_ + b_ for a_, b_ in zip(x, v)]; o.keyframe_insert('location', frame=sc.frame_end + 1)

# ── studio ──
fond = S.cyclo(D.get('fond', '#0D0D13'), D.get('fond_rugosite', 0.35), -1.75, A.get('transparent', False))
k = D.get('lumiere', 1.0)
cle_ = S.zone('cle', (-3.6, -4.2, 4.6), 800 * k, 3.0, 3.0, D.get('cle_couleur', '#FFFFFF')); TU = [T[0] for T in tuiles]; S.exclure(cle_, [fond, *TU])
cle2 = S.zone('cle_blocs', (-3.6, -4.2, 4.6), 800 * k * D.get('cle_blocs', 0.12), 3.0, 3.0, D.get('cle_couleur', '#FFFFFF')); S.exclure(cle2, [fond, plaque, past])   # même lampe, plus douce sur les blocs : l'éclat n'efface plus le texte
cg = S.zone('contour_g', (-4.4, 1.8, 0.6), 380 * k, 0.2, 5.0)
cd = S.zone('contour_d', (4.4, 1.8, 0.8), 460 * k, 0.2, 5.0, D.get('contour_couleur', '#A79CFF'))
bande = S.zone('bande', (0.5, -2.6, 5.2), 240 * k, 5.0, 0.3); S.exclure(bande, [fond, *TU])
# une bande par bloc : elle baisse pendant le retournement de CE bloc, sinon sa face devient un miroir blanc qui efface le texte
for i, T_ in enumerate(tuiles):
    bi = S.zone(f'bande_{i}', (0.5, -2.6, 5.2), 240 * k, 5.0, 0.3); co = bpy.data.collections.new(f'bloc_{i}'); co.objects.link(T_[0]); bi.light_linking.receiver_collection = co
    for f in range(f0_ - 1, f1_ + 2):
        q = 1.0
        for a, b in TR: u = (f - a - i * DEC) / (b - a); q *= 1 - (1 - A.get('bande_mini', 0.10)) * M.lisse(0.18, 0.36, u) * (1 - M.lisse(0.56, 0.80, u))
        bi.data.energy = 240 * k * q; bi.data.keyframe_insert('energy', frame=f)
S.exclure(cg, [fond]); S.exclure(cd, [fond])
S.zone('fond_lueur', (0, 3.2, -0.6), D.get('halo', 260) * k, 3.0, 2.0, D.get('halo_couleur', '#5B4BF0'), (0, 6, 1.2))
for n, (loc, w, h, coul, f) in enumerate(D.get('panneaux', [])):                    # panneaux émissifs flous vus et réfractés à travers le verre
    p = S.plan(f'EZ_Panneau{n}', w, h); p.location = loc; p.rotation_euler = (math.radians(90), 0, 0)
    m = bpy.data.materials.new(f'EZ_Panneau{n}'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    c = nt.nodes.new('ShaderNodeTexCoord'); g = nt.nodes.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 2); nt.links.new(c.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], g.inputs[0])
    rp = nt.nodes.new('ShaderNodeMapRange'); rp.interpolation_type = 'SMOOTHERSTEP'; nt.links.new(g.outputs['Fac'], rp.inputs['Value'])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = S.srgb(coul); e.inputs[1].default_value = f
    t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(rp.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    p.data.materials.append(m)
if A['res'][1] > A['res'][0]: bpy.data.objects['EZ_Panneau2'].visible_camera = False        # vertical : lueur blanche hors cadre, toujours réfractée par le verre
S.monde(D.get('hdri', 0.2))

# la bande de lumière glisse, et accélère avec chaque transformation : les reflets courent sur les arêtes au moment où les blocs bougent
bal = S.zone('balai', (0, -4.6, 0.9), D.get('balai', 60) * k, 0.35, 3.4, '#E9E5FF'); S.exclure(bal, [fond, *TU])
for f in range(f0_ - 1, f1_ + 2):
    c = (f - f0_) / (f1_ - f0_); av_ = sum(M.geste((f - a) / 46) for a, b in ([NAIS[0] - 4, 0], BL, *TR)) / (2 + len(TR))
    bande.location.x = M.mix(-1.8, 2.2, 0.35 * c + 0.65 * av_); bande.keyframe_insert('location', frame=f)
    d = -9.0                                                                       # un seul passage par transformation, hors champ entre deux
    for a, b in TR:
        if f >= a - 6: d = -5.5 + 11.0 * M.lisse(0, 1, (f - a + 6) / 44)
    bal.location.x = d; bal.keyframe_insert('location', frame=f)
# ── caméra d'opérateur : orbite + travelling continus, micro-respiration, mise au point qui suit l'action ──
cam, cible = S.camera(A.get('focale', 70), A.get('fstop', 0.8), None, (0, 0, 0)); CAM = A['camera2']
for f in range(f0_ - 1, f1_ + 2):
    az, el, dist, cx, cz, foy = M.trajet(CAM, f); az = math.radians(az + M.respiration(f, 1.7, 0.35)); el = math.radians(el + M.respiration(f, 4.1, 0.25))
    cible.location = (cx, 0, cz); cam.location = (cx + dist * math.sin(az) * math.cos(el), -dist * math.cos(az) * math.cos(el), cz + dist * math.sin(el))
    cam.data.dof.focus_object = None; cam.data.dof.aperture_fstop = M.trajet(A['diaph'], f)[0]; cam.data.dof.keyframe_insert('aperture_fstop', frame=f); cam.data.dof.focus_distance = dist - foy
    # inertie : chaque bloc qui se pose pousse la plaque là où il touche ; elle recule, puis revient en s'amortissant
    px = py = pz = 0.0
    for L, (a, b) in enumerate(TR, 1):
        for i in range(1, 5):
            t_ = f - (a + i * DEC + (b - a) * 0.93); q = tuiles[i][4][L]
            if t_ > 0: o_ = math.sin(t_ * 0.36) * math.exp(-t_ * 0.13) * (0.5 + q[2] * q[3]); py += o_; px += o_ * q[1]; pz += o_ * q[0]
    lev = sum(math.exp(-((f - a - 11) / 8) ** 2) for a, b in TR)
    pivot.rotation_euler = (math.radians(1.1 * lev + 1.5 * px), 0, math.radians(-1.4 * lev - 1.1 * pz)); pivot.location.y = 0.022 * py
    pivot.location.z = M.respiration(f, 0.6, 0.025)
    for o, at in ((cible, 'location'), (cam, 'location'), (cam.data.dof, 'focus_distance'), (pivot, 'rotation_euler'), (pivot, 'location')): o.keyframe_insert(at, frame=f)
S.courbes(part, 0.3, 0.6)
NT = [m.node_tree for m in bpy.data.materials if m.name.startswith(('EZ_Decalque', 'EZ_MatOmbre'))]
M.lineaire([bande, bal, *NT, *[o for T in tuiles for o in (T[7], *[x[0] for x in T[6]])], cible, cam, cam.data, pivot, past, plaque.data.shape_keys, plaque.data.materials[0].node_tree, imp.data.materials[0].node_tree, *[x for T in tuiles for x in (T[0], T[0].data.shape_keys)]])
# ── passes séparées : « beaute » (verre sans texte) et « texte » (texte seul en Full HD, blocs = caches) → texte toujours net au montage ──
pas_ = A.get('passe')
if pas_:
    tx = [o for o in sc.objects if o.name.startswith(('EZ_Txt', 'EZ_Impression'))]
    if pas_ == 'beaute':
        for o in tx: o.animation_data_clear(); o.hide_render = True
    else:
        ho = bpy.data.materials.new('EZ_Cache'); ho.use_nodes = True; n = ho.node_tree; n.nodes.clear(); h = n.nodes.new('ShaderNodeHoldout'); u_ = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(h.outputs[0], u_.inputs[0])
        for o in list(sc.objects):
            if o.type == 'LIGHT' or o.name.startswith(('EZ_Cyclo', 'EZ_Panneau', 'EZ_Micro', 'EZ_Pous', 'EZ_Pastille', 'EZ_Ombre')): bpy.data.objects.remove(o)
            elif o.name.startswith(('EZ_Tuile', 'EZ_Plaque')): o.data.materials[0] = ho
        if pas_ == 'silhouette':                                                   # contrôle : forme pleine des blocs, pour vérifier qu'aucun texte n'en sort
            bl = bpy.data.materials.new('EZ_Plein'); bl.use_nodes = True; bl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1
            for o in list(sc.objects):
                if o.name.startswith('EZ_Tuile'): o.data.materials[0] = bl
                elif o.name.startswith('EZ_Txt'): o.animation_data_clear(); o.hide_render = True
        sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; sc.cycles.use_denoising = False
zones = A.get('samples_zones', [])                                                 # plus d'échantillons là où l'image bouge le plus
def _spp(sc_, *_): sc_.cycles.samples = max([A['samples']] + [n for a, b, n in zones if a <= sc_.frame_current <= b]); sc_.cycles.adaptive_threshold = A.get('seuil', 0.04) * (0.35 if sc_.cycles.samples > 60 else 1)
if zones: bpy.app.handlers.frame_change_pre.append(_spp)
S.rendre(A)

# surmesure-elzak V2 — logiciel en verre, CHORÉGRAPHIE 2 (objet_tuiles.py = version 1, gardée). Chaque bloc se contracte en galet, décolle sur son
# propre couloir de profondeur, se retourne, voyage selon la courbe mesurée, puis s'étire à sa nouvelle taille ; le texte ne vit que sur un bloc posé.
#   blender -b --python objet_tuiles2.py -- <reglages.json>
import bpy, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studio_verre as S
import mouvement as M

A = S.reglages(); D = A.get('direction', {})
DISP = json.load(open(os.path.join(S.RAC, A.get('disposition', 'projects/surmesure-elzak/v2/config/disposition.json'))))
TEX = os.path.join(S.RAC, A.get('textures', 'lab/public/surmesure-elzak/tuiles'))
FN = A.get('fonctions', ['relances', 'planning', 'tableau'])                    # ordre des fonctions
TR = A.get('transitions', [[34, 58], [84, 108]])                                 # [début, fin] de chaque transformation (images)
DEC = A.get('decalage', 3)                                                       # décalage entre tuiles (images)
EP, Z0 = A.get('ep_tuile', 0.15), A.get('avancee', 0.32)
sc = S.scene(A)

pivot = bpy.data.objects.new('EZ_Pivot', None); sc.collection.objects.link(pivot); pivot.rotation_mode = 'XYZ'
corps = bpy.data.objects.new('EZ_Corps', None); sc.collection.objects.link(corps); corps.parent = pivot
corps.rotation_euler = (math.radians(90), 0, 0)                                   # face vers la caméra (−Y)

# ── plaque arrière en verre dépoli + impression (logo, menu) ──
pw, ph = DISP['plaque']
NAIS = A.get('naissance')                                                        # [début, fin] : goutte de verre → logiciel
plaque, kgp = S.goutte('EZ_Plaque', pw, ph, 0.2, 0.2, 0.08, 0.46); plaque.parent = corps
plaque.data.materials.append(S.verre('EZ_Depoli', D.get('plaque_teinte', '#B9B3E6'), D.get('plaque_rugosite', 0.28), 1.45, grain=0.15))
imp = S.plan('EZ_Impression', pw, ph); imp.parent = corps; imp.location.z = 0.172
imp.data.materials.append(S.decalque('EZ_Imp', [os.path.join(TEX, 'plaque.png')], D.get('texte_force', 1.5)))

# ── pastille violette du menu (verre teinté) qui glisse d'une fonction à l'autre ──
past = S.boite('EZ_Pastille', 0.73, 0.19, 0.05, 0.09, 0.02); past.parent = corps
past.data.materials.append(S.verre('EZ_Violet', D.get('pastille', '#6C5DF5'), 0.05, 1.3, emission=D.get('pastille_lueur', '#5B4BF0'), force=D.get('pastille_force', 0.7)))
ny = DISP['nav_y']; nx = -1.305
def nav(L): return (nx, ny[DISP['fonctions'][FN[L]]['nav']], 0.138)

# ── tuiles ──
mv = S.verre('EZ_VerreTuile', D.get('teinte_verre', '#F1EFFF'), D.get('rugosite', 0.02), 1.5, D.get('dispersion', 0.15), coat=0.3)
B0 = 0.6                                                                          # taille de base ; les clés de forme donnent les vraies tailles
COMPACT = A.get('galet', [0.62, 0.27]); couloir = A.get('couloirs', [0.12, 0.30, 0.55, 0.80, 1.04]); f0_, f1_ = sc.frame_start, sc.frame_end
tuiles = []
for i in range(5):
    t, kg = S.goutte(f'EZ_Tuile{i}', B0, B0, EP, 0.08, 0.055, 0.105); t.parent = corps; t.data.materials.append(mv); t.rotation_mode = 'XYZ'
    lay = [DISP['fonctions'][f]['tuiles'][i] for f in FN]
    ks = [S.cle_taille(t, f'L{L}', B0, B0, *l[2:]) for L, l in enumerate(lay)]
    kc = S.cle_taille(t, 'galet', B0, B0, *((lay[0][2], lay[0][3]) if i == 0 else COMPACT)); op = []
    for L, l in enumerate(lay):                                                    # un décalque par fonction, à sa taille exacte : jamais étiré
        fp = S.plan(f'EZ_Txt{i}_{L}', l[2], l[3]); c = L % 2; fp.parent = t; fp.location.z = (EP / 2 + 0.002) * (1 - 2 * c); fp.rotation_euler = (math.pi * c, 0, 0)
        m = S.decalque(f'EZ_Decalque{i}_{L}', [os.path.join(TEX, f'{FN[L]}_{i}.png')], D.get('texte_force', 1.0)); fp.data.materials.append(m)
        op.append((fp, m.node_tree.nodes['opacite'].outputs[0]))
    tuiles.append((t, kg, ks, kc, op, lay))

def pose(i, lay, f):
    """Pose complète d'un bloc à l'image f (décimale acceptée) : position, rotation, poids des formes, opacité des textes."""
    n = len(lay); L = 0; u = 1.0
    for k, (a, b) in enumerate(TR, 1):
        if f >= a + i * DEC: L, u = k, (f - a - i * DEC) / (b - a)
    poids = [0.0] * n; opa = [0.0] * n; g = c = 0.0; x, y, z = lay[L][0], lay[L][1], Z0; rx = L * math.pi; ry = 0.0
    if L == 0:
        if NAIS:                                                                   # naissance : bulle dans la goutte → galet → bloc
            a, b = NAIS; w = (1.571, 0.314, 2.827, -0.942, 4.084)[i] + 0.006 * f; v = (f - a - (b - a) * 0.12 - i * 3) / ((b - a) * 1.15)
            e = M.geste(v * 1.25); r = 0.25 + M.respiration(f, i, 0.015)
            x, y = M.mix(r * math.cos(w), x, e), M.mix(r * math.sin(w), y, e); z = M.mix(0.02, Z0, M.lisse(0.0, 0.34, v)) + 0.6 * couloir[i] * M.lisse(0.05, 0.36, v) * (1 - M.lisse(0.5, 0.92, v))
            g = 1 - M.lisse(0.36, 0.72, v); c = (1 - g) * (1 - M.lisse(0.45, 0.95, v)); opa[0] = M.lisse(0.80, 1.05, v)
        else: opa[0] = 1.0
        poids[0] = 1 - g - c
    else:
        p, q = lay[L - 1], lay[L]; u = min(1.6, u); e = M.geste((u - 0.10) / 0.9); de = M.geste((u - 0.07) / 0.9) - M.geste((u - 0.13) / 0.9)
        arc = 0.10 * math.sin(math.pi * e) * A.get('arcs', [0, 1, 1, -1, -1])[i]
        x, y = M.mix(p[0], q[0], e), M.mix(p[1], q[1], e) + arc * (i > 0)
        z += couloir[i] * M.lisse(0.02, 0.46, u) * (1 - M.lisse(0.50, 1.10, u)) - 0.045 * M.lisse(-0.02, 0.09, u) * (1 - M.lisse(0.09, 0.24, u)) * (i > 0)   # le bloc s'enfonce un peu avant de décoller : c'est ce qui donne le poids
        rx = (L - 1 + M.lisse(0.10, 0.62, u)) * math.pi
        ry = 0.9 * de * (q[0] - p[0]); rx += -0.9 * de * (q[1] - p[1])              # le bloc penche dans le sens de sa vitesse
        s = max(0.0, u - 0.72); rx += 0.055 * math.sin(s * 11) * math.exp(-s * 6) * (s > 0)   # se pose avec un très léger amorti
        c = M.lisse(0.0, 0.28, u) * (1 - M.lisse(0.42, 0.98, u)); k = M.lisse(0.26, 0.42, u)
        g = 0.30 * c * (i > 0); c -= g; poids[L - 1] = (1 - c - g) * (1 - k); poids[L] = (1 - c - g) * k
        opa[L - 1] = 1 - M.lisse(0.0, 0.14, u); opa[L] = M.lisse(0.80, 1.02, u)
    return (x, y, z), (rx, ry, 0), g, c, poids, opa

for i, (t, kg, ks, kc, op, lay) in enumerate(tuiles):
    for f in range(f0_ - 1, f1_ + 2):
        loc, rot, g, c, poids, opa = pose(i, lay, f)
        t.location = loc; t.rotation_euler = rot; t.keyframe_insert('location', frame=f); t.keyframe_insert('rotation_euler', frame=f)
        for k, v in ((kg, g), (kc, c), *zip(ks, poids)): k.value = v; k.keyframe_insert('value', frame=f)
        for (fp, s), v in zip(op, opa):
            s.default_value = v; s.keyframe_insert('default_value', frame=f)
            fp.hide_render = v <= 0; fp.keyframe_insert('hide_render', frame=f)
def nav_y(f):
    y = nav(0)[1]
    for L, (a, b) in enumerate(TR, 1): y += (nav(L)[1] - nav(L - 1)[1]) * M.geste((f - a - 2) / ((b - a) * 1.05))
    return y
kgv = plaque.data.materials[0].node_tree.nodes; rug = kgv['Principled BSDF'].inputs['Roughness']; gr = kgv['Bump'].inputs['Strength']; r1, g1 = rug.default_value, gr.default_value
oi = imp.data.materials[0].node_tree.nodes['opacite'].outputs[0]
for f in range(f0_ - 1, f1_ + 2):
    a, b = NAIS or (-99, -98); v = (f - a) / (b - a)
    kgp.value = 1 - M.geste(v * 0.95) if NAIS else 0; kgp.keyframe_insert('value', frame=f)
    rug.default_value = M.mix(0.008, r1, M.lisse(0.3, 1.0, v)); gr.default_value = M.mix(0, g1, M.lisse(0.3, 1.0, v)); oi.default_value = M.lisse(0.85, 1.3, v)
    for s in (rug, gr, oi): s.keyframe_insert('default_value', frame=f)
    past.location = (nx, nav_y(f), nav(0)[2]); past.keyframe_insert('location', frame=f)
    vit = min(1.0, abs(nav_y(f + 1) - nav_y(f - 1)) * 6); h = max(0.001, M.lisse(0.95, 1.4, v)); past.scale = (h * (1 - 0.12 * vit), h * (1 + 0.35 * vit), h); past.keyframe_insert('scale', frame=f)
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
cle_ = S.zone('cle', (-3.6, -4.2, 4.6), 800 * k, 3.0, 3.0, D.get('cle_couleur', '#FFFFFF')); S.exclure(cle_, [fond])
cg = S.zone('contour_g', (-4.4, 1.8, 0.6), 380 * k, 0.2, 5.0)
cd = S.zone('contour_d', (4.4, 1.8, 0.8), 460 * k, 0.2, 5.0, D.get('contour_couleur', '#A79CFF'))
bande = S.zone('bande', (0.5, -2.6, 5.2), 240 * k, 5.0, 0.3); S.exclure(bande, [fond])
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
S.monde(D.get('hdri', 0.2))

# la bande de lumière glisse lentement : les reflets courent sur les arêtes du verre
for f in (f0_, f1_): bande.location.x = -1.8 if f == f0_ else 2.2; bande.keyframe_insert('location', frame=f)

# ── caméra d'opérateur : orbite + travelling continus, micro-respiration, mise au point qui suit l'action ──
cam, cible = S.camera(A.get('focale', 70), A.get('fstop', 0.8), None, (0, 0, 0)); CAM = A['camera2']
for f in range(f0_ - 1, f1_ + 2):
    az, el, dist, cx, cz, foy = M.trajet(CAM, f); az = math.radians(az + M.respiration(f, 1.7, 0.35)); el = math.radians(el + M.respiration(f, 4.1, 0.25))
    cible.location = (cx, 0, cz); cam.location = (cx + dist * math.sin(az) * math.cos(el), -dist * math.cos(az) * math.cos(el), cz + dist * math.sin(el))
    cam.data.dof.focus_object = None; cam.data.dof.aperture_fstop = M.trajet(A['diaph'], f)[0]; cam.data.dof.keyframe_insert('aperture_fstop', frame=f); cam.data.dof.focus_distance = dist - foy
    # inertie : l'ensemble répond, très légèrement, au départ et à l'arrivée des blocs
    imp_ = sum(math.exp(-((f - a - 9) / 7) ** 2) - 0.6 * math.exp(-((f - b - 2) / 8) ** 2) for a, b in TR); pivot.rotation_euler = (math.radians(1.3 * imp_), 0, math.radians(-1.6 * imp_))
    pivot.location.z = M.respiration(f, 0.6, 0.025)
    for o, at in ((cible, 'location'), (cam, 'location'), (cam.data.dof, 'focus_distance'), (pivot, 'rotation_euler'), (pivot, 'location')): o.keyframe_insert(at, frame=f)
S.courbes(part, 0.3, 0.6)
M.lineaire([bande, cible, cam, cam.data, pivot, past, plaque.data.shape_keys, plaque.data.materials[0].node_tree, imp.data.materials[0].node_tree, *[x for T in tuiles for x in (T[0], T[0].data.shape_keys)]])
# ── passes séparées : « beaute » (verre sans texte) et « texte » (texte seul en Full HD, blocs = caches) → texte toujours net au montage ──
pas_ = A.get('passe')
if pas_:
    tx = [o for o in sc.objects if o.name.startswith(('EZ_Txt', 'EZ_Impression'))]
    if pas_ == 'beaute':
        for o in tx: o.animation_data_clear(); o.hide_render = True
    else:
        ho = bpy.data.materials.new('EZ_Cache'); ho.use_nodes = True; n = ho.node_tree; n.nodes.clear(); h = n.nodes.new('ShaderNodeHoldout'); u_ = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(h.outputs[0], u_.inputs[0])
        for o in list(sc.objects):
            if o.type == 'LIGHT' or o.name.startswith(('EZ_Cyclo', 'EZ_Panneau', 'EZ_Micro', 'EZ_Pous', 'EZ_Pastille')): bpy.data.objects.remove(o)
            elif o.name.startswith(('EZ_Tuile', 'EZ_Plaque')): o.data.materials[0] = ho
        sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; sc.cycles.use_denoising = False
S.rendre(A)

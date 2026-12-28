# surmesure-elzak V2 — le logiciel ELZAK en objets de verre : plaque dépolie + 5 tuiles de verre épais qui se retournent, changent de taille
# et se rangent dans la disposition de la fonction suivante (transformation continue, jamais une capture remplacée par une autre).
#   blender -b --python objet_tuiles.py -- <reglages.json>
import bpy, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studio_verre as S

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
imp = S.plan('EZ_Impression', pw, ph); imp.parent = corps; imp.location.z = 0.16
imp.data.materials.append(S.decalque('EZ_Imp', [os.path.join(TEX, 'plaque.png')], D.get('texte_force', 1.5)))

# ── pastille violette du menu (verre teinté) qui glisse d'une fonction à l'autre ──
past = S.boite('EZ_Pastille', 0.78, 0.19, 0.05, 0.09, 0.02); past.parent = corps
past.data.materials.append(S.verre('EZ_Violet', D.get('pastille', '#6C5DF5'), 0.05, 1.3, emission='#5B4BF0', force=D.get('pastille_force', 0.7)))
ny = DISP['nav_y']; nx = -1.25
def nav(L): return (nx, ny[DISP['fonctions'][FN[L]]['nav']], 0.10)

# ── tuiles ──
mv = S.verre('EZ_VerreTuile', D.get('teinte_verre', '#F1EFFF'), D.get('rugosite', 0.02), 1.5, D.get('dispersion', 0.15), coat=0.3)
B0 = 0.6                                                                          # taille de base ; les clés de forme donnent les vraies tailles
tuiles = []; gouttes = []
for i in range(5):
    t, kg = S.goutte(f'EZ_Tuile{i}', B0, B0, EP, 0.08, 0.055, 0.085); t.parent = corps; t.data.materials.append(mv); t.rotation_mode = 'XYZ'
    ks = [S.cle_taille(t, f'L{L}', B0, B0, *DISP['fonctions'][f]['tuiles'][i][2:]) for L, f in enumerate(FN)]
    faces = []
    for cote in (0, 1):                                                           # 0 = avant (fonctions paires), 1 = arrière (impaires)
        Ls = [L for L in range(len(FN)) if L % 2 == cote]
        if not Ls: continue
        fp = S.plan(f'EZ_Txt{i}_{cote}', 1, 1); fp.parent = t
        fp.location.z = (EP / 2 + 0.002) * (1 if cote == 0 else -1); fp.rotation_euler = (math.pi * cote, 0, 0)
        m = S.decalque(f'EZ_Decalque{i}_{cote}', [os.path.join(TEX, f'{FN[L]}_{i}.png') for L in Ls], D.get('texte_force', 1.5)); fp.data.materials.append(m)
        for n, L in enumerate(Ls[1:], 1):                                         # changement de contenu quand la face est cachée
            f = (TR[L - 2][1] + TR[L - 1][0]) // 2; s = m.node_tree.nodes[f's{n}'].outputs[0]
            S.cle(s, 'default_value', 1, 0.0, 'CONSTANT'); S.cle(s, 'default_value', f, 1.0, 'CONSTANT')
        faces.append(fp)
    tuiles.append((t, ks, faces)); gouttes.append(kg)

def poser(t, ks, faces, i, L, f):
    cx, cy, w, h = DISP['fonctions'][FN[L]]['tuiles'][i]
    S.cle(t, 'location', f, (cx, cy, Z0)); S.cle(t, 'rotation_euler', f, (L * math.pi, 0, 0))
    for M, k in enumerate(ks): S.cle(k, 'value', f, 1.0 if M == L else 0.0)
    for fp in faces: S.cle(fp, 'scale', f, (w, h, 1))

for i, (t, ks, faces) in enumerate(tuiles):
    poser(t, ks, faces, i, 0, 1)
    for L, (a, b) in enumerate(TR, 1):
        d = i * DEC; poser(t, ks, faces, i, L - 1, a + d); poser(t, ks, faces, i, L, b + d)
        for f, z in ((a + d, 0), (a + d + (b - a) * 0.36, 0.42 + 0.13 * i), (b + d, 0)): S.cle(t, 'delta_location', f, z, idx=2)   # la tuile se soulève pour tourner
S.cle(past, 'location', 1, nav(0))
for L, (a, b) in enumerate(TR, 1): S.cle(past, 'location', a, nav(L - 1)); S.cle(past, 'location', b, nav(L))

# ── naissance : la goutte s'étire en plaque, les tuiles sortent d'elle ; le verre clair devient dépoli ──
if NAIS:
    a, b = NAIS; e = b - a
    S.cle(kgp, 'value', a, 1.0); S.cle(kgp, 'value', b, 0.0)
    bs = plaque.data.materials[0].node_tree.nodes; r = bs['Principled BSDF'].inputs['Roughness']; g = bs['Bump'].inputs['Strength']
    for s_, v0, v1 in ((r, 0.01, r.default_value), (g, 0.0, g.default_value)): S.cle(s_, 'default_value', a + e * 0.25, v0); S.cle(s_, 'default_value', b, v1)
    op = imp.data.materials[0].node_tree.nodes['opacite'].outputs[0]; S.cle(op, 'default_value', b - 5, 0.0); S.cle(op, 'default_value', b + 5, 1.0)
    for o, f0, f1 in ((past, b - 4, b + 8),):
        s1 = tuple(o.scale); S.cle(o, 'scale', f0, (0.001, 0.001, 0.001)); S.cle(o, 'scale', f1, s1)
    for i, ((t, ks, faces), kg) in enumerate(zip(tuiles, gouttes)):
        f0, f1 = a + e * 0.22 + i * 2, b + 2 + i * 2; w = 2.4 * i; L0 = DISP['fonctions'][FN[0]]['tuiles'][i]
        S.cle(t, 'location', f0, (0.2 * math.cos(w), 0.2 * math.sin(w), 0.02)); S.cle(t, 'location', f1, (L0[0], L0[1], Z0))
        S.cle(kg, 'value', f0, 1.0); S.cle(kg, 'value', f1, 0.0); S.cle(ks[0], 'value', f0, 0.0); S.cle(ks[0], 'value', f1, 1.0)
        for fp in faces: S.cle(fp, 'scale', f0 + (f1 - f0) * 0.3, (0.001, 0.001, 1)); S.cle(fp, 'scale', f1, (L0[2], L0[3], 1))
        for q in (t.data.shape_keys, t, *faces):                                  # la pose « image 1 » n'a plus lieu d'être
            for fc in q.animation_data.action.fcurves:
                if any(x in fc.data_path for x in ('location', 'scale', 'key_blocks')) and 'delta' not in fc.data_path:
                    for kp in [k for k in fc.keyframe_points if k.co.x < 1.5]: fc.keyframe_points.remove(kp); break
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

# ── caméra et mouvement du corps ──
cam, cible = S.camera(A.get('focale', 85), A.get('fstop', 0.7), pivot, (0, -Z0, 0))
for f, loc in A.get('camera', [[1, [2.6, -11.4, 1.9]], [150, [0.9, -10.2, 1.0]]]): S.cle(cam, 'location', f, loc)
for f, r in A.get('rotation', [[1, [6, 0, 20]], [150, [2, 0, 5]]]): S.cle(pivot, 'rotation_euler', f, [math.radians(x) for x in r])
S.courbes(part, 0.3, 0.6)
S.courbes([past, imp, plaque.data.shape_keys] + [x for t, ks, fs in tuiles for x in [t, t.data.shape_keys] + fs], 0.62, 0.3)
S.courbes([cam, pivot], 0.6, 0.35)
S.rendre(A)

# Assemble toutes les mesures en un seul fichier ../donnees.ts (repère de la réf. : carré 960x960, 60 i/s, image n = n/60 s).
import json, numpy as np
J = lambda f: json.load(open(f))
comp = J('composants.json')
# 1. Texte d'ouverture : boîte (x0, x1, haut, bas) et gris, images 0..23
intro = []
for f in comp[0:24]:
    cs = [c for c in f['comps'] if 150 < c['b'][0] < 800 and 50 < c['b'][3] < 90 and 150 < c['b'][1] < 500]
    x0 = min(c['b'][0] for c in cs); x1 = max(c['b'][0] + c['b'][2] for c in cs)
    y0 = min(c['b'][1] for c in cs); y1 = max(c['b'][1] + c['b'][3] for c in cs)
    intro.append([x0, x1, y0, y1, round(sum(c['g'] * c['a'] for c in cs) / sum(c['a'] for c in cs), 1)])
# 2. Nuage : s, th, tx, ty pour les images 11..140
N1 = {r['i']: r for r in J('nuage.json')['par_image']}; N2 = {r['i']: r for r in J('nuage2.json')}
N4 = {r['i']: r for r in J('nuage4.json')}; N5 = {r['i']: r for r in J('nuage5.json')}
nu = {}
for i in range(33, 51): nu[i] = N1[i]
for i in range(51, 63): nu[i] = N2[i]
for i in range(63, 116): nu[i] = N4[i]
for i in range(116, 136): nu[i] = N5[i]
# avant 33 : rapport d'échelle image à image mesuré (SIFT) 27..32, prolongé avant 27
rap = {27: 0.94274, 28: 0.93767, 29: 0.93412, 30: 0.93376, 31: 0.93806, 32: 0.94583, 33: 0.95449}
s = nu[33]['s']; th = nu[33]['th']
for i in range(32, 10, -1):
    r_ = rap.get(i + 1, min(0.99, 0.94274 + (27 - (i + 1)) * 0.002))
    s = s / r_; th = th - 0.26
    nu[i] = dict(s=s, th=th, tx=0, ty=0)
# après 135 : sortie accélérée prolongée
a, b = nu[134], nu[135]
for i in range(136, 141):
    ds = (b['s'] - a['s']) * 1.18; a, b = b, dict(s=b['s'] + ds, th=b['th'] - 0.8, tx=b['tx'], ty=b['ty']); nu[i] = b
nuage = [[round(nu[i]['s'], 4), round(nu[i]['th'], 3), round(nu[i]['tx'], 1), round(nu[i]['ty'], 1)] for i in range(11, 141)]
ref = [r for r in J('nuage.json')['ref'] if r[2] > 100]
# 3. Logo (corps) et mot
LT = {r['i']: r for r in J('logo_texte.json')}
logo = []
last = None
for i in range(26, 147):
    l = LT[i]['logo'] if i in LT else None
    if l: last = l
    logo.append([*(l or last or [424, 436, 112, 102, 0, 255])[:4], (l or [0, 0, 0, 0, 0, 255])[5] if l else -1])
mot = []
for i in range(74, 133):
    m = LT[i].get('mot')
    mot.append([m[1], m[4]] if m and m[1] < 789 else [None, m[4] if m else None])
PIL = {r['i']: r.get('p') for r in J('pilule.json')}
pil = [PIL[i] for i in range(128, 147)]
# 4. Point rouge
P = {r['i']: r for r in J('point.json')}
point = []
for i in range(143, 177):
    c = P[i].get('coeur'); rg = P[i].get('rouge')
    point.append([round(float(c[0]), 1), round(float(c[1]), 1), c[2]] if c else ([rg[0], rg[1], 10] if rg else None))
part = [[*P[i]['rouge'][3:7]] if P[i].get('rouge') else None for i in range(143, 177)]
# 5. Widget : 4 coins par image 175..553
Q = {int(k): v for k, v in J('quads.json').items()}
RP = {r['i']: r for r in J('rotation_petit.json')}
quads = []
for i in range(175, 554):
    if i >= 485:
        r = RP[i]; cx, cy = r['c']; w, h = r['cotes']
        if i < 494: a = -10.0 * (i - 485)                     # rotation mesurée : −10° par image (angle brut ramené à ±45°)
        else: a = r['a']
        w = h = (w + h) / 2 if i >= 486 else w
        A = np.radians(a); u = np.array([np.cos(A), np.sin(A)]); v = np.array([-np.sin(A), np.cos(A)])
        c = np.array([cx, cy]); q = [c - u*w/2 - v*h/2, c + u*w/2 - v*h/2, c + u*w/2 + v*h/2, c - u*w/2 + v*h/2]
        quads.append([[round(float(p[0]), 1), round(float(p[1]), 1)] for p in q] + [round(a, 2)])
    else:
        q = Q.get(i) or Q.get(i - 1)
        quads.append(q['quad'] + [0])
# 6. Fond : luminance (fondu vers le gris foncé) 540..562 ; taches de couleur par quart 262..545
TF = {r['i']: r for r in J('texte_fin.json')}
fondu = [TF[i]['fond'][0] for i in range(540, 563)]
T = J('taches.json')
taches = [[r[k] for k in ('vert', 'bleu', 'rouge', 'rose')] for r in T]
# 7. Texte final : boîte bleue (x0, x1, y0, y1, pixels forts) 556..642
fin = [TF[i].get('bleu') for i in range(556, 643)]
# 8. Compteurs (lus image par image sur le widget, toutes les 0,1 s de 2,9 à 4,1 s) : 204 cal = 100 %
compt = [[174, 0], [180, 15], [186, 55], [192, 104], [198, 137], [204, 159], [210, 173], [216, 184], [222, 191], [228, 197], [234, 200], [240, 203], [246, 204]]
compteur = [[f, round(v / 204, 4)] for f, v in compt]
D = dict(INTRO=intro, NUAGE=nuage, NUAGE_REF=[[round(x, 1) for x in r] for r in ref], LOGO=logo, MOT=mot, PILULE=pil, POINT=point, PARTICULES=part,
         QUADS=quads, FONDU=fondu, TACHES=taches, TEXTE_FIN=fin, COMPTEUR=compteur)
with open('../donnees.ts', 'w') as f:
    f.write('// Généré par mesures/construit.py — mesures image par image de la référence (carré 960x960, 60 i/s). Ne pas éditer à la main.\n')
    f.write('/* eslint-disable */\n')
    starts = dict(INTRO=0, NUAGE=11, LOGO=26, MOT=74, PILULE=128, POINT=143, PARTICULES=143, QUADS=175, FONDU=540, TACHES=262, TEXTE_FIN=556)
    for k, v in D.items():
        if k in starts: f.write(f'export const {k}_DEBUT = {starts[k]};\n')
        f.write(f'export const {k}: any[] = {json.dumps(v, separators=(",", ":"))};\n')
print({k: len(v) for k, v in D.items()})

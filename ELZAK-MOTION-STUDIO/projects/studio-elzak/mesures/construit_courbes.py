# Assemble les mesures de la référence (30 i/s, repère 1080x608) en courbes propres → ../courbes.ts
# corps : centre (x,y) + rotation (°, 0 = projecteur vers le haut, sens horaire) ; tête : centre + rotation + libre/attachée ;
# faisceau : ouverture ; panneaux : bords normalisés. Trous (flou, tête cachée) comblés par interpolation.
import json, numpy as np
M1 = {d['i']: d for d in json.load(open('mesures.json'))}
M2 = {d['i']: d for f in ['mesures2_8_60.json', 'mesures2_60_200.json'] for d in json.load(open(f))}
N = 201
cx = np.full(N, np.nan); cy = np.full(N, np.nan); hx = np.full(N, np.nan); hy = np.full(N, np.nan)
for i in range(11, 200):
    d = M2.get(i)
    if not d or 'comps' not in d: continue
    cs = d['comps']
    if len(cs) == 2 and cs[1]['n'] > 150:
        # corps = la plus grosse tache (≈3400 px), tête ≈ 750 px
        b, h = (cs[0], cs[1]) if cs[0]['n'] >= cs[1]['n'] else (cs[1], cs[0])
        cx[i], cy[i] = b['cx'], b['cy']; hx[i], hy[i] = h['cx'], h['cy']
    elif cs[0]['n'] > 2000 or i < 43:
        cx[i], cy[i] = cs[0]['cx'], cs[0]['cy']
# lancer : bas de cadre (corps coupé par le bord) → vitesse extrapolée vers l'arrière
for i, y in {12: 597, 11: 610, 10: 621, 9: 630, 8: 637}.items(): cx[i], cy[i] = 540, y
for i in range(0, 8): cx[i], cy[i] = 540, 640
# rotation pendant le lancer (planche zoom_lancer, ACP corrigée du flou) : demi-tour horaire 21 → 34
rot = np.full(N, np.nan)
for i in range(0, 21): rot[i] = 0
for i, r in {21: 4, 22: 11, 23: 21, 24: 38, 25: 58, 26: 72, 27: 82, 28: 92, 29: 122, 30: 148, 31: 162, 32: 172, 33: 177, 34: 180}.items(): rot[i] = r
for i in range(35, 80): rot[i] = 180      # corps symétrique : 180 = 0 visuellement ; on garde la continuité
# tête : libre de 43 à 67 (mesurée), rotation = salto 360° (47–58), puis attachée au corps (cache dans le corps avant 43)
hrot = np.full(N, 0.0)
for i, r in {47: 6, 48: 15, 49: 29, 50: 57, 51: 109, 52: 200, 53: 275, 54: 313, 55: 336, 56: 348, 57: 356, 58: 360}.items(): hrot[i] = r
for i in range(58, N): hrot[i] = 360
for i in range(65, 66):  # tête floue non détectée → interpolée plus bas
    pass
# rotation après 80 : vecteur corps → tête (tête attachée au-dessus du corps, à ~37 px)
for i in range(80, 200):
    if not np.isnan(hx[i]) and not np.isnan(cx[i]):
        rot[i] = 180 + np.degrees(np.arctan2(hx[i] - cx[i], -(hy[i] - cy[i])))
def comble(a):
    idx = np.arange(N); ok = ~np.isnan(a)
    return np.interp(idx, idx[ok], a[ok])
# déroulage de l'angle (pas de saut de 360)
r = rot.copy(); ok = ~np.isnan(r); v = r[ok]
v = np.degrees(np.unwrap(np.radians(v))); r[ok] = v; rot = comble(r)
cx = comble(cx); cy = comble(cy)
# fin : le projecteur sort à gauche avec le panneau (vitesse prolongée)
for i in range(194, N):
    if i >= 199: cx[i] = cx[198] + (cx[198] - cx[197]) * (i - 198) * 0.8
hx2 = comble(np.where(np.arange(N) < 43, np.nan, hx)); hy2 = comble(np.where(np.arange(N) < 43, np.nan, hy))
libre = [1 if 43 <= i <= 67 else 0 for i in range(N)]
# ouverture du faisceau (°) : allumage 68, s'ouvre jusqu'à 44
ouv = np.zeros(N)
for i, o in {68: 5, 69: 8, 70: 14, 71: 26, 72: 35, 73: 39, 74: 41, 75: 43}.items(): ouv[i] = o
ouv[76:] = 44
def arr(a, k=1): return '[' + ','.join(f'{x:.{k}f}' for x in a) + ']'
ts = f'''// GÉNÉRÉ par mesures/construit_courbes.py — mesures image par image de la référence (30 i/s, repère 1080x608). Ne pas éditer.
export const R_FPS = 30;
export const CORPS_X = {arr(cx)};
export const CORPS_Y = {arr(cy)};
export const CORPS_ROT = {arr(rot)};
export const TETE_X = {arr(hx2)};
export const TETE_Y = {arr(hy2)};
export const TETE_ROT = {arr(hrot)};
export const TETE_LIBRE = [{','.join(map(str, libre))}];
export const FAISCEAU_OUV = {arr(ouv, 0)};
'''
open('../courbes.ts', 'w').write(ts)
for i in range(0, N, 5): print(i, f'{cx[i]:.0f},{cy[i]:.0f} rot{rot[i]:.0f} tete {hx2[i]:.0f},{hy2[i]:.0f} libre{libre[i]}')

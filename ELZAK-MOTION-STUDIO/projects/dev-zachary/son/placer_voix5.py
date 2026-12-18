"""V5 = V3/V4 avec la voix « clarté » (voix/zachary/VOIX_zachary_clarte_d.wav : vrai enregistrement + aigus restaurés + consonnes et s renforcés). Mêmes timings."""
"""V3 « entraînante » : la voix de Zachary posée phrase après phrase, pauses resserrées (~0,4 s), aucun mot retiré,
aucune accélération de la voix. Produit aussi la table de « déformation du temps » : pour chaque instant du film V3,
l'instant correspondant des images de la V2 (les images suivent la voix ; entre deux phrases elles filent en accéléré).
La barre de saisie de la V2 (texte jamais prononcé) est sautée.
Sorties : lab/public/dev-zachary/voix_placee5.wav, son/segments5.json, son/warp5.json, Film5 lit ../warp5.ts."""
import json, numpy as np, soundfile as sf, os
R = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(R)
v, sr = sf.read(f'{P}/voix/zachary/VOIX_zachary_clarte_d.wav'); v = v if v.ndim == 1 else v.mean(1)
mots = json.load(open(f'{P}/voix/zachary/mots.json'))
# phrases (enregistrement) : premier / dernier mot
BORNES = [(0.84, 2.74), (3.22, 8.26), (8.84, 10.78), (11.34, 14.42), (15.40, 17.34), (17.80, 20.46), (21.28, 22.78), (23.42, 24.22)]
DEC2 = [-0.45, 0.40, 4.19, 4.45, 4.45, 5.35, 6.27, 6.64]   # placement V2 (instant film V2 − instant enregistrement)
AV, AP, ECART, DEBUT = 0.08, 0.15, 0.20, 0.25
FIN_LENT = 0.8  # fin (après la dernière phrase) : images V2 à 0,8x leur durée
NOMS = ['Salut… Zachary', 'Mon défi… 180 heures', "Aujourd'hui… juste moi", 'Et une obsession… entreprises',
        "Dès aujourd'hui… LinkedIn", "Je crée… d'un employé", 'Je ne sais pas… prendre', "Et c'est ça… excitant"]
ph = []; n = DEBUT
for k, (a, b) in enumerate(BORNES):
    ea, eb = a - AV, b + AP
    ph.append(dict(k=k, ea=ea, eb=eb, ns=n, ne=n + (eb - ea), os=ea + DEC2[k], oe=eb + DEC2[k])); n += (eb - ea) + ECART
DUREE = round(ph[-1]['ne'] + (37.7 - ph[-1]['oe']) * FIN_LENT, 2)
out = np.zeros(int(DUREE * sr)); f = int(0.01 * sr); info = []
for p in ph:
    s = v[int(p['ea'] * sr):int(p['eb'] * sr)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    i = int(p['ns'] * sr); out[i:i + len(s)] += s
    d = p['ns'] - p['ea']
    info.append(dict(phrase=NOMS[p['k']], film=[round(p['ns'], 2), round(p['ne'], 2)],
                     mots=[dict(w=m['w'], t=round(m['s'] + d, 2)) for m in mots if p['ea'] <= m['s'] < p['eb']]))
assert sum(len(x['mots']) for x in info) == len(mots)

# ---- table de déformation (instant V3 -> instant V2), linéaire par morceaux ; deux points au même instant V3 = saut ----
W = [(0.0, 0.0)]
for i, p in enumerate(ph):
    if p['k'] == 2:
        # « Aujourd'hui… » : on saute la barre de saisie (V2 9,2 -> 13,80) et on cale les pilules sur les mots :
        # « pas d'audience » = pilules qui arrivent, « juste moi » = 3e pilule (V2 14,68)
        W += [(p['ns'], 9.3), (p['ns'], 13.80), (p['ns'] + 1.54 + AV, 14.70), (p['ne'], 14.70 + (p['ne'] - p['ns'] - 1.54 - AV))]
    else:
        W += [(p['ns'], p['os']), (p['ne'], p['oe'])]
    if p['k'] == 1:  # fin de « 180 heures » -> sortie de la frappe, puis saut
        W += [(p['ne'] + ECART * 0.6, 9.2)]
W += [(DUREE, 37.7)]
# le point P3 vient après le point 9,2 : saut au même instant (on ajoute le point de départ du saut)
W2 = []
for a in W:
    if W2 and a[0] < W2[-1][0] - 1e-9: raise SystemExit(f'table non monotone {a} après {W2[-1]}')
    W2.append((round(a[0], 4), round(a[1], 4)))
json.dump(dict(duree=DUREE, warp=W2), open(f'{R}/warp5.json', 'w'), indent=1)
with open(f'{P}/warp5.ts', 'w') as fo:
    fo.write('// généré par son/placer_voix3.py — instant film V3 -> instant images V2 (ne pas éditer à la main)\n')
    fo.write(f'export const DUREE3 = {DUREE};\nexport const WARP3: [number, number][] = {json.dumps(W2)};\n')
sf.write(f'{P}/../../lab/public/dev-zachary/voix_placee5.wav', out.astype(np.float32), sr, subtype='PCM_24')
json.dump(info, open(f'{R}/segments5.json', 'w'), ensure_ascii=False, indent=1)
print('durée', DUREE)
for x in info: print(x['film'], x['phrase'])
for a in W2: print(a)

"""V2 : la voix de Zachary placée PHRASE ENTIÈRE par phrase entière, coupes uniquement dans ses vrais silences
(point le plus calme de chaque pause). Aucun mot coupé, aucun morceau retiré : tout l'enregistrement est entendu.
Sortie : lab/public/dev-zachary/voix_placee2.wav + son/segments2.json."""
import json, numpy as np, soundfile as sf, os
R = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(R)
v, sr = sf.read(f'{P}/voix/zachary/VOIX_zachary_studio_fort.wav'); v = v if v.ndim == 1 else v.mean(1)
mots = json.load(open(f'{P}/voix/zachary/mots.json'))
def calme(a, b):  # point le plus silencieux entre a et b (fenêtres de 20 ms)
    h = int(0.02 * sr); i0, i1 = int(a * sr), int(b * sr)
    e = [np.sqrt(np.mean(v[i:i + h] ** 2)) for i in range(i0, i1 - h, h // 2)]
    return (i0 + int(np.argmin(e)) * (h // 2) + h // 2) / sr
# pauses entre phrases (fin du dernier mot, début du suivant)
P_ = [(2.74, 3.22), (8.26, 8.84), (10.78, 11.34), (14.42, 15.40), (17.34, 17.80), (20.46, 21.28), (22.78, 23.42)]
C = [0.0] + [calme(a, b) for a, b in P_] + [len(v) / sr]
# décalage (instant film − instant enregistrement) de chaque phrase
DEC = [-0.45, 0.40, 4.19, 4.45, 4.45, 5.35, 6.27, 6.64]
NOMS = ['Salut… Zachary', 'Mon défi… 180 heures', "Aujourd'hui… juste moi", 'Et une obsession… entreprises',
        'Dès aujourd\'hui… LinkedIn', 'Je crée… d\'un employé', 'Je ne sais pas… prendre', 'Et c\'est ça… excitant']
DUR = 37.7; out = np.zeros(int(DUR * sr)); f = int(0.015 * sr); info = []
for k in range(8):
    a, b, d = C[k], C[k + 1], DEC[k]
    s = v[int(a * sr):int(b * sr)].copy()
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    i = int((a + d) * sr)
    if i < 0: s = s[-i:]; i = 0
    out[i:i + len(s)] += s[:len(out) - i]
    info.append(dict(phrase=NOMS[k], enr=[round(a, 2), round(b, 2)], film=[round(a + d, 2), round(b + d, 2)],
                     mots=[dict(w=m['w'], t=round(m['s'] + d, 2)) for m in mots if a <= m['s'] < b]))
# contrôle : chaque mot de l'enregistrement est dans une phrase placée, et aucune phrase ne chevauche la suivante
assert sum(len(x['mots']) for x in info) == len(mots)
for x, y in zip(info, info[1:]): assert x['film'][1] <= y['film'][0] + 0.01, (x['phrase'], y['phrase'])
sf.write(f'{P}/../../lab/public/dev-zachary/voix_placee2.wav', out.astype(np.float32), sr, subtype='PCM_24')
json.dump(info, open(f'{R}/segments2.json', 'w'), ensure_ascii=False, indent=1)
for x in info: print(x['film'], x['phrase'], '|', ' '.join(f"{m['w']}@{m['t']}" for m in x['mots']))

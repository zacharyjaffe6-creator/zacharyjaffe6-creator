# V4 (vent + verre liquide, messages courts) — V3 (messages plus longs + site sur ordinateur) — copie de mix2.py recalée. V2 (cartes animées + enregistrement du site) — « Tu connais pas un développeur à Sion ? » — bruitages (4 sons ElevenLabs de Connect V2 réutilisés), sans musique → public/connais/mix4.wav
# + aperçu avec « Body » (Don Toliver, enregistrement fourni par Zachary) → public/connais/mix4_musique.wav (HORS git, contrôle seulement).
import numpy as np, soundfile as sf, librosa
SR = 48000; D = 23.8; N = int(D * SR); RAC = '/home/user/zacharyjaffe6-creator/'
def load(n):
    x, sr = sf.read(RAC + f'work/connect2/sfx/sfx_{n}.wav'); x = x[96:].copy(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-960:] *= np.linspace(1, 0, 960)[:, None]; return x
S = {n: load(n) for n in ['whoosh', 'impact', 'riser', 'pop']}; OFF = {'whoosh': 0.29}
out = np.zeros((N + SR * 3, 2))
def place(n, t, g, tail=None):
    x = S[n].copy()
    if tail: k = int(tail * SR); x = x[:k]; f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
    i = max(0, int((t - OFF.get(n, 0)) * SR)); out[i:i + len(x)] += x * g
T = dict(b1=0.1, b1b=1.3, b2=2.75, b2b=3.75, b3=5.0, b4=6.0, barre=6.75, frappe=7.15, clicBarre=8.25, pilule=8.45, carte=8.65, carrousel=8.95,
         clicCarte=13.4, devis=13.65, clicDevis=14.85, noir=15.25, objet=16.3, icones=16.7, envol=19.45, slogan=19.6, logo=20.85, fin=21.85, devisMot=22.4)
PAS = 0.95
for k in ('b1', 'b1b', 'b2', 'b2b', 'b3', 'b4'):                              # chaque message arrive porté par le vent
    place('whoosh', T[k] + 0.02, 0.32); place('pop', T[k] + 0.12, 0.4)
place('impact', T['b2b'] + 0.42, 0.45, tail=0.8)                               # « ELZAK. »
place('whoosh', T['barre'] + 0.15, 0.4)
for i in range(8): place('pop', T['frappe'] + i * 0.1, 0.12)               # frappe
place('pop', T['clicBarre'], 0.45); place('whoosh', T['pilule'] + 0.1, 0.45)
for i in range(1, 5): place('whoosh', T['carrousel'] + i * PAS - 0.4 + 0.05, 0.22)   # glissement d'une carte
for i in range(5): place('pop', T['carrousel'] + i * PAS - 0.25 + 0.62, 0.22)            # micro-action dans chaque carte
place('pop', T['clicCarte'], 0.5); place('whoosh', T['devis'] - 0.15, 0.5)
for i in range(4): place('pop', T['devis'] + 0.25 + i * 0.12, 0.16)
place('pop', T['clicDevis'], 0.45); place('whoosh', T['noir'] - 0.05, 0.45)
place('whoosh', T['objet'] - 0.05, 0.45); place('impact', T['objet'] + 0.15, 0.45, tail=1.0)
for i in range(5): place('pop', T['icones'] + i * 0.1, 0.25)
place('whoosh', T['envol'] + 0.1, 0.45)
for i, t in enumerate([0, 0.25, 0.55]): place('pop', T['slogan'] + t, 0.3)
place('impact', T['logo'], 0.7, tail=1.2); place('whoosh', T['fin'] + 0.1, 0.35)
r = S['riser'][:int(0.9 * SR)].copy(); n = len(r); r *= (np.linspace(0, 1, n) ** 2.4)[:, None]; i = int((T['devisMot'] - 0.9) * SR); out[i:i + n] += r * 0.35
place('impact', T['devisMot'], 0.95)
out = out[:N]; out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
pk = np.abs(out).max(); out *= 10 ** (-1.2 / 20) / pk
sf.write(RAC + 'studio/public/connais/mix4.wav', out, SR, subtype='PCM_24')
# aperçu musique
# morceau entier fourni le 16.12 (c48.wav, 27,8 s) : calé à la même place que l'ancien extrait (b48 = c48 + 0,19 s)
m, _ = sf.read(RAC + 'work/bk/ana/c48.wav'); m = np.concatenate([np.zeros((int(0.19 * SR), 2)), m])
m = m[:N] if len(m) >= N else np.concatenate([m, np.zeros((N - len(m), 2))])
f = int(0.6 * SR); m[N - f:] *= np.linspace(1, 0, f)[:, None]
m *= 0.55 / max(1e-9, np.abs(m).max())
mm = m + out * 0.75; mm *= 10 ** (-1 / 20) / np.abs(mm).max()
sf.write(RAC + 'studio/public/connais/mix4_musique.wav', mm, SR, subtype='PCM_24')
print('ok')

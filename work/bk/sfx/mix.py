# « Tu connais pas un développeur à Sion ? » — bruitages (4 sons ElevenLabs de Connect V2 réutilisés), sans musique → public/connais/mix.wav
# + aperçu avec « Body » (Don Toliver, enregistrement fourni par Zachary) → public/connais/mix_musique.wav (HORS git, contrôle seulement).
import numpy as np, soundfile as sf, librosa
SR = 48000; D = 17.5; N = int(D * SR); RAC = '/home/user/zacharyjaffe6-creator/'
def load(n):
    x, sr = sf.read(RAC + f'work/connect2/sfx/sfx_{n}.wav'); x = x[96:].copy(); x[:96] *= np.linspace(0, 1, 96)[:, None]; x[-960:] *= np.linspace(1, 0, 960)[:, None]; return x
S = {n: load(n) for n in ['whoosh', 'impact', 'riser', 'pop']}; OFF = {'whoosh': 0.29}
out = np.zeros((N + SR * 3, 2))
def place(n, t, g, tail=None):
    x = S[n].copy()
    if tail: k = int(tail * SR); x = x[:k]; f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
    i = max(0, int((t - OFF.get(n, 0)) * SR)); out[i:i + len(x)] += x * g
T = dict(b1=0.12, b2=2.05, b3=3.6, b4=4.4, barre=5.05, frappe=5.45, clicBarre=6.55, pilule=6.75, carte=6.95, carrousel=7.25, clicCarte=9.1,
         devis=9.35, clicDevis=10.55, noir=10.95, objet=12.0, icones=12.4, envol=13.15, slogan=13.3, logo=14.55, fin=15.55, devisMot=16.1)
for k in ('b1', 'b2', 'b3', 'b4'): place('pop', T[k] + 0.05, 0.45)          # message reçu
for k in ('b1', 'b2', 'b3'): place('whoosh', [1.95, 3.5, 4.3][('b1', 'b2', 'b3').index(k)] + 0.1, 0.18)
place('whoosh', T['barre'] + 0.15, 0.4)
for i in range(8): place('pop', T['frappe'] + i * 0.1, 0.12)               # frappe
place('pop', T['clicBarre'], 0.45); place('whoosh', T['pilule'] + 0.1, 0.45)
for i, t in enumerate([0.85, 1.25, 1.6, 9.1 - 0.15 - 7.25]): place('whoosh', T['carrousel'] + t - 0.1, 0.2)
place('pop', T['clicCarte'], 0.5); place('whoosh', T['devis'] + 0.05, 0.4)
for i in range(4): place('pop', T['devis'] + 0.25 + i * 0.12, 0.16)
place('pop', T['clicDevis'], 0.45); place('whoosh', T['noir'] + 0.05, 0.45)
place('whoosh', T['objet'] + 0.05, 0.4); place('impact', T['objet'] + 0.15, 0.45, tail=1.0)
for i in range(5): place('pop', T['icones'] + i * 0.1, 0.25)
place('whoosh', T['envol'] + 0.1, 0.45)
for i, t in enumerate([0, 0.25, 0.55]): place('pop', T['slogan'] + t, 0.3)
place('impact', T['logo'], 0.7, tail=1.2); place('whoosh', T['fin'] + 0.1, 0.35)
r = S['riser'][:int(0.9 * SR)].copy(); n = len(r); r *= (np.linspace(0, 1, n) ** 2.4)[:, None]; i = int((T['devisMot'] - 0.9) * SR); out[i:i + n] += r * 0.35
place('impact', T['devisMot'], 0.95)
out = out[:N]; out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
pk = np.abs(out).max(); out *= 10 ** (-1.2 / 20) / pk
sf.write(RAC + 'studio/public/connais/mix.wav', out, SR, subtype='PCM_24')
# aperçu musique
m, _ = sf.read(RAC + 'work/bk/ana/b48.wav'); m = m[:N] if len(m) >= N else np.concatenate([m, np.zeros((N - len(m), 2))])
f = int(0.8 * SR); L = int(16.6 * SR); m[L - f:L] *= np.linspace(1, 0, f)[:, None]; m[L:] = 0
m *= 0.55 / max(1e-9, np.abs(m).max())
mm = m + out * 0.75; mm *= 10 ** (-1 / 20) / np.abs(mm).max()
sf.write(RAC + 'studio/public/connais/mix_musique.wav', mm, SR, subtype='PCM_24')
print('ok')

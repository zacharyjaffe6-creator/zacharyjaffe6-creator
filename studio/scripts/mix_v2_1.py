"""ELZAK V2.1 — montage de la narration (prise graine 21, non modifiée) + mixage final.
Entrées : studio/public/elzak2/audio_v21/narration_seed21.wav (copie identique de la prise retenue), stems musique/effets.
La voix n'est ni régénérée, ni égalisée, ni compressée : seulement découpée dans ses pauses, fondue sur 10 ms et posée.
Usage : .motion/venv/bin/python studio/scripts/mix_v2_1.py <dossier_stems> <dossier_sortie>"""
import sys, os, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
STEMS, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
SR = 48000; DUR = 948 / 30; N = int(round(DUR * SR))
v, vsr = sf.read('studio/public/elzak2/audio_v21/narration_seed21.wav'); assert vsr == SR; v = v.astype(np.float64)
# (début, fin) dans la prise -> instant sur l'image ; coupes dans les pauses (-62 à -75 dBFS)
SEGS = [
    ('Chaque jour, les mêmes tâches reviennent. Et votre temps disparaît avec elles.', 0.000, 3.415, 0.450),
    ('Des demandes oubliées, des infos partout, des outils qui ne se parlent pas.',   3.415, 6.735, 4.715),
    ('Avec ELZAK, votre travail avance.',                                             6.735, 9.030, 9.800),
    ('On conçoit des outils à votre mesure : site, CRM, automatisations, assistant.', 9.030, 14.030, 12.610),
    ('Et ils travaillent ensemble.',                                                  14.030, 15.270, 17.620),
    ("L'IA prépare. C'est vous qui validez. Et vous gardez le contrôle.",            15.270, 18.665, 19.030),
    ("C'est ça, ELZAK.",                                                              18.665, len(v) / SR, 26.185),
]
voice = np.zeros(N); fd = int(0.010 * SR); placed = []
for text, a, b, t in SEGS:
    seg = v[int(a * SR):int(b * SR)].copy(); seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    i = int(round(t * SR)); assert i + len(seg) <= N
    assert not np.any(np.abs(voice[i:i + len(seg)]) > 0), f'chevauchement : {text}'
    voice[i:i + len(seg)] += seg; placed.append((text, t, t + len(seg) / SR))
# silences imposés : rien entre 9,2 et 9,8 s (avant le drop) ni entre 24,2 et 26,0 s (rupture)
for a, b in ((9.2, 9.8), (24.2, 26.0)):
    assert np.abs(voice[int(a * SR):int(b * SR)]).max() < 10 ** (-60 / 20), f'voix dans le silence {a}-{b}'
def load(p):
    x, sr = sf.read(p); x = resample_poly(x, SR, sr, axis=0) if sr != SR else x
    y = np.zeros((N, 2)); y[:min(N, len(x))] = x[:N]; return y
music, sfx = load(f'{STEMS}/stem_music.wav'), load(f'{STEMS}/stem_sfx.wav')
# activité de la voix (enveloppe 20 ms) -> baisse de la musique (et légère des effets) sous la voix
hop = int(0.02 * SR); env = np.array([np.sqrt(np.mean(voice[i:i + hop] ** 2)) for i in range(0, N, hop)])
act = (20 * np.log10(env + 1e-12) > -45).astype(float)
pre, rel = 5, 18   # anticipe de 100 ms, relâche sur 360 ms
a2 = act.copy()
for k in range(len(act)):
    if act[k]: a2[max(0, k - pre):k] = 1; a2[k:k + rel] = np.maximum(a2[k:k + rel], np.linspace(1, 0, len(a2[k:k + rel])))
sm = np.convolve(a2, np.ones(4) / 4, mode='same')                  # transitions douces (~80 ms)
g = np.repeat(sm, hop)[:N]
MUSIC_DUCK, SFX_DUCK, VOICE_GAIN = float(os.environ.get('MUSIC_DUCK', -8)), float(os.environ.get('SFX_DUCK', -2)), float(os.environ.get('VOICE_GAIN', 0))
gm = 10 ** (MUSIC_DUCK * g / 20); gs = 10 ** (SFX_DUCK * g / 20)
vo = voice * 10 ** (VOICE_GAIN / 20)
mix = music * gm[:, None] + sfx * gs[:, None] + vo[:, None]
sf.write(f'{OUT}/voix_montee.wav', vo, SR, subtype='PCM_24')
sf.write(f'{OUT}/mix_avant_niveau.wav', mix.astype(np.float32), SR, subtype='FLOAT')
# rapport voix / fond pendant la parole
sp = (act[np.arange(N) // hop] > 0)
bed = music * gm[:, None] + sfx * gs[:, None]
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
json.dump(dict(segments=[dict(texte=t, debut=round(a, 3), fin=round(b, 3)) for t, a, b in placed], music_duck_db=MUSIC_DUCK, sfx_duck_db=SFX_DUCK, voice_gain_db=VOICE_GAIN,
               voix_sur_fond_db=round(r(vo[sp]) - r(bed[sp].mean(1)), 1)), open(f'{OUT}/montage.json', 'w'), indent=1, ensure_ascii=False)
print('voix/fond pendant la parole :', round(r(vo[sp]) - r(bed[sp].mean(1)), 1), 'dB')
for t, a, b in placed: print(f'{a:6.2f}–{b:6.2f} s  {t}')

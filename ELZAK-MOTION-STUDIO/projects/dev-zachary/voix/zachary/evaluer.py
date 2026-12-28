"""Note de compréhension d'une voix : transcription automatique (3 modèles Whisper) comparée au vrai texte de Zachary.
Taux d'erreur de mots (TEM) : plus bas = plus compréhensible. Usage : python evaluer.py f1.wav f2.wav ..."""
import sys, re, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
VRAI = ("Salut je suis développeur et je m'appelle Zachary. Mon défi créer un logiciel qui abat le travail d'un employé en un mois "
        "c'est-à-dire environ 180 heures. Aujourd'hui pas d'audience pas d'agence juste moi. Et une obsession que l'IA fasse les "
        "tâches les plus ennuyeuses des entreprises. Dès aujourd'hui je poste sur Instagram et LinkedIn. Je crée je poste jusqu'à ce "
        "qu'un logiciel fasse le mois d'un employé. Je ne sais pas combien de temps ça va me prendre. Et c'est ça qui est excitant.")
def mots(t):
    t = t.lower().replace('’', "'").replace('180', 'cent quatre-vingts').replace('cent-quatre-vingts', 'cent quatre-vingts')
    return re.findall(r"[a-zàâçéèêëîïôûùüÿœ]+", t)
def tem(r, h):
    d = np.arange(len(h) + 1)
    for i, a in enumerate(r, 1):
        p, d[0] = d.copy(), i
        for j, b in enumerate(h, 1): d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (a != b))
    return d[-1] / len(r)
R = mots(VRAI)
modeles = {n: WhisperModel(n, device='cpu', compute_type='int8') for n in ['base', 'small', 'medium']}
for f in sys.argv[1:]:
    a, sr = sf.read(f, dtype='float32'); a = a if a.ndim == 1 else a.mean(1); a = librosa.resample(a, orig_sr=sr, target_sr=16000)
    res = {}
    for n, m in modeles.items():
        segs = list(m.transcribe(a, language='fr', beam_size=5, condition_on_previous_text=False)[0])
        res[n] = tem(R, mots(' '.join(s.text for s in segs)))
    print(f'{f:40s} ' + '  '.join(f'{n} {v*100:5.1f}%' for n, v in res.items()) + f'   MOYENNE {np.mean(list(res.values()))*100:5.1f}%', flush=True)

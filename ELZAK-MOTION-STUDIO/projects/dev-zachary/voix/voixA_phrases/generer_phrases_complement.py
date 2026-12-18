"""dev-zachary : voix A (méthode V2.1), phrase par phrase, 6 graines par phrase.
Choix automatique : texte exact + hauteur proche de la voix (pas trop aiguë / grave) + mélodie qui DESCEND en fin
d'affirmation (pas de montée sur « Zachary ») + pas d'écart de note extrême. Référence lue seulement (sha256 contrôlé)."""
import os, json, re, difflib, hashlib, time, numpy as np, soundfile as sf, torch, librosa
from faster_whisper import WhisperModel
R='/home/user/elzak-voice-studio'; OUT=os.path.dirname(os.path.abspath(__file__))
sha=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest()
F=json.load(open(f'{R}/library/voices.json'))['voices']['founder_m1']; REF=f"{R}/{F['reference_wav']}"
assert sha(REF)==F['sha256']
# ponctuation choisie pour guider l'intonation (point = la voix descend)
P=[("Salut. Je suis développeur, et je m'appelle Zachary.", "Salut, je suis développeur et je m'appelle Zachary."),
 ("Mon défi : créer un logiciel qui abat le travail d'un employé, en un mois. Environ cent quatre-vingts heures.", "Mon défi : créer un logiciel qui abat le travail d'un employé en un mois. Environ 180 heures."),
 ("Ce que j'aime le plus, c'est créer des outils pour les entreprises.", None),
 ("Aujourd'hui, pas d'audience. Pas d'agence. Juste moi.", None),
 ("Et une obsession : que l'IA fasse les tâches les plus ennuyeuses des entreprises.", None),
 ("Dès aujourd'hui, je poste sur Instagram et LinkedIn.", None),
 ("Je crée, je poste, jusqu'à ce qu'un logiciel fasse le mois d'un employé.", None),
 ("Je ne sais pas combien de temps ça va prendre. Et c'est ça qui est excitant.", None)]
GRAINES=[5,13,17,23,31,57,64,77]
CHOIX={4,8}
norm=lambda s: re.sub(r"[^a-zàâçéèêëîïôûùüœ0-9 ]"," ",s.lower().replace("180","cent quatre vingts").replace("-"," ").replace("lia","l ia")).split()
wm=WhisperModel('small',device='cpu',compute_type='int8')
def mesures(w,sr,cible):
  y=librosa.resample(w,orig_sr=sr,target_sr=16000)
  t=' '.join(x.text for x in wm.transcribe(y,language='fr',initial_prompt="IA, LinkedIn, Instagram, Zachary")[0])
  txt=difflib.SequenceMatcher(None,norm(t),norm(cible)).ratio()
  f0,vf,_=librosa.pyin(y,fmin=60,fmax=260,sr=16000,frame_length=1024,hop_length=160); f=f0[vf]
  if len(f)<20: return dict(texte=t,txt=txt,ok=False)
  med=float(np.median(f)); p5,p95=np.percentile(f,[5,95])
  # fin d'affirmation : dernier 0,45 s voisé, pente en demi-tons
  idx=np.where(vf)[0]; fin=idx[idx>=idx[-1]-45]; ff=12*np.log2(f0[fin]/med)
  pente=float(np.polyfit(np.arange(len(ff)),ff,1)[0]*len(ff)) if len(ff)>4 else 0.0
  return dict(texte=t,txt=round(txt,3),f0=round(med,1),etendue_dt=round(float(12*np.log2(p95/p5)),1),fin_dt=round(pente,2),ok=True)
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(f'{R}/models/VoxCPM2',load_denoiser=False,device='cpu',optimize=False); sr=m.tts_model.sample_rate
journal=[]
for i,(dit,cible) in enumerate(P,1):
  if i not in CHOIX: continue
  cible=cible or dit
  for g in GRAINES:
    p=f'{OUT}/p{i}_g{g}.wav'
    torch.manual_seed(g); np.random.seed(g)
    w=np.asarray(m.generate(text=dit,prompt_wav_path=REF,prompt_text=F['reference_transcript'],reference_wav_path=REF,cfg_value=2.0,inference_timesteps=10,normalize=False),dtype=np.float32)
    sf.write(p,w,sr,subtype='PCM_24')
    r=dict(phrase=i,graine=g,fichier=os.path.basename(p),duree=round(len(w)/sr,2),**mesures(w,sr,cible)); journal.append(r); print(json.dumps(r,ensure_ascii=False),flush=True)
  json.dump(journal,open(f'{OUT}/journal.json','w'),indent=1,ensure_ascii=False)
assert sha(REF)==F['sha256']; print('FIN, référence inchangée',flush=True)

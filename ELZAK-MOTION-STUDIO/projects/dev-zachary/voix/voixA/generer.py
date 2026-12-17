"""dev-zachary : même méthode que la narration V2.1 (voix A : Founder M1, mode RP, cfg 2.0, 10 étapes).
Références lues seulement (contrôle sha256 avant/après), sortie dans un nouveau dossier."""
import sys, os, json, time, hashlib, numpy as np, soundfile as sf, torch
R='/home/user/elzak-voice-studio'; OUT=os.path.dirname(os.path.abspath(__file__))
sha=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest()
LIB=json.load(open(f'{R}/library/voices.json'))['voices']; F=LIB['founder_m1']
assert sha(f"{R}/{F['reference_wav']}")==F['sha256']
LINES=["Salut, je suis développeur, et je m'appelle Zachary.",
"Mon défi : créer un logiciel qui abat le travail d'un employé en un mois. Environ cent quatre-vingts heures.",
"Ce que j'aime le plus, c'est créer des outils pour les entreprises.",
"Aujourd'hui, pas d'audience, pas d'agence. Juste moi.",
"Et une obsession : laisser l'IA faire les tâches les plus ennuyeuses des entreprises.",
"Dès aujourd'hui, je poste sur Instagram et LinkedIn.",
"Je crée, je poste, jusqu'à ce qu'un logiciel fasse le mois d'un employé.",
"Je ne sais pas combien de temps ça va prendre. Et c'est ça qui est excitant."]
TEXT=' '.join(LINES); REF=f"{R}/{F['reference_wav']}"; RT=F['reference_transcript']
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(f'{R}/models/VoxCPM2',load_denoiser=False,device='cpu',optimize=False); sr=m.tts_model.sample_rate
log=[]
for seed in (21,7,42):
  p=f'{OUT}/voixA_seed{seed}.wav'
  if os.path.exists(p): continue
  torch.manual_seed(seed); np.random.seed(seed); t=time.time()
  w=np.asarray(m.generate(text=TEXT,prompt_wav_path=REF,prompt_text=RT,reference_wav_path=REF,cfg_value=2.0,inference_timesteps=10,normalize=False),dtype=np.float32)
  sf.write(p,w,sr,subtype='PCM_24'); r=dict(fichier=os.path.basename(p),graine=seed,duree_s=round(len(w)/sr,2),calcul_s=round(time.time()-t)); log.append(r); print(r,flush=True)
json.dump(dict(texte=LINES,methode='voix A V2.1 : Founder M1, RP, cfg 2.0, 10 étapes',prises=log),open(f'{OUT}/reglages.json','w'),indent=1,ensure_ascii=False)
assert sha(f"{R}/{F['reference_wav']}")==F['sha256']; print('FIN, référence inchangée',flush=True)

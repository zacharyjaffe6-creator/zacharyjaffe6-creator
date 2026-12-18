# Test de mouvement « barre » : 4 sons ElevenLabs (ceux de Connect V2, réutilisés) sur la carte des temps de la référence.
# Fenêtre 2,00 → 5,00 s de la référence. Écrit studio/public/outil/test-barre.wav + cues_test_barre.json
import json, numpy as np, soundfile as sf
SR=48000; FPS=60; T0=2.0; DUREE=3.0
D='/home/user/zacharyjaffe6-creator/work/connect2/sfx/'
def load(n):
    x,sr=sf.read(D+f'sfx_{n}.wav'); assert sr==SR
    x=x[96:].copy(); x[:96]*=np.linspace(0,1,96)[:,None]; x[-960:]*=np.linspace(1,0,960)[:,None]; return x
S={n:load(n) for n in ['whoosh','impact','pop']}
OFF={'whoosh':0.29,'impact':0.0,'pop':0.0}
out=np.zeros((int(DUREE*SR)+2*SR,2)); cues=[]
def place(n,tref,gain,tail=None):
    x=S[n].copy()
    if tail:
        k=int(tail*SR); x=x[:k]; f=int(0.3*SR); x[-f:]*=np.linspace(1,0,f)[:,None]**2
    frame=round(tref*FPS); t=frame/FPS-T0-OFF.get(n,0); i=int(round(t*SR))
    if i<0: x=x[-i:]; i=0
    out[i:i+len(x)]+=x*gain; cues.append({'son':n,'t_ref':tref,'image_ref':frame,'image_test':frame-int(T0*FPS),'gain':gain})
place('pop',2.08,0.14)                       # le logo se pose
place('whoosh',2.55,0.42)                    # le logo s'étire en barre
for tt in (2.66,2.80): place('pop',tt,0.18)  # captures qui apparaissent
place('whoosh',2.97,0.36)                    # gros plan dans la barre
for tt in (3.15,3.42,3.57): place('pop',tt,0.11)  # frappe
place('pop',3.72,0.42)                       # clic
place('impact',4.12,0.6,tail=1.2)            # retour plan large, phrase lisible
place('whoosh',4.63,0.62)                    # whoosh fort : la barre se replie
out=out[:int(DUREE*SR)]; out[-int(0.12*SR):]*=np.linspace(1,0,int(0.12*SR))[:,None]
pk=np.abs(out).max(); out*=10**(-1/20)/pk
sf.write('/home/user/zacharyjaffe6-creator/studio/public/outil/test-barre.wav',out,SR,subtype='PCM_24')
json.dump(cues,open('/home/user/zacharyjaffe6-creator/work/glovo/sfx/cues_test_barre.json','w'),indent=1)
print('crête',round(20*np.log10(np.abs(out).max()),2),'dBFS', len(cues),'sons')

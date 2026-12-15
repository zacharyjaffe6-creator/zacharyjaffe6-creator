# Mixage Connect V2 : 4 sons ElevenLabs placés à l'image près (60 i/s). Écrit public/connect2/mix.wav + cues.json
import json, numpy as np, soundfile as sf
SR=48000; FPS=60; DUREE=13.5
D='/home/user/zacharyjaffe6-creator/work/connect2/sfx/'
def load(n):
    x,sr=sf.read(D+f'sfx_{n}.wav'); assert sr==SR
    x=x[96:].copy()                      # retire le clic d'1 ms en tête
    x[:96]*=np.linspace(0,1,96)[:,None]  # fondu d'entrée 2 ms
    x[-960:]*=np.linspace(1,0,960)[:,None]
    return x
S={n:load(n) for n in ['whoosh','impact','riser','pop']}
OFF={'whoosh':0.29,'impact':0.0,'pop':0.0}   # instant du transitoire / pic dans chaque fichier
out=np.zeros((int(DUREE*SR)+SR,2)); cues=[]
def place(n,frame,gain,tail=None):
    x=S[n].copy()
    if tail:
        k=int(tail*SR); x=x[:k]; f=int(0.35*SR); x[-f:]*=np.linspace(1,0,f)[:,None]**2
    t=frame/FPS-OFF.get(n,0); i=int(round(t*SR))
    out[i:i+len(x)]+=x*gain; cues.append({'son':n,'image':frame,'t':round(frame/FPS,3),'gain':gain})
# impacts graves : image où chaque phrase devient lisible
for fr in (50,205,306,572): place('impact',fr,0.62,tail=1.3)
# whooshs : pic sur le début de chaque transition
for fr in (123,270,606): place('whoosh',fr,0.5)
# pops d'interface
for i in range(6): place('pop',128+6*i,0.16)
place('pop',420,0.42)                    # clic « Accepté »
place('pop',488,0.3)                     # compteurs arrivés
for fr in (504,517,530,544): place('pop',fr,0.3)
# riser 9,95 → 10,95 s, montée exponentielle, arrêt net puis quasi-silence
r=S['riser'][:int(1.0*SR)].copy(); n=len(r)
r*=(np.linspace(0,1,n)**2.6)[:,None]; r[-240:]*=np.linspace(1,0,240)[:,None]
i=int(9.95*SR); out[i:i+n]+=r*0.55; cues.append({'son':'riser','image':597,'t':9.95,'fin':10.95,'gain':0.55})
# hit final
place('impact',672,1.0)
out=out[:int(DUREE*SR)]
pk=np.abs(out).max(); out*=10**(-1/20)/pk          # crête à −1 dBFS
sf.write('/home/user/zacharyjaffe6-creator/studio/public/connect2/mix.wav',out,SR,subtype='PCM_24')
json.dump(cues,open(D+'cues.json','w'),indent=1)
q=lambda a,b:20*np.log10(np.abs(out[int(a*SR):int(b*SR)]).max()+1e-9)
print('crête', round(20*np.log10(np.abs(out).max()),2),'dBFS | silence 10.97-11.18 :',round(q(10.97,11.18),1),'dB | hit :',round(q(11.2,11.3),1))

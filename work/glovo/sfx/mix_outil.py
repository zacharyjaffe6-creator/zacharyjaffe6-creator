# « Choisis ton outil » : mix final. 4 sons ElevenLabs (ceux de Connect V2, réutilisés, non régénérés)
# placés sur la carte des temps de la référence, à l'image près (60 i/s). Écrit studio/public/outil/mix.wav + cues_outil.json
import json, numpy as np, soundfile as sf
SR=48000; FPS=60; DUREE=17.5
D='/home/user/zacharyjaffe6-creator/work/connect2/sfx/'
def load(n):
    x,sr=sf.read(D+f'sfx_{n}.wav'); assert sr==SR
    x=x[96:].copy(); x[:96]*=np.linspace(0,1,96)[:,None]; x[-960:]*=np.linspace(1,0,960)[:,None]; return x
S={n:load(n) for n in ['whoosh','impact','riser','pop']}
OFF={'whoosh':0.29,'impact':0.0,'pop':0.0}
out=np.zeros((int((DUREE+2)*SR),2)); cues=[]
def place(n,tref,gain,tail=None,note=''):
    x=S[n].copy()
    if tail:
        k=int(tail*SR); x=x[:k]; f=int(0.3*SR); x[-f:]*=np.linspace(1,0,f)[:,None]**2
    frame=round(tref*FPS); i=int(round((frame/FPS-OFF.get(n,0))*SR))
    if i<0: x=x[-i:]; i=0
    out[i:i+len(x)]+=x*gain; cues.append({'son':n,'t':tref,'image':frame,'gain':gain,'note':note})
for tt in (0.11,0.27,0.43,0.56): place('pop',tt,0.15,note='lettres Voici')
place('whoosh',0.95,0.45,note='Voici sort')
place('impact',1.16,0.75,tail=1.3,note='tuile du logo')
place('pop',1.39,0.12,note='onde'); place('pop',1.60,0.36,note='antenne')
place('whoosh',1.85,0.3,tail=0.7,note='nom glisse'); place('pop',2.08,0.14,note='logo posé')
place('whoosh',2.55,0.42,note='logo → barre')
for tt in (2.66,2.80): place('pop',tt,0.18,note='captures')
place('whoosh',2.97,0.36,note='gros plan')
for tt in (3.15,3.42,3.57): place('pop',tt,0.11,note='frappe')
place('pop',3.72,0.42,note='clic')
place('impact',4.12,0.6,tail=1.2,note='plan large')
place('whoosh',4.63,0.62,note='barre → carte')
for tt in (5.00,5.13,5.23,5.39): place('pop',tt,0.15,note='lignes')
for tt in (5.90,6.07,6.17): place('pop',tt,0.3,note='sélection')
place('impact',6.35,0.55,tail=1.0,note='bascule 3D + texte')
for tt in (6.60,7.00): place('pop',tt,0.15,note='mots')
place('whoosh',7.30,0.78,note='rayures')
for tt in (7.60,7.95): place('pop',tt,0.3,note='devis apparaît / net')
place('pop',8.55,0.42,note='clic devis')
place('whoosh',8.70,0.5,note='éclats'); place('impact',8.77,0.5,tail=1.0,note='éclats')
place('whoosh',8.95,0.45,note='repli')
for tt in (9.15,9.22,9.31): place('pop',tt,0.3,note='épingles')
for tt in (9.67,9.92,10.17,10.34): place('pop',tt,0.12,note='frappe adresse')
for tt in (10.25,10.52): place('pop',tt,0.3,note='épingles changent de couleur')
place('whoosh',10.85,0.45,note='disparition')
place('impact',11.13,0.6,tail=1.2,note='carte + texte')
place('pop',11.99,0.3,note='texte posé')
place('whoosh',12.40,0.45,note='vers logo final'); place('pop',12.66,0.4,note='picto claque')
# riser 13,95 → 14,80, montée exponentielle, arrêt net puis vrai silence jusqu'au hit
r=S['riser'][:int(0.85*SR)].copy(); n=len(r); r*=(np.linspace(0,1,n)**2.6)[:,None]; r[-240:]*=np.linspace(1,0,240)[:,None]
i=int(13.95*SR); out[i:i+n]+=r*0.55; cues.append({'son':'riser','t':13.95,'fin':14.80,'image':837,'gain':0.55,'note':'montée'})
place('impact',15.18,1.0,note='HIT Commente DEVIS')
out=out[:int(DUREE*SR)]; out[-int(0.3*SR):]*=np.linspace(1,0,int(0.3*SR))[:,None]
pk=np.abs(out).max(); out*=10**(-1/20)/pk
sf.write('/home/user/zacharyjaffe6-creator/studio/public/outil/mix.wav',out,SR,subtype='PCM_24')
json.dump(cues,open('/home/user/zacharyjaffe6-creator/work/glovo/sfx/cues_outil.json','w'),indent=1,ensure_ascii=False)
q=lambda a,b:20*np.log10(np.abs(out[int(a*SR):int(b*SR)]).max()+1e-9)
print('crête',round(20*np.log10(np.abs(out).max()),2),'dBFS |',len(cues),'sons | silence 14.82-15.16 :',round(q(14.82,15.16),1),'dB | hit :',round(q(15.18,15.3),1))

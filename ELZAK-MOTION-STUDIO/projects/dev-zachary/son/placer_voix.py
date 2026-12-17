"""Place les phrases de la voix de Zachary aux instants des phrases de la référence (37,67 s).
Sortie : lab/public/dev-zachary/voix_placee.wav + segments.json (temps film de chaque mot)."""
import json, numpy as np, soundfile as sf, os
R=os.path.dirname(os.path.abspath(__file__)); P=os.path.dirname(R)
v,sr=sf.read(f'{P}/voix/zachary/VOIX_zachary_studio_fort.wav'); v=v if v.ndim==1 else v.mean(1)
mots=json.load(open(f'{P}/voix/zachary/mots.json'))
# (début enregistrement, fin enregistrement, instant dans le film)
SEG=[('A',0.78,2.00,0.15),('B',2.00,3.12,1.95),('C',3.14,5.99,3.55),('D',6.06,8.64,6.45),('E',8.76,10.72,12.95),
     ('F',11.26,14.78,15.95),('G',15.33,17.64,19.55),('H',17.74,18.17,22.85),('I',18.26,18.66,24.0),('J',18.66,20.28,24.5),
     ('K',21.18,22.98,27.45),('L',23.36,24.68,30.0)]
DUR=37.7; out=np.zeros(int(DUR*sr)); fade=int(0.012*sr); info=[]
for n,a,b,t in SEG:
    s=v[int(a*sr):int(b*sr)].copy(); w=np.ones(len(s)); w[:fade]=np.linspace(0,1,fade); w[-fade:]=np.linspace(1,0,fade)
    i=int(t*sr); out[i:i+len(s)]+=s*w
    info.append(dict(seg=n,film=t,mots=[dict(w=m['w'],t=round(m['s']-a+t,2)) for m in mots if a<=m['s']<b]))
sf.write(f'{P}/../../lab/public/dev-zachary/voix_placee.wav',out.astype(np.float32),sr,subtype='PCM_24')
json.dump(info,open(f'{R}/segments.json','w'),ensure_ascii=False,indent=1)
for x in info: print(x['seg'],' '.join(f"{m['w']}@{m['t']}" for m in x['mots']))

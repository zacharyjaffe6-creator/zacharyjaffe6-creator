# Son original « la balle avance » (synthèse pure, aucun échantillon externe) : souffle d'air aigu
# + sifflement de rotation + grondement grave + petits coups qui accélèrent jusqu'à l'impact (24,9 s).
import numpy as np, scipy.signal as sg, soundfile as sf, sys
SR=48000; D=25.2; N=int(SR*D); t=np.arange(N)/SR; rng=np.random.default_rng(7)
V0=5.0; IMP=24.9
def bp(x,lo,hi): return sg.sosfilt(sg.butter(4,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f): return sg.sosfilt(sg.butter(4,f,'lowpass',fs=SR,output='sos'),x)
def env(pts): # interpolation linéaire de (temps, niveau)
    a=np.array(pts); return np.interp(t,a[:,0],a[:,1])
# niveau général : plus présent dans le silence du début, discret sous la voix, monte avant l'impact
lvl=env([(0,0),(0.8,1),(V0-0.3,1),(V0+0.4,0.45),(IMP-2.2,0.5),(IMP-0.05,1.6),(IMP,0),(D,0)])
air=bp(rng.standard_normal(N),2600,7500)
air*=1+0.35*np.sin(2*np.pi*0.45*t)            # souffle qui ondule
air=air/np.abs(air).max()*0.10
f=1750+60*np.sin(2*np.pi*5.5*t)-250*np.clip((t-IMP+2)/2,0,1)   # sifflement de rotation
whistle=0.018*np.sin(2*np.pi*np.cumsum(f)/SR)*(1+0.5*np.sin(2*np.pi*11*t))
rum=lp(np.cumsum(rng.standard_normal(N)),140); rum=rum-lp(rum,25); rum=rum/np.abs(rum).max()*0.16
bed=(air+whistle+rum)*lvl
# petits coups : s'accélèrent pendant le compte à rebours, battement lent ensuite, rafale avant l'impact
hits=[]; x=0.6; gap=1.25
while x<10: hits.append(x); x+=gap; gap=max(0.32,gap*0.86)
x=10.6
while x<IMP-1.6: hits.append(x); x+=1.55
x=IMP-1.6; gap=0.36
while x<IMP-0.06: hits.append(x); x+=gap; gap=max(0.07,gap*0.78)
coups=np.zeros(N)
for h in hits:
    i=int(h*SR); n=int(0.22*SR); tt=np.arange(n)/SR
    k=np.exp(-tt*28)*np.sin(2*np.pi*(58+40*np.exp(-tt*40))*tt)*0.55 + np.exp(-tt*180)*bp(rng.standard_normal(n),900,4000)*0.12
    g=0.9 if h<V0 else (0.45 if h<IMP-1.6 else 0.8)
    coups[i:i+n]+=k[:max(0,min(n,N-i))]*g
# souffle qui monte juste avant l'impact
sw=bp(rng.standard_normal(N),400,5000)*np.clip((t-(IMP-1.1))/1.1,0,1)**2.2*(t<IMP)
sw=sw/np.abs(sw).max()*0.35
out=bed+coups+sw
out=out/np.abs(out).max()*0.89
sf.write(sys.argv[1],out.astype(np.float32),SR,subtype='PCM_16')
print(len(hits),'coups')

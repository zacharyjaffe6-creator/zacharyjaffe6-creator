# « La balle avance » v2 : recréation par synthèse de la structure sonore de la référence (aucun échantillon copié).
# Mesures faites sur la référence (0–7 s) : grondement 60–75 Hz qui ondule (couche dominante), sifflement pur 3 600 Hz
# qui décroît, bips 4 650 Hz, puis ton 2 400 Hz haché ; « tics » à chaque image du compteur (35 ms au début → 260 ms).
# Ici le compte à rebours dure 10 s (182 → 001), donc les repères de la référence sont étirés ×10/7.
import numpy as np, scipy.signal as sg, soundfile as sf, sys
SR=48000; D=25.2; N=int(SR*D); t=np.arange(N)/SR; rng=np.random.default_rng(11)
V0=5.0; IMP=24.9; K=10/7
def filt(x,f,kind): return sg.sosfilt(sg.butter(4,f,kind,fs=SR,output='sos'),x)
def env(pts): a=np.array(pts,float); return np.interp(t,a[:,0],a[:,1])
# 1 · grondement grave
f_sub=67+6*np.sin(2*np.pi*0.23*t)+4*np.sin(2*np.pi*0.61*t)
sub=np.sin(2*np.pi*np.cumsum(f_sub)/SR)+0.6*filt(rng.standard_normal(N),110,'low')*6
sub*=1-0.3*(0.5+0.5*np.sin(2*np.pi*1.1*t))            # ondulation ~1,1 Hz
sub*=env([(0,0),(0.08,1),(V0-0.2,1),(V0+0.5,0.55),(10.2,0.5),(11.5,0.28),(IMP-1.6,0.3),(IMP-0.02,1.3),(IMP,0),(D,0)])
# 2 · sifflement 3 600 Hz qui décroît, bips 4 650 Hz, puis ton 2 400 Hz haché par les tics
tone=np.sin(2*np.pi*3600*t)*env([(0,0),(0.05,0.05),(2.3*K,0.025),(3.75*K,0.012),(3.8*K,0),(D,0)])
bip=np.zeros(N)
for a,b in [(2.4,2.65),(2.8,3.05),(3.2,3.25)]: bip+=((t>=a*K)&(t<b*K))
tone+=np.sin(2*np.pi*4650*t)*sg.lfilter([1],[1,-0.995],bip*0.0003)*0.9
# 3 · compteur : un tic par image (182 → 1 sur 10 s, comme à l'écran)
def compteur(x): return np.maximum(1,np.round(182*np.power(np.clip(1-x/10,0,1),1.6)))
ts=np.arange(0,10,1/SR*8); c=compteur(ts); tics=ts[1:][np.diff(c)!=0]; tics=tics[tics>1.0]
clk=np.zeros(N); gate=np.zeros(N)
for h in tics:
    i=int(h*SR); n=int(0.004*SR); clk[i:i+n]+=rng.standard_normal(n)*np.exp(-np.arange(n)/(0.0008*SR))
    if h>3.8*K: g=int(0.045*SR); gate[i:i+g]=1
clk=filt(clk,5000,'high')*0.5*env([(0,1),(V0,1),(V0+0.4,0.6),(D,0.6)])
tone+=np.sin(2*np.pi*2400*t)*filt(gate,60,'low')*0.03
# 4 · souffle aigu discret
hiss=filt(rng.standard_normal(N),6500,'high')*0.012*env([(0,0),(0.2,1),(10,1),(11,0.4),(IMP-1,0.6),(IMP,1.6),(IMP+0.01,0),(D,0)])
# 5 · avant l'impact : tics qui s'emballent + souffle qui monte
acc=np.zeros(N); x=IMP-1.4; gap=0.26
while x<IMP-0.05:
    i=int(x*SR); n=int(0.004*SR); acc[i:i+n]+=rng.standard_normal(n)*np.exp(-np.arange(n)/(0.0008*SR)); x+=gap; gap=max(0.035,gap*0.8)
acc=filt(acc,4000,'high')*0.6
sw=filt(rng.standard_normal(N),[300,6000],'bandpass')*np.clip((t-(IMP-1.2))/1.2,0,1)**2.4*(t<IMP)*0.35
out=sub*0.5+tone+clk+hiss+acc+sw
out=out/np.abs(out).max()*0.9
sf.write(sys.argv[1],out.astype(np.float32),SR,subtype='PCM_16')
print(len(tics),'tics de compteur')

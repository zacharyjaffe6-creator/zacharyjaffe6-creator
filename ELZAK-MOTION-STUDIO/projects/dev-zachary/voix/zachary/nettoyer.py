"""Nettoyage de la voix de Zachary : clics de salive (atténuation ciblée des aigus sur les seuls instants de clic)."""
import soundfile as sf, numpy as np, librosa, sys
y,sr=librosa.load(sys.argv[1],sr=48000)
N,H=1024,128; S=librosa.stft(y,n_fft=N,hop_length=H); M=np.abs(S)
fr=librosa.fft_frequencies(sr=sr,n_fft=N)
hi=M[fr>4500].sum(0); mid=M[(fr>300)&(fr<3000)].sum(0)
# clic = montée brutale des aigus par rapport aux trames voisines, plus forte que la voix moyenne
loc=np.array([np.median(hi[max(0,i-12):i+12]) for i in range(len(hi))])
clic=(hi>3.0*loc)&(hi/(mid+1e-6)>0.6)
g=np.ones_like(M); bande=fr>2500
n=0
for i in np.where(clic)[0]:
    for j in range(max(0,i-1),min(M.shape[1],i+2)):
        g[bande,j]=np.minimum(g[bande,j],0.12)  # -18 dB sur les aigus pendant ~8 ms
    n+=1
y2=librosa.istft(S*g,hop_length=H,length=len(y))
sf.write(sys.argv[2],y2,sr,subtype='PCM_24'); print('trames de clic atténuées',n)

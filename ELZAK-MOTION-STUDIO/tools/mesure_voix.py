import sys,glob,os,json,subprocess,numpy as np,librosa
from concurrent.futures import ProcessPoolExecutor
D=sys.argv[1]
def m(f):
  try:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
    if len(a)<44100: return None
    fr=librosa.util.frame(a,frame_length=2048,hop_length=512)
    rms=20*np.log10(np.sqrt((fr**2).mean(0))+1e-9)
    snr=np.percentile(rms,95)-np.percentile(rms,10)
    S=np.abs(librosa.stft(a,n_fft=4096))**2
    act=rms>np.percentile(rms,95)-25
    act=act[:S.shape[1]] if len(act)>=S.shape[1] else np.pad(act,(0,S.shape[1]-len(act)))
    sp=10*np.log10(S[:,act].mean(1)+1e-12); fq=librosa.fft_frequencies(sr=44100,n_fft=4096)
    pk=sp[(fq>100)&(fq<4000)].max()
    bw=fq[np.where(sp>pk-55)[0].max()]
    def band(a_,b_): return 10*np.log10(S[(fq>=a_)&(fq<b_)][:,act].sum()+1e-12)
    tot=10*np.log10(S[(fq>=60)&(fq<16000)][:,act].sum())
    corps=band(80,300)-tot; presence=band(2000,5000)-tot; air=band(8000,14000)-tot
    f0=librosa.yin(a[:44100*8],fmin=60,fmax=400,sr=44100); f0=np.median(f0[(f0>60)&(f0<400)]) if np.any((f0>60)&(f0<400)) else 0
    clip=float((np.abs(a)>0.995).mean())
    return dict(id=os.path.basename(f)[:-4],snr=round(float(snr),1),bw=int(bw),corps=round(float(corps),1),presence=round(float(presence),1),air=round(float(air),1),f0=round(float(f0)),clip=clip,dur=round(len(a)/44100,1))
  except Exception as e: return None
fs=sorted(glob.glob(D+'/*.mp3'))
with ProcessPoolExecutor(4) as ex: R=[r for r in ex.map(m,fs) if r]
json.dump(R,open(D+'/../mesures.json','w')); print(len(R))

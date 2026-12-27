import sys,numpy as np,soundfile as sf,librosa,json
D='lab/public/surmesure-elzak/film/'
def L(p): x,r=sf.read(p,always_2d=True); return librosa.resample(x.mean(1),orig_sr=r,target_sr=16000).astype('f4')
if sys.argv[1]=='t':
    from faster_whisper import WhisperModel
    w=WhisperModel('small',compute_type='int8',cpu_threads=2); x=L(sys.argv[2]); J=json.load(open('projects/surmesure-elzak/film/son/V2/repliques_v2.json'))
    for j in J:
        a,b=max(0,j['debut']-.35),j['fin']+.35; s,_=w.transcribe(np.pad(x[int(a*16000):int(b*16000)],8000),language='fr',beam_size=5); print(sys.argv[2][-22:],j['texte'],'->',' '.join(q.text for q in s))
else:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig,ax=plt.subplots(4,1,figsize=(20,13),sharex=True)
    for i,(n,p) in enumerate((('AVANT','renders/surmesure-elzak/film/mix-prive.wav'),('APRES',D+'son-v2/mix_v2_prive.wav'),('SONS SEULS',D+'son-v2/sons_seuls.wav'))):
        x=L(p); S=librosa.power_to_db(librosa.feature.melspectrogram(y=x,sr=16000,n_mels=96,hop_length=160),ref=1e-1,top_db=90); ax[i].imshow(S,aspect='auto',origin='lower',extent=[0,len(x)/16000,0,96],vmin=-55,vmax=25,cmap='magma'); ax[i].set_title(n)
        e=np.convolve(x**2,np.ones(3200)/3200,'same')[::160]; ax[3].plot(np.arange(len(e))/100,10*np.log10(e+1e-7),label=n)
    ax[3].legend(); ax[3].set_ylim(-60,-5); ax[3].set_xticks(range(39)); ax[3].grid(); plt.tight_layout(); plt.savefig(sys.argv[2],dpi=70)

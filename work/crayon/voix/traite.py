# Prise 2 : pauses longues raccourcies (coupes dans le silence, fondus 30 ms), puis chaîne « pub » Dev-Cherche avec atempo 1.1.
import numpy as np, soundfile as sf, json, subprocess
x=np.frombuffer(open('prise_2.pcm','rb').read(),dtype='<i2').astype(np.float32)/32768
SR=48000
# (début silence, fin silence, durée gardée) d'après l'alignement
pauses=[(4.28,5.25,0.62),(8.95+0.35,9.47,0.42),(11.95+0.25,12.46,0.40),(14.55+0.2,14.92,0.40),(17.40+0.2,17.71,0.40),(19.9+0.25,20.67,0.62)]
segs=[];pos=0;fade=int(0.03*SR)
for a,b,g in pauses:
    cut_a=int((a+g/2)*SR); cut_b=int((b-g/2)*SR)
    if cut_b<=cut_a: continue
    segs.append(x[pos:cut_a]); pos=cut_b
segs.append(x[pos:])
y=segs[0]
for s in segs[1:]:
    r=np.linspace(0,1,fade)
    y=np.concatenate([y[:-fade], y[-fade:]*(1-r)+s[:fade]*r, s[fade:]])
sf.write('prise_2_serree.wav',y,SR)
print('serrée', len(y)/SR)
CH="highpass=f=80,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2.5,equalizer=f=11000:t=h:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-16:TP=-1.5"
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','prise_2_serree.wav','-af','atempo=1.1,'+CH,'-ar','48000','voix_finale.wav'],check=True)
print(sf.info('voix_finale.wav').duration)

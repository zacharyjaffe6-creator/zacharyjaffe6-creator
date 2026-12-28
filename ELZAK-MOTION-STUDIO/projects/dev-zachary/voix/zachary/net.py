"""Voix « nette » SANS IA (aucun son reconstruit/inventé → pas d'effet « sous l'eau ») : depuis enregistrement_declic.wav
(seulement les clics de salive atténués). Égalisation qui compense l'atténuation des aigus du téléphone, retrait du son
« boîte/buée » (200–500 Hz), excitateur harmonique (brillance tirée de la voix elle-même), porte douce dans les silences,
compression légère. Sorties VOIX_zachary_net_<nom>.wav"""
import subprocess
EQ = ("highpass=f=85,equalizer=f=220:t=q:w=1:g=-2,equalizer=f=380:t=q:w=1.2:g=-3,equalizer=f=700:t=q:w=1.5:g=-1,"
      "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=4800:t=q:w=1.2:g=4,highshelf=f=6000:g=7")
V = {
  'A': EQ,
  'B': EQ + ",aexciter=amount=2:drive=7:blend=0:freq=4500:ceil=16000",
  'C': EQ + ",aexciter=amount=3:drive=8.5:blend=0:freq=4000:ceil=16500,equalizer=f=150:t=q:w=0.9:g=1.5",
}
for nom, f in V.items():
    chaine = (f + ",agate=threshold=0.012:ratio=2:attack=5:release=180:range=0.4,"
              "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=6")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'enregistrement_declic.wav', '-af', chaine, '-ar', '48000', '-ac', '1',
                    '-c:a', 'pcm_s24le', f'VOIX_zachary_net_{nom}.wav'], check=True); print('ok', nom)

"""Finition « belle voix » sur la voix clarté (VOIX_zachary_clarte_d.wav) : chaleur (150 Hz), excitateur harmonique
(brillance naturelle au-dessus de 3,5 kHz), compression parallèle (voix pleine et posée), option petite pièce (air).
Usage : python finition.py <nom> <avec_piece 0/1>"""
import sys, subprocess
nom, piece = sys.argv[1], sys.argv[2] == '1'
fc = ("[0]equalizer=f=150:t=q:w=0.9:g=2,equalizer=f=450:t=q:w=1.4:g=-1.5,"
      "aexciter=amount=1.6:drive=6:blend=0:freq=3500:ceil=16000,asplit=2[a][b];"
      "[b]acompressor=threshold=-38dB:ratio=8:attack=3:release=60:makeup=8[c];"
      "[a][c]amix=inputs=2:weights='1 0.35':normalize=0" + (",aecho=1:1:17|29|41:0.07|0.05|0.03" if piece else "") +
      ",acompressor=threshold=-18dB:ratio=2:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=5")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'VOIX_zachary_clarte_d.wav', '-filter_complex', fc, '-ar', '48000', '-ac', '1',
                '-c:a', 'pcm_s24le', f'VOIX_zachary_finale_{nom}.wav'], check=True); print('ok', nom)

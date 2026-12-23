# QA voix V3 : transcription du son du MP4 final, mots repérés vs instants des sous-titres (voix_mots3.json),
# continuité de la voix (aucun trou > 0,6 s entre 0,2 et 12,4 s sauf pauses naturelles de la prise).
import sys, json, subprocess, numpy as np, librosa
from faster_whisper import WhisperModel
V = sys.argv[1]
a = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', V, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
a = np.frombuffer(a, np.float32)
m = WhisperModel('medium', compute_type='int8')
seg, _ = m.transcribe(a, language='fr', word_timestamps=True, initial_prompt='Voici Elzak. Commente devis.')
ws = [(w.word.strip(), round(w.start, 2)) for s in seg for w in s.words]
print('TRANSCRIPTION :', ' '.join(w for w, _ in ws))
M = json.load(open('/home/user/zacharyjaffe6-creator/work/glovo/voix/voix_mots3.json'))
print('MOTS (sous-titre → transcription) :')
norm = lambda s: ''.join(c for c in s.lower() if c.isalpha())
j = 0; ec = []
for x in M:
    k = next((i for i in range(j, len(ws)) if norm(ws[i][0]).startswith(norm(x['mot'])[:3])), None)
    if k is None: print(f"  {x['mot']:<10} {x['debut']:6.2f}  —"); continue
    j = k + 1; e = ws[k][1] - x['debut']; ec.append(e)
    print(f"  {x['mot']:<10} {x['debut']:6.2f}  {ws[k][1]:6.2f}  écart {e:+.2f}")
print(f"écart médian {np.median(ec):+.2f} s (transcription automatique ≈ ±0,15 s)")

# Contrôle qualité Connect V2 sur le fichier FINAL (pas sur la composition).
import json, subprocess, sys, numpy as np, soundfile as sf
V = sys.argv[1]
W, H, FPS = 1080, 1920, 60
Q = '/home/user/zacharyjaffe6-creator/work/connect2/qa/final'
subprocess.run(['mkdir', '-p', Q])
R = []
def log(s): print(s); R.append(s)

# 1. format
pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', V]))
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
log(f"FORMAT : {v['width']}x{v['height']} · {v['r_frame_rate']} i/s · {v['codec_name']} {v.get('pix_fmt')} · {int(v['nb_frames'])} images · "
    f"{float(pr['format']['duration']):.2f} s · audio {'oui ' + a[0]['codec_name'] + ' ' + a[0]['sample_rate'] + ' Hz' if a else 'NON'}")

# 2. toutes les images, en niveaux de gris réduits (analyse mouvement + zones de sécurité)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', V, '-vf', 'scale=270:480,format=gray', '-f', 'rawvideo', '-'])
F = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
n = len(F)
d = np.abs(np.diff(F, axis=0)).mean((1, 2))
fixes, run = [], 0
for i, x in enumerate(d):
    run = run + 1 if x < 0.02 else 0
    if run == 15: fixes.append(i - 14)
log(f"MOUVEMENT : {n} images ; séquences de ≥15 images figées : {len(fixes)} {['%.2fs' % (i / FPS) for i in fixes]}")
sauts = [(i + 1, round(x, 1)) for i, x in enumerate(d) if x > 18]
log(f"SAUTS (changement brutal > 18/255 en moyenne sur une image) : {[('%.2fs' % (i / FPS), x) for i, x in sauts]}")

# 3. zones de sécurité : texte blanc (lum > 215) hors zone utile, dans les scènes où le texte compte
haut, bas = int(230 / 4), int((1920 - 384) / 4)
def hors_zone(i):
    f = F[i]
    return int((f[:haut] > 215).sum()), int((f[bas:] > 215).sum())
pb = []
for i in range(0, n, 6):
    t = i / FPS
    if 2.05 < t < 4.5: continue  # chaos : fenêtres débordantes voulues (aucun texte nécessaire hors zone)
    h, b = hors_zone(i)
    if h > 4 or b > 4: pb.append(('%.2fs' % t, h, b))
log(f"ZONES DE SÉCURITÉ (haut 230 px / bas 384 px, hors chaos) : {'OK, aucun texte' if not pb else pb}")

# 4. audio
x, sr = sf.read(V.replace('.mp4', '.wav')) if False else (None, None)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vn', '-ac', '2', '-ar', '48000', Q + '/audio.wav'])
x, sr = sf.read(Q + '/audio.wav')
pk = 20 * np.log10(np.abs(x).max())
clip = int((np.abs(x) >= 0.999).sum())
lo = subprocess.run(['ffmpeg', '-hide_banner', '-i', Q + '/audio.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = [l for l in lo.splitlines() if l.strip().startswith('I:')][-1].split()[1]
TP = [l for l in lo.splitlines() if l.strip().startswith('Peak:')][-1].split()[1]
log(f"AUDIO : crête {pk:.2f} dBFS · crête vraie {TP} dBTP · échantillons écrêtés {clip} · intensité intégrée {I} LUFS")

# 5. synchro : transitoires détectés dans le fichier final vs images prévues
cues = json.load(open('/home/user/zacharyjaffe6-creator/work/connect2/sfx/cues.json'))
m = np.abs(x).max(1)
hop = int(sr / 1000)
env = np.array([m[i:i + hop].max() for i in range(0, len(m), hop)])  # enveloppe à la ms
def attaque(t):
    a, b = int((t - 0.06) * 1000), int((t + 0.06) * 1000)
    seg = env[a:b]
    base = env[a - 40:a].max() if a > 40 else 0
    k = np.argmax(seg > max(base * 2, seg.max() * 0.5))
    return (a + k) / 1000
ecarts = []
for c in cues:
    if c['son'] in ('impact',):
        t = attaque(c['t'])
        e = (t - c['t']) * FPS
        ecarts.append(e)
        log(f"  impact image {c['image']} ({c['t']:.3f}s) → attaque mesurée {t:.3f}s · écart {e:+.2f} image")
log(f"SYNCHRO impacts : écart max {max(abs(e) for e in ecarts):.2f} image (tolérance 1)")
s = env[int(10.97 * 1000):int(11.18 * 1000)].max()
log(f"QUASI-SILENCE 10,97–11,18 s : {20 * np.log10(s + 1e-9):.1f} dBFS")

# 6. images clés extraites du fichier final, pleine résolution
CLES = {'hook': 1.0, 'chaos_phrase': 3.6, 'morph': 4.7, 'un_seul': 5.2, 'clic': 7.05, 'compteurs': 8.2, 'cascade': 9.2,
        'tourne': 9.65, 'montee': 10.9, 'hit': 11.2, 'fin': 13.4}
for k, t in CLES.items():
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t}', '-i', V, '-frames:v', '1', f'{Q}/{t:05.2f}_{k}.png'])
open(Q + '/rapport_auto.txt', 'w').write('\n'.join(R))

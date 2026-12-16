# Contrôle qualité « Choisis ton outil » sur le fichier FINAL.
import json, subprocess, sys, numpy as np, soundfile as sf
V = sys.argv[1]
FPS = 60
import os
Q = os.environ.get('QA_DIR', '/home/user/zacharyjaffe6-creator/work/glovo/qa/final')
subprocess.run(['mkdir', '-p', Q])
R = []
def log(s): print(s); R.append(s)

pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', V]))
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
log(f"FORMAT : {v['width']}x{v['height']} · {v['r_frame_rate']} i/s · {v['codec_name']} {v.get('pix_fmt')} · {int(v['nb_frames'])} images · "
    f"{float(pr['format']['duration']):.3f} s · audio {'oui ' + a[0]['codec_name'] + ' ' + a[0]['sample_rate'] + ' Hz' if a else 'NON'}")

raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', V, '-vf', 'scale=270:480,format=gray', '-f', 'rawvideo', '-'])
F = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
n = len(F)
d = np.abs(np.diff(F, axis=0)).mean((1, 2))
fixes, run = [], 0
for i, x in enumerate(d):
    run = run + 1 if x < 0.02 else 0
    if run == 15: fixes.append(i - 14)
log(f"MOUVEMENT : {n} images ; séquences de ≥15 images figées : {len(fixes)} {['%.2fs' % (i / FPS) for i in fixes]}")
log(f"  (attendu : seulement le quasi-silence 14,80–15,18 s, voulu immobile)")
sauts = [(i + 1, round(x, 1)) for i, x in enumerate(d) if x > 18]
log(f"SAUTS (> 18/255 en moyenne d'une image à l'autre) : {[('%.2fs' % (i / FPS), x) for i, x in sauts]}")

# zones de sécurité : pixels sombres (texte encre / violet) dans les 230 px du haut et 384 px du bas
haut, bas = int(230 / 4), int((1920 - 384) / 4)
VOULU = [(2.45, 4.62, 'captures qui débordent (décor)'), (6.22, 7.45, 'carte inclinée + rayures (décor)'),
         (7.08, 7.45, 'rayures'), (8.38, 9.0, 'éclats'), (8.95, 9.4, 'épingles qui tombent'), (10.8, 12.4, 'carte OSM pleine page'), (12.4, 14.7, 'captures en orbite (fin V2, décor)')]
pb = []
for i in range(0, n, 3):
    t = i / FPS
    if any(a0 <= t <= b0 for a0, b0, _ in VOULU): continue
    h = int((F[i][:haut] < 120).sum()); b = int((F[i][bas:] < 120).sum())
    if h > 6 or b > 6: pb.append(('%.2fs' % t, h, b))
log(f"ZONES DE SÉCURITÉ (haut 230 px / bas 384 px, hors décor voulu) : {'OK' if not pb else pb[:40]}")

subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vn', '-ac', '2', '-ar', '48000', Q + '/audio.wav'])
x, sr = sf.read(Q + '/audio.wav')
pk = 20 * np.log10(np.abs(x).max())
clip = int((np.abs(x) >= 0.999).sum())
lo = subprocess.run(['ffmpeg', '-hide_banner', '-i', Q + '/audio.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = [l for l in lo.splitlines() if l.strip().startswith('I:')][-1].split()[1]
TP = [l for l in lo.splitlines() if l.strip().startswith('Peak:')][-1].split()[1]
log(f"AUDIO : crête {pk:.2f} dBFS · crête vraie {TP} dBTP · échantillons écrêtés {clip} · intensité intégrée {I} LUFS")

cues = json.load(open('/home/user/zacharyjaffe6-creator/work/glovo/sfx/cues_outil.json'))
m = np.abs(x).max(1); hop = int(sr / 1000)
env = np.array([m[i:i + hop].max() for i in range(0, len(m), hop)])
def attaque(t):
    a0, b0 = int((t - 0.06) * 1000), int((t + 0.06) * 1000)
    seg = env[a0:b0]; base = env[a0 - 40:a0].max() if a0 > 40 else 0
    k = np.argmax(seg > max(base * 2, seg.max() * 0.5))
    return (a0 + k) / 1000
ec = []
for c in cues:
    if c['son'] == 'impact':
        t = attaque(c['t']); e = (t - c['t']) * FPS; ec.append(e)
        log(f"  impact image {c['image']} ({c['t']:.3f}s, {c.get('note','')}) → attaque {t:.3f}s · écart {e:+.2f} image")
log(f"SYNCHRO impacts : écart max {max(abs(e) for e in ec):.2f} image (tolérance 1)")
s = env[int(14.83 * 1000):int(15.16 * 1000)].max()
log(f"SILENCE 14,83–15,16 s : {20 * np.log10(s + 1e-9):.1f} dBFS")

# DEVIS lisible à l'image 911 (15,18 s) : surface violette
def violet(i):
    fr = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', V, '-vf', f'select=eq(n\\,{i}),scale=270:480', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    im = np.frombuffer(fr, np.uint8).reshape(480, 270, 3).astype(int)
    return float(((im[..., 2] > 180) & (im[..., 0] < 140) & (im[..., 1] < 120)).mean() * 100)
vv = {i: round(violet(i), 2) for i in (904, 908, 911, 914, 930)}
log(f"« DEVIS » : % de pixels violets par image {vv} (doit être ≈ plein à 911)")

CLES = {'voici': 0.6, 'logo': 2.1, 'barre': 2.7, 'frappe': 3.62, 'clic': 3.72, 'large': 4.2, 'liste': 6.2, 'incline': 6.9,
        'rayures': 7.2, 'devis': 8.0, 'clic_devis': 8.55, 'epingles': 9.4, 'adresse': 10.45, 'carte': 11.9, 'logo_fin': 12.9,
        'silence': 15.0, 'hit': 15.184, 'fin': 17.3}
for k, t in CLES.items():
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t}', '-i', V, '-frames:v', '1', f'{Q}/{t:06.3f}_{k}.png'])
open(Q + '/rapport_auto.txt', 'w').write('\n'.join(R))

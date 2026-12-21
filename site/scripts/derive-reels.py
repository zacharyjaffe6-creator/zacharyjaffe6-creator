"""Passe 20 — vidéos plus nettes. Remplace delogo-reels.sh : seuls les traits du logo et du pseudo incrustés par l'export sont masqués
(le crédit reste écrit sur le site), les pixels manquants sont repris du voisinage ; puis débruitage léger, agrandissement 1,5x (Lanczos), netteté, encodage CRF 21.
Sources intactes dans ../references/reels/. Usage : python scripts/derive-reels.py (numpy, scipy, pillow, ffmpeg)."""
import subprocess, numpy as np
from scipy import ndimage as N, sparse as P
from scipy.sparse.linalg import splu
Z = {'01': [(0, 9.05, 16.95, 99, 500, 54, 172, 136), (7.95, 18.05, 0, 0, 56, 146, 164, 128)], '02': [(0, 9.05, 16.95, 99, 498, 12, 176, 138), (7.95, 18.05, 0, 0, 56, 190, 164, 128)], **{n: [(0, 99, 0, 0, 468, 380, 208, 140)] for n in ('03', '04', '05')}}
CUT = {'03': 7.3, '04': 8.3, '05': 8.8}
def lire(n):
    p = f'../references/reels/reel-{n}.mp4'; w, h, f = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', p]).decode().strip().split(',')[:3]; a, b = map(int, f.split('/'))
    d = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p] + (['-t', str(CUT[n])] if n in CUT else []) + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); return np.frombuffer(d, np.uint8).reshape(-1, int(h), int(w), 3).copy(), f, a / b
def masque(f):
    q = np.percentile(f, 8, axis=0).astype(float); bg = np.stack([N.median_filter(q[..., c], 27) for c in range(3)], -1); return (np.abs(q - bg).max(-1) > 34) | (q.min(-1) > 214)
def remplir(roi, m):
    h, w = m.shape; ix = -np.ones((h, w), int); ys, xs = np.nonzero(m); ix[m] = np.arange(len(ys)); r, c, v, br, bp = [], [], [], [], []
    for i, (y, x) in enumerate(zip(ys, xs)):
        k = 0
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            a, b = y + dy, x + dx
            if 0 <= a < h and 0 <= b < w:
                k += 1
                if m[a, b]: r.append(i); c.append(ix[a, b]); v.append(-1.)
                else: br.append(i); bp.append(a * w + b)
        r.append(i); c.append(i); v.append(float(k))
    lu = splu(P.csc_matrix((v, (r, c)), (len(ys),) * 2)); B = P.csr_matrix((np.ones(len(br)), (br, bp)), (len(ys), h * w)); g = np.random.default_rng(1)
    for f in roi:
        s = np.stack([N.gaussian_filter(f[..., c].astype(float), .6) for c in range(3)], -1).reshape(-1, 3); o = lu.solve(B @ s); f[ys, xs] = np.clip(o + g.normal(0, 1.4, (len(ys), 1)), 0, 255)
ic = None
for n in ('04', '05', '03', '02', '01'):
    F, f, fps = lire(n); t = np.arange(len(F)) / fps
    for a, b, a2, b2, x, y, w, h in Z[n]:
        on = ((t >= a) & (t <= b)) | ((t >= a2) & (t <= b2)); core = ((t >= a + (1.3 if a else 0)) & (t <= b - 1.3)) | ((t >= a2 + 1.3) & (t <= b2)); R = F[:, y:y + h, x:x + w]; m = masque(R[core if core.any() else on])
        if n == '04': ic = m.copy(); ic[72:] = False
        if n in '0305' : m |= ic
        m = N.binary_dilation(m, iterations=3); sub = R[on].copy(); remplir(sub, m); R[on] = sub; print(n, x, int(m.sum()), int(on.sum()), flush=True)
    H, W = F.shape[1:3]; out = f'public/reels/r{n}.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', f, '-i', '-', '-i', f'../references/reels/reel-{n}.mp4'] + (['-t', str(CUT[n])] if n in CUT else []) + ['-map', '0:v', '-map', '1:a?', '-vf', f'hqdn3d=1.6:1.2:3:2.5,scale={W * 3 // 2}:-2:flags=lanczos,cas=0.45,noise=alls=3:allf=t', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    p.stdin.write(F.tobytes()); p.stdin.close(); p.wait()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '1', '-i', out, '-frames:v', '1', '-vf', 'scale=900:-2', '-q:v', '3', f'public/reels/r{n}.jpg'])

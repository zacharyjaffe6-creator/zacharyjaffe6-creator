"""V2 / V3, mêmes mesures sur les deux. À lancer depuis ELZAK-MOTION-STUDIO : python3 compare_versions.py V2|V3 → <version>.json dans renders/surmesure-elzak/qa/
Par image : contraste texte/verre (WCAG), surface de texte lisible, pixels quasi blancs, netteté du verre, netteté du texte et écart dans le MP4 livré."""
import sys, json, os, subprocess, numpy as np
from PIL import Image
from multiprocessing import Pool
R = 'renders/surmesure-elzak/'; W, H = 1920, 1080; ver = sys.argv[1]
VERRE, TEXTE, MP4 = {'V2': ('demo2-verre', 'demo2-texte', 'ELZAK-surmesure-demo-verre-V2.mp4'), 'V3': ('demo3-verre-final', 'demo3-texte-final', 'ELZAK-surmesure-demo-verre-V3.mp4')}[ver]
def lum(a): return ((a / 255.0) ** 2.2) @ np.array([.2126, .7152, .0722], np.float32)
def grad(g): return np.hypot(np.diff(g, axis=1)[:-1], np.diff(g, axis=0)[:, :-1])
def une(f):
    G = Image.open(f'{R}{VERRE}/f_{f:04d}.png').convert('RGB'); net = grad(np.asarray(G.convert('L')).astype(np.float32)); net = float(np.percentile(net, 99.5)) * G.width / W
    G = np.asarray(G.resize((W, H), Image.LANCZOS) if G.width != W else G).astype(np.float32); T = np.asarray(Image.open(f'{R}{TEXTE}/f_{f:04d}.png').convert('RGBA')).astype(np.float32)
    al = T[..., 3:] / 255; C = G * (1 - al) + T[..., :3] * al
    k = (T[..., 3] > 235) & (T[..., :3].min(2) > 200); r = dict(f=f, texte=int(k.sum()), blanc=float((G.min(2)[160:1000, 500:1680] > 150).mean() * 100), net_verre=net)
    if k.sum() > 300: c = (lum(T[..., :3][k]) + .05) / (lum(G[k]) + .05); r.update(ctr=float(np.median(c)), ctr_bas=float(np.percentile(c, 2)))
    d = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-ss', f'{max(0, (f - 1) / 30 - .01):.4f}', '-i', R + MP4, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    M = np.frombuffer(d, np.uint8).reshape(H, W, 3).astype(np.float32); r['ecart_mp4'] = float(abs(M - C).mean())
    z = al[..., 0] > .02
    if k.sum() > 300:
        z = z[:-1, :-1]; g1, g2 = grad(C.mean(2))[z], grad(M.mean(2))[z]; r['net_texte'] = float(np.percentile(g2, 98) / np.percentile(g1, 98)); r['bord_texte'] = float(np.percentile(g2, 98))
    return r
if __name__ == '__main__':
    with Pool(int(os.environ.get('N', 4))) as p: L = p.map(une, range(1, 181), 4)
    json.dump(L, open(f'{R}qa/{ver}.json', 'w')); q = lambda k: np.array([x[k] for x in L if k in x]); lis = [x['f'] for x in L if x.get('ctr', 0) >= 4.5]
    print(ver, '| images avec texte contraste ≥ 4,5 :', len(lis), '| sans, après la 40 :', [f for f in range(40, 181) if f not in lis])
    print('  contraste médian %.1f, plus faible %.1f (image %d)' % (np.median(q('ctr')), q('ctr').min(), [x['f'] for x in L if 'ctr' in x][q('ctr').argmin()]), '| 2 %% le plus bas : min %.1f' % q('ctr_bas').min())
    print('  blanc max (68–180) %.1f %%' % max(x['blanc'] for x in L if x['f'] >= 68), '| netteté verre %.1f' % np.median(q('net_verre')), '| texte MP4/source %.2f, pire %.2f, bord %.0f' % (np.median(q('net_texte')), q('net_texte').min(), np.median(q('bord_texte'))), '| écart MP4 %.2f max %.2f' % (q('ecart_mp4').mean(), q('ecart_mp4').max()))

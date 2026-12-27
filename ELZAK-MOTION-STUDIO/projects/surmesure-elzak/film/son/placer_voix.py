# Pose la prise 1 de Gabriel sur les temps validés (../../analyse.md). AUCUN traitement : ni filtre, ni compression, ni vitesse, ni hauteur.
# Les coupes tombent au milieu des silences de la prise ; tout ce qui est à l'intérieur d'une réplique (respirations, points de suspension) est conservé.
import json, os, subprocess, numpy as np, soundfile as sf
I = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(I, '../../../..')); R = 48000; DUREE = 37.0
x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(I, '../../voix/Gabriel_1.mp3'), '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'],
    capture_output=True, check=True).stdout, dtype=np.float32)
# (texte, attaque et fin dans la prise [mesurées par silences], attaque dans le film)
P = [('Un logiciel standard ?', 0.00, 1.06, 0.00), ('Non. Le mien.', 1.474, 2.500, 1.26), ('Ajoute mes relances.', 2.943, 3.763, 3.10), ('Continue.', 4.103, 4.476, 4.74),
     ('Change de métier.', 4.868, 5.585, 6.60), ('Sur tablette.', 5.930, 6.548, 8.28), ('Maintenant, automatise.', 6.860, 8.148, 11.28), ('Encore un peu… là.', 8.592, 10.181, 15.78),
     ('Où ?', 10.574, 10.733, 23.14), ('Partout en Suisse romande.', 11.191, 12.245, 24.08), ('En visio.', 12.570, 13.053, 27.24), ('Ou sur place, en Valais.', 13.377, 14.465, 28.72),
     ("Et l'IA ?", 14.853, 15.292, 30.66), ('Surprends-moi.', 15.673, 16.312, 32.04), ('Elzak.', 16.727, 17.188, 34.86)]
out = np.zeros(int(DUREE * R), np.float32); J = []; f = int(.01 * R)
for k, (txt, a, b, t) in enumerate(P):
    d = (P[k-1][2] + a) / 2 if k else 0.0; e = (b + P[k+1][1]) / 2 if k + 1 < len(P) else len(x) / R
    s = x[int(d*R):int(e*R)].copy()
    if k: s[:f] *= np.linspace(0, 1, f)
    s[-f:] *= np.linspace(1, 0, f)
    i = int((t - (a - d)) * R); out[i:i+len(s)] += s
    J.append(dict(texte=txt, debut=t, fin=round(t + b - a, 3), image=round(t * 30) + 1))
for a, b in zip(J, J[1:]): assert a['fin'] < b['debut'], (a, b)
json.dump(J, open(os.path.join(I, 'repliques.json'), 'w'), ensure_ascii=False, indent=1)
D = os.path.join(RAC, 'lab/public/surmesure-elzak/film'); os.makedirs(D, exist_ok=True); sf.write(D + '/voix_placee.wav', out, R, subtype='PCM_24')
print('crete', abs(out).max()); [print(j) for j in J]

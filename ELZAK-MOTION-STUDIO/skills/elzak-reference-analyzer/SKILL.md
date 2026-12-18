---
name: elzak-reference-analyzer
description: Analyse image par image d'une vidéo de référence (Instagram) : scènes, durées, caméra, transitions, typo, matières, son. À utiliser dès qu'une référence est fournie.
---
# elzak-reference-analyzer

## Procédure (outils : ffmpeg, ffprobe, Python venv /home/user/elzak-voice-studio/.venv avec librosa/numpy/scipy)
1. Copier la référence dans `references/<nom>/ref.mp4` (HORS git : déjà ignoré via `references/*` sauf .gitkeep → vérifier .gitignore).
2. `ffprobe` : taille, i/s, durée, audio. Noter le format (souvent 720x720 / 592x1280 / 16:9).
3. Planches : `ffmpeg -i ref.mp4 -vf "fps=10,scale=240:-1,tile=8x4" planche_%02d.jpg` → lire avec Read ; zoomer
   (fps=30, -ss/-t) sur chaque transition.
4. Coupes / mouvement : `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.25)',showinfo" -f null -` + énergie de mouvement par image
   (différence absolue entre images, numpy) → instants des transitions et vitesses.
5. Son : convertir en wav (`ffmpeg -i ref.mp4 -ac 1 -ar 48000 ref.wav` — librosa ne lit pas le mp4) ; attaques (librosa.onset),
   tempo, bandes > 14 kHz pour isoler les bruitages sous une voix/musique ; chaque bruitage = pic + événement visuel.
6. Écrire `projects/<nom>/analyse.md` : tableau des scènes (début–fin, image, caméra, transition, typo, matières, effets, son),
   carte des temps à l'image près (60 i/s), et « ce qui la rend bonne » (3–5 principes de motion, pas la surface).
7. Ne jamais reprendre : voix, musique, logos, textes, visages du tiers.

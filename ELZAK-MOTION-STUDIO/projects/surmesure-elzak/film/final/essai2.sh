#!/bin/bash
# Essai rapide du film (texte V2) en 960×540 + 4 planches de contrôle. Usage : essai2.sh <dossier des planches>
cd "$(dirname "$0")/../../../.." || exit 1; F=renders/surmesure-elzak/final/essai-texte2.mp4; S=$1
(cd lab && npx remotion render src/index.ts SM-Final2-H ../$F --scale=0.5 --crf=20 --concurrency=4 --color-space=bt709 --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell > $S/essai2.log 2>&1) || { grep -i -m5 error $S/essai2.log; exit 1; }
for k in 0 1 2 3; do ffmpeg -nostdin -v error -y -ss $(python3 -c "print($k*9.7)") -t 9.7 -i $F -vf "fps=4,scale=400:-1,tile=6x7" -frames:v 1 $S/n$k.jpg & done; wait; echo FINI

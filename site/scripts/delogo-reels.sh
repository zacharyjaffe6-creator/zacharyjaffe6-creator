#!/bin/bash
# Masque le logo et le pseudo incrustés par l'export, sans recadrer ni déformer. Sources intactes dans ../references/reels/, dérivés dans public/reels/.
# L'incrustation change de place : en haut à droite, puis à gauche de 8-9 s à 17-18 s (paysage) ; sur les verticales, une carte de fin centrée remplace la vidéo : elle est coupée.
# Usage : scripts/delogo-reels.sh (depuis site/)
set -e
R="lt(t,9.05)+gt(t,16.95)"; L="between(t,7.95,18.05)"
vf() { case "$1" in
  01) echo "delogo=x=500:y=54:w=172:h=136:enable='$R',delogo=x=56:y=146:w=164:h=128:enable='$L'";;
  02) echo "delogo=x=498:y=12:w=176:h=138:enable='$R',delogo=x=56:y=190:w=164:h=128:enable='$L'";;
  *)  echo "delogo=x=468:y=380:w=208:h=140";; esac; }
cut() { case "$1" in 03) echo "-t 7.3";; 04) echo "-t 8.3";; 05) echo "-t 8.8";; esac; }
for n in 01 02 03 04 05; do
  ffmpeg -y -loglevel error -i ../references/reels/reel-$n.mp4 $(cut $n) -vf "$(vf $n)" -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart public/reels/r$n.mp4
  ffmpeg -y -loglevel error -ss 1 -i public/reels/r$n.mp4 -frames:v 1 -vf scale=540:-2 -q:v 5 public/reels/r$n.jpg
done

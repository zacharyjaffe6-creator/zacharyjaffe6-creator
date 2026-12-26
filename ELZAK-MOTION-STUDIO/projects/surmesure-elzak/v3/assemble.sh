#!/bin/sh
# Montage de la démo V3 : verre Full HD natif + texte Full HD + grain très léger (évite les bandes dans les dégradés). Sortie MP4 + images pour Remotion.
# Les passes d'origine restent intactes : demo3-verre-final/ et demo3-texte-final/ ne contiennent que des liens vers la bonne passe pour chaque image.
cd "$(dirname "$0")/../../../renders/surmesure-elzak" || exit 1
V=demo3-verre-final; T=demo3-texte-final; mkdir -p $V $T
i=1; while [ $i -le 180 ]; do
  n=$(printf 'f_%04d.png' $i); d=demo3-verre; t=demo3-texte
  [ $i -ge 73 ] && [ $i -le 104 ] && d=demo3-verre-eclats
  [ $i -ge 13 ] && [ $i -le 24 ] && d=demo3-verre-ouverture
  [ $i -ge 25 ] && [ $i -le 36 ] && d=demo3-verre-ouverture2
  { [ $i -ge 69 ] && [ $i -le 109 ]; } || { [ $i -ge 119 ] && [ $i -le 159 ]; } && t=demo3-texte-mouvement
  { [ $i -ge 84 ] && [ $i -le 109 ]; } || { [ $i -ge 26 ] && [ $i -le 43 ]; } || { [ $i -ge 134 ] && [ $i -le 138 ]; } || { [ $i -ge 152 ] && [ $i -le 158 ]; } && t=demo3-texte-bord
  [ -s $d/$n ] && [ -s $t/$n ] || { echo "image manquante : $d/$n ou $t/$n"; exit 1; }
  ln -sfn ../$d/$n $V/$n; ln -sfn ../$t/$n $T/$n; i=$((i+1))
done
F="[0]format=gbrp[a];[a][1]overlay=format=gbrp"
ffmpeg -v error -y -framerate 30 -i $V/f_%04d.png -framerate 30 -i $T/f_%04d.png -filter_complex "$F,noise=alls=3:allf=t,format=yuv420p" -c:v libx264 -crf 15 -preset slow -movflags +faststart ELZAK-surmesure-demo-verre-V3.mp4
mkdir -p ../../lab/public/surmesure-elzak/demo-nuit3
ffmpeg -v error -y -framerate 30 -i $V/f_%04d.png -framerate 30 -i $T/f_%04d.png -filter_complex "$F" -q:v 2 ../../lab/public/surmesure-elzak/demo-nuit3/f_%04d.jpg

#!/bin/sh
# Montage de la démo V3 : verre Full HD natif + texte Full HD + grain très léger (évite les bandes dans les dégradés). Sortie MP4 + images pour Remotion.
cd "$(dirname "$0")/../../../renders/surmesure-elzak" || exit 1
F="[0]format=gbrp[a];[a][1]overlay=format=gbrp,noise=alls=3:allf=t"
ffmpeg -v error -y -framerate 30 -i demo3-verre/f_%04d.png -framerate 30 -i demo3-texte/f_%04d.png -filter_complex "$F,format=yuv420p" -c:v libx264 -crf 15 -preset slow -movflags +faststart ELZAK-surmesure-demo-verre-V3.mp4
mkdir -p ../../lab/public/surmesure-elzak/demo-nuit3
ffmpeg -v error -y -framerate 30 -i demo3-verre/f_%04d.png -framerate 30 -i demo3-texte/f_%04d.png -filter_complex "[0]format=gbrp[a];[a][1]overlay=format=gbrp" -q:v 2 ../../lab/public/surmesure-elzak/demo-nuit3/f_%04d.jpg

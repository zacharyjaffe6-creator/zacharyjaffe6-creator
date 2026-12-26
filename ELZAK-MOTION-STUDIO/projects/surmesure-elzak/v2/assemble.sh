#!/bin/sh
# Montage de la démo : verre (720p → 1080p) + texte Full HD + grain très léger (évite les bandes dans les dégradés). Sortie MP4 + images pour Remotion.
cd "$(dirname "$0")/../../../renders/surmesure-elzak" || exit 1
F="[0]scale=1920:1080:flags=lanczos,format=gbrp[a];[a][1]overlay=format=gbrp,noise=alls=3:allf=t"
ffmpeg -v error -y -framerate 30 -i demo2-verre/f_%04d.png -framerate 30 -i demo2-texte/f_%04d.png -filter_complex "$F,format=yuv420p" -c:v libx264 -crf 15 -preset slow -movflags +faststart ELZAK-surmesure-demo-verre-V2.mp4
mkdir -p ../../lab/public/surmesure-elzak/demo-nuit2
ffmpeg -v error -y -framerate 30 -i demo2-verre/f_%04d.png -framerate 30 -i demo2-texte/f_%04d.png -filter_complex "[0]scale=1920:1080:flags=lanczos,format=gbrp[a];[a][1]overlay=format=gbrp" -q:v 2 ../../lab/public/surmesure-elzak/demo-nuit2/f_%04d.jpg

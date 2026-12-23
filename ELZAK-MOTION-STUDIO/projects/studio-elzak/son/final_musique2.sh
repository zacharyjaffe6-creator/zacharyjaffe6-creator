#!/bin/bash
# V2 (sans filigrane). Version AVEC la musique de la référence (« Original audio – thecreatorstudioo »), à la demande explicite de Zachary.
# Sortie HORS git (renders/). Audio de la réf. calé à 0 (même minutage, image 0 = 0 s), coupé à la durée du film, faststart.
set -e
R=$(cd "$(dirname "$0")/../../.." && pwd)
V=$R/renders/studio-elzak/ELZAK-studio-V2-sans-son.mp4
A=$R/references/studio-creation/ref.mp4
ffmpeg -y -loglevel error -i "$V" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 \
  -af "apad,afade=t=out:st=14.6:d=0.567" -t 15.1667 -movflags +faststart "$R/renders/studio-elzak/ELZAK-studio-V2-musique.mp4"
# comparaison réf. | ELZAK (réf. 16:9 posée dans un carré 1080x1920 à gauche), son de la réf.
ffmpeg -y -loglevel error -i "$A" -i "$V" -filter_complex \
 "[0:v]fps=60,tpad=stop_mode=clone:stop_duration=1,scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:white[a];[1:v]setsar=1[b];[a][b]hstack,scale=1080:960[v]" \
 -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -af apad -t 15.1667 -movflags +faststart \
 "$R/renders/studio-elzak/COMPARAISON-ref-ELZAK-V2.mp4"

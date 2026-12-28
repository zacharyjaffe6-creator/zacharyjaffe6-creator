#!/bin/bash
# Version AVEC le son exact de la référence (demande de Zachary : « exactement le même son »), même minutage (image 0 = 0 s).
# Sortie HORS git (renders/), faststart (règle : tout MP4 livré). Le son de la réf. est une musique sous droits : risque Instagram
# (son coupé / portée limitée) → version sans son livrée aussi, à publier avec « Utiliser l'audio ».
set -e
R=$(cd "$(dirname "$0")/../../.." && pwd)
V=$R/renders/ordi-elzak/ELZAK-ordi-V1-sans-son.mp4
A=$R/references/ordi-elzak/ref.mp4
O=$R/renders/ordi-elzak
ffmpeg -y -loglevel error -i "$V" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -af apad -t 14.4 \
  -movflags +faststart "$O/ELZAK-ordi-V1-musique.mp4"
# comparaison réf. | ELZAK côte à côte, son de la réf.
ffmpeg -y -loglevel error -i "$A" -i "$V" -filter_complex "[0:v]scale=540:960,setsar=1[a];[1:v]scale=540:960,setsar=1[b];[a][b]hstack[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -af apad -t 14.4 -movflags +faststart "$O/COMPARAISON-ref-ELZAK-V1.mp4"
# couverture : ELZAK géant posé (6,9 s)
ffmpeg -y -loglevel error -ss 6.9 -i "$V" -frames:v 1 -q:v 2 "$O/ELZAK-ordi-V1-couverture.jpg"
echo ok

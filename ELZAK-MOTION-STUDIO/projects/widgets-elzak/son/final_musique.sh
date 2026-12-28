#!/bin/bash
# Livrables « widgets-elzak » (HORS git) : version AVEC le son exact de la référence (demande de Zachary), comparaison réf | ELZAK, couverture.
# Le son de la référence est copié tel quel (flux AAC d'origine, aucune réencodage), calé à l'image 0 : la vidéo de la réf. commence
# à l'image 0 de l'enregistrement et nos 643 images ont les mêmes temps. Musique d'un tiers : ne jamais committer ces fichiers.
set -e
D=$(cd "$(dirname "$0")/../../.." && pwd); R=$D/references/ref-0521; O=$D/renders/widgets-elzak
V=$O/ELZAK-widgets-V1-sans-son.mp4
ffmpeg -y -loglevel error -i "$V" -i "$R/ref_audio.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -shortest -movflags +faststart "$O/ELZAK-widgets-V1-musique.mp4"
ffmpeg -y -loglevel error -framerate 60 -i "$R/c/%06d.png" -i "$V" -i "$R/ref_audio.m4a" -filter_complex \
  "[0]scale=540:540,pad=540:960:0:210:color=0x202020[a];[1]scale=540:960[b];[a][b]hstack,format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -crf 18 -preset medium -c:a copy -shortest -movflags +faststart "$O/COMPARAISON-ref-ELZAK-V1.mp4"
ffmpeg -y -loglevel error -ss 1.98 -i "$V" -frames:v 1 -q:v 2 "$O/couverture.jpg"
ls -la "$O"

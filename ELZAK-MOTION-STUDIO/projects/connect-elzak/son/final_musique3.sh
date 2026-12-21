#!/bin/bash
# V3 (textes plus clairs). Version AVEC le son de la référence (musique + bruitages de la réf., même minutage, image 0 = 0 s), sur le modèle des
# livraisons studio-elzak demandées par Zachary. Sortie HORS git (renders/). Faststart (règle : tout MP4 livré).
set -e
R=$(cd "$(dirname "$0")/../../.." && pwd)
V=$R/renders/connect-elzak/ELZAK-connect-V3-sans-son.mp4
A=$R/references/connect-ai/ref.mp4
O=$R/renders/connect-elzak
ffmpeg -y -loglevel error -i "$V" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -af apad -t 22.2 \
  -movflags +faststart "$O/ELZAK-connect-V3-musique.mp4"
# comparaison réf. | ELZAK côte à côte (2 carrés), son de la réf.
ffmpeg -y -loglevel error -i "$A" -i "$V" -filter_complex "[0:v]scale=1080:1080,setsar=1[a];[1:v]setsar=1[b];[a][b]hstack,scale=1440:720[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -af apad -t 22.2 -movflags +faststart "$O/COMPARAISON-ref-ELZAK-V3.mp4"
# couverture : « Entre tes applications ! » + tuiles (2,6 s)
ffmpeg -y -loglevel error -ss 2.6 -i "$V" -frames:v 1 -q:v 2 "$O/ELZAK-connect-V3-couverture.jpg"
echo ok

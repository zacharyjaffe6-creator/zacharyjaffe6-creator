#!/bin/bash
# Brouillon du film (texte V2) : carnet recalculé en petite taille, puis film entier en 1920×1080 avec la bande son V3 (PRIVÉ : musique de la réf.)
cd "$(dirname "$0")/../../../.." || exit 1; P=projects/surmesure-elzak/film/final; O=renders/surmesure-elzak/final; J=lab/public/surmesure-elzak/film/final/h/metier
/opt/blender-4.2.23-linux-x64/blender -b --python $P/blender/studio_objets.py -- $P/config/brouillon_metier2_h.json > $O/brouillon/metier2_h.log 2>&1
for i in $O/brouillon/metier2_h/f_*.png; do o=$J/$(basename $i .png).jpg; ffmpeg -nostdin -v error -y -i $i -vf scale=1920:1080:flags=lanczos -q:v 2 $o && touch -d 2020-01-01 $o; done; echo "carnet $(ls $O/brouillon/metier2_h | wc -l) $(date +%H:%M)"
(cd lab && npx remotion render src/index.ts SM-Final2-H ../$O/brouillon2-brut.mp4 --crf=17 --image-format=jpeg --jpeg-quality=94 --color-space=bt709 --concurrency=4 --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell > ../$O/brouillon2.log 2>&1) || { grep -i -m3 error $O/brouillon2.log; exit 1; }
ffmpeg -nostdin -v error -y -i $O/brouillon2-brut.mp4 -c copy -movflags +faststart $O/PRIVE-BROUILLON-texte-V2-16x9.mp4 && rm $O/brouillon2-brut.mp4; ffprobe -v error -show_entries stream=codec_name,width,color_space,nb_frames:format=duration,size -of compact $O/PRIVE-BROUILLON-texte-V2-16x9.mp4; date +%H:%M

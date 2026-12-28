#!/bin/bash
# File de calcul du film final. Relançable à tout moment : les images déjà faites sont sautées. Usage : file_calcul.sh h|v
cd "$(dirname "$0")/../../../.." || exit 1
F=${1:-h}; D=projects/surmesure-elzak/film/final; O=renders/surmesure-elzak/final; B=/opt/blender-4.2.23-linux-x64/blender
exec 9>"$O/file.lock"; flock -n 9 || { echo "déjà en cours"; exit 0; }
r() { echo "$(date +%H:%M) début $2_$F"; $B -b --python $D/blender/$1.py -- $D/config/$2_$F.json > $O/$2_$F.log 2>&1; echo "$(date +%H:%M) fin $2_$F ($?)"; }
r studio_objets metier; r goutte_robot robot; r studio_objets tablette
for p in verre texte; do n=logiciel_${F}_$p; echo "$(date +%H:%M) début $n"; $B -b --python $D/blender/logiciel_film.py -- $D/config/$n.json > $O/$n.log 2>&1; echo "$(date +%H:%M) fin $n"; done

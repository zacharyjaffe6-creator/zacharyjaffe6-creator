#!/bin/sh
# File de rendu V3 : fin du verre, reprises (éclats 73–104, ouverture 13–24), puis textes. Relançable : saute les images déjà faites.
cd "$(dirname "$0")/../../.." || exit 1
for c in demo3 demo3_eclats demo3_ouverture demo3_texte; do
  /opt/blender-4.2.23-linux-x64/blender -b --python projects/surmesure-elzak/v3/blender/objet_tuiles3.py -- projects/surmesure-elzak/v3/config/$c.json > renders/surmesure-elzak/$c-file.log 2>&1
done

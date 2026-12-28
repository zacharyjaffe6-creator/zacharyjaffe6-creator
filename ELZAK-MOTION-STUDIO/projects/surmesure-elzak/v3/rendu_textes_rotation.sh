#!/bin/sh
# Textes des deux rotations (69–109, 119–159) puis silhouettes de contrôle, après la reprise 25–36.
cd "$(dirname "$0")/../../.." || exit 1
while pgrep -f v3/rendu_ouverture2.sh >/dev/null; do sleep 10; done
for c in demo3_texte_mouvement controle_silhouette; do
  /opt/blender-4.2.23-linux-x64/blender -b --python projects/surmesure-elzak/v3/blender/objet_tuiles3.py -- projects/surmesure-elzak/v3/config/$c.json > renders/surmesure-elzak/$c-file.log 2>&1
done

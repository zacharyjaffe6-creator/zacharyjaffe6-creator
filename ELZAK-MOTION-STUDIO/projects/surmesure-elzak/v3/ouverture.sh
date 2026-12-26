#!/bin/sh
# Attend la fin du rendu principal puis refait l'ouverture avec plus d'échantillons.
cd "$(dirname "$0")/../../.." || exit 1
while pgrep -f "config/demo3(_texte)?.json" >/dev/null; do sleep 10; done
/opt/blender-4.2.23-linux-x64/blender -b --python projects/surmesure-elzak/v3/blender/objet_tuiles3.py -- projects/surmesure-elzak/v3/config/demo3_ouverture.json > renders/surmesure-elzak/demo3-ouverture.log 2>&1

#!/bin/sh
# Reprise des images 25 à 36 (qualité renforcée), lancée quand la file principale est finie.
cd "$(dirname "$0")/../../.." || exit 1
while pgrep -f v3/rendu.sh >/dev/null; do sleep 10; done
/opt/blender-4.2.23-linux-x64/blender -b --python projects/surmesure-elzak/v3/blender/objet_tuiles3.py -- projects/surmesure-elzak/v3/config/demo3_ouverture2.json > renders/surmesure-elzak/demo3_ouverture2-file.log 2>&1

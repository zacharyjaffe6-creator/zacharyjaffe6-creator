#!/bin/bash
# Brouillon de toutes les scènes 3D (640×360, peu d'échantillons) pour voir le film entier avant la fin du grand calcul. Met le grand calcul en pause, puis le reprend.
cd "$(dirname "$0")/../../../.." || exit 1; P=projects/surmesure-elzak/film/final; O=renders/surmesure-elzak/final; mkdir -p $O/brouillon
python3 - <<'P'
import json
D='projects/surmesure-elzak/film/final/config/'
for n in ('metier_h','robot_h','tablette_h','logiciel_h_verre','logiciel_h_texte'):
    c=json.load(open(D+n+'.json')); c.update(pct=33 if 'texte' not in n else 50,samples=7 if 'texte' not in n else 6,seuil=.08,samples_zones=[],sortie=f'renders/surmesure-elzak/final/brouillon/{n}/f_'); json.dump(c,open(D+'brouillon_'+n+'.json','w'))
P
PID=$(pgrep -f 'blender -b.*config/[a-z]*_h[^/]*json' | head -1); [ -n "$PID" ] && kill -STOP $PID; trap '[ -n "$PID" ] && kill -CONT $PID' EXIT
r() { /opt/blender-4.2.23-linux-x64/blender -b --python $P/blender/$1.py -- $P/config/brouillon_$2.json > $O/brouillon/$2.log 2>&1; echo "$(date +%H:%M) $2 $(ls $O/brouillon/$2 | wc -l)"; }
(r logiciel_film logiciel_h_verre) & (r studio_objets metier_h; r goutte_robot robot_h) & (r logiciel_film logiciel_h_texte; r studio_objets tablette_h) & wait

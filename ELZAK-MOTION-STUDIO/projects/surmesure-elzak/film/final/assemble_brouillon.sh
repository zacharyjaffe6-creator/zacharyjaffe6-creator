#!/bin/bash
# Pose les images du brouillon à la place de celles qui manquent (datées de 2020 : assemble.sh les remplacera par les définitives).
cd "$(dirname "$0")/../../../.." || exit 1; R=renders/surmesure-elzak/final/brouillon; O=lab/public/surmesure-elzak/film/final/h
f() { [ -s "$3" ] && return; if [ -n "$2" ]; then [ -s "$2" ] || return; ffmpeg -nostdin -v error -y -i "$1" -i "$2" -filter_complex "[0]scale=1920:1080:flags=lanczos,format=gbrp[a];[1]scale=1920:1080:flags=lanczos[b];[a][b]overlay=format=gbrp" -q:v 2 "$3"; else ffmpeg -nostdin -v error -y -i "$1" -vf scale=1920:1080:flags=lanczos -q:v 2 "$3"; fi; touch -d 2020-01-01 "$3"; }
for n in metier robot tablette logiciel; do mkdir -p $O/$n; d=$R/${n}_h; [ $n = logiciel ] && d=$R/logiciel_h_verre
  for i in $d/f_*.png; do b=$(basename $i .png); t=; [ $n = logiciel ] && t=$R/logiciel_h_texte/$b.png; f "$i" "$t" "$O/$n/$b.jpg"; done; echo "$n $(ls $O/$n | wc -l)"; done

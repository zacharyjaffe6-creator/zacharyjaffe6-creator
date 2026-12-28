#!/bin/bash
# Images Blender (PNG) → images du montage (JPG très peu compressées). Verre + texte fusionnés. Accepte un calcul en cours. Usage : assemble.sh h|v
cd "$(dirname "$0")/../../../.." || exit 1; F=${1:-h}; R=renders/surmesure-elzak/final/$F; P=lab/public/surmesure-elzak/film/final/$F
for n in metier tablette robot logiciel; do
  mkdir -p "$P/$n"; src=$R/$n; [ $n = logiciel ] && src=$R/verre; [ -d "$src" ] || continue
  for i in "$src"/f_*.png; do b=$(basename "$i" .png); o=$P/$n/$b.jpg; [ "$o" -nt "$i" ] && continue
    if [ $n = logiciel ]; then [ -s "$R/texte/$b.png" ] || continue; ffmpeg -nostdin -v error -y -i "$i" -i "$R/texte/$b.png" -filter_complex "[0]format=gbrp[a];[a][1]overlay=format=gbrp" -q:v 1 -qmin 1 "$o"
    else ffmpeg -nostdin -v error -y -i "$i" -q:v 1 -qmin 1 "$o"; fi; done; echo "$n : $(ls $P/$n | wc -l) images"; done

#!/bin/bash
# Planche de contrôle : référence (16:9, gauche) | ELZAK (9:16, droite) aux mêmes instants. Usage : compare.sh sortie.jpg t1 t2 ...
# COMP=SE-Brouillon par défaut (sans flou de mouvement, plus rapide).
set -e
OUT=$(realpath -m "$1"); shift
ICI=$(cd "$(dirname "$0")" && pwd); REF="$ICI/../../references/studio-creation/ref.mp4"
TMP=$(mktemp -d); COMP=${COMP:-SE-Brouillon}
B=--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
cd "$ICI/../../lab"
k=0
for t in "$@"; do
  f=$(python3 -c "print(round($t*60))")
  npx remotion still src/index.ts $COMP $TMP/e.png --frame=$f --scale=0.25 $B --log=error >/dev/null
  ffmpeg -y -loglevel error -ss $t -i "$REF" -frames:v 1 -vf "scale=480:270,pad=480:480:0:105:white" $TMP/r.png
  ffmpeg -y -loglevel error -i $TMP/r.png -i $TMP/e.png -filter_complex "[1]scale=270:480[e];[0][e]hstack,drawtext=text='$t s':x=6:y=6:fontsize=22:fontcolor=red" $TMP/p_$(printf %03d $k).png
  k=$((k+1))
done
ffmpeg -y -loglevel error -pattern_type glob -i "$TMP/p_*.png" -vf "tile=3x$(( (k+2)/3 ))" -frames:v 1 "$OUT"
rm -rf $TMP; echo "$OUT"

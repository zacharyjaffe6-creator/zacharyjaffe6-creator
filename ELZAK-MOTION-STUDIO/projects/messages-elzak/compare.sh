#!/bin/bash
# Planche réf. | ELZAK aux mêmes images. Usage : compare.sh <dossier séquence ELZAK (element-NNN.jpeg, 960x540)> <sortie.jpg> <images...>
SEQ=$1; OUT=$2; shift 2
R=$(cd "$(dirname "$0")/../../references/ref-1201/reel" && pwd)
T=$(mktemp -d); n=0
for f in "$@"; do
  ff=$(printf "%03d" $f); rf=$(printf "%04d" $f)
  ffmpeg -y -loglevel error -i "$R/$rf.png" -i "$SEQ/element-$ff.jpeg" -filter_complex \
   "[1]scale=960:540[b];[0][b]hstack,drawtext=text='$f':x=10:y=10:fontsize=40:fontcolor=red,scale=960:270" "$T/$(printf %03d $n).png"
  n=$((n+1))
done
c=$(( n < 2 ? n : 2 )); rows=$(( (n + c - 1) / c ))
ffmpeg -y -loglevel error -framerate 1 -i "$T/%03d.png" -vf "tile=${c}x${rows}:color=white:padding=4" -frames:v 1 "$OUT"
rm -rf "$T"

#!/bin/bash
# Planche réf. | ELZAK aux mêmes images. Usage : compare.sh <dossier séquence ELZAK (element-NNN.jpeg, échelle 0,5)> <sortie.jpg> <images...>
# La réf. carrée (960x960) est placée à l'échelle K = 1080/960 au centre du 9:16 (même repère que Film.tsx).
SEQ=$1; OUT=$2; shift 2
R=$(cd "$(dirname "$0")/../../references/ref-0521" && pwd)
T=$(mktemp -d); n=0
for f in "$@"; do
  ff=$(printf "%03d" $f); rf=$(printf "%06d" $f)
  ffmpeg -y -loglevel error -i "$R/c/$rf.png" -i "$SEQ/element-$ff.jpeg" -filter_complex \
   "[0]scale=540:540,pad=540:960:0:210:color=0x808080[a];[a][1]hstack,drawtext=text='$f':x=10:y=10:fontsize=36:fontcolor=red,scale=540:480" "$T/$(printf %03d $n).png"
  n=$((n+1))
done
c=$(( n < 4 ? n : 4 )); rows=$(( (n + c - 1) / c ))
ffmpeg -y -loglevel error -framerate 1 -i "$T/%03d.png" -vf "tile=${c}x${rows}:color=white" -frames:v 1 "$OUT"
rm -rf "$T"

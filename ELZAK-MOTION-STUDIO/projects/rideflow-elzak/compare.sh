#!/bin/bash
# planche réf. | ELZAK aux mêmes images : compare.sh <dossier_seq> <sortie.jpg> i1 i2 ...
SEQ=$1; OUT=$2; shift 2; T=$(mktemp -d); n=0
for i in "$@"; do
  p=$(printf "%03d" $((i+1))); e=$(ls $SEQ | sed -n "$((i+1))p")
  ffmpeg -v error -y -i mesures/img/f_$p.jpg -i $SEQ/$e -filter_complex "[0]scale=270:480[a];[1]scale=270:480[b];[a][b]hstack,drawtext=text='$i':x=4:y=4:fontsize=22:fontcolor=red" $T/c_$(printf %03d $n).jpg; n=$((n+1))
done
ffmpeg -v error -y -pattern_type glob -i "$T/c_*.jpg" -vf tile=4x$(( (n+3)/4 )) $OUT; rm -r $T

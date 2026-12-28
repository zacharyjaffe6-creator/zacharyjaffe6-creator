#!/bin/bash
# Planche réf. | ELZAK aux mêmes instants (temps du film = temps de la réf.). Usage : compare.sh ELZAK.mp4 sortie.jpg
REF=references/ref-1224/ref.mp4; V=$1; OUT=$2; D=$(mktemp -d)
i=0; for t in 0.5 1.5 1.9 2.5 3.9 5.2 6.2 7.3 8.3 9.5 10.4 11.6 12.4 13.1 14.6 16.0 16.6 17.6 19.6 21.0 22.5 23.9 25.3 26.6; do
  ffmpeg -v error -y -ss $t -i $REF -frames:v 1 -vf "scale=480:270,drawtext=text='réf $t':fontcolor=red:fontsize=18:x=6:y=6" $D/a$i.png
  ffmpeg -v error -y -ss $t -i $V -frames:v 1 -vf "scale=480:270,drawtext=text='ELZAK $t':fontcolor=red:fontsize=18:x=6:y=6" $D/b$i.png
  ffmpeg -v error -y -i $D/a$i.png -i $D/b$i.png -filter_complex hstack $D/c$(printf %02d $i).png; i=$((i+1)); done
ffmpeg -v error -y -pattern_type glob -i "$D/c*.png" -vf "tile=2x12" -q:v 3 $OUT; rm -r $D

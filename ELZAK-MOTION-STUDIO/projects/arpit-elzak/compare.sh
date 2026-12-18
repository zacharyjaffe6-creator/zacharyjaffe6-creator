#!/bin/bash
# Comparaison côte à côte réf. | ELZAK aux mêmes instants (planche). Usage : compare.sh sortie.jpg t1 t2 ...
# (référence hors git : references/motion-pro/ref_d.mp4)
OUT=$(realpath -m "$1"); shift
cd "$(dirname "$0")/../../lab"; D=$(mktemp -d); i=0
for t in "$@"; do
  f=$(python3 -c "print(round($t*60))")
  ffmpeg -y -loglevel error -ss $t -i ../references/motion-pro/ref_d.mp4 -frames:v 1 -vf "crop=960:1706:0:187,scale=270:480" $D/r_$i.png
  npx remotion still src/index.ts AE-Muet $D/e_$i.png --frame=$f --scale=0.25 --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell --log=error
  ffmpeg -y -loglevel error -i $D/r_$i.png -i $D/e_$i.png -filter_complex "[0][1]hstack,drawtext=fontfile=public/fonts/inter-latin-wght-normal.woff2:text='$t':x=6:y=6:fontsize=20:fontcolor=red" $D/c_$(printf %02d $i).png
  i=$((i+1))
done
ffmpeg -y -loglevel error -i $D/c_%02d.png -vf "tile=4x$(( (i+3)/4 ))" -frames:v 1 $OUT
rm -rf $D

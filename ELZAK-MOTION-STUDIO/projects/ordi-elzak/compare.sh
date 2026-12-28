#!/bin/bash
# Planche réf. | ELZAK : écran redressé de la réf. (même champ horizontal) centré dans un cadre 9:16, à côté de notre image.
# Usage : projects/ordi-elzak/compare.sh <comp> <dossier_sortie> image1 image2 ...
set -e
cd "$(dirname "$0")/../.."
COMP=$1; OUT=$2; shift 2; mkdir -p "$OUT"
B=--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
cd lab
for f in "$@"; do npx remotion still src/index.ts $COMP "../$OUT/e$f.png" --frame=$f $B --log=error; done
cd ..
for f in "$@"; do
  if [ $f -le 310 ]; then R="references/ordi-elzak/plat/$(printf %04d $((f+1))).jpg"; VF="scale=1458:820,crop=1080:820:189:0,pad=1080:1920:0:550:color=0x202020,scale=540:960";
  else R="references/ordi-elzak/f720/$(printf %04d $((f+1))).png"; VF="scale=540:960"; fi
  ffmpeg -loglevel error -y -i "$R" -i "$OUT/e$f.png" -filter_complex "[0]$VF[a];[1]scale=540:960[b];[a][b]hstack,drawtext=text='$f':x=10:y=10:fontsize=36:fontcolor=red" "$OUT/c$f.jpg"
done

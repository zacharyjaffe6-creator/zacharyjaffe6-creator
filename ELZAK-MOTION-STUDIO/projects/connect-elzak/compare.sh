#!/bin/bash
# Planche réf. | ELZAK aux mêmes instants (secondes). Usage : compare.sh sortie.jpg t1 t2 ... (COMP=CE-Brouillon par défaut)
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); OUT=$1; shift; COMP=${COMP:-CE-Brouillon}
T=$(mktemp -d); B=--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
i=0; for t in "$@"; do
  f=$(python3 -c "print(round($t*30))")
  ffmpeg -loglevel error -y -i "$R/references/connect-ai/f30/$(printf %04d $((f+1))).png" -vf "scale=360:360,drawtext=text='$t s':x=6:y=6:fontsize=20:fontcolor=red" "$T/a$i.png"
  (cd "$R/lab" && npx remotion still src/index.ts $COMP "$T/b$i.png" --frame=$f --scale=0.3333 $B --log=error)
  ffmpeg -loglevel error -y -i "$T/a$i.png" -i "$T/b$i.png" -filter_complex "[1]scale=360:360[b];[0][b]hstack" "$T/p$i.png"; i=$((i+1)); done
n=$i; cols=2; ffmpeg -loglevel error -y -i "$T/p%d.png" -frames:v 1 -vf "tile=${cols}x$(( (n+cols-1)/cols )):padding=6:color=gray" "$OUT"
rm -rf "$T"; echo "$OUT"

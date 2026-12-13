#!/bin/bash
# Rendu d'aperçu reprenable : 3 tranches, une tranche déjà faite est sautée.
cd /home/user/zacharyjaffe6-creator/studio
O=../work/regies/film/apercu
mkdir -p $O
for r in "0-164" "165-329" "330-494"; do
  f=$O/tranche_$r.mp4
  [ -s $f ] && { echo "déjà fait $r"; continue; }
  npx remotion render src/index.ts Regies-Film $f.partiel.mp4 --frames=$r --scale=0.5 --codec h264 --crf 20 --concurrency=4 \
    --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell --log=error 2>&1 | grep -v "npm notice" && mv $f.partiel.mp4 $f && echo "fait $r $(date +%T)"
done
printf "file '%s'\n" $O/tranche_0-164.mp4 $O/tranche_165-329.mp4 $O/tranche_330-494.mp4 > $O/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/liste.txt -c copy ../work/regies/film/Regies-apercu-540x960.mp4 && echo FIN

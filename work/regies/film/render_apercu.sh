#!/bin/bash
# Rendu d'aperçu reprenable : 3 tranches (image seule), une tranche déjà faite est sautée.
# La voix est ensuite posée une seule fois depuis le WAV (pas de raccords audio entre tranches).
S=/home/user/zacharyjaffe6-creator/studio
O=/home/user/zacharyjaffe6-creator/work/regies/film/apercu
mkdir -p $O; cd $S
for r in "0-199" "200-399" "400-599"; do
  f=$O/tranche_$r.mp4
  [ -s $f ] && { echo "déjà fait $r"; continue; }
  npx remotion render src/index.ts Regies-Film $f.partiel.mp4 --frames=$r --scale=0.5 --codec h264 --crf 20 --muted --concurrency=4 \
    --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell --log=error
  [ $? -eq 0 ] && mv $f.partiel.mp4 $f && echo "fait $r $(date +%T)" || { echo "ÉCHEC $r"; exit 1; }
done
printf "file '%s'\n" $O/tranche_0-199.mp4 $O/tranche_200-399.mp4 $O/tranche_400-599.mp4 > $O/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/liste.txt -i $S/public/regies/voix_manon.wav \
  -map 0:v -map 1:a -c:v copy -af "adelay=300:all=1,apad" -c:a aac -b:a 192k -shortest \
  /home/user/zacharyjaffe6-creator/work/regies/film/Regies-apercu-manon-540x960.mp4 && echo FIN

#!/bin/sh
# V2 (haut) et V3 (bas), même instant, plus une version ralentie 2 fois des deux transformations.
cd "$(dirname "$0")/../../../renders/surmesure-elzak" || exit 1
P=/home/user/zacharyjaffe6-creator/ELZAK-MOTION-STUDIO/assets/fonts; T=$(ls $P/*anken*.ttf $P/*nter*.ttf 2>/dev/null | head -1); [ -n "$T" ] || T=$(fc-match -f '%{file}' sans)
L="fontfile=$T:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=12:x=24:y=24"
F="[0]scale=1080:-2,drawtext=$L:text='V2 (avant)'[a];[1]scale=1080:-2,drawtext=$L:text='V3 (maintenant)'[b];[a][b]vstack,split[n][s];[s]trim=start_frame=66:end_frame=150,setpts=2*(PTS-STARTPTS),fps=30,drawtext=$L:y=h/2-60:text='ralenti x2'[r];[n][r]concat=n=2:v=1,format=yuv420p"
ffmpeg -v error -y -i ELZAK-surmesure-demo-verre-V2.mp4 -i ELZAK-surmesure-demo-verre-V3.mp4 -filter_complex "$F" -c:v libx264 -crf 17 -preset medium -movflags +faststart COMPARAISON-V2-V3.mp4

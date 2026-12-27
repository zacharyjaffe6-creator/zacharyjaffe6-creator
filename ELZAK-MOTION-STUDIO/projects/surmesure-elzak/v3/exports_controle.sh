#!/bin/sh
# Exports pour le contrôle visuel de Zachary : mêmes images que la V3, AUCUN rendu. Couleurs converties et étiquetées bt709 (le MP4 V3 d'origine n'avait pas d'étiquette).
# sh exports_controle.sh lecture|detail|prores|comparaison
cd "$(dirname "$0")/../../../renders/surmesure-elzak" || exit 1
O=controle-V3; mkdir -p $O; T=$(fc-match -f '%{file}' sans)
SRC="-framerate 30 -i demo3-verre-final/f_%04d.png -framerate 30 -i demo3-texte-final/f_%04d.png"
F="[0]format=gbrp[a];[a][1]overlay=format=gbrp"; C="scale=out_color_matrix=bt709:out_range=tv"
TAG="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
X="ffmpeg -nostdin -v error -y"
case $1 in
lecture) $X $SRC -filter_complex "$F,noise=alls=3:allf=t,$C,format=yuv420p" -c:v libx264 -crf 13 -preset medium $TAG -movflags +faststart $O/1-ELZAK-V3-lecture.mp4;;
detail) $X $SRC -filter_complex "$F,noise=alls=3:allf=t,$C,format=yuv420p" -c:v libx264 -crf 4 -preset medium $TAG -movflags +faststart $O/2-ELZAK-V3-detail.mp4;;
prores) $X $SRC -filter_complex "$F,$C,format=yuv422p10le" -c:v prores_ks -profile:v 3 -vendor apl0 $TAG $O/3-ELZAK-V3-archive-prores.mov;;
comparaison)
 L="fontfile=$T:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=10"
 N="$L:fontsize=30:x=w-tw-28:y=28:text='image %{eif\:n+1\:d}'"
 G="[0]scale=in_color_matrix=bt601,format=gbrp,setpts=N/30/TB,scale=1440:810:flags=lanczos,drawtext=$L:fontsize=34:x=28:y=28:text='V2',drawtext=$N[v2];[1]format=gbrp[g];[g][2]overlay=format=gbrp,setpts=N/30/TB,scale=1440:810:flags=lanczos,drawtext=$L:fontsize=34:x=28:y=28:text='V3',drawtext=$N[v3];[v2][v3]vstack,split=3[a][b][c]"
 R="setpts=3*(PTS-STARTPTS),fps=30,drawtext=$L:fontsize=34:x=28:y=h/2-70:text="
 G="$G;[b]trim=start_frame=71:end_frame=110,${R}'rotation 1 - ralenti x3'[r];[c]trim=start_frame=121:end_frame=158,${R}'rotation 2 - ralenti x3'[s];[a][r][s]concat=n=3:v=1,$C,format=yuv420p"
 $X -i ELZAK-surmesure-demo-verre-V2.mp4 $SRC -filter_complex "$G" -c:v libx264 -crf 15 -preset medium $TAG -movflags +faststart $O/4-COMPARAISON-V2-V3.mp4;;
esac

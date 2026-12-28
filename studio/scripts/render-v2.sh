#!/bin/bash
# Rendu du film ELZAK V2 en 3 tronçons (le passage 3D T12–T20 est lourd : tronçon séparé + délai large),
# puis assemblage sans réencodage et mux de la musique. Usage : bash studio/scripts/render-v2.sh
set -e
cd "$(dirname "$0")/.."
mkdir -p ../output/seg
HS=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
COMMON="--codec h264 --crf 16 --pixel-format yuv420p --color-space bt709 --muted --browser-executable=$HS --timeout=240000"
npx remotion render src/index.ts ElzakV2 ../output/seg/a.mp4 --frames=0-221 --concurrency=4 $COMMON > /tmp/elzak_seg_a.log 2>&1
npx remotion render src/index.ts ElzakV2 ../output/seg/b.mp4 --frames=222-365 --concurrency=4 $COMMON > /tmp/elzak_seg_b.log 2>&1
npx remotion render src/index.ts ElzakV2 ../output/seg/c.mp4 --frames=366-947 --concurrency=4 $COMMON > /tmp/elzak_seg_c.log 2>&1
cd ../output/seg && printf "file 'a.mp4'\nfile 'b.mp4'\nfile 'c.mp4'\n" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy ../draft-v2-full.mp4
cd ../.. && .motion/venv/bin/python studio/scripts/elzak2_music.py /tmp/elzak2_audio
ffmpeg -v error -y -i /tmp/elzak2_audio/track-full.wav -af "loudnorm=I=-17.7:TP=-1.5:LRA=11" -ar 48000 /tmp/elzak2_audio/track_final.wav
ffmpeg -v error -y -i output/draft-v2-full.mp4 -i /tmp/elzak2_audio/track_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest output/ELZAK-V2-31s-1080x1920-master.mp4
ffmpeg -v error -y -i output/ELZAK-V2-31s-1080x1920-master.mp4 -c:v libx264 -preset slow -crf 23 -maxrate 7M -bufsize 14M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -movflags +faststart output/ELZAK-V2-31s-1080x1920-web.mp4
echo DONE

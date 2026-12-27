#!/bin/bash
# Exports PRIVÉS de la maquette (musique de la réf. sans accord) : 16:9 puis 9:16. Usage : rendre.sh H|V
cd "$(dirname "$0")/../../../.." ; N=$([ "$1" = H ] && echo 16x9 || echo 9x16); O=renders/surmesure-elzak/film
(cd lab && npx remotion render src/index.ts SM-Film-$1 ../$O/brut-$N.mp4 --crf=16 --image-format=jpeg --jpeg-quality=94 --color-space=bt709 --concurrency=2 --browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell) &&
ffmpeg -nostdin -v error -y -i $O/brut-$N.mp4 -c copy -movflags +faststart $O/PRIVE-maquette-animee-$N.mp4 && rm $O/brut-$N.mp4 && echo FINI $N

#!/bin/sh
# Référence « Collections » (Reel, 720x1280) : on ne garde que l'animation du début (0,9 s → 4,7 s), recadrée sur l'écran du site.
# Usage : sh analysis/clean-collections.sh <vidéo d'origine> <sortie.mp4>
ffmpeg -v error -y -ss 0.9 -t 3.8 -i "$1" -vf "crop=600:390:62:445,scale=960:624:flags=lanczos,fps=10" -an "$2"

#!/bin/sh
# Référence : Reel vertical 720x1280, 30 i/s, 18,4 s. L'enregistrement d'écran propre est l'encart du haut.
# Encart mesuré sur une image (lignes et colonnes claires) : x 26–695, y 214–543.
ffmpeg -i "$1" -vf "crop=670:330:26:214" -t 14.2 -an reference-clean.mp4

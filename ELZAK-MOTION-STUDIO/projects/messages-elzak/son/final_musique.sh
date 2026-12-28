#!/bin/bash
# Version AVEC le son exact de la référence (musique + bruitages du reel, demandé par Zachary) — HORS git, jamais publiée sans son accord.
# Usage : final_musique.sh <film_sans_son.mp4> <sortie.mp4>
R=$(cd "$(dirname "$0")/../../../references/ref-1201" && pwd)
ffmpeg -y -loglevel error -i "$1" -i "$R/reel.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$2"

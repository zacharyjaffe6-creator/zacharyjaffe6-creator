#!/bin/bash
# Version AVEC le son exact de la référence (demandé par Zachary) — HORS git, jamais publiée sans son accord.
# Usage : final_musique.sh <film_sans_son.mp4> <sortie.mp4>
R=$(cd "$(dirname "$0")/../../../references/ref-compil" && pwd)
ffmpeg -y -loglevel error -i "$1" -i "$R/ref.mp4" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$2"

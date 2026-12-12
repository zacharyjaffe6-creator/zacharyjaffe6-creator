#!/bin/sh
# Vignettes légères (240 px, WebP) pour le mur de posts 3D : 30 produits au plus. Dérivés dans public/img/mur/, originaux intacts.
cd "$(dirname "$0")/.." && mkdir -p public/img/mur && rm -f public/img/mur/*.webp
i=0; for f in $(ls public/img/p/*-1.jpg | head -30); do i=$((i+1)); cwebp -quiet -q 72 -resize 240 240 "$f" -o "public/img/mur/$(printf %02d $i).webp"; done
ls public/img/mur | wc -l; du -sh public/img/mur | cut -f1

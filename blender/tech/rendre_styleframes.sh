#!/bin/bash
# Rend les 4 images fixes (une par scène), en sautant celles déjà faites.
cd "$(dirname "$0")"
L=${1:-720}; S=${2:-64}
mkdir -p ../../work/tech/styleframes
for s in tableur chaos bascule metiers; do
  f=../../work/tech/styleframes/$s.png
  [ -s "$f" ] && { echo "deja $s"; continue; }
  t=$(date +%s)
  blender42 -b --factory-startup -P scenes.py -- $s $L $S "$f" > /dev/null 2>&1
  echo "$s $(( $(date +%s)-t ))s $( [ -s "$f" ] && echo ok || echo ECHEC)"
done

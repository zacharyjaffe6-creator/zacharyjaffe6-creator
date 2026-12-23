#!/bin/bash
# Assemblage des phrases choisies (choix : texte exact, hauteur ~80-110 Hz, fin descendante). Pauses en secondes après chaque phrase.
set -e
CHOIX=(p1_g21 p2_g11 p3_g11 p4_g57 p5_g21 p6_g42 p7_g3 p8_g21)
PAUSE=(0.30 0.35 0.35 0.50 0.35 0.35 0.45 0.00)
IN=""; F=""; L=""
for i in ${!CHOIX[@]}; do IN="$IN -i ${CHOIX[$i]}.wav"
F="$F[$i]silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-3,aresample=48000,apad=pad_dur=${PAUSE[$i]}[a$i];"; L="$L[a$i]"; done
ffmpeg -v error -y $IN -filter_complex "${F}${L}concat=n=8:v=0:a=1,highpass=f=80,loudnorm=I=-16:TP=-1.5" -ar 48000 VOIX_dev-zachary_v1.wav

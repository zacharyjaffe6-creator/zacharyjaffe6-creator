#!/bin/bash
# Rendu complet du plan crayon (reprenable : les images déjà faites sont sautées).
B=/opt/blender-4.2.23-linux-x64/blender; S=/home/user/zacharyjaffe6-creator/blender/crayon/scene.py
O=/home/user/zacharyjaffe6-creator/work/crayon/3d
PAS=2 ECH=20 MOTEUR=cycles $B -b --factory-startup -P $S -- beaute $O/beaute 1 259 75 > $O/log_beaute.txt 2>&1
ECH=10 MOTEUR=cycles $B -b --factory-startup -P $S -- fil $O/fil 1 90 100 > $O/log_fil.txt 2>&1
echo fini > $O/fini.txt

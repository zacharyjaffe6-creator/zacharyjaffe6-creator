#!/bin/bash
# Rendu de tous les plans, reprenable (Blender saute les images déjà faites). Usage : ./rendre_tout.sh <res%>
RES=${1:-50}
cd /home/user/zacharyjaffe6-creator/blender
for p in alpes vigne rouages croix sion bulle coffre; do
  t0=$(date +%s)
  xvfb-run -a blender -b --factory-startup -P plans.py -- $p $RES > /home/user/zacharyjaffe6-creator/work/suisse/rendu/log_${RES}_$p.txt 2>&1
  n=$(ls /home/user/zacharyjaffe6-creator/work/suisse/rendu/$RES/$p/[0-9]*.png 2>/dev/null | wc -l)
  echo "$(date +%T) $p code $? images $n $(( $(date +%s)-t0 ))s"
done
echo FIN

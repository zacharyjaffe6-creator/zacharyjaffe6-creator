# Démo verre V3 (6 s) — référence de qualité proposée, en attente de validation
- Passes : verre `demo3-verre*`, textes `demo3-texte*` (dossiers dans `renders/surmesure-elzak/`, hors git). `assemble.sh` choisit la bonne passe par image.
- Montage : `sh assemble.sh` → `ELZAK-surmesure-demo-verre-V3.mp4` + images pour Remotion (comp `SM-Demo-Verre-V3`). Comparaison : `sh comparaison.sh`.
- Pour une prochaine scène, d'emblée : 160 échantillons sur une ouverture rapide, `bord_rotation` 1.15, `marge_debut` 0.985, contrôle des débords sur TOUTES
  les images en mouvement. Rapport : `CONTROLE-CINEMA.md`.

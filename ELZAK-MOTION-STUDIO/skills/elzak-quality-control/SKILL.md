---
name: elzak-quality-control
description: Contrôle qualité image par image avant toute livraison ELZAK : lisibilité, zones de sécurité, texte, matières, rythme, son, export. À utiliser avant d'envoyer une vidéo à Zachary.
---
# elzak-quality-control

## Procédure
1. Planche : `ffmpeg -i film.mp4 -vf "fps=2,scale=200:-1,tile=8x6" planche.jpg` → lire ; puis zoom 30 i/s sur chaque transition.
2. Liste de contrôle (chaque point = OK / défaut + correction) :
   - Texte lisible sur téléphone (≥ 32 px UI, ≥ 90 px phrases), jamais coupé, aucune faute, aucun mot inventé.
   - Zones de sécurité : rien d'important dans les 230 px du haut / 384 px du bas.
   - Appareils réels aux bonnes proportions ; UI = vraies captures ou HTML cohérent ; « exemple » sur les données factices.
   - Un seul accent violet ; pas de glow gratuit ; ombres et reflets cohérents avec une lumière unique.
   - Courbes : pas de saccade (énergie de mouvement image par image sans pic isolé), aucune image figée involontaire.
   - Son : pas d'écrêtage, −14 LUFS ±1, chaque bruitage à ±1 image de son événement.
   - Export : 1080x1920, i/s voulu, H.264 yuv420p, durée exacte, pas de musique sous copyright intégrée.
3. Comparer côte à côte avec la référence (même instant) et noter les écarts restants dans CLAUDE.md du projet.
4. Un premier jet n'est jamais fini : corriger, re-rendre les plans touchés, recontrôler.

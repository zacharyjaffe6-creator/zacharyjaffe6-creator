---
name: elzak-remotion-engineer
description: Composition, rendu et export vidéo Remotion 4.0.532 pour ELZAK (1080x1920, 60 i/s, son, flou de mouvement). À utiliser pour assembler et exporter toute vidéo.
---
# elzak-remotion-engineer

## Environnements
- `studio/` : productions historiques (NE PAS modifier les anciens fichiers ; nouvelle version = nouveau FilmN.tsx).
- `ELZAK-MOTION-STUDIO/lab/` : laboratoire isolé (remotion 4.0.532, gsap 3.13, three 0.170, @react-three/fiber 9, @remotion/three).
## Commandes
```
B=--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
npx remotion still  src/index.ts <Comp> out.png --frame=N $B            # contrôle d'une image
npx remotion render src/index.ts <Comp> out.mp4 --crf=17 $B --log=error  # final H.264
# 3D/WebGL (Three.js) : ajouter --gl=swangle (angle échoue ici : pas de GPU)
# master : --codec=prores --prores-profile=hq
```
## Règles
1. 1080x1920, 60 i/s (ou 30 si la référence l'est), CRF 16–18, yuv420p, AAC 48 kHz ; son : −14 LUFS, crête ≤ −1 dBTP.
2. Flou de mouvement : `CameraMotionBlur` (samples 6–10, shutter 180) pour le final ; flou directionnel SVG piloté par la vitesse
   (voir `studio/src/connais/Film4.tsx`, composant `Vent`) pour l'effet « vent » des transitions.
3. `backdrop-filter` : se brouille sous un filtre parent (flou) → réservé aux plans immobiles ; sinon verre via shader Three.js.
4. Chaque version : comps `<Nom>-Film` (son + flou) et `<Nom>-Brouillon` (sans) ; rendus dans `renders/` ou `work/<projet>/final/`.
5. Rendu long (> 10 min) en arrière-plan ; ne jamais relancer un rendu interrompu par Zachary sans son accord.

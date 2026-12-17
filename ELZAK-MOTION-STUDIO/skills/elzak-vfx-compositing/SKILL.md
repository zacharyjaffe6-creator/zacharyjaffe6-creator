---
name: elzak-vfx-compositing
description: Compositing, effets et finition : flou de vitesse, profondeur de champ, grain, étalonnage, incrustation de rendus 3D, son. À utiliser pour assembler plusieurs couches et finir une vidéo.
---
# elzak-vfx-compositing

## Outils
- Remotion (couches React), ffmpeg 6.1 (filtres : minterpolate, gblur, tmix, colorbalance, lut3d, overlay, loudnorm), Blender
  compositor, Python (numpy) pour l'analyse. DaVinci Resolve/Fusion : NON installé (installeur ~3 Go, inscription requise) —
  voir le guide pour l'installer plus tard sur un poste avec GPU.
## Recettes
- Rendu 3D sur fond : PNG RGBA (Blender `film_transparent=True`) → `<Img>`/`<OffthreadVideo>` en Remotion ; ombre de contact
  rendue à part (shadow catcher) pour l'ancrer.
- Flou de vitesse : CameraMotionBlur (vrai), ou flou directionnel SVG (stdDeviation « x y » ∝ vitesse) pour les poussées de caméra.
- Profondeur : couches arrière floutées (6–20 px) qui dérivent plus lentement (parallaxe 0,3–0,6).
- Grain : très léger (2 %), fixe ou 12 i/s, jamais sur l'UI lisible.
- Étalonnage : AgX dans Blender ; en ffmpeg `eq=contrast=1.04:saturation=1.03` maximum ; pas de LUT « cinéma » générique.
- Son : bruitages ElevenLabs réutilisés dans `assets/audio/` (whoosh, impact, riser, pop) ; génération payante = demander avant.

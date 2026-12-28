---
name: elzak-blender-artist
description: Rendu 3D réaliste avec Blender 4.2 (Cycles CPU) : produits, appareils, verre, métal, éclairage studio. À utiliser pour tout plan 3D photoréaliste.
---
# elzak-blender-artist

## Outils
- Blender 4.2 LTS : `/opt/blender-4.2.23-linux-x64/blender` (Cycles + OIDN). Blender 4.0 (`/usr/bin/blender`) = secours, sans OIDN.
- Bibliothèque : `shaders/blender/elzak_lib.py` → matériaux (verre_liquide, verre_depoli, verre_teinte, chrome, metal_poli,
  aluminium_brosse, translucide, plastique_mat, emission[image d'écran réelle]), éclairage(preset = studio | cinema | softbox |
  contour | sombre), volumetrique(), camera(), CAMERAS (produit_face, heros_34, macro, plongee), travelling(), sol(), monde(hdri).
- Test : `blender -b --python tests/blender_test.py` (540x960, 24 échantillons ≈ 12 s).
## Procédure
1. Script par plan : `projects/<nom>/blender/<plan>.py` (importer elzak_lib), jamais de .blend sans script.
2. Appareils : modèle RÉEL sous licence (Sketchfab CC-BY / Poly Haven CC0 / BlenderKit gratuit) dans `assets/models/…` +
   `LICENCE.txt` (source, auteur, licence). Sinon modéliser aux cotes réelles (ex. iPhone 15 : 147,6×71,6×7,8 mm, rayon d'angle ~ 9 mm)
   — jamais un appareil « inventé ».
3. Écrans : texture = vraie capture (`assets/interfaces/…`) ou rendu HTML (Playwright) — jamais d'UI générée.
4. Lumière : partir d'un preset, puis ajuster ; HDRI Poly Haven (CC0) dans `assets/hdri/` pour les reflets métal/verre.
5. Rendu : brouillon 50 % / 16 éch. → validation → final 100 % / 64–128 éch., AgX. Animation : rendre en 15–30 i/s et interpoler
   seulement si nécessaire (minterpolate), sinon 60 i/s complet. Sortie PNG séquence dans `renders/<nom>/`, puis ffmpeg.
6. Budget : ≈ 20–25 s/image à 75 % / 20 éch. sur ce CPU (4 cœurs, pas de GPU) → prévoir la durée avant de lancer.

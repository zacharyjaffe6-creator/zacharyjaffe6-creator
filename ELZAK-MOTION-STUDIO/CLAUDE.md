# ELZAK MOTION STUDIO — instructions permanentes (lire avant toute production)
Environnement de production motion isolé, créé le 17.12.2026. Les règles du CLAUDE.md racine (Zachary, français, rien d'inventé,
pas de logo tiers, pas de musique sous copyright intégrée, demander avant toute génération payante, branche git unique) s'appliquent.
Les anciens projets (`studio/`, `work/`) ne sont JAMAIS modifiés depuis ici : on les lit, on copie.

## Architecture
| Dossier | Rôle |
|---|---|
| `lab/` | projet Node isolé : Remotion 4.0.532, GSAP 3.13, Three 0.170, R3F 9.1, @remotion/three, motion-blur, google-fonts. `src/Root.tsx` = compositions (tests + futures productions importées depuis `../projects`). |
| `shaders/glsl/` | shaders Three.js (verre liquide/dépoli, Fresnel, chrome, alu brossé). |
| `shaders/blender/elzak_lib.py` | matériaux PBR, 5 éclairages, 4 caméras, travelling, sol, monde/HDRI (Blender 4.2). |
| `presets/brand.ts` | couleurs, typo, courbes, eases GSAP, format, signature. |
| `skills/` | 9 skills Claude Code (liées dans `.claude/skills` ici et à la racine du dépôt). |
| `assets/` | bibliothèque (polices, logos, robot, captures réelles d'elzak.ch, bruitages ; modèles/HDRI à ajouter avec licence). |
| `templates/projet/` | modèles `analyse.md` et `storyboard.md`. |
| `projects/<nom>/` | une production = un dossier (analyse, storyboard, scènes .tsx, scripts Blender, son). |
| `references/` | vidéos de référence (HORS git). `renders/` : sorties (HORS git). `tests/` : tests légers. |
| `tools/hyperframes/` | HyperFrames (analyse audio, capture de site, rendu HTML de secours). |

## Marque (presets/brand.ts)
Violet #5B4BF0 (accent unique), lavande #8C80FF, encre #111114, gris #6B6A73, fond clair #E7E6EB, nuit #07070A.
Hanken Grotesk 600–800 (titres), Inter 500 (UI). Robot Super Agent = signature (petit, monochrome), jamais mascotte géante.
Fin type : « Commente DEVIS » · elzak.ch · Sion, Valais · @zachary.cmj. Chaque film garde la direction de SA référence (clair ou
sombre) : aucun gabarit imposé.

## Commandes
```
cd ELZAK-MOTION-STUDIO && node tests/run-tests.mjs                 # 6 tests (~20 s)
cd ELZAK-MOTION-STUDIO/lab && npx remotion studio src/index.ts     # aperçu interactif
B=--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
npx remotion still  src/index.ts <Comp> out.png --frame=N $B [--gl=swangle si Three.js]
npx remotion render src/index.ts <Comp> ../renders/<nom>.mp4 --crf=17 $B [--gl=swangle]
/opt/blender-4.2.23-linux-x64/blender -b --python projects/<nom>/blender/<plan>.py
cd tools/hyperframes && npx hyperframes audio <ref.mp4>             # impacts, LUFS, silences d'une référence
```
## Flux référence → vidéo (skills dans l'ordre)
1. elzak-reference-analyzer → `projects/<nom>/analyse.md`.
2. elzak-creative-director (texte, adaptation) + elzak-motion-director → `storyboard.md` → **validation Zachary**.
3. Styleframes (stills) → **validation**. 4. Production : elzak-blender-artist / elzak-threejs-shaders / elzak-gsap-specialist /
   elzak-remotion-engineer / elzak-vfx-compositing. 5. elzak-quality-control → corrections → rendu final 1080x1920, CRF 16–18.
6. Livrer (MP4, couverture, aperçu musique hors git) + journal dans le CLAUDE.md racine.

## Appareils et interfaces authentiques (règle absolue)
- Jamais d'appareil inventé : modèle 3D réel sous licence (voir `documentation/sources-assets.md`) ou modélisé aux cotes réelles.
- Jamais d'interface générée au hasard : vraies captures (`assets/interfaces/`), enregistrement Playwright, ou HTML/CSS cohérent
  avec texte net ; données factices marquées « exemple ».
- Matières complexes (verre, chrome, métal) : shader réel (Three.js) ou PBR Blender, pas un simple dégradé.

## Limites connues de ce conteneur
4 cœurs CPU, 15 Go RAM, pas de GPU (Cycles CPU, WebGL logiciel `swangle`). Poly Haven, Sketchfab, BlenderKit autorisés (17.12) ;
Sketchfab/BlenderKit demandent un compte → modèles 3D fournis par Zachary. HDRI studio CC0 : `assets/hdri/`. DaVinci Resolve non installable ici.

## Méthode « mouvement mesuré » (validée par Zachary le 18.12.2026 — règle)
1. Chaque geste vient d'une référence de motion designer : on le MESURE (`tools/courbes/mesure_mouvement.py` : décalage, échelle, netteté
   image par image ; attention aux captures 60 i/s d'une vidéo 30 i/s = une image sur deux en double).
2. La courbe mesurée va dans `presets/courbes-mesurees.ts` (déplacement normalisé, pas 1/30 s) ; on anime avec `lireCourbe`, jamais une
   courbe inventée. On copie la façon de bouger, jamais le contenu.
3. Contrôle avant envoi : on mesure NOTRE rendu avec le même outil et on superpose les courbes (graphique) + vidéo côte à côte réf | ELZAK.
4. Repères relevés (arpit) : caméra jamais immobile, pic de vitesse en ≈ 0,2 s, longue décélération, gestes qui se chevauchent, flou
   proportionnel à la vitesse, plans qui commencent déjà en mouvement après une coupe.

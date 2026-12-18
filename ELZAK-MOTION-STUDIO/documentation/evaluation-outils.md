# Évaluation des outils (17.12.2026)
| Outil | Statut | Pourquoi |
|---|---|---|
| Blender 4.2.23 LTS | INSTALLÉ (déjà présent, /opt) — testé | Cycles CPU + OIDN ; bibliothèque `shaders/blender/elzak_lib.py`. Pas de GPU → Cycles CPU (~10 s pour 540x960/24 éch.). EEVEE Next sans GPU = rendu logiciel lent : préférer Cycles. |
| Remotion 4.0.532 | INSTALLÉ (lab isolé + studio existant) — testé | composition, son, export. |
| GSAP 3.13.0 | INSTALLÉ (lab) — testé | gratuit y compris commercial (licence « standard no-charge » GSAP/Webflow) ; piloté image par image (`useGsapTimeline`). |
| Three.js 0.170 + React Three Fiber 9.1 + @remotion/three | INSTALLÉ (lab) — testé | shader verre liquide + chrome avec RoomEnvironment ; rendu WebGL avec `--gl=swangle` (pas de GPU ; `angle` échoue). |
| HyperFrames 0.10.46 (HeyGen) | INSTALLÉ pour évaluation (`tools/hyperframes`) — CLI testée | HTML + GSAP → MP4, pensé pour agents. Très utile en ANALYSE : `hyperframes audio <fichier>` (attaques, impacts, LUFS, silences), `beats`, `capture <url>` (capture de site). Rendu : on garde Remotion comme moteur principal (pipeline éprouvé) ; télémétrie désactivée. |
| Motion Canvas 3.17 | NON installé (choix) | recoupe Remotion+GSAP (vectoriel, séquences précises) sans gain net ; s'installe en 1 min si un besoin d'animation explicative technique apparaît : `npm init @motion-canvas@latest`. |
| DaVinci Resolve / Fusion (gratuit) | NON installé | installeur ~3 Go, formulaire d'inscription Blackmagic, GPU fortement recommandé, interface graphique : inadapté à ce conteneur cloud sans écran. À installer sur ton ordinateur pour l'étalonnage / compositing manuel. |
| FFmpeg 6.1.1, Python 3.13, Node 22, Playwright/Chromium | déjà présents — testés | encodage H.264, analyse, captures. |

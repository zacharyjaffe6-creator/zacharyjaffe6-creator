---
name: elzak-threejs-shaders
description: Shaders et 3D temps réel Three.js / React Three Fiber dans Remotion : verre liquide, réfraction, Fresnel, chrome, matières. À utiliser quand un effet de matière doit être réel (pas un dégradé).
---
# elzak-threejs-shaders

## Bibliothèque `shaders/glsl/liquidGlass.ts`
- `vertexShader` + `fragmentShader` + `liquidGlassUniforms(texture, {ior, force, aberration, teinte, depoli})` : réfraction d'une
  texture d'arrière-plan (capture réelle, rendu HTML, vidéo) avec déformation « liquide » animée (uTemps), aberration chromatique,
  Fresnel de Schlick, reflet spéculaire, dépoli multi-échantillons.
- `verrePhysique()` / `verreDepoli()` : MeshPhysicalMaterial (transmission, thickness, clearcoat, atténuation lavande).
- `chrome()`, `aluminiumBrosse()` (anisotropie) — ⚠ métal = besoin d'un environnement : `scene.environment` via
  `PMREMGenerator` + `RoomEnvironment` (three/examples/jsm) ou HDRI Poly Haven ; sans environnement le chrome paraît noir.
- Test : comp `Test-Verre` dans `lab/` (rendu avec `--gl=swangle`).
## Procédure
1. Arrière-plan du verre = vraie image (texture) passée à `uFond` ; pour une UI HTML derrière le verre, rendre d'abord l'UI en image
   (still Remotion ou Playwright) puis l'utiliser comme texture.
2. Animer uniquement via `useCurrentFrame()` (uTemps = frame/fps) — jamais `useFrame` libre.
3. Antialiasing : `gl={{antialias: true}}` ; vérifier un still à 100 % avant le rendu.

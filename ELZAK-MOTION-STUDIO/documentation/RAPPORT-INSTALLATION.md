# Rapport d'installation — ELZAK Motion Studio (17.12.2026)
**Durée : 14:58:32 → 15:06:46 ≈ 8 minutes** (limite 15 min respectée).

## 1. Audit
Linux 6.18 (conteneur cloud), 4 cœurs CPU, 15 Go RAM, **aucun GPU**, ~31 Go disque libre. Python 3.13.18, Node 22.23.5,
npm 10.9.9, pnpm 10.28.0, git 2.43.0, FFmpeg 6.1.1, Claude Code 2.1.351, Blender 4.2.23 LTS (/opt) + 4.0.2 (/usr/bin),
Chromium headless (Playwright). Projets existants : `studio/` (Remotion 4.0.532, three 0.170, R3F 9, @remotion/three,
motion-blur — 14 projets), `blender/`, `work/`. Rien n'a été modifié dans ces dossiers (lecture + copies seulement).

## 2. Installé / configuré
| Composant | Version | Où |
|---|---|---|
| Remotion (+ cli, three, motion-blur, google-fonts) | 4.0.532 | `lab/` |
| GSAP | 3.13.0 | `lab/` |
| Three.js / @types/three | 0.170.0 | `lab/` |
| React Three Fiber | 9.1.2 (React 19.1) | `lab/` |
| HyperFrames | 0.10.46 (télémétrie désactivée) | `tools/hyperframes/` |
| Blender | 4.2.23 LTS (existant) + `shaders/blender/elzak_lib.py` | /opt |
| FFmpeg, Python, Playwright | existants | système |

## 3. Dépôts GitHub de référence configurés (dans la documentation et les skills)
blender/blender · remotion-dev/remotion · greensock/GSAP · mrdoob/three.js · pmndrs/react-three-fiber · heygen-com/hyperframes ·
motion-canvas/motion-canvas (évalué, non installé).

## 4. Skills Claude Code (9) — `skills/`, liées dans `.claude/skills` (ici et à la racine du dépôt)
elzak-motion-director · elzak-creative-director · elzak-reference-analyzer · elzak-blender-artist · elzak-gsap-specialist ·
elzak-remotion-engineer · elzak-threejs-shaders · elzak-vfx-compositing · elzak-quality-control.
(S'ajoutent aux skills existantes : remotion-*, cinetic, motion-design, gsap-* dans studio/.)

## 5. Tests (`node tests/run-tests.mjs`) — 6/6 OK
Node · FFmpeg H.264 1080x1920 60 i/s (1,2 s) · Blender 4.2 Cycles verre liquide + alu brossé + chrome (10 s) ·
Remotion + GSAP (timeline seekée) · Remotion + Three.js/R3F shader verre liquide + chrome à reflets (`--gl=swangle`) ·
HyperFrames CLI (+ analyse audio testée). Images : `tests/out/` (hors git).

## 6. Non installé / bloqué
- DaVinci Resolve/Fusion : installeur ~3 Go + inscription + interface graphique → à installer sur l'ordinateur de Zachary.
- Motion Canvas : redondant avec Remotion + GSAP (installable en 1 min si besoin).
- Assets 3D / HDRI : Poly Haven, Sketchfab, BlenderKit d'abord bloqués (proxy 403) → **autorisés par Zachary** pendant
  l'installation ; 1 HDRI CC0 de Poly Haven téléchargé et rangé (`assets/hdri/studio_small_09_1k.hdr`). Sketchfab et BlenderKit
  exigent en plus un compte pour télécharger. Script d'installation enregistré dans l'environnement (npm install lab + hyperframes). Structure + sources + règles de licence prêtes (`documentation/sources-assets.md`).
- WebGL matériel : pas de GPU → `--gl=swangle` (logiciel), plus lent mais exact.

## 7. Actions manuelles restantes
1. Fournir des modèles 3D réels (téléphone, ordinateur) : Sketchfab demande un compte → les télécharger toi-même (licence CC0 /
   CC-BY) et les déposer dans `assets/models/`, ou me donner le lien du modèle choisi.
2. (Optionnel) DaVinci Resolve sur ton ordinateur.
3. Conteneur neuf : `cd ELZAK-MOTION-STUDIO/lab && npm install && cd ../tools/hyperframes && npm install`.

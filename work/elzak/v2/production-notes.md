# ELZAK V2 — notes de production (film complet, 31,6 s)

**Livrables** (dossier `output/`) : `ELZAK-V2-31s-1080x1920-master.mp4` (haute qualité, H.264 High yuv420p BT.709, ≈ 19 Mbps, AAC 320 kbps) · `ELZAK-V2-31s-1080x1920-web.mp4` (≈ 4 Mbps, AAC 160 kbps) · `ELZAK-V2-poster.png`.
**Sources** : `studio/src/elzak2/` (moteur V2 + 12 plans) · `studio/scripts/elzak2_music.py` (musique et sound design) · `studio/scripts/render-v2.sh` (rendu reproductible) · documents de direction dans `work/elzak/v2/`.
**La V3 n'a pas été touchée** : aucune différence (git) sur ses sources, ses documents et ses vidéos depuis son dernier commit ; sa composition `ElzakAd-vertical` se rend toujours.

## Structure
- 948 images à 30 i/s = 100 BPM : 1 temps = 18 images ; T0 = image 6. Calendrier dans `elzak2/grid.ts` (`PLANS`).
- Un composant par plan (`plans/Plan*.tsx`), indépendant et modifiable seul ; `ElzakV2.tsx` les superpose avec chevauchement des traînées (sortie du plan N ↔ entrée du plan N+1, comme la référence) ; un bandeau unique (`RootChrome.tsx`) porte l'index de plan et le wordmark.
- Briques partagées : flou directionnel réel (`HBlur`), progressions à courbe ELZAK (`P`), secousse d'impact amortie (`shake`), fonds papier/violet à grain (`fx.tsx`), interfaces à contenu réel (`plans/ui.tsx`), icônes (`plans/shared.tsx`), fil 3D (`Knot3D.tsx`, Three.js, géométrie recalculée à chaque image).
- Identité : tout vient de `elzak/theme.ts` (valeurs relevées sur elzak.ch). Mascotte et logo : SVG officiels.

## Plan par plan
1 « Encore. » · 2 odomètre « Le vôtre. » · 3 trois pertes · 4 le nœud · 5 le drop et le point final · 6 règle et cotes « Conçu à votre mesure. » · 7 un cadre → site / CRM / automatisation / assistant · 8 trois panneaux 3D « Tout se parle. » · 9 Super Agent, anneau des 5 étapes, « Approuver » · 10 « Votre code. Vos données. Vos accès. À vous. » · 11 rupture · 12–13 logo (le point devient l'antenne, la mascotte se dessine au trait, tenue ≈ 3 s).

## Sound design (synthétisé, aucun sample tiers)
Acte I sans grosse caisse (tics, impacts, souffles qui montent) → riser (T12–T15) → **silence du temps 15** → drop T16 (grosse caisse douce, basse, nappe, corde pincée = la droite qui vibre) → groove avec arpèges de verre sur les plans connectés → plinks montants sur les 5 étapes, deux notes sur « Approuver » (T34) → impacts à chaque mot (plan 10) → **rupture T40** → crayonné du logo, accord final. Mixage −16,0 LUFS, crête vraie −1,1 dBTP (master) / −1,5 (web).

## Contrôles effectués
- Film complet : 948 images, 0 séquence figée, scintillement : 3 images signalées = secousses d'impact du plan 10 (volontaires, vérifiées).
- Synchronisation mesurée sur le master : impacts à +9 à +24 ms des événements visuels (moins d'une image) sur 8 événements ; les autres (souffle de règle, accord à attaque lente) ne sont pas détectables comme attaques.
- Raccords inspectés image par image : 1→2, 2→3, 3→4 (trou de 8 images supprimé), plongée 5→6, 7→8, 8→9, 9→10, 10→11→12.
- Typographie : largeurs réelles de la police mesurées ; point magenta du plan 5 posé sur la géométrie réelle du « . » ; masques de titres élargis (cédilles et queues de lettres).

## Problèmes techniques rencontrés et résolus
Scintillement de couches avec Chromium complet en rendu parallèle → `chrome-headless-shell` · nœud « feutre plat » puis chromé → matière encre satinée à reflet violet (demande : moins chromé) · `copy` importé du mauvais module (plan 9) · **délai de 30 s dépassé sur le passage 3D du rendu complet → rendu en 3 tronçons avec `--timeout=240000`**, assemblés sans réencodage · tronçons temporaires suivis par Git par erreur → retirés du suivi (restent dans l'historique d'un commit).

## Passe de finition (corrections effectuées, et seulement celles-ci)
- **Plan 7** : fondu entre outils sans collision. Le contenu sortant s'efface en 3 images (courbe OUT) et le suivant n'entre que 3 images après le temps de bascule. Vérifié image par image sur les 3 fondus (images 17–26, 35–44, 53–62 du plan) : jamais deux titres visibles en même temps. Typographie, placement et timing général inchangés ; la carte « Automatisation » est un peu plus haute (830 au lieu de 790 px) pour son texte agrandi.
- **Plan 1** : le registre est recentré verticalement de T1 à T3 (décalage de caméra 440 px, qui revient à 0 pendant la rafale et la sortie en traînée). Même texte, même rythme, aucun élément ajouté.
- **Plan 8** : panneaux agrandis de 10 % (perspective, proportions, animations et titre inchangés) ; positions et liaisons recalculées pour rester symétriques.
- **Micro-libellés** : agrandis de 2 à 4 px (26–30 → 30–32 px) dans les interfaces des plans 7 et 8, les cotes du plan 6 (28 → 32 px, graduations 24 → 28), la mention « Démonstration illustrative » (24 → 26 px), « ÉTAPE n / 5 » (30 px) et la signature du plan 12 (30 px). Simplifié : « Validé par une personne » (plan 9) passe sur deux lignes à 30 px au lieu d'une ligne de 21 px ; la mention du bas du plan 9 est coupée en deux lignes.
- **Non touchés** : moteur V2, fil mat, bandeau, plans 10 et 4→5, transitions, musique et sound design (l'audio du rendu final est identique, au bit près, à la version validée), V3.

## Vérifications du rendu final
- Master et web : 948 images, 1080×1920, 30 i/s, yuv420p, 31,6 s, lecture complète sans erreur de décodage. Niveau −16,0 / −16,1 LUFS ; crête −1,1 / −1,5 dBTP.
- Synchronisation mesurée sur le master : +9 à +24 ms sur les 8 événements vérifiables (identique à la version validée).
- Revue à 1 image/seconde (32 images) : aucun texte coupé, aucun chevauchement, raccords entre les 12 plans propres.
- Scintillement : 3 images signalées (657, 675, 693), ce sont les secousses d'impact volontaires du plan 10.
- V3 : aucune différence git sur ses sources, ses documents et ses vidéos.

## Limites connues (non traitées : non signalées)
- Plan 11 : 2 s d'un point seul (volontaire, à juger).
- Quelques libellés secondaires d'interface restent petits (≈ 30 px) sur téléphone : ils illustrent l'interface sans porter le message.
- Pendant les fondus du plan 7, la carte est vide pendant 3 images (fondu sortant puis entrant).
- Mascotte sur fond encre : contour bleu nuit peu contrasté, compensé par la tête blanche et la lueur violette.
- Musique synthétisée : propre et calée, pas équivalente à un morceau composé ; non écoutée sur enceintes.
- La profondeur de champ du nœud est un effet optique (centre net, périphérie floue).
- Le rendu complet prend ≈ 10 min (passage 3D ≈ 5 min) ; il doit rester en 3 tronçons.

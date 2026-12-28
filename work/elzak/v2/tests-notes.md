# ELZAK V2 — trois plans tests (à valider avant le montage complet)

Fichiers : `output/tests/ELZAK-V2-test-plan-01-encore.mp4`, `…-04-05-fil-et-drop.mp4`, `…-10-propriete.mp4` (1080×1920, 30 i/s, son synthétisé à 100 BPM).
Code : `studio/src/elzak2/` (moteur V2) · compositions `Test1-Encore`, `Test45-Fil`, `Test10-Propriete` · musique `studio/scripts/elzak2_music.py`.

## Ce que montre chaque test
**Plan 1 — « Encore. » (3,3 s)** : le mot géant entre en traînée réelle (flou directionnel) et claque sur T0 avec une secousse amortie ; il se contracte pour devenir la 1re ligne d'un registre (la graisse passe de 800 à 520) ; la caméra se cale à 130 % puis recule pendant que le registre s'emballe (3 lignes sur les temps, 13 en rafale) jusqu'à un mur de texte en perspective, qui sort en traînée.
**Plans 4→5 — Le nœud et le drop (4,8 s)** : un fil 3D unique (tube noir éclairé, génération par image), dolly-in et tension croissante ; à T15 on **tire le fil** (le dénouement remonte le long de la courbe) jusqu'à une droite parfaite à y = 698 ; à T16, le violet ELZAK se révèle par un balayage net, le titre « Votre travail avance » entre (graisse 200 → 600, traînée), la droite devient une règle graduée ; à T18, le **point magenta naît du fil**, tombe et atterrit exactement à la place du point final ; à T19, plongée dans le point (anneau magenta, intérieur violet).
**Plan 10 — « La propriété » (3,1 s)** : le violet du plan 9 sort en traînée ; trois mots géants, un par temps, alternativement par la droite et la gauche ; sur T39 « À vous. » claque (graisse 200 → 800, échelle 1,55 → 1) et une ellipse se trace autour ; la promesse du site s'écrit en tout petit (contraste d'échelle).

## Contrôles effectués sur les MP4
- **0 image scintillante** sur les trois (méthode : une image qui diffère de ses deux voisines alors que celles-ci se ressemblent ; rendu avec `chrome-headless-shell`).
- **Synchronisation son/image mesurée** sur les fichiers exportés : impacts à +9 à +24 ms des événements visuels (< 1 image). Plan 4→5 : riser à −21,6 dB, **silence du temps 15 à −34,4 dB**, drop du temps 16 sur l'image 72.
- Niveau : −16,8 / −18,0 / −17,9 LUFS, crêtes ≤ −2 dBFS.
- Typographie : largeurs réelles mesurées dans la police ; la position du point final magenta est calculée sur la géométrie réelle du « . » de Hanken Grotesk (42 px) — il tombe exactement à sa place.

## Défauts trouvés et corrigés pendant la production des tests
Nœud « feutre à plat » → éclairage d'environnement et vraie courbe dense ; aspect chrome → noir profond avec reflets ; dénouement en 5 images → remonte le fil sur les 18 images du temps 15 ; volet 3D en perspective crénelé → balayage net ; point qui traversait la marque ELZAK → naît de la ligne ; mur de texte trop petit → lignes plus grosses + caméra qui recule ; plan 10 trop haut dans le cadre → recentré, promesse en micro-texte ; clics du plan 1 inaudibles et riser trop discret → réglés par mesure.

## Limites honnêtes
- Je n'ai pas pu écouter ni regarder sur un téléphone : l'évaluation s'appuie sur des mesures et sur l'examen image par image.
- La profondeur de champ du nœud est un effet optique (centre net, périphérie floue), pas une vraie profondeur de champ par pixel.
- Plan 1 : de T1 à T3 le haut du cadre reste chargé et le bas vide (le mur se forme vers le bas) ; c'est volontaire mais à juger sur pièce.
- Le plan 4→5 se rend en ≈ 3 min 40 s : le film complet avec les autres plans 3D sera plus long à rendre.
- Musique synthétisée : propre et calée, mais pas l'équivalent d'un morceau composé.

## Décisions à confirmer
1. Les trois plans sont-ils au niveau recherché (typographie, caméra, transitions) ?
2. Le nœud : noir profond brillant (actuel) ou autre matière ?
3. Musique : on garde la synthèse à 100 BPM, ou vous fournissez un morceau ?
4. Si OK : je construis les 9 autres plans avec le même moteur et je rends le film complet.

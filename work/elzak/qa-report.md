# Rapport de contrôle qualité — vidéo ELZAK

Méthode : rendu → export MP4 → examen image par image (planches par seconde, images clés en pleine définition, simulation 390 px smartphone) → mesures automatiques (images figées, sauts, scintillement) → corrections → rendu final. Trois cycles complets.

## Défauts trouvés et corrigés
| Cycle | Défaut | Correction |
|---|---|---|
| V1 | Cartes d'outils à moitié vides (S2, S3) ; mot géant caché derrière la carte centrale | Cartes recomposées (contenus plus denses, hauteur 540) ; mot géant placé au-dessus des cartes, lisible |
| V1 | Titre collé aux cartes (S4) ; point signal posé sur le texte du bouton (S5) | Grille de S4 redescendue et espacée ; pointe du curseur déplacée sur le bord du bouton |
| V1 | Pendant le balayage S2→S3, bandes sombres (fond du projet visible) | Fond papier de secours sous la transition |
| V2 | État « Approuvé » visible seulement 14 images avant la bascule | Chronologie de la scène 5 avancée de ~20 images (≈ 1 s de tenue) |
| V2 | « À vous. » lisible moins d'une demi-seconde ; logo final tenu < 0,5 s | Scène 6 réécrite, durée portée à 31 s ; logo tenu ≈ 1,5 s |
| V2 | **Scintillement : des couches entières disparaissaient sur des images isolées (45 images détectées)** | Cause : Chromium complet + rendu parallèle. Rendu avec `chrome-headless-shell` : **0 image scintillante sur 930** (mesure : une image qui diffère de ses deux voisines alors que celles-ci se ressemblent) |
| V3 | Scène 4 presque figée ≈ 3 s | Cartes « activées » à tour de rôle (anneau signal), états du CRM qui changent, barres vivantes, plinks calés |
| V3 | « Rien ne part sans votre accord. » collé au bouton | Colonne de texte limitée à 330 px |
| V4 | Fichier exporté en plage complète (`yuvj420p`) | Export `yuv420p`, BT.709 |
| V1–V3 | Mélange sonore trop fort / trop faible | Normalisation à −15,9 LUFS, crête vraie −1,5 dBTP |

## Contrôles du rendu final (`ELZAK-30s-1080x1920-master.mp4`)
- 1080×1920, 30 fps, 930 images, 31,0 s, H.264 High yuv420p BT.709, AAC 256 kbps.
- 0 image scintillante, 0 séquence figée ≥ 12 images (hors tenue finale du logo).
- Aucun texte coupé en tenue (marges 72 px) ; titres ≥ 92 px, lisibles à 390 px de large. Les micro-libellés des cartes (≈ 8 px à cette taille) sont illustratifs et ne portent pas le message.
- Couleurs : uniquement les valeurs de `theme.ts` (issues du site).
- Contrastes calculés : texte blanc/violet 18:1, lavande/violet 8,2:1, noir/papier 18:1, accent/papier 5,2:1.

## Comparaison avec la référence (rythme, pas identité)
| | Référence | ELZAK |
|---|---|---|
| Durée | 26 s utiles + outro plateforme | 31 s |
| Idées / s | ≈ 0,4 (11 séquences) | ≈ 0,3 (6 scènes) + micro-événements toutes les 12–20 images |
| Liant | flou de mouvement | disque de bascule + balayage, flou directionnel |
| Entrée / sortie | décalage, ressort, flou | ligne masquée + flou 14 px, décalage 4 images, sorties 10 images |
Le rythme est un peu plus posé que la référence, volontairement : le brief ELZAK demande précision et confiance plutôt que fébrilité.

## Limites connues (honnêtes)
- Je n'ai pas pu regarder la vidéo sur un vrai téléphone ni l'écouter sur des enceintes ; l'évaluation du son s'appuie sur des mesures (LUFS, crête) et sur la synchronisation par construction (cues calés sur les images clés de `layout.ts`).
- Le son est synthétisé (sobre) : un morceau composé par un humain serait supérieur pour la diffusion.
- Le logo : mascotte et marques extraites du site (SVG exacts) ; le wordmark est reconstruit en Hanken Grotesk 600, +0,08 em, d'après les valeurs mesurées. Pas de fichier logo vectoriel officiel disponible.
- Les interfaces montrées sont des illustrations dessinées pour la vidéo, signalées comme telles ; ce ne sont pas des captures d'un produit en production.
- Les pages secondaires du site (≈ 40) n'ont pas toutes été lues.

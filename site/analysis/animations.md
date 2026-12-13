# Référence `references/ref-tenues.mp4` (passe 15B)

Vidéo 720×1280, 30 i/s, 19,4 s : enregistrement d'écran d'un site (carte 16:10 d'environ 620×360 px au centre du cadre), habillé pour un reel (logo et pseudo incrustés, non reproduits). Mesures faites sur des extraits à 10 i/s : précision ± 0,1 s.

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| titre « Aesthetic & Simplicity » | translation X | hors champ → place | ≈ 0,8 s | sortie douce | 0 | chargement |
| deux personnes | translation X + opacité | hors champ droite → place | ≈ 0,5 s | sortie douce | 0 | flèche droite / swipe |
| deux personnes (anciennes) | translation X + opacité | place → hors champ gauche | ≈ 0,4 s | entrée douce | 0 | flèche droite / swipe |
| panneau blanc produit | translation X | 100 % → 0 (≈ 55 % de la carte) | ≈ 0,9 s | entrée-sortie douce | 0 | clic sur une personne |
| personne choisie | position + taille | droite, coupée → gauche, en pied | ≈ 0,9 s | entrée-sortie douce | 0 | clic |
| autre personne | opacité | 1 → 0 | ≈ 0,5 s | linéaire | 0 | clic |
| titre | opacité | 1 → ≈ 0,12 | ≈ 0,7 s | douce | 0 | clic |
| 3 miniatures | translation Y + opacité | au-dessus → place | ≈ 0,6 s | sortie douce | 0,25 s puis 0,08 s d'écart | clic |

Structure : titre sur 2 lignes (ligne 2 décalée à droite), « & » petit entre les deux ; petite personne en pied à gauche, grande personne coupée aux genoux à droite, toutes deux devant le titre ; paragraphe court au centre ; flèches rondes noires à mi-hauteur sur les bords ; 3 points en bas à droite ; traits dessinés discrets (étoile) derrière.

Reprise dans `src/tenues.js` et le bloc « Passe 15B » de `src/style.css`. Écarts voulus : police Archivo (SN) au lieu de la grotesque de la référence, fond beige SN, texte allemand SN, en-tête façon story (@snstore.ch).

## Référence « Collections » (passe 17) : éventail de cartes

Source : Reel 720×1280, 30 i/s. Seule l'animation du début est reproduite (0,9 s → 4,7 s), nettoyée par `analysis/clean-collections.sh`.
Reproduite dans `src/fin.js` (section `#story`), jouée à l'entrée dans l'écran, rejouée à chaque retour.

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| 1 carte (inclinée −6°) | y | bas de l'écran → centre | 18 images (0,6 s) | power3.out | 0 | section visible à 45 % |
| pause | | | 45 images (1,5 s) | | | |
| pile de 6 cartes | x, rotation | 0 → décalage de 6 px et 2,2° par carte | 9 images (0,3 s) | back.out(2) | 2,1 s | fin de la pause |
| 6 cartes | x, y, rotation | pile → rangée (chevauchement 16 %, inclinaisons −7° à +6°) | 24 images (0,8 s) | expo.out | 2,7 s, 0,02 s entre cartes | |
| 2 étiquettes | opacité, échelle | 0 → 1, 0,5 → 1 | 14 images | back.out(2) | 2,5 s | |
| titre ligne 1, ligne 2 | y dans un masque | 135 % → 0 | 16 images chacune | power3.out | 2,8 s puis 3,0 s | |
| texte + bouton | opacité, y | 0 → 1, 40 px → 0 | 18 images | power3.out | 2,85 s | |

Écarts voulus : cartes = vraies pièces SN détourées sur fond de couleur (pas les photos de la référence), textes SN,
police Archivo (référence : grotesque géométrique non identifiée), fond beige du site.
Comparaison : `comparison-collections.mp4` (référence à gauche, reproduction à droite, 10 i/s).

## Reels en coverflow continu (passe 17)

| élément | propriété | de → à | durée | easing | déclencheur |
|---|---|---|---|---|---|
| chaque reel | rotateY, translateZ, translateX, rotateZ, opacité | selon sa distance au centre (−38° et −260 px par reel d'écart) | continu | lié au défilement | scroll, flèche, glisser |
| trajet de la flèche | scrollLeft | reel n → n+1 | 0,72 s | quart.out | clic |

## Rubans croisés (passe 17)

Deux bandes inclinées (−3,2° et +2,6°) qui défilent en sens opposés ; vitesse 0,7 px/image + 0,22 × vitesse du scroll, sens = sens du scroll.

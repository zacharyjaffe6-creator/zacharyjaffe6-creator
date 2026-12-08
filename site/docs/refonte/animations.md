# Passe A — vêtements sur le fil (références/ref-vetements.mp4)

Images-clés redressées (`perspective=22:400:692:418:20:832:690:828:sense=source,scale=1440:900`) : `ref-vetements-1/4/6.5/8.5.png`.
Durées lues sur la planche 1 image/s et les images-clés : elles sont approximatives (pas de ré-extraction à 30 i/s faute de temps).

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| rangée de vêtements | translateX | 0 → −(largeur rangée − écran) | liée au scroll | linéaire (scrub) | 0 | scroll, section épinglée |
| chaque vêtement | rotation autour du point d'attache | ±13° max → 0 | ≈ 1,2 s d'amortissement | ressort (raideur .05–.066, frottement .11) | décalage par pièce | vitesse du défilement |
| chaque vêtement | translateY | suit la flèche du fil (14 px au centre) | continu | — | 0 | position à l'écran |
| vêtement survolé | scale / luminosité / ombre | 1 → 1.07 / 1 → 1.08 | 0,55 s | ease du site | 0 | survol, focus clavier |
| légende bas-gauche | opacité, translateY | 0 → 1, 6 px → 0 | 0,4 s | ease du site | 0 | survol, focus |
| barre de progression | scaleX | .12 → 1 | liée au scroll | linéaire | 0 | scroll |
| vêtement cliqué | position + taille (Flip) | place sur le fil → moitié gauche | 0,9 s | power3.inOut | 0 | clic, Entrée |
| autres pièces, fil, stories | opacité | 1 → 0 | 0,5 s | ease | 0 | clic |
| infos à droite | opacité, translateY | 0 → 1, 14 px → 0 | 0,6 s | power3.out | 0,3 s + 0,05 s par ligne | clic |
| vêtement raccroché | position + taille (Flip), puis petit balancement | moitié gauche → fil | 0,8 s | power3.inOut | 0 | Schliessen ✕, Échap |
| anneau de story | fond | dégradé → gris | immédiat | — | 0 | clic (puis défilement doux 1,4 s) |

Écarts connus avec la référence : pièces de face (demandé) au lieu de profil ; pas de cintre ; pas de vue Back (aucune photo de dos dans les données).

# Passe B — chaussures et accessoires sur l'arc (références/ref-chaussures.mp4)

Référence déjà propre (enregistrement d'écran incrusté) : `crop=720:458:0:409,scale=1440:916` → `ref-chaussures-2/5/9.png`.
Arc mesuré sur l'image à 5 s : centre ≈ (78 % largeur, 90 % hauteur), produit actif à −142°, pas de 27° entre produits. Durées estimées (pas de ré-extraction à 30 i/s).

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| chaque produit | position le long de l'arc (MotionPath) | bas-gauche → centre → haut-droite, 27° par cran | liée au scroll (70 vh par produit) | cubique in-out par cran, puis ressort (raideur .09, frottement .42) | 0 | scroll, molette du bas, clic sur un produit voisin |
| chaque produit | scale | 1 au centre → .5 à un cran → .16 mini | idem | linéaire par distance | 0 | idem |
| produit poussé | rotation | 0 → −9° par cran (sortie haut-droite) ; +5° pour ceux qui arrivent | idem | idem | 0 | idem |
| nom, prix | opacité, translateY | 0 → 1, 10 px → 0 | 0,45 s | power3.out | 0,05 s | changement de produit actif |
| taille cliquée | vol vers le panier + notification | — | 0,85 s (vol existant), notification 4,2 s | — | 0 | clic sur une taille |
| grille « Alle anzeigen » | opacité, translateY des cartes | 0 → 1, 18 px → 0 | 0,5 s | power3.out | 0,03 s par carte | bouton |

# Passe C — lien fil → arc, catégories en continu

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| fil (49 points) | tracé | droite légèrement fléchie → arc des sneakers, avec plongée de 20 % de la hauteur au milieu | 90 vh de scroll | smoothstep | 0 | scroll en fin de fil, réversible |
| vêtements, stories, barre | opacité | 1 → 0 | premier tiers de la course | linéaire | 0 | idem |
| première paire | opacité, scale, ficelle | 0 → 1 (30–55 %), .45 → 1 et ficelle 54 px → 0 (55–100 %) | idem | smoothstep | 0 | idem |
| section suivante | relais | la section de l'arc s'épingle au même pixel que la fin du fil | instantané (images identiques) | — | 0 | fin de la course |
| produits d'une catégorie | opacité | fondu sur un cran d'entrée et un cran de sortie, l'arc continue de tourner | 70 vh de scroll | linéaire | 0 | passage Sneakers → Caps → Rugs → Accessoires |
| titre géant de catégorie | opacité, translateY | 0 → .055, 46 % → 0 | 0,6 s / 0,8 s | ease du site | 0 | catégorie active |

Fluidité mesurée sur le parcours complet (Chromium, GPU Metal, 1280×800, 26 s de défilement continu) : 60 images/s, pire image 16,8 ms.

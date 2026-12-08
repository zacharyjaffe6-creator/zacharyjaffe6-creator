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

# Vidéo de référence : deux animations d'ouverture sur un ciel de nuages

Source : Reel fourni par le client (720×1280, 30 i/s). Encart propre recadré en 670×330 (`analysis/clean.sh`).
Mesures en images à 30 i/s, converties en secondes. Rien n'est repris de la vidéo : ni images, ni textes, ni nom.

## 1. L'arche (images 0 à 205) → page Versand, et plus bas sur Über uns

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| pile de cartes | position y | sous l'écran → 62 % de la hauteur | 20 i (0,67 s) | sortie douce | 0 | ouverture |
| cartes | angle autour du pivot | 0° → éventail de 200° | 40 i (1,33 s) | entrée-sortie | 0,5 s | fin de montée |
| pivot | position y | 62 % → 98 % | 40 i | entrée-sortie | 0,5 s | avec l'éventail |
| compteur | valeur | 0 → 100 | 40 i (1,33 s) | linéaire | 0 | ouverture |
| arche | pause | demi-anneau, rayon ≈ 0,27 × largeur | ≈ 30 i (1 s) | | 2,0 s | |
| fond | blanc → ciel | fondu | 15 i (0,5 s) | linéaire | 2,45 s | (sans objet chez nous : le ciel est déjà là) |
| arche | rayon | 0,27 × largeur → 0,51 × largeur | 35 i (1,15 s) | entrée-sortie | 3,0 s | |
| arche | pas entre cartes | 200°/n → 11,8° | 35 i | entrée-sortie | 3,0 s | |
| cartes | échelle | 0,8 → 1 (largeur 9,3 % de l'écran, proportion 0,58) | 35 i | entrée-sortie | 3,0 s | |
| arche | rotation | ≈ 6°/s, sans fin | | linéaire | 3,6 s | |
| titre et texte | opacité | 0 → 1 | 15 i | | 4,0 s | (chez nous le titre est là dès le début) |

Géométrie finale mesurée : haut de l'arche à 22 % de la hauteur, centre du cercle à 1,42 × hauteur, environ 11 cartes visibles sur 115°.

## 2. L'anneau puis le mur (images 208 à 425) → page Store

| élément | propriété | de → à | durée | easing | délai | déclencheur |
|---|---|---|---|---|---|---|
| cartes (≈ 20) | opacité | 0 → 1, une par une | 63 i (2,1 s) au total | | 0 | ouverture |
| anneau | orientation | penché de 27°, roulis de 12°, vu de dehors | | | | |
| anneau | rotation | ≈ 34°/s | | linéaire | 0 | |
| fond | blanc → ciel | fondu | 9 i (0,3 s) | | 2,2 s | (sans objet chez nous) |
| caméra | plongée dans l'anneau | dehors → dedans, près du bord | 18 i (0,6 s) | entrée-sortie | 2,5 s | |
| anneau | orientation | 27° → 0°, roulis 12° → 0° | 18 i | entrée-sortie | 2,5 s | |
| mur | rotation | ≈ 9°/s, sans fin | | linéaire | 3,1 s | |
| titre et texte | opacité | 0 → 1 | 15 i | | 3,7 s | (chez nous sous le mur) |

Vue finale : perspective très ouverte, les cartes d'en face sont petites (≈ 4 % de la largeur), celles des côtés trois fois plus grandes ; les cartes derrière la caméra ne sont pas dessinées. Cartes en portrait (proportion ≈ 0,66), visibles des deux côtés.

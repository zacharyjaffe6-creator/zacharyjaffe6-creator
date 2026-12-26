# Rapport de contrôle qualité — démo V3 (6 s, 180 images, 1920x1080, 30 i/s, 26.12.2026)
Méthode : les 180 images vues une par une en planches, zones sensibles agrandies, mesures identiques sur la V2 et la V3. La fluidité est jugée
image par image et par la mesure, pas par une lecture en temps réel : le ressenti final reste à valider par Zachary. Démo muette.

## V2 / V3, mêmes mesures
| Point | V2 | V3 |
|---|---|---|
| Images avec du texte lisible (contraste ≥ 4,5) | 135 (dès l'image 46) | 157 (dès l'image 24, sans interruption) |
| Contraste médian du texte | 15,2 | 18,1 |
| Quantité de texte affichée au pire moment, 1re / 2e rotation (px) | 701 / 4 026 | 7 000 / 10 291 |
| Éclats blancs sur les blocs, maximum | 4,7 % | 1,5 % |
| Netteté des arêtes du verre | 56,7 (720p agrandi) | 75,0 (Full HD natif) |
| Netteté du texte après compression MP4 | 100 % (pire 97 %) | 100 % (pire 97 %) |

## Les 6 défauts de la V2
1. Bords granuleux à l'ouverture : corrigé (images 13–36 calculées à 160 échantillons).
2. « Données d'exemple » pâle et sur le bord : corrigé.
3. Bloc de droite hors de la plaque : corrigé.
4. Blocs vides pendant les transformations : fortement réduit ; un bloc reste vide quelques images quand il est de tranche.
5. Pastille violette sur les mots du menu : corrigé, le mot passe devant.
6. Verre agrandi depuis le 720p : corrigé, Full HD natif.

## Points demandés
- **Image 130, case violette : corrigée.** Elle reste dans le bloc (126 et 129 aussi), comparaison avant / après à taille réelle.
- **Autres débords trouvés au dernier contrôle, corrigés** (texte seul recalculé, verre et mouvement inchangés) : barre « S52 » hors du bloc aux
  images 154–155 ; étiquettes « Relance envoyée » hors des blocs aux images 31–37 ; 104 et 136 (très faibles). Cause commune : la marge du contenu
  s'ouvrait avant que le bloc soit ouvert (`marge_debut`). Contrôle final : 0 image signalée sur les 112 images contrôlées (16–45, 69–109, 119–159).
- **Raccords de verre 12→13, 24→25, 36→37, 72→73, 104→105, 119→120** : lumière et position dans la continuité des images voisines.
- **Raccords de texte** : images identiques des deux côtés aux jonctions 69, 109, 119, 134, 138, 152, 158 et 159.
- **Continuité** : aucune image figée ou manquante ; caméra jamais arrêtée, à-coup max 7 % du pic ; aucune collision de blocs.
- **Remotion** : composition `SM-Demo-Verre-V3` vérifiée sur l'image 130 (identique à la source).

## Défauts mineurs qui restent
1. Pendant les rotations, légères ondulations dans les reflets flous (images 76, 126, 129), une image à la fois.
2. Léger grain dans les textes en plein mouvement (« Lundi », images 129–130) ; plus de calcul n'y changeait presque rien.
3. Lumière qui monte d'un cran à l'image 130 (reflet de l'en-tête + bande de lumière qui entre) : éclairage validé, laissé tel quel.
4. Le bloc « Jeudi » reste vide environ 0,2 s (images 89–94) pendant qu'il se retourne.

## Limite du contrôle
`controle_debords*.py` ne voit pas un débord caché par le flou de mouvement : l'ancien défaut de l'image 130 n'était pas signalé. Les images de
rotation doivent toujours être vues agrandies en plus de la mesure.

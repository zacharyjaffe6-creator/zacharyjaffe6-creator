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
4. Blocs vides pendant qu'ils se retournent (précisé le 27.12 : le premier rapport ne citait que « Jeudi »). Rotation 1 : les quatre blocs tour à tour,
   4 à 5 images chacun (≈ 0,15 s) — Lundi 78–82, Mardi 83–86, Mercredi 87–90, Jeudi 91–94 ; en-tête 1 image (77). Rotation 2 : 1 à 2 images par bloc
   (131, 135, 138–139, 143–144). Relevé à l'œil sur images agrandies.

## Guide pour le contrôle visuel (temps dans la vidéo de lecture)
| À regarder | Moment | Images |
|---|---|---|
| Rotation 1 | 2,4 à 3,6 s | 72–109 |
| Rotation 2 | 4,0 à 5,2 s | 122–157 |
| Reflets : ondulations (défaut 1) | 2,5 s · 4,2 s | 76 · 126, 129 |
| Grain dans les textes en mouvement (défaut 2) | 4,3 s | 129–130 |
| Lumière qui monte (défaut 3) | 4,3 s (plus léger à 2,6 s) | 130 (80) |
| Blocs vides (défaut 4) | 2,6 à 3,1 s | 78–94 |

## Exports de contrôle (27.12, aucun rendu : mêmes images)
`exports_controle.sh` → `renders/surmesure-elzak/controle-V3/` (hors git) : 1 lecture (H.264), 2 détail (H.264 très peu compressé), 3 archive ProRes 422 HQ sans grain
ajouté, 4 comparaison V2/V3 avec numéro d'image et rotations ralenties 3 fois. Couleurs : le MP4 V3 du 26.12 n'avait pas d'étiquette de norme (violet
légèrement décalé dans certains lecteurs) ; les exports sont en bt709 étiqueté, violet mesuré à 2 niveaux près de la source. `assemble.sh` inchangé.
RÈGLE pour la suite : étiqueter bt709 tous les MP4.

## Limite du contrôle
`controle_debords*.py` ne voit pas un débord caché par le flou de mouvement : l'ancien défaut de l'image 130 n'était pas signalé. Les images de
rotation doivent toujours être vues agrandies en plus de la mesure.

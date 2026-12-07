# Test de détourage (3 produits) — 2026-12-07

Outil : `rembg` 2.0.89 (licence MIT), exécuté localement (environnement Python isolé, hors projet). Sortie : PNG RGBA, vraie transparence alpha.
Originaux **non modifiés** (`public/img/p/`, empreinte identique au commit précédent). Résultats retenus dans `docs/cutout-test/`.

| Cas | Produit |
|---|---|
| Clair sur fond clair | Thug Club Heavy Jogger Pants – White |
| Foncé | Vale Forever Legacy Gem Zip Up Hoodie – Black |
| Contours complexes | BAPE ABC Camo Shark Sweat Shorts – Green |

## Modèles comparés
| | isnet-general-use (179 Mo) | **birefnet-general (973 Mo) — retenu** |
|---|---|---|
| Pantalon blanc | **Trou** dans le tissu près du cordon gauche, bords flous aux chevilles | Cordons, logo et chevilles nets, aucun trou |
| Hoodie noir | Correct | Correct, bords un peu plus nets ; clous et bords effilochés conservés |
| Short BAPE | **Ombre portée grise conservée** comme partie du vêtement | Ombre retirée proprement, ourlets et coutures nets |
| Bords semi-transparents | 1–3 % des pixels | 0,6–1 % (contours francs, sans halo visible sur fond noir ni sur le fond du site) |
| Temps | ~1 s / image | ~25 s / image, **une image par processus** (sinon manque de mémoire) |

Fichiers : `comparaison.jpg` (original · isnet sur damier · birefnet sur damier · birefnet sur fond du site · birefnet sur fond noir), `zoom-details.jpg` et `zoom-bords.jpg` (100 %, original · isnet · birefnet).

## Limites constatées
- L'ombre de studio disparaît : la profondeur devra être recréée par une ombre sur le PNG détouré (`drop-shadow`, qui suit la forme alpha).
- Source à 900 px : suffisant pour le portant et la collection épinglée (≤ 600 px affichés). Re-détourer depuis l'original 2048 px si un affichage plus grand est prévu.
- Traitement complet : 47 images × ~25 s ≈ 20 min → **à découper en 2 missions** (≈ 24 images chacune). Format final proposé : WebP avec alpha (≈ 4–6× plus léger que le PNG).

## Droits
- Mentions légales snstore.ch : « Die Urheber- und alle anderen Rechte an Inhalten, Bildern, Fotos … gehören ausschliesslich SNEAKERZH GmbH oder den speziell genannten Rechteinhabern. » La reproduction exige l'accord écrit du titulaire.
- SN Zurich = SNEAKERZH GmbH (confirmé par le propriétaire) : accord acquis pour les photos dont la société est titulaire.
- **Non vérifiable ici** : quelles photos viennent des marques (packshots fournis par BAPE, New Balance, Vale Forever, etc.) et si leurs contrats revendeur autorisent la **modification** (détourage). Beaucoup de chartes de marques interdisent d'altérer les visuels. À confirmer par SN Store, marque par marque si besoin.

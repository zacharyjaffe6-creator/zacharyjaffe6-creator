# Bibliothèque 3D ELZAK (Blender)
Objets, lumière et mouvements validés, à réutiliser dans toute nouvelle scène. On ajoute, on ne remplace pas : un objet changé = un nouveau nom.

| Composant (`elzak3d/objets.py`) | Usage |
|---|---|
| `goutte_verre()` | sphère de verre qui peut devenir une plaque |
| `plaque_depolie()` | fond dépoli d'une interface |
| `bloc_verre(texture=…)` | bloc épais avec contenu net |
| `pastille_violette()` | élément actif, violet de marque |
| `studio_nuit()`, `lueurs()` | éclairage « nuit violette » complet |
| `mouvement.py` | courbe mesurée `geste()`, trajets de caméra, micro-respiration |
| `studio_verre.py` | matières, boîtes arrondies, décalques, caméra, rendu |

Exemple qui marche : `blender -b --python bibliotheque-3d/exemple.py -- bibliotheque-3d/reglages/exemple.json`
À ajouter quand leur scène est validée : tablette, ciseaux, clé, classeur, enveloppe, robot.

Avant tout rendu : `controle_mouvement.py` (collisions, cadre) et `controle_cinema.py` + `analyse_mouvement.py` (poids, caméra, foyer),
dans `projects/surmesure-elzak/v2/`. Repères : montée de 6 à 10 images et descente ≈ 3 fois plus longue pour un bloc de verre ; à-coup caméra < 10 % du pic ;
flou < 1,5 px sur ce qu'on lit, 5 à 10 px sur ce qui vole.

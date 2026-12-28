# Direction visuelle par scène — surmesure-elzak V2
Storyboard, texte, temps et voix inchangés. PROPOSITION : rien n'est produit avant la validation du test de 5 s.

## Le fil commun (la signature)
**Un point de lumière-matière qui devient ce qu'on demande.** Le verre n'est qu'un de ses états. Ce qui ne change jamais : le violet #5B4BF0
réservé à ce qui agit, Hanken Grotesk / Inter, l'optique (70 mm, mise au point qui suit l'action), la courbe mesurée, une lumière venant du haut à gauche.

| Temps | Scène | Matière propre | Lumière | Technique | Verre ? |
|---|---|---|---|---|---|
| 0,00 | « Standard » | typo géante, encre mate, relief à peine visible | jour blanc, ombre douce | Remotion (texte net) | non |
| 1,26 | « Non. Le mien. » | la lettre se referme en goutte | bascule du jour à la nuit | Blender : `goutte()` | **oui, naissance** |
| 3,10 | « Ajoute mes relances » | le logiciel en blocs | nuit violette | Blender : module testé | **oui, héros** |
| 4,74 | « Continue » | six fonctions, la caméra passe entre les blocs | nuit, reflets qui courent | Blender : même module, transformations plus courtes | **oui, sommet** |
| 6,60 | « Change de métier » | objets réels : acier (garage), ciseaux chromés (salon), papier et classeur (fiduciaire) | plateau blanc de photographe | Blender + modèles Poly Haven CC0 | non |
| 8,28 | « Sur tablette » | poussière d'atelier qui dessine la scène | contre-jour chaud, rare | Three.js : nuage de points | non |
| 11,28 | « Maintenant, automatise » | anneau et trait de lumière sur noir | noir total | Remotion + shader | non |
| 15,78 | « Encore un peu… là » | fil lumineux tiré par le curseur, interface plane et nette | nuit neutre | Remotion | non |
| 18,8 | tablette et objets | tablette aux cotes réelles, aluminium, objets mats en apesanteur | grand studio clair | Blender | écran seulement |
| 23,14 | « Où ? » / « Partout » | tirages photo papier, vraies villes | lumière du jour réelle | Remotion, profondeur en 2 plans | non |
| 27,24 | « En visio » → « sur place » | la photo elle-même, du jour au crépuscule | naturelle | étalonnage animé | non |
| 30,66 | « Et l'IA ? » | ciel vide, un seul point | presque rien | Remotion | non |
| 32,04 | « Surprends-moi » | la goutte revient et prend la forme du robot (démo) | nuit violette, rappel | Blender : `goutte()` | **oui, rappel** |
| 34,86 | « Elzak. » | logo net, à plat | calme | Remotion | non |

Le verre apparaît donc en 3 moments sur 14 : naissance, héros, rappel. Il reste un événement.

## Points à surveiller
- « Continue » donne ≈ 0,3 s par fonction : trop court pour lire. Prévu comme un passage de caméra, lecture sur la première et la dernière.
- Calcul : tous les plans 3D en Full HD demandent plusieurs heures sans carte graphique → rendus plan par plan, chacun contrôlé en maquette d'abord.

## Technique : à essayer ensuite (sans remplacer un module qui marche)
- Blender : simulation de fluide (Mantaflow) pour un seul plan, l'éclaboussure de « Non. Le mien. » ; nœuds de géométrie pour les fragments.
- Three.js : nuage de points avec bruit « curl » pour l'atelier.
- Remotion : texte net superposé au rendu 3D par suivi des coins (interface lisible même en mouvement).
- GitHub : aucun nouveau dépôt visible à ce jour ; `studio_verre.py`, `mouvement.py` et les JSON sont les points de branchement.

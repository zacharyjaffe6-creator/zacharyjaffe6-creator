# Contrôle de la démo de 6 s (180 images, 26.12.2026)
Méthode : les 180 images vues en planches, 4 agrandies ; mouvements lus dans la scène Blender ; couleurs et écarts entre images mesurés sur le rendu.

| Point | Constat |
|---|---|
| Accélération | montée 6 à 8 images, descente 21 à 23 images ; aucun saut isolé entre deux images |
| Poids | léger enfoncement avant le décollage, arrivées décalées de 2 images |
| Matières | réfraction et reflets justes à l'arrêt ; éclats blancs quand les blocs se retournent (images 84, 91, 128) |
| Caméra | jamais arrêtée ; à-coup max 7 % du pic |
| Profondeur | interface nette, blocs en vol flous (5 à 9 px) |
| Voix | démo muette ; calage préparé dans SYNCHRO-VOIX.md, non vérifié en image |
| Couleur | pastille #5E4DF2 mesurée pour #5B4BF0 (marque) |

## Défauts restants (non corrigés : nouveau rendu soumis à l'accord de Zachary)
1. Images 17–21 : bords de la plaque granuleux et irréguliers pendant l'ouverture rapide (trop peu d'échantillons + maillage visible).
2. « Données d'exemple » mange le bord arrondi droit et devient pâle à la fin (≈ image 137 → 180).
3. Images 136–149 : le bloc de droite dépasse du bord de la plaque ; à la fin, les blocs de droite touchent encore ce bord (parallaxe).
4. Blocs vides pendant ≈ 0,7 à 0,8 s à chaque transformation (81–95 et 125–139) : on ne lit rien.
5. La pastille violette couvre les mots du menu en passant (77–84, 119–134).
6. Verre calculé en 720p puis agrandi : arêtes un peu douces en plein écran.

## Corrections proposées
1 et 6 : plus d'échantillons et 1080p · 2 : mention rentrée de 6 % et plus claire · 3 : blocs de droite rentrés de 4 % · 4 : le texte arrive dès
que le bloc a 60 % de sa taille · 5 : la pastille passe derrière le texte, qui reste blanc.

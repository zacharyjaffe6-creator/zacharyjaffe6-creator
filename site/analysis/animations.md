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

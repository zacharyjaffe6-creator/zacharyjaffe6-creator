# ordi-elzak — analyse mesurée de la référence (21.12.2026)

Référence : `references/ordi-elzak/ref.mp4` (HORS git, vidéo d'un tiers) — HEVC 720x1280, 30 i/s, 432 images, 14,4 s, AAC stéréo.
Contenu : un téléphone filme un écran d'ordinateur (After Effects) où tourne une promo 3D d'un site (« Plume », rose). Musique
« JMSN · Love Me » (sous droits) + filigrane Instagram + pseudo du créateur. Demande de Zachary : la même animation, **en plein
écran 9:16**, qui explique ELZAK, **le même son exactement**, tout mesuré.

## 1. Redressement de l'écran filmé (`mesures/coins_ecran.py`, `redresse.py`)
- Coins du viewer détectés sur chaque image 0–310 (zone claire, plus grande composante, polygone à 4 coins) ; le téléphone bouge
  (dérive de ~60 px). Coins lissés (médiane 5 + moyenne 3), homographie → images à plat 1280x720 (`references/ordi-elzak/plat/`).
- Image 311 : noir complet. Images 312–431 : image figée assombrie (héros à ≈ 25 % : BGR 150/96/213 → 37/23/52) + logo.

## 2. Caméra 3D (`mesures/homographies.py`, `trajectoire.py`)
- Homographie image → image du plan de la page (SIFT + RANSAC, ECC en secours ; filigrane masqué) : 300 paires SIFT, 10 ECC.
- Caméra rigide (6 ddl par image + focale commune) ajustée par moindres carrés sur ces homographies locales, lissage d'ordre 2,
  ancrage image 310 = page de face. **Focale 2 285 px (écran 1280), erreur médiane 2,7 px, 90 % < 8,2 px.**
- Résultat : inclinaison ≈ −73° tenue pendant tout le survol, défilement de la page Y 0 → 6 970 u (0,2 → 7,0 s), distance qui
  grandit 700 → 4 700 u, puis retour en arrière très rapide (7,3 → 8,5 s, flou) et redressement de face (8,5 → 10,3 s).
- Le chaînage avant/après le retour flou donne deux repères décalés : raccord mesuré sur le bouton du héros (+150, −150 u),
  appliqué pendant le flou (222 → 255). Lacet/roulis du retour (artefacts du flou, page droite dans la réf.) interpolés 213 → 262.

## 3. Éléments (`mesures/positions.py`, `tailles.py`, `apparitions.py`, `element.py`)
- Positions rétro-projetées sur la page (centre lu sur grille → rayon caméra → plan) et largeurs (bords gauche/droite) :
  titre « Categorization » 157 u, « Why people » 196 u, « Works with » 321 u, « Simple pricing » 444 u, carte prix 489 u,
  « Ready » 585 u, mot géant 1 596 u, dalle finale ≥ 1 927 u (la page s'élargit vers le bas), héros 1 019 u.
- Instants d'apparition = pics du résidu après recalage (image t vs image t−1 recalée) :
  héros 5 (balayage horizontal), boutons/carte 16, cartes 40, titre 43, « Categorization » 58, pilules 62–70, notifications 82,
  titre 87, « Why » 95, citations 106, « Works with » 117, icônes 120–125, FAQ 137 (entre par la gauche), questions 141,
  « Simple pricing » 158, carte 167, colonnes 178, « Ready » 184, mot géant 197.
- Geste « pose » mesuré sur « Categorization » (largeur sur la page / largeur posée) : 1,50 → 1,16 → 1,08 → 1,05 → 1,02 → 1
  en 0, 2, 3, 4, 6, 10 images, posé sur la page (centre constant à ±5 u), flou de vitesse.

## 4. Carte de fin mesurée
- 311 noir ; 312 → image figée assombrie ; logo centré (x 540, y 905 en 1080x1920) : largeur 125 → 139 (317) → 115 (320) → 127 (326) px
  (×1,5 en 1080) ; pseudo à 317 (y 1152 → 1117 → 1134) ; logo blanc → dégradé 322–336, dégradé 336–386, retour au blanc 386–400.

## 5. Son
- Tempo ≈ 100 BPM ; temps forts 1,06 · 4,00 · 6,99 · 9,97 s ; silence 10,4–10,7 s ; gros impact 10,74 s ; fin du son ≈ 12,6 s.
- Version avec son = piste de la réf. telle quelle (`son/final_musique.sh`, HORS git) ; version sans son pour Instagram.

## 6. Passage en 9:16 et remplacements
- Même trajectoire, même focale, cadrage horizontal resserré ×1,35 (on garde les 74 % centraux de la largeur de la réf., où se
  trouve tout le contenu) ; le 9:16 montre en plus la page au loin (haut) et devant (bas).
- Plume → ELZAK (textes d'elzak.ch, 21.12.2026) : héros « Votre travail avance. Même quand les tâches s'accumulent. » + carte
  Super Agent (exemple, données fictives) ; « Built for focus » → « Ce que nous faisons. » (Sites web / Logiciels sur mesure /
  Assistants IA) ; « Categorization » → « Vous gardez la main. » + étapes Analyser · Organiser · Préparer · Vérifier · Votre accord ;
  « Features » → « Réponses préparées. » (notifications « exemple ») ; « Why people love » → « Nos réalisations. » (concepts /
  démo, comme annoncé sur le site ; aucun faux avis) ; « Works with » → « Automatiser l'administratif. » (icônes génériques) ;
  FAQ → vraies questions du site ; « Simple pricing » → « Chiffrage sur mesure. » **sans aucun prix** ; « Ready for a quieter
  inbox? » → « Qu'aimeriez-vous ne plus faire vous-même ? » ; « PLUME » → « ELZAK » ; carte Instagram → tuile robot ELZAK +
  @ZACHARY.CMJ + « Commente DEVIS · elzak.ch · Sion, Valais ». Rose → violet ELZAK. Filigrane/pseudo du tiers supprimés.

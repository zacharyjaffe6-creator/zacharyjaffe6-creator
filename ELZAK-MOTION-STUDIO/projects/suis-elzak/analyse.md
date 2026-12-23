# suis-elzak — reconstruction mesurée (21.12.2026)

Référence : enregistrement d'écran d'un reel de motion designer (« Follow › Me › Pls › Motion that defines your brand. »),
`references/ref-0722/` (HORS git). Vidéo carrée 960x960 dans l'enregistrement 960x2080 (y 445–1405), vraie capture **60 i/s,
663 images = 11,05 s**, son AAC 44,1 kHz. Notre version : 9:16 1080x1920, 60 i/s, 663 images (mêmes temps), K = 1080/960.

## Mesures (mesures/*.py → donnees.ts, recalculables)
- `base.py` : composantes sombres/saturées par image, similarité SIFT image → image, statistiques rouge/bleu.
- `cameras.py` : caméra de chaque plan = similarité composée depuis une image d'ancrage (P1 9, P2 75, P3 136, P4 178, P5 230,
  P6 300, P7 400, P9 620). L'homographie d'un seul plan pour les tuiles 3D divergeait → abandonnée.
- `elements.py` : barre de chargement, point, chevron, curseur, largeur du texte tapé, avatar, trait (ligne médiane + épaisseur),
  boîtes des mots, dock, points bleus, nom.
- `cartes.py` + `tuiles.py` : 4 coins des contenus sombres de chaque tuile (dock, pilule, carré ; barre d'onglets, carte) →
  homographie contenu → image appliquée au carré 404x404 de la tuile, image par image (400–531).
- `construit.py` : assemble tout dans `donnees.ts`.

## Plans et remplacements ELZAK
| Images | Référence | ELZAK |
|---|---|---|
| 0–56 | barre de navigateur, chargement orange → point qui saute | même barre (icônes génériques, « tape… »), chargement violet |
| 57–111 | champ, frappe de l'adresse du créateur | frappe « www.elzak.ch » à la vitesse mesurée (largeur du texte) |
| 112–273 | avatar gris + « Follow › / Me › / Pls › », trait rouge | **photo de profil Instagram de Zachary** + « Commente › / DEVIS › / stp › », trait violet |
| 274–373 | « Motion that defines your brand. » (brand. en bleu lumineux) | « Logiciels sur mesure pour toi. » (toi. en violet lumineux) |
| 374–457 | carte avec dock d'applis Apple, clic | dock de 4 icônes génériques (e-mail, agenda, CRM, document), pointeur |
| 458–531 | 2 tuiles 3D : pilule « Turn right » → carré nav. ; onglets → carte « Pay » | « Relance envoyée » → « Fait (exemple) » ; Accueil · Devis · Factures · CRM · Agenda → carte initiales + « Envoyer » (exemple, aucun prix) |
| 532–655 | médaillon memoji, points bleus, nom en vague | médaillon avec la photo de Zachary, points violets, « ELZAK » + « @zachary.cmj » |
| 656–662 | retour à la barre (boucle) | idem |

Écarts restants : la tuile de droite arrive avant 440 par un glissement estimé (pas de mesure avant 440) ; pas de rotation 3D
de l'avatar à 240–272 (la réf. le fait pivoter) ; morphose onglets → carte simplifiée (fondu + interpolation).
Son : celui de la réf. seulement dans la version HORS git (`son/final_musique.sh`) ; à publier : version sans son + « Utiliser l'audio ».

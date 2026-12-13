# Audit du site SN (passe 16-AUDIT, 13.12.2026)

Parcours complet à 1190, 1440, 1920 px (ordinateur) et 390 px (mobile), 15 arrêts par largeur.
Captures : `docs/audit/<arrêt>-<largeur>.webp` (60 images).
Mesures automatiques à chaque arrêt : débordement horizontal, texte coupé, image cassée, erreur console, requête en échec.

Résultat des mesures : aucun débordement, aucune image cassée, aucune erreur console, aucune requête en échec, aux 4 largeurs.
Fluidité (1440 px, toute la page scrollée 2 fois) : 60 images/s du haut jusqu'en bas, 2ᵉ passage compris.
Tests Playwright : 86 contrôles, 0 échec.

## 1. Par section

| Section | Constat | État |
|---|---|---|
| Haut de page (stories + corde) | Rien de coupé. À 1190 px, le mur flou du fond passe derrière les ronds de stories au tout premier écran. | À voir ensemble : `01-haut-1190.webp` |
| Corde à linge (ordinateur) | Pièces détourées, même taille, prix lisibles, début / milieu / fin propres. | Bon |
| Corde à linge (mobile) | La corde se parcourt au doigt, de côté. En scrollant vers le bas, l'écran de passage vers la sneaker est presque vide pendant environ un écran. | Pas corrigé (touche l'animation liée) : `03-corde-milieu-390.webp` |
| Arc Sneakers | Mobile : la bulle de chat recouvrait la dernière taille. | Corrigé (la rangée de tailles s'arrête avant la bulle) |
| Arcs Caps & Beanies, Rugs, Accessoires | Rien de coupé, même taille, pas de fond blanc. | Bon |
| Beiträge | Répété : 6 des 10 photos étaient les mêmes que dans la section Looks. | Corrigé : 3 posts (Sp5der, Vandy The Pink, Bape), aucune photo partagée avec Looks ni avec le profil ; test ajouté |
| Beiträge (ordinateur) | Aux largeurs moyennes, les cartes touchaient presque les bords. | Corrigé (marge de 40 px) |
| Beiträge (mobile) | 5 posts empilés = 3 200 px de haut, trop long. | Corrigé : rangée qui se fait défiler de côté. Reste : l'étiquette « #zürich » touche la bulle de chat (`08-beitraege-390.webp`) |
| Looks | Une personne cache « tw » de « Streetwear ». Voulu par la référence (les personnes traversent le titre). | Laissé : `09-looks-1440.webp` |
| Reels | Les voisins n'étaient en fait pas plus inclinés (une ancienne règle gagnait). | Corrigé (22°, échelle 0,82), test ajouté |
| Profil | 3 écrans de moins qu'avant, 6 photos. | Bon |
| Histoire SN | 3 étapes au scroll. Peu d'image : seulement du texte et un cercle qui se remplit. | Sobre ; à enrichir si tu veux (`12-histoire-1440.webp`) |
| Carte du store | Pleine largeur, fiche lisible. | Bon |
| Close Friends | Clair, dégradé sur l'anneau et le bouton. | Bon |
| Footer | La bulle de chat recouvrait la ligne du copyright. | Corrigé |
| Longueur de la page | Environ 70 000 px sur ordinateur : c'est le prix de « tout le catalogue » dans les arcs (180 sneakers) et la corde (163 vêtements). | À trancher : le curseur du bas et « Alle anzeigen » permettent de sauter |

## 2. Tout ce qui a été demandé (PROMPT-14, 15, 16)

### Règles fixes
- [x] Police (Archivo) et couleurs SN gardées
- [x] Look Instagram, sans logo ni nom « Instagram »
- [x] Basic Auth + noindex sur l'aperçu (vérifié au dernier déploiement, passe 16A)
- [x] Pas de déploiement sans accord : les passes 16B, 15B, 15C et l'audit ne sont pas déployées
- [x] Animations au scroll liées entre elles
- [x] Vrais produits seulement (data/catalog.json)
- [x] 100 % gratuit (rembg/BiRefNet en local, aucune API payante)
- [x] Aucun humain généré par IA (photos des Lookbooks SN uniquement)

### PROMPT-14, passe 14A (fluidité et bugs)
- [x] Scroll aussi rapide en bas qu'en haut, 2ᵉ passage compris (60 images/s mesurées aujourd'hui)
- [x] Corde : images chargées avant d'entrer dans l'écran (test)
- [x] Chaussettes sans fond ni contour blanc (détourage BiRefNet, passe 16B)
- [x] Stories : l'état « vu » ne dure que le temps de la visite
- [x] Footer → Accessoires arrive sur un produit visible (test, lien du nouveau footer)
- [x] Œil vert du haut de page supprimé

### PROMPT-14, passe 14B (tout le catalogue, sans répétition)
- [x] Arcs : tout le catalogue de chaque catégorie (180 sneakers, etc.)
- [x] Corde : tous les vêtements (163), chargés seulement près de l'écran
- [x] Un produit dans une seule section animée ; sections en double supprimées
- [x] Section « 6 paires » supprimée (fusionnée dans l'arc)

### PROMPT-14, passe 14C (site utile, histoire SN)
- [x] Histoire SN au scroll (3 étapes, voir 15C.7)
- [x] Posts : 6 au maximum (3 aujourd'hui)
- [x] Entdecken : supprimé (15B)
- [ ] Section Store : carte, horaires, essayer / retirer, itinéraire = faits ; **« prochain event » pas fait** (aucune date d'event publique trouvée, rien d'inventé)
- [x] Footer sans bloc noir / vert
- [x] Éléments sans fonction supprimés (onglets du profil, pastilles, texte creux)

### PROMPT-15, passe 15A (arcs et corde)
- [x] Plus de fond blanc ni de carré (315 détourés, 49 en photo d'origine fondue dans le fond)
- [x] Même taille pour tout
- [x] Le mouvement suit le scroll (une seule source de position, pas de transition CSS)
- [ ] Vitesse : corde à environ 120 px par pièce = fait ; **arcs à 200 px par produit au lieu de 120** (réglage gardé de la 15A pour que l'arrêt sur chaque produit soit lisible)
- [x] Arrêt doux sur chaque produit, curseur et « Alle anzeigen »
- [x] Flèche des reels stabilisée (test)

### PROMPT-15, passe 15B (Looks à la place d'Entdecken)
- [x] Entdecken supprimé
- [x] Titre sur 2 lignes avec « & » (« Zürich & Streetwear »)
- [x] Deux personnes en pied, détourées, qui traversent le titre
- [x] Flèches + swipe, la tenue suivante glisse
- [x] Clic = vue produit (photo, miniatures, taille, couleur, « In den Warenkorb », tous les produits du look au prix réel)
- [x] Anneau de story, @snstore.ch, points de carrousel
- [x] Vraies personnes (6 looks des Lookbooks publics de snstore.ch, robots.txt respecté)
- [x] Sources dans `docs/IMAGE-RIGHTS.md` (« Démo privée — droits à confirmer avec SN »)
- [ ] **`comparison.mp4` (référence / reproduction côte à côte) pas produit** ; la couleur est affichée en texte, pas en pastilles

### PROMPT-15, passe 15C (sections utiles)
- [x] Beiträge centré et court ; chaque post montre un shooting pas vu ailleurs
- [ ] **Pas de post « event VISTO » ni « valeur SN »** : les 3 posts sont des Lookbooks (VISTO est cité dans l'histoire SN, avec le lien vers le Journal)
- [x] Profil : en-tête, stories, 6 photos
- [x] Reels : un grand au centre en lecture muette, voisins inclinés en 3D, cœurs au double-clic, barre de progression
- [ ] **Swipe des reels pas vérifié au doigt** sur un vrai téléphone
- [x] Close Friends clair, anneau et bouton en dégradé, sans pastilles
- [x] Footer clair, liens utiles, horaires, adresse, réseaux, sans texte creux ni carrés
- [x] Carte du store pleine largeur, horaires, Route, essayer / retirer
- [x] Histoire SN en 3 étapes (früher SneakerZH ; Münstergasse 24 im Niederdorf ; Auswahl, Zürich, Community avec Release Days et VISTO). Sources : page « Über uns » et Journal de snstore.ch
- [x] Tests à jour

### PROMPT-16
- [x] 16-NUIT : détourage BiRefNet des 364 photos
- [x] 16A : contrôle pièce par pièce, repli en photo d'origine, planche-contact, captures
- [x] 15 premières pièces + chaussettes + vignettes des stories sur les mêmes détourages (16B)
- [x] 15B puis 15C
- [x] 16-AUDIT : ce document

## 3. Reste à faire, par ordre d'intérêt
1. Mobile : écran presque vide entre la corde et la sneaker (`03-corde-milieu-390.webp`).
2. Posts : ajouter un post VISTO si SN fournit une photo de l'event (droits à confirmer).
3. Arcs : passer de 200 à 120 px par produit si tu préfères plus rapide.
4. `comparison.mp4` de la section Looks.
5. Droits des photos de Lookbook à confirmer avec SN avant toute mise en ligne publique.

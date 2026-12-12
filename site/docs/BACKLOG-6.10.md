# Liste de la mission 6.10 (QA)

Points reportés à la 6.10 à la demande de l'utilisateur (traités dans l'ordre demandé) :

- [x] **Cintres au repos** : seulement le crochet et la tête ; bras (ou barre à pinces) visibles au survol ou au toucher.
- [x] **Hero, mobile** : pièce agrandie plafonnée à 54 % de la largeur, voisines moins serrées ; toute la rangée tient dans la barre, plus rien contre le bord droit.
- [x] **Sneakers, mobile** : image de la paire à 85 % de la largeur (au lieu de 60 %).
- [x] **Carrousels** : flèche › masquée quand le carrousel est au bout.
- [x] **Produit mis en avant** : chaussettes remplacées par le hoodie Sp5der Arach NY Phobia (déjà présent), en attendant une photo portée fournie par SN Store.
- [x] **Paquet Inter Tight** inutilisé retiré (package.json et package-lock.json).
- [ ] **Lookbook** : remplacer les photos produit par des photos portées fournies par SN Store (droits confirmés), et intégrer leur texte officiel (aucun texte inventé d'ici là). → **en attente de SN Store**

## QA 6.10 (08.12.2026)

- 34/34 tests Playwright OK ; build OK.
- Desktop 1470×918 et mobile 390×844 : 0 erreur console, 0 requête échouée, 0 px de défilement horizontal.
- 53 liens : 0 lien vide, 0 ancre manquante ; liens snstore.ch : tous en 200. Google Maps et Instagram : non vérifiables depuis cet environnement (hôtes bloqués par le réseau).
- 47 photos originales intactes (md5).

## À fournir par SN Store

1. Photos portées (lookbook, produit mis en avant) avec confirmation des droits d'usage.
2. Texte officiel (lookbook, présentation de la marque, accroche de la newsletter).
3. Numéro de téléphone du store (absent de snstore.ch).
4. Service de newsletter (le formulaire est une démo, rien n'est envoyé).
5. Service de chat (la bulle renvoie pour l'instant vers snstore.ch/pages/kontakt).
6. Confirmation des droits sur les photos produit et, si souhaité, autorisation des détourages (aucun réalisé).
7. Logo / lettrage définitif (le wordmark « SN ZÜRICH » est composé en Archivo).

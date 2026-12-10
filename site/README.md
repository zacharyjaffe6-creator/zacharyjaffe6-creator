# SN Zurich — site (reconstruction d'après vidéo de référence)

Stack : Vite + JS vanilla, GSAP (ticker/intro), Lenis (défilement fluide), Inter Tight.
- `npm install && npm run dev` — développement · `npm run build` — production (`dist/`)
- `docs/SPEC-REFERENCE.md` — spécification issue de la vidéo ; `docs/sheet*.jpg` — planches d'images extraites avec ffmpeg
- `src/garments.js` — **tous les produits/photos sont des placeholders SVG** à remplacer par les vrais visuels SN Zurich
- Sections : portant interactif (survol), collection épinglée pilotée au scroll, carrousels glissables, produit mis en avant (parallaxe), lookbook horizontal épinglé, footer + newsletter (démo, rien n'est envoyé), bulle de chat.

## À fournir par SN Zurich
Logo/wordmark, vrais produits + prix + photos, adresse et horaires, devise, liens (Instagram, etc.), service newsletter/chat.

## Newsletter « Close Friends » : démonstration
Le formulaire du bas de page (« Werde Teil der Close Friends ») est une **démo** : l'adresse saisie est seulement validée dans le navigateur, **rien n'est envoyé ni enregistré**. Le service d'envoi et le texte officiel restent à fournir par SN Store.

## Looks (passe 8B)
La section « Looks » compose 5 tenues à partir de `public/catalogue.json` (haut, bas, sneakers, accessoire ou casquette ; même marque pour le haut et le bas quand c'est possible). La sélection est automatique : à faire valider ou remplacer par des looks choisis par SN Store. « Look shoppen » ajoute chaque pièce au panier dans la première taille disponible.

# Inventaire du catalogue snstore.ch (relevé du 2026-12-07)

Source : flux JSON publics de la boutique Shopify (`/collections.json`, `/products.json`, `/collections/{neu,sale-1}/products.json`, `/pages/impressum`). Données brutes dans `data/catalog.json` et `data/collections.json` (URL d'images conservées, **aucune image téléchargée**).

## Chiffres
- **364 produits** relevés (362 disponibles), **80 collections**, **19 types** de produit, **23 marques**, 2 248 variantes, **1 484 images** (≥1 par produit, jusqu'à 2048×2048).
- Prix : CHF 7.90 → 899.00. Nouveautés (collection « Neuheiten ») : 128 produits relevés. Soldes : 7.
- Variantes : une seule option « Grösse » (tailles EU) sur 359 produits ; « Farbe » sur 3 (tapis/chemise ICECREAM).
- Marques principales : New Balance 97, BAPE 40, Clarks 33, Fox Racing 29, Icecream 25, Billionaire Boys Club 23… Marque propre : **« SN Zürich »** (2 produits : Crew Socks blanc/noir).
- Types : Sneakers 132, Hoodies 30, Loafers & Derbies 29, Tees 24, Longsleeves 22, Sweatpants 19, Shorts 19, Sweatjackets 15, Boots 14, Jeans 13, Caps & Beanies 8, Jackets 8…

## Structure des catégories
Hommes/enfants → Footwear (Sneakers, Boots, Loafers & Derbies, Sandals & Slides) · Bekleidung (Tops, Bottoms, Outerwear) · Accessoires (Caps & Beanies, Handschuhe, Socken, Taschen, Home) ; collections par marque ; Neuheiten ; Sale. Site en **allemand** (+ version `/en/`). Détail : `data/collections.json`.

## Écarts à vérifier
- Les compteurs de collections sont plus élevés que les produits relevés (ex. « Alle Produkte » = 1 434 contre 364 ; « Neuheiten » = 148 contre 128). Le flux public ne montre peut-être qu'une partie du catalogue ; non élucidé.
- Une requête `&page=2` a été faite sur `products.json` : le `robots.txt` déconseille ce motif pour les robots d'indexation. Aucune autre requête de ce type.

## Images et droits — **à trancher avant tout usage**
- Techniquement : les images sont sur `cdn.shopify.com`, **bloqué dans cette session** (non testé en téléchargement). Il faudrait autoriser ce domaine.
- Juridiquement : ce sont des photos de revendeur sur des produits de marques tierces (New Balance, BAPE, Clarks, Supreme…). Droits d'auteur/marques non établis. Les réutiliser sur un autre site exige l'accord écrit du propriétaire de SN Store et, pour les visuels de marques, celui des marques ou l'usage de leurs presskits. Seuls les produits **« SN Zürich »** sont a priori de marque propre.
- Mentions légales de snstore.ch : SNEAKERZH GmbH, Münstergasse 24, 8001 Zürich, UID CHE-188.398.570. **À ne reprendre dans le footer qu'après confirmation que SN Zurich est cette société.**

## Écart 364 / 1 434 (vérifié le 2026-12-07)
Le **sitemap officiel liste exactement les mêmes 364 produits** que `catalog.json` (0 produit en plus ou en moins). L'API publique de la collection « Alle Produkte » plafonne aussi à ce périmètre. Le « 1 434 » affiché par le compteur de collection n'est donc pas exposé publiquement (produits non publiés sur la boutique en ligne, autres canaux ou compteur interne) : **non vérifiable sans accès à l'admin Shopify** de SN Store.

## Catégories du site (produits disponibles)
sneakers 180 (Sneakers, Boots, Loafers & Derbies, Sandals & Slides) · vêtements 163 · casquettes 7 · accessoires 12 (Handschuhe, Socken, Home). Total 362 disponibles.

## Intégration (Mission 3)
`scripts/build-shop.py` génère `src/shop.json` (sélection par section) et télécharge 47 photos (largeur 900 px, 3,4 Mo) dans `public/img/p/`. Titres, prix (min/max, prix barré), tailles disponibles et couleurs sont ceux du catalogue, sans modification. Liens produits → pages snstore.ch. Portant (8 vêtements récents), collection épinglée (5 sneakers récentes), Neuheiten / Kleidung / Caps / Accessoires, produit mis en avant (SN Zürich), lookbook (8 produits, 2ᵉ photo).
Droits : SN Zurich = SN Store (confirmé par le propriétaire). Les photos de marques tierces restent soumises à leurs conditions ; à valider auprès de SN Store pour tout usage hors du site de la boutique.

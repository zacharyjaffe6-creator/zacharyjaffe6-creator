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

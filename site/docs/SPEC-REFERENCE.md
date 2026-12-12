# Spécification de la référence (vidéo « My_Movie_1.mov »)

Source : 27,4 s, 1280×720, téléphone filmant un portable. Page d'accueil d'une boutique de mode streetwear (marque tierce).
Les planches-contact sont dans `docs/sheet0-4.jpg`. L'écran est filmé de biais et en basse définition : **les mesures en px sont impossibles**, seules les proportions relatives et les comportements sont fiables. Les logos/produits/photos de la marque tierce ne sont PAS repris ; seuls structure et comportements le sont.

## Séquence observée (timecodes approx.)
| t | Section | Observé (certain) |
|---|---|---|
| 0–3 s | Hero « portant » | Fond blanc/gris très clair. Barre de portant chromée, 8 vêtements suspendus sur cintres (portés à gauche/centre, grand vide à droite). Au survol d'un vêtement (le dernier, t-shirt) : il grossit fortement, les voisins se serrent/décalent, une légende (nom + prix, petit, gris) apparaît en bas à droite. |
| 3–8 s | Collection épinglée « 5 pairs » | Section plein écran, scroll-pinned. Un produit détouré, centré (~70 % hauteur), le suivant en fantôme (opacité ~12 %, flou léger) à droite. Gauche : eyebrow « Pants », « 5 pairs », texte d'aide minuscule, puis nom + prix + « VIEW PRODUCT ». Compteur bas-gauche, « VIEW ALL » bas-droite. Le scroll fait défiler les 5 produits (entrée depuis la droite, sortie fondue). |
| 8–11 s | « New Arrivals » | Eyebrow minuscule, titre ~16 px, « VIEW ALL » souligné en haut à droite. Rangée de 4 cartes visibles, tailles/ratios légèrement variés, fond gris clair, nom en capitales minuscules + prix dessous. Flèche › à droite. Survol : barre d'URL du navigateur (lien). Carrousel horizontal. |
| 11–14 s | « Tops » | Même composant carrousel. |
| 14–16 s | Produit mis en avant | Un seul produit (image haute à gauche, info à droite : eyebrow, nom, prix, VIEW PRODUCT), entre deux carrousels, parallaxe verticale. |
| 16–18 s | « Caps » | Carrousel. |
| 18–22 s | « Look book / Off the rack » | Rangée horizontale de cartes portrait, hauteurs variées, coins arrondis, flèches ‹ › en haut à droite. Le **scroll vertical déplace la rangée horizontalement** (section épinglée). Carte centrale plus grande. |
| 22–25 s | Footer | Gauche : « Visit the store » + adresse + horaires + GET DIRECTIONS. Centre : « Email list — Get exclusive deals and early access to new products », champ + bouton noir SIGN UP. Énorme wordmark en bas à gauche. Colonnes de liens (Shop / Brand) + copyright. Bandeau gris clair en bas. |
| 25–27 s | Fondu | Overlay noir + logo Instagram (watermark de montage : **à ignorer**). |

## Éléments permanents
- Header non collant, sur le hero : à gauche « ABOUT » (petites capitales), au centre wordmark gras condensé, à droite sélecteur devise (drapeau + code + chevron), loupe, compte, panier.
- Bulle de chat verte, fixe en bas à droite, avec pastille de notification.
- Direction artistique : minimalisme éditorial, blanc cassé, texte quasi noir, typo grotesque neutre en très petites tailles, accents uniquement dans les produits.

## À confirmer / non observable
Police exacte, hex exacts, easings précis, états hover des cartes, menu mobile, panier, pages produit, comportement responsive : **non visibles**. Choix faits : Inter Tight, easings expo-out, comportement mobile standard.

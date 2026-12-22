# messages-elzak — analyse de la référence et adaptation

Référence : capture d'écran (960x2080, HEVC 60 i/s, chaque image doublée = 30 i/s réels) d'un reel Instagram montrant une pub
d'appli de VTC (filigrane du créateur « sierra. », non repris). Le reel est en 16:9 dans la bande y = 655–1195 (960x540) et
boucle : 687 images = 22,9 s (période du son 22,889 s). Reel reconstruit image par image : `references/ref-1201/reel/` (HORS git).

Format gardé : **16:9, 1920x1080, 30 i/s, 687 images** (même format que la réf. ; dessin dans le repère 960x540, x2).
Son : celui de la réf. (musique + bruitages), seulement dans la version « musique » HORS git. Version à publier : sans son.

## Méthode (mouvement mesuré)
- `mesures/quadfit.py` : chaque objet = rectangle arrondi W x H + échelle + rotations 3D (rz, rx, ry, perspective 1000 px) + centre,
  ajusté à sa silhouette image par image, hors zones cachées par l'interface Instagram (`occlusion.png`). Pistes refaites en
  avant ET en arrière depuis une image nette quand le suivi décrochait (liste, barre, carte de progression, notification).
- `voir.py` : contours ajustés dessinés sur la réf. (planches `mesures/planches/v_*.jpg`) → contrôle visuel de chaque piste.
- `curseur.json` : pointe du curseur par corrélation de gabarit (curseur blanc 185–204, noir 299–315).
- `carte_mesure.py` : opacité de la carte, point bleu (rayon), cône (direction, longueur), véhicule (position).
- `exporte.py` → `donnees.ts` (une ligne par image). `compare.sh` : planches réf. | ELZAK aux mêmes images (`planches/cmp/`).

## Plans (images à 30 i/s) → contenu ELZAK
| Images | Référence | ELZAK |
|---|---|---|
| 0–223 | iMessage sombre : « Yo, wanna hang out tonight? » / « Yeah, why not? » / « Can you pick me up? » / « Just go Uber. » ; points de saisie, « Read », curseur, clic, la bulle devient pastille claire puis grande bulle | « Salut, on se voit ce soir ? » / « Oui, pourquoi pas ? » / « Mais j'ai mes devis à faire… » / « Passe par Elzak. » ; « Aujourd'hui 11:54 », « Lu » ; mêmes gestes |
| 224–247 | « Just » « go » tombent, fond noir → blanc, tuile noire « Uber » | « Passe par » tombe, tuile noire « Elzak » |
| 247–277 | la tuile s'étire en barre « Where to? » + pastille « Now » (horloge) | « De quoi as-tu besoin ? » + « Maintenant » |
| 276–331 | carte lieu : 3 cafés défilent, curseur noir, clic 314, la carte s'enfonce | 3 services avec leur vraie adresse elzak.ch : Site internet, CRM sur mesure, Automatisation (cliqué) |
| 331–364 | offre UberX : voiture, heure, « Faster », prix, « Cash », bouton « Choose UberX » | vraie capture de la page Automatisation d'elzak.ch, « Réponse sous 24 h en semaine », « Sur mesure », « Devis gratuit », « Sans engagement », « Demander mon devis » — aucun prix |
| 364–414 | « Ride requested » (barre bleue qui se remplit) → « Driver Found ! » (barre verte) | « Demande envoyée / Analyse de ton besoin » → « Projet validé ! / On construit ton logiciel » |
| 414–441 | « Driver is arriving now ! » puis la carte rétrécit en point | « Ton logiciel arrive ! / Livraison en cours » |
| 442–531 | carte claire, point bleu, cône qui tourne vers la voiture qui remonte la rue | vraie carte de Sion (OSM) tournée de 18° : le véhicule ELZAK (robot vu du dessus) remonte l'avenue de la Gare |
| 531–557 | carte assombrie et floutée, carte sombre qui « respire », notification « UBER · now · Message from Driver · I have arrived » | « ELZAK · maintenant · Message d'Elzak · Ton logiciel est en ligne (exemple) » |
| 558–617 | mot « Uber » sur blanc | « Elzak » |
| 618–686 | noir + filigrane du créateur | noir + « Commente DEVIS · elzak.ch » |

## Couleurs relevées
Fond messages #000 ; bulle reçue #202024 ; bulle envoyée #0878FC ; surbrillance du clic #646464 ; cartes #E8E8E8 / #FCFCFC ;
barre verte #4C8030 ; point bleu #0067FF ; carte sombre #5C5C5C ; notification #E8E8E8.

## Sources
Textes : elzak.ch (services, URL des pages, « Réponse sous 24 heures en semaine », devis gratuit et sans engagement).
Carte : © OpenStreetMap contributors (ODbL), via Overture Maps (release 2026-11-18.0), `carte/extrait_sion.py`, `carte/rendu_carte.py`.
Capture : page Automatisation d'elzak.ch (Playwright, 15.12.2026).

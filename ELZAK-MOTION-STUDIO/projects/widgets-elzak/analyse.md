# widgets-elzak — analyse mesurée de la référence et adaptation ELZAK

Référence : enregistrement d'écran d'un reel (960x2080, HEVC, ≈ 60 i/s, 643 images, 10,72 s, AAC 44,1 kHz stéréo).
La vidéo elle-même = carré 960x960 (y 445–1405), vraie capture 60 i/s (quasi aucune image en double). Fichiers : `references/ref-0521/` (HORS git).
Musique ≈ 120 BPM (temps ≈ 0,18 + 0,5·k s), montée/drop vers 2,0 s.

Notre version : 9:16 1080x1920, **60 i/s, 643 images** (mêmes temps à l'image près). Même champ horizontal : K = 1080/960,
point (480,480) de la réf. → (540,960). Le nuage est complété au-dessus/en dessous par 10 widgets qui suivent le même mouvement mesuré ;
le fond (dégradé, taches) est étiré verticalement.

## Mesures (scripts `mesures/`, données `donnees.ts` générées par `mesures/construit.py`)
| Élément | Images | Mesure |
|---|---|---|
| Texte d'ouverture | 0–23 | boîte 534x95 centrée ; haut 389 → 230 (12–13) puis dérive à 270 ; gris 20 → 72 (22–23) |
| Nuage de 8 widgets | 11–140 | p = C + s·R(θ)·(p_réf − C) + T, widgets toujours droits ; s 3,67 → 1 (50) → 2,77 (135) ; θ −13,7° → 0 → 86,7° ; erreur < 1–6 px |
| Logo | 26–146 | boîte du corps 113x103 ; blanc → noir 26–33 ; rebond vertical ; glisse à gauche 424 → 235 ; feuille qui rejoint 112–120 ; rétrécit 136–142 |
| Mot | 74–136 | bord droit 504 → 783 (masqué au bord du logo), gris → noir ; glisse 120–128 ; flou + gris 133–136 |
| Pilule | 137–146 | 517–885 → 330–448, hauteur 100, sombre, fond vers le point |
| Point + particules | 143–176 | trajectoire (292,473) → (146,332) → (219,284), rayon 10 → 27 ; gerbe de particules (boîte mesurée) |
| Widget principal | 175–553 | 4 coins par image (quads) → homographie ; carré 316 → 454 ; large 728x337 (266–282, dépassement 741) ; monte 330–352 ; haut 728x764 (360–380) ; bascule 3D 446–484 (modèle f = 1500) ; rotation −10°/image 485–494 ; petit carré 457 avec ressort amorti de l'angle ; rétrécit 537–553 |
| Compteurs | 174–246 | progression mesurée (0 → 0,51 à 192 → 1 à 246) |
| Taches du fond | 262–545 | aire + centre par quart et par couleur, chaque image (alternance des couleurs toutes les ≈ 8 images = doubles croches à 120 BPM) |
| Fondu | 540–562 | gris 248 → 18 |
| Texte final | 556–632 | lettres révélées gauche → droite 560–577, monte 590 → 440, tenue, rétrécit vers le centre 616–630 |
| Éclats | 633–642 | éclats qui forment le logo au centre (la vidéo boucle) |

## Remplacements ELZAK (rien d'inventé, données « exemple », aucun prix, aucune marque tierce)
| Réf. | ELZAK |
|---|---|
| « Introducing » | « Découvre » |
| logo d'une marque tierce | robot ELZAK monochrome (même boîte ; l'antenne rentre quand la feuille de la réf. rejoint le logo) |
| « Widgets » | « ELZAK » |
| rouge | violet ELZAK #5B4BF0 (anneaux / taches : famille du violet) |
| horloge, calendrier, contact, batterie, carte, tarif électrique, marche, constantes | horloge « SION », décembre 2026 (21 = aujourd'hui), « Nouveau client · M. Keller · exemple », « 100 % Tâches faites · exemple », vraie carte OSM centrée sur Sion (© OpenStreetMap), « Facture n° 0412 · Payée · exemple », « Super Agent · Lancer la tâche », « Demandes cette semaine · exemple » |
| anneaux d'activité | 38/50 DEVIS · 20/30 RELANCES · 7/12 RDV (exemple) |
| graphiques MOVE / EXERCISE / STAND | DEVIS / RELANCES / RDV, axe 8 h → 20 h |
| lecteur de musique | « Super Agent · Elzak », « Lancer », « TÂCHES RÉCENTES · EXEMPLE » : Demandes clients / Classées dans le CRM ; Réponses / Préparées ; Relance devis / Envoyée (formulation du Super Agent d'elzak.ch) |
| « Endless creativity » | « Logiciels sur mesure. » + « Commente DEVIS · elzak.ch » |
| éclats → logo tiers | éclats → robot ELZAK violet |
| icônes Instagram, pseudo du créateur | supprimés |

## Son
Version à publier : sans son (Instagram : « Utiliser l'audio » sur le reel d'origine). Version avec le son exact de la réf. : HORS git
(`son/final_musique.sh`), à la demande de Zachary ; risque : Instagram peut couper le son ou limiter un MP4 contenant une musique sous droits.

## Contrôle
`compare.sh <séquence> <planche.jpg> <images…>` : planche réf. | ELZAK aux mêmes images (3 tours de corrections : espaces des textes
animés, taille/flou des taches, apparition du petit widget, masse du logo et bord du mot).

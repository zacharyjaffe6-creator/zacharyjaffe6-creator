# ELZAK — studio motion (à relire à chaque session)

ELZAK = studio de Zachary à Sion (Valais) : logiciels sur mesure, CRM, automatisations, agents IA (source des faits : elzak.ch uniquement).
L'utilisateur écrit en français (dictée vocale : « Elsa », « Elzac », « eldac » = ELZAK). Répondre en français, étapes simples.

## Règles permanentes
- Ne rien supprimer ni écraser : chaque nouvelle version = nouveaux fichiers (FilmN.tsx, nouveaux sons).
- Ne pas toucher aux anciens projets (V2, V2.1, V3, test à l'aveugle « Premier jour » — ne jamais révéler la clé X/Y/Z).
- Rien d'inventé : affirmations uniquement depuis elzak.ch ; toute donnée d'interface = « exemple ».
- Aucun logo / UI de marque tierce (Instagram, ChatGPT, etc.) : icônes génériques.
- Musique sous copyright : jamais intégrée dans un rendu final.
- Génération payante (ElevenLabs, etc.) : demander avant. Clé ElevenLabs injectée par le proxy
  (`-H "xi-api-key: proxy-injected"` sur api.elevenlabs.io), jamais dans le chat ni dans le code.
- Git : branche `claude/elzak-motion-video-dttqf1` uniquement, pas de PR. Dossiers QA dans .gitignore.
- Aucun identifiant de modèle IA dans les vidéos ou les commits.
- Descriptions Instagram : **5 hashtags maximum** (règle de Zachary, 24.12.2026).

## Cerveau installé (studio/.agents/skills, lien dans studio/.claude/skills)
remotion-* (officielles), cinetic (direction de film), motion-design (LottieFiles), gsap-*.
Plugin Claude Code `remotion@remotion` (portée utilisateur : à réinstaller si conteneur neuf :
`claude plugin marketplace add remotion-dev/claude-code-plugin && claude plugin install remotion@remotion`).
Arbitrage : quand une règle de cinetic contredit une demande explicite de Zachary (grain, whoosh, accent violet de
marque, hit final), **la demande de Zachary gagne**.

Rendu : Remotion 4.0.532 dans `studio/`, navigateur
`--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell`.

---

# Projet en cours : « Connect V2 » — « Arrêtez de jongler entre vos applications »

V1 = `studio/src/connect/Film.tsx` (comps Connect / Connect-Son), conservée. V2 = nouveaux fichiers `studio/src/connect2/`.

## Cahier des charges V2 (demande du 15.12.2026)
- Fond sombre presque noir, grain léger, profondeur. **Un seul accent** : violet ELZAK #5B4BF0.
- Hook < 2 s, typo énorme : « Tu jongles entre 6 applications. » → applis qui s'empilent, débordent, caméra qui pousse.
- Morphing (pas de coupe sèche) du chaos vers **un seul écran produit ELZAK, 80 % de l'écran**, lisible :
  curseur qui clique, compteurs, notifications en cascade.
- Une idée par temps, un temps fort toutes les 1–1,5 s, **12–15 s**. Pas de frappe lettre par lettre, aucun temps mort.
- Son : whoosh avant chaque transition, impact grave à l'image où chaque phrase devient lisible, riser avant la fin,
  quasi-silence puis hit final. **Pas de musique, pas de voix, pas de visage.** ElevenLabs : max 4 sons (whoosh,
  impact grave, riser, pop d'interface), réutilisés.
- Fin : logo robot en signature (petit, sombre/monochrome, jamais grand au centre, aucun rebond), « Commente DEVIS »,
  elzak.ch, @zachary.cmj, Sion, Valais.
- 1080x1920, **60 i/s**, CRF 16–18. Jamais 540x960.
- Zones de sécurité Instagram : rien d'important dans les 12 % du haut (230 px) ni les 20 % du bas (384 px).
- Méthode : storyboard validé → 4 styleframes validées → animatic → corrections scène par scène → QA image par image.

## Analyse de la V1 (rendu image par image) — ce qui fait amateur
1. **Fond pastel clair** (#FBFAFC + halos lavande/pêche flous) : fait template, aucune profondeur.
2. **Icônes bonbon** (carrés colorés vert/bleu/orange/rose) : jouet, pas outil pro.
3. **Texte petit au centre** : 86 px sur 1080 de large, ~40 % de la largeur ; perdu dans le vide.
4. **Écrans factices illisibles** : fenêtres sombres de ~600 px avec des champs en 20–25 px, illisibles sur téléphone.
5. **Transitions floues avec texte coupé** : à 5,0 s « Connectez tout à un logiciel ELZAK » passe à travers la
   fenêtre floutée (texte superposé, coupé).
6. **Frappe lettre par lettre** (champs d'automatisation, « Connexion… », la phrase qui défile) : lent et coupé
   (« ce mes clien| », « nning »).
7. **Rythme lent** : 20 s, scènes de 2–4 s, vides entre 11 et 14,5 s (un halo et 2 mots).
8. **Aucune caméra** : plans fixes, seuls les objets bougent.
9. **Aucun appel à l'action** : fin = logo + « ELZAK.CH ».
10. **Logo traité en mascotte** : grand au centre à 16 s, avec rebond.
11. **Trop de couleurs** : violet, magenta, orange, vert, pêche — aucune hiérarchie.
12. Calée sur une musique tierce (Drake) qu'on ne peut pas intégrer.

## Analyse de la référence motion (kreatively.ke, 22 s, 720x720)
(Les captures annoncées n'étaient pas jointes : analyse faite sur la vidéo de référence déjà envoyée.)
- **Hook (0–2,5 s)** : tache liquide rouge qui balaie l'écran, « Stop Using » mot par mot, « Different Applications! »
  sur 2 lignes, une traînée de lumière bleue traverse. Problème posé en 2 s.
- **Le problème montré (2,5–4,3 s)** : 5 icônes en pile 3D qui surgissent, puis deviennent une liste de 5 pilules ;
  un curseur clique la flèche. Le problème devient objet.
- **Le tournant (4,3–5,7 s)** : « Connect AI to … » apparaît par mise au point (flou → net), curseur.
- **Moment produit (5,7–15,7 s)** : une fenêtre sombre, la caméra plonge dedans (perspective 3D, profondeur de champ),
  clic → dissolution en pixels → toast ; champs remplis ; balayage à rayures diagonales ; « Connecting… » ; pilule
  qui relie deux logos ; phrase tapée qui défile ; timeline où le curseur dépose un bloc.
- **CTA / fin (16–22 s)** : logo, avatar, carte finale sombre avec logo à anneau dégradé + @compte.
- **Langage motion à retenir** : chaque transition est portée par un objet (tache, traînée, pixels, rayures), caméra 3D
  qui plonge dans l'UI, mise au point flou→net, curseur qui agit, un temps fort toutes les ~0,9 s calé sur le son.
- **À ne pas reprendre** : fond clair, texte en 40 px, durée 22 s, logos de marques, textes, avatar.

## Nouvelle direction V2
- **Monde** : nuit d'atelier. Fond #07070A, grain léger fixe (2 %), profondeur par plans (UI net au premier plan,
  copies sombres floues en arrière-plan qui dérivent plus lentement). Lumière unique venant du haut.
- **Accent unique** violet ELZAK #5B4BF0 (≤ 10 % de l'image) ; tout le reste blanc #F4F4F6 et gris.
- **Typo** : Hanken Grotesk 600 pour les phrases (140–600 px), Inter 500 pour l'UI (32–44 px). Casse de phrase.
- **Mouvement « Premium »** : entrées rapides qui se posent longuement (ease-out expo), sorties accélérées, zéro rebond,
  caméra toujours en mouvement lent.
- **Transitions portées** : le « 6 » éclate en 6 fenêtres ; les fenêtres se replient en un seul écran (morphing) ;
  l'écran se rétracte en carte de fin.
- Storyboard détaillé : voir la section ci-dessous (à valider).

## Storyboard V2 (VALIDÉ le 15.12.2026)
Précisions validées : violet seul accent ; robot petit monochrome en haut à gauche à côté de « ELZAK » ;
« Données d'exemple » lisible sur téléphone (≥ 32 px) et compteurs/notifications marqués « exemple » ;
à la fin, « PME du Valais et de Suisse romande » sous elzak.ch.
Durée 13,5 s = 810 images à 60 i/s. W = whoosh, I = impact grave, R = riser, P = pop.
| # | Temps | Image | Son |
|---|---|---|---|
| 1 Hook | 0,00–2,00 | Image 0 déjà en mouvement. « Tu jongles » (190 px) monte d'un masque, « entre » à 0,35, « 6 » géant (620 px, violet) à 0,60, « applications. » à 0,85. Caméra pousse lentement. | I 0,90 (phrase lisible), W 1,75 |
| 2 Chaos | 2,00–4,40 | Le « 6 » éclate en 6 fenêtres d'outils (Tableur, E-mails, Agenda, Devis, Factures, Notes), gris/blanc, icônes au trait. Elles s'empilent, se chevauchent, débordent du cadre ; badges qui grimpent ; « M. Keller (exemple) » répété dans 4 fenêtres. Caméra pousse ×1,5 avec légère rotation 3D. « Et tu recopies tout. » (150 px) à 3,30. | P ×6 discrets 2,0–2,7, I 3,45, W 4,15 |
| 3 Morphing | 4,40–5,40 | Les fenêtres sont aspirées au centre, leurs cadres se fondent en un seul grand rectangle. « Un seul logiciel. » géant dedans. | I 5,25 |
| 4a Produit | 5,40–7,40 | La phrase se réduit en titre de l'écran ELZAK (960 px de large, ~80 % de la zone utile). Barre latérale, liste de devis (texte 36–40 px), mention « Données d'exemple ». Le curseur va sur « Devis n° 0412 · M. Keller », la caméra le suit ; clic à 7,00 → « ✓ Accepté » violet. | P 7,00 |
| 4b Compteurs | 7,40–8,40 | 3 compteurs nets (chiffres entiers) : Devis acceptés, Factures envoyées, Relances automatiques (exemple). | P 8,20 |
| 4c Cascade | 8,40–9,40 | 4 notifications tombent en cascade (facture envoyée, planning mis à jour, relance envoyée, client ajouté). | P ×4 |
| 4d Phrase | 9,40–10,00 | L'écran recule et s'incline (≤ 12°), « Ça tourne tout seul. » (140 px) devant. | I 9,55, W 9,85 |
| 5 Montée | 10,00–11,20 | L'écran se rétracte en profondeur ; la tension monte ; 10,9–11,2 presque immobile, presque silence. | R 9,95–10,95, silence |
| 6 Fin | 11,20–13,50 | « Commente » + « DEVIS » (260 px, violet) lisibles à 11,20 pile ; puis elzak.ch, @zachary.cmj, Sion, Valais ; robot monochrome petit en signature en haut à gauche avec « ELZAK ». Dérive lente, aucun effet après le hit. | HIT 11,20 |

---

# Projet en cours : « Choisis ton outil » — adaptation ELZAK de la pub Glovo (kreatively.ke)

Référence : `references/reference-kreatively.mp4` (hors git, vidéo d'un tiers) — 1080x608 (16:9 !), 30 i/s, 18,8 s.
Analyses : `work/glovo/ana/` (hors git). Notre version : 9:16 1080x1920, 60 i/s, 17,5 s = 1050 images, mêmes timings.
La pub s'arrête à 14,0 s ; 14,0–14,8 = « made by » du créateur ; 14,8+ = sa carte Instagram (hit à 15,18 s).

## Analyse du son de la référence
- Piste = **voix off anglaise** (« Introducing Glovo… order anything », 0,0–14,3 s) + lit musical (~108 BPM) + bruitages.
  On ne reprend ni la voix, ni la musique, ni leurs fichiers : seulement les **instants** des bruitages, rejoués avec nos
  4 sons ElevenLabs.
- La voix masque l'analyse par attaques seules → méthode : (1) attaques et bandes de fréquence (librosa), (2) transitoires
  au-dessus de 14 kHz (la voix/musique est coupée vers 14 kHz par la compression, les bruitages ajoutés dépassent),
  (3) énergie de mouvement image par image de la vidéo. Un bruitage = un pic sonore qui tombe sur un événement visuel.
- Grands repères : impact grave le plus fort de la pub à 1,16 s (logo) ; whoosh le plus fort à 7,30 s (rayures) ;
  vrai silence 14,85–15,15 s ; hit final 15,18 s (le plus fort de toute la piste).

## Carte des temps (référence = notre version, à l'image près, 60 i/s)
W = whoosh · I = impact grave · R = riser · P = pop (gain faible si « p »)
| t (s) | image | son | ce qui se passe dans la référence |
|---|---|---|---|
| 0,11 · 0,27 · 0,43 · 0,56 | 7 · 16 · 26 · 33 | p ×4 | « Introducing » : lettres qui apparaissent dans le désordre |
| 0,95 | 57 | W | « Introducing » sort en flou de mouvement horizontal |
| 1,16 | 70 | I | le carré du logo apparaît d'un coup |
| 1,39 | 83 | p | onde lumineuse autour du logo |
| 1,60 | 96 | P | le pictogramme du logo « claque » |
| 1,85 | 111 | W court | le nom sort de derrière le logo (flou) |
| 2,08 | 125 | p | le logo complet se pose |
| 2,55 | 153 | W | le logo s'étire en barre de recherche |
| 2,66 · 2,80 | 160 · 168 | p ×2 | les icônes apparaissent autour |
| 2,97 | 178 | W | coupe : gros plan dans la barre |
| 3,15 · 3,42 · 3,57 | 189 · 205 · 214 | p ×3 | frappe dans la barre |
| 3,72 | 223 | P | le curseur clique la loupe |
| 4,12 | 247 | I | retour plan large, phrase complète |
| 4,63 | 278 | W fort | la barre se replie en carte |
| 5,00 · 5,13 · 5,23 · 5,39 | 300 · 308 · 314 · 323 | p ×4 | la liste se remplit ligne par ligne |
| 5,90 · 6,07 · 6,17 | 354 · 364 · 370 | P ×3 | la sélection descend d'une ligne à chaque fois |
| 6,35 | 381 | I | coupe : carte en gros plan inclinée + texte à gauche |
| 6,60 · 7,00 | 396 · 420 | p ×2 | mots du texte de gauche |
| 7,30 | 438 | W très fort | balayage de rayures diagonales |
| 7,60 · 7,95 | 456 · 477 | P ×2 | la carte panier apparaît puis devient nette |
| 8,55 | 513 | P | clic sur le bouton |
| 8,70 · 8,77 | 522 · 526 | W + I | éclats sombres qui passent devant la caméra |
| 8,95 | 537 | W | tout se replie |
| 9,15 · 9,22 · 9,31 | 549 · 553 · 559 | P ×3 | les épingles tombent |
| 9,67 · 9,92 · 10,17 · 10,34 | 580 · 595 · 610 · 620 | p ×4 | frappe de l'adresse |
| 10,25 · 10,52 | 615 · 631 | P ×2 | les épingles changent de couleur |
| 10,85 | 651 | W | épingles et barre disparaissent |
| 11,13 | 668 | I | carte + grand texte (la caméra recule) |
| 11,99 | 719 | P | le texte se pose |
| 12,40 | 744 | W | fondu vers le logo final |
| 12,66 | 760 | P | le pictogramme du logo final claque |
| 13,95 → 14,80 | 837 → 888 | R | (réf. : « made by ») → chez nous : montée vers la fin |
| 14,80 → 15,18 | 888 → 911 | silence | vrai silence dans la référence |
| 15,18 | 911 | I fort (hit) | carte de fin (chez nous : « Commente DEVIS ») |

## Scènes de la référence et mouvement exact (30 i/s, observé image par image)
1. **0,00–1,07 Introducing** — texte centré, lettres en ordre aléatoire avec flou (0,1–0,5), légère poussée (+5 %),
   sortie 0,85–1,07 : flou de mouvement horizontal + agrandissement ×1,6 + disparition. Halo jaune en bas qui respire.
2. **1,10–2,45 Logo qui se construit** — carré arrondi plein en 2 images (1,10), pictogramme 1,20, onde 1,30–1,45,
   « claque » du picto 1,5–1,6, nom qui glisse de derrière le logo avec flou 1,70–2,00, le groupe se recentre, pose 2,2.
3. **2,45–4,60 Barre de recherche** — le logo s'étire ×3 en largeur (flou) et devient une barre sombre (2,5–2,6), elle
   s'allonge, icônes illustrées qui surgissent (2,6–2,8), frappe ; 2,97 coupe sur gros plan ×3,5 qui suit le texte
   (panoramique flou) ; curseur main 3,7, clic loupe ; 4,03 retour large, halo jaune, icônes qui flottent.
4. **4,60–7,10 Liste des magasins** — barre + icônes aspirées en une carte sombre (flou fort, 4,6–4,75), grand disque
   jaune derrière ; titre + 5 lignes qui arrivent une par une (0,1 s d'écart) ; bouton jaune ; la sélection descend
   (~0,2 s par ligne) ; 6,27 coupe : carte géante inclinée en 3D à droite, texte à gauche mot par mot, défilement vertical.
5. **7,10–8,95 Panier** — rayures diagonales noires en flou de mouvement (7,1–7,35), carte floue dans un disque, mise
   au point 7,5–7,9, curseur et clic sur le bouton 8,55, éclats sombres au premier plan 8,4–8,95.
6. **8,95–10,85 Adresse** — épingles qui tombent avec flou (9,0–9,2), barre d'adresse qui s'ouvre du centre (9,2–9,4),
   frappe 9,9–10,7, épingles rouge → orange → jaune, tout rétrécit et disparaît 10,7–10,85.
7. **10,85–12,35 Carte** — carte avec trajet, texte géant, la caméra recule en continu ×3,5 → ×1 (flou de mouvement),
   mot accentué, petites cartes « 12 min », fondu blanc 12,0–12,35.
8. **12,35–13,95 Logo final** — nom géant flou qui rétrécit et devient net (12,4–12,6), picto qui claque 12,65, tenue.
9. **13,95–18,8 Créateur** — « made by », coupes, carte Instagram, hit 15,18 (non repris : remplacé par notre fin).

## Storyboard ELZAK (VALIDÉ le 15.12.2026, avec la carte des temps)
Décisions de Zachary : frappe lettre par lettre GARDÉE ici (gros plan, phrases courtes, vitesse naturelle ;
l'interdiction valait pour Connect V2 seulement). Devis SANS AUCUN PRIX : prestations seules + « Données d'exemple ».
Monde : fond #07070A + grain léger, un seul accent violet #5B4BF0, typo Hanken Grotesk énorme, icônes au trait gris/blanc.
| # | Temps | ELZAK |
|---|---|---|
| 1 | 0,00–1,07 | « Voici » géant (≈ 300 px), lettres dans le désordre, sortie en flou horizontal |
| 2 | 1,10–2,45 | Logo robot monochrome : tuile sombre (I 1,16), robot tracé, onde violette discrète, antenne qui s'allume violet (P 1,60), « ELZAK » glisse de derrière. Signature (robot 170 px), jamais mascotte |
| 3 | 2,45–4,60 | Le logo s'étire en barre : « De quoi ton entreprise a besoin ? » ; icônes métier au trait autour (site, clients, factures, planning, automatisation, agent IA) ; gros plan 2,97 ; clic 3,72 ; plan large 4,12 |
| 4 | 4,60–7,10 | Carte « Choisis ton outil » : Site web, Logiciel sur mesure, CRM, Automatisation, Agent IA ; sélection violette qui descend ; 6,35 carte inclinée + « Sur mesure, conçu à Sion » mot par mot |
| 5 | 7,10–8,95 | Rayures ; carte « Votre devis ELZAK » + « Données d'exemple » (32 px) ; clic « Demander mon devis » 8,55 ; éclats sombres |
| 6 | 8,95–10,85 | Épingles qui tombent ; « Où est ton entreprise ? » → « Sion, Valais » ; épingles grises → violettes |
| 7 | 10,85–12,35 | Carte stylisée de Suisse romande (Léman, Rhône, Genève → Sion), trajet violet, « Pour les PME du Valais et de Suisse romande » géant, la caméra recule |
| 8 | 12,35–13,95 | Logo ELZAK (robot + nom) : flou géant → net, antenne violette 12,66 |
| 9 | 13,95–14,80 | Le logo glisse en signature en haut à gauche ; riser |
| 10 | 14,80–15,18 | Presque immobile, silence |
| 11 | 15,18–17,50 | HIT : « Commente DEVIS », puis elzak.ch, PME du Valais et de Suisse romande, @zachary.cmj · Sion, Valais |

## Styleframes « Choisis ton outil »
- **V1 (fond noir, `outil/Styleframes.tsx`, stills O-SF*) : REFUSÉES** (« motion mal fait, pas designer » : noir vide,
  cartes petites et plates, icônes minuscules, lueur violette amateur, carte illisible).
- **Nouvelle direction imposée** : lumière de la référence. Fond blanc #FDFBFC, objets à 85–90 % de la largeur,
  perspective légère, ombres douces en couches, matière (verre, carte premium), typo énorme, icônes grandes à
  plusieurs profondeurs avec flou réaliste, aucune lueur ni effet absent de la référence. Violet = accent, robot = signature.
- Méthode : image de référence extraite par scène (`work/glovo/ref-frames/`, hors git), comparaison côte à côte
  (`work/glovo/comparaison/`, hors git), écarts notés ici et corrigés avant envoi.
- **V2 (`outil/Styleframes2.tsx`, stills O2-SF*, images `work/glovo/styleframes-v2/`)** — écart restant / corrigé :
  1. Logo (réf. 2,25 s) : tuile anthracite brillante + robot blanc, antenne violette, ELZAK encre, bloc = 82 % de la
     largeur. Corrigé : plus de halo ni d'anneau. Écart : la réf. a un logo couleur ; le nôtre reste sombre (règle Zachary).
  2. Barre (réf. 4,30 s) : barre anthracite 980 px (91 %), lavis lavande très pâle (transposition du lavis jaune de la
     réf.), 6 icônes-objets 3D (176–320 px), 2 floutées (profondeur). Écart : la réf. a des illustrations couleur ;
     nous avons des tuiles blanches au trait (pas d'illustrations d'un tiers, accent unique).
  3. Liste (réf. 5,95 s) : carte sombre 940 px (87 %) comme la réf., disque pâle derrière, logos sur tuiles blanches,
     texte 56 px, ligne choisie violette, perspective −5°/4°. Écart : titre blanc (le violet sur sombre se lit mal).
  4. Devis (réf. 8,55 s) : carte verre clair 950 px, lignes blanches, vignettes anthracite, aucun prix, « Données
     d'exemple » 34 px, curseur sur le bouton. Corrigé : éclats sombres d'abord nets (flou coupé par clip-path) →
     flou appliqué après découpe + copies décalées = flou de mouvement comme la réf.
  5. Carte (réf. 11,70 s) : vraie carte claire (terre, Léman bleu-gris, Rhône, routes blanches), trajet violet épais
     Genève → Lausanne → Montreux → Martigny → Sion, étiquette « Sion, Valais » en carte blanche (comme « 12 min »),
     texte 128 px. Corrigé : un aplat « montagnes » à bord dur faisait tache → retiré. Écart : moins de détail qu'une
     vraie carte (pas de noms de quartiers, pas de relief).
  6. Fin : fond blanc, signature robot encre en haut à gauche, « Commente » 168 px, « DEVIS » 350 px violet plein.
     Écart : la carte finale de la réf. est gris foncé (carte du créateur) ; on garde le blanc de la pub (12,90 s).

- **V2 refusée** (« tout est redessiné, donc tout fait copie »). Exigence V3 : vrais assets (vraie carte OSM/CARTO avec
  attribution, vraie barre type Google/iOS avec suggestions, vraies captures elzak.ch, vrai devis type PDF, vraies photos
  libres de droits), niveau Apple / Linear / Raycast / Arc / Stripe. Ordre imposé : **test de mouvement 3 s d'abord**,
  puis styleframes V3 (source de chaque asset notée), animatic, QA, final.
- **Test de mouvement** (`outil/TestBarre.tsx`, comp O-Test-Barre, réf. 2,00 → 5,00 s, 180 images) : logo → barre (W 2,55),
  captures réelles qui surgissent (p 2,66 / 2,80), gros plan caméra ×1,9 qui suit la frappe (W 2,97, p 3,15/3,42/3,57),
  clic (P 3,72), retour large + suggestions qui descendent posées sur I 4,12, la barre se replie en « Choisis ton outil »
  (W 4,63). Flou de mouvement réel : @remotion/motion-blur (CameraMotionBlur, 10 échantillons, 180°).
  Son : `work/glovo/sfx/mix_test_barre.py` → `public/outil/test-barre.wav` (4 sons ElevenLabs de Connect V2 réutilisés).
- **Assets réels utilisés** : captures Playwright 1440x900 @2x du site public elzak.ch, faites le 15.12.2026
  (`public/outil/captures/` : accueil, /super-agent, /devis, réalisations crm-garage [données fictives indiquées sur la
  page], nordlys, agrumi, verge, pouterby). Bruts : `work/glovo/elzak-site/` (hors git).

- **Verdict test de mouvement : VALIDÉ** (easing, caméra, flou, sons). Décisions : on garde ses vraies captures, la
  règle « pas de logos tiers » reste ; frappe trop rapide → phrase plus courte à frapper (proposition de Zachary :
  « Un site ? Un CRM ? Un agent IA ? »). Agrumi / Verge / Pouterby / Nordlys : réponse non tranchée dans son message
  (gabarit laissé tel quel) → par prudence marqués « exemple » / « démo ».
- **Styleframes V3 (vrais assets)** — `outil/Styleframes3.tsx` + `outil/CarteOSM.tsx`, stills O3-SF*, images
  `work/glovo/styleframes-v3/`, comparaisons `work/glovo/comparaison-v3/` (hors git). Assets et sources :
  1. Logo : dessin réel du robot d'elzak.ch (SVG du site, data-URI de l'en-tête ; même tracé) en version monochrome
     (règle signature sombre). Le logo du site est en dégradé bleu/violet/rose : non utilisé en couleur.
  2. Barre : barre type recherche Google/iOS (blanche, ombre 0 1px 6px, curseur, suggestions). Autour, vraies captures
     Playwright 15.12.2026 : elzak.ch (accueil), /super-agent, /devis, démo CRM garage, captures produit du site
     /captures/sa-supervision-1200.webp et sa-taches-1200.webp (marquées « démo » ; le site les indique « Prototype de
     démonstration, données fictives »).
  3. Liste : chaque ligne = vraie capture de la page de service correspondante d'elzak.ch (/creation-site-internet,
     /outils-sur-mesure-entreprise, /crm-sur-mesure, /automatisation-entreprise, /assistant-ia-entreprise) + son URL réelle.
  4. Devis : document A4 type PDF (en-tête ELZAK, Sion, elzak.ch, support@elzak.ch — coordonnées publiques du site),
     3 prestations formulées d'après les pages de services, AUCUN prix, tampon « DONNÉES D'EXEMPLE », « N° exemple ·
     Client : ton entreprise », « Réponse sous 24 heures en semaine » (phrase du site).
  5. Carte : vraies données OpenStreetMap (© OpenStreetMap contributors, ODbL) lues sur le miroir officiel Overture Maps
     (s3 overturemaps-us-west-2, release 2026-11-18.0, lecture pyarrow) : 38 325 tronçons de routes, 4 037 surfaces /
     cours d'eau, 24 localités. Trajet = plus court chemin réel sur le réseau autoroutier (networkx) Genève → Lausanne →
     Montreux → Martigny → Sion. Rendu vectoriel maison style clair (tuiles OSM/CARTO bloquées par le réseau ; CARTO
     demande en plus une licence pour l'usage commercial). Scripts : `work/glovo/osm/extrait3.py`, `construit_carte.py`
     → `studio/public/outil/carte.json`. Attribution affichée dans l'image.
  6. Fin : identique à la V2 (aucun asset externe).
  Photos libres de droits : aucune scène n'en demande pour l'instant (tout est capture réelle ou donnée réelle).
  Écarts restants vs référence : vignettes de la liste petites (196 px) et toutes violettes (pages du site dans la même
  charte) ; la carte n'a pas de couverture du sol (forêts, relief) comme Google Maps ; la fin reste typographique.

---

# Projet en cours : « Crayon » (16.12.2026) — idée de la pub « pencil / needle » (compte « nothing… » sur Instagram)
Référence : `work/crayon/ana/ref.mp4` (hors git, capture d'écran d'un reel tiers, 592x1280, 18,5 s).
- Déroulé réf. : main qui lâche un crayon au-dessus d'une seringue (titre « OBJECT ») ; macro très lente : pointe du
  crayon qui descend vers la pointe de l'aiguille, « 1 frame to impact », jamais de contact (≈ 0,5–9 s) ; « You just
  watched a pencil for 8 seconds… and you're still watching for 11.7 seconds » ; éclatement en éclats ; « Now imagine
  that was your product » ; téléphone ; « We make motion design people can't scroll past ».
- Voix réf. (anglaise) non reprise. Voix voulue = celle de Dev-Cherche (Anna P eleven_v3, stability 0.5, sim 0.8,
  tags, chaîne pub, atempo 1.1 dans la copie d'écoute ; `elzak-voice-studio/productions/dev_cherche`).
- Zachary : reprendre seulement l'IDÉE + le plan crayon/aiguille ; animations entièrement nouvelles, meilleures possibles.
- Source du plan crayon/aiguille : introuvable (recherches web 16.12.2026) ; le plan macro paraît être un rendu 3D du
  créateur → pas réutilisable sans son accord. Proposition : le recréer nous-mêmes en 3D réaliste (Blender).
  EN ATTENTE des décisions de Zachary (texte, recréation du plan).

---

# ELZAK MOTION STUDIO (installé le 17.12.2026) — environnement de production pour toutes les futures vidéos
Dossier `ELZAK-MOTION-STUDIO/` : lire `ELZAK-MOTION-STUDIO/CLAUDE.md` avant toute nouvelle production (architecture, commandes,
flux référence → vidéo, 9 skills `elzak-*`). Guide : `ELZAK-MOTION-STUDIO/ELZAK-MOTION-STUDIO-USER-GUIDE.md`.

# Journal de bord
- **15.12.2026** — Connect V1 livrée (20 s, son de la référence). Zachary demande une V2 niveau studio.
  Installation : skills Remotion officielles, cinetic, motion-design (LottieFiles), GSAP, plugin remotion@remotion.
  ElevenLabs joignable via le proxy (HTTP 200). Analyse V1 + référence écrites ci-dessus. Storyboard V2 proposé.
  Prochaine étape : validation du storyboard, puis 4 styleframes (hook, chaos, écran produit, fin).
- **15.12.2026 (2)** — Storyboard validé. Styleframes faites : `studio/src/connect2/{ui,Styleframes,register}.tsx`
  (Stills C2-SF1…4), images dans `work/connect2/styleframes/`. Autocritique : chaos v1 refaite (phrase posée sur du
  texte fantôme = effet « brouillard ») → phrase en haut sur le noir, chaos qui déborde en dessous ; 6 recadré ; pointeur
  sur « Accepté » ; écran produit incliné légèrement. EN ATTENTE du verdict de Zachary (« je la posterais telle quelle ? »).
  Après validation seulement : animatic 60 i/s, 4 sons ElevenLabs, QA image par image, rendu final CRF 16–18.
- **15.12.2026 (3)** — **Verdict de Zachary : les 4 styleframes sont VALIDÉES** (« je valide les 4 styleframes »).
  Feu vert : animatic complète, 4 sons ElevenLabs, QA image par image, rendu final 1080x1920 60 i/s CRF 16–18.
  Livrables demandés : MP4 final, couverture JPG, description Instagram + hashtags locaux + 1er commentaire à épingler,
  rapport QA.
- **15.12.2026 (4)** — Animatic → final livré : `studio/src/connect2/Film.tsx` (comps ConnectV2 / ConnectV2-Muet, 60 i/s,
  810 images). Sons : 4 ElevenLabs (`work/connect2/sfx/sfx_*.wav`, flux pcm_48000 = stéréo !), mix par
  `work/connect2/sfx/mix.py` → `studio/public/connect2/mix.wav`. QA (`work/connect2/qa_final.py`) conforme : 0 écrêtage,
  impacts à 0,06 image près, 0 image figée, zones de sécurité OK. Livrables dans `work/connect2/final/` : MP4 CRF 17,
  couverture JPG, description Instagram + 1er commentaire, rapport QA. EN ATTENTE du retour de Zachary.
- **15.12.2026 (5)** — Nouveau projet « Choisis ton outil » (adaptation pub Glovo / kreatively.ke). Analyse son
  (voix off + musique + bruitages ; méthode >14 kHz + mouvement image par image) et analyse image par image faites ;
  carte des temps + storyboard proposés ci-dessus. EN ATTENTE de validation. Connect V2 : livré, retour de Zachary attendu.
- **15.12.2026 (6)** — **Verdict : storyboard + carte des temps VALIDÉS.** Frappe gardée, devis sans prix.
  Styleframes demandées (logo, barre, liste, devis, carte, fin) : code `studio/src/outil/`, images `work/glovo/styleframes/`.

- **15.12.2026 (7)** — **Styleframes V1 REFUSÉES** (fond noir = « motion mal fait »). Nouvelle direction : lumière de
  la référence. Styleframes V2 faites (O2-SF1…6), comparées côte à côte à la référence, écarts notés ci-dessus.
  Animatic INTERDITE tant que les 6 ne sont pas validées. EN ATTENTE du verdict.

- **15.12.2026 (8)** — V2 refusée → V3 avec vrais assets. Test de mouvement 3 s livré
  (`work/glovo/test-mouvement/`). EN ATTENTE du verdict sur le mouvement avant les styleframes V3.

- **15.12.2026 (9)** — Test de mouvement VALIDÉ. Styleframes V3 (vrais assets) faites et envoyées côte à côte.
  EN ATTENTE du verdict sur les 6 avant toute animation.

- **15.12.2026 (10)** — **Frappe VALIDÉE** : « De quoi ton entreprise a besoin ? » en texte gris (placeholder) dans la
  barre vide, puis frappe de « Un CRM ? » seulement, à vitesse humaine. Agrumi / Verge / Pouterby / Nordlys : marquage
  « exemple » gardé. Verdict sur les 6 styleframes V3 : message reçu avec le gabarit non rempli → question reposée,
  animatic NON lancée.

- **15.12.2026 (11)** — **Styleframes V3 VALIDÉES** (« Je valide les 6 »). Film complet fait : `studio/src/outil/Film.tsx`
  (comps Outil-Film = son + flou de mouvement, Outil-Film-Brouillon = sans), 1050 images à 60 i/s, calé sur la carte des
  temps. Son : `work/glovo/sfx/mix_outil.py` → `studio/public/outil/mix.wav` (53 sons placés, riser 13,95–14,80, silence,
  hit 15,18) + `cues_outil.json`. QA : `work/glovo/qa_outil.py` (dossier qa/ hors git). Livrables : `work/glovo/final/`
  (MP4 CRF 17, couverture, description + 1er commentaire, rapport QA). EN ATTENTE du retour de Zachary.

- **16.12.2026 (12)** — Zachary : « on ne publie pas encore » → 4 améliorations demandées. V2 = nouveaux fichiers
  (V1 intacte) : `outil/Film2.tsx` (comps Outil-Film-V2 / -V2-Brouillon), `outil/Vignettes.tsx`, `outil/CarteOSM2.tsx`.
  1. Texte tapé + bouton + curseur rendus sur un calque SANS flou de mouvement (le flou reste sur caméra et fond),
     arrêt net 3,60–3,64, la caméra s'écarte (×1,06) pour montrer texte + bouton au clic 3,72.
  2. Vignettes : vraie capture recadrée par outil (Agrumi, fiche client démo, plan garage démo, tâches démo, robot
     Super Agent), vrai titre H1 de la page, couleur propre (orange, bleu #3155CE, vert, magenta #C93FD4, violet).
  3. Carte : fond raster `public/outil/fond-carte.jpg` = couverture du sol OSM (Overture base/land, land_use, water :
     forêts, prairies, vignes, bâti, glaciers, roches, cours d'eau) + ombrage du relief (AWS Terrain Tiles z11,
     s3 elevation-tiles-prod). Scripts `work/glovo/osm/extrait4.py`, `dem.py`, `fond_carte.py`.
  4. Fin : logo construit comme au début + 8 vraies captures en orbite (profondeur de champ), rangement sur le riser,
     même silence, hit 15,18.
  Styleframes côte à côte `work/glovo/styleframes-v4/` → **VALIDÉES** (« Je valide »). Rendu final + QA conformes :
  livrables `work/glovo/final-v2/` (MP4 CRF 17, couverture, description, rapport QA). Même mix.wav. EN ATTENTE du retour.

- **16.12.2026 (13)** — V3 demandée : voix Anna P + sous-titres cinétiques, **option A = aucune musique intégrée**
  (« Let Him Cook » ajoutée par Zachary dans Instagram ; départ conseillé 0:18,3 du morceau `studio/public/tech/musique_ref.wav`,
  ses accents tombent à ±0,06 s sur nos impacts 1,16 · 4,12 · 6,35 · 8,77 · 11,13 · 15,18). Voix : `work/glovo/voix/`
  (gen_anna.py, 2 prises par phrase, ≈ 460 caractères ; journal.json). Prises retenues : p1_1 (coupée au silence entre
  « Voici » et « Elzak »), p2_2, p3c_1, p4_2, p5_2, p6_2. Raccourcis : « Un logiciel pensé pour toi. » ; « Choisis ton outil,
  on le construit. » (« sur mesure » retiré : débordait de 0,1 s). Aucune accélération. Code : `outil/Film3.tsx`
  (comps Outil-Film-V3 / -V3-Brouillon), mix `work/glovo/sfx/mix_outil_voix.py` → `public/outil/mix_voix.wav` (−14,2 LUFS,
  −1,2 dBTP) + `voix/voix_mots.json`. Test 5 s : `work/glovo/test-v3/`. EN ATTENTE de validation avant le rendu complet.

- **16.12.2026 (14)** — Zachary : « mets la même voix que les dernières vidéos ». Voix refaite comme Dev-Cherche / Impact /
  Tech : Anna P sur **eleven_v3** (stability 0.5, similarity 0.8, indications [excited] [curious] [confident] [warm]),
  texte entier d'un souffle (`voix/gen_anna_v3.py`, 2 prises ; prise 1 retenue), puis la même chaîne « pub » ffmpeg
  (highpass 80, EQ −2 dB 200 Hz / +2,5 dB 3,5 kHz / +2 dB 11 kHz, compresseur 3:1, loudnorm) → `v3_prise_1_traitee.wav`,
  SANS atempo (pas d'accélération). Phrase 5 regénérée seule ×2 (`gen_anna_v3_p5.py`, non retenue : plus longue).
  Mix `sfx/mix_outil_voix2.py` → `public/outil/mix_voix2.wav` (−14,1 LUFS, −1,2 dBTP). Film3 recalé sur ces mots.
  Test : `test-v3/ELZAK-outil-V3-test-5s-voix2.mp4`. EN ATTENTE de validation.

- **16.12.2026 (15)** — Zachary : voix « trop séquencée », veut le rendu fluide de Dev-Cherche + musique. Voix posée
  D'UN SEUL BLOC (prise v3_prise_1 traitée, décalage +0,15 s, seule coupe avant « Commente devis » à 15,26 s), sous-titres
  recalés (`voix/voix_mots3.json`). Mix `sfx/mix_outil_voix3.py` → `public/outil/mix_voix3.wav` (−14,1 LUFS) + aperçu
  `mix_voix3_musique.wav` (Let Him Cook dès 0:18,3, −24 LUFS, ducking, coupée dans le silence ; HORS git, contrôle seulement).
  Comps Outil-Film-V3 / -V3-Musique. Rendu complet + QA (`qa_voix_v3.py` : texte complet, écart médian +0,09 s) → livrables
  `work/glovo/final-v3/` (MP4 sans musique, couverture, description avec réglage musique, rapport) + APERCU avec musique
  (hors git). EN ATTENTE du retour.

- **16.12.2026 (16)** — **« Choisis ton outil » ABANDONNÉ par Zachary** (« celle-là elle est nulle »). Fichiers conservés,
  ne plus y travailler. Nouvelle vidéo à venir : attendre son brief.

- **16.12.2026 (17)** — « Crayon » : texte validé (« T'as attendu huit secondes… pour un crayon qui n'existe pas. On l'a créé
  de zéro. Imagine ce qu'on peut créer pour ton entreprise. Un site… Un logiciel… Des tâches… Un assistant IA… Elzak. Sion.
  Commente devis. ») ; durée ~29 s acceptée par Zachary. Plan macro 3D fait par nous : `blender/crayon/scene.py` (Blender 4.2
  Cycles, 15 i/s interpolé à 60 ; mode fil de fer) → `public/crayon/beaute.mp4`, `fil.mp4`. Voix : `work/crayon/voix/` (recette
  Dev-Cherche, prise 2, atempo 1.1, posée à 6,6 s). Mix `work/crayon/sfx/mix.py` → `public/crayon/mix.wav` (−14 LUFS, sans
  musique). Film `studio/src/crayon/Film.tsx` (comps Crayon-Film / Crayon-Brouillon). Livré : `work/crayon/final/`. EN ATTENTE
  du retour.

- **16.12.2026 (18)** — Nouveau projet « Connais » (adaptation de la pub Burger King de kreatively.ke, musique « Body »
  ajoutée par Zachary dans Instagram, jamais intégrée). Dialogue en bulles → barre elzak.ch → carrousel → devis sans prix →
  pilule → téléphone → slogan → logo → « Commente DEVIS ». V1 (`connais/Film.tsx`, captures fixes) refusée avant rendu.
  V2 = option C : cartes animées explicatives (`connais/Cartes2.tsx`, 5 services, données « exemple ») + vrai enregistrement
  mobile d'elzak.ch dans le téléphone (`work/bk/site/enregistre.cjs` → `public/connais/site.mp4`). `connais/Film2.tsx`
  (comps Connais2-Film / Connais2-Brouillon), 21,1 s à 60 i/s. Son `work/bk/sfx/mix2.py` → `public/connais/mix2.wav`
  (+ aperçu `mix2_musique.wav` hors git). Livrables `work/bk/final/` (MP4 CRF 17, couverture, APERCU avec musique).
  EN ATTENTE du retour.

- **16.12.2026 (19)** — Connais V2 : « c'est bien » mais (1) site à montrer sur ORDINATEUR, (2) temps de lire les messages.
  V3 = `connais/Film3.tsx` (comps Connais3-Film / -Brouillon), 24,8 s : bulles tenues 3,2 / 2,2 / 1,3 s, ordinateur portable
  avec vrai enregistrement 1440x900 d'elzak.ch (`work/bk/site/enregistre_bureau.cjs` → `public/connais/site_bureau.mp4`, 3 s).
  Son `work/bk/sfx/mix3.py` → `public/connais/mix3.wav`. Livré `work/bk/final/` (V3 + couverture + APERCU musique hors git).
  EN ATTENTE du retour.

- **16.12.2026 (20)** — Morceau « Body » complet fourni (`work/bk/ana/c48.wav`, hors git ; c48 = b48 − 0,19 s) → aperçus complets.
  Zachary : plus d'entrain, effet « vent » de la réf. (caméra qui pousse, flou de vitesse, jamais de coupe), liquid glass.
  V4 = `connais/Film4.tsx` (comps Connais4-Film / -Brouillon), 23,8 s : 6 bulles courtes portées par le vent (composant `Vent` =
  flou gaussien directionnel SVG proportionnel à la vitesse), transitions continues carrousel → devis → pilule → ordinateur →
  slogan, verre liquide simulé (dégradés + bord + reflet mobile ; backdrop-filter retiré car il raye sous le flou).
  Son `work/bk/sfx/mix4.py` → `public/connais/mix4.wav`. Livré `work/bk/final/` (V4 + couverture + APERCU). EN ATTENTE du retour.

- **17.12.2026 (21)** — Installation d'ELZAK Motion Studio (≈ 8 min, 6/6 tests) : voir `ELZAK-MOTION-STUDIO/documentation/RAPPORT-INSTALLATION.md`.
  Aucune vidéo produite. EN ATTENTE de la référence Instagram de Zachary.

# Autres projets en attente (rappel)
- Impact V6 (`studio/src/impact/Film6.tsx`) : verdict de Zachary + choix musique A/B en attente.
- Rendus finaux en attente : Dev-Cherche (sans musique), Tech V6, « Je ne code pas » V4, Régies.
- Description Instagram demandée (Connect ou Impact ?) : question posée, sans réponse.

- **17.12.2026 (22)** — Nouveau projet « dev-zachary » (adaptation du reel « motion designer qui se lance un défi »).
  Réponses de Zachary : défi = un logiciel qui abat le travail mensuel d'un employé (≈ 180 h, calcul 42 h/sem.), « pas
  d'audience », voix IA masculine, Instagram + LinkedIn, rap US ajouté par lui dans Instagram (réf. ≈ 136 BPM).
  Analyse + storyboard + texte : `ELZAK-MOTION-STUDIO/projects/dev-zachary/`. EN ATTENTE : validation du texte, choix de
  la voix (Hugo / Gabriel / Guillaume) et accord pour la génération payante.
- **17.12.2026 (23)** — Voix dev-zachary : clonage (ChatterBox) abandonné par Zachary. Voix choisie : **Corentin** (bibliothèque
  ElevenLabs, id IHngRooVccHyPqB4uQkG, jeune, réseaux sociaux), eleven_v3, stability 0.5, similarity 0.8, texte entier d'un bloc
  avec indications de ton. 2 prises : `ELZAK-MOTION-STUDIO/projects/dev-zachary/voix/corentin/` (27,6 s et 32,1 s, texte complet
  vérifié). EN ATTENTE du choix de prise.
- **17.12.2026 (24)** — dev-zachary : Zachary parle lui-même (voix IA abandonnée). Enregistrement téléphone (hors git) nettoyé :
  clics de salive atténués (`voix/zachary/nettoyer.py`), débruitage IA DeepFilterNet3 (gratuit, modèle tiré du dépôt public
  Rikorose/DeepFilterNet), chaîne voix → `voix/zachary/VOIX_zachary_studio_fort.wav` GARDÉ par Zachary (« on peut garder comme ça »).
  Zozotement : non corrigeable par traitement (Voice Changer proposé, non retenu). Phrase « Ce que j'aime le plus » absente.
  Storyboard recalé sur sa voix : `projects/dev-zachary/storyboard_v2.md`. EN ATTENTE : validation + choix de l'appel à l'action.
- **17.12.2026 (25)** — dev-zachary : « CORRECTION CRITIQUE » de Zachary (résultat trop libre). Reconstruction fidèle de la référence : format
  de la réf. gardé (**carré 1080x1080, 30 i/s, 37,7 s**), 15 scènes aux mêmes places / tailles / fonds / mouvements, coupes relevées à l'image
  près. `ELZAK-MOTION-STUDIO/projects/dev-zachary/Film.tsx` (comp DZ-Film), son `son/mix_film.py` (voix de Zachary placée par
  `son/placer_voix.py`, sans musique), comparaison `qa/compare.py`. 6 rendus comparés côte à côte. Rapport : `projects/dev-zachary/RECONSTRUCTION.md`.
  Livrables hors git : `ELZAK-MOTION-STUDIO/renders/dev-zachary/` (MP4 final, COMPARAISON réf | ELZAK, couverture). EN ATTENTE du retour.
- **17.12.2026 (26)** — dev-zachary V2 : Zachary signale des mots manquants → voix replacée phrase entière (coupes dans les silences
  seulement, `son/placer_voix2.py`), vérifiée par transcription (100 % des mots). `Film2.tsx` (comp DZ-Film2), `mix_film2.wav`.
  Livré : `renders/dev-zachary/ELZAK-dev-zachary-carre-V2.mp4`. Musique : rap US ajouté par Zachary dans Instagram (jamais intégré) ;
  propositions faites. EN ATTENTE de son choix.

- **17.12.2026 (27)** — dev-zachary V3 « entraînante » : phrase de la barre de saisie jamais prononcée → scène retirée ; voix
  resserrée (pauses ~0,4 s, `son/placer_voix3.py`), images V2 déformées dans le temps (`warp3.ts`) pour suivre la voix sans temps
  mort. `Film3.tsx` (comp DZ-Film3), 27,7 s, `mix_film3.wav`. QA : 0 image vide, 100 % des mots. Livré :
  `renders/dev-zachary/ELZAK-dev-zachary-carre-V3.mp4`. Musique demandée : « On Your Own » (Lil Tecca), ajoutée par Zachary dans
  Instagram (jamais intégrée). EN ATTENTE du retour (+ fichier audio du passage pour un aperçu calé sur le rythme).
- **17.12.2026 (28)** — dev-zachary : capture d'écran de « On Your Own » (Lil Tecca, ~129 BPM) fournie → `references/dev-zachary/musique/`
  (HORS git). APERÇU de contrôle `son/apercu_musique3.py` → `renders/dev-zachary/APERCU-dev-zachary-V3-musique.mp4` (hors git, jamais
  publié) : morceau dès 0:00 (+0,14 s, coupes sur les temps à 79 ms près), −13 dB, −18 dB + creux 1,5–4 kHz sous la voix, remonte
  sur la fin, fondu 1,6 s ; transcription : tous les mots compréhensibles. Instagram : V3 sans musique + morceau ajouté au début
  (0:00). EN ATTENTE du retour.
- **17.12.2026 (29)** — dev-zachary V4 = V3 + **voix HD** : hybride (mots = vrai enregistrement débruité < 4 kHz, aigus = restauration IA
  gratuite Resemble Enhance > 4 kHz ; l'IA seule déformait 2 passages) + chaîne voix → `voix/zachary/VOIX_zachary_HD.wav`. Comp DZ-Film4,
  `mix_film4.wav`. Livré : `renders/dev-zachary/ELZAK-dev-zachary-carre-V4.mp4` + APERCU musique V4 (hors git) + `AVANT_APRES_HD_11s.wav`.
  Outil installé hors dépôt : `/home/user/voixfix/.venv` (torch CPU, resemble-enhance avec bouchon deepspeed). EN ATTENTE du retour.
- **17.12.2026 (30)** — dev-zachary V5 = voix « clarté » (`voix/zachary/clarte.py` variante d : vrai enregistrement sans débruitage IA +
  aigus restaurés + consonnes +5 dB + « s » +4 dB, sans dé-esseur), mesurée par `evaluer.py` (erreurs de transcription vs vrai texte).
  La musique gênait le plus → aperçu V5 : musique −23 dB sous la voix + creux 1–5 kHz (11 % d'erreurs avec musique, = voix seule).
  Comp DZ-Film5, `mix_film5.wav`. Livré : `renders/dev-zachary/ELZAK-dev-zachary-carre-V5.mp4` + APERCU V5 musique (hors git) +
  `AVANT_APRES_V4_V5_11s.wav`. Conseil Instagram : volume musique ≈ 15 %. EN ATTENTE du retour.
- **17.12.2026 (31)** — dev-zachary V6 : voix clarté + chaleur (`VOIX_zachary_finale_i.wav` ; finition plus poussée testée et refusée
  car moins compréhensible), comp DZ-Film6, `mix_film6.wav`. Aperçu musique dynamique (hors git) : plus forte, baisse étouffée sur
  « Je ne sais pas combien de temps… », retour fort sur « excitant », plus forte sur le logo. Les variations de volume d'un morceau
  ajouté dans Instagram ne sont pas reproductibles à l'identique (volume unique). Livré `renders/dev-zachary/ELZAK-dev-zachary-carre-V6.mp4`
  + APERCU V6. EN ATTENTE du retour.
- **17.12.2026 (32)** — dev-zachary V7 : voix « sous l'eau / buée » → refaite SANS IA (`voix/zachary/net.py`, variante B : EQ anti-buée
  + compensation des aigus du téléphone + excitateur harmonique ; plus de reconstruction IA ni de débruitage IA). Comp DZ-Film7,
  `mix_film7.wav`. Livré `renders/dev-zachary/ELZAK-dev-zachary-carre-V7.mp4` + APERCU V7 musique (hors git) + `COMPARAISON_V6_netB_netC.wav`.
  EN ATTENTE : choix B ou C (C = plus brillante).
- **17.12.2026 (33)** — Zachary préfère la voix de la V7 (fichier sans musique) à celle de l'aperçu : l'aperçu repassait un réglage
  de volume automatique (loudnorm) sur voix + musique. Aperçu V7b (`son/apercu_musique7b.py`, hors git) : voix STRICTEMENT identique
  à la V7, musique ajoutée dessous (mêmes variations), gain fixe global 0 dB. Musique toujours non intégrée au fichier à publier.
  EN ATTENTE du retour.
- **18.12.2026 (34)** — Nouveau projet « Pas que du code » (adaptation du reel typo cinétique @YP.MOTIONSTUDIO ; son « Original audio –
  rendyr.video » ajouté par Zachary dans Instagram, jamais intégré). `ELZAK-MOTION-STUDIO/projects/pas-que-du-code/` (analyse.md, Film.tsx,
  comp PQC-Film, 1080x1920, 30 i/s, 13,5 s) : un mot par coupe clair/noir, coupes sur les attaques du son (≤ 0,017 s), robot ELZAK à la
  place du logo Instagram. Livré : `renders/pas-que-du-code/ELZAK-pas-que-du-code-V1.mp4` + APERCU avec le son (hors git). EN ATTENTE du retour.
- **18.12.2026 (35)** — « Pas que du code » V2 (`Film2.tsx`, comp PQC-Film2) : filigrane robot + pseudo retiré (ne pas copier celui de la réf.),
  carte de fin ELZAK « Commente DEVIS » au lieu de la copie de la carte Instagram, petits motifs de fond (cercles, pointillés, taches), mots
  en vraie phrase (« Pas que du code. On crée des logiciels sur mesure, des sites, des CRM, des agents IA pour ton entreprise. Et on automatise. »).
  Livré `renders/pas-que-du-code/ELZAK-pas-que-du-code-V2.mp4` + APERCU avec le son (hors git). EN ATTENTE du retour.
- **18.12.2026 (36)** — « Pas que du code » V3 (`Film3.tsx`, comp PQC-Film3, 14,2 s) : fin adoucie à la demande de Zachary (« ça coupe, c'est
  bizarre ») — plus d'écran vide ni de coupe sèche : « automatise. » s'efface (flou + zoom) pendant que le fond glisse au gris de la carte,
  carte « Commente DEVIS » qui apparaît en douceur et dérive, fondu au noir de 0,7 s. Livré `renders/pas-que-du-code/ELZAK-pas-que-du-code-V3.mp4`
  + APERCU avec le son (hors git). EN ATTENTE du retour.
- **18.12.2026 (37)** — « Pas que du code » V4 (`Film4.tsx`, comp PQC-Film4, 14,5 s) : les tics du son à 9,47 et 9,71 s n'avaient plus de mot
  (« bizarre ») → un mot sur chaque tic jusqu'au silence : « au / auto. / automa / automati / automatis / automatise. / automatise. » ; fondu vers
  la carte dans le silence (9,78–10,0 s), « Commente DEVIS » sur le gros impact (10,0 s). Livré `renders/pas-que-du-code/ELZAK-pas-que-du-code-V4.mp4`
  + APERCU avec le son (hors git). EN ATTENTE du retour.
- **18.12.2026 (38)** — Zachary demande d'installer MiniMax H3 (github.com/MiniMax-AI/MiniMax-H3, vidéo + son par IA). Dépôt cloné hors git
  (`/home/user/minimax-ai/minimax-h3`). Le modèle NE PEUT PAS tourner ici : 33 milliards de paramètres + encodeur Qwen3-VL-32B, la doc prévoit
  4 GPU (sglang --num-gpus 4) ; conteneur = 0 GPU, 15 Go RAM. Poids gratuits mais matériel ≈ serveur cloud à 4 grosses cartes. Installé : la skill
  `h3-prompt-writing` (`ELZAK-MOTION-STUDIO/skills/h3-prompt-writing/`, source + licence dans SOURCE.md) pour écrire des prompts H3 à coller dans
  l'app en ligne (hailuoai.video / hub.minimax.io). Fichier suspect dans le dépôt (`astra_gist_final_v2_2.py (2).html`) : non ouvert, non exécuté.
- **18.12.2026 (39)** — Nouvelle méthode « niveau motion designer » (Zachary : qualité pro avec le seul abonnement Claude). 5 références reçues
  (`ELZAK-MOTION-STUDIO/references/motion-pro/`, hors git : drillup, arpit, mosycreate, 2 kreatively). Outil `tools/courbes/mesure_mouvement.py`
  (OpenCV : décalage par corrélation de phase, échelle par points ORB, netteté = flou de vitesse) → courbes réelles d'un pro dans
  `presets/courbes-mesurees.ts` (PANO_ARPIT_PROPRE, DERIVE_APRES_COUPE). Constat : la caméra du pro ne s'arrête jamais (montée 0,2 s, longue
  décélération, mouvements qui se chevauchent ; la réf. est en 30 i/s). Test 3,5 s `projects/test-pilules/Test.tsx` (comp TM-Pilules, 60 i/s) :
  pilules en verre Site web · CRM · recherche « Automatisation » · Agent IA, lueur violette, flou de vitesse proportionnel. Contrôle chiffré :
  essai 1 = démarrage sec (vu sur la courbe) → essai 2 corrigé, courbe superposée à celle du pro. Livré `renders/test-pilules/` (test v2,
  COMPARAISON réf | ELZAK, courbes). EN ATTENTE du verdict sur le mouvement.
- **18.12.2026 (40)** — **Verdict test pilules : « déjà beaucoup, beaucoup mieux ».** Méthode adoptée comme règle : mesurer chaque geste des
  références (tools/courbes) avant d'animer, contrôle chiffré des courbes avant envoi. Prochaine étape : mesurer les autres gestes des 5 réf.
- **18.12.2026 (41)** — Geste n° 2 « mots qui entrent » mesuré sur drillup (ref_b) : mots tous les 0,066 s, en italique + accent → droits
  + encre en ≈ 0,3 s, espacement qui se resserre, ligne qui dérive selon la courbe mesurée `LIGNE_DRILLUP_X`, traits courbes d'accent,
  sortie en flou horizontal. Geste réutilisable `presets/gestes/MotsEntree.tsx` ; test `projects/test-mots/Test.tsx` (comp TM-Mots, 3 s, 60 i/s).
  Contrôle : dérive de notre ligne mesurée sur le rendu = réf. à 5 px près (moyenne 2 px). Livré `renders/test-mots/` (test, COMPARAISON
  réf | ELZAK, courbe_mots.png). EN ATTENTE du verdict.
- **18.12.2026 (42)** — **Geste « mots qui entrent » VALIDÉ** (« c'est bien »). Téléphones 3D réels : modèles Sketchfab jugés de mauvaise
  qualité, jeton Sketchfab refusé, « truc de la dernière fois » introuvable dans ce dépôt → **3D mise de côté pour l'instant** (décision de
  Zachary). Prochain geste prévu : cartes lancées avec flou de vitesse.
- **18.12.2026 (43)** — Première pub entière « gestes mesurés » (Zachary : « tu le fais ») : `ELZAK-MOTION-STUDIO/projects/pub-gestes/Film.tsx`
  (comps PG-Film / PG-Muet, 12,5 s, 1080x1920, 60 i/s), UNIQUEMENT les 2 gestes validés : « Tu fais tout / à la main… » → pilules Relances ·
  Commandes · Planning · E-mails (caméra mesurée) → « On / l'automatise. » → pilules Site web · CRM · Automatisation (tapé) · Agent IA (test
  validé, version claire) → « Sur mesure, / à Sion. » → « Commente DEVIS » · elzak.ch · Sion, Valais. Textes vérifiés sur elzak.ch le jour même.
  Variante du geste `presets/gestes/MotsEntree2.tsx` (tenue de lecture, sans sortie, sans traits). Son `projects/pub-gestes/son/mix.py` (4 sons
  ElevenLabs déjà payés ; whoosh calés sur les pics de vitesse ; riser → impact sur DEVIS 9,86 s) → `lab/public/pub-gestes/mix.wav`
  (−13 LUFS, −1 dBFS). Pas de musique ni de voix. Livré `renders/pub-gestes/` (MP4 CRF 16 + couverture). EN ATTENTE du retour.
- **18.12.2026 (44)** — Pub « gestes mesurés » jugée « motion enfantin / maquette » (pas le niveau des réf.). Diagnostic : le mouvement est bon,
  mais il manque le vrai contenu, la lumière/contraste, des plans variés et rapides, une typo qui joue (droit/italique, géant/petit), des couches.
  Méthode décidée (« fais-le ») : **reconstruire une référence entière plan par plan** puis remplacer le contenu par ELZAK. Réf. choisie : arpit
  (ref_d). `ELZAK-MOTION-STUDIO/projects/arpit-elzak/` : `analyse.md` (≈ 20 plans relevés image par image, correspondance ELZAK), `Film.tsx`
  (comps AE-Film / AE-Muet, 26,4 s, 1080x1920, 60 i/s), `compare.sh` (planche réf. | ELZAK aux mêmes instants ; 4 tours de corrections :
  cadrages, carte paysage avant coupe-zoom, panoramiques ×1,5, collage, plan large, plongée dans le tableau…), son `son/mix.py` (72 bruitages
  calés, 4 sons déjà payés, riser → impact sur DEVIS 24,66 s ; −14,7 LUFS). Contenu : vraies captures d'elzak.ch + défilement réel du site,
  réalisations marquées exemple/démo, données « exemple ». Livré `renders/arpit-elzak/` (MP4 CRF 16, COMPARAISON réf | ELZAK, couverture). EN ATTENTE.
- **18.12.2026 (45)** — arpit-elzak V2 : Zachary : « la meilleure chose à améliorer, c'est les fonds ». Seuls les fonds changent : vrais fonds
  calculés image par image (`projects/arpit-elzak/fonds/soie.py`, numpy, aucun asset externe) → `lab/public/arpit-elzak/fond_clair.mp4` (soie
  lavande/blanc, grande lumière douce, 2 plis larges à reflet fin, qui ondulent lentement) et `fond_noir.mp4` (rubans satinés avec liseré
  lavande en haut à droite + lueur violette en bas), comme les fonds jaune/soie et noir/ruban doré de la réf. `Film2.tsx` (comps AE-Film2 /
  AE-Muet2) = Film.tsx avec ces fonds joués au temps absolu (image continue d'une scène à l'autre). Même son. Livré
  `renders/arpit-elzak/ELZAK-arpit-V2.mp4` + AVANT_APRES (V1 | V2). EN ATTENTE du retour.
- **18.12.2026 (46)** — arpit-elzak V2b : Zachary : « enlève les bruitages moches, trop agressifs » + musique Let Him Cook. Nouveau mix
  `projects/arpit-elzak/son/mix2.py` → `lab/public/arpit-elzak/mix2.wav` (mix.wav intact) : impacts graves et riser RETIRÉS, souffles filtrés
  (180 Hz–5 kHz) et plus bas seulement sur les grands gestes, pops doux, petit pop sur DEVIS. Livré `renders/arpit-elzak/ELZAK-arpit-V2b.mp4`
  (à publier, sans musique) + APERCU avec Let Him Cook (`son/apercu_musique.py`, hors git ; départ 9,27 s de l'extrait musique_ref.wav,
  accents sur les coupes). Musique jamais intégrée. EN ATTENTE du retour.
- **18.12.2026 (47)** — « ça charge mal » : V2b et APERCU (remontés par ffmpeg) avaient l'index (moov) À LA FIN → lecture impossible avant
  téléchargement complet (27 Mo). Copies `-mobile.mp4` (faststart, CRF 20, yuv420p, 13 Mo). RÈGLE : tout MP4 livré passe par
  `-movflags +faststart` (les rendus Remotion l'ont déjà ; les remontages ffmpeg non).
- **18.12.2026 (48)** — Zachary envoie une capture Instagram de « Body » (Don Toliver) : « je veux cette musique au final ». Passage retrouvé
  dans `work/bk/ana/c48.wav` (corrélation 0,96). Version AVEC musique faite à sa demande explicite, HORS git :
  `renders/arpit-elzak/ELZAK-arpit-V2b-musique-Body.mp4` (script `son/final_musique_body.py`, départ 0,905 s, bruitages doux −8 dB, faststart).
  Prévenu : un MP4 avec musique sous droits peut être rendu muet / limité par Instagram ; option sûre = V2b-mobile + Body ajouté dans l'app.
- **20.12.2026 (49)** — Nouveau projet « studio-elzak » : reconstruction mesurée de l'intro logo « the creators studio » (réf. 16:9, 30 i/s,
  15,17 s ; son = « Original audio – thecreatorstudioo », même piste que la capture, corr. 0,991). Projecteur, faisceau, panneaux et défilements
  mesurés image par image (`projects/studio-elzak/mesures/`, `courbes.ts`), carte des temps et remplacements dans `analyse.md`. `Film.tsx`
  (comps SE-Film / SE-Brouillon, 1080x1920, 60 i/s, 910 images) : « le ELZAK STUDIO. », robot + @zachary.cmj, carte « Commente DEVIS ». Livré
  `renders/studio-elzak/` : V1 sans son (à publier avec « Utiliser l'audio »), V1 AVEC la musique de la réf. (HORS git, à sa demande,
  `son/final_musique.sh`, faststart), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **20.12.2026 (50)** — studio-elzak V2 (`Film2.tsx`, comps SE-Film2 / SE-Brouillon2) : filigrane robot + @zachary.cmj retiré pendant la vidéo
  (demande de Zachary) ; robot + pseudo gardés seulement sous « le ELZAK STUDIO. ». Livré `renders/studio-elzak/ELZAK-studio-V2-sans-son.mp4`
  + V2-musique (HORS git, `son/final_musique2.sh`) + couverture. EN ATTENTE du retour.
- **20.12.2026 (51)** — Nouveau projet « connect-elzak » : la même vidéo que la réf. kreatively.ke « Stop Using Different Applications! »
  (les 2 fichiers annoncés ne sont pas arrivés → réf. = celle du 18.12, `motion-pro/ref_a.mp4`). Reconstruction mesurée au même format
  (carré 1080x1080, 30 i/s, 22,2 s) : caméra mesurée sur les 666 images (`projects/connect-elzak/mesures/`, `camera.ts`), boîtes relevées,
  phrase tapée calée sur le curseur relevé image par image, 6 tours de planches réf. | ELZAK (`compare.sh`). `Film.tsx` (comps CE-Film /
  CE-Brouillon), `analyse.md`. Livré `renders/connect-elzak/` : V1 sans son (Instagram : « Utiliser l'audio »), V1 AVEC le son de la réf.
  (HORS git, `son/final_musique.sh`, faststart), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **20.12.2026 (52)** — connect-elzak V2 : Zachary veut de VRAIES applications à la place des icônes génériques (« des vrais trucs tech »).
  Exception à la règle « aucun logo tiers », décidée par lui pour ce projet. Logos officiels Google Sheets, WhatsApp, Gmail, Google Agenda,
  Notion (tracés Simple Icons 16.41.0, CC0 ; Excel indisponible, Microsoft l'a fait retirer) → `projects/connect-elzak/logos.ts`. `Film2.tsx`
  (comps CE-Film2 / CE-Brouillon2) = V1 + tuiles aux couleurs des vraies applis, liste « Google Sheets · WhatsApp · Gmail · Google Agenda ·
  Notion », Gmail dans la pilule. Livré `renders/connect-elzak/ELZAK-connect-V2-sans-son.mp4` + V2-musique (HORS git, `son/final_musique2.sh`)
  + COMPARAISON-V2 + couverture V2. EN ATTENTE du retour.
- **21.12.2026 (53)** — connect-elzak V3 : « même style exactement, mais qu'on comprenne mieux ce que je fais ». Mêmes animations, seuls les
  textes changent : bouton « Tout relier » ; titre « ELZAK relie tes applis. » (52 px) ; fenêtre « Ton logiciel · ELZAK (exemple) » =
  3 lignes « quand ça arrive → ton logiciel s'en occupe » avec les vraies applis (Nouveau client → e-mail de bienvenue ; Devis sans réponse →
  relance automatique ; Rendez-vous pris → rappel au client), bouton « Activer » → « Relances activées » ; champ « Action : Envoyer la relance
  avec Gmail » ; « Connexion à Gmail… » ; planning « Relances envoyées toutes seules (exemple) » ; fin « Logiciels sur mesure · Sion, Valais ».
  `Film3.tsx` (comps CE-Film3 / CE-Brouillon3). Livré `renders/connect-elzak/ELZAK-connect-V3-sans-son.mp4` + V3-musique (HORS git,
  `son/final_musique3.sh`) + COMPARAISON-V3 + couverture V3. EN ATTENTE du retour.

- **21.12.2026 (54)** — Nouveau projet « ordi-elzak » : reconstruction mesurée de l'animation qui tourne sur l'écran d'ordinateur filmé
  dans la réf. (promo 3D d'un site, 720x1280, 30 i/s, 14,4 s), refaite PLEIN ÉCRAN 9:16 1080x1920, 30 i/s, 432 images. Mesures
  (`projects/ordi-elzak/mesures/`) : coins de l'écran → redressement image par image, homographies SIFT, caméra rigide ajustée (erreur
  médiane 2,7 px) → `camera.ts` ; positions, tailles et instants d'apparition de chaque bloc mesurés. Page ELZAK (textes d'elzak.ch,
  Super Agent / réalisations marquées exemple / démo, aucun prix), carte de fin robot + @zachary.cmj + « Commente DEVIS ». `Film.tsx`
  (comps OE-Film / OE-Brouillon), `analyse.md`, `compare.sh`. Livré `renders/ordi-elzak/` : V1 sans son (Instagram : « Utiliser l'audio »),
  V1 AVEC le son exact de la réf. (HORS git, `son/final_musique.sh`, faststart), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **21.12.2026 (55)** — Nouveau projet « widgets-elzak » : reconstruction mesurée d'une vidéo de lancement de widgets (réf. carrée 960x960, vraie
  capture 60 i/s, 643 images = 10,72 s, musique ≈ 120 BPM), refaite en 9:16 1080x1920, **60 i/s, 643 images**. Mesures image par image
  (`projects/widgets-elzak/mesures/` → `donnees.ts`) : nuage de 8 widgets (échelle + rotation ajustées, erreur < 1–6 px), logo, mot, pilule,
  point + particules, 4 coins du widget principal (homographie), compteurs, taches de couleur, fondu, texte final. Contenu ELZAK : « Découvre »,
  robot + « ELZAK », widgets « exemple » (vraie carte OSM de Sion), anneaux DEVIS/RELANCES/RDV, Super Agent, « Logiciels sur mesure. » +
  « Commente DEVIS · elzak.ch », éclats → robot. `Film.tsx` (comps WE-Film / WE-Brouillon), `analyse.md`, `compare.sh`. Livré `renders/widgets-elzak/` :
  V1 sans son (Instagram : « Utiliser l'audio »), V1 AVEC le son exact de la réf. (HORS git, `son/final_musique.sh`, faststart), COMPARAISON
  réf | ELZAK, couverture. EN ATTENTE du retour.
- **21.12.2026 (56)** — Nouveau projet « suis-elzak » : reconstruction mesurée d'un reel de motion designer (« Follow › Me › Pls › Motion that
  defines your brand. », réf. carrée 960x960, vraie capture 60 i/s, 663 images = 11,05 s), refaite en 9:16 1080x1920, 60 i/s, 663 images.
  Mesures image par image (`projects/suis-elzak/mesures/` → `donnees.ts`) : caméra de chaque plan (SIFT composé depuis une image d'ancrage),
  point, frappe (largeur du texte), avatar, trait (ligne médiane), mots, 4 coins des 2 tuiles 3D (homographies), points, nom. Contenu ELZAK :
  « www.elzak.ch », **photo de profil Instagram de Zachary** (fournie par lui, `lab/public/suis-elzak/photo-profil.jpg`) dans les ronds
  « Commente › / DEVIS › / stp › » et le médaillon final + « ELZAK » / « @zachary.cmj » (validé), « Logiciels sur mesure pour toi. », tuiles
  « exemple » sans prix. `Film.tsx` (comps SU-Film / SU-Brouillon), `analyse.md`, `compare.sh`. Livré `renders/suis-elzak/` : V1 sans son,
  V1 AVEC le son exact de la réf. (HORS git, `son/final_musique.sh`, faststart), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **21.12.2026 (57)** — suis-elzak V2 : « plus d'animation avec du texte pour expliquer ce que je veux ». `Film2.tsx` (comps SU-Film2 /
  SU-Brouillon2) = V1 intacte + textes animés (mots qui montent d'un masque, accent violet, sortie floue) dans les zones libres du 9:16,
  phrases d'elzak.ch tutoyées : « Ton travail avance. Même quand les tâches s'accumulent. » → « Je crée pour ton entreprise des sites web, /
  des logiciels, / des assistants IA. » → « qui simplifient ton quotidien. » → « Tes outils travaillent ensemble. » → « Les tâches répétitives
  s'enchaînent seules. » → « Commente DEVIS · Devis gratuit et sans engagement ». Mêmes temps (son de la réf. toujours calé). Livré
  `renders/suis-elzak/` : V2 sans son, V2-musique (HORS git, `son/final_musique2.sh`), COMPARAISON-V2, couverture-V2. EN ATTENTE du retour.
- **21.12.2026 (58)** — Stratégie : Zachary veut viser tout le monde francophone (pas seulement le Valais), en français uniquement, en visio
  (pas d'anglais en visio ; l'anglais par messages reste possible). Signature des vidéos à revoir (A « Studio suisse · partout en visio » /
  B « Basé à Sion · on travaille à distance » : choix en attente). Recherche d'une voix française premium : 12 extraits officiels gratuits
  de la bibliothèque ElevenLabs (les plus utilisés, pub / réseaux sociaux, tous vérifiés en français) dans `renders/voix-fr/` (hors git) :
  H1 Paul K Ad & Trailer (ecxPjiGTvAfpGEams6ec), H2 Hugo (DbbNuBL7lf62XwY7arQb), H3 Léo (AfbuxQ9DVtS4azaxN1W7), H4 Anthony
  (1EmYoP3UnnnwhlJKovEy), H5 Anatole (Jrq4GqCKqYpigdQsZRkP), H6 Nicolas Narrator (aQROLel5sQbj1vuIVi6B), F1 Audrey (McVZB9hVxVSk3Equu8EH),
  F2 Manon (m5U7XCsc8v988k2RJAqN), F3 Victoria (O31r762Gb3WFygrEOGh0), F4 Adina (FvmvwvObRqIHojkEGh5N), F5 Koraly Promo
  (rbFGGoDXFHtVghjHuS3E), F6 Sarah (t8BrjWUT5Z23DLLBzbuY). Aucune génération payante. EN ATTENTE : ses 2–3 préférées.
- **21.12.2026 (59)** — Nouveau projet « rideflow-elzak » : référence = pub d'appli vélo « RideFlow » (@sideeye.studioss), 720x1280, 30 i/s,
  18,7 s, voix off anglaise en 5 phrases (0–2 / 2–6 / 6–10 / 10–13 / 13–15 s) ; copie `references/ref-rideflow/` (hors git). Texte ELZAK
  choisi par Zachary = **B** (règles des meilleures pubs du secteur) : « Ton temps vaut de l'or. Arrête de le perdre en relances, en devis,
  en copier-coller. On crée le logiciel qui fait le travail répétitif à ta place. Sur mesure, pensé pour ton métier. Elzak. Ton travail
  avance. » Voix générées (eleven_v3, stability 0.5, sim 0.8, [confident], 1 prise chacune, ≈ 640 caractères au total) :
  `projects/rideflow-elzak/voix/B_{Victoria 14,6 s, Koraly 13,1 s, Manon 18,4 s}.mp3`, texte complet vérifié par transcription.
  EN ATTENTE : choix de la voix. Ensuite : reconstruction mesurée image par image, ta photo + « Commente DEVIS » à la fin.
- **21.12.2026 (60)** — rideflow-elzak : voix = **Koraly**, « avec plus d'entrain, bien joué, sans intonations inutiles ». 3 nouvelles prises
  (`voix/B2_Koraly_{1,2,3}.mp3`, texte `texte_B2.txt` : une seule indication [enthusiastic] au début, « ! » seulement sur l'accroche et la fin ;
  prises 1–2 stability 0.5 = 12,4 s, prise 3 stability 0.0 = 13,6 s). Transcription : prise 2 douteuse (« l'or » entendu « l'art »), prise 3 la
  plus nette. EN ATTENTE du choix de prise.
- **21.12.2026 (61)** — rideflow-elzak : Koraly jugée pas assez « pub premium ». Test mixage studio gratuit (`voix/B2_Koraly_3_studio.wav`) aussi
  insuffisant. Essai « pub haut de gamme » (`voix/premium/`) : voix posées sur **eleven_multilingual_v2** (stability 0.55, sim 0.85, style 0.15,
  speaker boost), texte sans « ! », + mixage studio (`*_studio.wav`) : Paul K Ad & Trailer 17,0 s, Aurore 18,0 s, Victoria Warm and calm 14,9 s ;
  texte complet vérifié. Création de voix sur mesure (Voice Design) IMPOSSIBLE : la clé API n'a pas la permission voice_generation (à activer
  par Zachary dans ElevenLabs, ou faire dans l'app). Option la plus premium proposée : vrai comédien voix off français. EN ATTENTE du verdict.

- **22.12.2026 (62)** — rideflow-elzak : Zachary veut « la voix des pubs tech françaises premium ». Ces pubs (Qonto, Alan, Doctolib…)
  utilisent de vrais comédiens d'agence, absents d'ElevenLabs et non clonables (droits). Équivalent le plus proche : 8 voix de la
  bibliothèque marquées « pub / marque / premium », extraits officiels gratuits vérifiés en français → `renders/voix-fr/style-tech/`
  (hors git) : H1 Victor (1lNxvBaIR57JBl6dRELm), H2 Alexandre Commercial & Brand Ads (EGS8Z4YTFhSL6Mm6LpoK), H3 Tristan
  (RifiCrMB5eCvdoo8hu3h), H4 Thomas (KWoCipSBiryxnDm4a5gB), H5 Jérémy (f37Tyb9RuhPPJKa60pUr), F1 Perle (xgJyhAugJB6JKenNlaNw),
  F2 Céline (3fxbs2pB9bs8S6Z1N38A), F3 Clémence Advertising (LFo5X4P9PhYaOLBA9Hyh). Aucune génération payante. EN ATTENTE du choix.
- **22.12.2026 (63)** — Recherche approfondie voix FR premium (Zachary : niveau des voix US des pubs motion). Bibliothèque ElevenLabs entière
  en français parcourue (2 600 voix, 873 natives) → 428 candidates pub/marque/grave/premium ; extraits gratuits mesurés
  (`ELZAK-MOTION-STUDIO/tools/mesure_voix.py` : rapport signal/bruit, bande passante, corps, présence, air, hauteur) + style + usage.
  15 finalistes (même volume) + écoute comparée `renders/voix-fr/finalistes/00_ECOUTE_COMPAREE_15_voix.mp3` (hors git) :
  H01 Sid (V8kvppYJoYqSL61Tr8Dn), H02 Alexandre intime (tXDU4wD3AOfNX2o6h4Oc), H03 Paul K pub/trailer (ecxPjiGTvAfpGEams6ec),
  H04 Charles Pestel (592QbnMQfByEAOJe8maw), H05 Gabriel pub (1CRtnGIBWpqgmk46JFQu), H06 Justin Doré (3BZLNrQEzQVYs6kPOW4S),
  H07 Mr Laurent (necQJzI1X0vLpdnJteap), H08 Mundo (NpZ2930GPW8LmlmVmDe7), H09 JT Pro (MckrPTWwhRk9MdBsg8c4), H10 Victor punchy
  (qbcUCuBjo1M1zPB7flaB), F01 Atma luxe (vq479zipNPD44hpCdbIh), F02 Stephyra (QMNPncWXVcTVhJ9rDEQO), F03 Chloé impact
  (uyCFY7D8n0oaM5Smchqu), F04 Clémence (LFo5X4P9PhYaOLBA9Hyh), F05 LyLy (SoGCZRE4fXVje08PKSfa). Aucune génération payante. EN ATTENTE du choix.
- **22.12.2026 (64)** — rideflow-elzak : voix choisie = **Gabriel** (« Confident French Ads », 1CRtnGIBWpqgmk46JFQu, celle qui dit « Ha, aucun
  effort »). 3 prises du texte B (`projects/rideflow-elzak/voix/gabriel/`, ≈ 650 caractères) : 1 = multilingual_v2 stab 0.5 (14,2 s),
  2 = multilingual_v2 stab 0.35 (15,4 s, plus posée), 3 = eleven_v3 stab 0.5 (13,4 s ; « en relances » / « en copier-coller » mal dits
  à la transcription). Mixage « pub US » (`*_pubUS.wav` : graves +3 dB 100 Hz, −2,5 dB 320 Hz, présence +2,5 dB, air +3 dB, compresseur 4:1,
  limiteur, −14 LUFS). EN ATTENTE du choix de prise.
- **22.12.2026 (65)** — Gabriel : les prises v2/v3 ne ressemblaient pas à son extrait. Cause : l'extrait est fait avec **eleven_v4** (nouveau
  modèle, disponible sur la clé). 2 prises v4 (≈ 440 caractères) : `voix/gabriel/Gabriel_v4_1` (texte nu, 13,2 s) et `Gabriel_v4_2`
  ([confident] … [warm] Elzak, 12,5 s) + `*_pubUS.wav` (mixage plus léger). Texte complet vérifié. RÈGLE : pour une voix de la bibliothèque,
  utiliser le modèle de son extrait (champ verified_languages → model_id). EN ATTENTE du choix de prise.
- **22.12.2026 (66)** — Texte C (c'est une IA qui parle → « Elzak crée le logiciel… » au lieu de « On crée ») : `voix/gabriel/texte_C.txt`,
  2 prises eleven_v4 (≈ 440 caractères) `Gabriel_C_v4_1` (13,6 s) et `Gabriel_C_v4_2` ([confident]/[warm], 13,2 s) + `*_pubUS.wav`.
  Texte complet vérifié. EN ATTENTE du choix de prise.
- **22.12.2026 (67)** — rideflow-elzak : voix retenue = **Gabriel_C_v4_2** (texte C « Elzak crée… », eleven_v4, 13,2 s). Reconstruction mesurée
  de la réf. RideFlow au format 9:16 (1080x1920, 30 i/s, 561 images = 18,7 s) : titre, flèche, ligne, compteur (valeurs relevées image par
  image), anneau, carte, coins du téléphone, défilement, épingle, iris, logo, carte de fin mesurés (`projects/rideflow-elzak/mesures/` →
  `donnees.ts`), `analyse.md`, `compare.sh`. `Film.tsx` (comps RF-Film / RF-Brouillon) : « Ton TEMPS », agenda à la place du plan de ville,
  « copier-coller (exemple) », « 753 tâches faites seules », carte « Relance automatique », téléphone « 12 h gagnées (exemple) », « Ton travail
  avance. », ELZAK + robot, photo de Zachary + @zachary.cmj + « Commente DEVIS » + « Devis gratuit et sans engagement · elzak.ch ».
  Voix seule (aucune musique intégrée), posée à 0 s. Livré `renders/rideflow-elzak/` (hors git) : ELZAK-rideflow-V1.mp4 (CRF 16, faststart),
  COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **22.12.2026 (68)** — rideflow-elzak : Zachary fournit une capture de « On Your Own » (Lil Tecca, 129 BPM) → copie hors git
  `references/ref-rideflow/musique/`. Version AVEC musique à sa demande (`projects/rideflow-elzak/son/apercu_musique.py`, HORS git) :
  départ 4,01 s de la capture (meilleur accord attaques / coupes, temps fort le plus marqué sur l'image noire 14,67 s à 15 ms près),
  musique −17 dB + creux 1–5 kHz sous la voix, remonte après, pleine sur la carte de fin, fondu ; voix identique à la V1 ; −13,3 LUFS,
  −1 dBFS ; transcription : texte complet. Livré `renders/rideflow-elzak/ELZAK-rideflow-V1-musique.mp4` (faststart). EN ATTENTE du retour.
- **22.12.2026 (69)** — rideflow-elzak : musique « un peu plus forte, mais pas trop » → `son/apercu_musique2.py` (−13 dB sous la voix au lieu
  de −17, −7 après la voix, −5 sur la fin ; même calage) → `renders/rideflow-elzak/ELZAK-rideflow-V1-musique2.mp4` (HORS git, faststart).
  Musique +4 dB par rapport à la voix ; transcription : texte complet. EN ATTENTE du retour.
- **22.12.2026 (70)** — Nouveau projet « messages-elzak » : reconstruction mesurée d'une pub d'appli VTC (reel 16:9 dans une capture Instagram,
  30 i/s, 687 images = 22,9 s ; filigrane « sierra. » non repris). Même format 1920x1080, 30 i/s, mêmes images. Chaque objet mesuré image par image
  (rectangle arrondi + rotations 3D, `projects/messages-elzak/mesures/quadfit.py` → `donnees.ts`), curseurs, point bleu / cône / véhicule.
  Contenu ELZAK : conversation iMessage « Salut, on se voit ce soir ? … Passe par Elzak. », tuile « Elzak », barre « De quoi as-tu besoin ? »,
  3 services avec vraies URL elzak.ch, offre sans prix (« Devis gratuit », « Sans engagement »), progression, vraie carte de Sion (OSM, avenue de
  la Gare), véhicule robot, notification « Message d'Elzak », « Elzak », « Commente DEVIS · elzak.ch ». `Film.tsx` (comps ME-Film / ME-Brouillon),
  `analyse.md`, `compare.sh`. Livré `renders/messages-elzak/` : V1 sans son + V1 AVEC le son exact de la réf. (HORS git, `son/final_musique.sh`,
  faststart), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.
- **22.12.2026 (71)** — messages-elzak V2 : Zachary craint l'effet « adaptation d'une pub qui n'a rien à voir » mais veut garder la qualité.
  Animations, temps et son IDENTIQUES ; seul le contenu raconte un vrai problème ELZAK : « J'ai 12 devis à relancer… » → « Passe par Elzak. »
  → barre « Relancer mes devis · Tout seul » → … → étiquette « Ton entreprise » sur la carte → notification « Ton logiciel est arrivé ·
  12 devis relancés tout seuls (exemple) ». `Film2.tsx` (comps ME2-Film / ME2-Brouillon). Livré `renders/messages-elzak/` : V2 sans son +
  V2-musique (HORS git) + couverture-V2. Règle pour la suite : partir d'abord de l'histoire ELZAK, prendre seulement le mouvement des réf.
- **22.12.2026 (72)** — messages-elzak V3 : « mon vrai logo, mes vraies couleurs, pas Elzak comme le logo Uber ». La tuile noire (copie du
  geste Uber) devient le vrai logo d'elzak.ch : robot en couleur (assets/logos/elzak-mark.svg) + « ELZAK » blanc sur le dégradé violet du site
  (#6A48EE → #2A1784) ; robot en couleur aussi dans le véhicule et l'icône de notification ; fin = robot + « ELZAK » (#16279B) sur blanc, puis
  « Commente DEVIS » sur le violet du site. Animations/temps/son identiques. `Film3.tsx` (comps ME3-Film / ME3-Brouillon). Livré V3 sans son +
  V3-musique (HORS git) + couverture-V3. EN ATTENTE du retour.
- **22.12.2026 (73)** — Nouveau projet « compil-sites » : compilation des 4 sites filmés par Zachary (Halvard, Nightreel, Make It Yours, Cluley ;
  vidéos 720x1280 hors git `references/sites-zachary/`, copies 1080x1920 `lab/public/compil-sites/` hors git), sur la structure mesurée d'un reel de
  web designer (réf. `references/ref-compil/ref.mp4`, 19,3 s, 30 i/s) : conversation « Tu es amoureux ? / Non. Je crée des sites. » → gros plan de la
  bulle (2,3 s) → 9 plans calés sur les coupes mesurées (6,4 · 7,4 · 8,4 · 9,4 · 10,33 · 11,37 · 12,3 · 13,4 · 14,33) → fin 15,3 s : vrai logo +
  @zachary.cmj + « Commente DEVIS · elzak.ch ». Les vidéos de Zachary remplacent les captures de sites (carte sur son propre fond flou).
  `projects/compil-sites/Film.tsx` (comp CS-Film). Livré `renders/compil-sites/` : V1 sans son + V1 AVEC la musique de la réf. (HORS git,
  `son/final_musique.sh`, faststart) + COMPARAISON + couverture. EN ATTENTE du retour.
- **22.12.2026 (74)** — compil-sites V2 : Zachary : la fin (logo, pseudo, icône) = carte ajoutée par Instagram au téléchargement → à enlever, au début
  aussi ; plans = les vrais moments où le site défile, pas au hasard. Mouvement mesuré dans l'écran de chaque vidéo + vérification image par image →
  9 moments (Halvard 0,7 / 27,65 ; Nightreel 8,3 / 17,0 ; Make It Yours 8,2 / 23,55 / 39,95 ; Cluley 5,55 / 15,15). Arrêt à 15,3 s comme la réf.
  `projects/compil-sites/Film2.tsx` (comp CS-Film2, 459 images). Livré `renders/compil-sites/` : V2 sans son + V2-musique (HORS git, fondu 0,3 s)
  + COMPARAISON-V2 + couverture-V2. EN ATTENTE du retour.
- **23.12.2026 (75)** — Nouveau projet « agence-elzak » : refaire « exactement » la pub Blink (agence IA, @its.paulrob ; réf. `references/ref-0223/ref.mp4`,
  hors git, 720x1280, 30 i/s, 57,2 s, voix off + musique). Voix choisie : Gabriel eleven_v4 (stab 0.5, sim 0.8), texte adapté d'elzak.ch
  (`projects/agence-elzak/voix/texte.txt`, ≈ 850 caractères ×2) → `Gabriel_1.mp3` (48,4 s) / `Gabriel_2.mp3` ([confident], 48,1 s), texte complet
  vérifié (`mots_*.json`). Personnes / extraits de films : Zachary veut des extraits et photos du même genre (pas ceux de la réf.). Pexels : nouvelles
  clés API en pause ; Wikimedia limité → liste de 11 recherches Pexels envoyée, Zachary télécharge lui-même. Fondateurs → sa photo de profil.
  EN ATTENTE : ses fichiers Pexels + choix de prise.
- **23.12.2026 (76)** — agence-elzak V1 : reconstruction plan par plan de la réf. (`projects/agence-elzak/Film.tsx`, comp **AG-Film**, 1080x1920,
  30 i/s, 1624 images = 54,1 s ; « AE » déjà pris par arpit-elzak). Prise 2 de Gabriel retenue (posée à 2,80 s ; `son/mix.py` → `lab/public/agence-elzak/mix.wav`,
  −14,6 LUFS, sans musique). Temps de la réf. ↔ notre temps par ancres mot à mot ; plan « vous et vos équipes » retiré (pas de fausse équipe) ;
  photo de profil de Zachary pour « Nous » et « Elzak, c'est Zachary » ; logos d'applis Simple Icons dans « connectés à vos logiciels » (à confirmer).
  Médias Pexels + découpes dans `lab/public/agence-elzak/` (HORS git). `analyse.md`, `qa/compare.py`. Livré `renders/agence-elzak/` : ELZAK-agence-V1.mp4
  (CRF 16, faststart), COMPARAISON-ref-ELZAK.jpg, couverture-V1.jpg. EN ATTENTE du retour.
- **23.12.2026 (77)** — agence-elzak V2 : Zachary trouve que la V1 a « perdu la qualité » et veut des extraits de films connus. Films sous droits
  refusés (risque pub + visages d'acteurs) → choix de Zachary : **films du domaine public** (archive.org autorisé ; Broken Blossoms 1919, Lumière 1895,
  Méliès 1902 ; copies hors git `references/ref-0223/films/`, clips `lab/public/agence-elzak/f_*.mp4`). Mouvements mesurés sur toute la réf.
  (`projects/agence-elzak/mesures/`) : fond fixe, sorties 4 images / entrées 3 images, dérive caméra permanente, mots flou→net 2 images, textes ×1,25.
  `Film2.tsx` (comp AG-Film2). Livré `renders/agence-elzak/ELZAK-agence-V2.mp4` + COMPARAISON-V2 + couverture-V2. EN ATTENTE du retour.
- **23.12.2026 (78)** — agence-elzak V3 : images en rapport avec chaque phrase (films d'entreprise Prelinger 1941–1952 + train Lumière 1895, archive.org ;
  hôtes dn790000/dn790001.ca, dn801205.us ajoutés), logiciel Elzak affiché sans glissement ni flou (demande de Zachary), musique de la réf. séparée de la voix
  (audio-separator UVR-MDX-NET-Inst_HQ_3, venv /home/user/voixfix) et mise sous la voix dans une version HORS git. `Film3.tsx` (comp AG-Film3),
  `son/final_musique_v3.py`. Livré `renders/agence-elzak/ELZAK-agence-V3.mp4` + V3-musique (HORS git) + COMPARAISON-V3 + couverture-V3. EN ATTENTE du retour.
- **23.12.2026 (79)** — agence-elzak : « j'aimerais la musique de fond » → la musique de l'aperçu V3 était 16 dB sous la voix (inaudible). V3b
  (`son/final_musique_v3b.py`) : musique de la réf. ≈ 5,6 dB sous la voix (la réf. l'a presque au niveau de la voix), +3 dB entre les phrases ;
  texte complet à la transcription. Livré `renders/agence-elzak/ELZAK-agence-V3b-musique.mp4` (HORS git, faststart). EN ATTENTE du retour.
- **23.12.2026 (80)** — agence-elzak V4 : voix au « je » (Zachary travaille seul) : nouveau texte `voix/texte_je.txt` (« Moi, c'est Elzak… je
  construis… je le mets en service… »), Gabriel eleven_v4 ×2 (≈ 1 700 caractères, accord de Zachary), prise 2 retenue (`Gabriel_je_2.mp3`,
  texte complet vérifié). Photo de profil retirée partout : « Moi, » en grand puis logo ; « Elzak, c'est Zachary » gardé en texte seul.
  Extraits d'archives recadrés : « Non. » ne cache plus le visage, réveil montré directement (plus de plan flou du drap), mains à la machine
  à écrire visibles, anneau sur la main (plus sur le visage), train qui arrive tout de suite. `Film4.tsx` (comp AG-Film4, 54,38 s), mix
  `son/mix_je.py` → `lab/public/agence-elzak/mix_je.wav`. Livré `renders/agence-elzak/ELZAK-agence-V4.mp4` + V4-musique (HORS git,
  `son/final_musique_v4.py`, mêmes niveaux que la V3b). EN ATTENTE du retour.
- **23.12.2026 (81)** — **agence-elzak V4 VALIDÉE** par Zachary (« est parfaite la vidéo »). À publier : `renders/agence-elzak/ELZAK-agence-V4.mp4`
  (sans musique) + musique de la réf. ajoutée dans Instagram.
- **24.12.2026 (82)** — Toutes les réactions de Zachary consignées dans `ELZAK-MOTION-STUDIO/documentation/REACTIONS.md` (meilleures + refus, et la
  méthode de chaque réussite). Nouveau projet « uber-elzak » (pub Uber de @bezier_lab) refait avec la méthode d'agence V4 : même format 16:9
  1920x1080, 30 i/s, 30 s, mêmes temps (`projects/uber-elzak/analyse.md`). Voix Gabriel eleven_v4 (texte validé, 2 prises ≈ 700 caractères,
  prise 1 posée réplique par réplique aux instants de la réf., `son/placer_voix.py`), bruitages doux (`son/mix.py`, −14 LUFS). Archives du
  domaine public (Lumière 1895, Prelinger), vrai logo, logiciel « exemple » sans prix, **vraie ville de Sion en 3D** (OSM, Three.js, `Ville.tsx`).
  `Film.tsx` (comps UE-Film / UE-Muet). Livré `renders/uber-elzak/` : V1 (sans musique), V1-musique (instrumental de la réf. séparé
  UVR-MDX-NET-Inst_HQ_3, HORS git, `son/final_musique.py`), COMPARAISON réf | ELZAK, couverture. EN ATTENTE du retour.

- **25.12.2026 (83)** — uber-elzak V2 : V1 refusée (« le texte veut rien dire ») → recherche des meilleurs textes de pub tech (Basecamp, iPod,
  Pennylane…) et 3 textes proposés ; **texte B choisi** (« Combien de devis dorment dans votre boîte mail ? … Moi, c'est Zachary. Je relie vos
  outils… Il n'y a pas de projet trop petit… Commentez DEVIS : c'est gratuit et sans engagement. »), règle ajoutée dans REACTIONS.md. Voix Gabriel
  eleven_v4 ×2 (≈ 820 caractères, `voix/Gabriel_B_{1,2}.mp3`, prise 1 retenue), posée par `son/placer_voix_B.py` → `voix_B.wav`, mix `son/mix_B.py`
  → `mix_B.wav`. `Film2.tsx` (comps UE-Film2 / UE-Muet2) : mêmes mouvements et temps que la V1, images qui suivent la voix (boîte mail « 12 · exemple »,
  « Moi, c'est Zachary. » avec le vrai logo, téléphone « 6 demandes reçues », projets XL / XS → le X devient le carrefour de Sion, « Commente DEVIS »
  sur la ville). Livré `renders/uber-elzak/` : ELZAK-uber-V2.mp4 + V2-musique (HORS git) + couverture-V2. EN ATTENTE du retour.
- **25.12.2026 (84)** — uber-elzak V3 (`Film3.tsx`, comps UE-Film3 / UE-Muet3, mix `son/mix_C.py` → `mix_C.wav`) : retour V2 « c'est bien » +
  4 corrections : images tenues sur la voix (« Personne n'a le temps » avancé sur la phrase, « Je relie tes outils » tenu 1,3 s, « Chaque client »
  sur la voix, « Même pour une petite entreprise ? » tenu jusqu'à 14,2 s → plans 8–11 décalés de +0,55 s) ; curseur posé dans les boutons
  (vérifié sur stills aux images de clic) ; archive « mains à la machine à écrire » sur « Et les relances » ; musique de l'aperçu +2,5 dB
  (`son/final_musique_C.py`, voix toujours compréhensible à la transcription). Livré `renders/uber-elzak/` : ELZAK-uber-V3.mp4 + V3-musique
  (HORS git) + couverture-V3. EN ATTENTE du retour.
- **25.12.2026 (85)** — uber-elzak V4 : « la maquette de la ville ne sert à rien » → la ville devient « où je suis et comment on travaille ».
  Phrase ajoutée (vérifiée sur elzak.ch, Zachary m'a laissé juger) : « Basé à Sion, je vous réponds moi-même. En visio… ou, en Valais, dans vos
  locaux. » — Gabriel eleven_v4 ×2 (160 caractères, `voix/Gabriel_ville_{1,2}.mp3`, prise 1 retenue, texte complet à la transcription).
  `son/placer_voix_D.py` → `voix_D.wav` (« Certaines demandes… » avancée dans le zoom du X, nouvelle phrase à 18,2 s, « Commentez DEVIS » à 23,45 s),
  `son/mix_D.py` → `mix_D.wav`. `Ville2.tsx` : vrais noms « Avenue de la Gare » / « Rue de Lausanne » au sol, épingle « Sion · Valais · Suisse »,
  voiture violette qui s'arrête devant le vrai bâtiment OSM n° 682 étiqueté « Tes locaux · exemple ». `Film4.tsx` (comps UE-Film4 / UE-Muet4) :
  « Parfois en 2 jours. » en pastille pendant le zoom, carte « Zachary te répond lui-même », carte visio générique, plan des bulles retiré
  (redondant), carte de fin dès 26,6 s. Livré `renders/uber-elzak/` : V4 + V4-musique (HORS git) + couverture-V4. EN ATTENTE du retour.

- **26.12.2026 (86)** — Projet « surmesure-elzak » (adaptation de la pub Higgsfield × Bézier) : script, storyboard, temps et 2 prises de Gabriel VALIDÉS ;
  direction A « nuit violette » + blocs de verre qui se transforment VALIDÉS. Démo Blender 6 s livrée (`projects/surmesure-elzak/v2/`, sortie hors git
  `renders/surmesure-elzak/ELZAK-surmesure-demo-verre-V2.mp4` + COMPARAISON). Contrôle et 6 défauts restants : `v2/CONTROLE-CINEMA.md`. Bibliothèque
  réutilisable : `ELZAK-MOTION-STUDIO/bibliotheque-3d/`. RÈGLE : aucune nouvelle production avant sa validation (mouvement, matières, direction). EN ATTENTE.
- **26.12.2026 (87)** — surmesure-elzak démo V3 (6 s) montée et contrôlée : `projects/surmesure-elzak/v3/` (README, `CONTROLE-CINEMA.md`, `assemble.sh`), sortie hors git
  `renders/surmesure-elzak/ELZAK-surmesure-demo-verre-V3.mp4` + COMPARAISON-V2-V3 + `images-V3/`. Les 6 défauts de la V2 traités, image 130 corrigée, débords 31–37
  et 154–155 trouvés au dernier contrôle et corrigés (texte seul). Restent 4 défauts mineurs notés. V2 intacte. EN ATTENTE de la validation de Zachary ; aucune autre
  scène ni rendu de 37 s avant.
- **27.12.2026 (88)** — surmesure-elzak V3 : Zachary « satisfait de la direction prise », contrôle visuel personnel avant validation comme référence. V3 inchangée, aucun rendu.
  Exports `v3/exports_controle.sh` → `renders/surmesure-elzak/controle-V3/` (hors git : lecture, détail, ProRes, comparaison) ; rapport complété (guide des moments, blocs
  vides précisés). RÈGLE : MP4 étiquetés bt709. Ensuite, après validation : autres scènes, même exigence, une identité visuelle propre à chacune. Pas de rendu complet.
- **27.12.2026 (89)** — surmesure-elzak : **direction artistique et qualité visuelle de la V3 VALIDÉES** (référence technique). Passage au film complet (37 s, 1920x1080, 30 i/s, voix + musique +
  bruitages, master + Instagram), plan à présenter AVANT les rendus : `projects/surmesure-elzak/film/PLAN-PRODUCTION.md` (14 moments regroupés en 3 scènes), prise 1 posée sans traitement
  (`film/son/placer_voix.py`), maquette de synchro `renders/surmesure-elzak/film/MAQUETTE-synchro-voix.mp4` (hors git). Musique de la réf. : aucun droit → création originale. EN ATTENTE :
  validation du plan + choix de la musique (ElevenLabs payant ou création gratuite).
- **27.12.2026 (90)** — surmesure-elzak : musique = **EXACTEMENT celle de la réf. Higgsfield × Bézier** (exigence de Zachary ; création originale et génération ElevenLabs refusées). Piste extraite et
  séparée de la voix anglaise (`film/son/musique_reference.py`, `mix_musique_ref.py`, volume seulement), fichiers HORS git : `references/ref-1225/musique/`, aperçu privé
  `renders/surmesure-elzak/film/APERCU-PRIVE-maquette-musique-reference.mp4` (38,7 s). Morceau non identifié, AUCUN droit trouvé : ne rien publier avec cette musique sans accord écrit
  (`film/DROITS-MUSIQUE.md`, message prêt pour @bezier_lab). Le modèle BS-Roformer ne sépare rien sur cette machine (piste voix vide) : utiliser UVR-MDX-NET-Inst_HQ_3 et vérifier.
  EN ATTENTE : validation du plan et de l'aperçu, réponse du créateur sur les droits.
- **27.12.2026 (91)** — surmesure-elzak : **plan en 3 scènes et durée 38,7 s VALIDÉS**, formats 1920x1080 + 1080x1920. Maquette animée complète faite (aucun rendu 3D définitif) : `projects/surmesure-elzak/film/anim/`
  (`README.md` = ce qui est provisoire ; comps SM-Film-H / SM-Film-V ; `rendre.sh H|V`), voix prise 1 intacte + musique exacte de la réf. Livrée hors git :
  `renders/surmesure-elzak/film/PRIVE-maquette-animee-16x9.mp4` et `-9x16.mp4`. Villes = vraies vues du ciel Sentinel-2 (8.8.2025), Valère = photo Pexels 9151599, objets Poly Haven CC0. Droits : toujours AUCUN accord ;
  une pub en ligne demande aussi un numéro SUISA (`film/DROITS-MUSIQUE.md`). RIEN À PUBLIER. EN ATTENTE : verdict sur la maquette avant les 9–11 h de rendu final.
- **27.12.2026 (92)** — surmesure-elzak : maquette NON validée à cause du son (« trop séquencée »). Direction sonore V2 proposée (`projects/surmesure-elzak/film/DIRECTION-SONORE.md`, `son/V2/bande_son.py`) : 7 phrases sur 15 gardées aux
  mêmes instants (prise 1 intacte), même morceau plus présent (volume seul), 113 sons calés sur les gestes (vrais enregistrements CC0 + calculés, `CREDITS-SONS.md`), signature de 3 notes de cristal. Images identiques. Livré hors git :
  `PRIVE-COMPARAISON-son-avant-apres.mp4`, `PRIVE-maquette-son-V2-16x9.mp4` / `-9x16.mp4`. Droits musique toujours non obtenus : RIEN À PUBLIER. EN ATTENTE du verdict sur le son ; rendu définitif NON lancé.
- **28.12.2026 (93)** — Question de Zachary : la pub `ELZAK-pub-16x9-v2.mp4` (54,4 s, version 16:9 d'agence-elzak V4 AVEC la musique de la réf. Blink) est-elle conforme pour une pub payante YouTube ? Réponse : PAS en l'état. À corriger :
  (1) musique de la réf. sans droits → retirer / licence ; (2) logos WhatsApp, Gmail, Google Agenda, Sheets, Notion → icônes génériques (WhatsApp demande un accord pour la pub) ; (3) « Déjà dix réalisations » = concepts de marques
  fictives sur elzak.ch → le dire à l'écran et à la voix ; (4) « K » du logo final coupé. EN ATTENTE de son accord pour une V3 ; aucune vidéo modifiée.
- **28.12.2026 (94)** — Même question pour `ELZAK-uber-V4-musique.mp4` (c'était CETTE vidéo que Zachary voulait dire) : bloquée seulement par la musique de la réf. (instrumental de la pub Uber de @bezier_lab, sans droits).
  Images sans logo tiers, promesses vérifiées sur elzak.ch, archives domaine public, OSM crédité. Version sans musique `ELZAK-uber-V4.mp4` envoyée. Réserves : mise en scène reprise de @bezier_lab ; « Commente DEVIS » = Instagram,
  à remplacer par elzak.ch pour YouTube ; mélange tu (écran) / vous (voix). EN ATTENTE : version YouTube (musique sous licence + fin elzak.ch).
- **28.12.2026 (95)** — uber-elzak V5 pour pub YouTube (`Film5.tsx`, `Ville3.tsx`, comp UE-Film5, `son/mix_E.py`) : fin « Votre devis · Gratuit et sans engagement » puis « Demandez votre devis sur elzak.ch » (plus de « Commente DEVIS », ni à la voix ni à l'écran),
  « vous » partout. V4 intacte, aucune génération payante. Zachary affirme que la musique est autorisée pour la publicité (preuve non vue) → version avec musique livrée à sa demande : `renders/uber-elzak/ELZAK-uber-V5-YouTube-musique.mp4`
  (HORS git) + `ELZAK-uber-V5-YouTube.mp4` sans musique. EN ATTENTE du retour.
- **28.12.2026 (96)** — Zachary : « on avait dit qu'on allait créer la vidéo pour Elzak en entier » → production du FILM FINAL surmesure-elzak lancée (images indépendantes du son ; son V2 par défaut,
  verdict toujours attendu). Nouveaux fichiers `projects/surmesure-elzak/film/final/` (README) : verre recalculé aux temps du film (goutte → plaque sur « le mien », 5 perles → blocs sur « relances »),
  objets et tablette dans un vrai studio 3D, goutte → robot d'elzak.ch en relief, atelier en 45 000 grains. `file_calcul.sh h` (relançable, ≈ 9 h) → `assemble.sh h` → comp SM-Final-H ; puis 9:16
  (réglages `*_v.json` à écrire). Aucune génération payante. Musique de la réf. : toujours aucun droit prouvé → PRIVÉ, version sans musique à livrer aussi.
- **28.12.2026 (97)** — surmesure-elzak : BROUILLON du film final entier envoyé (`renders/surmesure-elzak/final/PRIVE-BROUILLON-film-entier-16x9.mp4`, 38,7 s, scènes 3D en 640 px : `brouillon.sh` →
  `assemble_brouillon.sh` → SM-Final-H, son V2 avec musique de la réf., PRIVÉ). Corrigé ensuite : carnet qui couvrait « Change de », « Sur » superposé à « métier », mention Copernicus ajoutée. Cadrages 9:16
  prêts (`config/*_v.json`). Zachary veut voir les tâches avec leur durée. Calcul définitif 16:9 en cours ; EN ATTENTE de son avis sur le brouillon.
- **28.12.2026 (98)** — surmesure-elzak : brouillon REFUSÉ pour le texte (« vrai texte publicitaire », « combler les blancs, trop de malaise »). Calcul définitif EN PAUSE (images faites gardées). Nouveau texte
  proposé : `projects/surmesure-elzak/film/texte-v2/` (idée : le logiciel qui s'adapte à vous ; voix continue). EN ATTENTE : son accord sur le texte + génération payante de Gabriel (2 prises).
- **28.12.2026 (99)** — surmesure-elzak : texte V2 accepté (« travaille »), 2 prises de Gabriel générées (≈ 1 300 caractères), prise 1 retenue. Film remonté sur cette voix continue : `film/final/Film2.tsx`, `temps_v2.json`,
  son `film/son/V3/` ; brouillon `film/final/brouillon2.sh` → `renders/surmesure-elzak/final/PRIVE-BROUILLON-texte-V2-16x9.mp4` (PRIVÉ, musique de la réf.). Calcul définitif EN PAUSE : à refaire aux nouveaux
  temps après son accord. EN ATTENTE du verdict sur ce brouillon.

# Langage de mouvement ELZAK

Objectif : reconnaître une vidéo ELZAK **avant** le logo. Quatre signatures : le *point signal*, les *cartes inclinées*, les *mots géants*, le *titre en deux temps*. Tout se meut avec la courbe maison.

## Courbe et rythme
- **Courbe maison `ease.elzak` = cubic-bezier(.16, 1, .3, 1)** (celle du site) : départ vif, arrivée longue et douce. Toute entrée.
- Mouvements de caméra : `ease.inOut` (.76, 0, .24, 1), 36 images.
- Sorties : `ease.in`, 10 images (moitié d'une entrée), souvent masquées par du flou de mouvement.
- Décalage standard 4 images (3 par mot). Rien n'entre en même temps, rien ne reste immobile > 90 images.
- Pulsation : un événement visuel toutes les 20–40 images ; respiration de 15 images minimum entre deux messages.
- Tempo musical : 100 BPM → un temps = 18 images ; les impacts tombent sur les temps (0, 18, 36, …).

## 1. Titres
- Révélation **par lignes masquées** : chaque ligne monte de 110 % → 0 dans un masque, flou 14 px → 0, opacité 0 → 1, 22 images, décalage 4. 
- **Deux temps** : la phrase 1 entre ; 10 images plus tard la phrase 2 (lavande/violet) entre en glissant de 24 px avec légère surcharge de ressort ; le mot-clé reçoit un unique pulse de luminosité.
- Sortie : la ligne monte et se floute, 10 images.
- Pas de machine à écrire, pas de rebond exagéré, pas de rotation de lettres.

## 2. Point signal (signature animée)
Un point magenta (#DE72E8, Ø 36 px) qui :
1. tombe/apparaît (hook) avec une onde concentrique ;
2. voyage d'un élément à l'autre en laissant un fil fin ;
3. sert de curseur/point de validation dans l'interface ;
4. devient l'antenne de la mascotte dans le logo.
Un seul point à l'écran. Il n'est jamais décoratif.

## 3. Cartes inclinées et profondeur
- Cartes en perspective 1600 px : centre droit, flancs rotateY ±18°, z −120 px, flou 6–10 px.
- Entrée : rotateY 40° → ±18°, translateY 80 px → 0, opacité, spring `card`, décalage 4–6.
- Caméra : dolly-in lent (échelle 1 → 1,06) pendant toute scène, parallaxe 3 plans (fond 0,25 / milieu 0,6 / avant 1).
- Les cartes ne flottent pas au hasard : leur trajectoire a un sens (se rassembler, s'aligner, se relier).

## 4. Mots géants
Mots de 330 px (noir sur clair, blanc 8 % sur sombre) qui traversent l'écran **derrière** les cartes, plus lentement qu'elles. Ils servent de **transition** : un mot géant balaie le cadre, masque la coupe, et la scène suivante apparaît derrière. Jamais plus de 2 mots à l'écran.

## 5. Transitions (jamais de fondu générique)
| Entre | Transition |
|---|---|
| clair → violet / violet → clair | **disque de bascule** : un cercle (centré sur le point signal) s'agrandit et révèle l'autre palette, comme `data-page` du site ; 24 images, ease inOut |
| problème → compréhension | **balayage de mot géant** + flou directionnel |
| cartes → système | **aspiration** : les cartes convergent vers le point signal |
| système → signature | **contraction** : le réseau se resserre en lockup |

## 6. Formes géométriques
- Fils : stroke-dashoffset 100 % → 0, 18 images ; nœuds qui « popent » à l'arrivée du fil.
- Cadre de repérage : 4 coins qui se ferment autour d'un objet analysé (précision).
- Pastilles : scale .92 → 1, flou → net.
- Barres d'étapes : remplissage séquentiel, 14 images par étape.

## 7. Interfaces
- Apparition : la carte monte (spring `card`), puis son contenu se révèle de haut en bas par lignes (décalage 3).
- Transformation : **une interface se déforme en une autre** (le contenu fond, le cadre se redimensionne) plutôt qu'une coupe.
- Curseur : le point signal devient curseur, appuie (scale .85 → 1), déclenche un état.

## 8. Lumière et profondeur
Un halo violet (`inkHalo`) derrière l'élément actif, jamais plus d'un glow à la fois. Grain 7 % sur les fonds violets. Ombres bleu nuit douces sous les cartes. Flou de mouvement directionnel (14 px) uniquement pendant les transitions rapides.

## 9. Signature sonore
Synthétisée (sobre, boisée, pas de « whoosh » cinéma) : 
- *tick* cristallin quand le point signal se pose ; 
- glissé grave doux (sub) sur chaque balayage de mot géant ; 
- **deux notes ascendantes** sur « Approuver » (le moment de validation humaine) ; 
- accord résolu et long sur le lockup final ; 
- nappe très discrète sous l'ensemble. Niveau : -16 LUFS intégrés, pics < -1 dBTP.

## 10. Ce qui ne bouge pas
Le logo (sauf son apparition), les textes pendant leur lecture, les marges. La stabilité fait la précision.

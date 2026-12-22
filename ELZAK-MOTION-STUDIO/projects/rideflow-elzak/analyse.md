# rideflow-elzak — analyse et reconstruction

Référence : pub d'appli vélo « RideFlow » (@sideeye.studioss), 720x1280, 30 i/s, 561 images (18,7 s), voix off anglaise + musique.
Copie hors git : `references/ref-rideflow/ref.mp4`. Notre version : 1080x1920, 30 i/s, 561 images, voix Gabriel (prise C_v4_2).

## Mesures (mesures/, hors images)
`blobs.py`, `m1.py`, `m2.py` (titre, flèche, ligne), `bbx.py` (boîtes par couleur : compteur, anneau, carte, iris, textes, carte de fin),
`tel.py` (contour sombre du téléphone → coins), `sift.py` (défilement de la carte, ajusté ty = 110,6 − 143·e^(−(i−306)/16,4)),
planches image par image (`planches/s1…s7.jpg`). Résultats dans `donnees.ts`.

## Carte des plans (images à 30 i/s) → ELZAK
| Images | Réf. | ELZAK | Voix ELZAK |
|---|---|---|---|
| 0–37 | « Every RIDE » flou → net, rétrécit (×1,07 → ×0,41), monte avec la caméra ; flèche qui traverse | « Ton TEMPS » | « Ton temps vaut de l'or. » 0,0–1,2 s |
| 23–62 | ligne bleue qui monte, recul caméra, plan de ville, pointe qui remonte la ligne | même geste sur un agenda (jours, heures, créneaux) | |
| 63–78 | la pointe s'envole, voile bleu clair | voile violet | |
| 75–137 | compteur 13 101 → 13 140 (valeurs relevées image par image), halo, 2 cartes, fusion en pilule | « copier-coller (exemple) », cartes Relances / Devis | « Arrête de le perdre en relances, en devis, en copier-coller » 1,5–4,4 s |
| 135–178 | anneau 7 → 75 → 753, statistiques, trait en orbite, l'anneau se réduit | « 753 tâches faites seules », Temps gagné / Relances auto (exemple) | « Elzak crée le logiciel… » 4,9 s |
| 178–207 | fond bleu, anneaux, carte « 5 days streak », mots | fond violet, carte « Relance automatique » (exemple), « Fixe tes règles / il s'en occupe » | « …qui fait le travail répétitif » |
| 208–286 | la carte devient la carte centrale d'un téléphone (coins mesurés), UI fantôme derrière, bascule, ligne qui sort du haut | écran « 12 h gagnées (exemple) », Devis / Relances / Factures | « …à ta place. Sur mesure. » |
| 283–326 | ligne verticale sur le plan, épingle qui monte (mesurée), étiquette | agenda qui défile, coche violette + « Relance envoyée · M. Keller (exemple) » | « Pensé pour ton métier. » |
| 326–345 | iris : le plan se referme en disque, puis point qui part à gauche | robot dans le disque (sur « Elzak » 11,2 s) | « Elzak. » |
| 345–390 | petit rond + « Next personal best » mot par mot, trait qui balaie | « Ton travail avance. » | « Ton travail avance. » 12,1 s |
| 381–440 | « RideFlow » zoom → net, icône vélo qui glisse depuis la droite (dépasse puis revient) | « ELZAK » + robot | |
| 440–561 | image noire, carte marine logo Instagram blanc → dégradé + pseudo | photo de Zachary (anneau blanc → violet) + @zachary.cmj + « Commente DEVIS » + « Devis gratuit et sans engagement · elzak.ch » | |

## Ce qui la rend bonne
1. Un seul objet porte tout le film (la ligne / le point) : chaque plan naît du précédent (titre → ligne → pointe → compteur → pilule → anneau → carte → téléphone → ligne → disque → point → logo).
2. Caméra toujours en mouvement, entrées rapides qui se posent longuement, petits dépassements (compteur, icône).
3. Alternance clair / couleur pleine sur les temps forts de la voix.
4. Une info par plan, très grande, centrée.

Non repris : voix, musique, logo Instagram, filigrane, textes, données et plan de ville de la réf.

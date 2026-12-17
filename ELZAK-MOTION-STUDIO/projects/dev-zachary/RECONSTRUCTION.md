# dev-zachary — Reconstruction fidèle de la référence (17.12.2026)

## 0. Les deux vidéos
- **A (référence)** : `references/dev-zachary/ref.mp4` (hors git) — **720x720 (carré 1:1), 30 i/s, 37,67 s, 1130 images**.
  Planches 4 i/s : `references/dev-zachary/f4/planche_0..9.jpg`.
- **B (ce qui a été produit)** : aucun film n'avait encore été rendu ; la seule sortie était les **7 styleframes**
  `projects/dev-zachary/styleframes/SF1..7.jpg` (1080x1920). C'est elles qui ont été comparées.

## 1. Pourquoi B ne ressemblait pas à A (causes)
| # | Cause | Effet |
|---|---|---|
| 1 | **Format changé** : 9:16 (1080x1920) au lieu du carré 1:1 de A, par habitude du studio | cadrage, proportions et vide autour des éléments faux partout |
| 2 | **Storyboard réinventé** au lieu de reconstruit : scènes fusionnées/supprimées (or + barre IA, mot par mot « land my first client », carte zoomée, iris, logo final) | structure et rythme différents |
| 3 | **Échelle typographique** : textes 150–250 px sur 1080 de large (« design de pub ») ; dans A les textes font ≈ 7 % de la hauteur, phrases longues et légères | densité et hiérarchie différentes |
| 4 | **Couleurs de scène** : A alterne blanc cassé / bleu clair / bleu nuit / or / noir ; B réduit tout à blanc + nuit violette | ambiance différente |
| 5 | **Pas de caméra** : A panote en continu (suit la frappe, glisse d'un élément à l'autre, flou de mouvement, coups de fouet, iris) ; B = images fixes | langage motion absent |
| 6 | **Éléments simplifiés** : nuage de 10 icônes en anneau 3D → 6 tuiles éparses ; carte compteur avec curseur et halo → carte statique ; bulles de messages et calendrier absents des styleframes | densité graphique perdue |
| 7 | **Fin réinventée** (« Suis le défi » typographique) au lieu de : nom lumineux → logo blanc → logo en dégradé + @compte | fin non reconnaissable |

## 2. Comparaison scène par scène (A → B → correction)
| Scène A (temps) | Ce qu'il y a dans A | B (styleframes) | Correction |
|---|---|---|---|
| 1 Accroche 0,0–1,7 | fond #F6F4F5, « Hey I'm a motion designer. » ≈ 75 px (rapporté à 1080), mots qui surgissent avec flou et couleur rose, « a » surélevé, 4 émojis 3D aux coins, filigrane IG + @ en haut à droite | texte géant 168 px, tuiles 3D grandes, 9:16 | carré ; « Salut, je suis développeur. » ≈ 76 px, mots en flou→net, accent violet ; 4 petites tuiles 3D (≈ 80 px) aux mêmes places ; filigrane robot + @ZACHARY.CMJ |
| 2 Coup de fouet 1,75 | panoramique horizontal flou vers la droite → fond bleu clair dégradé | absent | même coup de fouet, fond dégradé lavande/violet clair (bleu → violet ELZAK) |
| 3 Nom 2,0–3,6 | « my name is krish » ≈ 90 px blanc, mots décalés en hauteur qui se posent, 4–5 étincelles blanches, sortie floue mot par mot | « Zachary » géant 230 px sur violet saturé | « je m'appelle Zachary » ≈ 90 px, mêmes décalages, mêmes étincelles, fond clair dégradé |
| 4 Défi 3,6–5,1 | pilule noire floue qui grandit ; « challenging myself » 32 px dans pilule noire ; **anneau de 10 icônes 3D** en orbite inclinée, flou de vitesse, puis tout recule | pilule 70 px + 6 tuiles fixes | pilule « Mon défi » 32 px ; anneau de 10 tuiles de verre 3D (Three.js) en orbite, flou, recul |
| 5 Compteur 5,1–7,1 | carte grise carrée (≈ 630 px) : pilule « − 1000 $ + », remplissage bleu de gauche à droite, « $0 / $1000 » ; zoom avant, halo bleu, étiquette « video editing » tapée | carte statique 9:16 | même carte : « − 180 h + », remplissage violet, « 0 h / 180 h », halo violet, étiquette « 1 mois d'un employé » tapée ; compte calé sur « 180 » (8,0 s) → scène prolongée à 8,8 s |
| 6 Or 7,1–9,2 | noir → dégradé or, curseur jaune lumineux, frappe « For the last few years » 72 px, caméra qui suit | absent | dégradé violet sombre, curseur lavande lumineux, frappe « Ce que j'aime le plus » (sans voix : phrase non enregistrée), 8,8–9,9 s |
| 7 Barre IA 9,2–13,7 | bleu nuit ; grande barre de saisie (plus large que l'image), frappe avec mots surlignés en bleu, outils (+, pièce jointe, « Flash ▾ », micro, envoi bleu), caméra qui suit ; menu « Right now / I have / zero clients » sélection qui descend | barre statique, menu « exemples » | même barre générique, frappe « créer des outils pour les entreprises », outils neutres, menu « Aujourd'hui / pas d'audience / pas d'agence » calé sur la voix |
| 8 Pilules 13,7–15,6 | barre segmentée verre « No audience / No agency / behind me », sélection qui glisse, zoom avant, **iris circulaire** vers le blanc | statique | « Pas d'audience / Pas d'agence / Juste moi » calé sur la voix (13,6 / 14,1 / 14,6), zoom, iris |
| 9 Bulles 15,7–19,3 | bulles bleues type message « Just an obsession with » / « creating better videos » + « Read 3:15 PM », caméra qui dérive, zoom flou de sortie | absent | bulles violettes génériques « Et une obsession : » / « que l'IA fasse les tâches les plus ennuyeuses » + « Lu 15:15 » |
| 10 Réseaux 19,4–22,6 | fond bleu clair ; « I'll be posting on » mots colorés qui tombent ; carte carrée avec icône réseau (IG → X → YouTube), flèches bleues, main-curseur qui clique | absent | mêmes éléments ; icônes **génériques** (appareil photo « Instagram », mallette « LinkedIn ») — règle : aucun logo tiers |
| 11 Keep 22,7–25,7 | « I'll keep making » (accent rose) sur blanc, « keep posting » → bascule noir, « and see what happens » qui défile, mots flous | absent | « Je crée » (accent violet) blanc ; « je poste » → noir ; « jusqu'à ce qu'un logiciel » défile |
| 12 Mots 25,7–27,0 | un mot à la fois, gras ≈ 117 px, flou de bord : land / my / first / client | absent | fasse / le mois / d'un / employé (sur la voix) |
| 13 Calendrier 27,0–29,8 | le mot devient un carré violet → point bleu « 15 » → bande de jours 15→21 qui défile, grille 7-14 / 23-30, « ? » sur 21, flou de sortie | absent | identique, accent violet, « ? » à 29,0 |
| 14 Excitant 29,8–32,0 | noir, « and that's what makes it exciting » qui défile, « exciting » bleu, sortie en zoom radial | absent | « Et c'est ça qui est excitant », « excitant » lavande, zoom radial |
| 15 Fin 32,0–37,7 | nom lumineux (halo blanc) → logo IG blanc + @THE_KRISHRAY (police condensée) → logo en dégradé de couleur → blanc ; nom flou derrière | « Suis le défi. » typographique | « Suis le défi » lumineux → robot ELZAK blanc + @ZACHARY.CMJ → robot aux couleurs du vrai logo ELZAK → blanc ; texte flou derrière |

## 3. Plan technique
- Format **1080x1080, 30 i/s, 37,7 s (1131 images)** — format et cadence de A.
- `projects/dev-zachary/Film.tsx` (comp `DZ-Film`) : une scène = une fonction du temps ; caméra par scène (translation/zoom)
  avec flou directionnel proportionnel à la vitesse (filtre SVG, technique du composant « Vent » de Connais V4).
- Icônes 3D : Three.js (RoundedBox + verre physique), un seul canevas par scène (anneau en vraie 3D).
- Voix : `son/placer_voix.py` place chaque phrase à l'instant de la phrase équivalente de A → `lab/public/dev-zachary/voix_placee.wav`.
- Musique : aucune intégrée (rap US ajouté par Zachary dans Instagram).
- QA : extraction 4 i/s du rendu, planches côte à côte A | nouveau, corrections, nouveau rendu.

## 4. Résultat (17.12.2026)
- Film : `Film.tsx` (comp **DZ-Film**, 1080x1080, 30 i/s, 1131 images = 37,7 s), son `son/mix_film.py` → `lab/public/dev-zachary/mix_film.wav`
  (voix de Zachary placée + bruitages légers, −14,4 LUFS, −1,9 dBTP, aucune musique).
- Livrables (hors git) : `renders/dev-zachary/ELZAK-dev-zachary-carre.mp4` (CRF 17), `COMPARAISON_ref_vs_elzak.mp4` (référence | ELZAK côte
  à côte, son ELZAK), `couverture.jpg`, planches `cmp_final/`.
- Coupes de la référence mesurées image par image (et reprises à l'image près) : coup de fouet 1,87 · carte → noir 7,33 · barre → pilules 13,80 ·
  iris 15,83–15,97 · bulles → réseaux 19,43 · blanc → noir 24,37 · éclairs 24,80 / 24,87 · éclairs 30,07–30,17 · éclair 31,03 · zoom radial 32,10 ·
  logo 33,63. (Les premières planches à 4 i/s étaient décalées d'environ 0,15 s : corrigé par extraction image exacte.)

## 5. Boucle QA (6 rendus)
| Rendu | Écarts trouvés en comparant côte à côte | Correction |
|---|---|---|
| v1 | échantillonnage décalé ; anneau trop tôt ; texte frappe trop petit ; barre trop sombre, flou de suivi ; zoom pilules flou ; bulles décalées | relevé des coupes exactes, recalage de toutes les scènes |
| v2 | anneau visible avant 4,1 s ; compteur à 0 au lieu de presque plein ; zoom pilules flou ; calendrier flou ; sortie réseaux trop tardive ; logo final sombre | anneau 4,05 ; compteur 140→180 ; zoom net ; caméra calendrier relevée sur le point ; logo en dégradé des vraies couleurs ELZAK |
| v3 | jours de la bande effacés derrière le point ; zoom final flou ; logo / pseudo trop hauts | corrigé |
| v4–v5 | 9 puis 3 images presque vides aux raccords (5,2 · 19,4 · 22,7 · 24,0 · 25,2 · 27,2) ; tenues figées | chevauchements de scènes, dérives lentes |
| final | 0 image vide ; seule tenue immobile = logo final (immobile aussi dans la référence) | — |

## 6. Écarts restants, volontaires
1. Couleurs : bleu / or / rouge / rose de la référence → violet ELZAK, lavande et encre (accent unique de la marque).
2. Logos Instagram / X / YouTube → icônes génériques + nom écrit (règle : aucun logo de marque tierce) ; 2 réseaux au lieu de 3 (pas de 3e clic).
3. Émojis 3D → tuiles de verre 3D (Three.js) aux mêmes places et tailles.
4. 9,3–12,9 s : pas de voix (la phrase « Ce que j'aime le plus… » n'est pas dans l'enregistrement de Zachary) ; le texte tapé la porte.
5. Mots seuls : début 25,2 s au lieu de 25,63 s pour rester calés sur la voix (« fasse le mois d'un employé »).
6. Menu déroulant « Aujourd'hui / je pars / de zéro » : reformulation de « pas d'audience, pas d'agence » (aucune affirmation sur ELZAK).
7. Police condensée du pseudo : Inter gras resserré (pas de police condensée libre installée).

## 7. V2 (17.12.2026) — voix entière
Retour de Zachary : des mots manquaient. Cause : la V1 découpait la voix en 12 morceaux, certaines coupes tombaient dans un mot
(« employé », « moi », « crée », « poste ») et des bouts entre deux morceaux étaient perdus. V2 : `son/placer_voix2.py` place 8 phrases
ENTIÈRES, coupes uniquement au point le plus calme de chaque pause ; contrôle automatique (tous les mots placés, aucun chevauchement) puis
transcription du rendu final comparée à l'enregistrement : 100 % des mots présents, dans l'ordre. `Film2.tsx` (comp DZ-Film2) : textes
recalés sur cette voix (« Je crée » 23,15, « je poste » 23,67, mots seuls dès 24,6). Son `son/mix_film2.py` → `mix_film2.wav`.
Rendu : `renders/dev-zachary/ELZAK-dev-zachary-carre-V2.mp4` (0 image vide, −14,4 LUFS).

## 8. V3 « entraînante » (17.12.2026) — `Film3.tsx`, comp DZ-Film3, 27,7 s
Retour de Zachary sur la V2 : (1) la barre de saisie affichait « Ce que j'aime le plus : créer des outils pour les entreprises »
alors que rien n'était dit (cette phrase n'existe pas dans son enregistrement) ; (2) « trop séquencé, pas d'entrain ».
- Voix (`son/placer_voix3.py` → `voix_placee3.wav`) : les 8 phrases entières bout à bout, pauses resserrées à ~0,4 s
  (0,08 s avant le 1er mot, 0,15 s après le dernier, 0,20 s d'écart). Aucun mot retiré, aucune accélération de la voix.
- Images : celles de la V2, « déformées dans le temps » (`warp3.ts`, généré par le même script) : vitesse normale pendant
  que Zachary parle, accéléré (×4 à ×7, flou de vitesse) entre deux phrases → plus aucun temps mort.
- La scène de la barre de saisie (texte non prononcé) est retirée ; « Aujourd'hui… » enchaîne directement sur les pilules,
  calées sur ses mots (« juste moi » = 3e pilule).
- Mix `son/mix_film3.py` → `mix_film3.wav` (bruitages V2 reportés sur la nouvelle durée, sans musique).
- QA : 831 images, 0 image vide, seule tenue fixe = logo final ; −14,6 LUFS, −2,2 dBTP ; transcription : 100 % des mots.
- Musique : « On Your Own » (Lil Tecca) demandée → jamais intégrée ; Zachary l'ajoute dans Instagram. Aperçu calé possible
  hors git si le fichier audio du passage est fourni.

## 9. V4 — voix HD (17.12.2026) — `Film4.tsx`, comp DZ-Film4 (images identiques à la V3)
Zachary : « ce qui gâche tout, c'est la qualité du son de ma voix ». Mesure : l'enregistrement téléphone n'a quasiment rien
au-dessus de 8 kHz (0,004 % de l'énergie) → son « téléphone », étouffé.
- `voix/zachary/restaurer.py` : restauration IA gratuite et locale (Resemble Enhance, modèle public, CPU) sur
  `enregistrement_declic.wav` → `VOIX_zachary_restauree_*.wav`. Brillance reconstruite (×15 au-dessus de 8 kHz) MAIS déformation
  de 2 passages (« sur Instagram et LinkedIn », « jusqu'à ce qu'un ») → non utilisée seule.
- `voix/zachary/hybride.py` : sous 4 kHz (les mots) = enregistrement réel débruité (DeepFilterNet), au-dessus = aigus restaurés
  par l'IA, coupure à phase linéaire, alignement fin → `VOIX_zachary_hybride_4000.wav`. Transcription : tous les mots intacts.
- Chaîne : passe-haut 80 Hz, −2,5 dB à 250 Hz, +1,5 dB à 3,2 kHz, dé-esseur, +2 dB au-dessus de 9 kHz, compresseur 3:1,
  loudnorm → `VOIX_zachary_HD.wav`. Écoute comparative : `AVANT_APRES_HD_11s.wav` (ancienne | silence | HD).
- `son/placer_voix4.py`, `son/mix_film4.py` (mêmes timings que la V3), aperçu musique `son/apercu_musique4.py` (hors git).

## 10. V5 — voix « clarté » (17.12.2026) — `Film5.tsx`, comp DZ-Film5 (images identiques)
Demande : mieux comprendre malgré le zozotement et l'articulation, et une voix plus belle.
- Mesure objective `voix/zachary/evaluer.py` : taux d'erreur de mots de 3 transcriptions automatiques (Whisper base / small /
  medium) contre le vrai texte. Constat : les traitements V2–V4 n'amélioraient pas la compréhension (brut 11,3 %, HD 13,7 %) ;
  le dé-esseur affaiblissait les « s » déjà faibles ; DeepFilterNet lissait les consonnes. **La musique est le vrai problème** :
  voix + rap à −14 dB = 28–33 % d'erreurs.
- `voix/zachary/clarte.py` : renfort des consonnes (+5 dB sur les sons faibles et aigus, attaques), renfort des « s » (+4 dB,
  4,5–9 kHz, seulement sur les sons sifflants), présence 2,5 kHz, retrait du son caverneux 320 Hz, pas de dé-esseur. Base
  retenue (variante d) : enregistrement sans DeepFilterNet + aigus restaurés (hybride). → `VOIX_zachary_clarte_d.wav`.
- Aperçu musique V5 : musique −14 dB, −23 dB sous la voix, creux 1–5 kHz → 11,3 % d'erreurs avec musique (aperçu V4 : 14,3 %).

## 11. V6 (17.12.2026) — `Film6.tsx`, comp DZ-Film6 (images identiques)
- Voix : finition testée (`voix/zachary/finition.py` : chaleur + excitateur + compression parallèle ± petite pièce) → plus ronde
  mais MOINS compréhensible (15–17 % d'erreurs contre 11 %) → non retenue. Retenue : chaleur seule (+2 dB 150 Hz, −1,5 dB 450 Hz)
  sur la voix clarté → `VOIX_zachary_finale_i.wav` (11,7 % = aussi clair que la V5, plus rond).
- Aperçu musique `son/apercu_musique6.py` (hors git) : musique plus forte (−9 dB) ; baisse à −21 dB et étouffée (passe-bas 500 Hz)
  sur « Je ne sais pas combien de temps ça va me prendre » ; revient fort sur « Et c'est ça qui est excitant » ; −3 dB sur le logo
  final ; baisse + creux 1–5 kHz sous la voix gardés. Compréhension avec musique : 15,7 % d'erreurs.

## 12. V7 — voix « nette » SANS IA (17.12.2026) — `Film7.tsx`, comp DZ-Film7 (images identiques)
Zachary : la voix sonne « sous l'eau », « poussiéreuse », « buée ». Cause : l'enregistrement perd ses aigus au-dessus de 6 kHz
(−30 à −40 dB) = buée ; et les aigus reconstruits par l'IA (Resemble Enhance), le débruitage IA et le renfort des consonnes
trame par trame ajoutent des artefacts « gargouillants » = sous l'eau. V7 repart de `enregistrement_declic.wav` SANS aucune IA
(`voix/zachary/net.py`) : retrait du son « boîte » (−2/−3/−1 dB à 220/380/700 Hz), compensation des aigus du téléphone (+2/+4 dB à
3/4,8 kHz, +7 dB au-dessus de 6 kHz), excitateur harmonique (brillance tirée de la voix elle-même), porte douce, compression légère.
Variante B retenue (13,3 % d'erreurs) ; C plus brillante proposée. Écoute : `COMPARAISON_V6_netB_netC.wav`.

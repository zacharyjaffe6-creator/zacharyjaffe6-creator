# Storyboard ELZAK — dev-zachary (À VALIDER par Zachary)
Durée ≈ 37 s = ≈ 2220 images à 60 i/s · 1080x1920 · accent violet #5B4BF0 · voix IA masculine FR · rap US ajouté dans Instagram.
Même déroulé, mêmes types d'animation que la référence ; tout est recréé (aucun asset de la référence).

## Texte (voix) — ≈ 500 caractères ≈ 31 s
1. Salut, je suis développeur… et je m'appelle Zachary.
2. Mon défi : créer un logiciel qui abat le travail d'un employé en un mois. Environ 180 heures.
3. Ce que j'aime le plus : créer des outils pour les entreprises.
4. Aujourd'hui, pas d'audience, pas d'agence. Juste moi.
5. Et une obsession : laisser l'IA faire les tâches les plus ennuyeuses des entreprises.
6. Dès aujourd'hui, je poste sur Instagram et LinkedIn.
7. Je crée, je poste, jusqu'à ce qu'un logiciel fasse le mois d'un employé.
8. Je ne sais pas combien de temps ça va prendre… et c'est ça qui est excitant.
« 180 heures » = calcul, pas une donnée d'elzak.ch : temps plein suisse ≈ 42 h/semaine × 52 / 12 ≈ 182 h → affiché
« ≈ 180 h / mois · base 42 h/semaine ».

| # | temps | image | mouvement / caméra | outil | son |
|---|---|---|---|---|---|
| 1 | 0–2 | fond clair, « Salut, je suis **développeur** » (typos mêlées, « développeur » violet), objets 3D : clavier, écran, accolades { } | mots qui surgissent, objets qui flottent, poussée caméra | Blender (objets) + GSAP | pops |
| 2 | 2–3,5 | dégradé violet profond, « je m'appelle **Zachary** », étincelles | zoom + scintillement | Remotion | impact |
| 3 | 3,5–5 | pilule floue qui grandit, nuage d'icônes métier en verre 3D en orbite (agenda, factures, e-mail, tableur, horloge, chat), pilule noire « Mon défi » | orbite 3D, mise au point flou → net | Three.js (verre liquide) | whoosh |
| 4 | 5–7 | carte verre : compteur **0 h → 180 h**, jauge « 1 mois d'un employé », étiquette « logiciel » | compteur qui défile, jauge qui se remplit | GSAP + verre | ticks + impact à 180 |
| 5 | 7–8 | fond sombre, frappe « Ce que j'aime le plus », curseur violet lumineux | dissolution en pixels | Remotion | frappe |
| 6 | 8–12 | barre de saisie générique (aucune marque), frappe « créer des outils pour… », menu : logiciels · sites web · automatisations · support client · agents IA | frappe + menu déroulant | Remotion | pops |
| 7 | 12–16 | pilules segmentées en verre « Pas d'audience / Pas d'agence / Juste moi », surbrillance violette qui glisse | glissement | verre | pop ×3 |
| 8 | 16–18 | bulles de messages (génériques, violettes) « Une obsession : » / « laisser l'IA faire les tâches ennuyeuses » + « Lu » | bulles qui montent | Remotion | pops |
| 9 | 18–22 | « Je poste sur », carrousel : icône appareil photo générique « Instagram » → icône mallette « LinkedIn » (noms en texte, aucun logo), curseur | carrousel qui tourne | GSAP | whoosh + clic |
| 10 | 22–25 | blanc → noir : « Je crée », « je poste » | flou, inversion | Remotion | impacts |
| 11 | 25–29 | point violet → calendrier, bande de jours qui défile, « ? » sur un jour | morphing | GSAP | riser |
| 12 | 29–31 | noir, « et c'est ça qui est **excitant** » | mots qui tombent | Remotion | — |
| 13 | 31–37 | quasi-silence → HIT : robot ELZAK monochrome en signature, « @zachary.cmj » lumineux, « Suis le défi » (ou « Commente DEVIS »), elzak.ch · Sion, Valais | lueur, révélation, aucun rebond | Remotion | silence + hit |

## Assets réels nécessaires
| asset | source | licence |
|---|---|---|
| logo robot | elzak.ch (assets/logos) | ELZAK |
| HDRI studio | Poly Haven | CC0 |
| objets 3D (clavier, écran) | modélisés dans Blender | maison |
| voix | ElevenLabs (voix masculine FR, à valider) | abonnement |
| bruitages | 4 sons ElevenLabs déjà existants (réutilisés) | abonnement |

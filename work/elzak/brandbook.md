# Brandbook Motion — ELZAK

Tout vient du site réel (voir `brand-audit.md`). Les valeurs numériques sont dans `theme.ts`. 

## 1. Positionnement exprimé par l'image
ELZAK ne vend pas « un site » ou « une automatisation » : il **change la façon dont une entreprise travaille**. Trois preuves doivent être visibles, par l'image et non seulement par le texte :
1. **Sur mesure** — l'outil prend la forme du métier (des cartes qui s'alignent sur la façon de travailler de l'entreprise).
2. **IA sous contrôle** — l'IA prépare, une personne valide (étapes + bouton *Approuver*).
3. **Propriété** — code, données, accès : à l'entreprise (cartes « Votre code / Vos données / Vos accès »).
Qualités : précision, calme, confiance, ambition. Jamais tapageur, jamais gadget.

## 2. Couleur
| Usage | Couleur |
|---|---|
| Fond sombre signature | dégradé violet #24097F → #12044A + flare #6C2EEE (haut-gauche) + glow #C6BEF2 (bas) |
| Fond clair | papier #F5F5F8, halo blanc en haut |
| Texte clair / sombre | #FFFFFF / #0A0A10 (secondaire #3A3A44) |
| **Accent** | violet-indigo #5B4BF0 (mot-clé sur fond clair) |
| **Signal** | magenta #DE72E8 — *le point signal* : un seul à la fois, toujours porteur de sens |
| 2e phrase sur violet | lavande #ADA7F2 |
| Mascotte / interfaces | bleu nuit #16279B, cobalt #3155CE/#1360EE, antenne magenta |

Règles : 60 % neutre, 30 % violet profond, 10 % accent/signal. Le magenta ne remplit jamais une surface, il marque un point. Contrastes calculés (WCAG) : blanc sur #14054F 18,0:1 ; lavande #ADA7F2 sur #14054F 8,2:1 ; texte #0A0A10 sur papier 18,1:1 ; #3A3A44 sur papier 10,3:1 ; #5B4BF0 sur papier 5,2:1 (réservé aux titres et mots ≥ 38 px) ; magenta #DE72E8 sur #14054F 6,6:1. Gris #8A8A96 sur papier : **3,1:1, insuffisant pour du texte** — micro-labels décoratifs seulement (jamais de texte porteur de sens). Pas de dégradé arc-en-ciel ; pas de glow sans cause (un glow = un élément « actif »).

## 3. Typographie
- **Hanken Grotesk** — titres, 500, −0,04 em, interligne 0,93. Wordmark : 600, +0,08 em, majuscules.
- **Inter** — texte, interfaces, 500.
- Principe signature : **titre en deux temps** — phrase 1 en blanc (ou noir), phrase 2 en lavande (ou violet) : « Votre travail avance. / *Même quand…* ». Le mot-clé est coloré, pas italique (ELZAK n'utilise pas d'italique serif : on ne copie pas la référence).
- Micro-labels MAJUSCULES, +0,14 em, 24 px, avec compteur « 02 / 05 ».
- Hiérarchie (canevas 1080) : hero 148 · h2 112 · h3 76 · titre 52 · corps 38 · micro 24. Maximum 7 mots par titre, 3 lignes.
- Zone de sécurité smartphone : marges 72 px, 168 px en haut, 200 px en bas.

## 4. Formes et matières
- **Carte inclinée** (signature n°1) : rectangle à rayon 44, ombre bleu nuit douce, rotateY ±18° en perspective 1600 px. Carte centrale droite, cartes latérales inclinées et floutées.
- **Panneau violet arrondi** : rayon 64, flare + glow + grain.
- **Mots géants** (signature n°2) : 330 px, noir sur clair (ou blanc 8 % sur sombre), qui défilent derrière les cartes.
- **Pilule** 999 px : états (« Prototype », « Validé par une personne »), boutons.
- **Étapes** : 5 segments de progression (Analyser · Organiser · Préparer · Vérifier · Votre accord).
- **Fils de liaison** : traits fins 2 px avec nœuds circulaires, qui se tracent. Ils expriment « les outils communiquent ».
- Textures : grain fin 7 % uniquement sur les fonds violets. Aucune texture sur les cartes.

## 5. Interfaces
Interfaces vectorielles dessinées pour la vidéo, dans la langue du site : fond blanc/papier, texte Inter, une accroche en bleu, pastilles d'état, boutons noirs ou blancs. Elles montrent des **actions** (instruction, étapes, validation), pas des tableaux de bord décoratifs. Toute interface porte « Démonstration illustrative · données fictives ». Aucun logo tiers, aucun nom de client.

## 6. Logo et monogramme
- Logo officiel = **mascotte SVG + wordmark « ELZAK »** (Hanken 600, +0,08 em). Fichiers : `public/elzak/logo/`.
- Proportions mesurées sur la nav du site (DOM) : mascotte 22 × 22 px pour un mot de 15,5 px, soit **hauteur mascotte = 1,42 × corps du mot** ; espace mascotte-mot 8 px = **0,36 × hauteur de la mascotte**, alignés au centre vertical. Ne pas déformer, ne pas recolorer, ne pas ajouter d'ombre autre que celle d'origine.
- Versions : horizontale (nav), verticale (signature, comme le film officiel), mascotte seule (icône).
- **Monogramme animé** : la mascotte réduite à son *point signal* (l'antenne magenta). Le point signal voyage dans toute la vidéo et devient l'antenne du logo à la fin — ELZAK est reconnaissable avant l'apparition du logo.
- Mascotte : usage restreint (logo + moment Super Agent). Jamais en décor, jamais de visage ajouté, expressions limitées à celles du site (clignement, « réflexion » = glow magenta, saut).

## 7. Interdits
Robots/cerveaux génériques, icônes IA flottantes, dégradés néon, chiffres de résultat inventés, faux logos de clients, templates « tech » bleus, texte long. Aucun italique serif, aucun vert, aucun élément de la vidéo de référence (texte, icône, logo).

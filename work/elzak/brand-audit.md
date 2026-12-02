# Audit de marque ELZAK — site officiel https://www.elzak.ch/

Audit réalisé le 2026-12-01 depuis le site en production : HTML, CSS (variables), polices, SVG, JS, 6 pages capturées avec Chromium (1440×900), textes lus en intégralité, et le film officiel `videos/super-agent-film.mp4` (1080×1080, 12 s).
Accès : le proxy de la session bloquait le domaine ; il a été autorisé via un environnement dédié. Sources conservées dans `work/elzak/site-src/` (CSS, HTML) et `work/elzak/site-shots/` (captures).

## Ce qui a été vérifié (valeurs lues, pas supposées)
### Couleurs — variables CSS `commun-*.css`
| Rôle | Variable | Valeur |
|---|---|---|
| Encre (fonds sombres) | `--color-ink` / `--color-ink-2` | #06050B / #0F0E17 |
| Papier | `--color-paper` / `--color-page` | #F5F5F8 / #E6E7EC |
| Texte | `--color-text` / `-2` | #0A0A10 / #3A3A44 |
| Gris | `--color-mute` / `--color-mist` | #8A8A96 / #B6B5C2 |
| **Accent** | `--color-accent` | **#5B4BF0** (violet-indigo) |
| **Signal** | `--color-signal` | **#DE72E8** (magenta) |
| Lavande (2e phrase des titres) | `--color-lavender` | #ADA7F2 |
| Corps violet | `--violet-body` | dégradé 180° #24097F → #19065F → #14054F → #12044A |
| Flare violet | `--violet-flare` | radial 78%×72% en haut-gauche : #6C2EEE → #4214B0 → transparent |
| Glow bas | `--violet-glow` | radial en bas : #C6BEF2 → #6C5CB6 → transparent |
| Halo | `--ink-halo` | radial #7868EC → transparent |
| Grain | `--grain` | texture SVG (bruit) en surimpression |
Mascotte/logo (SVG) : #16279B (bleu nuit), #0E1A76, #3155CE / #4468DE / #2440B4 (bleu), #1360EE (yeux), #C93FD4 / #DE72E8 / #F0A6F7 (antenne magenta).
Film officiel : fonds clairs bleutés, accent bleu #1360EE-like, lockup sombre final.

### Typographie
- **Hanken Grotesk** (variable 100–900, auto-hébergée) = titres. Hero : 500, taille `clamp(44px,7.4vw,128px)` (79,2 px mesurés), interlettrage **−0,04 em** (−3,168 px), interligne **0,93**.
- **Inter** (variable) = texte, boutons (500, 15 px), micro-labels.
- Wordmark « ELZAK » dans la nav : Hanken Grotesk **600**, majuscules, interlettrage **+0,08 em** (1,24 px à 15,5 px).
- Échelle : giant 176 / hero 128 / h2 92 / h3 54 / title 32 / stat 40 / body 17 / small 13 / micro 11,5.
- Micro-labels MAJUSCULES espacés (« CE QUE NOUS FAISONS », « PROTOTYPE · DONNÉES FICTIVES ») et compteurs « 01 / 07 ».

### Formes et composants
- Rayons : bouton 12 px, carte `clamp(16,1.55vw,22)`, panneau `clamp(18,2.6vw,32)`, pilules 999 px.
- Hero et pages de service : **grand panneau violet arrondi** (corps + flare + glow + grain) sur une page papier.
- **Cartes produit inclinées en 3D** (perspective 1600 px) en carrousel, avec de **gigantesques mots noirs** (« Logiciels internes », « Automatisations ») qui défilent derrière.
- Nav en pilule flottante (verre dépoli) ; boutons pleins noir/blanc + variantes translucides (`rgba(255,255,255,.08)`) ; pastilles « Prototype », « VALIDÉ PAR UNE PERSONNE ».
- Interface Super Agent : instruction, **5 étapes** (Analyser · Organiser · Préparer · Vérifier · Votre accord) en barres de progression, carte « Deux actions à valider » avec **Modifier / Approuver**.
- Pas d'illustrations ni de 3D temps réel (aucune occurrence de three.js / WebGL) : la « 3D » est du CSS (perspective + rotations).

### Animations déjà présentes
- **GSAP** + ScrollTrigger. Courbe maison `--ease-elzak: cubic-bezier(.16,1,.3,1)` (expo-out) ; GSAP `expo`, `power3`, `power4`, `power2.in` pour les sorties.
- Transitions : 0,3–0,6 s ; boutons 0,45 s ease-elzak. `prod-pop` : entrée opacité 0 + translateY 18 px + scale .985.
- Mascotte : clignement (6,5 s, scaleY .12), « think » (glow magenta pulsé 1,1 s), saut (0,7 s, −7 %).
- Support de `prefers-reduced-motion`.

### Logo
- **Logo = mascotte + wordmark**. La mascotte est un SVG vectoriel (favicon.svg 64×64 ; version 320×360 avec dégradés et ombre, récupérée dans le DOM). Le wordmark est du texte HTML (Hanken 600 +0,08 em), pas un fichier image.
- Variantes vues : mascotte + « ELZAK » horizontal (nav) ; lockup vertical « mascotte / ELZAK SUPER AGENT » sur fond sombre (film officiel).
- Récupérés : `studio/public/elzak/logo/elzak-mark.svg`, `elzak-mascot.svg`. Polices : `studio/public/elzak/fonts/`.

### Personnalité et ton
Franc, mesuré, anti-bluff : « Rien ne part sans votre accord », « Prototype », « données fictives », « Nous ne publions pas de liste de clients, car il serait trompeur d'en inventer une ». Fondé en 2026 à Sion ; un développeur + un associé sécurité des données. Hébergement en Suisse si données clients. Code, données, accès à vous dès la facture soldée. Phrases courtes à deux temps (blanc puis lavande) : « Votre travail avance. / Même quand les tâches s'accumulent. »

## Ce qui n'a pas pu être vérifié
- Les pages non capturées (≈ 40 pages de services, secteurs, guides, zones) : seules l'accueil, Super Agent, CRM, site 3D, À propos, Automatisation, Tarifs ont été lues (textes) ; 6 capturées en images.
- Les 5 démos `/realisations/*` (sites de concepts) n'ont pas été explorées : ce sont des projets fictifs, hors identité d'ELZAK.
- Aucun fichier de charte graphique officielle n'existe sur le site ; les règles ci-dessous sont **déduites du site réel**, pas d'une charte ELZAK.
- Je n'ai pas accès à une version du logo hors mascotte (wordmark seul en vectoriel) : il est reconstruit à partir de la police et des valeurs mesurées.

## Points d'attention
1. **Mascotte vs « pas de robots clichés »** : la mascotte *est* le logo officiel. Elle sera utilisée avec retenue (logo, moment Super Agent), jamais comme décor.
2. **Honnêteté** : le site signale tout ce qui est fictif ou prototype. La vidéo doit faire de même : pas de chiffres inventés, pas de faux clients, mention « Démonstration illustrative · données fictives » quand une interface est montrée.
3. Deux familles de bleu coexistent (violet du site, cobalt de la mascotte/film). Le système les relie : cobalt = mascotte et interfaces claires, violet = fonds et titres.

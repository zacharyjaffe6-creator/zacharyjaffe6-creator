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

# Autres projets en attente (rappel)
- Impact V6 (`studio/src/impact/Film6.tsx`) : verdict de Zachary + choix musique A/B en attente.
- Rendus finaux en attente : Dev-Cherche (sans musique), Tech V6, « Je ne code pas » V4, Régies.
- Description Instagram demandée (Connect ou Impact ?) : question posée, sans réponse.

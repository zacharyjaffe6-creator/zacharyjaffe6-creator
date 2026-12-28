# connect-elzak — reconstruction mesurée de « Stop Using Different Applications! » (kreatively.ke)

Référence : `references/connect-ai/ref.mp4` (HORS git, vidéo d'un tiers) = même fichier que l'envoi du 18.12 (`motion-pro/ref_a.mp4`,
md5 identique). 720x720, 30 i/s, 22,2 s (666 images), son 44,1 kHz stéréo (musique + bruitages de la réf.).
Les 2 fichiers annoncés le 20.12 (« ScreenRecording…MOV », « 1ef8…2.MP4 ») ne sont pas arrivés dans le conteneur.

## Format
Identique à la réf. : carré **1080x1080, 30 i/s, 666 images**. Dessin dans un repère 720 px affiché ×1,5 → toutes les cotes mesurées
sur la réf. s'utilisent telles quelles. Comps `CE-Film` (flou de mouvement caméra, 6 échantillons, 180°) / `CE-Brouillon`.

## Méthode (mouvement mesuré)
- Caméra : `tools/courbes/mesure_mouvement.py` sur les 666 images → `mesures/camera.json` → `mesures/construit_camera.py` → `camera.ts`
  (échelle et décalage cumulés depuis chaque début de scène ; sauts de plan > 100 px mis à zéro ; faux zoom ×1,14 des images
  178–180, causé par la fenêtre qui monte, remplacé par la vitesse voisine).
- Positions / tailles : boîtes relevées sur les images de la réf. (`f30/`), converties en coordonnées de scène par l'inverse de la
  caméra (`monde()`), et tailles divisées par l'échelle caméra du moment.
- Phrase tapée (13,0–14,8 s) : le suivi se trompe sur le texte flou → position du curseur de frappe relevée image par image
  (712 · 744 · 672 · 401 · 240 · 317 · 492 · 463 px), texte aligné à droite sur lui, nombre de lettres relevé (1 → 15 → 27 → complet).
- Contrôle : `compare.sh` (planches réf. | ELZAK aux mêmes instants), 6 tours de corrections ; images fixes (freezedetect) aux mêmes
  instants que la réf. (17,1–18,2 · 18,8–20,9 · 21,0+).

## Carte des temps (réf. = ELZAK)
| t (s) | images | réf. | ELZAK |
|---|---|---|---|
| 0,0–0,4 | 0–11 | 12 flashs de couleur, tache blanche qui grandit (aire mesurée image par image) | mêmes couleurs, même tache |
| 0,2–1,2 | 6–36 | « Stop Using » lettre par lettre, mot en italique → droit | « Arrête de jongler » (« jongler » en serif italique jusqu'à 0,72 s) |
| 1,2–2,0 | 36–60 | ligne 1 remonte et grise, « Different Applications! » lettres dans le désordre, bleu → encre | « Entre tes applications ! », violet → encre |
| 2,0–2,9 | 58–87 | 5 logos d'applis arrivent en arc depuis le bas | 5 tuiles génériques au trait (tableur, agenda, mail, facture, notes) |
| 2,9–4,5 | 87–135 | tuiles → liste de 5 pilules, curseur, clic « Connect » | Tableur / Factures / E-mails / Agenda / Notes, « Connecter » |
| 4,6–5,7 | 138–172 | « Connect AI to Invideo MCP » mise au point flou → net | « Vos outils travaillent ensemble. » (elzak.ch) |
| 5,7–7,2 | 172–216 | fenêtre sombre qui monte, clic, pixels, « Link copied » | fenêtre « Automatisations · ELZAK » (textes du site), « Demande envoyée » |
| 7,2–8,4 | 216–251 | boîte « Add custom connector » | « Paramètres ELZAK · Nouvelle automatisation » |
| 8,4–11,1 | 251–332 | gros plan, frappe, défilement, clic | Nom « Relance devis », déclencheur « Devis sans réponse après 3 jours (exemple) » |
| 11,1–12,2 | 332–366 | rayures diagonales, « Connecting… » | « Connexion… » |
| 12,2–14,9 | 366–447 | pilule 2 logos + « New », anneau, recul, phrase tapée en panoramique | tuile robot ↔ tuile mail + « Nouveau », « Relance les clients qui n'ont pas répondu » |
| 14,9–16,2 | 447–486 | timeline vidéo, puce glissée | planning (vraie capture d'elzak.ch + « exemple »), puce « ELZAK » |
| 16,2–18,2 | 486–546 | tuile du logo qui rétrécit, avatar + point | tuile robot, robot + point violet |
| 18,2–22,2 | 546–666 | carte de fin du créateur (logo à anneau dégradé + pseudo) | tuile robot au trait dégradé ELZAK + @ZACHARY.CMJ + « Commente DEVIS · elzak.ch » |

Son de la réf. : tempo ≈ 112 BPM, attaques fortes 0,61 · 0,81 · 2,83 · 4,26 · 6,22 · 11,00 · 12,82 · 14,25 · 15,68 · 18,55 (hit de fin),
silence 18,1–18,5 s. Le film est muet ; le son se met dans Instagram (« Utiliser l'audio »). Version avec le son de la réf. : HORS git.

## Remplacements (rien du tiers)
Aucun logo d'application, aucun texte, filigrane Instagram ni pseudo du créateur. Accent bleu → violet #5B4BF0.
Textes d'elzak.ch (relevés le 20.12.2026) : « Vos outils travaillent ensemble. », « Les étapes répétitives s'enchaînent seules, et chaque
exécution laisse une trace. », « Rien ne part sans votre accord. », « Les actions sensibles ne partent jamais sans votre validation : une
erreur reste un brouillon. », « Le code source, les données et les accès vous appartiennent », « Quand aucun logiciel du marché ne colle à
vos processus, nous construisons le vôtre. », « Demander un devis », « Découvrir Super Agent », « Synchronisation d'outils », « Sans IA aussi ».
Toute donnée d'interface = « exemple » / « Données d'exemple ». Polices : Hanken Grotesk, Inter, Instrument Serif, Bebas Neue (OFL).

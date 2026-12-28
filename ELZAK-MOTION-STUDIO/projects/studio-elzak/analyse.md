# studio-elzak — reconstruction mesurée de l'intro « the creators studio » (20.12.2026)

Référence (HORS git) : `references/studio-creation/ref.mp4` — 1080x608 (16:9), 30 i/s, 15,167 s = 455 images, son 44,1 kHz.
La capture Instagram (« Original audio – thecreatorstudioo ») a le même son que la réf. (corrélation 0,991) → bande-son = son de ref.mp4.
Notre version : 1080x1920, 60 i/s, 910 images (même durée, mêmes instants à l'image près).

## Méthode (rien à l'œil)
- 455 images extraites (`f30/`), planches + zooms sur chaque transition.
- `mesures/mesure_ref2.py` : projecteur mesuré image par image (corps / tête par composantes sombres, angle par ACP, faisceau = angles
  des bords vus depuis le corps). `mesures/mesure_ref3.py` : bords des panneaux, défilements, boîtes des mots.
- `mesures/construit_courbes.py` → `courbes.ts` (positions, rotations, ouverture du faisceau, interpolation Catmull-Rom).
- Son : tempo ≈ 140,6 BPM ; attaques mesurées (librosa) — chacune tombe sur un événement visuel ci-dessous.
- Contrôle : `compare.sh` (planche réf. | ELZAK aux mêmes instants), 4 tours de corrections.

## Carte des temps (images de la réf. à 30 i/s ; ×2 pour nos 60 i/s)
| images | temps | événement | son |
|---|---|---|---|
| 0–9 | 0,00–0,30 | blanc | — |
| 10–35 | 0,33–1,17 | corps du projecteur lancé du bas, décélère, sommet y=141 à 35, tour de 180° (21–34) | petits coups 0,52–0,91 |
| 36–52 | 1,20–1,73 | chute ; la tête jaillit (43), salto 360° (47–58) | |
| 52–68 | 1,73–2,27 | rebond du corps (479 → 312), la tête retombe dessus | |
| 68 | 2,27 | LUMIÈRE : faisceau 5° → 44° en 8 images | gros coup 2,24–2,30 |
| 79–200 | 2,63–6,67 | balayages du faisceau qui révèle le logo (gauche 100, haut-droite 131–135, gauche 153, bord droit 173–180) | coups réguliers / 0,43 s |
| 181–206 | 6,0–6,9 | panneau 1 entre de droite, « LE » | |
| 207–230 | 6,9–7,7 | défilement vertical → panneau blanc « STUDIO » | |
| 232–255 | 7,7–8,5 | panneau 3 de gauche pousse le blanc → « ELZAK » | |
| 256–277 | 8,5–9,2 | défilement → dégradé final + logo ; robot + pseudo entrent (270–280) | 9,50 fort |
| 278–333 | 9,3–11,1 | tenue | quasi-silence 10,9–11,4 |
| 334 | 11,13 | une image noire | |
| 335–455 | 11,17–15,17 | carte de fin, trait de la tuile en dégradé (346–420) | gros coup 11,51 ; 12,03 |

## Adaptation 9:16
x inchangé ; y = 960 + (y−304)·1,25 (+ prolongement du lancer sous le cadre) ; objets ×1,35 ; bords des panneaux ramenés à l'écran.
Sur le logo final, la réf. décale le logo à droite pour l'icône : en vertical, le logo MONTE et robot + pseudo entrent dessous (pas de chevauchement).

## Remplacements (aucune marque ni texte du tiers)
| réf. | ELZAK |
|---|---|
| « the CREATORS STUDIO. » | « le / ELZAK / STUDIO. » (contour / plein / contour, Hanken 800) |
| mots THE / CREATORS / STUDIO | LE / STUDIO / ELZAK |
| panneau bleu marine (5,24,107) | violet profond ELZAK #22168F |
| icône Instagram + pseudo du créateur | robot ELZAK monochrome + @zachary.cmj |
| carte de fin (icône Instagram) | tuile robot au trait dégradé ELZAK + « Commente DEVIS » + elzak.ch · Sion, Valais |
| dégradé final (mesuré) | même construction, teintes ELZAK (lavande → violet → nuit) |

## Son
Composition muette. `son/final_musique.sh` pose le son de la réf. (HORS git, à la demande de Zachary) + vidéo de comparaison.
Conseil Instagram : publier `ELZAK-studio-V1-sans-son.mp4` et choisir « Utiliser l'audio » sur le son original de thecreatorstudioo.

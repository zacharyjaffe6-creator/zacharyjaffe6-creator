# Direction sonore V2 (27.12.2026) — PROPOSITION, à valider
Demande de Zachary : moins de narration, de la respiration, une ambiance par scène, une musique plus présente. Voix (prise 1), morceau et images inchangés.

## Diagnostic mesuré de la version d'avant
15 phrases ; musique qui plongeait jusqu'à 7 dB à chaque phrase (≈ 10 fois) : pompage. Aucun son d'ambiance ni d'objet.

## Ce qui change
| | Avant | Après |
|---|---|---|
| Phrases | 15 (11,8 s) | 7 (7,1 s), aux mêmes instants |
| Plus longs passages sans voix | 5,8 s | 9,0 s · 6,7 s · 6,9 s |
| Musique hors voix | −4,3 dB | −1,5 dB |
| Baisse sous la voix | jusqu'à 7 dB, brusque | 1,5 à 4,8 dB, lente (0,6 s / 1 s) |
| Avance de la voix sur la musique | ≈ 8 dB | ≈ 4,5 dB |
| Sons | 0 | 113, calés sur les gestes |
| Volume / crête | −18,2 LUFS / −1,2 dB | −16,2 LUFS / −1,6 dB |

Gardées : « Un logiciel standard ? » · « Non. Le mien. » · « Maintenant, automatise. » · « Encore un peu… là. » · « Partout en Suisse romande. » · « Surprends-moi. » · « Elzak. »
Retirées car déjà écrites à l'écran ou montrées : « Ajoute mes relances. », « Continue. », « Change de métier. », « Sur tablette. », « Où ? », « En visio. », « Ou sur place, en Valais. », « Et l'IA ? ». Elles restent dans la prise.

## Identité sonore de chaque moment
1. Nuit de verre (0–6,5) : vrais verres en cristal, chœur de verres frottés, goutte. 2. Plateau (6,6–8,3) : cliquet, cuir, papier, son mat. 3. Atelier (8,3–11,2) : scie au loin, ciseaux à bois, poussière.
4. Anneau (11,2–15,5) : vide, verre qui tourne autour de toi. 5. Fil (15,5–18,5) : tension qui monte jusqu'à « là », puis 4 notes seules. 6. Apesanteur (18,5–23) : 5 s sans un mot, objets au loin.
7. Vu du ciel (23–27,2) : vent, une couleur par ville. 8. Visio / Valère (27,2–30,5) : pièce calme, porte en bois, vent, cloche au loin. 9. Le point (30,5–33) : un battement, presque rien. 10. ELZAK (33–38,7) : le verre revient.
**Signature** : 3 notes de cristal (si♭ · ré · sol), dans la tonalité du morceau. Annoncée par la goutte (1,27) et le fil (17,5), entière après « Elzak. » (35,4), puis respiration (36,5) avant l'accord final (36,85).

## Fichiers
`son/V2/bande_son.py` (tout le montage), `outils_son.py`, `evenements.json`, `comparaison.py`. Sons : `CREDITS-SONS.md`. Sorties PRIVÉES hors git : `renders/surmesure-elzak/film/PRIVE-maquette-son-V2-{16x9,9x16}.mp4`, `PRIVE-COMPARAISON-son-avant-apres.mp4`.
Contrôles : images identiques à la maquette (empreintes vidéo égales) ; les 7 phrases sont reconnues comme avant à la transcription, sauf « romande » entendu « Romain » (à vérifier à l'oreille). Limite : jugé par mesures, pas à l'oreille.

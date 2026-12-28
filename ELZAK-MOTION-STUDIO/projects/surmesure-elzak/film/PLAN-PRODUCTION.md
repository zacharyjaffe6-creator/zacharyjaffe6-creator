# Plan de production — film complet (27.12.2026) — VALIDÉ le 27.12.2026 (3 scènes, 38,7 s, 16:9 + 9:16) avant tout rendu
Script, temps, prise 1, direction : inchangés (`../analyse.md`, `../v2/DIRECTION-SCENES.md`). V3 intacte = référence technique. 1920x1080, 30 i/s, 37 s = 1110 images.
Le projet validé compte 14 moments (16 plans ici) et non trois scènes : ils sont regroupés en trois scènes, sans rien retirer.

## Scène 1 · Le logiciel (0,00–6,60)
| Plan | Temps | Voix (début–fin mesurés) | Image | Lumière | Calage | Fabrication |
|---|---|---|---|---|---|---|
| 1 | 0.00–1.26 | « Un logiciel standard ? » 0.00–1.06 | « Standard » en géant, encre mate | Jour blanc | L'ombre se resserre sous la lettre a | calcul rapide |
| 2 | 1.26–3.10 | « Non. Le mien. » 1.26–2.29 | La lettre devient une goutte, la goutte s'ouvre en logiciel de verre | Nuit violette | Un souffle, la goutte s'ouvre sur « mien » | 3D verre |
| 3 | 3.10–4.74 | « Ajoute mes relances. » 3.10–3.92 | La demande est écrite, les blocs de relances se posent | Nuit violette | L'en-tête se pose sur « relances », les lignes suivent | 3D verre |
| 4 | 4.74–6.60 | « Continue. » 4.74–5.11 | La caméra traverse les autres fonctions en un seul mouvement | Nuit violette | La caméra part juste après « Continue » | 3D verre |

## Scène 2 · Ton métier (6,60–23,14)
| Plan | Temps | Voix (début–fin mesurés) | Image | Lumière | Calage | Fabrication |
|---|---|---|---|---|---|---|
| 5 | 6.60–8.28 | « Change de métier. » 6.60–7.32 | Clé (garage), ciseaux (salon), classeur (fiduciaire) | Plateau blanc de photographe | Un objet par temps de musique | 3D objets |
| 6 | 8.28–11.28 | « Sur tablette. » 8.28–8.90 | « métier » devient « tablette. », un atelier se dessine en poussière | Contre-jour chaud | Le mot change sur « tablette » | particules |
| 7 | 11.28–15.78 | « Maintenant, automatise. » 11.28–12.57 | « Automatise » géant, l'anneau violet se ferme, « tout ça » en arc | Noir total | L'anneau part sur « automatise » | calcul rapide |
| 8 | 15.78–18.80 | « Encore un peu… là. » 15.78–17.37 | Le curseur tire un fil : Demande, Devis, Relance, Rendez-vous | Nuit neutre, interface nette | Le fil s'arrête net sur « là » | calcul rapide |
| 9 | 18.80–23.14 | — | La tablette avec le logiciel, les objets du métier en apesanteur | Grand studio clair | Sans voix : la musique porte la scène | 3D tablette |

## Scène 3 · Partout, puis Elzak (23,14–37,00)
| Plan | Temps | Voix (début–fin mesurés) | Image | Lumière | Calage | Fabrication |
|---|---|---|---|---|---|---|
| 10 | 23.14–24.08 | « Où ? » 23.14–23.30 | Éventail de vraies photos de villes | Papier photo, lumière du jour | L'éventail s'ouvre sur « Où ? » | photos |
| 11 | 24.08–27.24 | « Partout en Suisse romande. » 24.08–25.13 | Plongée dans Sion, Lausanne, Genève, Fribourg, Neuchâtel | Lumière du jour réelle | Une ville par accent de musique | photos |
| 12 | 27.24–28.72 | « En visio. » 27.24–27.72 | « visio » en géant sur la ville | Jour | Le mot se pose sur « visio » | photos |
| 13 | 28.72–30.66 | « Ou sur place, en Valais. » 28.72–29.81 | « visio » devient « sur place », vue de Sion | Le jour tombe | La lumière bascule sur « sur place » | photos |
| 14 | 30.66–32.04 | « Et l'IA ? » 30.66–31.10 | Ciel vide, un seul point. « Et l'IA ? » écrit | Presque rien | La musique se retire | calcul rapide |
| 15 | 32.04–34.86 | « Surprends-moi. » 32.04–32.68 | Barre « Un assistant IA », clic, la goutte prend la forme du robot (démo) | Nuit violette, rappel | Montée, puis la goutte réagit après « moi » | 3D verre |
| 16 | 34.86–37.00 | « Elzak. » 34.86–35.32 | Logo ELZAK, puis « Commente DEVIS · elzak.ch » | Calme, net, à plat | Accord final sur « Elzak » | calcul rapide |

## Voix
`son/placer_voix.py` → `lab/public/surmesure-elzak/film/voix_placee.wav`. Prise 1 sans aucun traitement ; coupes au milieu des silences seulement ; au mixage, réglage de volume fixe
uniquement. Transcription réplique par réplique : 12 sur 15 exactes, « en Valais » → « valet » (homophone), « Et l'IA ? » → « Elia », « Elzak. » isolé → rien (0,46 s, trop court pour
l'outil). Parade sans toucher la voix : « Et l'IA ? » et « Elzak » écrits en grand à l'image où ils sont dits, musique retirée à ces deux endroits.

## Musique (corrigé le 27.12 : décision de Zachary)
**Exactement la musique de la référence.** Création originale et génération ElevenLabs REFUSÉES. Piste extraite de `ref.mp4` (AAC stéréo 44,1 kHz, 247 kb/s, copie sans réencodage),
voix anglaise retirée par `son/musique_reference.py` : audio d'origine inchangé 45 % du temps, version séparée seulement sous la voix. Sans décalage, mêmes temps que la réf.
Mixage `son/mix_musique_ref.py` : volume seulement, voix 8 dB au-dessus de la musique à chaque réplique. Les bruitages de la réf. mêlés à la musique restent dedans.
Fin : la carte ELZAK tient jusqu'à 38,7 s (au lieu de 37,0) pour garder la fin du morceau, dont l'accent de 36,9 s.
Repères mesurés : 123 BPM ; montée à 4 s ; accents 6,6 · 25,3 · 28,3 · 31,2 s ; creux à 32 s ; retour grave à 34 s ; accent final 36,9 s.
**Droits : aucun accord à ce jour → tous les fichiers avec cette musique restent PRIVÉS (`DROITS-MUSIQUE.md`).** Export sans musique prévu à côté.

## Bruitages
Quatre sons déjà payés + sons courts créés par nous (verre, papier, poussière, déclic). Discrets : ni impact lourd ni souffle agressif (REACTIONS.md).

## Calcul (mesuré sur la V3 : ≈ 75 s par image de verre + 18 s de texte)
Plans 3D : 2–4 (≈ 160 images), 5 (≈ 50), 9 (≈ 130), 15 (≈ 85) = ≈ 425 images, soit ≈ 9 à 11 h sans les reprises. La démo de 6 s ne peut pas être collée telle quelle (autres temps, autre
caméra) : mêmes modules, mêmes réglages, nouveau rendu. Blocs vides : décalage resserré, contenu présent plus tôt.

## Ordre de travail (chaque étape = nouveaux fichiers, contrôle avant la suivante)
1. Musique de la réf. + voix (fait, aperçu privé). 2. Maquette animée des 16 plans, basse qualité. 3. Une image finie par plan. 4. Scène 1, puis 2, puis 3, en qualité finale.
5. Montage, bruitages, mixage. 6. Contrôle intégral. 7. Exports : master ProRes 422 HQ ; Instagram H.264 1920x1080 bt709 ; couverture ; description (5 hashtags max).

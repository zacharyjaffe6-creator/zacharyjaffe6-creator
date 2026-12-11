# ELZAK V2.1 — narration intégrée

V2.1 = image V2 strictement identique + nouvelle bande-son (narration + musique + effets).
Aucun nouveau rendu image : les flux vidéo des exports V2 sont copiés tels quels (`-c:v copy`).

## Sources
- Voix : `narration_seed21.wav` (voix A, Founder M1, mode RP, cfg 2.0, 10 steps, graine 21), copie octet par octet de
  `elzak-voice-studio/productions/v2_1_narration/`. Non régénérée, non modifiée (seulement découpée et placée).
- Musique / effets : `studio/scripts/elzak2v21_stems.py` = script musique V2 avec routage par bus.
  Test de nullité somme des stems vs piste V2 : écart max −85 dBFS (arrondi 16 bits).

## Montage voix (`studio/scripts/mix_v2_1.py`)
| Phrase | Timeline |
|---|---|
| Chaque jour, les mêmes tâches reviennent. Et votre temps disparaît avec elles. | 0.45–3.87 s |
| Des demandes oubliées, des infos partout, des outils qui ne se parlent pas. | 4.71–8.04 s |
| Avec ELZAK, votre travail avance. (sur le drop 9.8 s) | 9.80–12.09 s |
| On conçoit des outils à votre mesure : site, CRM, automatisations, assistant. | 12.61–17.61 s |
| Et ils travaillent ensemble. | 17.62–18.86 s |
| L'IA prépare. C'est vous qui validez. Et vous gardez le contrôle. (« validez » ≈ clic Approve 20.6 s) | 19.03–22.43 s |
| C'est ça, ELZAK. (« ELZAK » ≈ 27.0 s, sur le wordmark) | 26.18–27.68 s |

Silences respectés (vérifiés par assertion) : T15 9.2–9.8 s et rupture P11 24.2–26.0 s → aucune voix.

## Mixage
- Voix +5 dB ; ducking musique −11 dB, effets −4 dB sous la voix (pré-roll 100 ms, release 360 ms).
- Rapport voix / lit : +11.7 dB.
- Niveau : gain fixe +1.85 dB → limiteur sur-échantillonné 192 kHz (plafond 0.79) → 48 kHz / 24 bits.
  (loudnorm écarté : il passait en mode dynamique.)

## Mesures finales
| Fichier | Intégré | True peak | LRA |
|---|---|---|---|
| mix_final_v2_1.wav | −14.1 LUFS | −2.0 dBTP | 4.0 LU |
| ELZAK-V2.1-…-master.mp4 (AAC 320k) | −14.1 LUFS | −2.0 dBTP | 3.9 LU |
| ELZAK-V2.1-…-web.mp4 (AAC 160k) | −14.1 LUFS | −1.3 dBTP | 4.0 LU |

## QA
- framemd5 : 948/948 images identiques à la V2 (master et web).
- Durée 31.6 s, 948 images, AAC 48 kHz stéréo, faststart.
- Transcription Whisper du fichier web final : texte complet et conforme.
- V2, V3, références vocales officielles, voix A : inchangées (sha256 vérifiés).

## Livrables
- `output/ELZAK-V2.1-31s-1080x1920-master.mp4`
- `output/ELZAK-V2.1-31s-1080x1920-web.mp4`
- `output/ELZAK-V2.1-sous-titres.srt` (10 blocs, ≤ 41 caractères/ligne)
- `studio/public/elzak2/audio_v21/` : stems musique / effets, voix montée, mix final, montage.json

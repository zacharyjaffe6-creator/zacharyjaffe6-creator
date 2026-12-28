# Rapport de contrôle qualité — ELZAK Connect V2

Fichier contrôlé : `ELZAK-Connect-V2-1080x1920-60fps.mp4` (le fichier final, pas la composition).
Outil : `work/connect2/qa_final.py` + planches d'images extraites du MP4 (`work/connect2/qa/final/`, hors dépôt).

## Résultat : conforme ✅

| Contrôle | Mesure | Statut |
|---|---|---|
| Format | 1080x1920 · 60 i/s · H.264 · 810 images · 13,50 s · CRF 17 · 7 Mo | ✅ |
| Son | AAC 48 kHz stéréo, 4 sons ElevenLabs uniquement (whoosh, impact grave, riser, pop), sans musique ni voix | ✅ |
| Écrêtage audio | 0 échantillon écrêté · crête −0,96 dBFS · crête vraie −0,9 dBTP | ✅ |
| Intensité | −11,7 LUFS intégrés (niveau courant pour Instagram) | ✅ |
| Impacts synchronisés | 5/5 à moins de 0,06 image de l'image prévue (tolérance : 1 image) | ✅ |
| Quasi-silence avant le hit | −80,8 dBFS entre 10,97 et 11,18 s | ✅ |
| Hit final | « DEVIS » net exactement à l'image 672 (11,20 s) = attaque du hit | ✅ |
| Images figées (≥ 15 images identiques) | 0 (3 trouvées au 1er rendu, corrigées par une poussée lente continue) | ✅ |
| Sauts brutaux d'une image | 0 | ✅ |
| Zones de sécurité Instagram (haut 230 px, bas 384 px) | Aucun texte utile hors zone. Seul signal : 4,50 s, 5 pixels clairs en bas = contenu d'une fenêtre en plein morphing (le chaos déborde volontairement) | ✅ |
| Texte coupé / flou illisible | Planche toutes les 0,25 s + images clés pleine résolution : aucun texte coupé au repos ; les flous sont uniquement des entrées/sorties de 0,1–0,3 s | ✅ |
| Données d'exemple | « Données d'exemple » 32 px en permanence sur l'écran produit ; chaque notification « · exemple » | ✅ |

## Synchronisation détaillée (impact grave = image où la phrase devient lisible, 85 % de la ligne visible)

| Phrase | Image | Temps | Attaque mesurée |
|---|---|---|---|
| « Tu jongles entre 6 applications. » | 50 | 0,833 s | 0,834 s |
| « Et tu recopies tout. » | 205 | 3,417 s | 3,417 s |
| « Un seul logiciel. » | 306 | 5,100 s | 5,101 s |
| « Ça tourne tout seul. » | 572 | 9,533 s | 9,534 s |
| « Commente DEVIS » (hit final) | 672 | 11,200 s | 11,201 s |

Whooshs : pics à 2,05 s (6 → fenêtres), 4,50 s (morphing), 10,10 s (retrait). Pops : apparition des 6 fenêtres, clic « Accepté » (7,00 s),
fin des compteurs (8,13 s), 4 notifications (8,40 / 8,62 / 8,84 / 9,07 s). Riser 9,95 → 10,95 s, puis silence.

## Corrections faites pendant la QA
1. Hook → chaos : les fenêtres apparaissaient sur « entre » encore visible → apparition décalée de 0,1 s.
2. Morphing : écran vide trop long → « Un seul logiciel. » avancé de 0,13 s.
3. Le curseur restait visible pendant la cascade → il sort en fondu.
4. « tout. » croisait la fenêtre du haut au morphing → sortie avancée de 0,1 s.
5. 3 temps morts (5,3 s, 8,1 s, 9,7 s) → poussée de caméra lente et continue sur l'écran produit et la phrase.

## Ce qui peut encore monter (honnêtement)
- **Morphing (4,4–5,0 s)** : propre mais simple (les cadres glissent vers l'écran). Un vrai flou de mouvement directionnel rendrait le geste plus « studio ».
- **Chaos** : les fenêtres sont du gris sur gris ; le désordre vient surtout du mouvement. Un léger éclairage sur les bords des fenêtres renforcerait la profondeur.
- **Sons** : générés par ElevenLabs et mixés à l'image ; à écouter au casque et au haut-parleur du téléphone (le grave de l'impact s'entend moins sur un haut-parleur de téléphone).

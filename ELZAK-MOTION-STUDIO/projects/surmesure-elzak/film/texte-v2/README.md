# Texte V2 (28.12.2026) — voix générée le 28.12 (« travaille »)
Refus de la V1 : « il faut faire un vrai texte publicitaire… combler les blancs, il y a trop de malaise ». V1 = 15 répliques, 13,6 s de voix sur 38,7 s, qui commentaient l'écran.
Idée : « Vous vous adaptez à votre logiciel » → « le logiciel qui s'adapte à vous » (ouverture et signature). Une voix continue ; blanc maximal visé 0,6 s ; « vous » partout (écran compris : « Commentez DEVIS »).
Sources elzak.ch (relues le 28.12) : relances de devis (automatisation), planning / tableau de bord et atelier sur tablette (outils sur mesure), « nous partons de votre manière de travailler », « en visio ou, en Valais,
dans vos locaux », « il prépare, vous gardez la décision » (assistant IA), devis « gratuit et sans engagement ».
Images : mêmes scènes, recalées sur la nouvelle voix. Musique continue (plus de quasi-silences).

## Voix et montage
2 prises Gabriel eleven_v4 (stab 0.5, sim 0.8, mp3 128 k), `Gabriel_V2_1.mp3` (37,25 s) RETENUE, `Gabriel_V2_2.mp3` ([confident], 36,9 s). Texte complet à la transcription (medium). Plus long silence : 0,48 s.
Montage : `../final/Film2.tsx` + `../final/temps_v2.json` (temps du film ↔ temps des scènes 3D), comps SM-Final2-H / -V. Son : `../son/V3/bande_son.py` (voix posée d'un bloc à 0,30 s, musique jamais coupée ≈ 6 dB dessous).
Brouillon : `../final/brouillon2.sh`. AVANT le calcul définitif : les scènes 3D devront être recalculées aux temps de `temps_v2.json` (images intermédiaires), pas aux temps V1.

# uber-elzak — analyse de la réf. et adaptation (24.12.2026)
Réf. : pub Uber de @bezier_lab (copie hors git `references/ref-1224/ref.mp4`), 1080x608 16:9, 30 i/s, 32,5 s. La pub s'arrête vers 26,9 s ;
après, c'est la carte Instagram du créateur (non reprise). Filigrane Instagram en haut à droite pendant toute la vidéo (non repris).
Son : voix off anglaise de plusieurs amis + musique ≈ 160 BPM. Planches à 10 i/s : `references/ref-1224/f10_*.jpg`, `z_fin.jpg`.
Méthode reprise de la vidéo la mieux reçue (agence-elzak V4, voir `documentation/REACTIONS.md`) : reconstruction plan par plan aux mêmes temps,
voix Gabriel eleven_v4, vrais visuels (archives du domaine public, vrai logo, vraie ville), planche de comparaison, version musique hors git.

## Carte des temps (réf. = ELZAK, même seconde)
| t (s) | Réf. | ELZAK |
|---|---|---|
| 0,0–0,9 | « What gets six friends » mot par mot (flou → net) | « Qu'est-ce qui fait avancer » |
| 0,9–1,8 | carte photo (rue) qui devient le « o » de « moving? » | carte d'archive Lumière 1895 (sortie d'usine) → « o » de « Toute une équipe ? » |
| 1,8–2,2 | le « o » devient un point noir qui file à droite | idem |
| 2,0–3,2 | personnage 3D à gauche + « Uber. » (le point arrive) | vrai logo ELZAK (tuile violette du site) + « Elzak. » |
| 3,2–4,4 | 2 amis à droite + « Coffee. » (le « o » latte) | archive Prelinger (femme qui écrit) + « Les devis. » (point violet) |
| 4,2–4,5 | le « o » grossit et devient le fond | le point violet grossit → fond lavande |
| 4,4–5,6 | « Pre-concert coffee » + bouton « Group order », clic 5,45 | « Devis de la semaine (exemple) » + « Préparer les 6 devis », clic 5,45 |
| 5,6–7,8 | téléphone qui monte (commande Uber Eats) ; éclaboussures 6,8–7,8 ; bouton vert 7,6 | téléphone avec le logiciel ELZAK (exemple, « 6 devis prêts ») ; feuilles de devis qui volent ; « ✓ Devis envoyés » 7,6 |
| 7,8–8,9 | téléphone à gauche, « Delivered. » | « Envoyés. » |
| 8,8–10,0 | tasses vues de dessus autour de « Delivered. » | 6 devis vus de dessus, cochés un par un |
| 10,0–10,7 | « Where to? » | « Et ensuite ? » |
| 10,7–12,2 | champ « Home » + frappe « Madison Square Garden » | « Devis envoyés » + frappe « Relances clients » |
| 12,2–12,6 | tache noire qui couvre l'écran | idem |
| 12,6–13,5 | noir, « All six of us? » | « Les six d'un coup ? » |
| 13,5–15,6 | carte « Choose a ride » sur ville floutée, clic UberXL, Confirm | « Comment relancer ? » : « À la main » / « Relance ×6 », Confirmer (fond : notre ville de Sion floutée) |
| 15,6–16,9 | zoom dans « UberXL », il reste le « X » qui grandit | zoom dans « ×6 », il reste « × » qui grandit |
| 16,9–24,2 | le X devient un carrefour, ville 3D qui monte, caméra au ras de la rue, « Together » | carrefour Avenue de la Gare × Rue de Lausanne, vraie ville de Sion 3D (OSM), « Ensemble. » |
| 23,4–24,2 | l'image se rétracte en carte | idem |
| 24,2–26,6 | bulles « We are here! » / « Going! » + photo de groupe | « Tout est relancé ! » / « On avance ! » + carte du logiciel (exemple) |
| 26,9–30,0 | (carte Instagram du créateur) | logo ELZAK + « Commente DEVIS » · elzak.ch · Sion, Valais |

## Ville 3D (Ville.tsx)
Rues + 791 bâtiments du centre de Sion (OpenStreetMap via Overture Maps 2026-11-18.0 ; hauteurs OSM pour 856 bâtiments, sinon étages × 3,2 m,
sinon 12 m). Scripts : `ville/extrait_batiments.py`, `ville/construit_ville.py` → `lab/public/uber-elzak/ville.json`. Attribution affichée.
Véhicules, arbres et fenêtres = stylisation (comme la ville dessinée de la réf.).

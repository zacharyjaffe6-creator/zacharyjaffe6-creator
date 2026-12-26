# Audit des capacités — surmesure-elzak (25.12.2026)
Concept, script, storyboard, timings et structure : INCHANGÉS (voir analyse.md). Voix faite : `voix/Gabriel_1.mp3` (17,4 s, retenue :
répliques bien séparées, texte complet à la transcription « medium » ; « Elia » = « et l'IA », « valet » = « Valais », homophones) et
`voix/Gabriel_2.mp3` (17,1 s, répliques plus liées). Gabriel eleven_v4, stability 0.5, similarity 0.8, ≈ 480 caractères.

## Ce que ce conteneur voit (inventaire réel)
| Catégorie | Disponible | Remarque |
|---|---|---|
| Skills ELZAK | 9 `elzak-*`, h3-prompt-writing | déjà utilisées |
| Skills motion tierces | motion-video (mos-ski), remotion-motion-graphics (haidrrrry), style-motion (artimindstudio) | style-motion génère les images sur fal.ai (payant, IA générative) → exclu sauf accord |
| Plugins | remotion@remotion, elevenlabs (API via proxy OK ; serveur MCP non authentifié) | |
| 3D | Blender 4.2 Cycles (CPU), Three.js/R3F/@remotion/three, shader verre liquide, HDRI studio CC0 | pas de GPU : Cycles ≈ 20–60 s/image |
| Modèles 3D libres | Poly Haven API (CC0) : clés à molette, tournevis, ordinateur, classeur, boîte à outils, horloges, plantes… | Sketchfab/BlenderKit : compte requis |
| Photos libres | Wikimedia Commons (répond à nouveau, 200), archive.org | API Pexels : 401 (clé en pause) |
| Image | rembg (détourage), OpenCV + `tools/courbes/mesure_mouvement.py` | |
| Son | 4 sons ElevenLabs payés, audio-separator, DeepFilterNet | |
| GitHub | 4 dépôts seulement (ce dépôt, elzak-site, elzak-realisations, linksmcp) | aucun nouveau dépôt motion/CGI visible |

**Constat : aucune nouvelle compétence ni aucun nouveau dépôt motion / CGI / Blender n'est arrivé dans ce conteneur.**
Ce qui est ajouté dans le compte Claude apparaît dans une NOUVELLE session (ce conteneur a démarré avant) ; un dépôt GitHub d'un tiers
s'ajoute ici si Zachary donne son nom (owner/repo) → `add_repo` puis lecture de sa licence.

## Comment on monte le niveau avec ce qui existe déjà (storyboard identique)
| Scène | Aujourd'hui (méthode uber/agence) | Amélioration proposée |
|---|---|---|
| Objet héros (« Le mien », « Ajoute mes relances », « Continue ») | carte HTML plate | **vraie carte en verre/chrome rendue dans Blender Cycles** (réfraction, reflets HDRI, profondeur de champ) ; l'écran ELZAK (HTML net, données « exemple ») capturé par Playwright et posé en texture ; 6 variantes rendues en séquences PNG avec transparence |
| Transformations | fondus | morphing réel dans Blender (clés de forme) + flou de mouvement Cycles |
| « Change de métier » | icônes | modèles CC0 Poly Haven (clé à molette = garage, classeur = fiduciaire) + ciseaux modélisés aux cotes réelles (salon) |
| Dissolutions (→ blanc, → atelier) | flou | **vraies particules** Three.js échantillonnées sur l'image (comme la réf.) |
| Tablette + objets flottants | maquette 2D | **scène Blender** : tablette générique aux cotes réelles (aucune marque), objets Poly Haven qui flottent, HDRI studio, profondeur de champ |
| « Partout en Suisse romande » | — | vraies photos Wikimedia (licence notée, crédit dans la description) de Sion, Lausanne, Genève, Fribourg, Neuchâtel ; parallaxe en 2 plans détourés (rembg) |
| « En visio » → « sur place » | — | changement de lumière jour → crépuscule par étalonnage animé (comme daylight → moonlight) |
| Mouvement | courbes à l'œil | **courbes mesurées sur la réf.** (mesure_mouvement.py) + contrôle chiffré avant envoi |
| Finition | — | règles remotion-motion-graphics (jamais linéaire, entrées décalées, grain, flou proportionnel) |
| QA | planches | elzak-quality-control + planche réf. | ELZAK aux mêmes instants |

Coût : aucun achat ; seulement du temps de calcul (Blender CPU ≈ 1–2 h pour les plans 3D).

# ELZAK — Direction artistique V2 (à valider avant tout code)

Statut : **proposition, rien n'est rendu.** La V3 reste intacte dans le dépôt (historique Git conservé) ; la V2 se construira à côté.

---
## 1. Pourquoi la V3 ne marche pas (diagnostic honnête)
Je l'ai relue avec la référence à côté. Ce n'est pas un problème de couleurs ou de cartes : c'est un problème de **mise en scène**.

| Ce que fait la référence | Ce que faisait ma V3 |
|---|---|
| **Contraste d'échelle extrême** : un mot qui remplit le cadre, ou un objet en gros plan recadré, à côté d'un texte minuscule décalé | Tout à la même échelle moyenne, centré : des « blocs » |
| **Un seul objet héros par plan**, avec une métaphore précise (cadran, rangée de silhouettes, jauge qui monte) | Des cartes d'interface génériques en carrousel : aucune métaphore |
| **Une vraie caméra** : gros plan, balayage rapide, flou de mouvement réel, sortie en traînée, entrée par le côté opposé | Des mises en page animées : pas de caméra, pas de vitesse |
| **Un propos** : thèse en escalade (« Attention is expensive… Because clarity isn't an advantage — it's leverage ») | Des étiquettes descriptives (« Site web », « CRM »…) |
| Interfaces et objets **dessinés avec un vrai contenu** | Interfaces faites de **barres grises vides** : c'est exactement l'effet « template / démo d'IA » |
| Rythme **irrégulier et musical** : plans de 0,8 à 2,5 s calés sur les coups | Événements à intervalle régulier, sons génériques ajoutés après coup |
| Une palette sobre, **un seul accent**, beaucoup de blanc | Dégradé violet lumineux + point qui brille : l'esthétique « IA » à éviter |

Verdict : j'avais repris les *ingrédients* (couleurs, formes) et pas le *langage* (échelle, caméra, métaphore, argument, rythme).

---
## 2. Le langage de la référence, décodé (à reprendre, pas à copier)
Relevé image par image (10 i/s) et par analyse audio (≈ 96 BPM, un coup tous les ≈ 0,6 s ; silence avant la signature) :
1. **Hook = un mot plein cadre** qui arrive en traînée horizontale très floue (lisible en 3 images) puis se rétracte en phrase, mot par mot. Décor discret (arcs aux coins, halo).
2. **Plans courts et lisibles** : chacun tient 0,5 à 1 s à l'état net, puis sort **en traînée** pendant que le suivant entre **par le côté opposé**.
3. **Gros plan macro d'un objet-instrument** (le cadran) : l'objet est *plus grand que le cadre*, le texte est minuscule, décalé vers un coin. La caméra balaye l'objet pour passer au plan suivant.
4. **Callouts techniques** : badges + traits coudés + étiquettes. Précision d'instrument.
5. **Compteur/jauge** qui monte avec l'ease-out et un flou vertical.
6. **Mot remplacé sur place** (« The / leading / market. ») : changement de sens par substitution.
7. **Punchline encerclée** par une ellipse tracée.
8. **Fin de piste sonore** : silence, puis signature.

---
## 3. Le concept ELZAK : « **Le bruit, puis le signal.** »
Dans les variables CSS du site ELZAK, la couleur magenta s'appelle littéralement `--color-signal`. J'en fais le cœur narratif :
- **Le bruit** = la répétition, la dispersion, les outils qui ne se parlent pas.
- **Le signal** = ce qui reste quand le travail avance : une ligne claire, un **point final**.
- **Signature visuelle ownable : le point final magenta.** Les titres ELZAK se terminent par un point (« Votre travail avance. »). Dans la vidéo, ce point devient une pièce de scène : il *tombe* quand une tâche est faite, il est le **portail** de la transition, et il devient l'**antenne de la mascotte** dans le logo. Plus d'orbe lumineux : un point typographique, précis, minuscule, sobre.
- **Fil graphique : une ligne.** D'abord un **enchevêtrement 3D** (le bruit), puis tirée jusqu'à devenir **une ligne droite parfaite** (le signal).

Le propos publicitaire (thèse en escalade, comme la référence) :
> Le travail répétitif coûte du temps — le vôtre. ➜ Tout se disperse. ➜ Et si votre travail avançait ? ➜ Sur mesure. ➜ Tout se parle. ➜ L'IA prépare, vous validez. ➜ Le code, les données, les accès sont à vous.

Il couvre les trois promesses ELZAK : **sur mesure**, **IA sous contrôle**, **propriété**.

---
## 4. La couleur comme dramaturgie (fini le violet partout)
| Acte | Fond | Rôle |
|---|---|---|
| **I — Le bruit** (0–9,6 s) | **Papier #F5F5F8 + encre #06050B**, quasi monochrome, aucune couleur d'accent sauf micro-détails | « Le monde d'avant » : sec, froid, saturé de texte noir |
| **II — Le signal** (9,6–21,6 s) | **Le violet ELZAK arrive** (panneau #24097F → #12044A, comme le hero du site) avec le magenta signal | La couleur n'apparaît **qu'avec la solution** |
| **III — La signature** (21,6–31,2 s) | Retour papier pour la punchline, puis **encre #06050B** pour le logo | Contraste maximal, finition premium |
Accent #5B4BF0 réservé aux mots-clés et aux mesures ; lavande #ADA7F2 aux secondes phrases sur violet ; magenta #DE72E8 **uniquement** pour le point final. Pas de flou lumineux sans cause.

---
## 5. Typographie cinétique (Hanken Grotesk, la police officielle)
- **Contraste d'échelle** : mots géants (jusqu'à 560 px, débordant du cadre) vs micro-texte 24–28 px décalé dans un coin, avec index « 02 / 07 ».
- **Signature : la graisse qui bouge.** Hanken Grotesk est une police variable 100–900 : un mot **gagne du poids** quand il devient vrai (« Le vôtre. » passe de 200 à 800 sur un coup). Aucune autre marque ne fait ça avec sa propre police. Pas d'italique serif (c'est la signature de la référence, pas d'ELZAK).
- Entrées : traînée de flou horizontale réelle (obturation simulée), lisible en 3 images ; mots remplacés sur place ; accumulation en liste qui se tasse.
- Sorties : traînée dans le sens du mouvement, plus rapides que l'entrée.
- Ponctuation = personnage : le point final est un objet animé.

---
## 6. Formes, objets et icônes
- **Badges arrondis** (squircle de 46 px de rayon, comme les cartes du site) en encre avec **icônes filaires blanches 3,5 px**, dessinées sur mesure : boîte de réception avec demande en attente, fichiers dispersés, deux prises qui ne se touchent pas, etc. (équivalent des hexagones de la référence, mais dans la grammaire ELZAK).
- **Callouts** : traits coudés, étiquettes Inter, **coins de cadrage** — la précision d'instrument du site.
- **Instrument de mesure** : une **règle graduée** (équivalent du cadran de la référence) pour « sur mesure » : gros plan macro de graduations, cotes qui se tracent autour d'une interface en construction.
- **Odomètre** : roues de chiffres qui défilent (le temps qui fuit). Chiffres abstraits, **jamais présentés comme un résultat**.
- **Jauge** : anneau en 5 segments pour les 5 étapes de Super Agent (Analyser · Organiser · Préparer · Vérifier · Votre accord).
- **Interfaces** : dessinées **au pixel, avec un vrai contenu en français** (demandes, intitulés, états) dans la langue visuelle du site. Plus de barres grises. Toujours marquées « Démonstration illustrative · données fictives ».
- **Mascotte** : uniquement dans le logo final et un clin d'œil dans Super Agent. Jamais décor.

---
## 7. Caméra, profondeur, mouvement
- **Chaque plan est un espace filmé**, pas une mise en page : dolly, orbite, travelling, plongée dans l'objet.
- **Vraie 3D (vérifiée faisable ici)** : l'enchevêtrement/ligne en **Three.js** (tube éclairé, profondeur de champ simulée, brouillard), + panneaux d'interface en **CSS 3D** à vitesse de caméra réelle.
- **Flou de mouvement vrai** (sous-échantillonnage temporel sur les whips et transitions) : le liant de la référence, pas un simple `blur`.
- **Rampes de vitesse** : accélérations brusques puis arrêts nets sur le coup (odomètre, whips).
- **Transitions créatives** (aucun fondu, aucun disque générique) :
  1. **Traînée / whip** : sortie floue vers la gauche, entrée par la droite (le geste de la référence).
  2. **Plongée dans le point** : on zoome dans le point final → il devient le panneau violet (portail).
  3. **Tirer le fil** : on tire un brin du nœud 3D → il devient la ligne droite → le monde bascule.
  4. **Match-cut** : un même rectangle devient site, CRM, assistant.
  5. **Balayage de règle** : la caméra suit les graduations vers la scène suivante.

---
## 8. Rythme et synchronisation musique / image
- **100 BPM** : 1 temps = **18 images** exactement, 1 mesure = 72 images (2,4 s). 13 mesures = **936 images = 31,2 s**. Chaque coupe, chaque impact de texte, chaque traînée tombe sur un temps (ou un contre-temps assumé).
- **Dramaturgie sonore** (musique **composée pour la vidéo**, synthétisée, calée à l'image près) :
  - Acte I : pas de grosse caisse. Battement sec d'horloge, souffle de bruit filtré qui monte (tension).
  - **Mesure 5 : le drop** (grosse caisse douce, basse, nappe qui s'ouvre) = le moment où le violet arrive.
  - Impacts typographiques sur les temps ; arpège qui s'allume quand les outils se connectent ; **deux notes** sur « Valider ».
  - **Mesure 11 : rupture** (tout s'arrête, comme dans la référence), puis **accord final** sur le lockup.
- Si vous avez un morceau sous licence (ou un BPM souhaité), je recale tout le montage dessus : la grille est paramétrée.

---
## 9. Textes (français, courts, en escalade)
1. « Encore. » → « Encore une saisie. » → « Encore une relance. » → « Encore un fichier introuvable. »
2. « Chaque tâche répétée coûte du temps. » → « **Le vôtre.** »
3. Trois pertes : « Des demandes oubliées » · « Des informations dispersées » · « Des outils qui ne se parlent pas »
4. « Votre travail avance. » *(la phrase du site, réutilisée comme réponse)*
5. « Conçu à votre mesure. » — *Votre activité · Vos outils · Vos règles*
6. « Un site. Un CRM. Une automatisation. Un assistant. » (en pilules)
7. « Tout se parle. »
8. « L'IA prépare. » → « **Vous validez.** »
9. « Votre code. Vos données. Vos accès. » → « **À vous.** » (encerclé)
10. Signature : logo + « Studio numérique · Sion, Valais ».
Aucun chiffre de résultat, aucun client. Deux mentions obligatoires : « Démonstration illustrative · données fictives » (plans d'interface) et « Prototype » (Super Agent).

---
## 10. Ce qui change techniquement (et ce qui reste)
- **Reste** : thème officiel (`theme.ts`), logo/mascotte SVG, polices, headless-shell (pas de scintillement), méthode de QA.
- **Nouveau** : Three.js (`@remotion/three`) pour la ligne 3D, `@remotion/motion-blur`, police variable pilotée, jeu d'icônes sur mesure, interfaces à contenu réel, musique 100 BPM, grille de montage en temps.
- **Coût de rendu estimé** : les plans avec flou de mouvement réel et 3D sont plus lourds (~0,4 à 3 s/image) : prévoir 10–20 min par rendu complet, donc moins d'itérations « gratuites » ; je ferai les passes QA sur des plans isolés.

## 11. Risques assumés
- Des planches fixes ne prouvent pas un mouvement : la vraie validation sera le rendu. Je propose, **après votre feu vert**, de livrer d'abord les 3 plans les plus difficiles (hook, ligne 3D → violet, punchline encerclée) pour confirmation avant de monter tout le film.
- La musique synthétisée sera propre et rythmée mais ne vaut pas un morceau composé par un humain.
- Le flou de mouvement vrai et la 3D allongent les rendus.

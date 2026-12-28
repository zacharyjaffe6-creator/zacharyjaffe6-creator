# Réactions de Zachary — ce qui a marché, ce qui n'a pas marché (à relire avant chaque vidéo)

Tenu à jour à chaque retour. But : refaire ce qui a donné « parfait / c'est bien », ne jamais refaire ce qui a été refusé.

## Les meilleures réactions et la méthode qui les a données

| Vidéo | Réaction | Comment on a travaillé |
|---|---|---|
| **agence-elzak V4** (23.12) | « est parfaite la vidéo » | Reconstruction **plan par plan** de la référence, chaque temps relevé image par image ; temps de la réf. ↔ notre temps par **ancres posées mot à mot** sur la voix ; mouvements **mesurés** (sorties 4 images, entrées 3 images, dérive caméra permanente, mots flou→net en 2 images) ; voix **Gabriel eleven_v4** (stab 0.5, sim 0.8, [confident]) d'un seul bloc, texte d'elzak.ch, **au « je »** (Zachary travaille seul) ; **images qui ont un rapport avec chaque phrase** (archives libres de droits) ; extraits **bien cadrés** (visage/objet entier, rien de caché par le texte, pas de coupe interne) ; **logiciel ELZAK affiché net, sans glissement ni flou** ; aucun visage « mystérieux » ; version musique HORS git avec la musique de la réf. **au niveau de la réf.** (≈ 5–6 dB sous la voix). |
| agence-elzak V3 | « c'est bien mais… la musique » | Idem V3 → seul défaut : musique 16 dB sous la voix = inaudible. |
| Test pilules (18.12) | « déjà beaucoup, beaucoup mieux » | Courbes de caméra **mesurées** sur un pro (montée 0,2 s, longue décélération, jamais immobile), contrôle chiffré avant envoi. |
| Geste « mots qui entrent » | « c'est bien » | Mesuré sur la réf. (mots toutes les 0,066 s, italique → droit, dérive mesurée), contrôlé à 5 px près. |
| Connect V2 styleframes | « je valide les 4 » | Storyboard validé puis 4 images fixes avant d'animer. |
| Choisis ton outil : test de mouvement / styleframes V3 | « validé » / « je valide les 6 » | Vrais assets (captures réelles d'elzak.ch, vraie carte OSM), test de 3 s avant tout. |
| Connais V2 | « c'est bien » | Cartes animées explicatives + vrai enregistrement d'elzak.ch. |
| dev-zachary voix | « on peut garder comme ça » | Sa vraie voix nettoyée sans la déformer. |

## Ce qui a été refusé (ne jamais refaire)

- Résultat « trop libre » par rapport à la référence (dev-zachary : « CORRECTION CRITIQUE ») → reproduire la réf. fidèlement.
- Tout redessiné à la main → « fait copie » (Choisis ton outil V2) → vrais assets.
- Fond noir vide, cartes petites et plates, lueurs violettes amateur (Choisis ton outil V1).
- Pub avec seulement des gestes et pas de vrai contenu → « enfantin / maquette » (pub-gestes).
- Adapter une pub « qui n'a rien à voir » → partir de l'**histoire ELZAK**, ne prendre que le mouvement (messages V2).
- Logo ELZAK traité comme celui de la marque copiée (tuile noire « Uber ») → **vrai logo et vraies couleurs** d'elzak.ch (#6A48EE → #2A1784, robot en couleur).
- Copier le filigrane / la carte Instagram de fin du créateur.
- Photo de profil sans explication (« mystérieux ») ; « on / nous » au lieu de « je ».
- Extraits mal cadrés (« on comprend rien »), texte sur les visages.
- Mouvement (glissement / flou) pendant l'affichage du logiciel ELZAK.
- Bruitages agressifs ; voix « sous l'eau » ; mots manquants dans la voix ; fin qui « coupe ».
- Musique trop basse dans la version musique ; MP4 sans faststart (« ça charge mal »).
- Plus de 5 hashtags dans une description Instagram.
- uber-elzak V1 (24.12.2026) : « le texte veut rien dire ». RÈGLE TEXTE : une pub ELZAK doit dire (1) le problème concret de
  l'entreprise qui regarde, (2) ce que fait Zachary et comment il aide, (3) un but précis à la fin (commenter DEVIS, devis gratuit,
  réponse 24 h). Le spectateur doit se dire « il a raison, j'ai besoin de lui ». Copier le rythme des répliques de la réf., jamais leur
  sens (« qu'est-ce qui fait avancer toute une équipe ? » = vide).
- uber-elzak V2 (25.12.2026) : « c'est bien », mais (1) animations trop rapides par rapport à la voix → chaque image reste tant que sa phrase
  est dite ; (2) curseur qui « clique » à côté du bouton → pointe du curseur mesurée DANS le bouton sur un still à l'image du clic ; (3) les
  archives doivent illustrer la phrase (machine à écrire sur « relances ») ; (4) musique de l'aperçu un tout petit peu plus forte (+2,5 dB).
- uber-elzak V3 (25.12.2026) : « je sais pas à quoi elle sert, la maquette de la ville » → **chaque décor doit servir l'histoire** : pendant
  qu'il est à l'écran, la voix doit parler de lui. La ville = « où je suis, comment on travaille » (phrase vérifiée sur elzak.ch :
  « basé à Sion… en visio ou, en Valais, dans vos locaux ») + vrais noms de rues au sol, épingle Sion, carte visio, voiture qui s'arrête
  devant « Tes locaux · exemple ». Zachary délègue le choix de la phrase (« si elle est qualitative, tu l'utilises ») : critères = vraie,
  utile au client, courte.
- surmesure-elzak démo V3 (26.12.2026) : direction, matières, lumière (et sa correction) et mouvement validés ; satisfait de la « qualité des textes, de leur
  intégration dans les blocs et de la netteté des arêtes ». Demandes : transformations naturelles, peu de blocs vides, poids, lisibilité. RÈGLE : la cohérence et la
  qualité passent avant la vitesse de calcul ; aucun contenu ne sort de son bloc ; raccords entre passes vérifiés un par un.
- surmesure-elzak V3 (27.12.2026) : **direction artistique et qualité visuelle validées**, V3 = référence technique. Attente pour la suite : une vraie publicité finie (voix, musique dans l'esprit
  de la réf., bruitages), pas une démonstration ; « ne prends pas une musique générique ». Plan présenté avant les rendus.
- surmesure-elzak musique (27.12.2026) : « Je ne veux absolument pas une musique originale inspirée de la référence » → la musique exacte de la réf. est une exigence créative ; volume seul ajusté sous la voix.

- **27.12.2026 — surmesure-elzak, plan du film** : « Je valide le plan en trois scènes et la durée de 38,7 secondes. » Il veut juger une maquette complète (rythme, synchro voix / musique, transitions,
  cohérence des 3 directions, montée vers le logo) AVANT le long rendu final. Musique : le morceau exact de la référence, jamais remplacé ni modifié ; pas de publication sans autorisations claires.

## 27.12.2026 — surmesure-elzak : maquette refusée pour le son
« beaucoup trop séquencée. Gabriel parle, puis reparle… » ; « on ressente quelque chose ».
Leçons : la voix ne commente jamais chaque animation (ce qui est écrit à l'écran ne se dit pas) ; prévoir de longs passages sans voix ; une ambiance sonore par scène, qui commence avant l'image ;
la musique reste présente sous la voix (≈ 4–5 dB dessous, baisse lente) ; une petite signature sonore dans la tonalité du morceau. Comparer avant / après à volume égal.

## 28.12.2026 — surmesure-elzak : brouillon du film entier refusé pour le TEXTE
« ça va pas du tout, il faut faire un vrai texte publicitaire… et qu'on comble les blancs parce qu'il y a trop de malaise ».
RÈGLES (remplacent la leçon du 27.12 « longs passages sans voix ») : la voix raconte une histoire continue (problème → solution → preuve par le quotidien → qui → signature → appel) ; aucun blanc de plus de
≈ 0,6 s sans voix, sauf un effet voulu ; jamais de mots isolés qui commentent l'image ; la musique ne s'arrête pas. « Séquencée » (27.12) voulait dire phrases hachées, PAS trop de voix.

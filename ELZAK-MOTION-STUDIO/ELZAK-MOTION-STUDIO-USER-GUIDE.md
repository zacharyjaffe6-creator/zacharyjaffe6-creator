# ELZAK Motion Studio — guide simple

## C'est quoi ?
Un atelier de motion design piloté par Claude Code, rangé dans le dossier `ELZAK-MOTION-STUDIO/` du dépôt.
Il contient les outils (Blender, Remotion, GSAP, Three.js, HyperFrames), la marque ELZAK, une bibliothèque d'assets et
9 « spécialistes » (skills) que Claude utilise automatiquement. Tes anciennes vidéos ne sont jamais touchées.

## Pour faire une nouvelle vidéo à partir d'une référence Instagram
1. Envoie la vidéo de référence à Claude (fichier joint) et dis en une phrase ce que tu veux (ex. « même pub, adaptée à ELZAK »).
2. Claude l'analyse image par image et te renvoie : les scènes, les durées, les transitions, le son, et ce qui la rend bonne.
3. Claude te propose un **storyboard** (tableau) + le texte → tu réponds « je valide » ou tu corriges.
4. Claude te montre des **styleframes** (images fixes des moments clés) → tu valides.
5. Claude anime, contrôle image par image, puis t'envoie : la vidéo 1080x1920, la couverture, et un aperçu avec ta musique
   (la musique n'est jamais intégrée à la version à publier : tu l'ajoutes dans Instagram).
6. Tu demandes des retouches autant que tu veux : chaque version est un nouveau fichier.

Phrase type à envoyer : « Nouvelle vidéo avec ELZAK Motion Studio : voici la référence, adapte-la à ELZAK. »

## Ce que tu peux fournir pour un meilleur résultat
- Des modèles 3D réels (téléphone, ordinateur) téléchargés sur Sketchfab (licence CC0 ou CC-BY) ou Poly Haven,
  à déposer dans `ELZAK-MOTION-STUDIO/assets/models/` — ou autoriser ces sites dans l'environnement pour que Claude les télécharge.
- Des captures ou enregistrements d'écran réels de ce que tu veux montrer.
- Le morceau de musique complet si la vidéo doit être calée dessus.

## Commandes (pour Claude ou pour toi dans un terminal)
```
cd ELZAK-MOTION-STUDIO && node tests/run-tests.mjs          # vérifie que tout marche (6 tests, ~20 s)
cd ELZAK-MOTION-STUDIO/lab && npx remotion studio src/index.ts   # aperçu interactif
```
Si le conteneur est neuf : `cd ELZAK-MOTION-STUDIO/lab && npm install` puis `cd ../tools/hyperframes && npm install`.

## Limites à connaître
- Pas de carte graphique ici : les rendus 3D réalistes (Blender) prennent ~20 s par image en qualité finale → une scène 3D
  de 3 s à 60 i/s peut prendre ~1 h. Claude prévient avant.
- DaVinci Resolve n'est pas installé (trop lourd, interface graphique) : à installer sur ton ordinateur si tu veux étalonner toi-même.

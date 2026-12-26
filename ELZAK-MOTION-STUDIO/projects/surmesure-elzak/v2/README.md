# surmesure-elzak V2 — objet de verre (test indépendant)
Storyboard, script, temps et voix : inchangés (`../analyse.md`, `../voix/`). Rien de l'ancien projet n'est modifié.

| Module | Rôle | Pour brancher un nouvel outil |
|---|---|---|
| `config/disposition.json` | place et taille de chaque tuile, pour les 6 fonctions | ajouter une fonction = une entrée |
| `config/*.json` | caméra, lumière, temps des transformations, qualité | nouvelle direction = nouveau fichier |
| `ui/` | contenus nets (HTML → PNG transparents) | remplacer par une autre source de PNG |
| `blender/studio_verre.py` | verre, goutte ↔ bloc, studio, caméra, courbes, rendu | importable par un nouvel objet |
| `blender/objet_tuiles.py` | le logiciel en verre | un nouvel objet = un nouveau script |
| `blender/objet_tuiles2.py` | **version retenue** : chorégraphie 2, passes verre / texte séparées | — |
| `blender/mouvement.py` | courbe mesurée, trajets de caméra | ajouter un geste = une fonction |
| `blender/controle_mouvement.py` | collisions, cadre, vitesses, sans rendu (10 s) | à lancer avant tout rendu |
| `assemble.sh` | montage verre + texte | — |
| `blender/objet_verre.py` | premier essai (écran dans un bloc), gardé pour comparaison | — |
| `ObjetVerre.tsx` | lecture dans Remotion, vitesse libre | accepte toute suite d'images `f_0001.jpg` |

Commandes (depuis ce dossier) :
```
node ui/capture2.cjs config/disposition.json ../../../lab/public/surmesure-elzak/tuiles
/opt/blender-4.2.23-linux-x64/blender -b --python blender/objet_tuiles.py -- config/demo_nuit.json   # reprend où il s'est arrêté
```

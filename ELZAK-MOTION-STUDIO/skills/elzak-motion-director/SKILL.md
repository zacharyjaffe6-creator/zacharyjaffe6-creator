---
name: elzak-motion-director
description: Direction motion ELZAK : découpe un film en temps forts, fixe rythme, courbes, caméra et transitions portées. À utiliser au début de toute production ELZAK et à chaque correction de rythme.
---
# elzak-motion-director

## Procédure
1. Lire `ELZAK-MOTION-STUDIO/CLAUDE.md` + l'analyse de la référence (`projects/<nom>/analyse.md`, faite par elzak-reference-analyzer).
2. Écrire `projects/<nom>/storyboard.md` : tableau `# | début–fin (s) | image | mouvement | transition | son` ; temps en secondes ET en images (60 i/s).
3. Règles de rythme : un temps fort toutes les 0,9–1,5 s ; aucune scène statique > 1,5 s ; la caméra bouge toujours un peu.
4. Transitions **portées** (jamais de coupe sèche ni de fondu « par défaut ») : poussée de caméra avec flou de vitesse directionnel,
   morphing d'un objet en un autre, objet qui passe devant l'objectif, mise au point flou→net. Choisir celle de la référence.
5. Courbes (`presets/brand.ts` → COURBES) : entrée = sortie expo (rapide puis se pose), sortie = ease-in (accélère), caméra = inout.
   Dépassement seulement si la référence en a.
6. Faire valider le storyboard par Zachary AVANT toute styleframe ; puis 3–6 styleframes validées AVANT l'animation.
## Interdits
Glow gratuit, rebonds mous, transitions aléatoires, texte lettre-par-lettre lent, plus d'un accent de couleur, temps morts.

---
name: elzak-gsap-specialist
description: Animation GSAP dans Remotion (déterministe, image par image) : typo cinétique, chorégraphies, courbes. À utiliser pour les mouvements complexes de texte et d'UI.
---
# elzak-gsap-specialist

## Outils
- `lab/src/lib/useGsapTimeline.ts` : timeline GSAP en pause, `seek(frame/fps)` à chaque image → rendu exact, sans dérive.
- Eases de marque : `presets/brand.ts` → GSAP_EASES (sortie expo.out, entree power3.in, inout power4.inOut, depassement back.out(1.4)).
- Licence : GSAP 3.13 est gratuit pour tout usage, y compris commercial (tous les plugins inclus depuis la reprise par Webflow) ;
  vérifier https://gsap.com/licensing si une version plus récente est installée.
- Skills officielles déjà installées dans studio/ : gsap-core, gsap-timeline, gsap-plugins, gsap-utils, gsap-performance.
## Procédure
1. Une timeline par scène ; positions absolues en secondes (`tl.to(..., t)`) calées sur la carte des temps.
2. Texte : SplitText (plugin gratuit) pour mots/lettres ; masques `overflow:hidden` ; flou + translation pour les entrées.
3. Jamais de `gsap.ticker` ni d'animation libre : tout passe par la timeline seekée (sinon le rendu diffère de l'aperçu).
4. Tester avec `npx remotion still … --frame=N` sur les images clés avant le rendu complet.

# ELZAK — projet Remotion (identité motion réutilisable)

Vidéo de référence produite : `ElzakAd-vertical` (1080×1920, 30 fps, 930 images).

## Rendre
```bash
cd studio && npm install
npm run elzak:studio      # aperçu interactif
npm run elzak:render      # → ../output/ELZAK-30s-1080x1920-master.mp4
```
**Important** : rendre avec `chrome-headless-shell` (déjà dans le script). Avec le Chromium complet et `--concurrency>1`, des couches disparaissent sur des images isolées (voir `work/elzak/qa-report.md`).
Contrôler un rendu : planches par seconde + détection d'images scintillantes (script d'exemple dans le rapport).

## Structure
```
src/elzak/
  theme.ts            ← couleurs, polices, tailles, courbes, rayons (SEULE source de style)
  motion.ts           ← prog / keys / lerp / breathe : tout mouvement passe par là
  layout.ts           ← montage : début des scènes, trajectoire du point signal, impulsions
  ElzakAd.tsx         ← composition : scènes + transitions (disque / balayage) + point signal + audio
  components/
    Base.tsx          ← FontLoader, Backdrop (violet/papier), Title (deux temps), Label, Pill, Grain
    Brand.tsx         ← Wordmark, LockupH, NavPill (marque présente dans toutes les scènes)
    Mascot.tsx        ← mascotte officielle en JSX (animation clignement/réflexion/saut)
    Cards.tsx         ← cartes d'interface (outils du quotidien, services ELZAK)
    SignalDot.tsx     ← le point signal : fil rouge visuel de toutes les vidéos ELZAK
  scenes/S1…S6        ← chaque scène est indépendante et modifiable seule
public/elzak/         ← logo (SVG officiels), polices (woff2), bruit de grain, son
scripts/elzak_sound.py← synthèse sonore (aucun sample tiers)
```
Documents de marque : `../work/elzak/{brand-audit,brandbook,motion-language,storyboard-final}.md`, planche : `../work/elzak/art-board.png`.

## Créer une autre vidéo ELZAK dans le même style
1. Dupliquer `ElzakAd.tsx` → `MaVideo.tsx` et `register.tsx` (nouvelle `<Composition>`).
2. Écrire de nouvelles scènes avec les mêmes briques : `Backdrop` + `NavPill` + `Title` (deux temps) + cartes. Ne jamais écrire de couleur en dur : tout vient de `theme.ts`.
3. Définir `SCENE` et `DOT_KEYS` dans un nouveau `layout.ts` : le point signal relie les scènes et devient l'antenne du logo à la fin.
4. Règles de style : `work/elzak/brandbook.md` (+ interdits) et `motion-language.md` (courbe `ease.elzak`, entrée 22 img, sortie 10 img, décalage 4 img).
5. Autres formats : `FORMAT.square` / `wide` dans `theme.ts` ; les coordonnées des scènes sont en pixels 1080×1920 — prévoir une mise à l'échelle.
6. Son : adapter les cues de `scripts/elzak_sound.py`, normaliser à −16 LUFS.

## Conformité de marque
- Aucune valeur inventée : tout ce qui est coloré/typographié vient de elzak.ch (voir `brand-audit.md`).
- Les interfaces montrées sont des illustrations ; toujours afficher « Démonstration illustrative · données fictives ». Jamais de chiffres de résultats ni de clients inventés.


## V2 (film actuel) — `src/elzak2/`
Voir `../work/elzak/v2/production-notes.md`. Rendu : `npm run v2:render` (3 tronçons + musique + exports). Aperçu : `npm run v2:studio` (composition `ElzakV2`). La V3 (`src/elzak/`, composition `ElzakAd-vertical`) reste la version de sauvegarde et n'est pas modifiée.

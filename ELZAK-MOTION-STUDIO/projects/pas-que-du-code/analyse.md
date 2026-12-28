# « Pas que du code » — analyse et adaptation (18.12.2026)

## Sources (hors git : `ELZAK-MOTION-STUDIO/references/elzak-ref2/`)
- Référence : reel @YP.MOTIONSTUDIO, 720x1280, 30 i/s, 13,4 s (`ref.mp4`).
- Son voulu par Zachary : capture de la page « Original audio – rendyr.video » (`musique_capture.mp4` → `musique.wav`, 10,09 s,
  coupée juste au début du gros impact final). Morceau différent de celui de la référence (corrélation 0,28), même principe :
  tics qui accélèrent, silence, gros impact.

## Référence, image par image
Un mot par coupe, fond clair (#F4F4F4) / noir en alternance, mots centrés à ~47 % de la hauteur, sans-serif géométrique gras
au crêne serré, mots presque immobiles. Entrées de 2–4 images : flou → net, glissé flou horizontal, mot tordu.
« we » → « we / don't » (petit mot au-dessus d'un mot géant) → « just » → « just / edit » → « we » géant → « create » → 12 mots
de plus en plus rapides → « re / repe. / repea / repeat. / repeat. » → écran vide → carte gris foncé (#3C3C3C) : pictogramme
blanc qui apparaît, se remplit d'un dégradé au moment du gros impact, redevient blanc ; pseudo dessous. Filigrane (icône + pseudo)
à droite au-dessus du texte. Coupes : 0,73 → 0,30 s.

## Adaptation ELZAK (Film.tsx, comp PQC-Film, 1080x1920, 30 i/s, 13,5 s)
- Texte : « pas / que » · « du / code » · « on » · « crée » · logiciels · sites · CRM · outils · agents IA · sur mesure · précision ·
  énergie · design · rythme · idées · impact · solutions · détails · « au / auto. / automa / automatise. » (point violet = seul accent).
  Mots de service tirés d'elzak.ch ; les autres sont des mots d'ambiance (aucune affirmation chiffrée).
- Coupes = attaques du son rendyr.video (librosa), écart mesuré ≤ 0,017 s sur les 25 coupes.
- Logo Instagram remplacé par le robot ELZAK (règle : aucune marque tierce) ; dégradé du robot au gros impact (10,0 s).
- Carte : @ZACHARY.CMJ + elzak.ch · Sion, Valais.
- Son : aucun dans le fichier à publier ; Zachary ajoute le son rendyr.video dans Instagram (« Utiliser ce son »), départ 0:00.
  Aperçu avec le son : `renders/pas-que-du-code/APERCU-*.mp4` (hors git, contrôle seulement ; s'arrête à 10,09 s faute de suite).

## V2 (18.12.2026) — retours de Zachary (Film2.tsx, comp PQC-Film2)
- Filigrane robot + pseudo retiré : celui de la référence protège son auteur, on ne le copie pas. La carte Instagram de fin
  n'est plus copiée non plus → carte ELZAK : petit robot, « Commente » puis « DEVIS » violet au gros impact (10,0 s), elzak.ch · Sion, Valais.
- Décor de fond : petits motifs discrets (cercles au trait, cercles pointillés, doubles cercles, points, taches organiques), différents
  à chaque coupe, dérive lente, hors de la bande du texte.
- Les mots forment une phrase : « Pas que du code. On crée des logiciels sur mesure, des sites, des CRM, des agents IA pour ton
  entreprise. Et on automatise. »
- Coupes toujours sur les attaques du son (écart max 0,017 s).

## V3 (18.12.2026) — fin adoucie (Film3.tsx, comp PQC-Film3, 14,2 s)
- Plus d écran vide ni de coupe sèche : « automatise. » s efface (flou + zoom 1,07) de 9,34 à 9,64 s pendant que le fond glisse du
  clair au gris de la carte (arrivé à 9,71 s) ; carte en fondu 0,4 s, « DEVIS » sur l impact (10,0 s), dérive lente ×1,03, fondu au noir 13,5–14,2 s.

## V4 (18.12.2026) — un mot sur chaque tic (Film4.tsx, comp PQC-Film4, 14,5 s)
- Tics 9,47 et 9,71 s sans mot en V3 → mot final construit plus lentement : au / auto. / automa / automati / automatis / automatise. /
  automatise. ; fondu vers la carte dans le silence 9,78–10,0 s ; « Commente » au gros impact (10,0 s), « DEVIS » 0,1 s après ; fondu au noir 13,8–14,5 s.

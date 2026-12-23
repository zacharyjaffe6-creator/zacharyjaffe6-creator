# agence-elzak — analyse et reconstruction (23.12.2026)
Réf. : `references/ref-0223/ref.mp4` (hors git), pub d'une agence IA, 720x1280, 30 i/s, 57,2 s, voix off + musique.
- 0–2,93 s : plan filmé plein écran 9:16 + citation en haut. Ensuite la pub = vidéo 16:9 (720x405, y = 437) posée au centre du 9:16.
- 53,2 s → fin : carte Instagram ajoutée au téléchargement (non reprise). Filigrane du créateur non repris.
- Langage : transitions fouettées (glissement + flou horizontal ≈ 0,15 s), mots un par un (flou → net, italiques gris → encre),
  surligneur qui se tape lettre à lettre, personnes détourées N&B avec liseré blanc, tirages photo avec scotch, extraits de films N&B.
- Couleurs : beige #E4E0D6 + vignettage, jaune de surlignage → chez nous violet ELZAK #5B4BF0 ; scènes sombres #100E16 ; écrans blancs à grille.

## Notre version
1080x1920, 30 i/s, 1624 images (54,1 s). Bande 16:9 = 1080x608 à y = 656 (dessinée en 1920x1080, ×0,5625).
Chaque plan est écrit en temps de réf. ; notre temps → temps de réf. par ancres mot à mot (voix Gabriel ↔ voix de la réf.), voir `ANCRES` dans Film.tsx.
Plan retiré : « vous et vos équipes » (réf. 38,35–40,0 s) — pas de fausse équipe (décision de Zachary).
| Réf. | Contenu ELZAK |
|---|---|
| 0–2,93 | mains qui tapent (Pexels) + « On n'a pas besoin d'un logiciel sur mesure, on a déjà ChatGPT. » |
| 2,93–6,24 | OK, / vous savez / utiliser / ChatGPT (icône générique, aucun logo OpenAI) / Mais est-ce que vous savez vraiment |
| 6,24–9,98 | tout ce que l'IA peut faire (pastilles de tâches) / Elle lit / Elle prépare / Elle résume (écrans « exemple ») |
| 9,98–16,36 | Non. (2 extraits Pexels) / vous ne savez pas / concentré / sur votre travail / pas le temps |
| 16,36–20,44 | Nous… (photo de profil de Zachary) / logo ELZAK / « Et c'est exactement là qu'on vous accompagne. » |
| 20,44–31,34 | On construit / de A à Z / votre métier / conçoit / outils sur mesure / connectés à vos logiciels / suivants / une seule application |
| 31,34–38,34 | vraies captures produit elzak.ch (démo) / L'IA prépare, vous validez / Ensuite / en service avec votre équipe |
| 40,0–44,47 | Le code et les données vous appartiennent / Elzak, c'est Zachary (photo ronde) |
| 44,47–53,2 | bureau Pexels + vraies captures des réalisations (concepts/démos) → « Votre entreprise » / œil / logo au trait / fin elzak.ch |

## Sources
Vidéos/photos Pexels téléchargées par Zachary (licence Pexels), détourées avec rembg (isnet-general-use), N&B. Logos d'applis (Gmail, Sheets,
Agenda, WhatsApp, Notion) : Simple Icons CC0, repris de connect-elzak (à confirmer par Zachary, sinon icônes génériques).
Son : `son/mix.py` = voix Gabriel prise 2 (eleven_v4, `voix/Gabriel_2.mp3`) posée à 2,80 s + souffles doux sur les transitions ; aucune musique.
Contrôle : `qa/compare.py` (planche réf. | ELZAK aux mêmes instants de la réf.).

## V2 (23.12.2026) — mouvements mesurés + films du domaine public
Mesures (`mesures/mesure_tout.py` sur la bande 16:9, 30 i/s, `mesures/resume.py`) + planches image par image des transitions :
- Fond fixe pendant les transitions ; seuls les objets partent (4 images, accélération ≈ p^2,5, trace floue pleine largeur) et arrivent
  (3 images depuis la droite, ≈ 380 px en 1920, freinage, flou → net).
- Caméra jamais immobile : dérive vers la gauche (dxΣ −40 à −90 px par plan à 720 de large) + poussée ×1,02 à ×1,09 par plan, plafonnée sur les plans longs.
- Mots : flou → net en 2 images avec glissement de la droite ; italiques gris → encre en ≈ 4 images ; mots ≈ 1,25× (italique) / 1,15× (gras) plus grands que la V1.
- Contrôle chiffré : images à caméra figée réf. 48 % · V1 78 % · V2 60 %.
Extraits de films du domaine public (auteurs morts avant 1955, archive.org) à la place des vidéos libres dans les plans « films » de la réf. :
« Non » = Broken Blossoms (D. W. Griffith, 1919 : gros plans de Lillian Gish et Donald Crisp) ; « vous ne savez pas » = idem ;
« concentré » = Les forgerons (Lumière) ; « travail » = La sortie de l'usine Lumière (1895) ; « pas le temps » = réveil de Broken Blossoms ;
« Prenez de l'avance » = la fusée dans l'œil de la Lune (Le Voyage dans la Lune, Méliès, 1902). Plans des acteurs « Yellow Man » (grimage raciste) évités.
Fichiers : `Film2.tsx` (comp AG-Film2), mêmes ancres et même son (`son/mix.py`).

## V3 (23.12.2026) — images en rapport avec le texte, logiciel calme, musique de la réf. (aperçu)
Extraits (films d'entreprise Prelinger, archive.org, marqués domaine public ; Lumière 1895) choisis phrase par phrase :
« Non ? » = visage qui fronce les sourcils (Sleep for Health, 1950) puis élève grave (Cheating, 1952) ; « vous ne savez pas » = élève tête dans la main
devant son devoir (Cheating) ; « concentré » = employée qui écrit (Office Etiquette, 1950) ; « sur votre travail » = mains sur la machine à écrire
(I Want to Be a Secretary, 1941) ; « pas le temps » = main sur le réveil (Sleep for Health) ; « Prenez de l'avance » = L'Arrivée d'un train (Lumière, 1895).
Logiciel Elzak (31,34–36,48 réf.) : plus de glissement ni de flou ; une fenêtre fixe et nette, fondus enchaînés 0,2 s, poussée ×1,035 seulement.
Musique : piste instrumentale de la réf. séparée de la voix (audio-separator, modèle UVR-MDX-NET-Inst_HQ_3 ; le modèle BS-Roformer a échoué),
`son/final_musique_v3.py` (−15 dB + creux 1–4 kHz sous la voix) → aperçu HORS git. Fichiers : `Film3.tsx` (comp AG-Film3).

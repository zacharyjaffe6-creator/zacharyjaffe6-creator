// Bibliothèque de mouvements MESURÉS sur des vidéos de motion designers (tools/courbes/mesure_mouvement.py).
// Chaque courbe = déplacement normalisé 0 → 1, échantillonné tous les 1/30 s, relevé image par image.
// On reproduit la façon de bouger d'un pro (vitesse, accélération, pose), jamais son contenu.

/** Panoramique « arpit » (réf. pilules, 18.12.2026) : départ en 0,23 s jusqu'au pic de vitesse, puis longue décélération
 * (≈ 6,5 % de vitesse perdue par 1/30 s) ; à 1,33 s le mouvement roule encore à 10 % du pic. */
export const PANO_ARPIT: number[] = [0.0, 0.02977, 0.06237, 0.09855, 0.13895, 0.18419, 0.23356, 0.28599, 0.33948, 0.39225, 0.44247, 0.48947, 0.53274, 0.57215, 0.60849, 0.64119, 0.67148, 0.6985, 0.72381, 0.74652, 0.76818, 0.78727, 0.80602, 0.82302, 0.8388, 0.85373, 0.86764, 0.88064, 0.89299, 0.90497, 0.91608, 0.92633, 0.93567, 0.94489, 0.95313, 0.96102, 0.96867, 0.97561, 0.98194, 0.98826, 0.99435, 1.0];
export const PANO_ARPIT_DUREE = 1.3667;

/** Dérive « après coupe » (même réf.) : le plan commence déjà en mouvement à pleine vitesse et se pose en ≈ 0,9 s.
 * Vitesses relevées (px par 1/30 s, normalisées au pic). */
export const DERIVE_APRES_COUPE_V: number[] = [1, 0.753, 0.613, 0.516, 0.444, 0.394, 0.341, 0.312, 0.28, 0.251, 0.222, 0.204,
  0.172, 0.158, 0.147, 0.129, 0.115, 0.104, 0.079, 0.072, 0.065, 0.047, 0.039, 0.036, 0.029, 0.011, 0.007, 0];

/** lit une courbe échantillonnée (pas 1/30 s) au temps t (s), interpolation linéaire, bornée */
export const lireCourbe = (c: number[], t: number, pas = 1 / 30) => {
  if (t <= 0) return c[0];
  const i = t / pas;
  if (i >= c.length - 1) return c[c.length - 1];
  const a = Math.floor(i), k = i - a;
  return c[a] + (c[a + 1] - c[a]) * k;
};
/** déplacement cumulé normalisé de la dérive après coupe (intégrale des vitesses) */
const cumul = DERIVE_APRES_COUPE_V.reduce<number[]>((acc, v, i) => (acc.push((acc[i - 1] ?? 0) + (i ? v : 0)), acc), []);
export const DERIVE_APRES_COUPE: number[] = cumul.map((x) => x / cumul[cumul.length - 1]);

/** Panoramique « arpit » depuis l'ARRÊT (version propre, 18.12.2026) : montée = vitesses mesurées du panoramique A
 * (0,2 s jusqu'au pic, sans à-coup), pic, chute mesurée de A, puis traîne mesurée de B, fin amortie. La première version
 * (PANO_ARPIT) démarrait à 30 % de la vitesse du pic → à-coup visible sur la courbe de contrôle. */
export const PANO_ARPIT_PROPRE: number[] = [0.0, 0.00441, 0.01379, 0.02901, 0.05052, 0.07975, 0.12035, 0.17661, 0.25073, 0.33225, 0.40726, 0.47091, 0.52375, 0.56865, 0.60703, 0.64013, 0.66925, 0.69495, 0.71882, 0.74146, 0.76247, 0.78226, 0.80102, 0.81918, 0.83611, 0.85161, 0.86569, 0.87976, 0.89221, 0.90424, 0.91587, 0.92647, 0.93606, 0.94565, 0.95483, 0.9634, 0.97042, 0.97618, 0.98091, 0.98478, 0.98796, 0.99056, 0.9927, 0.99445, 0.99588, 0.99706, 0.99803, 0.99882, 0.99947, 1.0, 1.0];
export const PANO_ARPIT_PROPRE_DUREE = 1.6667;

/** Ligne de mots « drillup » (réf. 18.12.2026) : position du bord gauche de la ligne, en FRACTION DE LA LARGEUR de l'image,
 * pas 1/30 s, depuis l'apparition du 1er mot. Entrée du 1er mot (+4,7 % en 0,13 s), quasi-pose, dérive qui accélère
 * (×1,2 par image en fin), sortie à droite. */
export const LIGNE_DRILLUP_X: number[] = [0.0, 0.025, 0.03889, 0.04583, 0.04722, 0.04722, 0.04722, 0.05, 0.05278, 0.05694, 0.06111, 0.06528, 0.06944, 0.07222, 0.07639, 0.08056, 0.08472, 0.09028, 0.09722, 0.10417, 0.11389, 0.12361, 0.13611, 0.14861, 0.16528, 0.18333, 0.20417, 0.22778, 0.25694, 0.29167, 0.33333];

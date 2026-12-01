/** Grille de montage ELZAK V2 : 100 BPM, 1 temps = 18 images, 1 mesure = 72 images.
 *  Les plans sont écrits en « temps » ; LEAD = 6 images d'amorce avant le temps 0 (l'impact visuel tombe sur T0). */
export const FPS = 30;
export const BPM = 100;
export const BEAT = 18;
export const BAR = BEAT * 4;
export const LEAD = 6;
/** image globale du temps b */
export const T = (b: number) => LEAD + b * BEAT;
export const W = 1080;
export const H = 1920;

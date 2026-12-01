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

/** Calendrier du film complet (images globales). `zero` = image globale où commence le temps local du plan. */
export const PLANS = {
  p1: {zero: 0, dur: 86},
  p2: {zero: T(4) - 8, dur: 74},
  p3: {zero: T(8) - 8, dur: 90},
  p45: {zero: T(12), dur: 144},
  p6: {zero: T(20), dur: 72},
  p7: {zero: T(24), dur: 72},
  p8: {zero: T(28) - 8, dur: 80},
  p9: {zero: T(32) - 8, dur: 82},
  p10: {zero: T(36) - 8, dur: 80},
  p11: {zero: T(40), dur: 54},
  p12: {zero: T(43), dur: 168},
} as const;
export const TOTAL = T(43) + 168; // 948 images = 31,6 s

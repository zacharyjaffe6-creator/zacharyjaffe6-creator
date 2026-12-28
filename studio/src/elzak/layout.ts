/**
 * Plan de montage ELZAK (30 s) : débuts de scènes, trajectoire du point signal, impulsions.
 * Toutes les coordonnées sont pour un canevas 1080×1920.
 */
import {antennaPos} from './components/Mascot';

export const TR = 28; // durée d'une transition (images)
export const TOTAL = 930;

export const SCENE = {
  s1: {start: 0, end: 96 + TR},
  s2: {start: 96, end: 276 + TR},
  s3: {start: 276, end: 396 + TR},
  s4: {start: 396, end: 600 + TR},
  s5: {start: 600, end: 756 + TR},
  s6: {start: 756, end: TOTAL},
} as const;

/** Lockup final : mascotte 300 px de large, centrée. */
export const LOCKUP = {w: 300, left: 390, top: 670};
export const ANTENNA = antennaPos(LOCKUP.left, LOCKUP.top, LOCKUP.w);

/** Repères géométriques partagés entre scènes et point signal. */
export const GEO = {
  s2Slot: {x: 796, y: 774}, // coin haut-droit de la carte centrale du carrousel
  frame: {x: 145, y: 650, w: 790, h: 742}, // cadre de repérage de la scène 3
  hub: {x: 540, y: 1055}, // nœud central de la scène 4
  approve: {x: 800, y: 1350}, // centre du bouton « Approuver » de la scène 5
  tap: {x: 902, y: 1394}, // pointe du curseur sur le bouton
  s5Park: {x: 930, y: 546},
};

const inOut = [0.76, 0, 0.24, 1];
const fall = [0.55, 0, 1, 0.45];
type K = {f: number; x: number; y: number; s: number; o: number; e?: readonly number[]};
const k = (f: number, x: number, y: number, s = 36, o = 1, e?: readonly number[]): K => ({f, x, y, s, o, e});

export const DOT_KEYS: K[] = [
  k(0, 90, 110, 36, 1),
  k(26, 90, 760, 36, 1, fall), // chute : atterrit à l'image 26
  k(92, 90, 760),
  k(120, GEO.s2Slot.x, GEO.s2Slot.y, 36, 1, inOut), // pendant le disque de bascule
  k(276, GEO.s2Slot.x, GEO.s2Slot.y),
  k(304, 160, GEO.frame.y, 30, 1, inOut), // vers le cadre de la scène 3
  k(336, 160, GEO.frame.y, 30),
  k(376, 160, GEO.frame.y + GEO.frame.h, 30, 1, inOut), // balayage
  k(394, 540, GEO.frame.y + GEO.frame.h / 2, 30, 1, inOut),
  k(420, GEO.hub.x, GEO.hub.y, 58, 1), // nœud central
  k(596, GEO.hub.x, GEO.hub.y, 58),
  k(628, GEO.s5Park.x, GEO.s5Park.y, 30, 1, inOut),
  k(696, GEO.s5Park.x, GEO.s5Park.y, 30),
  k(714, GEO.tap.x, GEO.tap.y, 28, 1), // vers « Approuver »
  k(718, GEO.tap.x, GEO.tap.y, 28),
  k(722, GEO.tap.x, GEO.tap.y, 19, 1, inOut), // appui
  k(730, GEO.tap.x, GEO.tap.y, 28),
  k(826, GEO.tap.x, GEO.tap.y, 28),
  k(840, ANTENNA.x, ANTENNA.y, ANTENNA.d, 1), // devient l'antenne du logo
  k(848, ANTENNA.x, ANTENNA.y, ANTENNA.d, 1),
  k(856, ANTENNA.x, ANTENNA.y, ANTENNA.d, 0),
];

/** Images globales où une onde part du point (atterrissage, arrivées, validation, signature). */
export const PULSES = [26, 124, 154, 202, 250, 376, 420, 722, 840];

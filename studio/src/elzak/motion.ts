import {Easing, interpolate} from 'remotion';
import {ease} from './theme';

export type Bez = readonly number[];
export const bez = (e: Bez) => Easing.bezier(e[0], e[1], e[2], e[3]);

/** Progression 0→1 entre `start` et `start+dur`, avec une courbe ELZAK (par défaut expo-out). */
export const prog = (f: number, start: number, dur: number, e: Bez = ease.elzak) =>
  interpolate(f, [start, start + dur], [0, 1], {easing: bez(e), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Valeur interpolée entre points clés {f, v}, courbe ELZAK sur chaque segment. */
export const keys = (f: number, pts: {f: number; v: number; e?: Bez}[]) => {
  if (f <= pts[0].f) return pts[0].v;
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i].f) {
      const t = interpolate(f, [pts[i - 1].f, pts[i].f], [0, 1], {easing: bez(pts[i].e ?? ease.elzak)});
      return lerp(pts[i - 1].v, pts[i].v, t);
    }
  }
  return pts[pts.length - 1].v;
};

/** Respiration douce d'un élément à l'arrêt. */
export const breathe = (f: number, amp = 1, period = 90, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase) * amp;

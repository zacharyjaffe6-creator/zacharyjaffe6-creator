import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {INOUT, L, OUT, P, clamp, color} from '../fx';
import {ANTENNA} from '../../elzak/layout';

/** PLAN 11 — La rupture (T40–T42). Fond encre presque vide : le point final magenta, minuscule, puis il monte vers l'antenne. */
export const Plan11Rupture: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const e = P(f, 2, 8, [0.34, 1.6, 0.64, 1]);
  const up = P(f, 24, 30, INOUT);
  const y = L(960, ANTENNA.y, up);
  const d = L(40, ANTENNA.d, up);
  const breathe = 1 + Math.sin(f / 7) * 0.05 * (1 - up);
  return (
    <AbsoluteFill style={{background: color.ink}}>
      <div style={{position: 'absolute', left: 540 - 90 * e - 0, top: y - 90 * e, width: 180 * e, height: 180 * e, borderRadius: '50%', border: `2px solid rgba(222,114,232,${0.38 * (1 - up)})`, transform: `scale(${breathe})`}} />
      <div style={{position: 'absolute', left: 540 - (d / 2) * e, top: y - (d / 2) * e, width: d * e, height: d * e, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${color.mascot.magentaLight}, ${color.signal} 55%, ${color.mascot.magenta})`, opacity: clamp(e * 3), boxShadow: `0 0 ${d * 1.2}px rgba(222,114,232,0.45)`}} />
    </AbsoluteFill>
  );
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {color} from '../theme';
import {breathe, prog} from '../motion';
import {DOT_KEYS, PULSES} from '../layout';
import {bez} from '../motion';

/** Position du point signal à l'image globale f (interpolation par segments, courbe ELZAK). */
export const dotAt = (f: number) => {
  const K = DOT_KEYS;
  if (f <= K[0].f) return {...K[0]};
  for (let i = 1; i < K.length; i++) {
    if (f <= K[i].f) {
      const a = K[i - 1], b = K[i];
      const t = b.f === a.f ? 1 : bez(b.e ?? [0.16, 1, 0.3, 1])((f - a.f) / (b.f - a.f));
      return {f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t, o: a.o + (b.o - a.o) * t};
    }
  }
  return {...K[K.length - 1], f};
};

/** Le point signal ELZAK : un seul, présent du premier au dernier plan, devient l'antenne du logo. */
export const SignalDot: React.FC = () => {
  const f = useCurrentFrame();
  const d = dotAt(f);
  const pulse = 1 + 0.07 * Math.sin(f / 7) * (d.s > 20 ? 1 : 0);
  const size = d.s * pulse;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {PULSES.map((pf, i) => {
        const p = prog(f, pf, 30, [0.22, 1, 0.36, 1]);
        if (p <= 0 || p >= 1) return null;
        const pos = dotAt(pf);
        return <div key={i} style={{position: 'absolute', left: pos.x - 18, top: pos.y - 18, width: 36, height: 36, borderRadius: '50%', border: `4px solid ${color.signal}`, opacity: (1 - p) * 0.7, transform: `scale(${1 + p * 6})`}} />;
      })}
      <div style={{position: 'absolute', left: d.x - size / 2, top: d.y - size / 2, width: size, height: size, borderRadius: '50%', opacity: d.o, background: `radial-gradient(circle at 35% 30%, ${color.mascot.magentaLight}, ${color.signal} 55%, ${color.mascot.magenta})`, boxShadow: `0 0 0 ${size * 0.28}px rgba(222,114,232,0.18), 0 0 ${size * 1.4}px rgba(222,114,232,0.55)`}} />
    </div>
  );
};
export {breathe};

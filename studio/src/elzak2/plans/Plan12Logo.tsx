import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {INOUT, L, OUT, P, clamp, color, font} from '../fx';
import {Mascot} from '../../elzak/components/Mascot';
import {Wordmark} from '../../elzak/components/Brand';
import {ANTENNA, LOCKUP} from '../../elzak/layout';

/** PLAN 12–13 — Signature. Le point devient l'antenne ; la mascotte se dessine au trait puis se remplit ; « ELZAK » s'ouvre ; tenue finale. */
const S = LOCKUP.w / 320;
export const Plan12Logo: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const draw = (a: number, d: number) => 1 - P(f, a, d, [0.5, 0, 0.1, 1]);
  const fill = P(f, 18, 14, OUT);
  const outline = 1 - P(f, 26, 10);
  const dotMascot = f >= 32;
  const cam = L(1, 1.035, P(f, 10, 150, [0.3, 0, 0.7, 1]));
  const glow = P(f, 20, 40, OUT);
  const wm = P(f, 26, 22, OUT);
  const tag = P(f, 44, 16, OUT);
  const blink = [118, 160].some((b) => f >= b && f < b + 5) ? 0.12 : 1;
  const L2 = {pathLength: 1, strokeDasharray: '1 1'} as const;
  const sp = {stroke: color.lavender, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  return (
    <AbsoluteFill style={{background: color.ink}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 55% at 50% 100%, rgba(108,46,238,${0.5 * glow}), rgba(108,46,238,0) 72%)`}} />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 52%'}}>
        {/* point jusqu'à ce que la mascotte prenne le relais */}
        {!dotMascot && <div style={{position: 'absolute', left: ANTENNA.x - ANTENNA.d / 2, top: ANTENNA.y - ANTENNA.d / 2, width: ANTENNA.d, height: ANTENNA.d, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${color.mascot.magentaLight}, ${color.signal} 55%, ${color.mascot.magenta})`, boxShadow: `0 0 ${ANTENNA.d * 1.2}px rgba(222,114,232,0.45)`}} />}
        {/* tracé au trait */}
        <svg style={{position: 'absolute', left: LOCKUP.left, top: LOCKUP.top, width: LOCKUP.w, height: LOCKUP.w * 1.125, overflow: 'visible', opacity: outline}} viewBox="0 0 320 360">
          <path d="M160 66V30" {...sp} {...L2} strokeDashoffset={draw(0, 6)} />
          <path d="M47 172C47 99 94 66 160 66s113 33 113 106" {...sp} {...L2} strokeDashoffset={draw(2, 12)} />
          <rect x="70" y="86" width="180" height="162" rx="66" {...sp} {...L2} strokeDashoffset={draw(6, 14)} />
          <rect x="18" y="132" width="58" height="76" rx="29" {...sp} {...L2} strokeDashoffset={draw(12, 10)} />
          <rect x="244" y="132" width="58" height="76" rx="29" {...sp} {...L2} strokeDashoffset={draw(14, 10)} />
          <path d="M140 234c-30 25-48 40-50 76M180 234c30 25 48 40 50 76" {...sp} {...L2} strokeDashoffset={draw(16, 10)} />
        </svg>
        <div style={{position: 'absolute', left: LOCKUP.left, top: LOCKUP.top, opacity: fill}}>
          <Mascot width={LOCKUP.w} id="lg" antenna={dotMascot ? 1 : 0} blink={blink} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: LOCKUP.top + LOCKUP.w * 1.125 + 56, textAlign: 'center', opacity: wm, filter: `blur(${(1 - wm) * 12}px)`}}>
          <Wordmark size={112} tracking={L(0, 0.08, wm)} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: LOCKUP.top + LOCKUP.w * 1.125 + 56 + 150, textAlign: 'center', fontFamily: font.sans, fontWeight: 600, fontSize: 28, letterSpacing: '0.14em', textTransform: 'uppercase', color: color.glowLight, opacity: tag, transform: `translateY(${(1 - tag) * 14}px)`}}>
          Studio numérique · Sion, Valais
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

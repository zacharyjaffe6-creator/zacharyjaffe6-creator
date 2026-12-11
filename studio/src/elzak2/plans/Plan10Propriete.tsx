import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Chrome, HBlur, IN, INOUT, L, OUT, P, PaperBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';
import {gradient} from '../../elzak/theme';

/**
 * PLAN 10 — « La propriété » (T36–T39, + 8 images d'amorce : la sortie en traînée du violet du plan 9)
 * Un mot géant par temps, en traînée, qui se superposent ; sur T39 « À vous. » claque (graisse 200 → 800),
 * puis une ellipse se trace autour de lui.
 */
const LEAD = 8;
const B = (k: number) => LEAD + k * BEAT; // image locale du temps k (k = 0 ↔ T36)
const SIZE = 190;
const LH = 175;
const LEFT = 48;
type W = {t: string; k: number; from: 1 | -1; top: number};
const WORDS: W[] = [
  {t: 'Votre code.', k: 0, from: 1, top: 400},
  {t: 'Vos données.', k: 1, from: -1, top: 400 + LH},
  {t: 'Vos accès.', k: 2, from: 1, top: 400 + LH * 2},
];
const AV = {k: 3, top: 1000, size: 330, left: 56};

const ellipsePath = () => {
  const cx = 540, cy = 1162, rx = 498, ry = 218, rot = (-3 * Math.PI) / 180;
  const pts: string[] = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const th = (200 * Math.PI) / 180 + (i / steps) * Math.PI * 2 * 1.035; // dépasse à peine le point de départ, comme un vrai geste
    const g = 1 + 0.018 * (i / steps); // le trait s'écarte légèrement en fin de course
    const x0 = rx * g * Math.cos(th), y0 = ry * g * Math.sin(th);
    const x = cx + x0 * Math.cos(rot) - y0 * Math.sin(rot);
    const y = cy + x0 * Math.sin(rot) + y0 * Math.cos(rot);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};
const ELL = ellipsePath();

export const Plan10Propriete: React.FC<{composite?: boolean}> = ({composite}) => {
  const f = useCurrentFrame();
  // caméra : poussée lente sur tout le plan
  const cam = L(1, 1.09, P(f, 0, B(4), [0.3, 0, 0.7, 1])) * [B(0), B(1), B(2)].reduce((a, l) => a * (f >= l ? 1 + 0.012 * Math.exp(-(f - l) / 3) : 1), 1);
  const sk = [B(0), B(1), B(2)].map((l) => shake(f, l, 8)).concat([shake(f, B(3), 14)]).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  // violet qui sort en traînée (fin du plan 9)
  const slabX = (ff: number) => -1500 * P(ff, 0, 9, INOUT);
  // ellipse
  const draw = P(f, B(3) + 2, 17, [0.55, 0, 0.15, 1]);

  return (
    <AbsoluteFill>
      {!composite && <PaperBg />}
      <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px) scale(${cam})`, transformOrigin: '50% 45%'}}>
        {WORDS.map((w) => {
          const land = B(w.k);
          const xin = (ff: number) => w.from * 1450 * (1 - P(ff, land - 8, 8, OUT));
          const x = xin(f);
          const bl = speed(xin, f) * 0.5;
          const dim = f > B(3) ? clamp(1 - P(f, B(3), 10) * 0.55, 0.28, 1) : 1; // les trois lignes s'effacent derrière « À vous. »
          return (
            <HBlur key={w.t} x={bl} style={{position: 'absolute', left: LEFT, top: w.top, transform: `translateX(${x}px)`, opacity: f >= land - 8 ? dim : 0, whiteSpace: 'nowrap', fontFamily: font.display, fontWeight: 800, fontSize: SIZE, lineHeight: `${LH}px`, letterSpacing: '-0.065em', color: color.ink}}>
              {w.t}
            </HBlur>
          );
        })}
        {/* À vous. */}
        {f >= B(3) - 3 && (() => {
          const e = P(f, B(3) - 3, 12, OUT);
          const wgt = L(200, 800, e);
          const sc = L(1.55, 1, e);
          const vb = (1 - e) * 40;
          return (
            <div style={{position: 'absolute', left: AV.left, top: AV.top, transform: `scale(${sc})`, transformOrigin: '50% 60%', opacity: clamp(e * 3), whiteSpace: 'nowrap', fontFamily: font.display, fontWeight: wgt, fontSize: AV.size, lineHeight: 0.92, letterSpacing: '-0.065em', color: color.accent, filter: `blur(${vb * 0.25}px)`}}>
              À vous.
            </div>
          );
        })()}
        {/* la promesse du site, en tout petit : le contraste d'échelle */}
        <div style={{position: 'absolute', left: 56, top: 1560, width: 700, fontFamily: font.sans, fontWeight: 500, fontSize: 36, lineHeight: 1.32, letterSpacing: '-0.01em', color: color.text2}}>
          {['Dès le solde de la facture,', 'le code, les données et les accès', 'vous appartiennent.'].map((t, i) => {
            const e = P(f, B(3) + 8 + i * 4, 14, OUT);
            return <div key={i} style={{opacity: clamp(e * 2), transform: `translateX(${(1 - e) * 50}px)`, filter: `blur(${(1 - e) * 6}px)`}}>{t}</div>;
          })}
        </div>
        {/* l'ellipse qui se trace */}
        <svg style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'visible'}} viewBox="0 0 1080 1920" fill="none">
          <path d={ELL} pathLength={1} stroke={color.accent} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1.2" strokeDashoffset={1 - draw} opacity={draw > 0.001 ? 1 : 0} />
        </svg>
      </AbsoluteFill>
      {/* le violet du plan 9 qui s'en va */}
      {!composite && f < 10 && (
        <HBlur x={clamp(speed(slabX, f) * 0.55, 0, 90)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateX(${slabX(f)}px)`}}>
          <AbsoluteFill style={{background: gradient.violetBody}}>
            <AbsoluteFill style={{background: gradient.violetFlare, transform: 'scale(1.5)', transformOrigin: '0 0'}} />
          </AbsoluteFill>
        </HBlur>
      )}
      {!composite && <Chrome index="10 / 12" label="la propriété" start={LEAD + 2} />}
    </AbsoluteFill>
  );
};
export const PLAN10_FRAMES = LEAD + 4 * BEAT + 14;

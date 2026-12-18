import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, L, OUT, P, PaperBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';
import {IconFiles, IconInbox, IconPlug} from './shared';

/**
 * PLAN 3 — Les trois pertes (T8–T11). Un badge « pop » par temps, trait coudé, étiquette ;
 * derrière, des fils s'emmêlent de plus en plus. Sortie en traînée vers le nœud.
 */
const B = (k: number) => 8 + k * BEAT; // k = 0 ↔ T8
const BOUT = [0.34, 1.5, 0.64, 1] as const; // overshoot
type Loss = {k: number; x: number; y: number; Icon: React.FC<{size?: number}>; label: string[]; line: string; lx: number; ly: number; align: 'left' | 'right'};
const LOSSES: Loss[] = [
  {k: 0, x: 130, y: 470, Icon: IconInbox, label: ['Des demandes', 'oubliées'], line: '235,470 235,380 330,330 470,330', lx: 490, ly: 296, align: 'left'},
  {k: 1, x: 640, y: 880, Icon: IconFiles, label: ['Des informations', 'dispersées'], line: '640,990 615,990 600,962 592,962', lx: 60, ly: 920, align: 'right'},
  {k: 2, x: 150, y: 1290, Icon: IconPlug, label: ['Des outils qui', 'ne se parlent pas'], line: '255,1500 255,1580 340,1630 470,1630', lx: 490, ly: 1594, align: 'left'},
];
const SCRIBBLES = [
  'M-60 700 C 200 420, 480 1100, 700 800 S 1000 400, 1160 900',
  'M-60 1500 C 300 1100, 500 1700, 760 1300 S 1000 1000, 1160 1400',
  'M-40 300 C 300 700, 600 100, 900 500 S 1100 900, 1200 700',
  'M-60 1100 C 250 1500, 600 900, 880 1200 S 1000 1700, 1200 1500',
];
const outX = (f: number) => -1700 * P(f, B(3) + 10, 9, IN); // chevauche l'entrée du nœud (plan 4)

export const Plan3Pertes: React.FC<{composite?: boolean}> = ({composite}) => {
  const f = useCurrentFrame();
  const x0 = outX(f);
  const bx = speed(outX, f) * 0.55;
  const pressure = P(f, B(0), B(3) - B(0), [0.4, 0, 0.7, 1]); // la tension monte
  const sk = [0, 1, 2].map((k) => shake(f, B(k), 6)).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  const cam = L(1.05, 1, P(f, 0, 60, [0.3, 0, 0.7, 1]));
  return (
    <AbsoluteFill>
      {!composite && <PaperBg />}
      <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px) scale(${cam})`, transformOrigin: '50% 45%'}}>
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
          <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920} viewBox="0 0 1080 1920" fill="none">
            {SCRIBBLES.map((d, i) => (
              <path key={i} d={d} stroke={color.ink} strokeWidth={L(3, 11, pressure)} opacity={L(0.12, 0.42, pressure)} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - P(f, 2 + i * 6, 40, OUT)} />
            ))}
            {LOSSES.map((l) => (
              <polyline key={l.k} points={l.line} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - P(f, B(l.k) + 3, 10, OUT)} />
            ))}
          </svg>
          {LOSSES.map((l) => {
            const e = P(f, B(l.k) - 1, 12, BOUT);
            const ee = P(f, B(l.k) - 1, 8, OUT);
            return (
              <React.Fragment key={l.k}>
                <HBlur x={(1 - ee) * 22} y={0} style={{position: 'absolute', left: l.x, top: l.y, width: 210, height: 210}}>
                  <div style={{width: 210, height: 210, borderRadius: 64, background: color.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(ee * 3), transform: `scale(${L(0.55, 1, e)})`}}>
                    <l.Icon />
                  </div>
                </HBlur>
                <div style={{position: 'absolute', left: l.lx, top: l.ly, width: l.align === 'right' ? 520 : 560, textAlign: l.align, fontFamily: font.sans, fontWeight: 500, fontSize: 48, lineHeight: 1.14, letterSpacing: '-0.02em', color: color.ink}}>
                  {l.label.map((t, i) => {
                    const w = P(f, B(l.k) + 5 + i * 3, 12, OUT);
                    return <div key={i} style={{opacity: clamp(w * 2.2), transform: `translateX(${(1 - w) * 60 * (l.align === 'right' ? -1 : 1)}px)`, filter: `blur(${(1 - w) * 8}px)`}}>{t}</div>;
                  })}
                </div>
              </React.Fragment>
            );
          })}
        </HBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

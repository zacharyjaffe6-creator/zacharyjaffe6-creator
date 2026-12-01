import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, INOUT, L, OUT, P, VioletBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';
import {AgendaPanel, FichePanel, MailPanel} from './ui';

/**
 * PLAN 8 — Tout se parle (T28–T31). Trois panneaux en vraie perspective, orbite lente, des liaisons qui se tracent,
 * des impulsions sur les temps ; « Tout se parle. » (graisse 200 → 800).
 */
const B = (k: number) => 8 + k * BEAT; // k = 0 ↔ T28
const BOUT = [0.34, 1.35, 0.64, 1] as const;
const inX = (f: number) => 1500 * (1 - P(f, 0, 9, OUT));
const outX = (f: number) => -1800 * P(f, B(3) + 4, 9, IN);
const PW = 372, PH = 640, PY = 440;
const CARDS = [
  {x: 52, rot: 24, z: -80, C: MailPanel, k: 0},
  {x: 354, rot: 0, z: 70, C: FichePanel, k: 0.5},
  {x: 656, rot: -24, z: -80, C: AgendaPanel, k: 1},
];

export const Plan8Parle: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const x0 = inX(f) + outX(f);
  const bx = f < 10 ? speed(inX, f) * 0.5 : speed(outX, f) * 0.55;
  const orbit = L(-16, 12, P(f, 0, B(3) + 6, INOUT));
  const sk = [0, 1, 2].map((k) => shake(f, B(k), 5)).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  const arc = (d: string, start: number, dur = 14) => ({pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - P(f, start, dur, [0.5, 0, 0.1, 1]), d});
  const pulsePos = (start: number, dur = 12) => P(f, start, dur, [0.45, 0, 0.55, 1]);
  return (
    <AbsoluteFill>
      <VioletBg />
      <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px)`}}>
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, perspective: 1900, perspectiveOrigin: '50% 40%', transform: 'scale(1.1)', transformOrigin: '540px 760px'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformStyle: 'preserve-3d', transform: `rotateY(${orbit}deg)`, transformOrigin: '540px 800px'}}>
              {CARDS.map((c, i) => {
                const e = P(f, B(0) - 6 + i * 3, 14, BOUT);
                return (
                  <div key={i} style={{position: 'absolute', left: c.x, top: PY + (1 - e) * 160, width: PW, height: i === 1 ? PH + 90 : PH, marginTop: i === 1 ? -45 : 0, borderRadius: 48, background: '#fff', padding: 36, opacity: clamp(e * 2.2), transform: `rotateY(${c.rot}deg) translateZ(${c.z}px)`, boxShadow: '0 50px 90px -30px rgba(6,5,11,0.65)', overflow: 'hidden'}}>
                    <c.C />
                  </div>
                );
              })}
              <svg style={{position: 'absolute', left: 0, top: 0, transform: 'translateZ(40px)'}} width={1080} height={1920} viewBox="0 0 1080 1920" fill="none">
                <path {...arc('M395 650 C 395 470, 678 470, 678 650', B(1) - 2, 18)} stroke={color.lavender} strokeWidth={4} strokeLinecap="round" />
                <path {...arc('M385 820 L 354 820', B(1), 8)} stroke={color.lavender} strokeWidth={4} strokeLinecap="round" />
                <path {...arc('M708 820 L 678 820', B(1) + 3, 8)} stroke={color.lavender} strokeWidth={4} strokeLinecap="round" />
                <circle cx={395} cy={650} r={9 * P(f, B(1), 6)} fill={color.lavender} />
                <circle cx={678} cy={650} r={9 * P(f, B(1) + 12, 6)} fill={color.lavender} />
                {(() => {
                  const p = pulsePos(B(2) - 2, 16);
                  const t = p;
                  const cx = L(395, 678, t);
                  const cy = 650 - Math.sin(t * Math.PI) * 135;
                  return p > 0 && p < 1 ? <circle cx={cx} cy={cy} r={11} fill="#fff" /> : null;
                })()}
                {(() => {
                  const p = pulsePos(B(3) - 2, 16);
                  const cx = L(678, 395, p);
                  const cy = 650 - Math.sin(p * Math.PI) * 135;
                  return p > 0 && p < 1 ? <circle cx={cx} cy={cy} r={11} fill="#fff" /> : null;
                })()}
              </svg>
            </div>
          </div>
          {/* titre : « Tout » fin, « se parle. » épais */}
          <div style={{position: 'absolute', left: 64, top: 1230, fontFamily: font.display, fontSize: 260, lineHeight: 0.9, letterSpacing: '-0.06em', whiteSpace: 'nowrap', color: '#fff'}}>
            {(() => {
              const e1 = P(f, B(1) - 4, 20, OUT), e2 = P(f, B(1) + 4, 20, OUT);
              return (
                <>
                  <div style={{height: 238, overflow: 'hidden', paddingBottom: 60, marginBottom: -60, boxSizing: 'content-box'}}><HBlur x={(1 - e1) * 50} style={{transform: `translate(${(1 - e1) * -220}px, ${(1 - e1) * 112}%)`, opacity: clamp(e1 * 2.4), fontWeight: L(100, 200, e1)}}>Tout</HBlur></div>
                  <div style={{height: 238, overflow: 'hidden', paddingBottom: 60, marginBottom: -60, boxSizing: 'content-box'}}><HBlur x={(1 - e2) * 50} style={{transform: `translate(${(1 - e2) * -220}px, ${(1 - e2) * 112}%)`, opacity: clamp(e2 * 2.4), fontWeight: L(200, 800, P(f, B(2) - 4, 16, OUT)), color: color.lavender}}>se parle.</HBlur></div>
                </>
              );
            })()}
          </div>
        </HBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

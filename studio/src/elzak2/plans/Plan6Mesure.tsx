import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, INOUT, L, OUT, P, VioletBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';

/**
 * PLAN 6 — Sur mesure (T20–T24). Naissance dans l'anneau du point (hand-off du plan 5) : gros plan macro d'une règle graduée,
 * la caméra recule, des cotes se tracent autour d'un cadre (le futur outil), « Conçu à votre mesure. » ; la règle part en traînée,
 * le cadre reste pour le match-cut du plan 7.
 */
const B = (k: number) => k * BEAT; // k = 0 ↔ T20
export const RECT = {x: 96, y: 470, w: 888, h: 880, r: 64};
const RULER_Y = 300;
const entry = (f: number) => 1500 * (1 - P(f, 0, 16, OUT));
const outX = (f: number) => -1800 * P(f, B(3) + 6, 9, IN);

export const Plan6Mesure: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const cam = L(1.75, 1, P(f, 0, B(2), INOUT));
  const x0 = entry(f) + outX(f);
  const bx = f < 16 ? speed(entry, f) * 0.5 : speed(outX, f) * 0.55;
  const drift = f * -1.1;
  const ticks = Array.from({length: 70}, (_, i) => i);
  const draw = (start: number, dur: number) => 1 - P(f, start, dur, [0.5, 0, 0.1, 1]);
  const rr = RECT;
  // contour du cadre (chemin arrondi) normalisé à 1
  const rectPath = `M${rr.x + rr.r} ${rr.y} H${rr.x + rr.w - rr.r} A${rr.r} ${rr.r} 0 0 1 ${rr.x + rr.w} ${rr.y + rr.r} V${rr.y + rr.h - rr.r} A${rr.r} ${rr.r} 0 0 1 ${rr.x + rr.w - rr.r} ${rr.y + rr.h} H${rr.x + rr.r} A${rr.r} ${rr.r} 0 0 1 ${rr.x} ${rr.y + rr.h - rr.r} V${rr.y + rr.r} A${rr.r} ${rr.r} 0 0 1 ${rr.x + rr.r} ${rr.y}`;
  const sk = shake(f, B(0), 8);
  return (
    <AbsoluteFill>
      <VioletBg />
      <AbsoluteFill style={{background: '#12044A', opacity: 1 - P(f, 0, 7)}} />
      <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px) scale(${cam})`, transformOrigin: '50% 38%'}}>
        {/* la règle : macro d'abord, puis elle recule */}
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: RULER_Y, height: 3, background: 'rgba(255,255,255,0.75)'}} />
          {ticks.map((i) => {
            const maj = i % 5 === 0, big = i % 10 === 0;
            const x = ((i * 30 + drift) % 2100) - 150;
            const h = big ? 170 : maj ? 120 : 62;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: x, top: RULER_Y - h, width: maj ? 4 : 2, height: h, background: maj ? color.lavender : 'rgba(255,255,255,0.42)'}} />
                {big && <div style={{position: 'absolute', left: x - 30, width: 64, textAlign: 'center', top: RULER_Y + 18, fontFamily: font.sans, fontWeight: 600, fontSize: 28, letterSpacing: '0.08em', color: color.glowLight}}>{(i / 10) * 10}</div>}
              </React.Fragment>
            );
          })}
        </HBlur>
        {/* cadre + cotes */}
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920} viewBox="0 0 1080 1920" fill="none">
          <path d={rectPath} stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeDasharray="16 16" />
          <path d={rectPath} stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(B(1) - 4, 30)} />
          {/* cote horizontale */}
          <g stroke="#fff" strokeWidth={3} pathLength={1}>
            <line x1={rr.x} y1={rr.y - 64} x2={rr.x + rr.w} y2={rr.y - 64} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(B(1), 16)} />
            <line x1={rr.x} y1={rr.y - 80} x2={rr.x} y2={rr.y - 48} opacity={P(f, B(1), 4)} />
            <line x1={rr.x + rr.w} y1={rr.y - 80} x2={rr.x + rr.w} y2={rr.y - 48} opacity={P(f, B(1) + 10, 4)} />
            {/* cote verticale */}
            <line x1={rr.x + rr.w + 56} y1={rr.y} x2={rr.x + rr.w + 56} y2={rr.y + rr.h} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(B(2), 18)} />
            <line x1={rr.x + rr.w + 40} y1={rr.y} x2={rr.x + rr.w + 72} y2={rr.y} opacity={P(f, B(2), 4)} />
            <line x1={rr.x + rr.w + 40} y1={rr.y + rr.h} x2={rr.x + rr.w + 72} y2={rr.y + rr.h} opacity={P(f, B(2) + 12, 4)} />
          </g>
        </svg>
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${outX(f)}px)`}}>
          <div style={{position: 'absolute', left: 0, width: 1080, top: rr.y - 112, textAlign: 'center', opacity: P(f, B(1) + 8, 10), fontFamily: font.sans, fontWeight: 600, fontSize: 32, letterSpacing: '0.14em', color: color.glowLight}}>
            <span style={{background: '#190760', padding: '0 20px'}}>VOTRE ACTIVITÉ</span>
          </div>
          <div style={{position: 'absolute', left: rr.x + rr.w + 56 - 260, top: rr.y + rr.h / 2 - 20, width: 520, textAlign: 'center', transform: 'rotate(90deg)', opacity: P(f, B(2) + 10, 10), fontFamily: font.sans, fontWeight: 600, fontSize: 32, letterSpacing: '0.14em', color: color.glowLight}}>
            <span style={{background: '#16065A', padding: '0 20px'}}>VOS OUTILS · VOS RÈGLES</span>
          </div>
          {/* titre */}
          <div style={{position: 'absolute', left: 72, top: 1430, fontFamily: font.display, fontSize: 150, lineHeight: 0.92, letterSpacing: '-0.055em', whiteSpace: 'nowrap'}}>
            {['Conçu à votre', 'mesure.'].map((t, i) => {
              const e = P(f, B(2) + 2 + i * 5, 22, OUT);
              return (
                <div key={t} style={{height: 138, overflow: 'hidden', paddingBottom: 34, marginBottom: -34, boxSizing: 'content-box'}}>
                  <HBlur x={(1 - e) * 50} style={{transform: `translate(${(1 - e) * -200}px, ${(1 - e) * 112}%)`, opacity: clamp(e * 2.4), fontWeight: L(200, 700, e), color: i ? color.lavender : '#fff'}}>{t}</HBlur>
                </div>
              );
            })}
          </div>
        </HBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

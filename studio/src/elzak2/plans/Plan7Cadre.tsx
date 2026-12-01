import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, L, OUT, P, VioletBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';
import {RECT} from './Plan6Mesure';
import {AssistantUI, AutoUI, CrmUI, Pill, SiteUI} from './ui';

/**
 * PLAN 7 — Un cadre, quatre outils (T24–T28). Match-cut : le cadre mesuré au plan 6 se remplit, puis se déforme
 * en site, CRM, automatisation, assistant (un par temps). Les pilules du haut indiquent l'outil actif.
 */
const B = (k: number) => k * BEAT; // k = 0 ↔ T24
const TOOLS = ['Un site', 'Un CRM', 'Une automatisation', 'Un assistant'] as const;
const HEIGHTS = [900, 1010, 830, 940];
const outX = (f: number) => -1800 * P(f, B(3) + 7, 9, IN);

export const Plan7Cadre: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const cur = clamp(Math.floor((f + 0) / BEAT), 0, 3);
  const rr = RECT;
  // hauteur interpolée entre les outils
  const hAt = () => {
    let h = HEIGHTS[0];
    for (let k = 1; k < 4; k++) h = L(h, HEIGHTS[k], P(f, B(k), 14, [0.22, 1, 0.3, 1]));
    return h;
  };
  const h = f < 10 ? rr.h : hAt();
  const hFirst = L(rr.h, HEIGHTS[0], P(f, 0, 14));
  const H = f < B(1) ? hFirst : h;
  const fill = P(f, 0, 14, OUT); // le cadre se remplit
  const x0 = outX(f);
  const bx = speed(outX, f) * 0.55;
  const sk = [1, 2, 3].map((k) => shake(f, B(k), 5)).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  const pillStyle = (i: number) => {
    const active = i === cur;
    return {bg: active ? '#fff' : 'rgba(255,255,255,0.12)', fg: active ? color.ink : '#fff'};
  };
  const content = (k: number) => {
    const local = f - B(k);
    // fondu sans collision : le contenu sortant s'efface vite (courbe OUT) et le suivant n'entre qu'une fois la sortie terminée (B+3)
    const inP = k === 0 ? P(f, 6, 14, OUT) : P(f, B(k) + 3, 12, OUT);
    const outP = k < 3 ? P(f, B(k + 1), 3, OUT) : 0;
    const vis = k === cur || (k === cur - 1 && outP < 1);
    if (!vis) return null;
    const node = [<SiteUI key="s" />, <CrmUI key="c" />, <AutoUI key="a" lines={P(f, B(2) + 4, 24, [0.4, 0, 0.2, 1])} />, <AssistantUI key="as" />][k];
    return (
      <div key={k} style={{position: 'absolute', left: 48, right: 48, top: 48, bottom: 48, opacity: clamp(inP * 2) * (1 - outP), transform: `translateY(${(1 - inP) * 70 - outP * 50}px)`, filter: `blur(${(1 - inP) * 8 + outP * 8}px)`}}>
        {node}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <VioletBg />
      <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px)`}}>
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
          {/* pilules */}
          <div style={{position: 'absolute', left: 72, top: 188, width: 936}}>
            {[[0, 1], [2, 3]].map((row, ri) => (
              <div key={ri} style={{display: 'flex', gap: 18, marginBottom: 18}}>
                {row.map((i) => {
                  const st = pillStyle(i);
                  const e = P(f, 2 + i * 3, 12, OUT);
                  return (
                    <div key={i} style={{opacity: clamp(e * 2), transform: `translateY(${(1 - e) * 20}px)`}}>
                      <Pill bg={st.bg} fg={st.fg} size={36} style={{border: '2px solid rgba(255,255,255,0.22)', transition: 'none'}}>{TOOLS[i]}</Pill>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {/* cadre */}
          <div style={{position: 'absolute', left: rr.x, top: rr.y, width: rr.w, height: H, borderRadius: rr.r, background: `rgba(255,255,255,${fill})`, border: fill < 1 ? '4px solid rgba(255,255,255,0.8)' : '4px solid transparent', boxShadow: fill > 0.5 ? '0 60px 100px -40px rgba(6,5,11,0.65)' : 'none', overflow: 'hidden'}}>
            {[0, 1, 2, 3].map((k) => content(k))}
          </div>
          <div style={{position: 'absolute', left: 72, top: 1700, opacity: P(f, 16, 12), fontFamily: font.sans, fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', textTransform: 'uppercase', color: color.glowLight}}>Démonstration illustrative · données fictives</div>
        </HBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

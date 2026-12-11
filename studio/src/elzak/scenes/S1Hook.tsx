import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Title} from '../components/Base';
import {NavPill} from '../components/Brand';
import {UICard} from '../components/Cards';
import {color, ease, shadow} from '../theme';
import {bez, lerp, prog} from '../motion';

/** Scène 1 — HOOK : le point signal tombe, « Les tâches s'accumulent. », des papiers s'empilent. */
const PAPERS = Array.from({length: 11}).map((_, i) => ({
  x: 90 + ((i * 197) % 700),
  y: 1380 + ((i * 83) % 260),
  rot: ((i * 37) % 24) - 12,
  w: 360 + ((i * 53) % 120),
  h: 300 + ((i * 41) % 90),
  delay: 40 + i * 5,
}));

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = lerp(1, 1.035, prog(f, 0, 124, ease.inOut));
  return (
    <AbsoluteFill>
      <Backdrop mode="violet" />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 50%'}}>
        <NavPill mode="violet" start={8} />
        <Title mode="violet" lines={[{text: 'Les tâches'}, {text: 's’accumulent.', tone: 'fg2', delay: 14}]} start={34} size={152} y={840} />
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          {PAPERS.map((p, i) => {
            const e = prog(f, p.delay, 26, [0.22, 1, 0.36, 1]);
            return (
              <div key={i} style={{position: 'absolute', left: p.x, top: p.y, opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 420}px) rotate(${p.rot * e}deg) rotateX(${(1 - e) * 30}deg)`, filter: `blur(${(1 - e) * 10}px)`}}>
                <UICard w={p.w} h={p.h} r={36} style={{boxShadow: shadow.cardDark, opacity: 0.94}}>
                  <div style={{height: 14, width: '48%', borderRadius: 7, background: '#CFCEDA'}} />
                  <div style={{height: 12, width: '82%', borderRadius: 6, background: '#E3E2EC', marginTop: 20}} />
                  <div style={{height: 12, width: '66%', borderRadius: 6, background: '#E3E2EC', marginTop: 14}} />
                  <div style={{height: 12, width: '74%', borderRadius: 6, background: i % 3 === 0 ? color.signal : '#E3E2EC', marginTop: 14, opacity: i % 3 === 0 ? 0.8 : 1}} />
                </UICard>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

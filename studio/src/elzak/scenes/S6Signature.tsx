import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Label, Title} from '../components/Base';
import {Wordmark} from '../components/Brand';
import {Mascot} from '../components/Mascot';
import {color, copy, font} from '../theme';
import {LOCKUP} from '../layout';
import {lerp, prog} from '../motion';

/** Scène 6 — SIGNATURE : propriété (code, données, accès), le point devient l'antenne, lockup ELZAK. */
export const S6Signature: React.FC = () => {
  const f = useCurrentFrame();
  const m = prog(f, 78, 28);
  const w = prog(f, 90, 30);
  const cam = lerp(1, 1.03, prog(f, 80, 94, [0.3, 0, 0.7, 1]));
  const blink = ((f - 130) % 90) >= 0 && ((f - 130) % 90) < 6 && f > 130 ? 0.12 : 1;
  return (
    <AbsoluteFill>
      <Backdrop mode="violet" />
      <Title mode="violet" lines={[{text: 'Votre code.', delay: 0}, {text: 'Vos données.', delay: 4}, {text: 'Vos accès.', delay: 8}, {text: 'À vous.', tone: 'fg2', delay: 16}]} start={8} size={128} y={330} exitAt={66} />
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        <div style={{position: 'absolute', left: LOCKUP.left, top: LOCKUP.top, opacity: m, transform: `translateY(${(1 - m) * 24}px) scale(${lerp(0.92, 1, m)})`, filter: `blur(${(1 - m) * 10}px)`}}>
          <Mascot width={LOCKUP.w} id="s6" antenna={f >= 84 ? 1 : 0} blink={blink} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: LOCKUP.top + LOCKUP.w * 1.125 + 56, textAlign: 'center', opacity: w, filter: `blur(${(1 - w) * 12}px)`}}>
          <Wordmark size={112} tracking={lerp(-0.02, 0.08, w)} />
        </div>
        <Label mode="violet" start={108} y={LOCKUP.top + LOCKUP.w * 1.125 + 56 + 150} align="center" x={0} width={1080} style={{fontSize: 28}}>Studio numérique · {copy.place}</Label>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

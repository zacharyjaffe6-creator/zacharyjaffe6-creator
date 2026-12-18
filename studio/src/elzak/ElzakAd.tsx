import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FontLoader} from './components/Base';
import {SignalDot, dotAt} from './components/SignalDot';
import {SCENE, TR} from './layout';
import {S1Hook} from './scenes/S1Hook';
import {S2Problem} from './scenes/S2Problem';
import {S3Understand} from './scenes/S3Understand';
import {S4Tools} from './scenes/S4Tools';
import {S5Control} from './scenes/S5Control';
import {S6Signature} from './scenes/S6Signature';
import {ease} from './theme';
import {prog} from './motion';

type In = 'none' | 'disk' | 'whip';
/** Habillage d'une scène : entrée par disque de bascule (centré sur le point signal) ou balayage ; sortie par balayage si la suivante entre ainsi. */
const SceneShell: React.FC<{start: number; end: number; inType: In; outWhipAt?: number; children: React.ReactNode}> = ({start, end, inType, outWhipAt, children}) => {
  const lf = useCurrentFrame();
  const gf = start + lf;
  const inP = prog(lf, 0, TR, ease.inOut);
  const o = dotAt(start);
  const outP = outWhipAt === undefined ? 0 : prog(gf, outWhipAt, TR, ease.inOut);
  let style: React.CSSProperties = {};
  if (inType === 'disk') style = {clipPath: `circle(${inP * 2700}px at ${o.x}px ${o.y}px)`};
  if (inType === 'whip') style = {transform: `translateX(${(1 - inP) * 560}px)`, filter: `blur(${(1 - inP) * 16}px)`, opacity: Math.min(1, inP * 3)};
  if (outP > 0) style = {...style, transform: `translateX(${-outP * 420}px)`, filter: `blur(${outP * 16}px)`, opacity: 1 - outP * 0.6};
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const ElzakAd: React.FC = () => (
  <AbsoluteFill style={{background: '#06050B'}}>
    <FontLoader />
    <Sequence from={SCENE.s2.start + TR} durationInFrames={SCENE.s3.end - SCENE.s2.start - TR} layout="none"><AbsoluteFill style={{background: '#F5F5F8'}} /></Sequence>
    {([
      [SCENE.s1, S1Hook, 'none', undefined],
      [SCENE.s2, S2Problem, 'disk', SCENE.s3.start],
      [SCENE.s3, S3Understand, 'whip', undefined],
      [SCENE.s4, S4Tools, 'disk', undefined],
      [SCENE.s5, S5Control, 'disk', undefined],
      [SCENE.s6, S6Signature, 'disk', undefined],
    ] as const).map(([sc, C, inType, outWhipAt], i) => (
      <Sequence key={i} from={sc.start} durationInFrames={sc.end - sc.start} layout="none">
        <SceneShell start={sc.start} end={sc.end} inType={inType as In} outWhipAt={outWhipAt as number | undefined}><C /></SceneShell>
      </Sequence>
    ))}
    <SignalDot />
    <Audio src={staticFile('elzak/audio/elzak-sound.wav')} />
  </AbsoluteFill>
);

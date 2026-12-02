import React, {useEffect, useId, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {color, ease, font} from '../elzak/theme';
import {bez} from '../elzak/motion';

export {ease, color, font};
export type Bez = readonly number[];

/** progression 0→1 (courbe ELZAK par défaut) */
export const P = (f: number, start: number, dur: number, e: Bez = ease.elzak) =>
  interpolate(f, [start, start + dur], [0, 1], {easing: bez(e), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const L = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** courbes de plans : entrée vive, sortie qui accélère */
export const OUT: Bez = [0.16, 1, 0.3, 1];
export const IN: Bez = [0.7, 0, 0.84, 0];
export const INOUT: Bez = [0.76, 0, 0.24, 1];

/** Charge Hanken Grotesk (variable 100–900) + Inter et ne rend rien tant que ce n'est pas prêt. */
export const Fonts: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('elzak2-fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const faces = [
      new FontFace('Hanken Grotesk', `url(${staticFile(font.files.display)})`, {weight: '100 900'}),
      new FontFace('Inter', `url(${staticFile(font.files.sans)})`, {weight: '100 900'}),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((l) => l.forEach((f) => (document as any).fonts.add(f)))
      .catch(() => undefined)
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready ? <>{children}</> : null;
};

/** Flou de mouvement directionnel réel (écart-type horizontal ≠ vertical) appliqué à un élément positionné. */
export const HBlur: React.FC<{x: number; y?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y = 0, style, children}) => {
  const id = 'hb' + useId().replace(/[^a-zA-Z0-9]/g, '');
  if (x < 0.4 && y < 0.4) return <div style={style}>{children}</div>;
  return (
    <>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={id} x="-70%" y="-40%" width="240%" height="180%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${x} ${y}`} />
        </filter>
      </svg>
      <div style={{...style, filter: `url(#${id})`}}>{children}</div>
    </>
  );
};

/** vitesse (px/image) d'un mouvement défini par fonction du temps : sert à régler le flou de mouvement. */
export const speed = (pos: (f: number) => number, f: number) => Math.abs(pos(f) - pos(f - 1));

/** Fond papier avec grain fin (pas de plat numérique stérile). */
export const Grain: React.FC<{opacity?: number; blend?: React.CSSProperties['mixBlendMode']}> = ({opacity = 0.06, blend = 'multiply'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('elzak/fx/noise.png')})`, backgroundSize: '256px 256px', backgroundPosition: `${(f * 53) % 256}px ${(f * 97) % 256}px`, opacity, mixBlendMode: blend, pointerEvents: 'none'}} />
  );
};
export const PaperBg: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(70% 45% at 50% 0%, #FDFDFF 0%, #FDFDFF00 100%), ${color.paper}`}}>
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

/** Chrome éditorial constant : index de plan à gauche, wordmark micro à droite. */
export const Chrome: React.FC<{index: string; label?: string; tone?: 'ink' | 'light'; start?: number}> = ({index, label, tone = 'ink', start = 10}) => {
  const f = useCurrentFrame();
  const o = P(f, start, 10);
  const c = tone === 'ink' ? color.mute : color.glowLight;
  const w = tone === 'ink' ? color.text : '#fff';
  return (
    <>
      <div style={{position: 'absolute', left: 56, top: 104, opacity: o, fontFamily: font.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.14em', textTransform: 'uppercase', color: c}}>
        {index}{label ? ` — ${label}` : ''}
      </div>
      <div style={{position: 'absolute', right: 56, top: 100, opacity: o, fontFamily: font.display, fontWeight: 600, fontSize: 28, letterSpacing: '0.08em', color: w}}>ELZAK</div>
    </>
  );
};

/** Secousse d'impact : oscillation amortie (pas d'alternance mécanique). Renvoie [dx, dy] en px à l'image f pour un impact en `land`. */
export const shake = (f: number, land: number, amp = 9): [number, number] => {
  const k = f - land;
  if (k < 0 || k > 9) return [0, 0];
  const a = amp * Math.exp(-k / 2.4);
  return [a * Math.cos(k * 2.3), a * Math.sin(k * 3.1 + 1)];
};

import {gradient} from '../elzak/theme';
/** Fond violet ELZAK : dégradé profond + flare + glow + grain (jamais plat). */
export const VioletBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: gradient.violetBody}}>
      <AbsoluteFill style={{background: gradient.violetFlare, transform: `translate(${Math.sin(f / 40) * 30}px, ${Math.cos(f / 52) * 24}px) scale(1.5)`, transformOrigin: '0 0'}} />
      <AbsoluteFill style={{background: gradient.violetGlow, opacity: 0.5}} />
      <Grain opacity={0.07} blend="overlay" />
    </AbsoluteFill>
  );
};

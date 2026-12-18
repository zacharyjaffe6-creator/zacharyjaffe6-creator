import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {color, font, gradient, grain, mode as modes, radius, space, type, ThemeMode} from '../theme';
import {breathe, prog} from '../motion';

/** Charge Hanken Grotesk + Inter depuis public/elzak/fonts (attend avant de rendre). */
export const FontLoader: React.FC = () => {
  const [handle] = useState(() => delayRender('elzak-fonts'));
  useEffect(() => {
    const faces = [
      new FontFace('Hanken Grotesk', `url(${staticFile(font.files.display)})`, {weight: '100 900'}),
      new FontFace('Inter', `url(${staticFile(font.files.sans)})`, {weight: '100 900'}),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((l) => l.forEach((f) => (document as any).fonts.add(f)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return null;
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = grain.opacity}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('elzak/fx/noise.png')})`,
        backgroundSize: '256px 256px',
        backgroundPosition: `${(f * 53) % 256}px ${(f * 97) % 256}px`,
        opacity,
        mixBlendMode: 'overlay',
        
        pointerEvents: 'none',
      }}
    />
  );
};

/** Fond d'une scène : violet profond (flare + glow + grain) ou papier. */
export const Backdrop: React.FC<{mode: ThemeMode}> = ({mode}) => {
  const f = useCurrentFrame();
  if (mode === 'paper') return <AbsoluteFill style={{background: gradient.paperBody}} />;
  return (
    <AbsoluteFill style={{background: gradient.violetBody}}>
      <AbsoluteFill style={{background: gradient.violetFlare, transform: `translate(${breathe(f, 40, 240)}px, ${breathe(f, 30, 300, 1)}px) scale(1.5)`, transformOrigin: '0% 0%'}} />
      <AbsoluteFill style={{background: gradient.violetGlow, opacity: 0.5 + breathe(f, 0.06, 200)}} />
      <Grain />
    </AbsoluteFill>
  );
};

export type Line = {text: string; tone?: 'fg' | 'fg2'; delay?: number};

/**
 * Titre ELZAK : lignes masquées qui montent, flou 14→0, décalage, deux temps (fg puis fg2).
 * `exitAt` : image locale où le titre sort (plus rapide que l'entrée).
 */
export const Title: React.FC<{
  lines: Line[];
  start: number;
  size?: number;
  mode: ThemeMode;
  exitAt?: number;
  x?: number;
  y?: number;
  width?: number;
  align?: 'left' | 'center';
}> = ({lines, start, size = type.hero, mode, exitAt, x = space.safeX, y = space.safeTop + 40, width = 1080 - space.safeX * 2, align = 'left'}) => {
  const f = useCurrentFrame();
  const c = modes[mode];
  return (
    <div style={{position: 'absolute', left: x, top: y, width, textAlign: align, fontFamily: font.display, fontWeight: font.weight.display, letterSpacing: `${font.tracking.display}em`, fontSize: size, lineHeight: font.lineHeight.display}}>
      {lines.map((l, i) => {
        const d = start + (l.delay ?? i * 6);
        const p = prog(f, d, 24);
        const q = exitAt === undefined ? 0 : prog(f, exitAt + i * 2, 10, [0.55, 0, 1, 0.45]);
        const ty = (1 - p) * 112 - q * 70;
        const blur = (1 - p) * 14 + q * 14;
        return (
          <div key={i} style={{overflow: 'hidden', paddingBottom: '0.16em', marginBottom: '-0.16em', paddingTop: '0.04em', marginTop: '-0.04em'}}>
            <div style={{transform: `translateY(${ty}%)`, filter: `blur(${blur}px)`, opacity: Math.min(1, p * 2.2) * (1 - q), color: l.tone === 'fg2' ? c.fg2 : c.fg, whiteSpace: 'nowrap'}}>{l.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Micro-label MAJUSCULES espacé (« 01 / 03 », « PROTOTYPE · DONNÉES FICTIVES »). */
export const Label: React.FC<{children: React.ReactNode; mode: ThemeMode; start?: number; x?: number; y?: number; style?: React.CSSProperties; align?: 'left' | 'center'; width?: number}> = ({children, mode, start = 0, x = space.safeX, y = 200, style, align = 'left', width}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, 18);
  return (
    <div style={{position: 'absolute', left: x, top: y, width, textAlign: align, fontFamily: font.sans, fontWeight: font.weight.label, fontSize: type.micro, letterSpacing: `${font.tracking.label}em`, textTransform: 'uppercase', color: modes[mode].micro, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, ...style}}>
      {children}
    </div>
  );
};

export const Pill: React.FC<{children: React.ReactNode; bg?: string; fg?: string; size?: number; style?: React.CSSProperties; border?: string}> = ({children, bg = color.white, fg = color.text, size = 26, style, border}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.32}px ${size * 0.8}px`, borderRadius: radius.pill, background: bg, color: fg, fontFamily: font.sans, fontWeight: 600, fontSize: size, letterSpacing: '-0.005em', whiteSpace: 'nowrap', border, ...style}}>{children}</div>
);

import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {color, copy, font, shadow, ThemeMode} from '../theme';
import {prog} from '../motion';

/** Wordmark : Hanken Grotesk 600, majuscules, interlettrage animable (+0,08 em au repos). */
export const Wordmark: React.FC<{size: number; tracking?: number; fg?: string; style?: React.CSSProperties}> = ({size, tracking = font.tracking.wordmark, fg = color.white, style}) => (
  <span style={{fontFamily: font.display, fontWeight: font.weight.wordmark, fontSize: size, letterSpacing: `${tracking}em`, color: fg, textTransform: 'uppercase', lineHeight: 1, ...style}}>{copy.brand}</span>
);

/** Lockup horizontal officiel : mascotte (1,42 × corps du mot) + espace 0,36 × hauteur mascotte + mot. */
export const LockupH: React.FC<{wordSize: number; fg?: string}> = ({wordSize, fg}) => {
  const mark = wordSize * 1.42;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: mark * 0.36}}>
      <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: mark, height: mark}} />
      <Wordmark size={wordSize} fg={fg} />
    </div>
  );
};

/** Pilule de navigation flottante (comme sur elzak.ch) : présente dans toutes les scènes, ELZAK reconnaissable partout. */
export const NavPill: React.FC<{mode: ThemeMode; start?: number}> = ({mode, start = 4}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, 22);
  const dark = mode === 'violet';
  return (
    <div style={{position: 'absolute', top: 92, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -24}px)`}}>
      <div style={{padding: '0 40px', height: 84, borderRadius: 999, display: 'flex', alignItems: 'center', background: dark ? 'rgba(22,10,72,0.55)' : 'rgba(250,250,252,0.92)', border: `2px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(10,10,16,0.06)'}`, boxShadow: shadow.pill}}>
        <LockupH wordSize={30} fg={dark ? color.white : color.text} />
      </div>
    </div>
  );
};

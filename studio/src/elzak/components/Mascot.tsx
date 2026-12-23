import React from 'react';
import {color} from '../theme';

/**
 * Mascotte ELZAK — géométrie strictement identique au SVG officiel (public/elzak/logo/elzak-mascot.svg),
 * réécrite en JSX uniquement pour animer clignement / réflexion / antenne. Ne pas modifier les formes.
 */
export const Mascot: React.FC<{
  width: number;
  id?: string;
  blink?: number; // 1 = yeux ouverts, 0.12 = clignement
  think?: number; // 0..1 : glow magenta
  antenna?: number; // 0..1 : visibilité du point d'antenne
  hop?: number; // translation verticale en % de la hauteur
  style?: React.CSSProperties;
}> = ({width, id = 'm', blink = 1, think = 0, antenna = 1, hop = 0, style}) => {
  const m = color.mascot;
  const h = (width * 360) / 320;
  return (
    <svg width={width} height={h} viewBox="0 0 320 360" fill="none" style={{overflow: 'visible', transform: `translateY(${-hop * h}px)`, ...style}}>
      <defs>
        <linearGradient id={`${id}L`} gradientUnits="userSpaceOnUse" x1="20" y1="130" x2="80" y2="210"><stop stopColor={m.navyDeep} /><stop offset="1" stopColor={m.navy} /></linearGradient>
        <linearGradient id={`${id}R`} gradientUnits="userSpaceOnUse" x1="240" y1="130" x2="300" y2="210"><stop stopColor={m.blueLight} /><stop offset="1" stopColor={m.blueDark} /></linearGradient>
        <linearGradient id={`${id}G`} gradientUnits="userSpaceOnUse" x1="145" y1="12" x2="180" y2="70"><stop stopColor={m.magentaLight} /><stop offset="1" stopColor={m.magenta} /></linearGradient>
        <filter id={`${id}S`} x="-45%" y="-45%" width="190%" height="190%"><feDropShadow dx="0" dy="22" stdDeviation="20" floodColor={m.navy} floodOpacity=".22" /></filter>
      </defs>
      <ellipse cx="160" cy="332" rx="76" ry="9" fill={m.navy} opacity=".12" />
      <g filter={`url(#${id}S)`}>
        <rect x="18" y="132" width="58" height="76" rx="29" fill={`url(#${id}L)`} />
        <rect x="244" y="132" width="58" height="76" rx="29" fill={`url(#${id}R)`} />
      </g>
      <rect x="258" y="150" width="11" height="28" rx="5.5" fill="#fff" opacity=".3" />
      <g opacity={antenna}>
        <path d="M160 66V30" stroke={`url(#${id}G)`} strokeWidth="13" strokeLinecap="round" />
        <circle cx="160" cy="20" r="15.5" fill={`url(#${id}G)`} style={{filter: think > 0 ? `drop-shadow(0 0 ${14 * think}px #f0a6f7) brightness(${1 + 0.25 * think})` : undefined, transformOrigin: '160px 20px', transform: `scale(${1 + 0.12 * think})`}} />
      </g>
      <path d="M47 172C47 99 94 66 160 66s113 33 113 106" stroke={m.navy} strokeWidth="15" strokeLinecap="round" />
      <path d="M140 234c-30 25-48 40-50 76M180 234c30 25 48 40 50 76" stroke={m.navy} strokeWidth="15.5" strokeLinecap="round" />
      <g filter={`url(#${id}S)`}>
        <rect x="70" y="86" width="180" height="162" rx="66" fill="#fff" stroke={m.navy} strokeWidth="15.5" />
      </g>
      <circle cx="125" cy="167" r="17" fill={m.eye} style={{transformOrigin: '125px 167px', transform: `scaleY(${blink})`}} />
      <circle cx="195" cy="167" r="17" fill={m.eye} style={{transformOrigin: '195px 167px', transform: `scaleY(${blink})`}} />
    </svg>
  );
};

/** Position du centre du point d'antenne (px) pour une mascotte de largeur `width` dont le coin haut-gauche est (left, top). */
export const antennaPos = (left: number, top: number, width: number) => {
  const s = width / 320;
  return {x: left + 160 * s, y: top + 20 * s, d: 31 * s};
};

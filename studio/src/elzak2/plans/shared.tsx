import React from 'react';
import {color} from '../fx';

/** Jeu d'icônes ELZAK : filaires 3,5 px, coins arrondis, un seul détail magenta par icône. */
const S = {stroke: '#fff', strokeWidth: 3.5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export const IconInbox: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path {...S} d="M9 38 L17 14 H47 L55 38 V52 H9 Z M9 38 H24 L28 44 H36 L40 38 H55" />
    <circle cx="47" cy="14" r="6.5" fill={color.signal} />
  </svg>
);
export const IconFiles: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <g {...S}>
      <rect x="10" y="14" width="26" height="34" rx="4" transform="rotate(-12 23 31)" />
      <rect x="26" y="18" width="26" height="34" rx="4" transform="rotate(9 39 35)" />
      <path d="M33 26 H44 M33 33 H44" transform="rotate(9 39 35)" />
    </g>
  </svg>
);
export const IconPlug: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <g {...S}>
      <path d="M4 32 H17 M17 21 V43 M17 21 H25 M17 43 H25" />
      <path d="M60 32 H47 M47 21 V43 M47 21 H39 M47 43 H39" />
    </g>
    <path d="M31 26 L33 32 L31 38" stroke={color.signal} strokeWidth={3} fill="none" strokeLinecap="round" />
  </svg>
);

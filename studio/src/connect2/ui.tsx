import React from 'react';
import {AbsoluteFill} from 'remotion';

// Connect V2 — monde « nuit d'atelier » : fond presque noir, grain léger, un seul accent (violet ELZAK).
export const C = {
  fond: '#07070A',
  surface: '#111116',
  surface2: '#17171D',
  ligne: '#26262E',
  ligne2: '#33333C',
  blanc: '#F4F4F6',
  gris: '#A3A3AE',
  gris2: '#6E6E79',
  violet: '#5B4BF0',
  violetClair: '#8C80FF',
};
export const DISPLAY = "'Hanken Grotesk', 'Inter', sans-serif";
export const SANS = "'Inter', sans-serif";

/** Fond : noir profond, une seule lumière qui vient d'en haut, grain fixe très léger. */
export const Fond: React.FC<{lumiere?: number}> = ({lumiere = 1}) => (
  <AbsoluteFill style={{background: C.fond}}>
    <AbsoluteFill
      style={{
        opacity: lumiere,
        background: 'radial-gradient(70% 38% at 50% -4%, rgba(120,110,190,0.16) 0%, rgba(40,38,60,0.06) 50%, rgba(0,0,0,0) 100%)',
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
    <svg width="100%" height="100%">
      <filter id="grainV2">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grainV2)" />
    </svg>
  </AbsoluteFill>
);

/** Logo robot ELZAK en version monochrome (traits blancs, yeux évidés). */
export const RobotMono: React.FC<{size: number; color?: string}> = ({size, color = C.blanc}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={color} />
    <rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={color} />
    <path d="M32 13V6" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="32" cy="4" r="3.1" fill={color} />
    <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={color} strokeWidth="3" strokeLinecap="round" />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={color} strokeWidth="3.1" strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill={C.fond} stroke={color} strokeWidth="3.1" />
    <circle cx="25" cy="33" r="3.4" fill={color} />
    <circle cx="39" cy="33" r="3.4" fill={color} />
  </svg>
);

/** Signature : robot + ELZAK. */
export const Signature: React.FC<{taille?: number}> = ({taille = 64}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: taille * 0.28}}>
    <RobotMono size={taille} />
    <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: taille * 0.62, color: C.blanc, letterSpacing: taille * 0.04}}>ELZAK</span>
  </div>
);

/** Icônes au trait (24×24), une seule couleur. */
const ICONES: Record<string, React.ReactNode> = {
  tableur: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  agenda: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
    </>
  ),
  devis: (
    <>
      <path d="M6.5 3.5h8l4 4v13h-12z" />
      <path d="M14.5 3.5v4h4M9.5 12h6M9.5 16h4" />
    </>
  ),
  facture: (
    <>
      <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
      <path d="M9 9h6M9 13h6" />
    </>
  ),
  notes: (
    <>
      <path d="M5.5 4.5h13v15h-13z" />
      <path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" />
    </>
  ),
  clients: (
    <>
      <circle cx="9" cy="9" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.4c1.5.7 2.6 2.2 3 4.6" />
    </>
  ),
  planning: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M7.5 13.5h3M13.5 13.5h3M7.5 16.5h3" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  cloche: (
    <>
      <path d="M6.5 16.5v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
};
export const Icone: React.FC<{nom: string; size: number; color?: string; trait?: number}> = ({nom, size, color = C.blanc, trait = 1.7}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round">
    {ICONES[nom]}
  </svg>
);

/** Pointeur soigné : flèche blanche, contour sombre, ombre douce. */
export const Pointeur: React.FC<{size?: number}> = ({size = 64}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 20 26" style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.55))'}}>
    <path d="M2 1.5v19.5l5.2-4.6 3.3 7.4 3.4-1.5-3.3-7.2h7z" fill="#FFFFFF" stroke="#0B0B10" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

/** Fenêtre d'outil générique (chaos) : surface sombre, barre de titre, contenu. */
export const FenetreOutil: React.FC<{
  icone: string;
  titre: string;
  badge?: string;
  w?: number;
  h?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({icone, titre, badge, w = 640, h = 440, children, style}) => (
  <div
    style={{
      position: 'absolute',
      width: w,
      height: h,
      borderRadius: 28,
      background: `linear-gradient(180deg, ${C.surface2} 0%, ${C.surface} 100%)`,
      border: `1.5px solid ${C.ligne2}`,
      boxShadow: '0 40px 90px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div style={{height: 84, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px', borderBottom: `1.5px solid ${C.ligne}`}}>
      <Icone nom={icone} size={38} color={C.gris} />
      <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: C.blanc}}>{titre}</span>
      <div style={{flex: 1}} />
      {badge && (
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 28,
            color: C.fond,
            background: C.blanc,
            borderRadius: 999,
            padding: '4px 16px',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {badge}
        </span>
      )}
    </div>
    <div style={{padding: '22px 28px'}}>{children}</div>
  </div>
);

/** Ligne de contenu d'une fenêtre outil ; `keller` souligne le client recopié. */
export const LigneOutil: React.FC<{gauche: string; droite?: string; keller?: boolean}> = ({gauche, droite, keller}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 66, borderBottom: `1px solid ${C.ligne}`}}>
    <span
      style={{
        fontFamily: SANS,
        fontSize: 31,
        fontWeight: 500,
        color: keller ? C.blanc : C.gris,
        ...(keller ? {boxShadow: `inset 0 -6px 0 ${C.violet}`, padding: '0 4px'} : {}),
      }}
    >
      {gauche}
    </span>
    {droite && <span style={{fontFamily: SANS, fontSize: 28, color: C.gris2}}>{droite}</span>}
  </div>
);

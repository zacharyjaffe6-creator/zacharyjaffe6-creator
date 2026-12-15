import React from 'react';
import {C, DISPLAY, SANS, RobotMono} from '../connect2/ui';

// « Choisis ton outil » — pièces propres à ce film (le monde reprend celui de Connect V2 : noir, grain, accent violet).
export {C, DISPLAY, SANS};

const PATHS: Record<string, React.ReactNode> = {
  site: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z" />
    </>
  ),
  logiciel: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.2" />
      <path d="M3.5 8.5h17M10 12l-2.5 2.5L10 17M14 12l2.5 2.5L14 17" />
    </>
  ),
  crm: (
    <>
      <circle cx="9" cy="9" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.4c1.5.7 2.6 2.2 3 4.6" />
    </>
  ),
  auto: <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z" />,
  ia: (
    <>
      <path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z" />
      <path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  facture: (
    <>
      <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
      <path d="M9 9h6M9 13h6" />
    </>
  ),
  planning: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4M7.5 13.5h3M13.5 13.5h3M7.5 16.5h3" />
    </>
  ),
  devis: (
    <>
      <path d="M6.5 3.5h8l4 4v13h-12z" />
      <path d="M14.5 3.5v4h4M9.5 12h6M9.5 16h4" />
    </>
  ),
  loupe: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};

export const Ic: React.FC<{n: string; s: number; c?: string; w?: number}> = ({n, s, c = C.blanc, w = 1.7}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {PATHS[n]}
  </svg>
);

/** Tuile d'icône métier : verre sombre, trait clair. */
export const Tuile: React.FC<{n: string; s?: number; style?: React.CSSProperties}> = ({n, s = 128, style}) => (
  <div
    style={{
      position: 'absolute',
      width: s,
      height: s,
      borderRadius: s * 0.28,
      background: 'linear-gradient(160deg, #1D1D25 0%, #121218 100%)',
      border: `1.5px solid ${C.ligne2}`,
      boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
      display: 'grid',
      placeItems: 'center',
      ...style,
    }}
  >
    <Ic n={n} s={s * 0.46} c="#E6E6EC" w={1.6} />
  </div>
);

/** Logo ELZAK : tuile sombre + robot monochrome (antenne violette quand allumée) + nom. */
export const Logo: React.FC<{tuile?: number; nom?: number; allume?: number; style?: React.CSSProperties}> = ({tuile = 170, nom = 150, allume = 1, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: tuile * 0.22, ...style}}>
    <div
      style={{
        width: tuile,
        height: tuile,
        borderRadius: tuile * 0.27,
        background: 'linear-gradient(160deg, #1E1E27 0%, #101015 100%)',
        border: `1.5px solid ${C.ligne2}`,
        boxShadow: `0 40px 80px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.09), 0 0 ${60 * allume}px rgba(91,75,240,${0.22 * allume})`,
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
      }}
    >
      <RobotMono size={tuile * 0.66} />
      {/* antenne allumée */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: tuile * 0.17 + tuile * 0.66 * (4 / 64) - tuile * 0.66 * (3.3 / 64),
          width: tuile * 0.66 * (6.6 / 64),
          height: tuile * 0.66 * (6.6 / 64),
          marginLeft: -(tuile * 0.66 * (3.3 / 64)),
          borderRadius: '50%',
          background: C.violet,
          opacity: allume,
          boxShadow: `0 0 ${tuile * 0.12}px ${C.violet}`,
        }}
      />
    </div>
    {nom > 0 && (
      <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: nom, letterSpacing: nom * 0.02, color: C.blanc, lineHeight: 1}}>ELZAK</span>
    )}
  </div>
);

/** Carte de Suisse romande stylisée (projection simple lon/lat → px). Lieux réels, tracés simplifiés. */
export const projette = (lon: number, lat: number, k = 620, lon0 = 5.95, lat0 = 47.12) => [(lon - lon0) * k, (lat0 - lat) * k * 1.45] as const;
const pts = (l: [number, number][]) => l.map(([a, b]) => projette(a, b).join(',')).join(' ');
export const LEMAN: [number, number][] = [
  [6.15, 46.205], [6.24, 46.3], [6.33, 46.37], [6.48, 46.385], [6.59, 46.4], [6.8, 46.39], [6.86, 46.39], [6.93, 46.4], [6.91, 46.43],
  [6.84, 46.46], [6.68, 46.5], [6.63, 46.51], [6.5, 46.51], [6.34, 46.46], [6.24, 46.38], [6.19, 46.32], [6.15, 46.215],
];
export const NEUCHATEL: [number, number][] = [
  [6.64, 46.78], [6.68, 46.82], [6.8, 46.9], [6.93, 46.99], [6.99, 47.01], [7.03, 46.97], [6.92, 46.9], [6.85, 46.85], [6.72, 46.79], [6.64, 46.775],
];
export const RHONE: [number, number][] = [
  [6.92, 46.39], [6.97, 46.32], [7.0, 46.22], [7.07, 46.11], [7.13, 46.13], [7.22, 46.17], [7.36, 46.23], [7.53, 46.29], [7.63, 46.31], [7.85, 46.33],
];
export const ROUTE: [number, number][] = [
  [6.14, 46.2], [6.24, 46.39], [6.34, 46.47], [6.5, 46.52], [6.63, 46.525], [6.84, 46.47], [6.91, 46.435], [6.97, 46.32], [7.0, 46.22],
  [7.07, 46.1], [7.22, 46.17], [7.36, 46.23],
];
export const VILLES: {n: string; lon: number; lat: number}[] = [
  {n: 'Genève', lon: 6.14, lat: 46.2},
  {n: 'Lausanne', lon: 6.63, lat: 46.52},
  {n: 'Montreux', lon: 6.91, lat: 46.43},
  {n: 'Martigny', lon: 7.07, lat: 46.1},
  {n: 'Fribourg', lon: 7.16, lat: 46.8},
  {n: 'Neuchâtel', lon: 6.93, lat: 46.99},
];
export const Carte: React.FC<{trace?: number; style?: React.CSSProperties}> = ({trace = 1, style}) => {
  const [sx, sy] = projette(7.36, 46.23);
  const longueur = 2600;
  return (
    <svg width={1150} height={1000} style={{position: 'absolute', overflow: 'visible', ...style}}>
      <defs>
        <filter id="lueur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {/* trame de points discrète */}
      {Array.from({length: 22}).map((_, i) =>
        Array.from({length: 20}).map((__, j) => <circle key={`${i}-${j}`} cx={i * 52 + 10} cy={j * 52 + 10} r={1.6} fill="#1C1C24" />),
      )}
      <polygon points={pts(LEMAN)} fill="#1A1A25" stroke="#4A4A58" strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={pts(NEUCHATEL)} fill="#1A1A25" stroke="#4A4A58" strokeWidth={2.5} strokeLinejoin="round" />
      <polyline points={pts(RHONE)} fill="none" stroke="#34343F" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <polyline
        points={pts(ROUTE)}
        fill="none"
        stroke={C.violet}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#lueur)"
        opacity={0.7}
        strokeDasharray={longueur}
        strokeDashoffset={longueur * (1 - trace)}
      />
      <polyline
        points={pts(ROUTE)}
        fill="none"
        stroke={C.violetClair}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={longueur}
        strokeDashoffset={longueur * (1 - trace)}
      />
      {VILLES.map((v) => {
        const [x, y] = projette(v.lon, v.lat);
        return (
          <g key={v.n}>
            <circle cx={x} cy={y} r={7} fill="#8A8A96" />
            <text x={x + 16} y={y + (v.n === 'Lausanne' ? -22 : 11)} fill="#8A8A96" fontFamily={SANS} fontSize={32} fontWeight={500}>
              {v.n}
            </text>
          </g>
        );
      })}
      <circle cx={sx} cy={sy} r={34} fill="rgba(91,75,240,0.22)" />
      <circle cx={sx} cy={sy} r={13} fill={C.violet} stroke="#FFFFFF" strokeWidth={4} />
      <text x={sx + 26} y={sy - 18} fill={C.blanc} fontFamily={DISPLAY} fontSize={52} fontWeight={600}>
        Sion
      </text>
    </svg>
  );
};

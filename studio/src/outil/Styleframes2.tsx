import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {DISPLAY, SANS, Ic} from './ui';

// « Choisis ton outil » — styleframes V2 : retour à la lumière de la référence (fond blanc lumineux,
// objets énormes, ombres douces réalistes, perspective légère). Seuls la marque, les textes et l'accent changent.

export const L = {
  fond: '#FDFBFC',
  encre: '#141418',
  gris: '#5F5F69',
  gris2: '#8E8E98',
  ligne: '#E4E2E6',
  sombre: '#1E1E23',
  violet: '#5B4BF0',
  violetPale: '#EFECFD',
  terre: '#F3F1EE',
  eau: '#D6E2EC',
};

/** Ombre portée douce en couches (contact + diffuse), comme les cartes de la référence. */
export const ombre = (k = 1) =>
  [
    `0 ${1 * k}px ${2 * k}px rgba(20,18,30,0.06)`,
    `0 ${8 * k}px ${18 * k}px rgba(20,18,30,0.08)`,
    `0 ${28 * k}px ${56 * k}px rgba(20,18,30,0.12)`,
    `0 ${70 * k}px ${120 * k}px rgba(20,18,30,0.10)`,
  ].join(', ');

export const Clair: React.FC<{children: React.ReactNode; fond?: string}> = ({children, fond = L.fond}) => (
  <Fonts>
    <AbsoluteFill style={{background: fond, overflow: 'hidden'}}>{children}</AbsoluteFill>
  </Fonts>
);

/** Robot ELZAK (même dessin que la signature) avec couleur de trait, de visage et d'antenne. */
export const Robot: React.FC<{size: number; trait?: string; visage?: string; antenne?: string}> = ({size, trait = L.encre, visage = L.fond, antenne}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={trait} />
    <rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={trait} />
    <path d="M32 13V6" stroke={trait} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="32" cy="4" r="3.1" fill={antenne ?? trait} />
    <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={trait} strokeWidth="3" strokeLinecap="round" />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={trait} strokeWidth="3.1" strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill={visage} stroke={trait} strokeWidth="3.1" />
    <circle cx="25" cy="33" r="3.4" fill={trait} />
    <circle cx="39" cy="33" r="3.4" fill={trait} />
  </svg>
);

/** Logo sur fond clair : tuile anthracite brillante + robot blanc (antenne violette) + nom en encre. */
export const LogoClair: React.FC<{tuile?: number; nom?: number; allume?: number}> = ({tuile = 220, nom = 190, allume = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: tuile * 0.22}}>
    <div
      style={{
        width: tuile,
        height: tuile,
        borderRadius: tuile * 0.27,
        background: 'linear-gradient(155deg, #34343B 0%, #1A1A1F 55%, #111114 100%)',
        boxShadow: `${ombre(tuile / 220)}, inset 0 2px 0 rgba(255,255,255,0.16), inset 0 -10px 24px rgba(0,0,0,0.35)`,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Robot size={tuile * 0.68} trait="#FFFFFF" visage="#1D1D22" antenne={allume > 0.5 ? L.violet : '#FFFFFF'} />
    </div>
    <span style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: nom, color: L.encre, letterSpacing: -nom * 0.02, lineHeight: 1}}>ELZAK</span>
  </div>
);

/** Icône objet 3D : tuile blanche brillante, biseau, ombre réaliste, perspective et flou de profondeur. */
export const Objet: React.FC<{
  n: string;
  s: number;
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  rz?: number;
  flou?: number;
  accent?: boolean;
}> = ({n, s, x, y, rx = 0, ry = 0, rz = 0, flou = 0, accent}) => (
  <div style={{position: 'absolute', left: x, top: y, width: s, height: s, perspective: 900, filter: flou ? `blur(${flou}px)` : undefined}}>
    <div
      style={{
        width: s,
        height: s,
        borderRadius: s * 0.26,
        background: accent ? 'linear-gradient(150deg, #7466FF 0%, #5B4BF0 55%, #4A3BD8 100%)' : 'linear-gradient(150deg, #FFFFFF 0%, #F6F5F8 55%, #ECEBF0 100%)',
        boxShadow: `${ombre(s / 260)}, inset 0 3px 0 rgba(255,255,255,${accent ? 0.35 : 1}), inset 0 -${s * 0.05}px ${s * 0.09}px rgba(0,0,0,${accent ? 0.18 : 0.06})`,
        transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Ic n={n} s={s * 0.5} c={accent ? '#FFFFFF' : L.encre} w={1.9} />
    </div>
  </div>
);

/** Pointeur noir à liseré blanc (lisible sur clair comme sur violet). */
export const PointeurClair: React.FC<{size?: number; x: number; y: number}> = ({size = 78, x, y}) => (
  <svg
    width={size}
    height={size * 1.3}
    viewBox="0 0 20 26"
    style={{position: 'absolute', left: x, top: y, filter: 'drop-shadow(0 6px 10px rgba(20,18,30,0.28))', overflow: 'visible'}}
  >
    <path d="M2 1.5v19.5l5.2-4.6 3.3 7.4 3.4-1.5-3.3-7.2h7z" fill={L.encre} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

/* =========================================================== 1. LOGO (réf. 2,25 s) */
export const O2Logo: React.FC = () => (
  <Clair>
    <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <LogoClair tuile={220} nom={190} />
    </AbsoluteFill>
  </Clair>
);

/* =========================================================== 2. BARRE (réf. 4,30 s) */
export const BarreClair: React.FC<{texte: string; caret?: boolean; style?: React.CSSProperties}> = ({texte, caret, style}) => (
  <div
    style={{
      position: 'absolute',
      width: 980,
      height: 172,
      borderRadius: 86,
      background: 'linear-gradient(180deg, #2A2A30 0%, #18181C 100%)',
      boxShadow: `${ombre(1)}, inset 0 2px 0 rgba(255,255,255,0.12)`,
      display: 'flex',
      alignItems: 'center',
      padding: '0 22px 0 58px',
      ...style,
    }}
  >
    <span style={{flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 44, color: '#FFFFFF', whiteSpace: 'nowrap', letterSpacing: -0.3}}>
      {texte}
      {caret && <span style={{display: 'inline-block', width: 4, height: 50, background: '#FFFFFF', marginLeft: 6, verticalAlign: -9}} />}
    </span>
    <div
      style={{
        width: 128,
        height: 128,
        borderRadius: '50%',
        background: 'linear-gradient(150deg, #7466FF 0%, #5B4BF0 60%, #4A3BD8 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.3), 0 6px 16px rgba(0,0,0,0.3)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Ic n="loupe" s={58} c="#FFFFFF" w={2.4} />
    </div>
  </div>
);

export const OBJETS_BARRE = [
  {n: 'site', s: 236, x: 80, y: 330, rx: 14, ry: -20, rz: -9},
  {n: 'facture', s: 176, x: 440, y: 262, rx: 10, ry: 8, rz: 6, flou: 3.5},
  {n: 'planning', s: 250, x: 740, y: 400, rx: 12, ry: 18, rz: 10},
  {n: 'crm', s: 320, x: -90, y: 1150, rx: -10, ry: -14, rz: 8, flou: 9},
  {n: 'auto', s: 240, x: 390, y: 1250, rx: -12, ry: 6, rz: -7},
  {n: 'ia', s: 236, x: 780, y: 1150, rx: -8, ry: 20, rz: 9, accent: true},
];

export const O2Barre: React.FC = () => (
  <Clair>
    {/* lumière chaude de la référence, transposée en lavande très pâle */}
    <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 42% at 50% 50%, ${L.violetPale} 0%, rgba(253,251,252,0) 100%)`}} />
    {OBJETS_BARRE.map((o) => (
      <Objet key={o.n} {...o} />
    ))}
    <BarreClair texte="De quoi ton entreprise a besoin ?" style={{left: 50, top: 874}} />
    <PointeurClair x={952} y={950} />
  </Clair>
);

/* =========================================================== 3. LISTE (réf. 5,95 s) */
export const OUTILS2 = [
  {n: 'site', l: 'Site web'},
  {n: 'logiciel', l: 'Logiciel sur mesure'},
  {n: 'crm', l: 'CRM'},
  {n: 'auto', l: 'Automatisation'},
  {n: 'ia', l: 'Agent IA'},
];

export const ListeClair: React.FC<{sel: number; style?: React.CSSProperties}> = ({sel, style}) => (
  <div
    style={{
      position: 'absolute',
      width: 940,
      borderRadius: 70,
      background: 'linear-gradient(180deg, #26262B 0%, #1B1B1F 100%)',
      boxShadow: `${ombre(1.1)}, inset 0 2px 0 rgba(255,255,255,0.10)`,
      padding: '62px 46px 46px',
      ...style,
    }}
  >
    <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 86, color: '#FFFFFF', letterSpacing: -2, margin: '0 0 32px 14px', lineHeight: 1}}>
      Choisis ton outil
    </div>
    {OUTILS2.map((o, i) => {
      const s = i === sel;
      return (
        <div
          key={o.n}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            height: 138,
            padding: '0 22px',
            borderRadius: 36,
            marginBottom: 8,
            background: s ? 'rgba(91,75,240,0.24)' : 'transparent',
            boxShadow: s ? `inset 0 0 0 4px ${L.violet}` : undefined,
          }}
        >
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: 28,
              background: s ? 'linear-gradient(150deg, #7466FF 0%, #5B4BF0 100%)' : 'linear-gradient(150deg, #FFFFFF 0%, #ECEBF0 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.6), 0 6px 14px rgba(0,0,0,0.35)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Ic n={o.n} s={54} c={s ? '#FFFFFF' : L.encre} w={2} />
          </div>
          <span style={{flex: 1, fontFamily: SANS, fontWeight: s ? 650 : 500, fontSize: 56, color: '#FFFFFF', letterSpacing: -0.8}}>{o.l}</span>
        </div>
      );
    })}
    <div
      style={{
        marginTop: 30,
        height: 138,
        borderRadius: 40,
        background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 10px 24px rgba(0,0,0,0.3)',
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 650,
        fontSize: 52,
        color: '#FFFFFF',
      }}
    >
      Continuer
    </div>
  </div>
);

export const O2Liste: React.FC = () => (
  <Clair>
    {/* disque pâle derrière la carte, comme le disque jaune pâle de la référence */}
    <div style={{position: 'absolute', left: 540 - 620, top: 955 - 620, width: 1240, height: 1240, borderRadius: '50%', background: L.violetPale, filter: 'blur(6px)'}} />
    <div style={{position: 'absolute', inset: 0, perspective: 2400}}>
      <div style={{position: 'absolute', inset: 0, transform: 'rotateY(-5deg) rotateX(4deg)', transformStyle: 'preserve-3d'}}>
        <ListeClair sel={3} style={{left: 70, top: 380}} />
      </div>
    </div>
  </Clair>
);

/* =========================================================== 4. DEVIS (réf. 8,55 s) */
const PRESTA2 = [
  {n: 'logiciel', t: 'Logiciel sur mesure', d: 'Gestion des clients et des devis'},
  {n: 'auto', t: 'Automatisation', d: 'Relances de factures'},
  {n: 'ia', t: 'Agent IA', d: 'Réponses aux e-mails'},
];

export const DevisClair: React.FC<{style?: React.CSSProperties}> = ({style}) => (
  <div
    style={{
      position: 'absolute',
      width: 950,
      borderRadius: 64,
      background: 'linear-gradient(180deg, rgba(240,239,243,0.96) 0%, rgba(230,229,234,0.96) 100%)',
      border: '2px solid rgba(255,255,255,0.9)',
      boxShadow: `${ombre(1.1)}, inset 0 2px 0 #FFFFFF`,
      padding: '44px 40px 44px',
      ...style,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '0 8px'}}>
      <Robot size={62} trait={L.encre} visage="#EDECF0" />
      <span style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 40, color: L.encre, letterSpacing: 1}}>ELZAK</span>
      <div style={{flex: 1}} />
      <span
        style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: L.gris, background: '#FFFFFF', borderRadius: 999, padding: '12px 26px', boxShadow: '0 2px 6px rgba(20,18,30,0.08)'}}
      >
        Données d'exemple
      </span>
    </div>
    <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 84, color: L.encre, letterSpacing: -2, margin: '34px 8px 26px', lineHeight: 1}}>Ton devis</div>
    {PRESTA2.map((p) => (
      <div
        key={p.t}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          padding: 22,
          marginBottom: 16,
          borderRadius: 40,
          background: '#FFFFFF',
          boxShadow: '0 2px 4px rgba(20,18,30,0.05), 0 10px 22px rgba(20,18,30,0.07)',
        }}
      >
        <div
          style={{
            width: 124,
            height: 124,
            borderRadius: 32,
            background: 'linear-gradient(155deg, #34343B 0%, #1A1A1F 100%)',
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.14)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Ic n={p.n} s={62} c="#FFFFFF" w={1.9} />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: SANS, fontWeight: 650, fontSize: 48, color: L.encre, letterSpacing: -0.6}}>{p.t}</div>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 34, color: L.gris, marginTop: 6}}>{p.d}</div>
        </div>
        <div style={{width: 64, height: 64, borderRadius: '50%', background: L.violet, display: 'grid', placeItems: 'center', marginRight: 6}}>
          <Ic n="check" s={38} c="#FFFFFF" w={3} />
        </div>
      </div>
    ))}
    <div
      style={{
        marginTop: 22,
        height: 144,
        borderRadius: 42,
        background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 12px 26px rgba(91,75,240,0.32)',
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 650,
        fontSize: 54,
        color: '#FFFFFF',
      }}
    >
      Demander mon devis
    </div>
  </div>
);

/** Éclat sombre flou au premier plan (comme les débris en flou de mouvement de la référence). */
export const EclatClair: React.FC<{x: number; y: number; w: number; h: number; r: number; flou: number; o?: number}> = ({x, y, w, h, r, flou, o = 0.85}) => (
  // le flou s'applique APRÈS la découpe (conteneur flouté, enfant découpé) ; copies décalées = flou de mouvement
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${r}deg)`, filter: `blur(${flou}px)`, opacity: o}}>
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${(i - 1.5) * w * 0.07}px)`,
          background: 'linear-gradient(120deg, #4A4A50 0%, #26262A 100%)',
          clipPath: 'polygon(0 22%, 100% 0, 84% 100%, 10% 80%)',
          opacity: 0.4,
        }}
      />
    ))}
  </div>
);

export const O2Devis: React.FC = () => (
  <Clair>
    <div style={{position: 'absolute', inset: 0, perspective: 2400}}>
      <div style={{position: 'absolute', inset: 0, transform: 'rotateX(5deg) rotateY(4deg)'}}>
        <DevisClair style={{left: 65, top: 330}} />
      </div>
    </div>
    <PointeurClair x={600} y={1212} />
    <EclatClair x={-160} y={150} w={520} h={300} r={-32} flou={16} />
    <EclatClair x={760} y={60} w={420} h={260} r={28} flou={20} o={0.7} />
    <EclatClair x={820} y={1560} w={460} h={300} r={-20} flou={18} o={0.8} />
  </Clair>
);

/* =========================================================== 5. CARTE (réf. 11,70 s) */
const K = 760;
const LON0 = 6.06;
const LAT0 = 46.6;
const OY = 800;
export const geo = (lon: number, lat: number): [number, number] => [(lon - LON0) * K, (LAT0 - lat) * K * 1.44 + OY];
const pts2 = (a: [number, number][]) => a.map(([lo, la]) => geo(lo, la).join(',')).join(' ');

const LEMAN2: [number, number][] = [
  [6.15, 46.205], [6.16, 46.235], [6.17, 46.275], [6.2, 46.32], [6.24, 46.37], [6.29, 46.41], [6.34, 46.455], [6.42, 46.48],
  [6.5, 46.505], [6.58, 46.515], [6.64, 46.508], [6.7, 46.495], [6.76, 46.478], [6.84, 46.46], [6.9, 46.43], [6.93, 46.4],
  [6.9, 46.385], [6.85, 46.385], [6.8, 46.392], [6.72, 46.405], [6.64, 46.402], [6.59, 46.4], [6.52, 46.39], [6.47, 46.378],
  [6.4, 46.37], [6.33, 46.372], [6.3, 46.355], [6.26, 46.32], [6.22, 46.28], [6.18, 46.235], [6.16, 46.205],
];
const RHONE2: [number, number][] = [
  [6.905, 46.392], [6.94, 46.33], [6.98, 46.27], [7.0, 46.22], [7.03, 46.16], [7.07, 46.11], [7.12, 46.12], [7.2, 46.16],
  [7.28, 46.2], [7.36, 46.225], [7.45, 46.26], [7.55, 46.29],
];
const ROUTE2: [number, number][] = [
  [6.143, 46.204], [6.2, 46.3], [6.25, 46.39], [6.35, 46.47], [6.5, 46.53], [6.633, 46.54], [6.75, 46.51], [6.84, 46.48],
  [6.91, 46.445], [6.95, 46.39], [6.97, 46.32], [7.0, 46.22], [7.06, 46.115], [7.12, 46.13], [7.22, 46.17], [7.36, 46.233],
];
const ROUTES_SECONDAIRES: [number, number][][] = [
  [[6.633, 46.54], [6.62, 46.6], [6.6, 46.66]],
  [[6.633, 46.54], [6.8, 46.6], [6.95, 46.66]],
  [[6.91, 46.445], [6.97, 46.53], [7.02, 46.6]],
  [[6.143, 46.204], [6.13, 46.1], [6.12, 45.98]],
  [[6.18, 46.23], [6.33, 46.345], [6.48, 46.365], [6.59, 46.385], [6.8, 46.378], [6.9, 46.365], [6.97, 46.32]],
  [[7.07, 46.1], [7.1, 46.03], [7.15, 45.95]],
  [[7.36, 46.233], [7.45, 46.27], [7.6, 46.3]],
  [[7.36, 46.233], [7.38, 46.15], [7.42, 46.05]],
];
const VILLES2: {n: string; lon: number; lat: number; dx: number; dy: number}[] = [
  {n: 'Genève', lon: 6.143, lat: 46.204, dx: 0, dy: 62},
  {n: 'Lausanne', lon: 6.633, lat: 46.54, dx: -60, dy: -30},
  {n: 'Montreux', lon: 6.91, lat: 46.445, dx: 26, dy: -16},
  {n: 'Martigny', lon: 7.065, lat: 46.115, dx: 28, dy: 46},
];

export const CarteClaire: React.FC<{trace?: number}> = ({trace = 1}) => {
  const [sx, sy] = geo(7.36, 46.233);
  const [lx, ly] = geo(6.53, 46.448);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <rect width={1080} height={1920} fill={L.terre} />
      {/* montagnes : très léger relief au sud du lac et du Rhône */}
      <polygon points={pts2(LEMAN2)} fill={L.eau} />
      <polyline points={pts2(RHONE2)} fill="none" stroke={L.eau} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      {ROUTES_SECONDAIRES.map((r, i) => (
        <g key={i}>
          <polyline points={pts2(r)} fill="none" stroke="#DDD8D3" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={pts2(r)} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <polyline points={pts2(ROUTE2)} fill="none" stroke="#D6D1CB" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts2(ROUTE2)} fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <polyline
        points={pts2(ROUTE2)}
        fill="none"
        stroke={L.violet}
        strokeOpacity={0.88}
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - trace}
      />
      <text x={lx} y={ly} fill="#7D93A8" fontFamily={SANS} fontSize={34} fontWeight={500} fontStyle="italic" textAnchor="middle">
        Lac Léman
      </text>
      {VILLES2.map((v) => {
        const [x, y] = geo(v.lon, v.lat);
        return (
          <g key={v.n}>
            <circle cx={x} cy={y} r={11} fill="#FFFFFF" stroke={L.encre} strokeWidth={5} />
            <text x={x + v.dx} y={y + v.dy} fill={L.encre} fontFamily={SANS} fontSize={38} fontWeight={600}>
              {v.n}
            </text>
          </g>
        );
      })}
      {/* épingle Sion */}
      <ellipse cx={sx} cy={sy + 4} rx={20} ry={7} fill="rgba(20,18,30,0.22)" />
      <g transform={`translate(${sx - 38}, ${sy - 100})`}>
        <path d="M38 100C38 100 4 62 4 38a34 34 0 0 1 68 0c0 24-34 62-34 62z" fill={L.violet} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={38} cy={38} r={13} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

export const O2Carte: React.FC = () => {
  const [sx, sy] = geo(7.36, 46.233);
  return (
    <Clair fond={L.terre}>
      <CarteClaire />
      {/* étiquette Sion : carte blanche flottante, comme la carte « 12 min » de la référence */}
      <div
        style={{
          position: 'absolute',
          right: 1080 - sx + 30,
          top: sy - 130,
          background: '#FFFFFF',
          borderRadius: 30,
          padding: '20px 30px',
          boxShadow: ombre(0.6),
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <Ic n="pin" s={46} c={L.violet} w={2.2} />
        <span style={{fontFamily: SANS, fontWeight: 650, fontSize: 46, color: L.encre, letterSpacing: -0.5}}>Sion, Valais</span>
      </div>
      <div style={{position: 'absolute', left: 70, top: 280}}>
        {['Pour les PME', 'du Valais et de', 'Suisse romande'].map((l, i) => (
          <div key={l} style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 128, color: L.encre, letterSpacing: -4, lineHeight: 1.04}}>
            {i === 1 ? (
              <>
                du <span style={{color: L.violet}}>Valais</span> et de
              </>
            ) : (
              l
            )}
          </div>
        ))}
      </div>
    </Clair>
  );
};

/* =========================================================== 6. FIN */
export const O2Fin: React.FC = () => (
  <Clair>
    <div style={{position: 'absolute', left: 76, top: 262, display: 'flex', alignItems: 'center', gap: 18}}>
      <Robot size={66} trait={L.encre} visage={L.fond} />
      <span style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 42, color: L.encre, letterSpacing: 1.5}}>ELZAK</span>
    </div>
    <div style={{position: 'absolute', left: 70, top: 600}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 168, color: L.encre, letterSpacing: -5, lineHeight: 1}}>Commente</div>
      <div style={{fontFamily: DISPLAY, fontWeight: 750, fontSize: 350, color: L.violet, letterSpacing: -12, lineHeight: 0.92, marginLeft: -10}}>DEVIS</div>
    </div>
    <div style={{position: 'absolute', left: 76, right: 76, top: 1150, height: 3, background: L.ligne}} />
    <div style={{position: 'absolute', left: 76, top: 1196}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 84, color: L.encre, letterSpacing: -2, lineHeight: 1}}>elzak.ch</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 44, color: L.gris, marginTop: 24}}>PME du Valais et de Suisse romande</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 40, color: L.gris2, marginTop: 14}}>@zachary.cmj · Sion, Valais</div>
    </div>
  </Clair>
);

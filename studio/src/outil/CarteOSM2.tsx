import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {DISPLAY, SANS, Ic} from './ui';
import {L, ombre} from './Styleframes2';
import {useCarte, projOSM} from './CarteOSM';

const FOND = {ox: -179.4, oy: -539.136, w: 1482, h: 1404};

// V2 de la carte (16.12.2026) : fond raster réel (forêts, prairies, vignes, zones bâties, glaciers, roches, cours d'eau
// OSM + ombrage du relief AWS Terrain Tiles) sous le vectoriel. Fond : public/outil/fond-carte.jpg (fond_carte.py).
// Vraie carte : données OpenStreetMap (© OpenStreetMap contributors, ODbL) lues via Overture Maps 2026-11-18.0,
// rendues en vectoriel (net à tout zoom). Trajet Genève → Sion = plus court chemin réel sur le réseau autoroutier.
// Fichier : public/outil/carte.json (généré par work/glovo/osm/construit_carte.py).

type Ville = {n: string; x: number; y: number; pop: number | null};

const PRINCIPALES = ['Genève', 'Lausanne', 'Montreux', 'Martigny', 'Sion'];
const SECONDAIRES = ['Nyon', 'Aigle', 'Monthey', 'Sierre', 'Saint-Maurice'];
// villes de référence pour écarter les homonymes hors zone
const ATTENDU: Record<string, [number, number]> = {
  Genève: [6.14, 46.2], Lausanne: [6.63, 46.52], Montreux: [6.91, 46.43], Martigny: [7.07, 46.1], Sion: [7.36, 46.23],
  Nyon: [6.24, 46.38], Morges: [6.5, 46.51], Vevey: [6.84, 46.46], Aigle: [6.97, 46.32], Monthey: [6.95, 46.25],
  Sierre: [7.53, 46.29], 'Saint-Maurice': [7.0, 46.22], 'Thonon-les-Bains': [6.48, 46.37], 'Évian-les-Bains': [6.59, 46.4],
};

export const CarteOSM2: React.FC<{
  s: number; // zoom caméra
  tx: number; // translation écran
  ty: number;
  trace?: number; // 0 → 1 : avancée du trajet
  etiquettesMinY?: number; // pas d'étiquette au-dessus (zone du texte)
}> = ({s, tx, ty, trace = 1, etiquettesMinY = 0}) => {
  const d = useCarte();
  if (!d) return null;
  const villes = Object.entries(ATTENDU)
    .map(([n, [lo, la]]) => {
      const [ex, ey] = projOSM(d, lo, la);
      const cand = d.villes.filter((v) => v.n === n).sort((a, b) => (a.x - ex) ** 2 + (a.y - ey) ** 2 - ((b.x - ex) ** 2 + (b.y - ey) ** 2))[0];
      return cand ? {...cand, principale: PRINCIPALES.includes(n)} : null;
    })
    .filter((v): v is Ville & {principale: boolean} => v !== null && (PRINCIPALES.includes(v.n) || SECONDAIRES.includes(v.n)));
  const ecran = (x: number, y: number) => [x * s + tx, y * s + ty];
  const sion = villes.find((v) => v.n === 'Sion')!;
  const geneve = villes.find((v) => v.n === 'Genève')!;
  const [sx, sy] = ecran(sion.x, sion.y);
  const [gx, gy] = ecran(geneve.x, geneve.y);
  const sw = (px: number) => px / s; // épaisseur constante à l'écran
  return (
    <AbsoluteFill style={{background: '#EEF0EA'}}>
      {/* fond raster réel (Img attend le chargement : jamais d'image vide au rendu) */}
      <Img src={staticFile('outil/fond-carte.jpg')} style={{position: 'absolute', left: tx + FOND.ox * s, top: ty + FOND.oy * s, width: FOND.w * s, height: FOND.h * s, maxWidth: 'none'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${tx} ${ty}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={d.rivieres} stroke="#A6CBE2" strokeWidth={sw(5)} />
          <path d={d.lacs} fill="#BCD7E8" fillRule="evenodd" stroke="#A9CBE0" strokeWidth={sw(1.5)} />
          <path d={d.secondary} stroke="#E2DDD5" strokeWidth={sw(3.6)} />
          <path d={d.secondary} stroke="#FFFFFF" strokeWidth={sw(2.2)} />
          <path d={d.primary} stroke="#DCD6CC" strokeWidth={sw(5.5)} />
          <path d={d.primary} stroke="#FFFFFF" strokeWidth={sw(3.6)} />
          <path d={d.trunk} stroke="#D3CCC1" strokeWidth={sw(7)} />
          <path d={d.trunk} stroke="#FFFFFF" strokeWidth={sw(4.8)} />
          <path d={d.motorway} stroke="#CFC7BA" strokeWidth={sw(9)} />
          <path d={d.motorway} stroke="#FFFFFF" strokeWidth={sw(6.4)} />
          {/* trajet réel Genève → Sion */}
          <path d={d.route} stroke="rgba(30,20,80,0.22)" strokeWidth={sw(34)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} style={{filter: 'blur(6px)'}} />
          <path d={d.route} stroke="#FFFFFF" strokeWidth={sw(26)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
          <path d={d.route} stroke={L.violet} strokeWidth={sw(16)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
        </g>
      </svg>
      {/* étiquettes (HTML : typo nette, halo blanc comme une vraie carte) */}
      <div style={{position: 'absolute', left: 0, top: 0, fontFamily: SANS, fontStyle: 'italic', fontWeight: 500, fontSize: 32, color: '#5A7F98', textShadow: '0 0 4px #BCD7E8', transform: `translate(${ecran(...projOSM(d, 6.5, 46.43))[0]}px, ${ecran(...projOSM(d, 6.5, 46.43))[1]}px)`}}>
        Lac Léman
      </div>
      {villes
        .filter((v) => v.n !== 'Sion')
        .map((v) => {
          const [x, y] = ecran(v.x, v.y);
          if (y < etiquettesMinY) return null;
          return (
            <div key={v.n} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'}}>
              <div style={{width: v.principale ? 22 : 12, height: v.principale ? 22 : 12, borderRadius: '50%', background: '#FFFFFF', border: `${v.principale ? 5 : 3}px solid ${v.principale ? L.encre : '#8D8A93'}`, boxSizing: 'border-box'}} />
              <div
                style={{
                  position: 'absolute',
                  left: v.n === 'Genève' ? -10 : 28,
                  top: v.n === 'Genève' ? 26 : -4,
                  transform: v.n === 'Genève' ? 'none' : 'translateY(-50%)',
                  fontFamily: SANS,
                  fontWeight: v.principale ? 650 : 500,
                  fontSize: v.principale ? 40 : 28,
                  color: v.principale ? L.encre : '#6F6C76',
                  whiteSpace: 'nowrap',
                  textShadow: '0 0 3px #FFFFFF, 0 0 3px #FFFFFF, 0 0 6px #FFFFFF, 0 0 10px #FFFFFF',
                  letterSpacing: -0.3,
                }}
              >
                {v.n.replace('-les-Bains', '')}
              </div>
            </div>
          );
        })}
      {/* départ Genève */}
      <div style={{position: 'absolute', left: gx - 15, top: gy - 15, width: 30, height: 30, borderRadius: '50%', background: L.violet, border: '6px solid #FFFFFF', boxShadow: ombre(0.3), boxSizing: 'border-box'}} />
      {/* épingle Sion + étiquette carte blanche */}
      <svg width={80} height={104} viewBox="0 0 80 104" style={{position: 'absolute', left: sx - 40, top: sy - 100, filter: 'drop-shadow(0 8px 10px rgba(20,18,30,0.28))'}}>
        <path d="M40 100C40 100 6 62 6 38a34 34 0 0 1 68 0c0 24-34 62-34 62z" fill={L.violet} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={40} cy={38} r={13} fill="#FFFFFF" />
      </svg>
      <div
        style={{
          position: 'absolute',
          right: Math.max(40, 1080 - sx + 56),
          top: sy - 150,
          background: '#FFFFFF',
          borderRadius: 30,
          padding: '20px 30px',
          boxShadow: ombre(0.6),
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          whiteSpace: 'nowrap',
        }}
      >
        <Ic n="pin" s={44} c={L.violet} w={2.2} />
        <span style={{fontFamily: SANS, fontWeight: 650, fontSize: 46, color: L.encre, letterSpacing: -0.5}}>Sion, Valais</span>
      </div>
    </AbsoluteFill>
  );
};

export const Attribution2: React.FC = () => (
  <div style={{position: 'absolute', right: 40, top: 1490, fontFamily: SANS, fontSize: 22, color: '#77747E', background: 'rgba(255,255,255,0.75)', padding: '4px 12px', borderRadius: 8}}>
    © OpenStreetMap contributors · relief : AWS Terrain Tiles
  </div>
);

/* =========================================================== 5. CARTE V2 */
export const O4Carte: React.FC = () => (
  <AbsoluteFill style={{background: '#F3F2EF', overflow: 'hidden'}}>
    <CarteOSM2 s={0.9} tx={60} ty={950} etiquettesMinY={760} />
    {/* voile clair en haut, comme l'en-tête d'une appli de cartes : le texte reste lisible */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(253,251,252,1) 0%, rgba(253,251,252,0.97) 30%, rgba(253,251,252,0) 43%)'}} />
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
    <Attribution2 />
  </AbsoluteFill>
);

import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {Fond, Grain, Pointeur, RobotMono} from '../connect2/ui';
import {phrase, SFFin} from '../connect2/Styleframes';
import {C, DISPLAY, SANS, Ic, Tuile, Logo, Carte} from './ui';

// Styleframes « Choisis ton outil » : 6 images fixes 1080x1920. Zone utile Instagram : y 230 → 1536.

export const Cadre: React.FC<{children: React.ReactNode; lumiere?: number}> = ({children, lumiere}) => (
  <Fonts>
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fond lumiere={lumiere} />
      {children}
      <Grain />
    </AbsoluteFill>
  </Fonts>
);

/* ------------------------------------------------------------ 1. LOGO (≈ 2,3 s) */
export const OSF1Logo: React.FC = () => (
  <Cadre>
    {/* lueur violette basse qui respire (comme le halo de la référence) */}
    <div style={{position: 'absolute', left: 90, right: 90, top: 1380, height: 420, borderRadius: '50%', background: 'rgba(91,75,240,0.16)', filter: 'blur(110px)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 960 - 85, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative'}}>
        {/* onde : anneaux fins centrés sur la tuile */}
        <div style={{position: 'absolute', left: 85 - 210, top: 85 - 210, width: 420, height: 420, borderRadius: '50%', border: '2px solid rgba(91,75,240,0.22)'}} />
        <div style={{position: 'absolute', left: 85 - 330, top: 85 - 330, width: 660, height: 660, borderRadius: '50%', border: '1.5px solid rgba(91,75,240,0.08)'}} />
        <Logo tuile={170} nom={150} />
      </div>
    </div>
  </Cadre>
);

/* ------------------------------------------------------------ 2. BARRE (≈ 4,3 s) */
export const Barre: React.FC<{texte: string; caret?: boolean; style?: React.CSSProperties; enfonce?: number}> = ({texte, caret, style, enfonce = 0}) => (
  <div
    style={{
      position: 'absolute',
      width: 980,
      height: 150,
      borderRadius: 75,
      background: 'linear-gradient(180deg, #1A1A22 0%, #121218 100%)',
      border: `1.5px solid ${C.ligne2}`,
      boxShadow: '0 40px 90px rgba(0,0,0,0.7), 0 0 80px rgba(91,75,240,0.12), inset 0 1px 0 rgba(255,255,255,0.08)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 22px 0 52px',
      ...style,
    }}
  >
    <span style={{flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 45, color: C.blanc, whiteSpace: 'nowrap', overflow: 'hidden'}}>
      {texte}
      {caret && <span style={{display: 'inline-block', width: 4, height: 52, background: C.violetClair, marginLeft: 6, verticalAlign: -9}} />}
    </span>
    <div
      style={{
        width: 106,
        height: 106,
        borderRadius: '50%',
        background: C.violet,
        display: 'grid',
        placeItems: 'center',
        boxShadow: '0 12px 34px rgba(91,75,240,0.5)',
        transform: `scale(${1 - enfonce * 0.08})`,
      }}
    >
      <Ic n="loupe" s={50} w={2.4} />
    </div>
  </div>
);

const TUILES: {n: string; x: number; y: number; s: number; r: number; flou?: number}[] = [
  {n: 'site', x: 110, y: 470, s: 140, r: -8},
  {n: 'crm', x: 450, y: 360, s: 120, r: 6, flou: 3},
  {n: 'facture', x: 780, y: 500, s: 150, r: 9},
  {n: 'planning', x: 70, y: 1180, s: 130, r: 7, flou: 2},
  {n: 'auto', x: 430, y: 1260, s: 150, r: -5},
  {n: 'ia', x: 800, y: 1140, s: 136, r: -10, flou: 2},
];
export const Tuiles: React.FC<{dx?: number[]; dy?: number[]; k?: number[]}> = ({dx, dy, k}) => (
  <>
    {TUILES.map((t, i) => (
      <Tuile
        key={t.n}
        n={t.n}
        s={t.s}
        style={{
          left: t.x + (dx?.[i] ?? 0),
          top: t.y + (dy?.[i] ?? 0),
          transform: `rotate(${t.r}deg) scale(${k?.[i] ?? 1})`,
          filter: t.flou ? `blur(${t.flou}px)` : undefined,
          opacity: t.flou ? 0.8 : 1,
        }}
      />
    ))}
  </>
);

export const OSF2Barre: React.FC = () => (
  <Cadre>
    <div style={{position: 'absolute', left: 140, right: 140, top: 820, height: 300, borderRadius: '50%', background: 'rgba(91,75,240,0.10)', filter: 'blur(80px)'}} />
    <Tuiles />
    <Barre texte="De quoi ton entreprise a besoin ?" style={{left: 50, top: 885}} />
    <div style={{position: 'absolute', left: 950, top: 950}}>
      <Pointeur size={60} />
    </div>
  </Cadre>
);

/* ------------------------------------------------------------ 3. LISTE (≈ 6,0 s) */
export const OUTILS = [
  {n: 'site', l: 'Site web'},
  {n: 'logiciel', l: 'Logiciel sur mesure'},
  {n: 'crm', l: 'CRM'},
  {n: 'auto', l: 'Automatisation'},
  {n: 'ia', l: 'Agent IA'},
];
export const Liste: React.FC<{sel: number; style?: React.CSSProperties; vus?: number}> = ({sel, style, vus = 5}) => (
  <div
    style={{
      position: 'absolute',
      width: 880,
      borderRadius: 52,
      background: 'linear-gradient(180deg, #17171E 0%, #111116 100%)',
      border: `1.5px solid ${C.ligne2}`,
      boxShadow: '0 60px 140px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.08)',
      padding: '48px 44px 44px',
      ...style,
    }}
  >
    <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 70, color: C.blanc, letterSpacing: -1.5, marginBottom: 30}}>Choisis ton outil</div>
    {OUTILS.map((o, i) => {
      const s = i === sel;
      return (
        <div
          key={o.n}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            height: 122,
            padding: '0 24px',
            borderRadius: 30,
            marginBottom: 10,
            background: s ? 'rgba(91,75,240,0.16)' : 'transparent',
            border: `2px solid ${s ? C.violet : 'transparent'}`,
            opacity: i < vus ? 1 : 0,
          }}
        >
          <div style={{width: 78, height: 78, borderRadius: 22, background: '#1F1F28', border: `1.5px solid ${C.ligne2}`, display: 'grid', placeItems: 'center'}}>
            <Ic n={o.n} s={40} c={s ? C.blanc : '#D0D0D8'} />
          </div>
          <span style={{flex: 1, fontFamily: SANS, fontWeight: s ? 600 : 500, fontSize: 46, color: s ? C.blanc : '#C9C9D2'}}>{o.l}</span>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              border: `2.5px solid ${s ? C.violet : C.ligne2}`,
              background: s ? C.violet : 'transparent',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {s && <Ic n="check" s={32} w={3} />}
          </div>
        </div>
      );
    })}
    <div
      style={{
        marginTop: 26,
        height: 116,
        borderRadius: 34,
        background: C.violet,
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 44,
        color: C.blanc,
        boxShadow: '0 16px 40px rgba(91,75,240,0.4)',
      }}
    >
      Continuer
    </div>
  </div>
);

export const OSF3Liste: React.FC = () => (
  <Cadre>
    <div style={{position: 'absolute', left: 540 - 640, top: 940 - 640, width: 1280, height: 1280, borderRadius: '50%', background: '#0E0E13', border: '1.5px solid #1A1A22'}} />
    <Liste sel={3} style={{left: 100, top: 350}} />
  </Cadre>
);

/* ------------------------------------------------------------ 4. DEVIS (≈ 8,6 s) */
const PRESTA = [
  {n: 'logiciel', t: 'Logiciel sur mesure', d: 'Gestion des clients et des devis'},
  {n: 'auto', t: 'Automatisation', d: 'Relances de factures'},
  {n: 'ia', t: 'Agent IA', d: 'Réponses aux e-mails'},
];
export const Devis: React.FC<{style?: React.CSSProperties; enfonce?: number}> = ({style, enfonce = 0}) => (
  <div
    style={{
      position: 'absolute',
      width: 900,
      borderRadius: 52,
      background: 'linear-gradient(180deg, #17171E 0%, #111116 100%)',
      border: `1.5px solid ${C.ligne2}`,
      boxShadow: '0 60px 140px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.08)',
      padding: '44px 46px 46px',
      ...style,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <RobotMono size={64} />
      <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 38, color: C.blanc, letterSpacing: 1.5}}>ELZAK</span>
      <div style={{flex: 1}} />
      <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.blanc, border: `2px dashed ${C.gris2}`, borderRadius: 999, padding: '10px 24px'}}>
        Données d'exemple
      </span>
    </div>
    <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 68, color: C.blanc, letterSpacing: -1.5, margin: '40px 0 18px'}}>Ton devis</div>
    {PRESTA.map((p) => (
      <div key={p.t} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '24px 0', borderBottom: `1.5px solid ${C.ligne}`}}>
        <div style={{width: 76, height: 76, borderRadius: 22, background: '#1F1F28', border: `1.5px solid ${C.ligne2}`, display: 'grid', placeItems: 'center'}}>
          <Ic n={p.n} s={38} />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.blanc}}>{p.t}</div>
          <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 32, color: C.gris, marginTop: 4}}>{p.d}</div>
        </div>
        <div style={{width: 50, height: 50, borderRadius: '50%', background: 'rgba(91,75,240,0.2)', display: 'grid', placeItems: 'center'}}>
          <Ic n="check" s={30} c={C.violetClair} w={3} />
        </div>
      </div>
    ))}
    <div
      style={{
        marginTop: 38,
        height: 120,
        borderRadius: 34,
        background: C.violet,
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 46,
        color: C.blanc,
        boxShadow: `0 16px 40px rgba(91,75,240,${0.4 + enfonce * 0.3})`,
        transform: `scale(${1 - enfonce * 0.03})`,
      }}
    >
      Demander mon devis
    </div>
  </div>
);

/** Éclat sombre au premier plan (passe devant la caméra). */
export const Eclat: React.FC<{x: number; y: number; w: number; h: number; r: number; flou: number}> = ({x, y, w, h, r, flou}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      background: 'linear-gradient(135deg, #22222B 0%, #0B0B0F 100%)',
      border: '1.5px solid #2E2E38',
      transform: `rotate(${r}deg) skewX(-12deg)`,
      filter: `blur(${flou}px)`,
      borderRadius: 10,
    }}
  />
);

export const OSF4Devis: React.FC = () => (
  <Cadre>
    <div style={{position: 'absolute', left: 540 - 600, top: 930 - 600, width: 1200, height: 1200, borderRadius: '50%', background: '#0E0E13', border: '1.5px solid #1A1A22'}} />
    <Devis style={{left: 90, top: 400}} enfonce={0.6} />
    <div style={{position: 'absolute', left: 620, top: 1185}}>
      <Pointeur size={60} />
    </div>
    <Eclat x={-120} y={250} w={330} h={210} r={-28} flou={9} />
    <Eclat x={880} y={1480} w={360} h={230} r={22} flou={12} />
    <Eclat x={860} y={180} w={200} h={120} r={35} flou={6} />
  </Cadre>
);

/* ------------------------------------------------------------ 5. CARTE (≈ 11,6 s) */
export const OSF5Carte: React.FC = () => (
  <Cadre>
    <Carte style={{left: -60, top: 560}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,7,10,1) 0%, rgba(7,7,10,0.95) 30%, rgba(7,7,10,0) 44%)'}} />
    <div style={{position: 'absolute', left: 76, top: 270}}>
      <p style={phrase(122)}>Pour les PME</p>
      <p style={{...phrase(122), marginTop: 10}}>
        du <span style={{color: C.violet}}>Valais</span> et de
      </p>
      <p style={{...phrase(122), marginTop: 10}}>Suisse romande</p>
    </div>
  </Cadre>
);

/* ------------------------------------------------------------ 6. FIN */
export const OSF6Fin = SFFin;

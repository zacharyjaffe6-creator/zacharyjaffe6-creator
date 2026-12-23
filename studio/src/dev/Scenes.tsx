import React from 'react';
import {AbsoluteFill, Audio, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {P, L, clamp, OUT} from '../elzak2/fx';
import {C, D, K, FIN_V2, FPS, Etoiles, Grain, Repere, Fin} from './Kinetic';

/**
 * V4 « régies » : 1 à 3 mots par scène, qui arrivent l'un après l'autre sur les coups du son souphics,
 * chacun avec une entrée différente.
 */
type Entree = 'slam' | 'gauche' | 'droite' | 'chute' | 'monte' | 'lettres' | 'tape' | 'zoom' | 'flip' | 'balayage' | 'espacement' | 'brouille' | 'glitch';
type Piece = {t: number; txt: string; e: Entree; col?: string; accent?: boolean};
type Ligne = {size: number; pieces: Piece[]; colle?: boolean};
type Scene = {t: number; dark: boolean; lignes: Ligne[]; secousse?: number};

const ROUGE = '#F0444C';
const mi = (a: number, b: number) => (K[a] + K[b]) / 2; // demi-coup entre deux coups

const SCENES: Scene[] = [
  {t: K[0], dark: false, lignes: [{size: 210, pieces: [{t: K[0], txt: 'lundi.', e: 'espacement'}]}, {size: 300, pieces: [{t: K[1], txt: '8h.', e: 'chute'}]}]},
  {t: K[2], dark: true, lignes: [{size: 420, pieces: [{t: K[2], txt: '40', e: 'zoom', col: ROUGE}]}, {size: 170, pieces: [{t: mi(2, 3), txt: 'e-mails.', e: 'droite'}]}]},
  {t: K[3], dark: false, lignes: [{size: 280, pieces: [{t: K[3], txt: 'déjà.', e: 'lettres'}]}]},
  {t: K[4], dark: true, lignes: [{size: 165, pieces: [{t: K[4], txt: 'locataires.', e: 'monte'}]}, {size: 210, pieces: [{t: K[5], txt: 'pannes.', e: 'gauche', col: ROUGE}]}]},
  {t: K[6], dark: false, lignes: [{size: 170, pieces: [{t: K[6], txt: 'chauffage.', e: 'brouille'}]}, {size: 260, pieces: [{t: K[7], txt: 'baux.', e: 'chute'}]}]},
  {t: K[8], dark: true, lignes: [{size: 200, pieces: [{t: K[8], txt: 'visites.', e: 'flip'}]}, {size: 180, pieces: [{t: K[9], txt: 'dossiers.', e: 'tape'}]}]},
  {t: K[10], dark: false, lignes: [{size: 180, pieces: [{t: K[10], txt: 'relances.', e: 'droite'}]}, {size: 170, pieces: [{t: K[11], txt: 'garanties.', e: 'balayage'}]}]},
  {t: K[12], dark: true, lignes: [{size: 150, pieces: [{t: K[12], txt: 'états', e: 'monte'}, {t: mi(12, 13), txt: 'des lieux.', e: 'gauche'}]}, {size: 170, pieces: [{t: K[13], txt: 'décomptes.', e: 'slam'}]}]},
  {t: K[14], dark: false, lignes: [{size: 260, pieces: [{t: K[14], txt: 'clés.', e: 'zoom'}]}, {size: 180, pieces: [{t: K[15], txt: 'urgences.', e: 'glitch', col: ROUGE}]}]},
  {
    t: K[16],
    dark: true,
    lignes: [
      {size: 150, pieces: [{t: K[16], txt: 'encore.', e: 'gauche'}]},
      {size: 200, pieces: [{t: K[17], txt: 'encore.', e: 'droite'}]},
      {size: 260, pieces: [{t: K[18], txt: 'encore.', e: 'slam'}]},
    ],
  },
  {t: K[19], dark: false, secousse: 26, lignes: [{size: 340, pieces: [{t: K[19], txt: 'STOP.', e: 'slam', accent: true}]}]},
  {t: K[21], dark: true, lignes: [{size: 165, pieces: [{t: K[21], txt: 'votre', e: 'monte'}, {t: mi(21, 22), txt: 'régie', e: 'chute'}]}, {size: 250, pieces: [{t: K[22], txt: 'trie.', e: 'zoom', accent: true}]}]},
  {t: K[23], dark: false, lignes: [{size: 220, pieces: [{t: K[23], txt: 'répond.', e: 'gauche'}]}, {size: 220, pieces: [{t: K[24], txt: 'classe.', e: 'droite'}]}]},
  {t: K[25], dark: true, lignes: [{size: 190, pieces: [{t: K[25], txt: 'toute', e: 'flip', accent: true}]}, {size: 190, pieces: [{t: mi(25, 26), txt: 'seule.', e: 'lettres', accent: true}]}]},
  {t: K[26], dark: false, lignes: [{size: 150, pieces: [{t: K[26], txt: 'vous', e: 'monte'}, {t: mi(26, 27), txt: 'validez.', e: 'balayage'}]}]},
  {
    t: K[27],
    dark: true,
    lignes: [
      {
        size: 260,
        colle: true,
        pieces: [
          {t: K[27], txt: 'EL', e: 'chute', accent: true},
          {t: K[28], txt: 'Z', e: 'monte', accent: true},
          {t: K[29], txt: 'A', e: 'zoom', accent: true},
          {t: K[30], txt: 'K.', e: 'glitch', accent: true},
        ],
      },
    ],
  },
];
const COUPS = K;

/** Texte avec le point final magenta (ou encre/blanc si le mot est déjà en couleur). */
const couleurs = (p: Piece, dark: boolean) => {
  const fg = p.col ?? (p.accent ? C.mag : dark ? '#FFFFFF' : C.ink);
  const point = p.col || p.accent ? (dark ? '#FFFFFF' : C.ink) : C.mag;
  return {fg, point};
};
const Coloré: React.FC<{txt: string; fg: string; point: string}> = ({txt, fg, point}) => {
  const fin = txt.endsWith('.');
  return (
    <span style={{color: fg}}>
      {fin ? txt.slice(0, -1) : txt}
      {fin && <span style={{color: point}}>.</span>}
    </span>
  );
};

const PieceVue: React.FC<{p: Piece; t: number; dark: boolean; size: number; id: string}> = ({p, t, dark, size, id}) => {
  const lt = t - p.t;
  const fl = lt * FPS;
  const {fg, point} = couleurs(p, dark);
  const avant = lt < 0;
  let style: React.CSSProperties = {};
  let contenu: React.ReactNode = <Coloré txt={p.txt} fg={fg} point={point} />;
  let cache = false; // masque (overflow hidden) pour l'entrée « monte »
  let filtreSvg: React.ReactNode = null;

  if (!avant) {
    switch (p.e) {
      case 'slam': {
        const q = P(fl, 0, 6, OUT);
        style = {transform: `scale(${L(1.5, 1, q)})`, filter: `blur(${(1 - q) * 18}px)`, opacity: clamp(q * 3)};
        break;
      }
      case 'gauche':
      case 'droite': {
        const q = P(fl, 0, 7, OUT);
        const s = p.e === 'gauche' ? -1 : 1;
        style = {transform: `translateX(${s * (1 - q) * 700}px) skewX(${-s * (1 - q) * 14}deg)`, filter: `blur(${(1 - q) * 12}px)`};
        break;
      }
      case 'chute': {
        const q = spring({frame: fl, fps: FPS, config: {damping: 11, stiffness: 220, mass: 0.6}});
        style = {transform: `translateY(${(1 - q) * -520}px)`, opacity: clamp(fl / 2)};
        break;
      }
      case 'monte': {
        const q = P(fl, 0, 7, OUT);
        cache = true;
        style = {transform: `translateY(${(1 - q) * 105}%)`};
        break;
      }
      case 'lettres': {
        const lettres = [...p.txt];
        contenu = (
          <>
            {lettres.map((c, i) => {
              const q = P(fl, i * 1.2, 7, OUT);
              const estPoint = c === '.' && i === lettres.length - 1;
              return (
                <span key={i} style={{display: 'inline-block', color: estPoint ? point : fg, transform: `translateY(${(1 - q) * 90}px) rotate(${(1 - q) * 10}deg)`, opacity: q}}>
                  {c}
                </span>
              );
            })}
          </>
        );
        break;
      }
      case 'tape': {
        const n = Math.min(p.txt.length, Math.floor(fl * 1.8) + 1);
        const fini = n >= p.txt.length;
        contenu = (
          <>
            <Coloré txt={p.txt.slice(0, n)} fg={fg} point={point} />
            <span style={{display: 'inline-block', width: size * 0.07, height: size * 0.8, marginLeft: size * 0.05, verticalAlign: '-8%', background: C.mag, opacity: !fini || Math.floor(t * 4) % 2 === 0 ? 1 : 0}} />
          </>
        );
        break;
      }
      case 'zoom': {
        const q = spring({frame: fl, fps: FPS, config: {damping: 14, stiffness: 200, mass: 0.7}});
        style = {transform: `scale(${q}) rotate(${(1 - q) * -16}deg)`, opacity: clamp(fl / 2)};
        break;
      }
      case 'flip': {
        const q = P(fl, 0, 9, OUT);
        style = {transform: `perspective(900px) rotateX(${(1 - q) * -95}deg)`, transformOrigin: '50% 100%', opacity: clamp(q * 2)};
        break;
      }
      case 'balayage': {
        const q = P(fl, 0, 8, OUT);
        style = {clipPath: `inset(-20% ${(1 - q) * 100}% -20% 0)`};
        break;
      }
      case 'espacement': {
        const q = P(fl, 0, 14, OUT);
        style = {letterSpacing: `${L(0.5, -0.055, q)}em`, filter: `blur(${(1 - q) * 14}px)`, opacity: clamp(q * 1.5)};
        break;
      }
      case 'brouille': {
        const n = p.txt.length;
        const resolu = Math.floor(fl * 1.4);
        const alpha = 'abcdefghijklmnopqrstuvwxyz#%&@*';
        const txt = [...p.txt].map((c, i) => (i < resolu || c === ' ' || c === '.' ? c : alpha[Math.floor(random(`b${i}-${Math.floor(fl)}`) * alpha.length)])).join('');
        contenu = <Coloré txt={txt} fg={fg} point={point} />;
        style = {opacity: clamp(fl / 2)};
        void n;
        break;
      }
      case 'glitch': {
        const amp = Math.max(0, 70 * Math.exp(-lt * 7)) + (Math.floor(fl) % 4 === 0 ? 30 : 0) * Math.exp(-lt * 2.5);
        const q = P(fl, 0, 5, OUT);
        filtreSvg = (
          <svg width="0" height="0" style={{position: 'absolute'}}>
            <filter id={id} x="-20%" y="-40%" width="140%" height="180%">
              <feTurbulence type="turbulence" baseFrequency="0.0001 0.2" numOctaves="1" seed={Math.floor(fl / 2) % 9} />
              <feDisplacementMap in="SourceGraphic" scale={amp} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
        );
        style = {filter: `url(#${id})`, transform: `scale(${L(1.15, 1, q)})`};
        break;
      }
    }
  }

  const span = (
    <span style={{display: 'inline-block', whiteSpace: 'pre', opacity: avant ? 0 : undefined, ...style}}>
      {contenu}
    </span>
  );
  return (
    <span style={{display: 'inline-block', position: 'relative', overflow: cache ? 'hidden' : 'visible', verticalAlign: 'top', padding: cache ? '0 0.04em 0.12em' : 0, margin: cache ? '0 -0.04em -0.12em' : 0}}>
      {filtreSvg}
      {span}
    </span>
  );
};

const SceneVue: React.FC<{s: Scene; t: number; idx: number}> = ({s, t, idx}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 160}}>
    {s.lignes.map((l, li) => (
      <div key={li} style={{fontFamily: D, fontWeight: 800, fontSize: l.size, letterSpacing: '-0.055em', lineHeight: 1.1, whiteSpace: 'nowrap', display: 'flex', gap: l.colle ? 0 : l.size * 0.22, justifyContent: 'center'}}>
        {l.pieces.map((p, pi) => (
          <PieceVue key={pi} p={p} t={t} dark={s.dark} size={l.size} id={`gl-${idx}-${li}-${pi}`} />
        ))}
      </div>
    ))}
  </div>
);

export const DevScenes: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const FIN = FIN_V2;
  const i = SCENES.reduce((acc, s, k) => (t >= s.t ? k : acc), 0);
  const s = SCENES[i];
  const dernier = COUPS.reduce((acc, c) => (t >= c ? c : acc), -1);
  const kick = dernier < 0 ? 0 : Math.exp(-(t - dernier) * 18);
  const amp = s.secousse && t - s.t < 0.4 ? s.secousse : 6;
  const sh = t < FIN ? kick * amp : 0;

  return (
    <AbsoluteFill style={{background: C.ink}}>
      {t < FIN ? (
        <AbsoluteFill style={{background: s.dark ? C.ink : C.paper, transform: `translate(${sh * (random('sx' + i + Math.floor(t * 30)) - 0.5) * 2}px, ${sh}px)`}}>
          <Etoiles t={t} dark={s.dark} />
          <Repere dark={s.dark} />
          <SceneVue key={i} s={s} t={t} idx={i} />
        </AbsoluteFill>
      ) : (
        <Fin t={t} fin={FIN} sous="POUR LES RÉGIES ROMANDES" />
      )}
      <Grain />
      <Audio src={staticFile('dev/song_souphics.wav')} />
    </AbsoluteFill>
  );
};

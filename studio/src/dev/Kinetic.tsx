import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {P, L, clamp, OUT, INOUT} from '../elzak2/fx';

/** « Je ne code pas. » : typo cinétique calée sur musique_v1 (120 BPM, temps à 0,04 + 0,5·k s, arrêt sec à 12,3 s). */
export const FPS = 30;
export const DUREE = 15.0;
export const TOTAL = Math.round(DUREE * FPS);

export const C = {
  paper: '#F3F1F4',
  ink: '#07060A',
  mag: '#DE72E8',
  mag2: '#C93FD4',
  violet: '#5B4BF0',
};
export const D = "'Hanken Grotesk', sans-serif";
export const S = "'Inter', sans-serif";

type Mode = 'slam' | 'type' | 'warp' | 'slide' | 'grow' | 'glitch';
type Mot = {t: number; txt: string; dark: boolean; mode?: Mode; size?: number; accent?: boolean; y?: number; col?: string};

// Temps de la musique : 0,04 s + n × 0,5 s (demi-temps à +0,25).
const b = (n: number) => 0.04 + n * 0.5;

const MOTS_V1: Mot[] = [
  {t: b(0), txt: 'je', dark: false, size: 200},
  {t: b(0.5), txt: 'ne', dark: false, size: 200},
  {t: b(1), txt: 'code', dark: false, size: 230},
  {t: b(2), txt: 'pas.', dark: true, size: 300, mode: 'grow'},
  {t: b(4), txt: 'je', dark: false, size: 220},
  {t: b(4.5), txt: 'construis.', dark: true, size: 190, mode: 'warp', accent: true},
  {t: b(8), txt: 'logiciels.', dark: false, size: 170},
  {t: b(9), txt: 'CRM.', dark: true, size: 260, mode: 'slide'},
  {t: b(10), txt: 'automatisations.', dark: false, size: 118, mode: 'type'},
  {t: b(11), txt: 'agents IA.', dark: true, size: 170},
  {t: b(12), txt: 'sur mesure.', dark: false, size: 160},
  {t: b(13), txt: 'précision.', dark: true, size: 165},
  {t: b(14), txt: 'vitesse.', dark: false, size: 185, mode: 'slide'},
  {t: b(15), txt: 'ton temps.', dark: true, size: 170},
  {t: b(17), txt: 'rendu.', dark: false, size: 260, mode: 'grow', accent: true},
  {t: b(19), txt: 'je suis', dark: true, size: 180},
  {t: b(20), txt: 'développeur.', dark: true, size: 140, mode: 'type'},
  {t: b(22), txt: 'chez', dark: false, size: 200},
  {t: b(22.5), txt: 'ELZAK.', dark: true, size: 250, mode: 'glitch', accent: true},
];
const FIN_V1 = 12.3; // arrêt sec de la musique → carton final

// V2 : « Original audio » de souphics (Instagram). Le morceau accélère : coups de 0,8 s → 0,25 s.
// Coups mesurés (s, après découpe à 1,80 s de l'enregistrement) :
export const K = [0.06, 0.87, 1.71, 2.47, 3.15, 3.7, 4.26, 4.77, 5.24, 5.7, 6.12, 6.51, 6.91, 7.28, 7.63, 8.0, 8.33, 8.65, 8.98, 9.3, 9.56, 9.88, 10.16, 10.44, 10.72, 10.95, 11.23, 11.48, 11.74, 11.97, 12.2];
const MOTS_V2: Mot[] = [
  {t: K[0], txt: 'je', dark: false, size: 200},
  {t: K[1], txt: 'ne', dark: false, size: 200},
  {t: K[2], txt: 'code', dark: false, size: 230},
  {t: K[3], txt: 'pas.', dark: true, size: 300, mode: 'grow'},
  {t: K[4], txt: 'je', dark: false, size: 220},
  {t: K[5], txt: 'construis.', dark: true, size: 190, mode: 'warp', accent: true},
  {t: K[6], txt: 'logiciels.', dark: false, size: 170},
  {t: K[7], txt: 'CRM.', dark: true, size: 260, mode: 'slide'},
  {t: K[8], txt: 'automatisations.', dark: false, size: 118},
  {t: K[9], txt: 'agents IA.', dark: true, size: 170},
  {t: K[10], txt: 'applis.', dark: false, size: 200},
  {t: K[11], txt: 'sur mesure.', dark: true, size: 160},
  {t: K[12], txt: 'API.', dark: false, size: 260, mode: 'slide'},
  {t: K[13], txt: 'data.', dark: true, size: 240},
  {t: K[14], txt: 'design.', dark: false, size: 210},
  {t: K[15], txt: 'précision.', dark: true, size: 165},
  {t: K[16], txt: 'vitesse.', dark: false, size: 185, mode: 'slide'},
  {t: K[17], txt: 'fiable.', dark: true, size: 210},
  {t: K[18], txt: 'simple.', dark: false, size: 210},
  {t: K[19], txt: 'ton', dark: true, size: 240},
  {t: K[20], txt: 'temps.', dark: true, size: 240},
  {t: K[21], txt: 'rendu.', dark: false, size: 260, mode: 'grow', accent: true},
  {t: K[23], txt: 'je suis', dark: true, size: 190},
  {t: K[24], txt: 'développeur.', dark: false, size: 140},
  {t: K[26], txt: 'chez', dark: true, size: 210},
  {t: K[27], txt: 'EL', dark: true, size: 250, accent: true},
  {t: K[28], txt: 'ELZ', dark: true, size: 250, accent: true},
  {t: K[29], txt: 'ELZA', dark: true, size: 250, accent: true},
  {t: K[30], txt: 'ELZAK.', dark: true, size: 250, mode: 'glitch', accent: true},
];
export const FIN_V2 = 12.46;

// V3 : même son, texte pour les régies immobilières romandes.
const ROUGE = '#F0444C';
const MOTS_V3: Mot[] = [
  {t: K[0], txt: 'lundi.', dark: false, size: 220},
  {t: K[1], txt: '8h.', dark: false, size: 300, mode: 'grow'},
  {t: K[2], txt: '40 e-mails.', dark: true, size: 175, col: ROUGE},
  {t: K[3], txt: 'déjà.', dark: false, size: 240, mode: 'grow'},
  {t: K[4], txt: 'locataires.', dark: true, size: 160},
  {t: K[5], txt: 'pannes.', dark: false, size: 210, mode: 'slide'},
  {t: K[6], txt: 'chauffage.', dark: true, size: 170},
  {t: K[7], txt: 'baux.', dark: false, size: 240},
  {t: K[8], txt: 'visites.', dark: true, size: 200},
  {t: K[9], txt: 'dossiers.', dark: false, size: 180},
  {t: K[10], txt: 'relances.', dark: true, size: 180, mode: 'slide'},
  {t: K[11], txt: 'garanties.', dark: false, size: 170},
  {t: K[12], txt: 'états des lieux.', dark: true, size: 125},
  {t: K[13], txt: 'décomptes.', dark: false, size: 160},
  {t: K[14], txt: 'clés.', dark: true, size: 240},
  {t: K[15], txt: 'urgences.', dark: false, size: 180, col: ROUGE},
  {t: K[16], txt: 'encore.', dark: true, size: 170},
  {t: K[17], txt: 'encore.', dark: false, size: 215},
  {t: K[18], txt: 'encore.', dark: true, size: 265},
  {t: K[19], txt: 'STOP.', dark: false, size: 330, mode: 'grow', accent: true},
  {t: K[21], txt: 'votre régie', dark: true, size: 160},
  {t: K[22], txt: 'trie.', dark: false, size: 250},
  {t: K[23], txt: 'répond.', dark: true, size: 230},
  {t: K[24], txt: 'classe.', dark: false, size: 230},
  {t: K[25], txt: 'toute seule.', dark: true, size: 165, accent: true},
  {t: K[26], txt: 'vous validez.', dark: false, size: 150},
  {t: K[27], txt: 'EL', dark: true, size: 250, accent: true},
  {t: K[28], txt: 'ELZ', dark: true, size: 250, accent: true},
  {t: K[29], txt: 'ELZA', dark: true, size: 250, accent: true},
  {t: K[30], txt: 'ELZAK.', dark: true, size: 250, mode: 'glitch', accent: true},
];

export type Version = {mots: Mot[]; fin: number; audio: string; coups: number[]; sous?: string};
export const V1: Version = {mots: MOTS_V1, fin: FIN_V1, audio: 'dev/musique_v1.mp3', coups: Array.from({length: 25}, (_, n) => 0.04 + n * 0.5)};
export const V2: Version = {mots: MOTS_V2, fin: FIN_V2, audio: 'dev/song_souphics.wav', coups: K};
export const V3: Version = {mots: MOTS_V3, fin: FIN_V2, audio: 'dev/song_souphics.wav', coups: K, sous: 'POUR LES RÉGIES ROMANDES'};

/** Le point final en magenta : la signature visuelle de toute la vidéo. */
const Txt: React.FC<{txt: string; accent?: boolean; dark: boolean; n?: number; col?: string}> = ({txt, accent, dark, n, col}) => {
  const vis = n === undefined ? txt : txt.slice(0, n);
  const point = vis.endsWith('.');
  const corps = point ? vis.slice(0, -1) : vis;
  const fg = col ?? (accent ? C.mag : dark ? '#FFFFFF' : C.ink);
  return (
    <span style={{color: fg}}>
      {corps}
      {point && <span style={{color: accent ? (dark ? '#FFFFFF' : C.ink) : C.mag}}>.</span>}
    </span>
  );
};

export const Etoiles: React.FC<{t: number; dark: boolean}> = ({t, dark}) => (
  <AbsoluteFill>
    {Array.from({length: 70}).map((_, i) => {
      const x = random('x' + i) * 1080;
      const y0 = random('y' + i) * 1920;
      const v = 6 + random('v' + i) * 22;
      const s = 1.5 + random('s' + i) * 3;
      const y = (((y0 - t * v) % 1920) + 1920) % 1920;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + random('w' + i) * 3) + i));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 9, background: dark ? '#fff' : C.ink, opacity: (dark ? 0.55 : 0.28) * tw}} />;
    })}
  </AbsoluteFill>
);

export const Grain: React.FC = () => (
  <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <svg width="100%" height="100%">
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={useCurrentFrame() % 8} />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  </AbsoluteFill>
);

/** Repère discret en haut à droite, comme la référence (mais pour ELZAK). */
export const Repere: React.FC<{dark: boolean}> = ({dark}) => (
  <div style={{position: 'absolute', top: 300, right: 96, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14}}>
    <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 54, height: 54, filter: dark ? 'none' : 'brightness(0.9)'}} />
    <div style={{fontFamily: S, fontWeight: 600, fontSize: 22, letterSpacing: '0.12em', color: dark ? 'rgba(255,255,255,0.85)' : 'rgba(7,6,10,0.75)'}}>ELZAK · DEV</div>
  </div>
);

const MotVue: React.FC<{m: Mot; t: number; tFin: number}> = ({m, t, tFin}) => {
  const lt = t - m.t; // temps local
  const mode = m.mode ?? 'slam';
  const size = m.size ?? 180;
  const y = m.y ?? 820;
  let tf = '';
  let filtre = '';
  let n: number | undefined;
  let op = 1;

  if (mode === 'slam') {
    const p = P(lt * FPS, 0, 6, OUT);
    tf = `scale(${L(1.35, 1, p)})`;
    filtre = `blur(${(1 - p) * 16}px)`;
    op = clamp(p * 3);
  } else if (mode === 'grow') {
    const p = P(lt * FPS, 0, 7, OUT);
    const lent = lt * 0.05;
    tf = `scale(${L(0.6, 1, p) + lent})`;
    filtre = `blur(${(1 - p) * 12}px)`;
  } else if (mode === 'slide') {
    const p = P(lt * FPS, 0, 7, OUT);
    const sortie = P((t - (tFin - 0.12)) * FPS, 0, 4, INOUT);
    tf = `translateX(${(1 - p) * 520 - sortie * 700}px) skewX(${(1 - p) * -12 + sortie * 12}deg)`;
    filtre = `blur(${(1 - p) * 10 + sortie * 14}px)`;
  } else if (mode === 'type') {
    const lettres = [...m.txt].length;
    n = Math.min(lettres, Math.floor(lt * FPS * 1.6) + 1);
    tf = `scale(${1 + lt * 0.02})`;
  } else if (mode === 'warp' || mode === 'glitch') {
    const p = P(lt * FPS, 0, 8, OUT);
    tf = `scale(${L(1.12, 1, p) + lt * 0.035})`;
    filtre = `url(#warp-${mode})`;
  }

  // Curseur de saisie pour les mots tapés.
  const curseur = mode === 'type' && Math.floor(t * 4) % 2 === 0;

  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - size * 0.6, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div style={{fontFamily: D, fontWeight: 800, fontSize: size, letterSpacing: '-0.055em', lineHeight: 1.05, whiteSpace: 'nowrap', transform: tf, filter: filtre || undefined}}>
        <Txt txt={m.txt} accent={m.accent || !!m.col} dark={m.dark} n={n} col={m.col} />
        {mode === 'type' && <span style={{display: 'inline-block', width: size * 0.07, height: size * 0.82, marginLeft: size * 0.06, verticalAlign: '-8%', background: C.mag, opacity: curseur ? 1 : 0}} />}
      </div>
    </div>
  );
};

/** Filtres SVG : distorsion « liquide » qui se résorbe (construis.) et déchirure glitch (ELZAK.). */
const Filtres: React.FC<{t: number; mots: Mot[]}> = ({t, mots}) => {
  const mw = mots.find((m) => m.mode === 'warp');
  const mg = mots.find((m) => m.mode === 'glitch');
  const lw = mw ? t - mw.t : 99;
  const lg = mg ? t - mg.t : -1;
  const warp = Math.max(0, 70 * Math.exp(-lw * 3.2)) + 4 * Math.max(0, Math.sin(lw * 6)) * (lw < 1.75 ? 1 : 0);
  const pulse = lg < 0 ? 0 : (Math.floor(lg * 15) % 5 === 0 ? 46 : 0) * Math.exp(-lg * 1.2) + Math.max(0, 60 * Math.exp(-lg * 6));
  return (
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <filter id="warp-warp" x="-20%" y="-40%" width="140%" height="180%">
        <feTurbulence type="fractalNoise" baseFrequency={`0.008 ${0.02 + 0.01 * Math.sin(lw * 3)}`} numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale={warp} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="warp-glitch" x="-20%" y="-40%" width="140%" height="180%">
        <feTurbulence type="turbulence" baseFrequency="0.0001 0.18" numOctaves="1" seed={Math.floor(lg * 15) % 9} />
        <feDisplacementMap in="SourceGraphic" scale={pulse} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
};

/** Carton final : arrêt sec de la musique → logo ELZAK + elzak.ch. */
export const Fin: React.FC<{t: number; fin: number; sous?: string}> = ({t, fin, sous}) => {
  const lt = t - fin;
  const flash = Math.max(0, 1 - lt * 6);
  const pm = P(lt * FPS, 0, 14, OUT);
  const pw = P(lt * FPS, 6, 16, OUT);
  const pu = P(lt * FPS, 16, 16, OUT);
  const ps = P(lt * FPS, 26, 16, OUT);
  const sortie = P((t - 14.5) * FPS, 0, 14, INOUT);
  return (
    <AbsoluteFill style={{background: C.ink, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', width: 1400, height: 1400, left: -160, top: 260, borderRadius: '50%', background: `radial-gradient(circle, rgba(222,114,232,${0.28 * pm}) 0%, rgba(91,75,240,${0.14 * pm}) 38%, rgba(7,6,10,0) 68%)`}} />
      <Etoiles t={t} dark />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - sortie, transform: `translateY(-60px) scale(${1 - sortie * 0.04})`}}>
        <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 250, height: 250, transform: `scale(${L(0.4, 1, pm)}) rotate(${(1 - pm) * -30}deg)`, opacity: clamp(pm * 2)}} />
        <div style={{marginTop: 60, fontFamily: D, fontWeight: 700, fontSize: 200, letterSpacing: `${L(0.3, 0.06, pw)}em`, lineHeight: 1, opacity: pw, filter: `blur(${(1 - pw) * 14}px)`, color: '#fff'}}>
          ELZAK
        </div>
        <div style={{marginTop: 46, height: 4, width: 420 * pu, borderRadius: 4, background: `linear-gradient(90deg, ${C.violet}, ${C.mag})`}} />
        <div style={{marginTop: 46, fontFamily: S, fontWeight: 500, fontSize: 58, letterSpacing: '0.02em', color: '#fff', opacity: pu, transform: `translateY(${(1 - pu) * 24}px)`}}>
          elzak.ch
        </div>
        <div style={{marginTop: 22, fontFamily: S, fontWeight: 500, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.55)', opacity: ps}}>
          {sous ?? 'LOGICIELS SUR MESURE · SION'}
        </div>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

export const DevKinetic: React.FC<{v: Version}> = ({v}) => {
  const MOTS = v.mots;
  const FIN = v.fin;
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = MOTS.reduce((acc, m, k) => (t >= m.t ? k : acc), 0);
  const m = MOTS[i];
  const tFin = i + 1 < MOTS.length ? MOTS[i + 1].t : FIN;
  // Micro-secousse caméra sur chaque coup (kick).
  const dernier = v.coups.reduce((acc, c) => (t >= c ? c : acc), -1);
  const ph = dernier < 0 ? 9 : t - dernier;
  const kick = Math.exp(-ph * 18);
  const sh = t < FIN ? kick * 5 : 0;

  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Filtres t={t} mots={MOTS} />
      {t < FIN ? (
        <AbsoluteFill style={{background: m.dark ? C.ink : C.paper, transform: `translate(${sh * (random('sx' + i) - 0.5)}px, ${sh}px)`}}>
          <Etoiles t={t} dark={m.dark} />
          <Repere dark={m.dark} />
          <MotVue key={i} m={m} t={t} tFin={tFin} />
        </AbsoluteFill>
      ) : (
        <Fin t={t} fin={FIN} sous={v.sous} />
      )}
      <Grain />
      <Audio src={staticFile(v.audio)} />
    </AbsoluteFill>
  );
};

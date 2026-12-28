// « agence-elzak » V3 — images en rapport avec chaque phrase (films d'entreprise libres de droits, Prelinger 1941–1952 + Lumière 1895),
// logiciel Elzak affiché sans aucun glissement ni flou, musique de la réf. seulement dans l'aperçu hors git. V2 conservée dans Film2.tsx.
// (en-tête V2 :) mouvements MESURÉS sur la réf. (mesures/mesure_tout.py, planches à 30 i/s) + extraits de films du domaine public.
// V1 conservée dans Film.tsx.
// (en-tête V1 :) reconstruction de la pub d'une agence IA (réf. reel 720x1280, 30 i/s, 57,2 s ; hors git : references/ref-0223/ref.mp4).
// Structure de la réf. : 0–2,93 s plan filmé plein écran 9:16 + citation ; ensuite la pub est une vidéo 16:9 posée au centre du 9:16
// (bande 720x405 à y = 437,5 → chez nous 1080x608 à y = 656, dessinée en 1920x1080 puis réduite ×0,5625), bandes noires dessus/dessous.
// 53,2 s → fin de la pub (la suite = carte ajoutée par Instagram, non reprise).
// Chaque plan est écrit dans le TEMPS DE LA RÉFÉRENCE (relevé image par image, planches 5 i/s + images clés) ; le temps de notre film est
// converti en temps de réf. par des ancres posées sur les mots de la voix (Gabriel) ↔ mots de la voix de la réf. (même méthode que dev-zachary V3).
// Coupe : le plan « vous et vos équipes » (réf. 38,35–40,0) est retiré (pas de fausse équipe : décision de Zachary).
// Personnes / extraits : vidéos et photos Pexels choisies par Zachary (licence Pexels), détourées (rembg) et passées en noir et blanc.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Audio} from 'remotion';
import {LOGOS} from '../connect-elzak/logos';

const FPS = 30;
// ancres [temps de notre film, temps de la réf.] ; deux ancres au même temps = coupe
const ANCRES: [number, number][] = [
  [0, 0], [2.93, 2.93], [3.48, 3.40], [4.40, 4.16], [5.64, 5.18], [7.02, 6.20], [8.22, 7.22], [9.06, 7.90], [9.88, 8.66], [10.78, 9.46],
  [11.82, 10.32], [12.50, 11.48], [13.48, 12.54], [14.00, 13.10], [14.54, 13.62], [15.60, 14.42], [16.20, 15.20], [17.00, 16.34],
  [17.68, 17.38], [18.42, 18.20], [20.04, 19.68], [20.90, 20.50], [21.60, 21.54], [22.48, 22.28], [23.90, 23.14], [25.34, 23.94],
  [26.22, 24.90], [27.24, 25.74], [28.32, 26.60], [28.94, 27.50], [29.70, 28.06], [30.40, 28.98], [30.92, 29.10], [31.80, 30.12],
  [32.84, 30.86], [33.84, 31.74], [35.00, 32.86], [35.96, 33.72], [36.72, 34.40], [37.88, 35.48], [38.72, 36.66], [39.38, 37.34],
  [40.95, 38.34], [40.95, 40.00], [41.22, 40.30], [42.56, 41.36], [43.25, 42.34], [43.25, 42.40], [43.52, 42.46], [44.42, 43.48],
  [45.00, 44.45], [45.72, 44.74], [47.40, 45.74], [48.16, 46.62], [49.38, 47.72], [50.06, 49.04], [50.38, 49.44], [54.14, 53.20],
];
export const FILM_AG3 = {w: 1080, h: 1920, fps: FPS, duree: Math.round(54.14 * FPS)};
const versRef = (t: number) => {
  for (let i = ANCRES.length - 1; i > 0; i--) {
    const [a0, r0] = ANCRES[i - 1], [a1, r1] = ANCRES[i];
    if (t >= a0 && a1 > a0 && t <= a1) return r0 + (r1 - r0) * (t - a0) / (a1 - a0);
  }
  return t >= ANCRES[ANCRES.length - 1][0] ? ANCRES[ANCRES.length - 1][1] : 0;
};
const versNous = (r: number) => {   // premier temps de notre film qui montre r
  for (let i = 1; i < ANCRES.length; i++) {
    const [a0, r0] = ANCRES[i - 1], [a1, r1] = ANCRES[i];
    if (a1 > a0 && r >= r0 && r <= r1) return a0 + (a1 - a0) * (r - r0) / (r1 - r0);
  }
  return 0;
};

const SERIF = 'Instrument AE', GROT = 'Hanken AE', IN = 'Inter AE';
const VIOLET = '#5B4BF0', ENCRE = '#121018', NUIT = '#100E16', BEIGE = '#E4E0D6';
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ap = (T: number, t0: number, d = 0.18) => eo((T - t0) / d);

// ---------- briques ----------
let FID = 0;
const FlouH: React.FC<{b: number; children: React.ReactNode; style?: React.CSSProperties}> = ({b, children, style}) => {
  const [id] = useState(() => `fh${FID++}`);
  return <AbsoluteFill style={style}>
    <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${b.toFixed(2)} 0`} /></filter></svg>
    <AbsoluteFill style={{filter: b > 0.3 ? `url(#${id})` : undefined}}>{children}</AbsoluteFill>
  </AbsoluteFill>;
};

// plan avec entrée / sortie « fouettées » (glissement horizontal + flou de vitesse), comme toutes les transitions de la réf.
// Mesuré sur la réf. (planches 30 i/s, ex. 3,2–4,0 s et 6,1–6,9 s) :
// - le FOND (beige / grille / nuit) ne bouge jamais pendant une transition : seuls les objets partent et arrivent ;
// - sortie : 4 images (0,13 s), départ lent puis accélération vers la gauche (≈ p^2,5), trace floue sur toute la largeur ;
// - entrée : 3 images (0,10 s), arrivée de la droite (≈ 380 px en 1920) qui freine, très floue puis nette ;
// - entre deux transitions, la caméra ne s'arrête jamais : dérive vers la gauche ≈ 130 px/s (dxΣ −40 à −90 px par plan à 720 de large)
//   et poussée lente ≈ +3 %/s (échelle ×1,02 à ×1,09 par plan).
const Plan: React.FC<{T: number; a: number; b: number; children: React.ReactNode; fond?: string; entree?: number; sortie?: number; dir?: number; derive?: number}> =
  ({T, a, b, children, fond, entree = 0.1, sortie = 0.13, dir = 1, derive = 1}) => {
  if (T < a - 0.001 || T > b + 0.001) return null;
  const estFond = (k: React.ReactNode) => React.isValidElement(k) && (k.type === FondBeige || k.type === FondGrille || k.type === FondNuit);
  const kids = React.Children.toArray(children);
  const pi = entree > 0 ? cl((T - a) / entree) : 1, po = sortie > 0 ? cl((T - (b - sortie)) / sortie) : 0;
  const x = (1 - eo(pi)) * 380 * dir - Math.pow(po, 2.5) * 1900 * dir;
  const bl = (1 - eo(pi)) * 110 + Math.pow(po, 1.6) * 170;
  // dérive plafonnée comme dans la réf. : un plan long ne part pas plus loin (dxΣ ≈ −100 à −150 px en 1920 même sur 2,5 s)
  const u = T - a, e = 1 - Math.exp(-u / 1.3), dx = (60 - 150 * e) * derive, sc = 1 + 0.06 * e * derive;
  return <AbsoluteFill style={{background: fond, overflow: 'hidden'}}>
    {kids.filter(estFond)}
    <FlouH b={bl}><AbsoluteFill style={{transform: `translateX(${x + dx}px) scale(${sc})`, transformOrigin: '20% 50%'}}>{kids.filter((k) => !estFond(k))}</AbsoluteFill></FlouH>
  </AbsoluteFill>;
};

const FondBeige: React.FC = () => <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 70% at 50% 45%, #E9E5DB 0%, ${BEIGE} 55%, #C9C5BB 100%)`}}>
  {[640, 1280].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,.05)'}} />)}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, height: 2, background: 'rgba(0,0,0,.05)'}} />
  {Array.from({length: 13}, (_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 150, bottom: 34, width: 2, height: 14, background: 'rgba(0,0,0,.08)'}} />)}
</AbsoluteFill>;
const FondGrille: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 45%, #F4F4F6 0%, #E9E9EC 70%, #D9D9DE 100%)'}}>
  <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(0,0,0,.035) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.035) 2px, transparent 2px)', backgroundSize: '96px 96px'}} />
  {[[300, 150], [1600, 150], [300, 930], [1600, 930]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 30, height: 30,
    borderLeft: i % 2 === 0 ? '3px solid rgba(0,0,0,.18)' : undefined, borderRight: i % 2 ? '3px solid rgba(0,0,0,.18)' : undefined,
    borderTop: i < 2 ? '3px solid rgba(0,0,0,.18)' : undefined, borderBottom: i >= 2 ? '3px solid rgba(0,0,0,.18)' : undefined}} />)}
  <div style={{position: 'absolute', left: 60, top: 40, fontFamily: 'monospace', fontSize: 18, color: 'rgba(0,0,0,.28)', letterSpacing: 2}}>PLANCHE 02 — CE QUE L'IA FAIT, AUJOURD'HUI</div>
</AbsoluteFill>;
const FondNuit: React.FC = () => <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 45% 45%, #1A1724 0%, ${NUIT} 70%, #08070C 100%)`}} />;

// mot en italique (serif) qui arrive flou + gris puis se pose
// tailles relevées sur la réf. : ses mots sont ≈ 1,25× (italique) et 1,15× (gras) plus grands que ceux de la V1
const K_ITAL = 1.25, K_GRAS = 1.15;
const mix = (c: string, p: number) => c === ENCRE ? `rgb(${Math.round(150 - 132 * p)},${Math.round(146 - 130 * p)},${Math.round(140 - 116 * p)})` : c;
const motStyle = (T: number, t0: number, ital: boolean, c: string): React.CSSProperties => {
  const p = ap(T, t0, 0.07), g = ap(T, t0, ital ? 0.14 : 0.07);
  return {opacity: T < t0 ? 0 : (c === ENCRE || !ital ? 1 : 0.45 + 0.55 * g), color: ital ? mix(c, g) : c, filter: `blur(${(1 - p) * 12}px)`, transform: `translateX(${(1 - p) * 60}px)`, display: 'inline-block'};
};
const Ital: React.FC<{T: number; t0: number; x: number; y: number; fs: number; children: React.ReactNode; c?: string; d?: number}> = ({T, t0, x, y, fs, children, c = ENCRE}) => {
  if (T < t0) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * K_ITAL, lineHeight: 1, whiteSpace: 'nowrap', ...motStyle(T, t0, true, c)}}>{children}</div>;
};
const Gras: React.FC<{T: number; t0: number; x: number; y: number; fs: number; children: React.ReactNode; c?: string; d?: number}> = ({T, t0, x, y, fs, children, c = ENCRE, d = 0.16}) => {
  if (T < t0) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: GROT, fontWeight: 700, fontSize: fs * K_GRAS, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: '-0.035em', ...motStyle(T, t0, false, c)}}>{children}</div>;
};
// mot surligné (violet ELZAK) qui se tape lettre à lettre, la barre suit
const Surligne: React.FC<{T: number; t0: number; t1: number; x: number; y: number; fs: number; texte: string; fond?: string; c?: string}> = ({T, t0, t1, x, y, fs, texte, fond = VIOLET, c = '#fff'}) => {
  const p = cl((T - t0) / Math.max(0.01, t1 - t0));
  if (p <= 0) return null;
  const n = Math.max(1, Math.round(p * texte.length));
  return <div style={{position: 'absolute', left: x, top: y, background: fond, padding: `${fs * 0.1}px ${fs * 0.16}px ${fs * 0.14}px`, fontFamily: GROT, fontWeight: 700,
    fontSize: fs, lineHeight: 1, color: c, whiteSpace: 'pre', letterSpacing: '-0.035em'}}>{texte.slice(0, n)}{n < texte.length && <span style={{opacity: 0.35}}>{texte[n]}</span>}</div>;
};
const Legende: React.FC<{T: number; t0: number; t1: number; y: number; texte: string; c?: string; fs?: number}> = ({T, t0, t1, y, texte, c = ENCRE, fs = 54}) => {
  const p = cl((T - t0) / Math.max(0.01, t1 - t0));
  if (p <= 0) return null;
  const n = Math.round(p * texte.length);
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: fs, color: c, letterSpacing: '-0.02em'}}>
    {texte.slice(0, n)}<span style={{display: 'inline-block', width: fs * 0.18, height: fs * 0.9, background: VIOLET, marginLeft: 4, verticalAlign: '-0.1em'}} /></div>;
};

const Decoupe: React.FC<{src: string; x: number; y: number; h: number; T?: number; t0?: number; flip?: boolean; z?: number}> = ({src, x, y, h, T = 99, t0 = 0, flip, z = 0}) => {
  const p = ap(T, t0, 0.2);
  return <Img src={staticFile(`agence-elzak/${src}.png`)} style={{position: 'absolute', left: x, top: y, height: h, opacity: p, zIndex: z,
    filter: `contrast(1.08) brightness(1.02) blur(${(1 - p) * 8}px) drop-shadow(0 18px 30px rgba(0,0,0,.18))`,
    transform: `translateY(${(1 - p) * 40}px) scaleX(${flip ? -1 : 1})`}} />;
};

// photo / vidéo posée comme un tirage (bord blanc, scotch violet, légère rotation)
const Tirage: React.FC<{x: number; y: number; w: number; h: number; rot: number; children: React.ReactNode; T: number; t0: number}> = ({x, y, w, h, rot, children, T, t0}) => {
  const p = ap(T, t0, 0.25);
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', padding: 14, boxSizing: 'border-box',
    transform: `rotate(${rot}deg) scale(${0.92 + 0.08 * p})`, opacity: p, boxShadow: '0 30px 60px rgba(0,0,0,.22), 0 6px 14px rgba(0,0,0,.12)'}}>
    <div style={{width: '100%', height: '100%', overflow: 'hidden', filter: 'grayscale(1) contrast(1.15)', position: 'relative'}}>{children}</div>
    <div style={{position: 'absolute', left: w * 0.42, top: -16, width: 130, height: 34, background: 'rgba(91,75,240,.85)', transform: 'rotate(-3deg)'}} />
  </div>;
};

const Pastille: React.FC<{x: number; y: number; texte: string; T: number; t0: number; coche?: boolean; sur?: string; w?: number; fs?: number; icone?: boolean; sombre?: boolean}> =
  ({x, y, texte, T, t0, coche, sur, w, fs = 30, icone, sombre}) => {
  const p = ap(T, t0, 0.2);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, background: '#fff', borderRadius: 10, padding: '14px 20px', boxSizing: 'border-box',
    boxShadow: sombre ? '0 10px 30px rgba(0,0,0,.45)' : '0 10px 24px rgba(0,0,0,.10), 0 2px 5px rgba(0,0,0,.06)', opacity: p,
    transform: `translateY(${(1 - p) * 24}px) scale(${0.94 + 0.06 * p})`, display: 'flex', alignItems: 'center', gap: 14, fontFamily: IN, fontWeight: 600, fontSize: fs, color: ENCRE, whiteSpace: 'nowrap'}}>
    {icone && <div style={{width: fs * 1.25, height: fs * 1.25, borderRadius: 8, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile('agence-elzak/elzak-mark.svg')} style={{width: '78%', filter: 'grayscale(1) brightness(3)'}} /></div>}
    <div style={{flex: 1}}>{sur && <div style={{fontSize: fs * 0.45, color: '#8A8794', letterSpacing: 1.5, marginBottom: 4}}>{sur}</div>}{texte}</div>
    {coche !== undefined && <div style={{width: fs * 0.95, height: fs * 0.95, borderRadius: 5, border: `2px solid ${coche ? VIOLET : '#C9C7CF'}`, background: coche ? VIOLET : 'transparent',
      color: '#fff', fontSize: fs * 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{coche ? '✓' : ''}</div>}
  </div>;
};

const Robot: React.FC<{taille: number; style?: React.CSSProperties}> = ({taille, style}) =>
  <Img src={staticFile('agence-elzak/elzak-mark.svg')} style={{width: taille, height: taille, ...style}} />;
const Tuile: React.FC<{taille: number; style?: React.CSSProperties}> = ({taille, style}) =>
  <div style={{width: taille, height: taille, borderRadius: taille * 0.22, background: 'linear-gradient(150deg,#6A48EE,#2A1784)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: `0 ${taille * 0.08}px ${taille * 0.2}px rgba(42,23,132,.35)`, ...style}}><Robot taille={taille * 0.74} /></div>;
const Nom: React.FC<{fs: number; c?: string; n?: number}> = ({fs, c = '#16279B', n = 5}) =>
  <span style={{fontFamily: IN, fontWeight: 700, fontSize: fs, color: c, letterSpacing: '0.07em', whiteSpace: 'nowrap'}}>{'ELZAK'.slice(0, n)}</span>;

// icônes génériques au trait
const ICONES: Record<string, string> = {
  doc: 'M6 2h8l4 4v16H6z M14 2v4h4 M9 12h6 M9 16h6',
  cal: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M3 20h18',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  phone: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z',
  folder: 'M3 6h6l2 2h10v12H3z',
  cart: 'M3 4h3l3 12h10l2-8H7 M10 20a1 1 0 1 0 0 .1 M18 20a1 1 0 1 0 0 .1',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4',
  code: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  chat: 'M4 4h16v12H9l-5 4z M8 9h8 M8 12h5',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
};
const Icone: React.FC<{nom: string; taille: number; c?: string; sw?: number}> = ({nom, taille, c = ENCRE, sw = 1.8}) =>
  <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={ICONES[nom]} /></svg>;
const Logo: React.FC<{nom: keyof typeof LOGOS; taille: number; c: string}> = ({nom, taille, c}) =>
  <svg width={taille} height={taille} viewBox="0 0 24 24"><path d={LOGOS[nom]} fill={c} /></svg>;
type App = {logo?: keyof typeof LOGOS; icone?: string; c: string};
const APPS: App[] = [
  {logo: 'gmail', c: '#EA4335'}, {icone: 'cal', c: VIOLET}, {logo: 'sheets', c: '#34A853'}, {icone: 'doc', c: '#3155CE'}, {logo: 'whatsapp', c: '#25D366'},
  {logo: 'notion', c: '#111'}, {icone: 'user', c: '#C93FD4'}, {logo: 'agenda', c: '#4285F4'}, {icone: 'chart', c: VIOLET}, {icone: 'cart', c: '#16279B'},
  {icone: 'box', c: '#3155CE'}, {icone: 'phone', c: '#25A06B'}, {icone: 'folder', c: '#E39B2D'}, {icone: 'globe', c: VIOLET}, {icone: 'bell', c: '#C93FD4'},
];
const TuileApp: React.FC<{a: App; taille: number; style?: React.CSSProperties}> = ({a, taille, style}) =>
  <div style={{width: taille, height: taille, borderRadius: taille * 0.22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(0,0,0,.12), 0 2px 4px rgba(0,0,0,.08)', ...style}}>
    {a.logo ? <Logo nom={a.logo} taille={taille * 0.56} c={a.c} /> : <Icone nom={a.icone!} taille={taille * 0.56} c={a.c} sw={2.1} />}</div>;

const Vid: React.FC<{src: string; refA: number; style?: React.CSSProperties; debut?: number}> = ({src, refA, style, debut = 0}) => {
  const a = Math.round(versNous(refA) * FPS);
  return <Sequence from={a}><OffthreadVideo src={staticFile(`agence-elzak/${src}.mp4`)} startFrom={Math.round(debut * FPS)} muted
    style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} /></Sequence>;
};
// ligne de mots qui arrivent un par un (espacement naturel)
const Mots: React.FC<{T: number; x: number; y: number; fs: number; mots: [string, number][]; ital?: boolean; c?: string}> = ({T, x, y, fs, mots, ital, c = ENCRE}) =>
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: fs * (ital ? 0.22 : 0.24), whiteSpace: 'nowrap', fontFamily: ital ? SERIF : GROT, fontStyle: ital ? 'italic' : 'normal',
    fontWeight: ital ? 400 : 700, fontSize: fs * (ital ? K_ITAL : K_GRAS), lineHeight: 1, color: c, letterSpacing: ital ? 0 : '-0.035em'}}>
    {mots.map(([m, t0], i) => <span key={i} style={motStyle(T, t0, !!ital, c)}>{m}</span>)}</div>;

// ---------- plans (temps de la réf.) ----------
const Bande: React.FC<{T: number}> = ({T}) => {
  const tags = (rows: string[][], y0: number, vit: number) => rows.map((r, i) => <div key={i} style={{position: 'absolute', left: -200 - ((T * vit + i * 90) % 300), top: y0 + i * 118, display: 'flex', gap: 26}}>
    {r.concat(r).map((s, j) => <div key={j} style={{position: 'relative', width: 330, height: 100, flex: 'none'}}>
      <Pastille x={0} y={0} texte={s} T={T} t0={6.28 + (j % 6) * 0.03} coche sur={['DEMANDES', 'CLIENTS', 'ÉQUIPE', 'BUREAU'][j % 4]} fs={28} w={330} /></div>)}</div>);
  return <>
    {tags([['Demande classée', 'Fiche client à jour', 'Réponse préparée', 'Résumé rédigé', 'E-mail trié', 'Rendez-vous noté'],
      ['Devis préparé', 'Relance préparée', 'Planning à jour', 'Dossier complété', 'Facture rapprochée', 'Stock à jour']], 26, 120)}
    {tags([['Rapport rédigé', 'Demande classée', 'Réponse préparée', 'Commande saisie', 'Client ajouté', 'Tâche terminée']], 900, -90)}
  </>;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS, T = versRef(t);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* 0 – 2,93 : plan filmé plein écran + citation */}
    {T < 2.93 && <AbsoluteFill>
      <OffthreadVideo src={staticFile('agence-elzak/c_intro.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.85) brightness(.92) sepia(.12)'}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 68, lineHeight: 1.34, color: '#fff',
        letterSpacing: '-0.02em', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
        « On n'a pas besoin<br />d'un logiciel sur mesure,<br />on a déjà <span style={{background: VIOLET, padding: '0 10px', textShadow: 'none'}}>ChatGPT.</span> »</div>
    </AbsoluteFill>}

    {T >= 2.93 && <div style={{position: 'absolute', left: 0, top: 656, width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0', overflow: 'hidden', background: BEIGE}}>
      <Contenu T={T} />
    </div>}
    <Audio src={staticFile('agence-elzak/mix.wav')} />
  </AbsoluteFill>;
};

const Contenu: React.FC<{T: number}> = ({T}) => <>
  {/* OK, */}
  <Plan T={T} a={2.93} b={3.36} entree={0}><FondBeige />
    <div style={{position: 'absolute', left: 250, top: 300, fontFamily: SERIF, fontStyle: 'italic', fontSize: 300, color: ENCRE}}>OK,</div>
    <Decoupe src="cut_v02_1" x={1020} y={70} h={1030} /></Plan>
  {/* vous savez */}
  <Plan T={T} a={3.36} b={3.78}><FondBeige />
    <Decoupe src="cut_v03_2" x={60} y={40} h={1080} />
    <Mots T={T} x={990} y={440} fs={135} ital mots={[['vous', 3.40], ['savez', 3.52]]} /></Plan>
  {/* utiliser */}
  <Plan T={T} a={3.78} b={4.30}><FondBeige />
    <Gras T={T} t0={3.80} x={150} y={400} fs={190}>utiliser</Gras>
    <Decoupe src="cut_v07_6" x={1080} y={250} h={830} /></Plan>
  {/* ChatGPT */}
  <Plan T={T} a={4.30} b={5.12}><FondBeige />
    <Decoupe src="cut_v02_4" x={160} y={60} h={1050} />
    <div style={{position: 'absolute', left: 1210, top: 150, opacity: ap(T, 4.38)}}><Icone nom="chat" taille={250} c={ENCRE} sw={1.4} /></div>
    <Surligne T={T} t0={4.36} t1={4.5} x={940} y={455} fs={170} texte="ChatGPT" />
    <Pastille x={1040} y={760} texte="Écris-moi un mail" T={T} t0={4.6} fs={26} />
    <Pastille x={1450} y={830} texte="Résume ce texte" T={T} t0={4.85} fs={26} /></Plan>
  {/* Mais est-ce que vous savez vraiment */}
  <Plan T={T} a={5.12} b={6.24}><FondBeige />
    <Decoupe src="cut_v03_0" x={1150} y={40} h={1110} />
    {(() => {const r = ap(T, 5.98, 0.12); return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080,
      transform: `translate(${-30 * r}px, ${-10 * r}px) scale(${1 - 0.1 * r})`, transformOrigin: '10% 25%'}}>
      <Mots T={T} x={300} y={250} fs={135} ital mots={[['Mais', 5.18], ['est-ce', 5.34], ['que', 5.42]]} />
      <Mots T={T} x={420} y={410} fs={135} ital mots={[['vous', 5.55], ['savez', 5.68]]} /></div>;})()}
    <Surligne T={T} t0={6.0} t1={6.2} x={260} y={600} fs={125} texte="vraiment" /></Plan>
  {/* tout ce que l'IA peut faire aujourd'hui ? */}
  <Plan T={T} a={6.24} b={7.86}><FondBeige />
    <Bande T={T} />
    {(() => {const z = cl((T - 7.74) / 0.12); return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + z * 1.6})`, transformOrigin: '30% 45%'}}>
      <Mots T={T} x={70} y={360} fs={168} mots={[['tout', 6.36], ['ce', 6.52], ['que', 6.6], ["l'IA", 6.70]]} />
      <Surligne T={T} t0={6.95} t1={7.2} x={70} y={575} fs={150} texte="peut faire" />
      <Ital T={T} t0={7.18} x={850} y={590} fs={150}>aujourd'hui ?</Ital></div>;})()}</Plan>
  {/* Elle lit. */}
  <Plan T={T} a={7.86} b={8.72} entree={0.08}><FondGrille />
    <div style={{position: 'absolute', left: 350, top: 220, width: 1200, height: 140, background: '#fff', borderRadius: 14, boxShadow: '0 16px 40px rgba(0,0,0,.08)',
      display: 'flex', alignItems: 'center', padding: '0 40px', boxSizing: 'border-box', fontFamily: IN, fontWeight: 500, fontSize: 40, color: ENCRE, opacity: ap(T, 7.9)}}>
      <span style={{position: 'absolute', top: 20, left: 40, fontSize: 15, letterSpacing: 2, color: '#9A98A3'}}>INSTRUCTION</span>
      {'Que disent les demandes reçues aujourd\u2019hui ?'.slice(0, Math.round(cl((T - 7.92) / 0.3) * 46))}
      <div style={{marginLeft: 'auto', width: 52, height: 52, borderRadius: 10, background: VIOLET, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>→</div></div>
    {T > 8.2 && <div style={{position: 'absolute', left: 390, top: 460, fontFamily: IN, fontWeight: 500, fontSize: 36, color: ENCRE, opacity: ap(T, 8.2)}}>
      <span style={{fontSize: 15, letterSpacing: 2, color: '#9A98A3', display: 'block', marginBottom: 12}}>RÉPONSE · EXEMPLE</span>
      3 demandes clients : 2 devis à préparer, 1 rendez-vous à fixer.</div>}
    <Surligne T={T} t0={8.38} t1={8.55} x={390} y={580} fs={34} texte="Les réponses sont préparées." />
    <Legende T={T} t0={7.95} t1={8.15} y={930} texte="Elle lit." />
    {T > 8.5 && <div style={{position: 'absolute', left: 960 - 400 * ap(T, 8.5, 0.2), top: 480 - 400 * ap(T, 8.5, 0.2), width: 800 * ap(T, 8.5, 0.2), height: 800 * ap(T, 8.5, 0.2),
      borderRadius: '50%', background: 'rgba(40,36,60,.55)', filter: 'blur(20px)'}} />}</Plan>
  {/* Elle prépare. */}
  <Plan T={T} a={8.72} b={9.47} entree={0}><FondGrille />
    {(() => {const g = cl((T - 9.36) / 0.11); const r = 384 * (1 - 0.15 * g);
      const pts: [number, number][] = [[-250, 0], [-60, -140], [-60, 0], [-60, 140], [170, -230], [170, -90], [170, 40], [170, 160], [170, 260]];
      return <div style={{position: 'absolute', left: 960 - r, top: 470 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: g > 0 ? `rgb(${30 + 120 * g},${28 + 120 * g},${50 + 110 * g})` : '#1C1A3A',
        boxShadow: '0 30px 60px rgba(20,18,50,.3)', overflow: 'hidden'}}>
        <svg width={2 * r} height={2 * r} viewBox="-384 -384 768 768">
          {pts.slice(1).map(([x, y], i) => {const src = i < 3 ? pts[0] : pts[1 + Math.min(2, Math.floor((i - 3) / 2))]; const p = ap(T, 8.8 + i * 0.06, 0.2);
            return <path key={i} d={`M${src[0]},${src[1]} C${(src[0] + x) / 2},${src[1]} ${(src[0] + x) / 2},${y} ${src[0] + (x - src[0]) * p},${src[1] + (y - src[1]) * p}`} stroke={i === 5 ? VIOLET : 'rgba(255,255,255,.5)'} strokeWidth={i === 5 ? 4 : 2} fill="none" />;})}
          {pts.map(([x, y], i) => <rect key={i} x={x - 7} y={y - 7} width={14} height={14} fill="#fff" opacity={ap(T, 8.78 + i * 0.05)} />)}
          {['ANALYSER', 'ORGANISER', 'PRÉPARER', 'VÉRIFIER', 'ACCORD'].map((s, i) => <text key={s} x={195} y={-225 + i * 122} fill="rgba(255,255,255,.6)" fontSize={18} fontFamily="monospace" opacity={ap(T, 9.0 + i * 0.05)}>{s}</text>)}
        </svg></div>;})()}
    <Legende T={T} t0={8.85} t1={9.05} y={930} texte="Elle prépare." /></Plan>
  {/* Elle résume ! */}
  <Plan T={T} a={9.47} b={9.98} entree={0.05}><FondGrille />
    <Pastille x={430} y={230} w={820} texte="Demandes classées" sur="01 · CLIENTS" T={T} t0={9.5} coche fs={42} />
    <Pastille x={470} y={390} w={820} texte="Réponses préparées" sur="02 · E-MAILS" T={T} t0={9.6} coche fs={42} />
    <Pastille x={490} y={550} w={820} texte="Résumé de la journée" sur="03 · RAPPORT" T={T} t0={9.72} coche={T > 9.9} fs={42} />
    <div style={{position: 'absolute', left: 160, top: 320, width: 110, height: 110, borderRadius: 26, border: '6px solid rgba(255,255,255,.8)', opacity: .7}} />
    <Legende T={T} t0={9.6} t1={9.8} y={930} texte="Elle résume !" /></Plan>
  {/* Non ! (extraits) */}
  <Plan T={T} a={9.98} b={11.32} entree={0}>
    <AbsoluteFill style={{filter: 'contrast(1.05) saturate(.75)'}}>{T < 10.6 ? <Vid src="g_non1" refA={9.98} /> : <Vid src="g_non2" refA={10.6} />}</AbsoluteFill>
    {T > 10.36 && <div style={{position: 'absolute', left: 1000, top: 330, background: VIOLET, padding: '22px 60px 38px', fontFamily: GROT, fontWeight: 800, fontSize: 290, lineHeight: 1,
      color: '#fff', letterSpacing: '-0.05em', transform: `scale(${1.25 - 0.25 * ap(T, 10.36, 0.12)})`, opacity: ap(T, 10.36, 0.08)}}>Non.</div>}</Plan>
  {/* vous ne savez pas. */}
  <Plan T={T} a={11.32} b={12.44}><FondBeige />
    <Tirage x={60} y={120} w={1000} h={760} rot={-2.5} T={T} t0={11.36}><Vid src="g_savez" refA={11.32} /></Tirage>
    <Surligne T={T} t0={11.5} t1={11.62} x={760} y={690} fs={110} texte="Non." />
    <Ital T={T} t0={11.55} x={1180} y={230} fs={140}>vous ne</Ital><Ital T={T} t0={11.85} x={1180} y={400} fs={140}>savez</Ital>
    {T > 12.15 && <div style={{position: 'absolute', left: 1300, top: 590, background: '#1C1A3A', color: '#fff', fontFamily: GROT, fontWeight: 700, fontSize: 140, padding: '6px 26px 22px',
      letterSpacing: '-0.04em', opacity: ap(T, 12.15, 0.06)}}>pas.</div>}</Plan>
  {/* parce que vous êtes concentré */}
  <Plan T={T} a={12.44} b={13.62}><FondBeige />
    <Tirage x={780} y={150} w={1020} h={760} rot={3} T={T} t0={12.5}>
      <Vid src="g_concentre" refA={12.44} /></Tirage>
    {T > 13.15 && <svg style={{position: 'absolute', left: 860, top: 160}} width={720} height={720}><circle cx={360} cy={360} r={330} stroke={VIOLET} strokeWidth={14} fill="none"
      strokeDasharray={2074} strokeDashoffset={2074 * (1 - ap(T, 13.15, 0.3))} transform="rotate(-90 360 360)" /></svg>}
    <Pastille x={1450} y={110} texte="Devis à finir" sur="9 H 10" T={T} t0={12.9} coche={false} fs={28} />
    <Pastille x={1080} y={880} texte="Client à rappeler" sur="9 H 25" T={T} t0={13.0} coche={false} fs={28} />
    <Ital T={T} t0={12.55} x={90} y={240} fs={140}>parce que</Ital><Ital T={T} t0={12.95} x={90} y={400} fs={140}>vous êtes</Ital>
    <Surligne T={T} t0={13.12} t1={13.4} x={90} y={575} fs={160} texte="concentré" /></Plan>
  {/* sur votre travail (bureau) */}
  <Plan T={T} a={13.62} b={14.66} fond={NUIT}>
    <AbsoluteFill style={{filter: 'grayscale(1) brightness(.78) contrast(1.15)'}}><Vid src="g_travail" refA={13.62} /></AbsoluteFill>
    <div style={{position: 'absolute', left: 60, top: 70, fontFamily: 'monospace', fontSize: 20, color: 'rgba(255,255,255,.55)', letterSpacing: 2}}>■ ARCHIVE 1941 · UNE SEMAINE AU BUREAU (EXEMPLE)</div>
    {(() => {const J = ['LUN', 'MAR', 'MER', 'JEU', 'VEN']; const G = [['Devis', 'Stocks', '', 'Appels', 'Chantier'], ['', 'Relances', 'E-mails', '', 'Réunion'], ['', 'Stocks', 'Factures', '', 'Chantier'],
      ['E-mails', '', 'Planning', 'Planning', ''], ['Devis', '', 'Factures', 'Appels', ''], ['E-mails', 'Relances', '', 'Planning', 'Réunion']];
      return <div style={{position: 'absolute', left: 860, top: 80}}>
        {J.map((j, i) => <div key={j} style={{position: 'absolute', left: i * 196, top: 0, fontFamily: 'monospace', fontSize: 18, color: 'rgba(255,255,255,.6)'}}>{j}</div>)}
        {G.map((r, y) => r.map((s, x) => s && <div key={`${x}${y}`} style={{position: 'absolute', left: x * 196, top: 40 + y * 152, width: 180, height: 136, background: (x + y * 3) % 7 === 2 ? VIOLET : '#fff',
          color: (x + y * 3) % 7 === 2 ? '#fff' : ENCRE, fontFamily: IN, fontWeight: 600, fontSize: 26, padding: 14, boxSizing: 'border-box', opacity: ap(T, 13.66 + ((x * 7 + y * 3) % 10) * 0.03, 0.1),
          borderBottom: '3px solid rgba(0,0,0,.1)'}}>{s}</div>))}</div>;})()}
    <Ital T={T} t0={13.72} x={70} y={420} fs={130} c="#fff">sur votre</Ital><Gras T={T} t0={13.98} x={70} y={570} fs={190} c="#fff">travail</Gras></Plan>
  {/* et vous n'avez pas le temps. */}
  <Plan T={T} a={14.66} b={16.36}><FondBeige />
    <Tirage x={90} y={90} w={1010} h={780} rot={-1.8} T={T} t0={14.7}><Vid src="g_temps" refA={14.66} /></Tirage>
    
    <Ital T={T} t0={14.8} x={1290} y={210} fs={140}>et vous</Ital><Ital T={T} t0={15.0} x={1290} y={370} fs={140}>n'avez</Ital>
    <Surligne T={T} t0={15.18} t1={15.45} x={1040} y={590} fs={140} texte="pas le temps." /></Plan>
  {/* Nous… */}
  <Plan T={T} a={16.36} b={17.16}><FondBeige />
    <Ital T={T} t0={16.45} x={640} y={60} fs={160}>Nous…</Ital>
    {(() => {const p = ap(T, 16.5, 0.25); return <div style={{position: 'absolute', left: 560, top: 250 + (1 - p) * 60, width: 800, height: 800, borderRadius: '50%', overflow: 'hidden', opacity: p,
      border: '12px solid #fff', boxShadow: '0 30px 60px rgba(0,0,0,.2)', filter: `blur(${(1 - p) * 8}px)`}}>
      <Img src={staticFile('agence-elzak/zach_rond.jpg')} style={{position: 'absolute', width: '100%', height: '100%', left: 0, top: 0, filter: 'grayscale(1) contrast(1.12)'}} /></div>;})()}</Plan>
  {/* logo ELZAK */}
  <Plan T={T} derive={0} a={17.16} b={18.36} entree={0} sortie={0}><FondGrille />
    {(() => {const p = ap(T, 17.16, 0.3); return <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 50,
      transform: `scale(${2.2 - 1.2 * p})`, filter: `blur(${(1 - p) * 30}px)`, opacity: 0.3 + 0.7 * p}}>
      <Tuile taille={250} /><Nom fs={190} /></div>;})()}
    <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 56, color: ENCRE, opacity: ap(T, 17.4)}}>
      <span style={{borderBottom: `5px solid ${VIOLET}`}}>elzak.ch</span></div></Plan>
  {/* Et c'est exactement là qu'on vous accompagne. */}
  <Plan T={T} derive={0} a={18.36} b={20.44} entree={0}><FondGrille />
    {(() => {const p = ap(T, 18.36, 0.3); return <div style={{position: 'absolute', left: 0, right: 0, top: 360 + 30 * p, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 - 6 * p,
      transform: `scale(${1 - 0.45 * p})`}}><Tuile taille={250} /><Nom fs={190} /></div>;})()}
    <div style={{position: 'absolute', left: 0, right: 0, top: 650, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 32, color: ENCRE}}><span style={{borderBottom: `3px solid ${VIOLET}`}}>elzak.ch</span></div>
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
      {[[420, 250, 760, 450], [1480, 230, 1170, 450], [560, 760, 780, 560], [1430, 790, 1160, 560]].map(([x1, y1, x2, y2], i) =>
        <path key={i} d={`M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`} stroke={ENCRE} strokeWidth={3} strokeDasharray="10 10" fill="none"
          strokeDashoffset={-T * 40} opacity={ap(T, 18.6 + i * 0.25)} />)}</svg>
    <Decoupe src="cut_v02_0" x={40} y={-30} h={560} T={T} t0={18.6} />
    <Decoupe src="cut_v03_3" x={1500} y={-20} h={600} T={T} t0={18.85} />
    <Decoupe src="cut_v07_6" x={60} y={560} h={520} T={T} t0={19.3} />
    <Decoupe src="cut_v03_7" x={1560} y={540} h={620} T={T} t0={19.6} />
    <Pastille x={330} y={420} texte="Devis" T={T} t0={19.95} fs={26} /><Pastille x={1500} y={430} texte="Relances" T={T} t0={20.0} fs={26} />
    <Pastille x={420} y={900} texte="Planning" T={T} t0={20.05} fs={26} /><Pastille x={1390} y={940} texte="Suivi client" T={T} t0={20.1} fs={26} />
    <Legende T={T} t0={18.4} t1={20.0} y={890} texte="Et c'est exactement là qu'on vous accompagne." fs={40} /></Plan>
  {/* On construit */}
  <Plan T={T} a={20.44} b={21.32}><FondNuit />
    <Mots T={T} x={150} y={400} fs={140} ital c="#fff" mots={[['On', 20.55], ['construit', 20.68]]} />
    <Surligne T={T} t0={21.0} t1={21.3} x={150} y={580} fs={130} texte="votre logiciel," />
    {[['robot', 1060, 120], ['code', 1340, 330], ['gear', 1120, 580]].map(([n, x, y], i) => {const p = ap(T, 20.62 + i * 0.12, 0.2);
      return <div key={n as string} style={{position: 'absolute', left: x as number, top: (y as number) + (1 - p) * 60, width: 210, height: 210, borderRadius: 40, background: '#fff', opacity: p,
        transform: `rotate(${(1 - p) * 30 - 4 + i * 4}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.4)'}}>
        {n === 'robot' ? <Robot taille={140} /> : <Icone nom={n as string} taille={120} c={i === 1 ? VIOLET : ENCRE} sw={1.6} />}</div>;})}</Plan>
  {/* de A à Z */}
  <Plan T={T} a={21.32} b={23.02}><FondBeige />
    <Decoupe src="cut_v03_7" x={1180} y={50} h={1110} />
    <Ital T={T} t0={21.4} x={150} y={170} fs={130}>votre</Ital><Gras T={T} t0={21.56} x={150} y={320} fs={190}>logiciel,</Gras>
    <Surligne T={T} t0={22.2} t1={22.5} x={150} y={560} fs={190} texte="de A à Z." /></Plan>
  {/* On comprend votre métier */}
  <Plan T={T} a={23.02} b={23.94}><FondNuit />
    <Ital T={T} t0={23.1} x={150} y={320} fs={140} c="#fff">On comprend</Ital>
    <Surligne T={T} t0={23.32} t1={23.6} x={150} y={500} fs={170} texte="votre métier." />
    <svg style={{position: 'absolute', left: 1360, top: 330}} width={480} height={400}>{Array.from({length: 24}, (_, i) => {const h = 40 + 300 * Math.abs(Math.sin(i * 1.7 + T * 9) * Math.sin(i * 0.4 + 1));
      return <rect key={i} x={i * 20} y={200 - h / 2} width={9} height={h} rx={4} fill={i % 6 === 3 ? VIOLET : '#fff'} opacity={ap(T, 23.1 + i * 0.01)} />;})}</svg></Plan>
  {/* On conçoit. */}
  <Plan T={T} a={23.94} b={24.82}><FondBeige />
    <Ital T={T} t0={23.98} x={150} y={250} fs={150}>On</Ital>
    <Surligne T={T} t0={24.1} t1={24.35} x={130} y={450} fs={150} texte="conçoit." />
    {(() => {const N: [string, number, number][] = [['E-mails', 960, 220], ['Devis', 1370, 150], ['Planning', 1640, 360], ['Clients', 1100, 470], ['Factures', 1440, 560], ['Stocks', 1020, 780], ['Relances', 1560, 820]];
      const L = [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [4, 6], [3, 5], [5, 6], [2, 4]];
      return <>{<svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>{L.map(([a, b], i) => <line key={i} x1={N[a][1] + 70} y1={N[a][2] + 30} x2={N[a][1] + 70 + (N[b][1] - N[a][1]) * ap(T, 24.05 + i * 0.04, 0.25)}
        y2={N[a][2] + 30 + (N[b][2] - N[a][2]) * ap(T, 24.05 + i * 0.04, 0.25)} stroke={ENCRE} strokeWidth={3} strokeDasharray="9 9" />)}</svg>}
        {N.map(([s, x, y], i) => <div key={s} style={{position: 'absolute', left: x, top: y, padding: '12px 22px', borderRadius: 8, background: i === 4 ? '#1C1A3A' : '#fff', color: i === 4 ? '#fff' : ENCRE,
          fontFamily: IN, fontWeight: 600, fontSize: 30, boxShadow: '0 8px 20px rgba(0,0,0,.1)', opacity: ap(T, 24.0 + i * 0.05), borderRight: `6px solid ${VIOLET}`}}>{s}</div>)}</>;})()}</Plan>
  {/* On développe vos premiers outils sur mesure */}
  <Plan T={T} a={24.82} b={26.72}><FondNuit />
    <Ital T={T} t0={24.92} x={130} y={140} fs={130} c="#fff">On développe</Ital>
    <Ital T={T} t0={25.3} x={130} y={290} fs={130} c="#fff">vos premiers</Ital>
    <Surligne T={T} t0={25.72} t1={25.95} x={115} y={470} fs={200} texte="outils" />
    <Gras T={T} t0={26.1} x={130} y={750} fs={110} c="#fff">sur mesure</Gras>
    {['Outil devis', 'Relances automatiques', 'Planning équipe', 'Rapports'].map((s, i) =>
      <Pastille key={s} x={1180 + (i % 2) * 90} y={150 + i * 205} w={580} texte={s} T={T} t0={25.05 + i * 0.32} icone fs={38} sombre />)}</Plan>
  {/* connectés à vos logiciels */}
  <Plan T={T} a={26.72} b={27.96}><FondBeige />
    <Ital T={T} t0={26.85} x={110} y={300} fs={125}>connectés à vos</Ital>
    <Surligne T={T} t0={27.45} t1={27.75} x={100} y={460} fs={170} texte="logiciels" />
    {APPS.map((a, i) => {const p = ap(T, 26.9 + (i % 5) * 0.06 + Math.floor(i / 5) * 0.12, 0.2);
      return <div key={i} style={{position: 'absolute', left: 1180 + (i % 5) * 150, top: 160 + Math.floor(i / 5) * 190 + (1 - p) * 40, opacity: p}}><TuileApp a={a} taille={130} /></div>;})}</Plan>
  {/* puis les suivants ! */}
  <Plan T={T} a={27.96} b={28.9}><FondNuit />
    {[['Outil stocks', 'Outil factures', 'Assistant e-mails', 'Suivi clients'], ['Fiche client', 'Commandes', 'Tableau de bord', 'Demandes'], ['Contrats', 'Site web', 'Rendez-vous', 'Rapports']].map((r, y) =>
      r.map((s, x) => <Pastille key={s} x={60 + x * 460 + (y === 1 ? 50 : 0)} y={y === 2 ? 880 : 60 + y * 150} w={400} texte={s} T={T} t0={28.0 + (y * 4 + x) * 0.03} icone fs={30} sombre />))}
    <Ital T={T} t0={28.05} x={130} y={510} fs={150} c="#fff">puis les</Ital>
    <Surligne T={T} t0={28.3} t1={28.55} x={640} y={480} fs={180} texte="suivants !" /></Plan>
  {/* Et on centralise tout dans une seule et même application. */}
  <Plan T={T} derive={0} a={28.9} b={31.34} sortie={0.1}><FondBeige />
    {(() => {const c = cl((T - 28.95) / 0.65); const fin = cl((T - 29.55) / 0.1);
      return <>{APPS.map((a, i) => {const ang = i / 15 * Math.PI * 2 + c * 1.6, R = 400 * (1 - Math.pow(c, 3)) * (0.6 + 0.4 * eo(cl((T - 28.9) / 0.2)));
        return <div key={i} style={{position: 'absolute', left: 1440 + Math.cos(ang) * R - 55, top: 520 + Math.sin(ang) * R - 55, opacity: 1 - fin}}><TuileApp a={a} taille={110} /></div>;})}
        {T > 29.5 && <div style={{position: 'absolute', left: 1440 - 210, top: 520 - 210, width: 420, height: 420, borderRadius: 90, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,.18), inset 0 0 0 14px #F1EFEA',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${0.7 + 0.3 * ap(T, 29.5, 0.2)})`}}>
          <Tuile taille={170} /><Nom fs={58} /><div style={{fontFamily: IN, fontWeight: 600, fontSize: 26, color: '#55525E'}}>elzak.ch</div></div>}</>;})()}
    <Ital T={T} t0={28.98} x={110} y={180} fs={120}>Et on</Ital><Ital T={T} t0={29.1} x={400} y={180} fs={120}>centralise</Ital>
    <Ital T={T} t0={29.6} x={110} y={320} fs={120}>tout dans</Ital>
    <Surligne T={T} t0={30.1} t1={30.62} x={95} y={480} fs={100} texte="une seule et même" />
    <Gras T={T} t0={30.7} x={110} y={630} fs={150}>application.</Gras>
    {T > 31.2 && <AbsoluteFill style={{background: '#F3F3F5', opacity: cl((T - 31.2) / 0.14)}} />}</Plan>
  {/* Tout vit dans votre logiciel Elzak, sur mesure */}
  <Plan T={T} derive={0} a={31.34} b={34.42} entree={0} sortie={0}>
    <AbsoluteFill style={{background: '#F3F3F5'}} />
    {(() => {const sh = [['arpit-elzak/o_sa-supervision.jpg', 31.34, 32.5], ['arpit-elzak/o_client.jpg', 32.5, 33.42], ['arpit-elzak/o_sa-taches.jpg', 33.42, 34.42]] as const;
      // fenêtre fixe, nette : seule une poussée très lente (×1,00 → ×1,035) et des fondus enchaînés de 0,2 s entre écrans
      const z = 1 + 0.035 * cl((T - 31.34) / 3.08), apparait = ap(T, 31.34, 0.3);
      return <div style={{position: 'absolute', left: 230, top: 150, width: 1460, height: 860, borderRadius: 22, overflow: 'hidden', background: '#fff',
        boxShadow: '0 2px 4px rgba(20,18,40,.06), 0 18px 40px rgba(20,18,40,.10), 0 60px 120px rgba(20,18,40,.14)', transform: `scale(${z * (0.985 + 0.015 * apparait)})`, opacity: apparait}}>
        <div style={{height: 50, background: '#F6F6F8', borderBottom: '1px solid #E6E5EA', display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px'}}>
          {['#E5E4EA', '#E5E4EA', '#E5E4EA'].map((c, k) => <div key={k} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
          <div style={{marginLeft: 24, fontFamily: IN, fontSize: 20, color: '#8C8A95'}}>Votre logiciel · Elzak</div></div>
        {sh.map(([src, a, b], k) => {const o = k === 0 ? 1 - cl((T - (b - 0.1)) / 0.2) : (k === sh.length - 1 ? cl((T - (a - 0.1)) / 0.2) : cl((T - (a - 0.1)) / 0.2) * (1 - cl((T - (b - 0.1)) / 0.2)));
          return o > 0 ? <Img key={k} src={staticFile(src)} style={{position: 'absolute', left: 0, top: 50, width: '100%', height: 810, objectFit: 'cover', objectPosition: 'top left', opacity: o}} /> : null;})}
      </div>;})()}
    <Surligne T={T} t0={32.55} t1={32.95} x={230} y={60} fs={62} texte="Votre logiciel Elzak" />
    {T > 33.55 && <div style={{position: 'absolute', right: 120, bottom: 40, background: VIOLET, color: '#fff', fontFamily: GROT, fontWeight: 700, fontSize: 70, padding: '8px 26px 16px', letterSpacing: '-0.03em',
      opacity: ap(T, 33.55, 0.12), filter: `blur(${(1 - ap(T, 33.55, 0.08)) * 10}px)`}}>sur mesure</div>}
    <div style={{position: 'absolute', left: 230, bottom: 30, fontFamily: IN, fontSize: 24, color: '#6B6A73'}}>Écrans produit Elzak · données d'exemple</div></Plan>
  {/* L'IA prépare, vous validez. */}
  <Plan T={T} derive={0} a={34.42} b={36.48} entree={0}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #F7F7F9, #E3E3E8)'}} />
    {(() => {const m = ap(T, 35.1, 0.35); return <div style={{position: 'absolute', left: 480, opacity: 0.0 + m, transform: `scale(${0.98 + 0.02 * m})`, top: 70, width: 960, height: 860, background: '#fff', borderRadius: 16, boxShadow: '0 30px 80px rgba(0,0,0,.12)',
      padding: 48, boxSizing: 'border-box', fontFamily: IN, color: ENCRE}}>
      <div style={{display: 'flex', gap: 10, alignItems: 'center', fontSize: 22, color: '#9A98A3', fontFamily: 'monospace'}}><span style={{color: '#D0CED6'}}>● ● ●</span>&nbsp; super-agent · elzak.ch (démo)</div>
      <div style={{fontSize: 18, letterSpacing: 2, color: '#9A98A3', marginTop: 40}}>À VALIDER · RÉPONSES CLIENTS</div>
      <div style={{fontSize: 36, fontWeight: 500, marginTop: 14, lineHeight: 1.35}}>Une réponse est prête. Elle ne partira qu'après votre accord.</div>
      <div style={{marginTop: 34, background: '#F5F5F7', borderRadius: 10, padding: 28, fontSize: 26, lineHeight: 1.5, color: '#3A3844'}}>
        <div style={{fontFamily: 'monospace', fontSize: 18, color: '#9A98A3', marginBottom: 12}}>À : CLIENT (EXEMPLE) · OBJET : VOTRE DEMANDE</div>
        Bonjour,<br />merci pour votre demande. Voici les prochaines étapes pour avancer sur votre projet…</div>
      <div style={{display: 'flex', gap: 22, marginTop: 40, alignItems: 'center'}}>
        <div style={{background: T > 36.2 ? VIOLET : '#1C1A3A', color: '#fff', fontSize: 28, fontWeight: 600, padding: '18px 34px', borderRadius: 10}}>Valider l'envoi</div>
        <div style={{fontSize: 28, color: '#55525E'}}>Corriger</div></div>
      {T > 35.5 && <svg style={{position: 'absolute', left: 120 + 60 * (1 - ap(T, 35.6, 0.6)), top: 700 + 80 * (1 - ap(T, 35.6, 0.6))}} width={50} height={60} viewBox="0 0 20 24">
        <path d="M2 2l15 11-7 1 4 8-3 1-4-8-5 5z" fill={ENCRE} stroke="#fff" strokeWidth={1.4} /></svg>}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 42}}>
        {T > 35.2 && <>{"L'IA prépare, vous validez.".slice(0, Math.round(cl((T - 35.2) / 0.9) * 27))}<span style={{display: 'inline-block', width: 8, height: 36, background: VIOLET, marginLeft: 4}} /></>}</div>
    </div>;})()}
    {T < 35.2 && <><Gras T={T} t0={34.45} x={110} y={360} fs={110}>L'IA prépare.</Gras><Gras T={T} t0={35.0} x={110} y={500} fs={110} c="#6B6A73">Vous validez.</Gras></>}</Plan>
  {/* Ensuite, */}
  <Plan T={T} a={36.48} b={37.2}><FondNuit />
    <Ital T={T} t0={36.6} x={500} y={400} fs={250} c="#fff" d={0.35}>Ensuite,</Ital>
    {[[460, 450], [1290, 640], [1060, 270]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 12, height: 12, background: VIOLET, opacity: ap(T, 36.55 + i * 0.1)}} />)}</Plan>
  {/* on le met en service avec votre équipe */}
  <Plan T={T} a={37.2} b={38.34}><FondBeige />
    <Ital T={T} t0={37.3} x={120} y={230} fs={130}>on le met</Ital>
    <Surligne T={T} t0={37.5} t1={37.85} x={100} y={400} fs={170} texte="en service" />
    <Gras T={T} t0={37.95} x={120} y={640} fs={80}>avec votre équipe</Gras>
    <div style={{position: 'absolute', left: 1250, top: 170, width: 600, background: '#fff', borderRadius: 14, padding: 34, boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,.12)', opacity: ap(T, 37.25),
      fontFamily: IN, color: ENCRE}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, marginBottom: 20}}><Tuile taille={48} />Mise en service</div>
      {[['01', 'Vos vraies données', 37.6], ['02', 'Votre équipe', 37.85], ['03', 'Accompagnement', 38.2]].map(([n, s, tc]) =>
        <div key={n as string} style={{borderTop: '2px solid #EEEDF1', padding: '20px 0', display: 'flex', alignItems: 'center', fontSize: 32, fontWeight: 500}}>
          <div style={{flex: 1}}><div style={{fontSize: 16, color: '#9A98A3', fontFamily: 'monospace'}}>{n}</div>{s}</div>
          <div style={{width: 36, height: 36, borderRadius: 6, border: `2px solid ${T > (tc as number) ? VIOLET : '#C9C7CF'}`, background: T > (tc as number) ? VIOLET : 'transparent', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{T > (tc as number) ? '✓' : ''}</div></div>)}</div></Plan>
  {/* Le code et les données vous appartiennent. (à la place de « On suit chacun de nos clients ») */}
  <Plan T={T} a={40.0} b={42.34} entree={0.14}><FondBeige />
    <Ital T={T} t0={40.3} x={120} y={220} fs={140}>Le code</Ital>
    <Surligne T={T} t0={40.6} t1={41.0} x={100} y={390} fs={150} texte="et les données" />
    <Gras T={T} t0={41.25} x={120} y={620} fs={100}>vous appartiennent.</Gras>
    {[['code', 'Code source'], ['box', 'Données'], ['user', 'Accès'], ['doc', 'Sans autorisation à demander'], ['folder', 'Tout reprendre'], ['gear', 'À vous dès le solde']].map(([ic, s], i) =>
      <div key={s} style={{position: 'absolute', left: 1240 + (i % 2) * 330, top: 160 + Math.floor(i / 2) * 230, width: 300, height: 190, background: '#fff', borderRadius: 12, boxShadow: '0 12px 30px rgba(0,0,0,.1)',
        opacity: ap(T, 40.35 + i * 0.12), transform: `translateY(${(1 - ap(T, 40.35 + i * 0.12)) * 30}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14,
        fontFamily: IN, fontWeight: 600, fontSize: i > 2 ? 22 : 30, color: ENCRE, textAlign: 'center', padding: 14, boxSizing: 'border-box'}}>
        <Icone nom={ic} taille={64} c={VIOLET} />{s}
        <div style={{position: 'absolute', right: -10, top: -10, width: 34, height: 34, borderRadius: 6, background: VIOLET, color: '#fff', fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div></div>)}</Plan>
  {/* Elzak, c'est Zachary. */}
  <Plan T={T} a={42.34} b={44.47} entree={0.06}><FondBeige />
    <Surligne T={T} t0={42.5} t1={42.9} x={90} y={70} fs={64} texte="Elzak, c'est Zachary." />
    {(() => {const p = ap(T, 42.75, 0.5); const fl = Math.abs(Math.sin(cl((T - 43.1) / 0.5) * Math.PI)) * 24;
      const d = 820 + 90 * cl((T - 43.1) / 1.2);
      return <FlouH b={fl}><div style={{position: 'absolute', left: 960 - d / 2 + (1 - p) * 300, top: 200 + (1 - p) * 120, width: d, height: d, borderRadius: '50%', overflow: 'hidden', opacity: p,
        border: '12px solid #fff', boxShadow: '0 30px 60px rgba(0,0,0,.2)'}}><Img src={staticFile('agence-elzak/zach_rond.jpg')} style={{position: 'absolute', width: '100%', height: '100%', left: 0, top: 0, filter: 'grayscale(1) contrast(1.12)'}} /></div></FlouH>;})()}</Plan>
  {/* bureau + écran : réalisations, puis « Votre entreprise » */}
  <Plan T={T} derive={0} a={44.47} b={48.76} entree={0.1} sortie={0}>
    {(() => {const z = 1 + 0.04 * cl((T - 44.47) / 4.3);
      const caps = ['home', 'nordlys', 'agrumi', 'verge', 'pouterby', 'crm', 'agent'];
      const k = Math.max(0, Math.min(caps.length - 1, Math.floor((T - 44.5) / 0.32)));
      return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
        <Img src={staticFile('agence-elzak/desk.jpg')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, filter: 'brightness(.97) contrast(1.04)'}} />
        <div style={{position: 'absolute', left: 595, top: 283, width: 732, height: 452, overflow: 'hidden', background: '#fff'}}>
          {T < 46.62 ? <Img src={staticFile(`arpit-elzak/${caps[k]}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
            : <div style={{position: 'absolute', inset: 0, background: '#F6F6F8', fontFamily: IN}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 120, background: '#EEEEF2', padding: 16, boxSizing: 'border-box'}}><Robot taille={30} /></div>
              <div style={{position: 'absolute', left: 150, top: 40, fontSize: 40, fontWeight: 600, color: ENCRE}}>{'Votre entreprise'.slice(0, Math.round(cl((T - 46.75) / 0.6) * 16))}
                <span style={{display: 'inline-block', width: 5, height: 36, background: VIOLET, marginLeft: 3}} /></div>
              {T > 47.6 && [0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 150 + i * 140, top: 130, width: 110, height: 14, borderRadius: 4, background: i === 1 ? VIOLET : ENCRE, opacity: ap(T, 47.6 + i * 0.08)}} />)}
              {T > 47.9 && Array.from({length: 8}, (_, i) => <div key={i} style={{position: 'absolute', left: 160 + i * 30, top: 380 - (30 + i * 12) * ap(T, 47.9 + i * 0.04), width: 20, height: (30 + i * 12) * ap(T, 47.9 + i * 0.04),
                background: i === 7 ? VIOLET : ENCRE}} />)}
              <div style={{position: 'absolute', left: 150, right: 30, top: 180, bottom: 120, border: '2px dashed rgba(91,75,240,.35)', opacity: T < 47.6 ? 1 : 0.3}} /></div>}</div>
        <div style={{position: 'absolute', left: 595, top: 283, width: 732, height: 452, background: 'linear-gradient(115deg, rgba(255,255,255,.12), transparent 40%)'}} /></AbsoluteFill>;})()}
    {T < 46.62 ? <><Ital T={T} t0={44.6} x={60} y={330} fs={72} c={ENCRE}>Déjà dix</Ital><Ital T={T} t0={45.3} x={1390} y={330} fs={72} c={ENCRE}>réalisations</Ital>
      <div style={{position: 'absolute', left: 1392, top: 430, fontFamily: IN, fontWeight: 500, fontSize: 30, color: '#3A3844', opacity: ap(T, 45.7)}}>à visiter sur elzak.ch</div></>
      : <><Ital T={T} t0={46.66} x={60} y={330} fs={72} c={ENCRE}>La prochaine,</Ital><Ital T={T} t0={47.5} x={1400} y={300} fs={80} c={ENCRE}>c'est</Ital><Ital T={T} t0={47.65} x={1400} y={395} fs={80} c={ENCRE}>la vôtre.</Ital></>}
    <div style={{position: 'absolute', left: 595, top: 745, fontFamily: IN, fontSize: 18, color: 'rgba(0,0,0,.45)', opacity: T < 46.62 ? 1 : 0}}>Concepts et démos (marques fictives) · elzak.ch/realisations</div></Plan>
  {/* œil — Prenez de l'avance */}
  <Plan T={T} a={48.76} b={49.62} entree={0} sortie={0}>
    <AbsoluteFill style={{filter: 'contrast(1.05) saturate(.9)', transform: `scale(${1 + 0.05 * cl((T - 48.76) / 0.9)})`}}><Vid src="g_train" refA={48.76} /></AbsoluteFill>
    <Legende T={T} t0={49.1} t1={49.45} y={950} texte="Prenez de l'avance" c="#fff" fs={44} /></Plan>
  {/* logo au trait */}
  <Plan T={T} derive={0} a={49.62} b={50.36} entree={0} sortie={0} fond="#141238">
    {(() => {const p = ap(T, 49.62, 0.35); const r = cl((T - 50.05) / 0.3);
      return <div style={{position: 'absolute', left: 960 - 230, top: 480 - 230, transform: `scale(${1.4 - 0.4 * p}) rotate(${-25 * r}deg) scale(${1 - 0.25 * r})`}}>
        <svg width={460} height={460} viewBox="0 0 64 64" fill="none" stroke={VIOLET} strokeWidth={2.2} strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${VIOLET}) drop-shadow(0 0 30px rgba(91,75,240,.6))`}}>
          <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" /><rect x="48" y="26" width="11.5" height="15" rx="5.7" /><path d="M32 13V6" /><circle cx="32" cy="4" r="3.1" />
          <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" /><path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" /><rect x="14" y="17" width="36" height="32" rx="13" />
          <circle cx="25" cy="33" r="3.4" /><circle cx="39" cy="33" r="3.4" /></svg></div>;})()}
    <div style={{position: 'absolute', left: 0, right: 0, top: 950, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 44, color: '#fff'}}>Prenez de l'avance !</div></Plan>
  {/* fin : logo ELZAK */}
  <Plan T={T} derive={0} a={50.36} b={53.25} entree={0} sortie={0}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #FAFAFC, #EDEDF1)'}} />
    {(() => {const g = ap(T, 50.75, 0.3); const n = Math.round(cl((T - 50.85) / 0.3) * 5); const u = Math.round(cl((T - 51.15) / 0.5) * 8);
      return <><div style={{position: 'absolute', left: 0, right: 0, top: 370, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40 * g,
        transform: `scale(${1.08 - 0.08 * ap(T, 50.36, 0.4)})`}}><Tuile taille={200} /><div style={{width: 520 * g, overflow: 'hidden'}}><Nom fs={150} n={n} /></div></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 50, color: ENCRE, height: 70}}>
          {u > 0 && <span style={{borderBottom: `5px solid ${VIOLET}`}}>{'elzak.ch'.slice(0, u)}</span>}</div></>;})()}
    {['Sites web', 'Logiciels sur mesure', 'Automatisations', 'Assistants IA', 'Sion, Valais'].map((s, i) => <div key={s} style={{position: 'absolute', left: 140 + i * 340 - 300 * (1 - ap(T, 50.7 + i * 0.06, 0.4)) + (T - 50.7) * -25,
      top: 940, fontFamily: IN, fontWeight: 600, fontSize: 30, color: '#55525E', opacity: ap(T, 50.7 + i * 0.06), whiteSpace: 'nowrap'}}>{s}</div>)}</Plan>
</>;

export const FilmAgenceElzak3: React.FC = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    const f = [new FontFace(IN, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(GROT, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(SERIF, `url(${staticFile('fonts/instrument-serif-italic-latin.woff2')})`, {style: 'italic'})];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); continueRender(h);});
  }, [h]);
  return <Scene />;
};

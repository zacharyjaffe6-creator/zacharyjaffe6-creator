// « compil-sites » — compilation des sites créés par Zachary, sur la structure mesurée d'un reel de web designer
// (réf. 720x1280, 30 i/s, 579 images = 19,3 s ; musique de la réf. jamais intégrée au fichier à publier).
// Mesures (image par image, ×1,5 pour 1080x1920) :
//  0 – 68   conversation large : bulle grise (184–536, 849–948), bulle violette (573–1029, 977–1074), bandeau 810–1140,
//           icône en haut à droite apparaît 2 – 6, pseudo à 6.
//  69 – 191 coupe sur la bulle violette en gros plan (69–1017, 867–1074), bandeau 531–1206 ; icône en couleur 68 – 134.
//  192 – 458 9 plans (coupes 192 · 222 · 252 · 282 · 310 · 341 · 369 · 402 · 430), carte posée sur son propre fond flou.
//  459 – 578 carte de fin : dernier plan assombri + logo + pseudo ; logo en couleur 475 – 541.
// À la place des captures de sites de la réf. : les vraies vidéos filmées par Zachary (Halvard, Nightreel, Make It Yours, Cluley).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const FILM_CS = {w: 1080, h: 1920, fps: 30, duree: 579};
const IN = 'Inter CS', BB = 'Bebas CS';
const VIOLET = '#5B4BF0';
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// vrai logo ELZAK (assets/logos/elzak-mark.svg) — en couleur, ou monochrome blanc
const Robot: React.FC<{t: number; couleur: boolean}> = ({t, couleur}) => {
  const c = (x: string) => (couleur ? x : '#ffffff');
  return (
    <svg width={t} height={t} viewBox="0 0 64 64" fill="none" style={{display: 'block', overflow: 'visible'}}>
      <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={c('#16279B')} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={c('#3155CE')} />
      <path d="M32 13V6" stroke={c('#C93FD4')} strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={c('#DE72E8')} />
      <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={c('#16279B')} strokeWidth={3} strokeLinecap="round" />
      <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={c('#16279B')} strokeWidth={3.1} strokeLinecap="round" />
      <rect x="14" y="17" width="36" height="32" rx="13" fill={couleur ? '#fff' : 'none'} stroke={c('#16279B')} strokeWidth={3.1} />
      <circle cx="25" cy="33" r="3.4" fill={c('#1360EE')} /><circle cx="39" cy="33" r="3.4" fill={c('#1360EE')} />
    </svg>
  );
};

// en-tête (icône + pseudo), même place sur les deux plans de conversation
const EnTete: React.FC<{r: number}> = ({r}) => {
  const couleur = r >= 68 && r <= 134;
  return <>
    <div style={{position: 'absolute', left: 936 - 40, top: 633 - 40, opacity: cl((r - 2) / 4)}}><Robot t={80} couleur={couleur} /></div>
    <div style={{position: 'absolute', right: 1080 - 975 - 10, top: 712, fontFamily: BB, fontSize: 40, color: '#fff', letterSpacing: 0.5, opacity: r >= 6 ? 1 : 0}}>@ZACHARY.CMJ</div>
  </>;
};

const Bulle: React.FC<{x0: number; x1: number; y0: number; y1: number; fond: string; texte: string; fs: number}> = ({x0, x1, y0, y1, fond, texte, fs}) => (
  <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: (y1 - y0) / 2, background: fond,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: IN, fontWeight: 500, fontSize: fs, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -0.2}}>{texte}</div>
);

const Conversation: React.FC<{r: number}> = ({r}) => {
  const zoom = r >= 69;
  return <AbsoluteFill style={{background: '#000'}}>
    {!zoom && <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 810, height: 330, background: '#0A0B12'}} />
      <div style={{position: 'absolute', left: 72 - 21, top: 899 - 21, width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(160deg,#9a9aa3,#55555d)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 13, top: 7, width: 16, height: 16, borderRadius: '50%', background: '#d8d8dd'}} />
        <div style={{position: 'absolute', left: 6, top: 26, width: 30, height: 24, borderRadius: '50%', background: '#d8d8dd'}} /></div>
      <Bulle x0={110} x1={536} y0={849} y1={948} fond="#26262A" texte="Tu es amoureux ?" fs={36} />
      <Bulle x0={573} x1={1029} y0={977} y1={1074} fond={VIOLET} texte="Non. Je crée des sites." fs={35} />
    </>}
    {zoom && <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 531, height: 675, background: '#0A0B12'}} />
      <Bulle x0={69} x1={1017} y0={867} y1={1074} fond={VIOLET} texte="Non. Je crée des sites." fs={74} />
    </>}
    <EnTete r={r} />
  </AbsoluteFill>;
};

// plan : la vidéo en carte, posée sur sa propre copie floue (comme les cartes de la réf. sur leur fond coloré)
const W = 800, H = 1422, X = (1080 - W) / 2, Y = 250;
const Plan: React.FC<{src: string; debut: number; sombre?: number}> = ({src, debut, sombre = 0}) => (
  <AbsoluteFill style={{background: '#111'}}>
    <AbsoluteFill style={{transform: 'scale(1.35)', filter: 'blur(70px) saturate(1.3) brightness(0.9)'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(debut * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: X, top: Y, width: W, height: H, borderRadius: 18, overflow: 'hidden',
      boxShadow: '0 40px 80px rgba(0,0,0,.40), 0 8px 20px rgba(0,0,0,.25)'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(debut * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    {sombre > 0 && <AbsoluteFill style={{background: `rgba(20,18,26,${sombre})`}} />}
  </AbsoluteFill>
);

// 9 plans calés sur les coupes mesurées (début dans la vidéo source, en s)
const PLANS: [number, number, string, number][] = [
  [192, 222, 'compil-sites/site1.mp4', 0.8],   // Halvard, voiture dans le noir
  [222, 252, 'compil-sites/site2.mp4', 4.3],   // Nightreel, « Watch other people's dreams »
  [252, 282, 'compil-sites/site3.mp4', 0.3],   // Make It Yours
  [282, 310, 'compil-sites/site4.mp4', 0.0],   // Cluley, Watermelon
  [310, 341, 'compil-sites/site1.mp4', 14.4],  // Halvard, voiture rouge
  [341, 369, 'compil-sites/site2.mp4', 9.0],   // Nightreel, vague bleue
  [369, 402, 'compil-sites/site3.mp4', 9.8],   // Make It Yours, salon
  [402, 430, 'compil-sites/site4.mp4', 15.9],  // Cluley, Juicy Orange
  [430, 459, 'compil-sites/site3.mp4', 46.0],  // Make It Yours, maison qui s'assemble
];

const Fin: React.FC<{r: number}> = ({r}) => (
  <AbsoluteFill>
    <Plan src="compil-sites/site2.mp4" debut={23.3} sombre={0.8} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 905 - 95, display: 'flex', justifyContent: 'center'}}><Robot t={190} couleur={r >= 475 && r <= 541} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1062, textAlign: 'center', fontFamily: BB, fontSize: 78, color: '#fff', letterSpacing: 1}}>@ZACHARY.CMJ</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 38, color: 'rgba(255,255,255,.88)',
      opacity: cl((r - 470) / 8)}}>Commente <span style={{color: '#A99BFF'}}>DEVIS</span> · elzak.ch</div>
  </AbsoluteFill>
);

const Scene: React.FC = () => {
  const r = useCurrentFrame();
  return <AbsoluteFill style={{background: '#000'}}>
    {r < 192 && <Conversation r={r} />}
    {PLANS.map(([a, b, src, d]) => <Sequence key={a} from={a} durationInFrames={b - a}><Plan src={src} debut={d} /></Sequence>)}
    <Sequence from={459}><FinWrap /></Sequence>
  </AbsoluteFill>;
};
const FinWrap: React.FC = () => <Fin r={useCurrentFrame() + 459} />;

export const FilmCompilSites: React.FC = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    const f = [new FontFace(IN, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(BB, `url(${staticFile('fonts/bebas-neue-latin.woff2')})`)];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); continueRender(h);});
  }, [h]);
  return <Scene />;
};

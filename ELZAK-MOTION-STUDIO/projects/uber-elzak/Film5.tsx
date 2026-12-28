// « uber-elzak » V5 (28.12.2026) = V4 pour une PUB YOUTUBE : plus de « Commente DEVIS » (Instagram) → « Votre devis · gratuit et sans engagement » puis « Demandez votre devis sur elzak.ch »
// (texte seul, pas de faux bouton) ; « vous » partout comme la voix. Voix : mix_E (« Commentez DEVIS » retiré, reste identique). V4 intacte.
// « uber-elzak » V3 = V2 corrigée (25.12.2026) : images tenues pendant que la voix parle (« Personne n'a le temps » sur la voix,
// « Je relie tes outils » tenu, « Même pour une petite entreprise ? » tenu jusqu'à la fin de la phrase → plans 8–11 décalés de +0,55 s),
// curseur posé sur les boutons qu'il clique, archive « machines à écrire » sur « Et les relances… ». V2 conservée dans Film2.tsx.
// (en-tête V2 :) « uber-elzak » V2 (texte B : devis qui dorment → Zachary relie tes outils → même les petits projets → Commente DEVIS).
// Mêmes mouvements et mêmes temps que la V1 (Film.tsx, intacte) ; seuls les textes / contenus suivent la nouvelle voix (voix_B, mix_B).
// V1 : même vidéo que la pub Uber de @bezier_lab (réf. 1080x608, 30 i/s ; hors git : references/ref-1224/ref.mp4),
// refaite pour ELZAK au même format 16:9 (1920x1080, 30 i/s) et AUX MÊMES TEMPS (chaque plan relevé image par image, planches 10 i/s).
// La voix (Gabriel, eleven_v4) est posée réplique par réplique aux instants des répliques de la réf. (son/placer_voix.py) → pas d'ancres :
// temps du film = temps de la réf. La réf. s'arrête à ≈ 26,9 s (après : carte Instagram du créateur, non reprise → notre carte de fin).
// Remplacements : personnages 3D → vrai logo ELZAK et extraits d'archives du domaine public (Lumière 1895, Prelinger) ; café → devis ;
// recherche « Madison Square Garden » → « Relances clients » ; UberX / UberXL → « À la main » / « Relance ×6 » ; ville 3D → vraie ville de
// V4 : la ville sert l'histoire (où je suis, comment on travaille : visio ou locaux) ; plan des bulles retiré. Sion en 3D (OpenStreetMap, Ville2.tsx) ; photo de groupe → carte du logiciel (exemple). Aucun prix, données marquées « exemple ».
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Ville3} from './Ville3';

const FPS = 30;
export const FILM_UE5 = {w: 1920, h: 1080, fps: FPS, duree: 30 * FPS};
const GROT = 'Hanken UE', IN = 'Inter UE';
const VIOLET = '#5B4BF0', ENCRE = '#111114', GRIS = '#6B6A73';
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ex = (x: number) => {const t = cl(x); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);};
const ei = (x: number) => Math.pow(cl(x), 3);
const eio = (x: number) => {const t = cl(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;};
const ap = (T: number, t0: number, d = 0.2) => cl((T - t0) / d);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const vis = (T: number, a: number, b: number) => T >= a && T < b;

// ---------- briques ----------
// mot qui apparaît flou → net (réf. : chaque mot ≈ 0,2 s, léger glissement)
const flouNet = (T: number, t0: number, d = 0.22, dy = 10): React.CSSProperties => {
  const p = ap(T, t0, d), e = eo(p);
  return {opacity: cl(p * 1.6), filter: e < 0.99 ? `blur(${(1 - e) * 16}px)` : undefined, transform: `translateY(${(1 - e) * dy}px)`, display: 'inline-block'};
};
const sortie = (T: number, t0: number, d = 0.2): React.CSSProperties => {
  const p = ap(T, t0, d); return p <= 0 ? {} : {opacity: 1 - p, filter: `blur(${p * 18}px)`};
};
const Mots: React.FC<{mots: [string, number][]; T: number; style?: React.CSSProperties; gap?: string}> = ({mots, T, style, gap = '0.26em'}) =>
  <div style={{display: 'flex', gap, whiteSpace: 'nowrap', ...style}}>{mots.map(([m, t], i) => <span key={i} style={flouNet(T, t)}>{m}</span>)}</div>;

const Robot: React.FC<{taille: number; style?: React.CSSProperties}> = ({taille, style}) =>
  <Img src={staticFile('uber-elzak/elzak-mark.svg')} style={{width: taille, height: taille, ...style}} />;
const Tuile: React.FC<{taille: number; style?: React.CSSProperties}> = ({taille, style}) =>
  <div style={{width: taille, height: taille, borderRadius: taille * 0.23, background: 'linear-gradient(150deg,#6A48EE,#2A1784)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: `0 ${taille * 0.08}px ${taille * 0.22}px rgba(42,23,132,.32)`, ...style}}><Robot taille={taille * 0.74} /></div>;

// boîte mail débordante (à la place du logo au plan 2 : le problème d'abord, Zachary arrive au plan 4)
const BoiteMail: React.FC<{taille: number; T: number}> = ({taille, T}) => {
  const n = Math.round(mix(3, 12, eo(ap(T, 2.0, 0.7))));
  return <div style={{position: 'relative', width: taille, height: taille, borderRadius: taille * 0.23, background: '#16161A', display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: `0 ${taille * 0.08}px ${taille * 0.22}px rgba(0,0,0,.28)`}}>
    <svg width={taille * 0.56} height={taille * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M3 6.5l9 6.5 9-6.5" /></svg>
    <div style={{position: 'absolute', right: -taille * 0.06, top: -taille * 0.06, minWidth: taille * 0.3, height: taille * 0.3, borderRadius: taille * 0.15, background: VIOLET, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: GROT, fontWeight: 700, fontSize: taille * 0.17, boxShadow: '0 8px 20px rgba(91,75,240,.45)'}}>{n}</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -taille * 0.13, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: taille * 0.05, color: '#A9A7B2'}}>devis sans réponse · exemple</div>
  </div>;
};

const Curseur: React.FC<{x: number; y: number; clic?: number; s?: number}> = ({x, y, clic = 0, s = 1}) =>
  <svg width={46 * s} height={56 * s} viewBox="0 0 23 28" style={{position: 'absolute', left: x, top: y, transform: `scale(${1 - 0.14 * clic})`, transformOrigin: '0 0',
    filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.25))'}}>
    <path d="M1 1 L1 22 L6.5 17 L10 26 L14 24.3 L10.5 15.6 L18 15.6 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></svg>;
const clicK = (T: number, t: number) => T < t - 0.08 || T > t + 0.16 ? 0 : T < t ? (T - t + 0.08) / 0.08 : 1 - (T - t) / 0.16;

// feuille de devis (A4 miniature, aucun prix)
const Feuille: React.FC<{w: number; style?: React.CSSProperties; coche?: number}> = ({w, style, coche = 0}) => {
  const h = w * 1.414;
  return <div style={{position: 'absolute', width: w, height: h, background: '#fff', borderRadius: w * 0.03, boxShadow: `0 ${w * 0.05}px ${w * 0.12}px rgba(30,20,80,.16), 0 1px 3px rgba(0,0,0,.08)`,
    padding: w * 0.09, boxSizing: 'border-box', ...style}}>
    <div style={{display: 'flex', alignItems: 'center', gap: w * 0.04}}>
      <div style={{width: w * 0.14, height: w * 0.14, borderRadius: w * 0.035, background: 'linear-gradient(150deg,#6A48EE,#2A1784)'}} />
      <div style={{fontFamily: IN, fontWeight: 700, fontSize: w * 0.075, color: '#16279B', letterSpacing: '0.08em'}}>ELZAK</div></div>
    <div style={{fontFamily: GROT, fontWeight: 700, fontSize: w * 0.11, color: ENCRE, marginTop: w * 0.1}}>Devis</div>
    <div style={{fontFamily: IN, fontWeight: 500, fontSize: w * 0.05, color: GRIS, marginTop: w * 0.02}}>N° exemple</div>
    {[0.86, 0.7, 0.78, 0.6, 0.74].map((k, i) => <div key={i} style={{height: w * 0.035, width: `${k * 100}%`, background: '#E7E6EB', borderRadius: 4, marginTop: w * 0.065}} />)}
    <div style={{position: 'absolute', left: w * 0.09, bottom: w * 0.09, fontFamily: IN, fontWeight: 600, fontSize: w * 0.045, color: '#A9A7B2', letterSpacing: '0.06em'}}>DONNÉES D'EXEMPLE</div>
    {coche > 0 && <div style={{position: 'absolute', right: -w * 0.08, top: -w * 0.08, width: w * 0.3, height: w * 0.3, borderRadius: '50%', background: VIOLET, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.17, fontWeight: 700, fontFamily: IN, transform: `scale(${ex(coche) * (1 + 0.15 * Math.sin(cl(coche) * Math.PI))})`,
      boxShadow: '0 6px 16px rgba(91,75,240,.4)'}}>✓</div>}
  </div>;
};

// ---------- plans ----------
// 1 · 0,00–2,00 « Qu'est-ce qui fait avancer » → carte d'archive (Lumière, sortie d'usine 1895) → « T[o]ute une équipe ? » → le « o » devient le point
const P1: React.FC<{T: number}> = ({T}) => {
  if (T >= 2.3) return null;
  const l1 = ['Combien', 'de', 'devis'];
  const tl = [0.03, 0.2, 0.34];
  const sortL1 = ap(T, 0.72, 0.2);
  // carte : apparaît au centre 0,82 (950x540) → devient le « o » de « Toute » à 1,30–1,50
  const pc = ap(T, 0.8, 0.14), red = eio(ap(T, 1.18, 0.34));
  const FS = 190, oY = 555, oD = FS * 0.56;
  // position du « o » : largeur réelle des lettres mesurée avec la police (canvas)
  const mes = (t: string) => {const c = (mes as any).c || ((mes as any).c = document.createElement('canvas').getContext('2d')); c.font = `600 ${FS}px "${GROT}"`;
    c.letterSpacing = `${-0.035 * FS}px`; return c.measureText(t).width;};
  const gapW = oD * 1.32 + 6, Wl = mes('D') + gapW + mes('rment ?'), oX = 960 - Wl / 2 + mes('D') + gapW / 2;
  const cw = mix(950, oD * 1.32, red), ch = mix(540, oD, red), cx = mix(960, oX, red), cy = mix(540, oY, red);
  const noir = ap(T, 1.62, 0.12);       // la photo devient un point noir
  const part = eio(ap(T, 1.78, 0.42));  // le point file vers la droite (réf. 1,8 → 2,25)
  const etire = Math.sin(cl(part) * Math.PI);
  const px = mix(cx, pt2()[0], part), py = mix(cy, pt2()[1], part), pd = mix(ch, 42, ap(T, 1.7, 0.2));
  const ligne = ap(T, 1.0, 0.01) > 0;
  return <AbsoluteFill style={{background: '#fff'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', ...sortie(T, 0.72, 0.22),
      transform: `translateY(${-sortL1 * 60}px) scale(${1 + 0.03 * (T / 0.8)})`}}>
      <Mots T={T} mots={l1.map((m, i) => [m, tl[i]])} style={{fontFamily: GROT, fontWeight: 600, fontSize: 118, color: ENCRE, letterSpacing: '-0.025em'}} /></div>
    {ligne && <div style={{position: 'absolute', left: 0, right: 0, top: oY - FS * 0.62, display: 'flex', justifyContent: 'center', fontFamily: GROT, fontWeight: 600, fontSize: FS,
      color: ENCRE, letterSpacing: '-0.035em', whiteSpace: 'pre', ...sortie(T, 1.6, 0.18)}}>
      <span style={flouNet(T, 1.0)}>D</span><span style={{display: 'inline-block', width: gapW}} />
      <span style={flouNet(T, 1.04)}>rment</span><span style={flouNet(T, 1.3)}> ?</span></div>}
    {T < 1.62 && pc > 0 && <div style={{position: 'absolute', left: cx - cw / 2, top: cy - ch / 2, width: cw, height: ch, borderRadius: Math.min(cw, ch) * mix(0.09, 0.5, red),
      overflow: 'hidden', transform: `scale(${0.6 + 0.4 * ex(pc)})`, opacity: cl(pc * 2), boxShadow: '0 20px 50px rgba(0,0,0,.18)', filter: pc < 1 ? `blur(${(1 - pc) * 10}px)` : undefined}}>
      <OffthreadVideo src={staticFile('agence-elzak/g_concentre.mp4')} startFrom={15} muted style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.15 - 0.1 * ap(T, 0.8, 1)})`}} /></div>}
    {T >= 1.62 && T < 2.2 && <div style={{position: 'absolute', left: px - pd / 2 * (1 + 2.4 * etire), top: py - pd / 2 * (1 - 0.35 * etire), width: pd * (1 + 2.4 * etire), height: pd * (1 - 0.35 * etire),
      borderRadius: pd, background: `rgb(${mix(80, 17, noir)},${mix(70, 17, noir)},${mix(70, 20, noir)})`, filter: etire > 0.2 ? `blur(${etire * 5}px)` : undefined}} />}
  </AbsoluteFill>;
};

const mesG = (t: string, fs: number, ls: number) => {const c = (mesG as any).c || ((mesG as any).c = document.createElement('canvas').getContext('2d')); c.font = `600 ${fs}px "${GROT}"`;
  c.letterSpacing = `${ls * fs}px`; return c.measureText(t).width;};
// point final de « Trop. » : largeur réelle de « Trop » mesurée avec la police
const PT2: [number, number] = [1566, 598];
const pt2 = (): [number, number] => [1010 + mesG('Trop', 230, -0.04) + 50, 598];
// 2 · 1,90–3,30 vrai logo ELZAK à gauche (à la place du personnage) + « Elzak. » (le point arrive du plan 1)
const P2: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 1.88, 3.7)) return null;
  const ent = ex(ap(T, 1.9, 0.38)), sortG = ei(ap(T, 3.18, 0.3));
  const sortT = ap(T, 2.72, 0.22);
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: mix(-420, 170, ent) - sortG * 700, top: 250 + (T - 1.9) * 12, filter: ent < 0.98 || sortG > 0 ? `blur(${(1 - ent) * 24 + sortG * 30}px)` : undefined,
      transform: `rotate(${(1 - ent) * -8}deg)`}}><BoiteMail taille={560} T={T} /></div>
    <div style={{position: 'absolute', left: 1010 + sortT * 140, top: 395, fontFamily: GROT, fontWeight: 600, fontSize: 230, color: ENCRE, letterSpacing: '-0.04em', whiteSpace: 'nowrap',
      ...sortie(T, 2.72, 0.24)}}>
      {'Trop'.split('').map((c, i) => <span key={i} style={flouNet(T, 2.08 + i * 0.035, 0.2)}>{c}</span>)}
</div>
    {T >= 2.2 && <div style={{position: 'absolute', left: pt2()[0] - 21 + sortT * 140, top: PT2[1] - 21, width: 42, height: 42, borderRadius: 21, background: '#111114', ...sortie(T, 2.72, 0.24)}} />}
  </AbsoluteFill>;
};

// 3 · 2,85–4,45 carte d'archive (femme qui écrit, Prelinger) à droite + « Les devis. » ; le point violet grossit et devient le fond
const P3: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 2.82, 4.7)) return null;
  const ent = ex(ap(T, 2.85, 0.4)), sortC = ei(ap(T, 3.72, 0.3));
  const lettres = 'Relances'.split('');
  const ouvre = eio(ap(T, 3.7, 0.36));         // réf. 4,2 : les lettres s'écartent, le « o » grossit
  const R = mix(26, 2300, ouvre);
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: mix(1960, 1090, ent) + sortC * 900, top: 70, width: 760, height: 940, borderRadius: 42, overflow: 'hidden',
      boxShadow: '0 30px 70px rgba(0,0,0,.18)', filter: ent < 0.98 || sortC > 0 ? `blur(${(1 - ent) * 20 + sortC * 24}px)` : undefined}}>
      <OffthreadVideo src={staticFile('agence-elzak/g_travail.mp4')} startFrom={0} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%',
        transform: `scale(${1.08 + 0.04 * ap(T, 2.85, 1.6)})`}} />
      <div style={{position: 'absolute', left: 26, bottom: 22, fontFamily: IN, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,.8)'}}>Archive · domaine public</div></div>
    <div style={{position: 'absolute', left: 120, top: 420, fontFamily: GROT, fontWeight: 600, fontSize: 190, color: ENCRE, letterSpacing: '-0.04em', whiteSpace: 'pre', display: 'flex'}}>
      {lettres.map((c, i) => <span key={i} style={{...flouNet(T, 3.08 + i * 0.03, 0.22), transform: `translateX(${(i - 4) * ouvre * 60}px)`, opacity: cl(ap(T, 3.08 + i * 0.03, 0.14)) * (1 - ap(T, 3.72, 0.16))}}>{c}</span>)}
    </div>
    {T > 3.4 && <div style={{position: 'absolute', left: 120 + mesG('Relances', 190, -0.04) + 34 - R, top: 600 - R, width: 2 * R, height: 2 * R, borderRadius: '50%',
      background: ouvre < 0.5 ? VIOLET : `rgb(${mix(91, 241, (ouvre - 0.5) * 2)},${mix(75, 239, (ouvre - 0.5) * 2)},${mix(240, 251, (ouvre - 0.5) * 2)})`,
      transform: `scale(${ex(ap(T, 3.4, 0.2))})`}} />}
  </AbsoluteFill>;
};

// fond lavande avec grandes ombres douces de fenêtre (à la place du fond crème de la réf.)
const FondLavande: React.FC<{T: number}> = ({T}) => <AbsoluteFill style={{background: '#F1EFFB', overflow: 'hidden'}}>
  {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: -400 + i * 620 + (T - 4.4) * 14, top: -300, width: 260, height: 1900, background: 'rgba(255,255,255,.55)',
    transform: 'rotate(28deg)', filter: 'blur(40px)'}} />)}
  <div style={{position: 'absolute', right: -300, bottom: -400, width: 1200, height: 1000, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,75,240,.10), rgba(91,75,240,0))'}} />
</AbsoluteFill>;

// le téléphone avec le logiciel ELZAK (exemple)
const Telephone: React.FC<{T: number}> = ({T}) => {
  const envoye = ap(T, 7.72, 0.12);
  return <div style={{width: 560, height: 1150, borderRadius: 86, background: '#0c0c0f', padding: 16, boxSizing: 'border-box', boxShadow: '0 50px 90px rgba(30,20,80,.28), inset 0 0 0 3px #2a2a30'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 72, background: '#fff', overflow: 'hidden', position: 'relative'}}>
      <div style={{position: 'absolute', left: '50%', top: 18, width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: '#0c0c0f'}} />
      <div style={{position: 'absolute', left: 44, top: 20, fontFamily: IN, fontWeight: 600, fontSize: 24, color: ENCRE}}>9:41</div>
      <div style={{position: 'absolute', left: 38, top: 92, display: 'flex', alignItems: 'center', gap: 12}}>
        <Tuile taille={54} /><div style={{fontFamily: IN, fontWeight: 700, fontSize: 28, color: '#16279B', letterSpacing: '0.08em'}}>ELZAK</div>
        <div style={{marginLeft: 120, fontFamily: IN, fontWeight: 600, fontSize: 20, color: GRIS, background: '#F0EFF3', borderRadius: 20, padding: '6px 14px'}}>exemple</div></div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 172, height: 330, borderRadius: 28, background: '#F1EFFB', overflow: 'hidden'}}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Feuille key={i} w={120} style={{left: 22 + (i % 3) * 160, top: 18 + Math.floor(i / 3) * 150 - 10 + (i % 2) * 8, transform: `rotate(${[-4, 3, -2, 4, -3, 2][i]}deg)`}} />)}
      </div>
      <div style={{position: 'absolute', left: 38, top: 530, fontFamily: GROT, fontWeight: 700, fontSize: 50, color: ENCRE, letterSpacing: '-0.02em'}}>6 demandes reçues</div>
      <div style={{position: 'absolute', left: 38, top: 598, fontFamily: IN, fontWeight: 500, fontSize: 25, color: GRIS}}>Reliées à vos outils · données d'exemple</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 660, height: 92, borderRadius: 18, background: envoye > 0 ? `rgb(${mix(17, 91, envoye)},${mix(17, 75, envoye)},${mix(20, 240, envoye)})` : ENCRE,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: IN, fontWeight: 600, fontSize: 30, color: '#fff'}}>
        {envoye > 0.5 ? '✓  Chaque demande suivie' : 'Suivre les demandes'}</div>
      {['Fiche client créée', 'La bonne personne prévenue', 'Relance programmée'].map((s, i) => <div key={i} style={{position: 'absolute', left: 38, right: 38, top: 790 + i * 82,
        display: 'flex', alignItems: 'center', gap: 16, fontFamily: IN, fontWeight: 500, fontSize: 25, color: ENCRE, borderBottom: '1px solid #EEEDF1', paddingBottom: 22}}>
        <div style={{width: 34, height: 34, borderRadius: 10, background: '#F1EFFB', color: VIOLET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700}}>✓</div>{s}</div>)}
    </div></div>;
};

// 4 · 4,40–9,00 « Devis de la semaine » + bouton + clic → téléphone ; feuilles qui volent ; « Envoyés. »
// pointe du curseur sur le bouton « Moi, c'est Zachary. » (mesuré sur le rendu V2 : bouton y ≈ 690–840)
const CLIC_Y = 740;
const P4: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 4.04, 9.05)) return null;
  const glisse = eio(ap(T, 5.6, 0.5));       // titre vers la gauche (réf. 5,6–6,0)
  const btn = ap(T, 4.9, 0.18), btnOut = ap(T, 5.55, 0.12);
  const cx = mix(1220, 1060, eio(ap(T, 4.85, 0.55))), cy = mix(1080, CLIC_Y, eio(ap(T, 4.85, 0.55)));
  const tel = ex(ap(T, 5.62, 0.6));
  const telG = eio(ap(T, 8.0, 0.4)), telS = ei(ap(T, 8.55, 0.4));   // réf. 7,8 : le téléphone part à gauche ; 8,6 : il sort en bas
  return <AbsoluteFill>
    <FondLavande T={T} />
    {T < 6.3 && <div style={{position: 'absolute', left: mix(0, -760, glisse), right: 0, top: mix(440, 470, glisse), display: 'flex', flexDirection: 'column', alignItems: 'center', ...sortie(T, 6.05, 0.22)}}>
      <Mots T={T} mots={[['Personne', 4.05], ['n\'a', 4.2], ['le', 4.3], ['temps.', 4.4]]} style={{fontFamily: GROT, fontWeight: 600, fontSize: 124, color: ENCRE, letterSpacing: '-0.03em'}} />
      <div style={{fontFamily: IN, fontWeight: 600, fontSize: 26, color: '#8A8794', marginTop: 10, ...flouNet(T, 4.8), opacity: 0}}>.</div>
      <div style={{marginTop: 50, height: 150, padding: '0 64px', borderRadius: 75, background: btnOut > 0 ? '#9C9AA6' : ENCRE, display: 'flex', alignItems: 'center', gap: 14,
        fontFamily: GROT, fontWeight: 600, fontSize: 72, color: '#fff', transform: `scale(${(0.7 + 0.3 * ex(btn)) * (1 - 0.06 * clicK(T, 5.45))})`, opacity: btn * (1 - ap(T, 5.62, 0.1))}}>
        <Tuile taille={96} />Moi, c'est Zachary.</div>
    </div>}
    {vis(T, 6.1, 7.4) && <div style={{position: 'absolute', left: 140, top: 380, fontFamily: GROT, fontWeight: 600, fontSize: 124, color: ENCRE, letterSpacing: '-0.03em', lineHeight: 1.05, ...sortie(T, 7.15, 0.22)}}>
      <Mots T={T} mots={[['Je', 6.18], ['relie', 6.26]]} /><Mots T={T} mots={[['vos', 6.36], ['outils.', 6.44]]} /></div>}
    {vis(T, 4.8, 5.75) && <Curseur x={cx} y={cy} clic={clicK(T, 5.45)} />}
    {T > 5.6 && <div style={{position: 'absolute', left: mix(1900, 1180, tel) - telG * 900, top: mix(700, 80, tel) + telS * 1200 + telG * 70,
      transform: `perspective(2400px) rotateY(${mix(-24, -10, tel) + telG * 14}deg) rotateZ(${mix(10, 3, tel) - telG * 2}deg) scale(${1 - 0.22 * telG})`, transformOrigin: '50% 30%',
      filter: telS > 0.05 ? `blur(${telS * 12}px)` : undefined}}><Telephone T={T} /></div>}
    {/* feuilles qui volent (à la place des éclaboussures de café, réf. 6,8–7,8) */}
    {vis(T, 6.72, 7.95) && [[-1, 0.0, 120, 520], [-1, 0.12, 380, 470], [1, 0.05, 60, 560], [1, 0.2, 430, 500], [-1, 0.28, 760, 420]].map(([sd, dl, y0, w], i) => {
      const p = cl((T - 6.75 - dl) / 1.05), v = Math.sin(p * Math.PI);
      const x = sd < 0 ? mix(-560, 260, eo(p * 1.4)) - ei(p) * 900 : mix(1940, 1380, eo(p * 1.4)) + ei(p) * 900;
      return <div key={i} style={{position: 'absolute', left: 0, top: 0, filter: `blur(${(1 - v) * 14 + 2}px)`, opacity: cl(v * 2.5)}}>
        <Feuille w={w * 0.62} style={{left: x, top: y0 - p * 220, transform: `rotate(${sd * (18 - p * 60) + i * 7}deg)`}} /></div>;
    })}
    {T > 8.35 && <div style={{position: 'absolute', left: 940, top: 380, fontFamily: GROT, fontWeight: 600, fontSize: 150, lineHeight: 1.05, color: ENCRE, letterSpacing: '-0.04em', whiteSpace: 'nowrap',
      transform: `translateX(${(1 - ex(ap(T, 7.9, 0.45))) * -260}px)`, ...sortie(T, 8.8, 0.2)}}>
      <div>{'Chaque'.split('').map((c, i) => <span key={i} style={flouNet(T, 8.42 + i * 0.03, 0.2)}>{c}</span>)}</div>
      <div>{'client'.split('').map((c, i) => <span key={i} style={flouNet(T, 8.58 + i * 0.03, 0.2)}>{c}</span>)}</div></div>}
  </AbsoluteFill>;
};

// 5 · 8,80–10,05 « Envoyés. » au centre, les 6 devis vus de dessus autour, chacun coché
const P5: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 8.78, 10.32)) return null;
  const z = 1 + 0.06 * ap(T, 8.8, 1.2);
  const ent = ex(ap(T, 8.8, 0.45));
  const P: [number, number, number][] = [[330, 120, -12], [960, 70, 6], [1510, 150, 14], [260, 640, 9], [880, 700, -7], [1500, 660, -15]];
  return <AbsoluteFill style={{...sortie(T, 10.12, 0.18)}}>
    <FondLavande T={T} />
    <AbsoluteFill style={{transform: `scale(${z})`}}>
      {P.map(([x, y, r], i) => <Feuille key={i} w={210} coche={ap(T, 9.05 + i * 0.1, 0.25)}
        style={{left: mix(960, x, ent) - 105, top: mix(540, y, ent) - 60 + (i < 3 ? -1 : 1) * (1 - ent) * 300, transform: `rotate(${r}deg) scale(${mix(1.8, 1, ent)})`, filter: ent < 0.95 ? `blur(${(1 - ent) * 14}px)` : undefined}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 150, color: ENCRE, letterSpacing: '-0.04em',
        opacity: 1 - ap(T, 9.55, 0.1)}}>relancé.</div>
      {T > 9.55 && <div style={{position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 150, color: ENCRE, letterSpacing: '-0.04em'}}>
        <span style={flouNet(T, 9.6)}>Rien</span> <span style={flouNet(T, 9.68)}>d'oublié.</span></div>}
    </AbsoluteFill>
  </AbsoluteFill>;
};

// 6 · 10,00–12,60 « Et ensuite ? » → champ de recherche, frappe « Relances clients » ; le carré devient une tache noire
const P6: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 10.2, 12.7)) return null;
  const carte = eio(ap(T, 10.62, 0.36));
  const txt = 'Vous gardez la main', n = Math.floor(cl((T - 10.98) / 0.7) * txt.length);
  const monte = eio(ap(T, 11.95, 0.25));
  const tacheP = ap(T, 12.16, 0.42), R = mix(0, 2400, ei(tacheP * 0.9 + 0.1 * eo(tacheP)));
  const cx = 300, cy = mix(600, 470, monte);
  return <AbsoluteFill style={{background: '#F6F6F8'}}>
    {T < 10.85 && <div style={{position: 'absolute', left: 0, right: 0, top: 475, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 150, color: ENCRE, letterSpacing: '-0.03em',
      ...flouNet(T, 10.3, 0.18), width: '100%', opacity: 1 - carte}}>Et vous ?</div>}
    {carte > 0 && <div style={{position: 'absolute', left: mix(560, 210, carte), right: mix(560, 210, carte), top: mix(430, 330, carte) - monte * 130, height: mix(200, 420, carte), borderRadius: 34,
      background: '#fff', boxShadow: '0 24px 60px rgba(20,20,40,.10), 0 2px 6px rgba(0,0,0,.05)', opacity: cl(carte * 3) * (1 - ap(T, 12.18, 0.12))}}>
      <div style={{position: 'absolute', left: 90, top: 56, fontFamily: IN, fontWeight: 500, fontSize: 54, color: '#8A8794', opacity: carte}}>Relances programmées · exemple</div>
      <div style={{position: 'absolute', left: 64, top: 86, width: 16, height: 16, borderRadius: 8, background: ENCRE}} />
      <div style={{position: 'absolute', left: 71, top: 116, width: 2, height: 130, background: 'repeating-linear-gradient(#bbb 0 6px, transparent 6px 12px)'}} />
      <div style={{position: 'absolute', left: 64, right: 64, top: 160, height: 1, background: '#EEEDF1'}} />
      <div style={{position: 'absolute', left: 90, top: 222, fontFamily: IN, fontWeight: 600, fontSize: 84, color: n ? ENCRE : '#A9A7B2', whiteSpace: 'pre'}}>
        {n ? txt.slice(0, n) : 'Et vous ?'}<span style={{opacity: Math.floor(T * 3) % 2 ? 1 : 0.15, color: VIOLET, fontWeight: 400}}>|</span></div>
      <div style={{position: 'absolute', right: 70, top: 250, width: 44, height: 44, borderRadius: 22, background: '#F0EFF3', color: '#8A8794', fontSize: 26, display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontFamily: IN}}>×</div>
    </div>}
    {carte > 0 && T < 12.2 && <div style={{position: 'absolute', left: mix(560, 210, carte) + 56, top: mix(430, 330, carte) - monte * 130 + 258, width: 30, height: 30, borderRadius: 4, background: ENCRE}} />}
    {T >= 12.16 && <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <path d={(() => {const pts: string[] = []; for (let a = 0; a < 64; a++) {const t = a / 64 * Math.PI * 2;
        const r = R * (1 + 0.13 * Math.sin(3 * t + T * 9) + 0.08 * Math.cos(5 * t - T * 7)) * (1 + 0.25 * Math.cos(t));
        pts.push(`${(cx + 56 + 15 + r * Math.cos(t)).toFixed(1)},${(cy + 130 * (1 - monte) + 15 + r * 0.75 * Math.sin(t)).toFixed(1)}`);} return 'M' + pts.join('L') + 'Z';})()} fill="#0B0B0D" />
    </svg>}
  </AbsoluteFill>;
};

// 7 · 12,55–13,65 noir : « Les six d'un coup ? » mot par mot
const P7: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 12.55, 14.2)) return null;
  return <AbsoluteFill style={{background: '#0B0B0D', ...sortie(T, 13.95, 0.22)}}>
    <div style={{position: 'absolute', left: 170, top: 400, transform: `translateX(${-(T - 12.6) * 30}px)`, lineHeight: 1.08}}>
      <Mots T={T} mots={[['Même', 12.85], ['pour', 12.97], ['une', 13.07]]} style={{fontFamily: GROT, fontWeight: 600, fontSize: 130, color: '#fff', letterSpacing: '-0.03em'}} />
      <Mots T={T} mots={[['petite', 13.15], ['entreprise ?', 13.3]]} style={{fontFamily: GROT, fontWeight: 600, fontSize: 130, color: '#fff', letterSpacing: '-0.03em'}} /></div>
  </AbsoluteFill>;
};

// 8 · 13,40–16,95 carte « Comment relancer ? » sur la ville floutée ; clic « Relance ×6 », confirmer ; zoom dans « × » → grand X
const P8: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 13.4, 17.0)) return null;
  const ent = ex(ap(T, 13.58, 0.4));
  const choix = T > 14.47 ? 1 : 0;
  // curseur : entre 13,9, va sur la 2e ligne (clic 14,45), puis sur le bouton (clic 15,25)
  const c1 = eio(ap(T, 13.9, 0.48)), c2 = eio(ap(T, 14.75, 0.42));
  const cux = mix(mix(1600, 1180, c1), 1080, c2), cuy = mix(mix(900, 600, c1), 835, c2);   // pointes dans la ligne « Projet XS » puis dans le bouton (mesurés sur le rendu)
  // zoom (réf. 15,6–16,3) centré sur le « × » de « Relance ×6 »
  const zp = ei(ap(T, 15.55, 0.75)) * 0.4 + eio(ap(T, 15.55, 0.75)) * 0.6;
  const XX = 696, XY = 610;   // centre du « X » de « Projet XS » (mesuré sur le rendu, voir qa)
  const z = mix(1, 10, zp);
  const restes = ap(T, 16.22, 0.2);   // les autres lettres disparaissent
  const fondB = ap(T, 15.7, 0.3);
  // grand X : glyphe → 2 barres aux angles des 2 rues de Sion (47,7° / 132,2°), largeur de la route à l'image 16,9 (306 px)
  const mo = eio(ap(T, 16.45, 0.45));
  return <AbsoluteFill style={{background: '#fff'}}>
    <AbsoluteFill style={{opacity: (1 - fondB) * ap(T, 13.4, 0.25)}}>
      <Img src={staticFile('uber-elzak/ville_fond.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(.92)', transform: `scale(${1.12 + 0.03 * ap(T, 13.4, 2.2)})`}} />
    </AbsoluteFill>
    {T < 16.53 && <AbsoluteFill style={{transform: `translate(${(960 - XX) * zp}px, ${(540 - XY) * zp}px) scale(${z})`, transformOrigin: `${XX}px ${XY}px`, opacity: 1 - ap(T, 16.45, 0.08)}}>
      <div style={{position: 'absolute', left: 330, top: 190, width: 1260, height: 720, borderRadius: 40, background: `rgba(255,255,255,${1 - restes})`,
        boxShadow: restes < 1 ? `0 40px 90px rgba(0,0,0,${0.25 * (1 - fondB)})` : undefined, transform: `translateY(${(1 - ent) * 120}px) scale(${(0.92 + 0.08 * ent) * 1.2})`,
        opacity: cl(ent * 2), filter: ent < 0.97 ? `blur(${(1 - ent) * 16}px)` : undefined}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 54, textAlign: 'center', fontFamily: GROT, fontWeight: 600, fontSize: 50, color: ENCRE, opacity: 1 - restes}}>Quelle taille de projet ?</div>
        {[{ic: 'main', t: 'Projet XL', s: 'logiciel, CRM, site complet', d: 'oui'}, {ic: 'robot', t: 'Projet XS', s: 'une seule tâche à régler', d: 'oui aussi'}].map((r, i) => {
          const sel = choix === i;
          return <div key={i} style={{position: 'absolute', left: 60, right: 60, top: 150 + i * 190, height: 170, borderRadius: 26, border: `4px solid ${sel && restes < 1 ? ENCRE : 'transparent'}`,
            background: sel ? 'transparent' : 'transparent', boxSizing: 'border-box'}}>
            <div style={{position: 'absolute', left: 34, top: 33, width: 96, height: 96, borderRadius: 24, background: i ? 'linear-gradient(150deg,#6A48EE,#2A1784)' : '#F0EFF3', display: 'flex',
              alignItems: 'center', justifyContent: 'center', opacity: 1 - restes}}>
              {i ? <Robot taille={72} /> : <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={ENCRE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 11V5a1.5 1.5 0 0 1 3 0v5 M10 10V3.5a1.5 1.5 0 0 1 3 0V10 M13 10V4.5a1.5 1.5 0 0 1 3 0V11 M16 11V7.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 15a1.5 1.5 0 0 1 2.4-1.8L7 14.5" /></svg>}</div>
            <div style={{position: 'absolute', left: 170, top: 30, fontFamily: GROT, fontWeight: 700, fontSize: 56, color: ENCRE, whiteSpace: 'pre', letterSpacing: '-0.02em'}}>
              {i ? <><span style={{opacity: 1 - restes, filter: restes ? `blur(${restes * 10}px)` : undefined}}>Projet </span><span>X</span><span style={{opacity: 1 - restes, filter: restes ? `blur(${restes * 10}px)` : undefined}}>S</span></> :
                <span style={{opacity: 1 - restes}}>{r.t}</span>}</div>
            <div style={{position: 'absolute', left: 170, top: 100, fontFamily: IN, fontWeight: 500, fontSize: 30, color: GRIS, opacity: 1 - restes}}>{r.s}</div>
            <div style={{position: 'absolute', right: 40, top: 58, fontFamily: IN, fontWeight: 600, fontSize: 34, color: i ? VIOLET : GRIS, opacity: 1 - restes}}>{r.d}</div>
          </div>;
        })}
        <div style={{position: 'absolute', left: 60, right: 60, bottom: 56, height: 110, borderRadius: 24, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: IN, fontWeight: 600, fontSize: 40, color: '#fff', transform: `scale(${1 - 0.04 * clicK(T, 15.25)})`, opacity: 1 - restes}}>Aucun projet trop petit</div>
      </div>
    </AbsoluteFill>}
    {vis(T, 13.9, 15.55) && <Curseur x={cux} y={cuy} clic={Math.max(clicK(T, 14.45), clicK(T, 15.25))} s={1.15} />}
    {T >= 16.45 && <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: ap(T, 16.45, 0.08) * (1 - ap(T, 16.9, 0.08))}}>
      {[[48, 47.7], [132, 132.2]].map(([a0, a1], i) => {
        // départ = le « X » de « XS » à l'image 16,45 (bras ≈ 280 px, trait ≈ 110 px, mesurés sur le rendu)
        const a = mix(a0, a1, mo) * Math.PI / 180, L = mix(255, 2600, mo), w = mix(100, 306, mo);
        return <line key={i} x1={960 - Math.cos(a) * L} y1={540 + Math.sin(a) * L} x2={960 + Math.cos(a) * L} y2={540 - Math.sin(a) * L} stroke="#111114" strokeWidth={w} strokeLinecap="butt" />;
      })}</svg>}
  </AbsoluteFill>;
};

// 9 · V4 : la ville sert l'histoire — voix « Basé à Sion, je vous réponds moi-même. En visio… ou, en Valais, dans vos locaux. »
// (temps du plan = temps réel − 0,55 ; mots relevés par transcription de voix_D.wav) : noms des rues + épingle Sion (17,9) → carte « Zachary
// te répond lui-même » (18,7) → carte d'appel vidéo générique (19,9) → la voiture s'arrête devant « Tes locaux · exemple » (21,95) → « Commente DEVIS ».
const Carte: React.FC<{T: number; t0: number; t1: number; style: React.CSSProperties; children: React.ReactNode}> = ({T, t0, t1, style, children}) => {
  if (!vis(T, t0, t1 + 0.3)) return null;
  const p = ex(ap(T, t0, 0.4)), o = ap(T, t1, 0.25);
  return <div style={{position: 'absolute', background: '#fff', borderRadius: 34, boxShadow: '0 30px 70px rgba(20,20,40,.22), 0 2px 6px rgba(0,0,0,.06)', boxSizing: 'border-box',
    opacity: cl(p * 2) * (1 - o), transform: `translateY(${(1 - p) * 40 - o * 30}px) scale(${0.9 + 0.1 * p})`, filter: p < 0.97 || o > 0 ? `blur(${(1 - p) * 12 + o * 16}px)` : undefined, ...style}}>{children}</div>;
};
const Visio: React.FC<{T: number}> = ({T}) => {
  const ic = (d: string, fond: string) => <div style={{width: 64, height: 64, borderRadius: 32, background: fond, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></div>;
  const parle = 0.5 + 0.5 * Math.sin(T * 14);
  return <Carte T={T} t0={19.9} t1={21.3} style={{right: 110, top: 150, width: 680, padding: 26}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: IN, fontWeight: 700, fontSize: 30, color: ENCRE}}>
      <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke={VIOLET} strokeWidth={2} strokeLinejoin="round"><rect x="2" y="6" width="14" height="12" rx="3" /><path d="M16 10.5l6-3.5v10l-6-3.5z" /></svg>
      Visio<div style={{marginLeft: 'auto', width: 12, height: 12, borderRadius: 6, background: VIOLET, opacity: 0.4 + 0.6 * parle}} /></div>
    <div style={{display: 'flex', gap: 16, marginTop: 20}}>
      <div style={{flex: 1, height: 250, borderRadius: 22, background: 'linear-gradient(160deg,#2A1784,#16161A)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
        boxShadow: `0 0 0 ${3 + 3 * parle}px rgba(91,75,240,.55)`}}>
        <Tuile taille={104} /><div style={{fontFamily: IN, fontWeight: 600, fontSize: 26, color: '#fff'}}>Zachary · Elzak</div></div>
      <div style={{flex: 1, height: 250, borderRadius: 22, background: '#ECEBF2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
        <svg width={104} height={104} viewBox="0 0 24 24" fill="#B9B6C6"><circle cx="12" cy="8.5" r="4.2" /><path d="M3.5 21c.8-4.4 4.2-6.8 8.5-6.8s7.7 2.4 8.5 6.8z" /></svg>
        <div style={{fontFamily: IN, fontWeight: 600, fontSize: 26, color: GRIS}}>Vous</div></div></div>
    <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 22}}>
      {ic('M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3', '#3A3A42')}
      {ic('M3 7h11v10H3z M14 10.5l6-3.5v10l-6-3.5z', '#3A3A42')}
      <div style={{width: 110, height: 64, borderRadius: 32, background: '#E5484D', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={36} height={36} viewBox="0 0 24 24" fill="#fff"><path d="M2.5 13.5c5.5-5 13.5-5 19 0l-2.6 2.6-3.6-1.6v-2.6c-2.4-.8-4.2-.8-6.6 0v2.6l-3.6 1.6z" /></svg></div></div>
  </Carte>;
};
const P9: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 16.88, 26.5)) return null;
  const ret = eio(ap(T, 25.3, 0.85)), part = ei(ap(T, 26.0, 0.4));
  const s = mix(1, 0.62, ret);
  return <AbsoluteFill style={{background: '#fff'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-ret * 330}px, ${-ret * 170 - part * 260}px) scale(${s})`, transformOrigin: '50% 50%',
      borderRadius: ret * 60, overflow: 'hidden', boxShadow: ret > 0 ? `0 40px 80px rgba(0,0,0,${0.2 * ret})` : undefined, opacity: 1 - part, filter: part > 0 ? `blur(${part * 20}px)` : undefined}}>
      <Ville3 T={T} />
      <Carte T={T} t0={18.62} t1={19.75} style={{left: 110, top: 800, padding: '22px 40px 22px 22px', display: 'flex', alignItems: 'center', gap: 24}}>
        <Tuile taille={96} /><div><div style={{fontFamily: GROT, fontWeight: 700, fontSize: 50, color: ENCRE, letterSpacing: '-0.02em'}}>Zachary</div>
          <div style={{fontFamily: IN, fontWeight: 500, fontSize: 32, color: GRIS, marginTop: 2}}>vous répond lui-même</div></div></Carte>
      <Visio T={T} />
      {T > 22.8 && <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${1 + 0.04 * ap(T, 22.9, 3.5)})`}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 40, fontFamily: GROT, fontWeight: 700, letterSpacing: '-0.04em', textShadow: '0 8px 40px rgba(0,0,0,.3)'}}>
          <span style={{...flouNet(T, 22.87), fontSize: 190, color: '#fff'}}>Votre</span>
          <span style={{...flouNet(T, 23.33), fontSize: 210, color: '#fff', background: VIOLET, padding: '0 36px 10px', borderRadius: 34, textShadow: 'none'}}>devis</span></div>
        <div style={{margin: '44px auto 0', width: 'fit-content', padding: '16px 48px 20px', borderRadius: 30, background: '#fff', boxShadow: '0 24px 60px rgba(20,20,40,.2)', fontFamily: IN, fontWeight: 600, fontSize: 64, color: ENCRE, opacity: ap(T, 24.0, 0.2)}}>
          <Mots T={T} mots={[['Gratuit', 24.15], ['et', 24.47], ['sans', 24.81], ['engagement.', 25.0]]} style={{justifyContent: 'center'}} gap="0.3em" /></div></div>}
      <div style={{position: 'absolute', right: 26, bottom: 18, fontFamily: IN, fontWeight: 500, fontSize: 17, color: 'rgba(0,0,0,.45)', opacity: ap(T, 17.9, 0.5)}}>
        Sion · données © OpenStreetMap contributors (ODbL)</div>
    </div>
  </AbsoluteFill>;
};

// « Certaines demandes se règlent en deux jours. » pendant le zoom dans le X (temps du plan : 15,65–17,45)
const Jours: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 15.6, 17.9)) return null;
  const p = ex(ap(T, 15.62, 0.35));
  return <div style={{position: 'absolute', left: 0, right: 0, top: 90, display: 'flex', justifyContent: 'center', ...sortie(T, 17.6, 0.22)}}>
    <div style={{background: '#fff', borderRadius: 60, padding: '14px 64px 26px', boxShadow: '0 24px 60px rgba(20,20,40,.18), 0 2px 6px rgba(0,0,0,.06)', fontFamily: GROT, fontWeight: 700, fontSize: 130,
      color: ENCRE, letterSpacing: '-0.04em', opacity: cl(p * 2), transform: `translateY(${(1 - p) * 30}px) scale(${0.92 + 0.08 * p})`}}>
      <Mots T={T} mots={[['Parfois', 15.7], ['en', 16.85], ['2', 16.97], ['jours.', 17.18]]} style={{justifyContent: 'center'}} /></div></div>;
};

// 10 · 24,20–26,90 bulles de messages + carte du logiciel (exemple), points de saisie
const P10: React.FC<{T: number}> = ({T}) => {
  if (!vis(T, 24.2, 27.2)) return null;
  const monte = eio(ap(T, 25.45, 0.5)) * 120 + (T - 24.2) * 10;
  const out = ap(T, 26.3, 0.4);
  const bulle = (t0: number): React.CSSProperties => {const p = ex(ap(T, t0, 0.35)); return {opacity: cl(p * 2), transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p})`,
    filter: p < 0.97 ? `blur(${(1 - p) * 10}px)` : undefined};};
  const points = (t0: number, t1: number) => vis(T, t0, t1) && <div style={{display: 'flex', gap: 8, padding: '22px 26px', borderRadius: 36, background: '#E9E9EE', width: 'fit-content'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#8A8794', opacity: 0.4 + 0.6 * Math.max(0, Math.sin(T * 9 - i * 0.9))}} />)}</div>;
  return <AbsoluteFill style={{background: '#fff'}}>
    <AbsoluteFill style={{transform: `translateY(${-monte}px)`, opacity: 1 - out, filter: out > 0 ? `blur(${out * 22}px)` : undefined}}>
      <div style={{position: 'absolute', left: 360, top: 270, ...bulle(24.45)}}>
        <div style={{padding: '24px 40px', borderRadius: 40, background: '#E9E9EE', fontFamily: IN, fontWeight: 600, fontSize: 80, color: ENCRE}}>J'ai un petit projet.</div></div>
      <div style={{position: 'absolute', right: 400, top: 440}}>{points(24.6, 24.92)}</div>
      <div style={{position: 'absolute', right: 400, top: 440, ...bulle(24.92)}}>
        <div style={{padding: '24px 40px', borderRadius: 40, background: ENCRE, fontFamily: IN, fontWeight: 600, fontSize: 80, color: '#fff'}}>Réponse sous 24 h !</div></div>
      <div style={{position: 'absolute', left: 660, top: 620, width: 600, height: 320, borderRadius: 34, background: '#fff', boxShadow: '0 24px 60px rgba(20,20,40,.14), 0 2px 6px rgba(0,0,0,.05)',
        padding: 36, boxSizing: 'border-box', ...bulle(25.55)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Tuile taille={56} /><div style={{fontFamily: IN, fontWeight: 700, fontSize: 26, color: '#16279B', letterSpacing: '0.08em'}}>ELZAK</div>
          <div style={{marginLeft: 'auto', fontFamily: IN, fontWeight: 600, fontSize: 19, color: GRIS, background: '#F0EFF3', borderRadius: 16, padding: '5px 12px'}}>exemple</div></div>
        <div style={{fontFamily: GROT, fontWeight: 700, fontSize: 46, color: ENCRE, marginTop: 30, letterSpacing: '-0.02em'}}>Demande de devis</div>
        <div style={{fontFamily: IN, fontWeight: 500, fontSize: 24, color: GRIS, marginTop: 8}}>Gratuit · sans engagement</div>
        <div style={{display: 'flex', gap: 10, marginTop: 22}}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{flex: 1, height: 12, borderRadius: 6, background: VIOLET,
          opacity: cl((T - 25.8 - i * 0.07) / 0.15)}} />)}</div>
      </div>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 900, top: 760, opacity: ap(T, 26.7, 0.15)}}>{points(26.7, 27.3)}</div>
  </AbsoluteFill>;
};

// 11 · 26,85–30,00 fin : vrai logo, « Demandez votre devis sur elzak.ch » (pas la carte Instagram de la réf.)
const P11: React.FC<{T: number}> = ({T}) => {
  if (T < 26.85) return null;
  const lg = ex(ap(T, 26.9, 0.5));
  return <AbsoluteFill style={{background: '#fff', opacity: ap(T, 26.85, 0.2)}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 195, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34,
      transform: `scale(${0.85 + 0.15 * lg}) translateY(${-(T - 26.9) * 6}px)`, opacity: lg, filter: lg < 0.97 ? `blur(${(1 - lg) * 14}px)` : undefined}}>
      <Tuile taille={170} /><div style={{fontFamily: IN, fontWeight: 700, fontSize: 120, color: '#16279B', letterSpacing: '0.07em'}}>ELZAK</div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 415, textAlign: 'center', fontFamily: GROT, fontWeight: 700, fontSize: 84, letterSpacing: '-0.03em', color: ENCRE, ...flouNet(T, 27.3)}}>
      Demandez votre devis sur</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 495, textAlign: 'center', transform: `scale(${1 + 0.03 * ap(T, 27.5, 3)})`}}>
      <span style={{fontFamily: GROT, fontWeight: 700, fontSize: 230, letterSpacing: '-0.045em', color: VIOLET, ...flouNet(T, 27.5)}}>elzak.ch</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 42, color: GRIS, ...flouNet(T, 27.85)}}>
      Gratuit et sans engagement · Réponse sous 24 heures en semaine</div>
  </AbsoluteFill>;
};

const DEC = 0.55;   // plans 8–9 décalés pour laisser finir « Même pour une petite entreprise ? »
const DEC11 = -0.25; // V4 : plan 10 (bulles) retiré, la carte de fin suit directement la ville (26,6 s)
const Scene: React.FC = () => {
  const T = useCurrentFrame() / FPS;
  return <AbsoluteFill style={{background: '#fff'}}>
    <P1 T={T} /><P3 T={T} /><P2 T={T} /><P4 T={T} /><P5 T={T} /><P6 T={T} /><P7 T={T} /><P8 T={T - DEC} /><P9 T={T - DEC} /><Jours T={T - DEC} /><P11 T={T - DEC11} />
    {/* le point du plan 1 reste visible par-dessus le logo pendant son trajet */}
  </AbsoluteFill>;
};

const Polices: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [h] = useState(() => delayRender('polices'));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const f = [new FontFace(IN, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(GROT, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'})];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); setOk(true); continueRender(h);});
  }, [h]);
  return ok ? <>{children}</> : null;
};

export const FilmUberElzak5: React.FC = () => <Polices><Scene /><Sequence><Audio src={staticFile('uber-elzak/mix_E.wav')} /></Sequence></Polices>;
export const FilmUberElzak5Muet: React.FC = () => <Polices><Scene /></Polices>;

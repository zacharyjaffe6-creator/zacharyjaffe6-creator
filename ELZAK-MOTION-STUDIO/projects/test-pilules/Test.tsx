// TEST DE MOUVEMENT (18.12.2026) — 3,5 s : la caméra glisse le long d'une rangée de pilules en verre, comme la référence
// arpit (pilules « Funnels / Website / Follow-up »), mais avec les COURBES MESURÉES image par image sur la référence
// (presets/courbes-mesurees.ts) au lieu de courbes inventées. Contenu ELZAK : Site web · CRM · recherche « Automatisation »
// · Agent IA. Accent unique violet ELZAK (la lumière jaune de la référence devient violette).
// Flou de vitesse horizontal proportionnel à la vitesse réelle de la caméra (obturateur 180° simulé).
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {PANO_ARPIT_PROPRE as PANO_ARPIT, DERIVE_APRES_COUPE, lireCourbe} from '../../presets/courbes-mesurees';

export const TEST_PILULES = {w: 1080, h: 1920, fps: 60, duree: 3.5};
const FPS = 60;
const I = 'Inter ELZAK', H = 'Hanken ELZAK';
const V = '#5B4BF0';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- caméra : somme de panoramiques mesurés qui se chevauchent (la caméra ne s'arrête jamais) ----------
const ECART = 1060;                 // distance entre deux pilules (px)
const PANS = [0.5, 1.15, 2.2];      // départs des panoramiques (s)
const T_RECUL = 2.78;               // recul final (même courbe)
const camX = (t: number) => {
  let x = 0.22 * ECART * lireCourbe(DERIVE_APRES_COUPE, t);   // le plan commence déjà en mouvement
  for (const p of PANS) x += ECART * lireCourbe(PANO_ARPIT, t - p);
  // au recul, la caméra revient se centrer entre la recherche et « Agent IA » (même courbe mesurée)
  x -= 0.8 * ECART * lireCourbe(PANO_ARPIT, (t - T_RECUL) * 1.35);
  return x;
};
const camS = (t: number) => L(1, 0.52, lireCourbe(PANO_ARPIT, (t - T_RECUL) * 1.35));

// ---------- pilules ----------
type Pil = {txt: string; recherche?: boolean};
const PILULES: Pil[] = [{txt: 'Site web'}, {txt: 'CRM'}, {txt: 'Automatisation', recherche: true}, {txt: 'Agent IA'}];
// une pilule est centrée quand son panoramique atteint ~80 % (elle continue ensuite de glisser lentement, comme la réf.)
const CENTRE_K = 0.8;
const posPilule = (i: number) => {
  const avant = 0.22 * ECART * 1 * (i === 0 ? 0.55 : 1);
  return i === 0 ? avant : 0.22 * ECART + ECART * (i - 1 + CENTRE_K);
};

const Loupe: React.FC<{c: string; s: number}> = ({c, s}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke={c} strokeWidth="2.6" />
    <path d="M15.5 15.5L21 21" stroke={c} strokeWidth="2.8" strokeLinecap="round" /></svg>
);

const Pilule: React.FC<{p: Pil; t: number; tFrappe: number}> = ({p, t, tFrappe}) => {
  const h = 230;
  if (p.recherche) {
    // frappe à vitesse humaine (≈ 18 caractères/s), curseur qui clignote
    const n = Math.round(cl((t - tFrappe) * 22, 0, p.txt.length));
    const curseur = Math.floor(t * 2.2) % 2 === 0 || (n > 0 && n < p.txt.length);
    return (
      <div style={{height: h, borderRadius: h / 2, padding: '0 22px 0 60px', display: 'flex', alignItems: 'center', gap: 40,
        background: 'linear-gradient(180deg, #FFFFFF 0%, #E9E8EE 100%)', boxShadow: '0 40px 90px rgba(0,0,0,.55), inset 0 -4px 10px rgba(0,0,0,.08)'}}>
        <div style={{fontFamily: I, fontWeight: 500, fontSize: 100, letterSpacing: '-0.035em', color: '#111114', whiteSpace: 'nowrap', minWidth: 680}}>
          {p.txt.slice(0, n)}<span style={{opacity: curseur ? 1 : 0, fontWeight: 300}}>|</span>
        </div>
        <div style={{width: 186, height: 186, borderRadius: 93, background: '#0B0B0E', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'inset 0 2px 0 rgba(255,255,255,.18)'}}><Loupe c={V} s={92} /></div>
      </div>
    );
  }
  return (
    <div style={{height: h, borderRadius: h / 2, padding: '0 92px', display: 'flex', alignItems: 'center', position: 'relative',
      background: 'linear-gradient(180deg, rgba(255,255,255,.13) 0%, rgba(255,255,255,.035) 55%, rgba(255,255,255,.07) 100%)',
      boxShadow: 'inset 0 3px 0 rgba(255,255,255,.55), inset 0 -3px 8px rgba(255,255,255,.18), inset 0 0 0 2px rgba(255,255,255,.22), 0 40px 90px rgba(0,0,0,.6)'}}>
      {/* reflet du verre */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 14, height: 70, borderRadius: 50,
        background: 'linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0))'}} />
      <div style={{fontFamily: I, fontWeight: 500, fontSize: 120, letterSpacing: '-0.035em', color: '#F7F7F9', whiteSpace: 'nowrap', position: 'relative'}}>{p.txt}</div>
    </div>
  );
};

const Test: React.FC = () => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    Promise.all([new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'})]
      .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => { setPret(true); continueRender(poignee); });
  }, [poignee]);
  const f = useCurrentFrame();
  const t = f / FPS;
  if (!pret) return <AbsoluteFill style={{background: '#07070A'}} />;
  const x = camX(t), s = camS(t);
  // vitesse écran (px par 1/60 s) → flou directionnel ; obturateur 180° : traînée = moitié du déplacement d'une image
  const v = Math.abs((camX(t) - camX(t - 1 / FPS)) * s);
  const flou = Math.min(40, v * 0.5 / 2.2);
  const vs = Math.abs(camS(t) - camS(t - 1 / FPS)) * 1080;
  const flouS = Math.min(14, vs * 0.6);
  const tFrappe = PANS[1] + 0.12;
  // lumière violette qui balaie le fond (transposition de la lueur jaune de la réf.), plus lente que la caméra (profondeur)
  const lx = 200 - x * 0.18;
  return (
    <AbsoluteFill style={{background: '#07070A', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="flou-h" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${flou.toFixed(2)} ${(flouS * 0.4).toFixed(2)}`} /></filter>
      </svg>
      <div style={{position: 'absolute', left: lx - 900, top: 980, width: 2200, height: 1400, borderRadius: '50%',
        background: `radial-gradient(closest-side, rgba(91,75,240,.55), rgba(91,75,240,.18) 55%, rgba(91,75,240,0))`, filter: 'blur(40px)'}} />
      <div style={{position: 'absolute', left: lx - 300, top: 1250, width: 1800, height: 260, borderRadius: '50%', transform: 'rotate(-14deg)',
        background: 'radial-gradient(closest-side, rgba(140,128,255,.35), rgba(140,128,255,0))', filter: 'blur(30px)'}} />
      {/* rangée de fond : copies floues, plus petites, parallaxe lente = profondeur */}
      <div style={{position: 'absolute', left: 540, top: 560, transform: `translateX(${-x * 0.5 * s}px) scale(${0.5 * s + 0.1})`, transformOrigin: '0 0',
        filter: 'blur(14px)', opacity: 0.16}}>
        {PILULES.map((p, i) => (
          <div key={i} style={{position: 'absolute', left: posPilule(i) * 1.05 + 300, top: 0, transform: 'translate(-50%,-50%)'}}><Pilule p={{txt: p.txt}} t={t} tFrappe={99} /></div>
        ))}
      </div>
      {/* rangée principale */}
      <AbsoluteFill style={{filter: flou > 0.6 || flouS > 0.6 ? 'url(#flou-h)' : 'none'}}>
        <div style={{position: 'absolute', left: 540, top: 960, transform: `scale(${s}) translateX(${-x}px)`, transformOrigin: '0 0'}}>
          {PILULES.map((p, i) => (
            <div key={i} style={{position: 'absolute', left: posPilule(i), top: 0, transform: 'translate(-50%,-50%)'}}><Pilule p={p} t={t} tFrappe={tFrappe} /></div>
          ))}
        </div>
      </AbsoluteFill>
      {/* grain léger fixe */}
      <AbsoluteFill style={{opacity: 0.05, backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 0.6px, transparent 0.7px)', backgroundSize: '3px 3px'}} />
    </AbsoluteFill>
  );
};
export const TestPilules: React.FC = () => <Test />;

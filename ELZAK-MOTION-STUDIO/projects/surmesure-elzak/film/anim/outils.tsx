// Outils communs de la maquette animée (surmesure-elzak) : temps, courbes mesurées, textes, fonds, photos, objets.
import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {lireCourbe, PANO_ARPIT_PROPRE} from '../../../../presets/courbes-mesurees';
export const D = 'surmesure-elzak/film/';
export const GROT = 'Hanken SM', INTER = 'Inter SM', SERIF = 'Instrument SM';
export const VIOLET = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114', BLANC = '#F4F3F7', NUIT = '#07070A';
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** geste mesuré (référence de motion designer) entre t0 et t0+d */
export const geste = (T: number, t0: number, d: number) => lireCourbe(PANO_ARPIT_PROPRE, cl((T - t0) / d) * (PANO_ARPIT_PROPRE.length - 1) / 30);
export const lin = (T: number, a: number, b: number) => cl((T - a) / (b - a));
export const doux = (x: number) => {const t = cl(x); return t * t * (3 - 2 * t);};
export const accel = (x: number) => Math.pow(cl(x), 2.6);
export const cles = (T: number, k: [number, number][]) => {if (T <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (T <= k[i][0]) return mix(k[i - 1][1], k[i][1], (T - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1];};
export const useT = () => {const f = useCurrentFrame(), {width: w, height: h, fps} = useVideoConfig(); return {T: f / fps, f, w, h, V: h > w};};
export const Polices: React.FC = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {const p = (n: string, u: string, o: FontFaceDescriptors) => new FontFace(n, `url(${staticFile('fonts/' + u)})`, o).load().then((x) => document.fonts.add(x));
    Promise.all([p(GROT, 'hanken-grotesk-latin-wght-normal.woff2', {weight: '100 900'}), p(INTER, 'inter-latin-wght-normal.woff2', {weight: '100 900'}), p(SERIF, 'instrument-serif-italic-latin.woff2', {style: 'italic'})]).then(() => continueRender(h));}, [h]);
  return null;
};
export const Mot: React.FC<{T: number; t: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number}> = ({T, t, out = 1e9, children, style, dy = 46}) => {
  const e = geste(T, t - 0.05, 0.5), s = accel((T - out) / 0.24);
  return <span style={{display: 'inline-block', opacity: cl((T - t + 0.05) / 0.1) * (1 - s), transform: `translateY(${(1 - e) * dy - s * 40}px)`, filter: e < 0.97 || s > 0 ? `blur(${(1 - e) * 14 + s * 16}px)` : undefined, ...style}}>{children}</span>;
};
export const Centre: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>;
export const Curseur: React.FC<{x: number; y: number; clic?: number; s?: number}> = ({x, y, clic = 0, s = 1.7}) => <svg width={40 * s} height={40 * s} viewBox="0 0 40 40" style={{position: 'absolute', left: x - 6 * s, top: y - 4 * s, transform: `scale(${1 - 0.16 * clic})`, transformOrigin: '15% 10%', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))'}}><path d="M6 4l24 13-10.5 3L14 30z" fill="#fff" stroke="#111114" strokeWidth="2" strokeLinejoin="round" /></svg>;
/** démo V3 (images déjà calculées) à une vitesse libre ; fondu entre deux images quand on ralentit. `ech` = taille en vertical */
export const Verre: React.FC<{n: number; ech?: number; dx?: number; dy?: number}> = ({n, ech = 1, dx = 0, dy = 0}) => {
  const {w, h, V} = useT(), a = cl(Math.floor(n), 1, 180), k = n - Math.floor(n), src = (i: number) => staticFile(`surmesure-elzak/demo-nuit3/f_${String(cl(i, 1, 180)).padStart(4, '0')}.jpg`);
  const L = V ? 1290 * ech : w * ech, H = L * 9 / 16, m = V ? 'linear-gradient(transparent 0,#000 7%,#000 93%,transparent 100%)' : undefined;
  return <AbsoluteFill style={{background: V ? 'linear-gradient(180deg,#2A1590 0%,#160A52 24%,#0B0626 52%,#050409 82%)' : NUIT, overflow: 'hidden'}}>
    {[[a, 1], [a + 1, k]].map(([i, o], j) => o > 0.02 ? <Img key={j} src={src(i)} style={{position: 'absolute', width: L, height: H, left: (w - L) / 2 + dx + (V ? 46 * doux((n - 125) / 45) : 0), top: (h - H) / 2 + dy, opacity: o, WebkitMaskImage: m, maskImage: m, maxWidth: 'none'}} /> : null)}
  </AbsoluteFill>;
};
export const Photo: React.FC<{src: string; z?: number; x?: number; y?: number; ox?: string; style?: React.CSSProperties}> = ({src, z = 1, x = 0, y = 0, ox = '50% 50%', style}) => <Img src={staticFile(D + src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: ox, transform: `translate(${x}px,${y}px) scale(${z})`, ...style}} />;
export const Objet: React.FC<{nom: string; i: number; taille: number; style?: React.CSSProperties}> = ({nom, i, taille, style}) => <Img src={staticFile(`${D}objets/${nom}/f_${String(cl(Math.round(i), 1, 36)).padStart(4, '0')}.png`)} style={{position: 'absolute', width: taille, height: taille, marginLeft: -taille / 2, marginTop: -taille / 2, ...style}} />;
/** atelier dessiné en poussière : grains tirés de la vraie photo, posés en ordre, déterministe */
export const Poussiere: React.FC<{k: number; sort?: number; opacite: number}> = ({k, sort = 0, opacite}) => {
  const {w, h, V, f} = useT(), c = useRef<HTMLCanvasElement>(null), [g, setG] = useState<number[][] | null>(null), [d] = useState(() => delayRender('grains'));
  useEffect(() => {fetch(staticFile(`${D}grains_${V ? 'v' : 'h'}.json`)).then((r) => r.json()).then(setG);}, [V]);
  useEffect(() => {const x = c.current?.getContext('2d'); if (!x || !g) return; x.clearRect(0, 0, w, h);
    g.forEach(([gx, gy, b, gg, r], i) => {const s = Math.sin(i * 12.9898) * 43758.5453, a = s - Math.floor(s), u = (a * 7919) % 1, p = cl((k * 1.7 - 0.7 * (0.55 * gx / w + 0.45 * a))), e = 1 - Math.pow(1 - p, 3), q = 1 - e;
      const X = gx + q * (420 + 900 * a) * Math.cos(6.28 * u + q * 2.4) + sort * (a - 0.5) * 900, Y = gy + q * (260 - 900 * u) + q * 60 * Math.sin(f * 0.06 + i) - sort * 500 * a;
      const t = (1.4 + 2.2 * u) * (1 + q * 1.4); x.globalAlpha = cl(p * 5) * (0.55 + 0.45 * e); x.fillStyle = `rgb(${b},${gg},${r})`; x.fillRect(X, Y, t, t);}); continueRender(d);}, [g, k, sort, f, w, h, d]);
  return <canvas ref={c} width={w} height={h} style={{position: 'absolute', inset: 0, opacity: opacite}} />;
};
/** logiciel à plat pour l'écran de la tablette (mêmes contenus que la V3, données d'exemple, aucun prix) */
export const Logiciel: React.FC<{T: number; t0: number}> = ({T, t0}) => {
  const M = ['Relances', 'Planning', 'Factures', 'Espace client', 'Tableau de bord', 'Fiches clients'], i = T < t0 + 1 ? 0 : T < t0 + 2.05 ? 1 : 4, dep = i === 0 ? t0 - 0.4 : i === 1 ? t0 + 1 : t0 + 2.05;
  const pos = mix(mix(0, 1, geste(T, t0 + 0.95, 0.5)), 4, geste(T, t0 + 2, 0.5)), e = (k: number) => {const g = geste(T, dep - 0.14 + k * 0.06, 0.6); return {opacity: cl(g * 2), transform: `translateY(${(1 - g) * 60}px)`};};
  const carte: React.CSSProperties = {background: 'rgba(255,255,255,.07)', border: '1px solid rgba(190,180,255,.22)', borderRadius: 18};
  return <div style={{width: 1200, height: 800, background: 'radial-gradient(120% 120% at 100% 0,#2C2180 0,#120D33 45%,#0A0818 100%)', color: '#F6F5FA', fontFamily: INTER, position: 'relative', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 40, top: 34, display: 'flex', gap: 14, alignItems: 'center', fontFamily: GROT, fontWeight: 700, fontSize: 30, letterSpacing: '.04em'}}><Tuile taille={46} />ELZAK</div>
    <div style={{position: 'absolute', right: 40, top: 44, fontSize: 23, color: '#D9D6E6'}}>Données d'exemple</div>
    <div style={{position: 'absolute', left: 30, top: 140 + pos * 76, width: 260, height: 60, borderRadius: 16, background: VIOLET}} />
    {M.map((m, k) => <div key={m} style={{position: 'absolute', left: 52, top: 154 + k * 76, fontSize: 26, fontWeight: 600}}>{m}</div>)}
    <div style={{position: 'absolute', left: 340, top: 118, right: 40}}><div style={{fontFamily: GROT, fontWeight: 700, fontSize: 68, letterSpacing: '-.02em', ...e(0)}}>{M[i]}</div>
      {i === 0 && [['Devis n° 0412 · M. Keller', 'Relance envoyée'], ['Devis n° 0413 · Atelier Rey', 'Relance envoyée'], ['Devis n° 0414 · Garage du Rhône', 'Programmée'], ['Devis n° 0415 · Salon Lina', '✓ Accepté']].map(([a, b], k) => <div key={a} style={{...carte, height: 104, marginTop: 18, padding: '0 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 28, fontWeight: 600, ...e(k + 1)}}>{a}<span style={{fontSize: 23, padding: '9px 18px', borderRadius: 30, background: k === 3 ? VIOLET : 'rgba(140,128,255,.28)'}}>{b}</span></div>)}
      {i === 1 && <div style={{display: 'flex', gap: 16, marginTop: 26}}>{[['Lundi', 'Pose cuisine', 'Reprise', 'Contrôle'], ['Mardi', 'M. Keller', 'Salon Lina', 'Atelier Rey'], ['Mercredi', 'Garage', 'Livraison'], ['Jeudi', 'Suivi', 'Point projet', 'Démo']].map((c, k) => <div key={c[0]} style={{...carte, flex: 1, height: 480, padding: 16, ...e(k + 1)}}><div style={{fontWeight: 700, fontSize: 27, marginBottom: 14}}>{c[0]}</div>{c.slice(1).map((x, q) => <div key={x} style={{height: 92, borderRadius: 13, padding: 13, marginBottom: 12, fontSize: 22, fontWeight: 600, background: q === 0 && k % 3 === 0 ? VIOLET : 'rgba(255,255,255,.1)'}}>{x}</div>)}</div>)}</div>}
      {i === 4 && <><div style={{display: 'flex', gap: 16, marginTop: 22}}>{[['18', 'devis acceptés'], ['42', 'relances faites'], ['7', 'demandes']].map(([a, b], k) => <div key={b} style={{...carte, flex: 1, padding: '16px 24px', ...e(k + 1)}}><div style={{fontFamily: GROT, fontWeight: 700, fontSize: 76, lineHeight: 1}}>{a}</div><div style={{fontSize: 23, marginTop: 8, color: '#D9D6E6'}}>{b}</div></div>)}</div>
        <div style={{...carte, marginTop: 18, height: 310, display: 'flex', alignItems: 'flex-end', gap: 20, padding: 26, ...e(4)}}>{[40, 62, 48, 80, 66, 92, 74, 100].map((v, k) => <div key={k} style={{flex: 1, height: v * 2.4 * geste(T, dep + 0.25 + k * 0.03, 0.8), borderRadius: 10, background: k === 7 ? VIOLET : 'rgba(255,255,255,.2)'}} />)}</div></>}
    </div></div>;
};
export const Tuile: React.FC<{taille: number; style?: React.CSSProperties}> = ({taille, style}) => <div style={{width: taille, height: taille, borderRadius: taille * 0.24, background: 'linear-gradient(150deg,#6A48EE,#2A1784)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', ...style}}><Img src={staticFile('uber-elzak/elzak-mark.svg')} style={{width: '74%', height: '74%'}} /></div>;

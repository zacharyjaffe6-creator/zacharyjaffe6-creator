// « messages-elzak » V3 = V2 + vrai logo ELZAK en couleur (tuile, véhicule, notification, fin) ; V2 (textes recentrés sur les devis à relancer ; animations, temps et son identiques à la V1) — — reconstruction mesurée d'une pub d'appli (reel 16:9 lu dans une capture d'écran Instagram, 30 i/s, 687 images =
// 22,9 s). Même format (1920x1080 = reel 960x540 x2), mêmes images, mêmes gestes : seul le CONTENU devient ELZAK.
// Toutes les positions / tailles / rotations 3D viennent des mesures image par image (mesures/quadfit.py → exporte.py → donnees.ts),
// curseurs (mesures/curseur.json), point bleu / cône / véhicule (mesures/carte.json), respiration de la carte sombre.
// Interfaces au style des vraies applis (bulles iMessage mode sombre, carte type Plans, notification iOS) ; aucun logo de tiers ;
// données marquées « exemple » ; aucun prix. Carte : vraie carte de Sion, © OpenStreetMap contributors (ODbL), via Overture Maps.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import * as D from './donnees';

export const FILM_ME = {w: 1920, h: 1080, fps: 30, duree: 687};

const HK = 'Hanken ME', IN = 'Inter ME';
const BLEU = '#0A7CFF';          // bulle envoyée iMessage (mesuré #0878FC)
const GRIS_B = '#232326';        // bulle reçue iMessage mode sombre (mesuré #202024)
const GRIS_IOS = '#8E8E93';
const CARTE_G = '#EBEBEB';       // cartes grises (mesuré #E8E8E8)

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const ss = (k: number) => {k = cl(k); return k * k * (3 - 2 * k);};
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);
const ei = (k: number) => Math.pow(cl(k), 3);
// interpolation par points clés [image, valeur]
const K = (r: number, pts: [number, number][]) => {
  if (r <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (r <= pts[i][0]) {const [a, va] = pts[i - 1], [b, vb] = pts[i]; return L(va, vb, (r - a) / (b - a));}
  return pts[pts.length - 1][1];
};
const hex = (v: number) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0');
const gris = (v: number) => `#${hex(v)}${hex(v)}${hex(v)}`;
const mix = (c1: string, c2: string, k: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2); return `#${a.map((v, i) => hex(L(v, b[i], cl(k)))).join('')}`;
};

// ---------- lecture des pistes mesurées ----------
type Q = {cx: number; cy: number; w: number; h: number; rz: number; rx: number; ry: number};
const piste = (p: D.Piste, r: number, tenir = 0): Q | null => {
  const n = p.v.length; if (r < p.d - tenir || r > p.d + n - 1 + tenir) return null;
  const t = cl(r - p.d, 0, n - 1), i = Math.floor(t), f = t - i;
  const a = p.v[i], b = p.v[Math.min(n - 1, i + 1)], v = a.map((x, j) => L(x, b[j], f));
  return {cx: v[0], cy: v[1], w: v[2], h: v[3], rz: v[4], rx: v[5], ry: v[6]};
};
const lerpQ = (a: Q, b: Q, k: number): Q => ({cx: L(a.cx, b.cx, k), cy: L(a.cy, b.cy, k), w: L(a.w, b.w, k), h: L(a.h, b.h, k), rz: L(a.rz, b.rz, k), rx: L(a.rx, b.rx, k), ry: L(a.ry, b.ry, k)});
// même projection que quadfit.py : rz puis rx puis ry, perspective 1000 px centrée sur l'objet
const boite = (q: Q): React.CSSProperties => ({
  position: 'absolute', left: q.cx - q.w / 2, top: q.cy - q.h / 2, width: q.w, height: q.h,
  transform: `perspective(1000px) rotateY(${-q.ry}deg) rotateX(${-q.rx}deg) rotateZ(${q.rz}deg)`,
});

// largeur d'un texte (canvas), pour ajuster la taille de police à la bulle mesurée
const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const cache = new Map<string, number>();
const larg = (t: string, f: string, p: number) => {
  const k = `${t}|${f}|${p}`; if (cache.has(k)) return cache.get(k)!;
  if (!ctx) return t.length * 0.55; ctx.font = `${p} 100px "${f}"`; const v = ctx.measureText(t).width / 100; cache.set(k, v); return v;
};

// ---------- vrai logo ELZAK (tracé et couleurs de l'en-tête d'elzak.ch : assets/logos/elzak-mark.svg) ----------
const VIOLET_SITE = 'linear-gradient(150deg, #6A48EE 0%, #2A1784 100%)';
const RobotLogo: React.FC<{t: number}> = ({t}) => (
  <svg width={t} height={t} viewBox="0 0 64 64" style={{display: 'block', overflow: 'visible'}} fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill="#16279B" /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill="#3155CE" />
    <path d="M32 13V6" stroke="#C93FD4" strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill="#DE72E8" />
    <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke="#16279B" strokeWidth={3} strokeLinecap="round" />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke="#16279B" strokeWidth={3.1} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill="#fff" stroke="#16279B" strokeWidth={3.1} />
    <circle cx="25" cy="33" r="3.4" fill="#1360EE" /><circle cx="39" cy="33" r="3.4" fill="#1360EE" />
  </svg>
);
const Marque: React.FC<{fs: number; coul: string}> = ({fs, coul}) => (
  <span style={{fontFamily: IN, fontWeight: 700, fontSize: fs, color: coul, letterSpacing: fs * 0.07, whiteSpace: 'nowrap', lineHeight: 1}}>ELZAK</span>
);

// ---------- icônes au trait ----------
const Robot: React.FC<{t: number; c: string}> = ({t, c}) => (
  <svg width={t} height={t} viewBox="0 0 64 64" style={{display: 'block', overflow: 'visible'}}>
    <g fill="none">
      <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={c} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={c} />
      <path d="M32 17V6" stroke={c} strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={c} />
      <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={c} strokeWidth={3.1} strokeLinecap="round" />
      <rect x="14" y="17" width="36" height="32" rx="13" stroke={c} strokeWidth={3.1} />
      <circle cx="25" cy="33" r="3.4" fill={c} /><circle cx="39" cy="33" r="3.4" fill={c} />
    </g>
  </svg>
);
type IcN = 'loupe' | 'horloge' | 'chevron' | 'site' | 'crm' | 'auto' | 'eclair' | 'doc' | 'fleche';
const Ic: React.FC<{n: IcN; t: number; c?: string; e?: number}> = ({n, t, c = '#000', e = 2}) => {
  const p = {stroke: c, strokeWidth: e, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const d: Record<IcN, React.ReactNode> = {
    loupe: <><circle cx="10.5" cy="10.5" r="6.5" {...p} /><path d="M15.5 15.5L21 21" {...p} /></>,
    horloge: <><circle cx="12" cy="12" r="10" fill={c} /><path d="M12 6.5V12l3.5 2" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" /></>,
    chevron: <path d="M6 9l6 6 6-6" {...p} />,
    site: <><circle cx="12" cy="12" r="9" {...p} /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" {...p} /></>,
    crm: <><circle cx="9" cy="8.5" r="3.5" {...p} /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" {...p} /><path d="M16 5.5a3.2 3.2 0 010 6.2M18 14.8c2 .8 3.2 2.5 3.5 5.2" {...p} /></>,
    auto: <><path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 3.5v5h-5" {...p} /><path d="M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20.5v-5h5" {...p} /></>,
    eclair: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill={c} stroke="none" />,
    doc: <><path d="M6 2.5h8l4.5 4.5v14.5H6z" {...p} /><path d="M14 2.5V7h4.5M9 12.5h6M9 16.5h6" {...p} /></>,
    fleche: <path d="M9 5l7 7-7 7" {...p} />,
  };
  return <svg width={t} height={t} viewBox="0 0 24 24" style={{display: 'block', overflow: 'visible'}}>{d[n]}</svg>;
};
// curseur (flèche noire à liseré blanc, comme la réf.) ; (x, y) = pointe
const Curseur: React.FC<{x: number; y: number; t: number; o?: number}> = ({x, y, t, o = 1}) => (
  <svg width={t * 0.8} height={t} viewBox="0 0 16 20" style={{position: 'absolute', left: x - t * 0.04, top: y - t * 0.03, opacity: o, overflow: 'visible'}}>
    <path d="M1 1v15.2l3.9-3.6 2.6 6 2.7-1.2-2.6-5.8 5.4-.2z" fill="#000" stroke="#fff" strokeWidth={1.3} strokeLinejoin="round" />
  </svg>
);

// ---------- bulle iMessage ----------
// texte en mots : chaque mot apparaît à son image (fondu gris → couleur, léger flou), comme dans la réf.
const Mots: React.FC<{mots: [string, number][]; r: number; coul: string; dep?: string}> = ({mots, r, coul, dep = '#7d7d82'}) => (
  <>{mots.map(([m, t0], i) => {
    const k = cl((r - t0) / 3);
    return <span key={i} style={{color: mix(dep, coul, k), opacity: k > 0 ? L(0.35, 1, k) : 0, filter: `blur(${(1 - k) * 1.2}px)`}}>{m}{i < mots.length - 1 ? ' ' : ''}</span>;
  })}</>
);
const Queue: React.FC<{c: string; h: number; cote: 'g' | 'd'}> = ({c, h, cote}) => {
  const s = h * 0.42;
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" style={{position: 'absolute', bottom: -h * 0.02, [cote === 'g' ? 'left' : 'right']: -s * 0.32, transform: cote === 'g' ? undefined : 'scaleX(-1)', overflow: 'visible'}}>
      <path d="M20 0v20H1.5C4.5 18.5 7 15.5 7 11V0z" fill={c} />
    </svg>
  );
};
const Points: React.FC<{r: number; h: number; c: string}> = ({r, h, c}) => (
  <div style={{display: 'flex', gap: h * 0.14, alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%'}}>
    {[0, 1, 2].map((i) => {const k = 0.5 + 0.5 * Math.sin((r - i * 3) / 3); return <div key={i} style={{width: h * 0.2, height: h * 0.2, borderRadius: '50%', background: c, opacity: L(0.45, 1, k)}} />;})}
  </div>
);
type BulleP = {q: Q; fond: string; cote: 'g' | 'd'; texte?: string; mots?: [string, number][]; coulT?: string; r: number; points?: boolean;
  po?: number; refH: number; o?: number; flou?: number; queue?: boolean};
const Bulle: React.FC<BulleP> = ({q, fond, cote, mots, coulT = '#ffffff', r, points, refH, o = 1, flou = 0, queue = true}) => {
  const texte = mots ? mots.map((m) => m[0]).join(' ') : '';
  const fs0 = refH * 0.42, w1 = larg(texte, IN, 500) * fs0;
  const fs = Math.min(fs0 * (q.h / refH), fs0 * (q.h / refH) * (q.w * 0.84) / Math.max(1, w1 * (q.h / refH)));
  return (
    <div style={{...boite(q), opacity: o, filter: flou ? `blur(${flou}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: q.h / 2, background: fond, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {points ? <Points r={r} h={q.h} c={cote === 'd' ? '#ffffff' : '#c8c8cc'} /> :
          <div style={{fontFamily: IN, fontWeight: 500, fontSize: fs, whiteSpace: 'nowrap', letterSpacing: -0.1, lineHeight: 1}}><Mots mots={mots!} r={r} coul={coulT} dep={cote === 'd' ? '#9cc7ff' : '#77777c'} /></div>}
      </div>
      {queue && <Queue c={fond} h={q.h} cote={cote} />}
    </div>
  );
};

// ---------- S1 : messages (0 – 223) ----------
const Messages: React.FC<{r: number}> = ({r}) => {
  const els: React.ReactNode[] = [];
  // 1. « Salut, on se voit ce soir ? » (reçu) — entre en vol incliné, puis sort par le haut (159 – 166)
  const yo0 = piste(D.YO, r);
  // rx/ry mal contraints sur une bulle fine : gardés pleins pendant l'arrivée en vol (≤ 16), atténués ensuite (sinon le texte paraît penché)
  const yo = yo0 && {...yo0, rx: yo0.rx * (r < 16 ? 1 : L(1, 0.2, cl((r - 16) / 6))), ry: yo0.ry * (r < 16 ? 1 : L(1, 0.2, cl((r - 16) / 6)))};
  if (yo && r <= 168) {
    const refH = 91;
    els.push(<Bulle key="yo" q={yo} fond={GRIS_B} cote="g" r={r} refH={refH} o={cl((168 - r) / 4)}
      mots={[['Salut,', 6], ['on', 7.5], ['se', 9], ['voit', 10], ['ce', 11.5], ['soir ?', 13]]} />);
    // heure, centrée, au-dessus de la conversation (suit la bulle)
    const k = yo.h / refH;
    els.push(<div key="h" style={{position: 'absolute', left: 0, width: 960, top: yo.cy - yo.h / 2 - 46 * k, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 9.5 * k,
      color: GRIS_IOS, opacity: cl((r - 12) / 4) * cl((164 - r) / 4)}}><span style={{fontWeight: 600}}>Aujourd'hui</span> <span style={{fontWeight: 400}}>11:54</span></div>);
  }
  // fondu des bulles envoyées quand « Passe par Elzak. » est choisie (201 – 210)
  const fb = cl((210 - r) / 9), fl = (1 - fb) * 3;
  // 2. « Oui, pourquoi pas ? » (envoyé) — points de saisie 30 – 56, se transforme 56 – 60
  const b1 = piste(D.BLEU1, r, 7);
  if (b1 && r <= 212) {
    els.push(<Bulle key="b1" q={b1} fond={BLEU} cote="d" r={r} refH={78} points={r < 57} o={fb} flou={fl}
      mots={[['Oui,', 58], ['pourquoi', 60.5], ['pas ?', 63]]} />);
  }
  // 3. « Mais j'ai mes devis à faire… » — points 84 – 108, texte 108 – 118
  const b2 = piste(D.BLEU2, r, 4);
  if (b2 && r <= 212) {
    els.push(<Bulle key="b2" q={b2} fond={BLEU} cote="d" r={r} refH={78} points={r < 108} o={fb} flou={fl}
      mots={[["J'ai", 108], ['12', 109.5], ['devis', 111], ['à', 112.5], ['relancer…', 114]]} />);
  }
  // « Lu » sous la dernière bulle envoyée
  const lu = (q: Q | null, a: number, b: number, key: string) => q && els.push(
    <div key={key} style={{position: 'absolute', left: q.cx + q.w / 2 - 60, width: 56, top: q.cy + q.h * 0.56, textAlign: 'right', fontFamily: IN, fontWeight: 500,
      fontSize: 8.5 * (q.h / 78), color: GRIS_IOS, opacity: cl((r - a) / 3) * cl((b - r) / 3)}}>Lu</div>);
  if (r >= 76 && r <= 112) lu(b1, 76, 110, 'lu1');
  if (r >= 120 && r <= 160) lu(b2, 122, 158, 'lu2');
  // 4. « Passe par Elzak. » (reçu) — points 137 – 163, texte 165 – 175 ; clic 193 ; devient pastille claire 203 – 210
  const g = piste(D.GRIS3A, r);
  if (g && r < 204) {
    const fond = r < 192 ? GRIS_B : mix(GRIS_B, '#666668', (r - 192) / 3);
    const fond2 = r < 197 ? fond : mix('#666668', '#D2D2D4', (r - 197) / 6);
    els.push(<Bulle key="g" q={g} fond={fond2} cote="g" r={r} refH={78} points={r < 164}
      coulT={r < 199 ? (r < 194 ? '#fff' : mix('#ffffff', '#a8a8ac', (r - 194) / 4)) : mix('#a8a8ac', '#2a2a2c', (r - 199) / 4)}
      mots={[['Passe', 165], ['par', 168], ['Elzak.', 171]]} />);
  }
  const g2 = piste(D.GRIS3B, r);
  if (g2 && r >= 204 && r < 224) {
    // 204 – 210 pastille blanche (texte sombre), 211 – 213 grise, 214 – 224 bulle sombre agrandie
    const fond = r < 210 ? '#F1F1F3' : r < 214 ? mix('#F1F1F3', '#7a7a7c', (r - 210) / 2) : mix('#7a7a7c', '#262629', (r - 212) / 2);
    const ct = r < 210 ? '#1c1c1e' : '#ffffff';
    els.push(<Bulle key="g2" q={g2} fond={fond} cote="g" r={r} refH={g2.h} coulT={ct} mots={[['Passe', 0], ['par', 0], ['Elzak.', 0]]}
      queue={r >= 214} o={r >= 211 && r < 214 ? 0.9 : 1} />);
  }
  // curseur blanc : arrive par le bas (185), se pose sur la bulle, clic 193
  const cu = D.CURSEUR_BLANC; const i = r - cu.d;
  if (i >= 0 && i < cu.v.length - 1) {
    const a = cu.v[Math.floor(i)], b = cu.v[Math.min(cu.v.length - 1, Math.floor(i) + 1)] ?? a;
    if (a) {
      const f = i - Math.floor(i), x = L(a[0], (b ?? a)[0], f), y = L(a[1], (b ?? a)[1], f);
      const t = 42 * (1 - 0.12 * Math.exp(-Math.pow((r - 193) / 1.5, 2)));
      els.push(<Curseur key="cb" x={x} y={y} t={t} o={cl((204 - r) / 2)} />);
    }
  }
  return <>{els}</>;
};

// ---------- S2 / S3 : tuile ELZAK → barre de recherche (224 – 277) ----------
const TuileBarre: React.FC<{r: number}> = ({r}) => {
  const els: React.ReactNode[] = [];
  // mots « Passe » « par » qui tombent et glissent (224 – 228)
  if (r >= 224 && r < 229) {
    const q = piste(D.TUILE, r)!; const k = (r - 224) / 4;
    els.push(<div key="tomb" style={{position: 'absolute', left: q.cx - q.w / 2 - 60 - k * 40, top: q.cy - 8 + ei(k) * 40, fontFamily: IN, fontWeight: 500, fontSize: 19,
      color: '#9a9a9e', opacity: 1 - k, transform: `rotate(${k * 18}deg)`, filter: `blur(${k * 3}px)`}}>Passe par</div>);
  }
  let q: Q | null = piste(D.TUILE, r);
  const tb = r > 247 && r < 251;
  if (tb) q = lerpQ(piste(D.TUILE, 247)!, piste(D.BARRE, 251)!, ss((r - 247) / 4));
  if (q && r < 251) {
    // tuile noire « Elzak » (le mot vient de la bulle) ; 247 – 251 s'étire en barre (flou de vitesse)
    const fs = Math.min(q.h * 0.42, q.w * 0.78 / larg('Elzak', HK, 650));
    const coul = r < 247 ? VIOLET_SITE : gris(K(r, [[247, 40], [249, 70], [251, 110]]));
    const oLogo = r < 247 ? cl((r - 227.6) / 2) : cl((250 - r) / 3);
    const m = Math.min(q.w, q.h);
    els.push(<div key="t" style={{...boite(q), borderRadius: r < 247 ? m * 0.22 : q.h / 2, background: coul, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: r < 228 ? cl((228 - r) / 1.2) : 0}}>
        <span style={{fontFamily: HK, fontWeight: 650, fontSize: fs, color: '#fff', letterSpacing: -0.3}}>Elzak.</span></div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: m * 0.07, opacity: oLogo,
        transform: `scale(${L(0.86, 1, ss(cl((r - 226.5) / 6)))})`}}>
        <RobotLogo t={m * 0.46} /><Marque fs={m * 0.15} coul="#fff" /></div>
    </div>);
  }
  const bq = piste(D.BARRE, r);
  if (bq && r >= 251 && r < 277) {
    const fond = gris(K(r, [[251, 110], [253, 176], [255, 235], [270, 235], [276, 236]]));
    const oc = cl((r - 253) / 3) * cl((274 - r) / 3);
    const h = bq.h;
    els.push(<div key="b" style={{...boite(bq), borderRadius: h / 2, background: fond, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: h * 0.36, top: h * 0.5 - h * 0.17, opacity: cl((r - 253) / 3) * cl((272 - r) / 3)}}><Ic n="loupe" t={h * 0.34} c="#111" e={2.1} /></div>
      <div style={{position: 'absolute', left: h * 0.92, top: 0, height: h, display: 'flex', alignItems: 'center', fontFamily: IN, fontWeight: 450, fontSize: h * 0.27, color: '#111', whiteSpace: 'nowrap', opacity: oc}}>
        <span><Mots mots={[['Relancer', 253], ['mes', 254.5], ['devis', 256]]} r={r} coul="#111" dep="#b5b5b9" /></span>
      </div>
      {/* pastille « Maintenant » (blanche) */}
      {(() => {
        const pw = K(r, [[251, 0.06], [253, 0.12], [255, 0.2], [258, 0.27], [276, 0.27]]) * bq.w;
        const ph = h * K(r, [[251, 0.5], [255, 0.7], [276, 0.7]]);
        const op = cl((r - 251) / 2) * cl((276 - r) / 2);
        return <div style={{position: 'absolute', right: h * 0.12, top: (h - ph) / 2, width: pw, height: ph, borderRadius: ph / 2, background: '#fff', opacity: op,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: h * 0.09, overflow: 'hidden'}}>
          <div style={{opacity: cl((r - 256) / 3) * cl((273 - r) / 2)}}><Ic n="horloge" t={h * 0.25} c="#000" /></div>
          <span style={{fontFamily: IN, fontWeight: 500, fontSize: h * 0.22, color: '#111', opacity: cl((r - 257) / 4) * cl((274 - r) / 3)}}>Tout seul</span>
          <div style={{opacity: cl((r - 261) / 2) * cl((272 - r) / 2)}}><Ic n="chevron" t={h * 0.24} c="#111" e={2.6} /></div>
        </div>;
      })()}
    </div>);
  }
  return <>{els}</>;
};

// ---------- S4 : liste des services (276 – 331) ----------
const SERVICES: [string, string, IcN][] = [
  ['Site internet', 'elzak.ch/creation-site-internet', 'site'],
  ['CRM sur mesure', 'elzak.ch/crm-sur-mesure', 'crm'],
  ['Automatisation', 'elzak.ch/automatisation-entreprise', 'auto'],
];
const Liste: React.FC<{r: number}> = ({r}) => {
  const els: React.ReactNode[] = [];
  let q = piste(D.LISTE, r);
  if (r > 331 && r < 333) q = lerpQ(piste(D.LISTE, 331)!, piste(D.BOUTON, 333)!, (r - 331) / 2);
  if (q && r < 333) {
    const s = r < 292 ? 0 : r < 303 ? 1 : 2;
    const [t, u, ic] = SERVICES[s];
    // fond : gris → blanc bordé (276 – 285) ; clic 314 : gris, s'enfonce (318), revient (327), puis grise pour devenir le bouton
    const fond = gris(K(r, [[276, 235], [279, 242], [282, 249], [285, 252], [314, 252], [315, 233], [318, 190], [321, 205], [324, 232], [327, 252], [329, 240], [331, 222], [333, 128]]));
    const bord = cl((r - 280) / 4) * cl((329 - r) / 2);
    const oc = r < 330 ? cl((330 - r) / 2) : 0;
    const k = q.h / 120;
    // révélation du texte à chaque changement (277 – 285, 292, 303)
    const t0 = s === 0 ? 278 : s === 1 ? 292 : 303;
    els.push(<div key="l" style={{...boite(q), borderRadius: q.h * 0.15, background: fond, boxShadow: `inset 0 0 0 ${1.6 * k}px rgba(0,0,0,${0.11 * bord})`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 20 * k, top: q.h / 2 - 34 * k, width: 68 * k, height: 68 * k, borderRadius: 12 * k, background: '#EDEDED',
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: cl((r - 279) / 3) * oc}}><Ic n={ic} t={30 * k} c="#3c3c40" e={1.8} /></div>
      <div style={{position: 'absolute', left: 104 * k, top: q.h / 2 - 30 * k, fontFamily: IN, fontWeight: 650, fontSize: 25 * k, color: '#000', whiteSpace: 'nowrap', opacity: oc}}>
        <Mots mots={t.split(' ').map((m, i) => [m, t0 + i * 1.5] as [string, number])} r={r} coul="#000" dep="#c4c4c8" /></div>
      <div style={{position: 'absolute', left: 104 * k, top: q.h / 2 + 6 * k, fontFamily: IN, fontWeight: 450, fontSize: 17 * k, color: '#6b6b70', whiteSpace: 'nowrap', opacity: oc * cl((r - t0 - 2) / 3)}}>{u}</div>
    </div>);
  }
  // curseur noir : monte du bas (299), se pose, clic 314
  const cu = D.CURSEUR_NOIR; const i = r - cu.d;
  if (i >= 0 && i <= cu.v.length - 1 + 2) {
    const n = cu.v.length - 1, ii = Math.min(i, n), a = cu.v[Math.floor(ii)], b = cu.v[Math.min(n, Math.floor(ii) + 1)];
    if (a) {
      const f = ii - Math.floor(ii), x = L(a[0], (b ?? a)[0], f), y = L(a[1], (b ?? a)[1], f);
      const t = 30 * (1 - 0.14 * Math.exp(-Math.pow((r - 314) / 1.5, 2)));
      els.push(<Curseur key="cn" x={x} y={y} t={t} o={cl((317 - r) / 2)} />);
    }
  }
  return <>{els}</>;
};

// ---------- S5 : carte de l'offre + bouton (333 – 364) ----------
const Offre: React.FC<{r: number}> = ({r}) => {
  if (r < 331 || r >= 364) return null;
  let q = piste(D.BOUTON, r);
  if (!q && r > 359) q = lerpQ(piste(D.BOUTON, 359)!, piste(D.PROGRES, 364)!, ss((r - 359) / 5));
  if (!q) return null;
  const R0 = piste(D.BOUTON, 349)!;           // bouton au repos : les contenus de la carte lui sont attachés
  const dx = q.cx - R0.cx, dy = q.cy - R0.cy;
  const oc = K(r, [[333, 0.15], [336, 0.75], [339, 1], [352, 1], [355, 0.55], [358, 0]]);
  const fond = r < 337 ? gris(K(r, [[333, 128], [335, 64], [337, 0]])) : r < 358 ? '#000' : gris(K(r, [[358, 0], [361, 58], [363, 112], [364, 150]]));
  const k = q.h / R0.h;
  const C = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x + dx, top: y + dy, opacity: oc});
  return <>
    <div style={C(140, 116)}><Img src={staticFile('messages-elzak/s_auto.jpg')} style={{width: 150, height: 94, objectFit: 'cover', objectPosition: 'top', borderRadius: 10,
      boxShadow: '0 6px 14px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.06)'}} /></div>
    <div style={{...C(316, 118), fontFamily: IN, fontWeight: 650, fontSize: 25, color: '#000', whiteSpace: 'nowrap'}}>Automatisation</div>
    <div style={{...C(316, 152), fontFamily: IN, fontWeight: 450, fontSize: 18.5, color: '#222', whiteSpace: 'nowrap'}}>Réponse sous 24 h en semaine</div>
    <div style={{...C(316, 182), display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 5, background: '#3D6DF2', color: '#fff', fontFamily: IN, fontWeight: 600, fontSize: 12.5}}>
      <Ic n="eclair" t={11} c="#fff" />Sur mesure</div>
    <div style={{...C(640, 118), fontFamily: IN, fontWeight: 600, fontSize: 21, color: '#000', whiteSpace: 'nowrap'}}>Devis gratuit</div>
    <div style={{...C(150, 252), display: 'flex', alignItems: 'center', gap: 12}}>
      <div style={{width: 40, height: 24, borderRadius: 4, background: '#34A853', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n="doc" t={16} c="#fff" e={2} /></div>
      <span style={{fontFamily: IN, fontWeight: 500, fontSize: 22, color: '#000'}}>Sans engagement</span>
    </div>
    <div style={{...C(790, 254)}}><Ic n="fleche" t={20} c="#000" e={2.8} /></div>
    <div style={{...boite(q), borderRadius: Math.min(q.h * 0.14, 14), background: fond, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
      <span style={{fontFamily: IN, fontWeight: 550, fontSize: 27 * Math.min(k, 1.05), color: r < 335 ? '#bdbdbd' : '#fff', whiteSpace: 'nowrap', opacity: r < 359 ? 1 : cl((364 - r) / 5), filter: r > 359 ? `blur(${(r - 359) * 0.8}px)` : undefined}}>
        {r < 335 ? 'Demander' : 'Demander mon devis'}</span>
    </div>
  </>;
};

// ---------- S6 / S7 : progression puis « Ton logiciel arrive ! » (364 – 441) ----------
const Progression: React.FC<{r: number}> = ({r}) => {
  const els: React.ReactNode[] = [];
  const q = piste(D.PROGRES, r);
  if (q && r >= 364 && r <= 414) {
    const fond = r < 369 ? gris(K(r, [[364, 150], [366, 196], [369, 235]])) : CARTE_G;
    const o = K(r, [[408, 1], [411, 0.55], [414, 0]]);
    const k = q.h / 214;
    const p = K(r, [[366, 0.04], [369, 0.18], [373, 0.36], [377, 0.53], [381, 0.69], [385, 0.86], [388, 0.97], [389, 1]]);
    const vert = r >= 388.5;
    const t1 = cl((389 - r) / 2), t2 = cl((r - 390) / 3);
    els.push(<div key="p" style={{...boite(q), borderRadius: q.h * 0.07, background: fond, opacity: o, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: q.h * 0.2, textAlign: 'center', fontFamily: IN, fontWeight: 650, fontSize: 33 * k, color: '#000', opacity: t1 * cl((r - 366) / 2), filter: `blur(${(1 - t1) * 3}px)`}}>Demande envoyée</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: q.h * 0.41, textAlign: 'center', fontFamily: IN, fontWeight: 450, fontSize: 21 * k, color: '#333', opacity: t1 * cl((r - 367) / 2)}}>Analyse de ton besoin</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: q.h * 0.2, textAlign: 'center', fontFamily: IN, fontWeight: 650, fontSize: 33 * k, color: '#000', opacity: t2, filter: `blur(${(1 - t2) * 3}px)`}}>Projet validé !</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: q.h * 0.41, textAlign: 'center', fontFamily: IN, fontWeight: 450, fontSize: 21 * k, color: '#333', opacity: cl((r - 392) / 4)}}>On construit ton logiciel</div>
      <div style={{position: 'absolute', left: q.w * 0.06, right: q.w * 0.06, top: q.h * 0.72, height: 6 * k, borderRadius: 3 * k, background: '#F7F7F7'}}>
        <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 3 * k, background: vert ? '#4C8030' : '#3F72E6'}} />
      </div>
    </div>);
  }
  // carte blanche « Ton logiciel arrive ! » : naît de la carte grise (414 – 426), rétrécit en point au centre (436 – 441)
  if (r >= 412 && r <= 441) {
    const rest: Q = {cx: 483, cy: 270, w: 698, h: 120, rz: 0, rx: 0, ry: 0};
    let qq = rest;
    if (r < 417) qq = lerpQ(piste(D.PROGRES, Math.min(r, 414))!, rest, ss((r - 412) / 5));
    const sx = K(r, [[436, 1], [437, 0.99], [438, 0.8], [439, 0.52], [440, 0.2], [441, 0.02]]);
    const sy = K(r, [[436, 1], [437, 0.99], [438, 0.85], [439, 0.66], [440, 0.3], [441, 0.04]]);
    qq = {...qq, w: qq.w * sx, h: qq.h * sy};
    const fond = mix('#EBEBEB', '#FCFCFC', (r - 414) / 9);
    const ct = r < 426 ? mix('#cfcfd2', '#000000', (r - 416) / 10) : r < 435 ? '#000' : mix('#000000', '#d0d0d0', (r - 435) / 3);
    const o = cl((r - 412) / 2) * (r < 439 ? 1 : cl((441.5 - r) / 2.5));
    els.push(<div key="a" style={{...boite(qq), borderRadius: 12 * sy, background: fond, opacity: o, filter: r > 437 ? `blur(${(r - 437) * 2}px)` : undefined,
      boxShadow: `inset 0 0 0 1.4px rgba(0,0,0,${0.1 * cl((r - 420) / 6)})`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: qq.h * 0.13, textAlign: 'center', fontFamily: IN, fontWeight: 650, fontSize: 40 * sy, color: ct, whiteSpace: 'nowrap', opacity: cl((r - 415) / 2)}}>Ton logiciel arrive !</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: qq.h * 0.66, textAlign: 'center', fontFamily: IN, fontWeight: 450, fontSize: 21 * sy, color: ct, whiteSpace: 'nowrap', opacity: cl((r - 418) / 4)}}>Livraison en cours</div>
    </div>);
  }
  return <>{els}</>;
};

// ---------- S8 : carte claire de Sion, point bleu, véhicule robot (442 – 531) ----------
// voiture de la réf. : bord haut mesuré 449 – 459 (avant que le détecteur la voie entière), centre mesuré ensuite
const VY = [[449, 585], [450, 561], [451, 545], [452, 524], [453, 500], [454, 478], [455, 457], [456, 436], [457, 420], [458, 407], [459, 392]] as [number, number][];
const CarteClaire: React.FC<{r: number}> = ({r}) => {
  if (r < 441.5 || r >= 536.5) return null;
  const i = Math.round(cl(r, 438, 530)) - 438, e = D.CARTE.v[i] as (number | null)[];
  const op = cl(e[0] ?? 1);
  const els: React.ReactNode[] = [];
  els.push(<Img key="c" src={staticFile('messages-elzak/carte_claire.png')} style={{position: 'absolute', left: 479 - 600, top: 271.4 - 350, width: 1200, height: 700, opacity: op}} />);
  // véhicule ELZAK (vu du dessus) qui remonte l'avenue de la Gare
  if (r >= 449) {
    let y: number;
    if (r < 460) y = K(r, VY);
    else {const j = Math.min(92, Math.floor(r) - 438), a = D.CARTE.v[j][8] as number, b = (D.CARTE.v[Math.min(92, j + 1)][8] as number) ?? a; y = L(a, b, r - Math.floor(r));}
    els.push(<div key="v" style={{position: 'absolute', left: 336 - 27, top: y - 52, width: 54, height: 104}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 24, background: 'linear-gradient(90deg,#e9e9ec,#ffffff 30%,#ffffff 70%,#e4e4e7)', boxShadow: '0 5px 10px rgba(0,0,0,.28), 0 0 0 1.6px #2b2b2e'}} />
      <div style={{position: 'absolute', left: 8, right: 8, top: 14, height: 22, borderRadius: '12px 12px 5px 5px', background: '#2b2b2e'}} />
      <div style={{position: 'absolute', left: 9, right: 9, bottom: 12, height: 14, borderRadius: '4px 4px 10px 10px', background: '#2b2b2e'}} />
      <div style={{position: 'absolute', left: 11, top: 42}}><RobotLogo t={32} /></div>
    </div>);
  }
  // cône d'orientation (tourne vers le véhicule) + point bleu
  if (e[1] != null) {
    const [x, y, rad] = [e[1]!, e[2]!, e[3]!];
    const dir = e[4] ?? 0, Lc = 125 * ((e[5] ?? 66.5) / 66.5);
    if (r >= 442) els.push(<svg key="cone" width={960} height={540} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: cl((r - 442) / 3)}}>
      <defs><radialGradient id="gc" cx={x} cy={y} r={Lc} gradientUnits="userSpaceOnUse">
        <stop offset="0.15" stopColor="#0A62FF" stopOpacity="0.95" /><stop offset="1" stopColor="#0A62FF" stopOpacity="0" /></radialGradient></defs>
      <path transform={`rotate(${dir} ${x} ${y})`} d={`M${x} ${y} L${x + Lc * Math.cos(0.33)} ${y - Lc * Math.sin(0.33)} A${Lc} ${Lc} 0 0 1 ${x + Lc * Math.cos(0.33)} ${y + Lc * Math.sin(0.33)} Z`} fill="url(#gc)" />
    </svg>);
    els.push(<div key="pt" style={{position: 'absolute', left: x - rad - 4, top: y - rad - 4, width: 2 * rad + 8, height: 2 * rad + 8, borderRadius: '50%', background: '#fff',
      boxShadow: '0 2px 7px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 2 * rad, height: 2 * rad, borderRadius: '50%', background: '#0067FF'}} /></div>);
  }
  if (e[1] != null && r >= 446) els.push(<div key="dest" style={{position: 'absolute', left: e[1]! - 70, width: 140, top: e[2]! - e[3]! - 44, display: 'flex', justifyContent: 'center',
    opacity: cl((r - 446) / 4), transform: `translateY(${(1 - ss(cl((r - 446) / 6))) * 6}px)`}}>
    <div style={{padding: '6px 12px', borderRadius: 10, background: '#fff', boxShadow: '0 3px 10px rgba(0,0,0,.18)', fontFamily: IN, fontWeight: 600, fontSize: 15, color: '#111', whiteSpace: 'nowrap'}}>Ton entreprise</div></div>);
  els.push(<div key="osm" style={{position: 'absolute', right: 128, bottom: 6, fontFamily: IN, fontSize: 6.5, color: 'rgba(0,0,0,.45)', opacity: op}}>© OpenStreetMap contributors</div>);
  const dim = cl((r - 531) / 3), fl = K(r, [[531, 0], [532, 3], [534, 6], [536, 9]]);
  return <div style={{position: 'absolute', inset: 0, filter: fl ? `blur(${fl}px) brightness(${L(1, 0.64, dim)})` : undefined}}>{els}</div>;
};

// ---------- S9 : notification sur la carte sombre (531 – 557) ----------
const ZS = [[531, 1.08], [536, 1.08], [537, 0.998], [538, 0.953], [539, 0.929], [540, 0.923], [541, 0.934], [542, 0.956], [543, 0.98], [544, 1.004], [545, 1.024], [546, 1.036],
  [547, 1.041], [548, 1.04], [549, 1.035], [550, 1.026], [551, 1.017], [552, 1.008], [553, 1.003], [554, 1.0]] as [number, number][];
const Notification: React.FC<{r: number}> = ({r}) => {
  if (r < 531 || r >= 558) return null;
  const z = K(r, ZS);
  const els: React.ReactNode[] = [];
  if (r >= 535.5) els.push(<div key="cs" style={{position: 'absolute', left: 451 - 600, top: 274 - 350, width: 1200, height: 700, transform: `scale(${z})`, transformOrigin: '600px 350px'}}>
    <Img src={staticFile('messages-elzak/carte_sombre.png')} style={{width: 1200, height: 700}} /></div>);
  if (r >= 535.5) els.push(<div key="v" style={{position: 'absolute', inset: 0, background: 'rgba(40,40,40,.18)'}} />);
  // verre clair flou qui naît au centre (531 – 535)
  const gv = K(r, [[531, 0.1], [533, 0.6], [535, 1]]);
  if (r < 537) els.push(<div key="g" style={{position: 'absolute', left: 480 - 345 * gv, top: 272 - 88 * gv, width: 690 * gv, height: 176 * gv, borderRadius: 40, background: 'rgba(235,235,235,.55)',
    filter: 'blur(14px)', opacity: cl((537 - r) / 2)}} />);
  let q = piste(D.NOTIF, r);
  if (!q) q = {cx: 488, cy: 272.5, w: 689, h: 175, rz: 0, rx: 0, ry: 0};
  const k = q.h / 175;
  const W = (t0: number) => ({opacity: cl((r - t0) / 3), filter: `blur(${(1 - cl((r - t0) / 3)) * 2.5}px)`});
  els.push(<div key="n" style={{...boite(q), borderRadius: 34 * k, background: '#EBEBEB', boxShadow: '0 10px 30px rgba(0,0,0,.25)', overflow: 'hidden', opacity: cl((r - 532) / 1.5)}}>
    <div style={{position: 'absolute', left: 18 * k, top: 20 * k, width: 40 * k, height: 40 * k, borderRadius: 9 * k, background: VIOLET_SITE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <RobotLogo t={30 * k} /></div>
    <div style={{position: 'absolute', left: 72 * k, top: 26 * k, fontFamily: IN, fontWeight: 500, fontSize: 24 * k, color: '#111', letterSpacing: 0.3}}>ELZAK</div>
    <div style={{position: 'absolute', right: 30 * k, top: 28 * k, fontFamily: IN, fontWeight: 400, fontSize: 21 * k, color: '#555'}}>maintenant</div>
    <div style={{position: 'absolute', left: 25 * k, top: 76 * k, fontFamily: IN, fontWeight: 650, fontSize: 28 * k, color: '#000', whiteSpace: 'nowrap'}}>
      <span style={W(532)}>Ton</span> <span style={W(533)}>logiciel</span> <span style={W(534)}>est</span> <span style={W(535)}>arrivé</span></div>
    <div style={{position: 'absolute', left: 25 * k, top: 112 * k, fontFamily: IN, fontWeight: 400, fontSize: 26.5 * k, color: '#222', whiteSpace: 'nowrap'}}>
      <span style={W(538)}>12</span> <span style={W(539)}>devis</span> <span style={W(540)}>relancés</span> <span style={W(541)}>tout</span> <span style={W(542.5)}>seuls</span> <span style={{...W(543.5), color: '#888'}}>(exemple)</span></div>
  </div>);
  return <>{els}</>;
};

// ---------- fond (noir → blanc, carte, blanc, noir) ----------
const fond = (r: number) => {
  if (r < 223) return '#000';
  if (r < 233) return gris(K(r, [[223, 0], [224, 26], [226, 90], [228, 153], [230, 220], [232, 255]]));
  if (r < 618) return '#fff';
  return 'radial-gradient(ellipse 90% 70% at 50% 115%, #5B3FD6 0%, #24127A 50%, #120A45 100%)';   // violet du site elzak.ch
};

const Scene: React.FC = () => {
  const r = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: fond(r)}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 540, transform: 'scale(2)', transformOrigin: '0 0', overflow: 'hidden'}}>
        {r < 224 && <Messages r={r} />}
        {r >= 224 && r < 277 && <TuileBarre r={r} />}
        {r >= 276 && r < 333 && <Liste r={r} />}
        <Offre r={r} />
        <Progression r={r} />
        <CarteClaire r={r} />
        <Notification r={r} />
        {r >= 558 && r < 618 && <div style={{position: 'absolute', left: 0, width: 960, top: 272 - 34, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <RobotLogo t={64} /><Marque fs={46} coul="#16279B" /></div>}
        {r >= 618 && <div style={{position: 'absolute', left: 0, width: 960, top: 256, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 22, color: '#fff', opacity: cl((r - 621) / 6)}}>
          Commente <span style={{color: '#A99BFF'}}>DEVIS</span> · elzak.ch</div>}
      </div>
    </AbsoluteFill>
  );
};

const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    const f = [new FontFace(HK, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(IN, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); cache.clear(); setPret(true);}).catch(() => setPret(true));
  }, [h]);
  useEffect(() => {if (pret) continueRender(h);}, [pret, h]);
  return pret;
};
const Film: React.FC<{flou: boolean}> = ({flou}) => {
  const pret = usePolices();
  if (!pret) return null;
  return flou ? <CameraMotionBlur samples={6} shutterAngle={180}><Scene /></CameraMotionBlur> : <Scene />;
};
export const FilmMessagesElzak3: React.FC = () => <Film flou />;
export const FilmMessagesElzak3Brouillon: React.FC = () => <Film flou={false} />;

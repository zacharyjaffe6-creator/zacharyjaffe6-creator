// « suis-elzak » V2 = V1 (Film.tsx, intacte) + textes animés qui expliquent ce que fait ELZAK (phrases d'elzak.ch, tutoyées).
// « suis-elzak » — reconstruction mesurée d'une promo de motion designer (référence carrée 960x960, vraie capture 60 i/s,
// 663 images = 11,05 s), refaite en 9:16 1080x1920, 60 i/s, mêmes images.
// Mesures (mesures/*.py → donnees.ts) : caméra de chaque plan (similarité image → image composée depuis une image d'ancrage),
// barre de chargement, point, chevron, curseur, avatar, trait (ligne médiane image par image), mots, 4 coins des 2 tuiles 3D
// (homographies déduites des contenus sombres), points bleus, nom.
// 9:16 : même champ horizontal (K = 1080/960), repère de la réf. centré.
// Contenu ELZAK : rien d'inventé (elzak.ch), données d'interface « exemple », aucune marque ni visage d'un tiers.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import * as D from './donnees';

export const FILM_SU2 = {w: 1080, h: 1920, fps: 60, duree: 663};

const I = 'Inter SU2';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114';
const FOND = '#FCFCFC';
const K = 1080 / 960;
const X = (x: number) => 540 + (x - 480) * K;
const Y = (y: number) => 960 + (y - 480) * K;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const ss = (k: number) => {k = cl(k); return k * k * (3 - 2 * k);};
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);

// lecture d'une piste (une ligne par image depuis `debut`) ; prolongement linéaire au-delà des bords si `prol`
const ligne = (a: any[], debut: number, r: number, prol = false): number[] | null => {
  const n = a.length, t = r - debut;
  if (t < 0 || t > n - 1) {
    if (!prol) return null;
    const i0 = t < 0 ? 0 : n - 1, i1 = t < 0 ? 1 : n - 2;
    const p = a[i0], q = a[i1]; if (!p || !q) return p;
    const d = t < 0 ? -t : t - (n - 1);
    return p.map((v: number, j: number) => v + (v - q[j]) * d);
  }
  const i = Math.floor(t), f = t - i, p = a[i], q = a[Math.min(n - 1, i + 1)];
  if (!p) return q; if (!q || f === 0) return p;
  return p.map((v: number, j: number) => (typeof v === 'number' && typeof q[j] === 'number' ? L(v, q[j], f) : v));
};
// matrice CSS d'un groupe dessiné en px de la réf., soumis à la caméra [s, θ°, tx, ty] (p' = s·R·p + t)
const mCam = (c: number[]) => {
  const [s, th, tx, ty] = c, a = (th * Math.PI) / 180, co = Math.cos(a) * s * K, si = Math.sin(a) * s * K;
  return `matrix(${co},${si},${-si},${co},${K * tx + 540 - 480 * K},${K * ty + 960 - 480 * K})`;
};
const Groupe: React.FC<{c: number[]; children: React.ReactNode; o?: number}> = ({c, children, o = 1}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 960, transformOrigin: '0 0', transform: mCam(c), opacity: o}}>{children}</div>
);
const appCam = (c: number[], x: number, y: number) => {const a = (c[1] * Math.PI) / 180; return [c[0] * (Math.cos(a) * x - Math.sin(a) * y) + c[2], c[0] * (Math.sin(a) * x + Math.cos(a) * y) + c[3]];};

// ---------- éléments communs ----------
const RobotTraits: React.FC<{coul: string; ep?: number}> = ({coul, ep = 1}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 17V6" stroke={coul} strokeWidth={2.6 * ep} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1 * ep} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1 * ep} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);
const Robot: React.FC<{t: number; coul: string; ep?: number}> = ({t, coul, ep}) => (
  <svg width={t} height={t} viewBox="0 0 64 64" style={{display: 'block', overflow: 'visible'}}><RobotTraits coul={coul} ep={ep} /></svg>
);
type IcN = 'site' | 'refresh' | 'mail' | 'agenda' | 'crm' | 'doc' | 'maison' | 'check' | 'fleche' | 'relance';
const Ic: React.FC<{n: IcN; t: number; c?: string; e?: number}> = ({n, t, c = ENCRE, e = 2}) => {
  const p = {stroke: c, strokeWidth: e, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const d: Record<IcN, React.ReactNode> = {
    site: <><rect x="3.5" y="4.5" width="17" height="11" rx="2" {...p} /><path d="M3.5 19h17M3.5 15.5h17M7 19v0" {...p} /></>,
    refresh: <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 3.5v4.5H15" {...p} />,
    mail: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" {...p} /><path d="M4 7l8 6 8-6" {...p} /></>,
    agenda: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" {...p} /><path d="M3.5 10h17M8 3v4M16 3v4" {...p} /></>,
    crm: <><circle cx="9" cy="9" r="3.2" {...p} /><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5M15.5 6.5a3 3 0 010 5.5M17.5 14.5c1.6.7 2.6 2.3 3 4.5" {...p} /></>,
    doc: <><path d="M6 3h8l4 4v14H6z" {...p} /><path d="M14 3v4h4M9 12h6M9 16h6" {...p} /></>,
    maison: <path d="M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5" {...p} />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...p} />,
    fleche: <path d="M5 17V12a4 4 0 014-4h9M14.5 4.5L18 8l-3.5 3.5" {...p} />,
    relance: <><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" {...p} /><path d="M12 8v4.5l3 2" {...p} /></>,
  };
  return <svg width={t} height={t} viewBox="0 0 24 24" style={{display: 'block'}}>{d[n]}</svg>;
};
// photo de profil Instagram de Zachary (fournie par lui le 21.12.2026), déjà ronde sur fond blanc
const Photo: React.FC = () => <Img src={staticFile('suis-elzak/photo-profil.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />;
const OMBRE = '0 10px 26px rgba(20,20,40,0.13), 0 2px 6px rgba(20,20,40,0.06)';

// ---------- plan 1 : barre de navigation (0–56) + barre de chargement + point ----------
const Barre: React.FC<{placeholder?: number}> = ({placeholder = 1}) => (
  <>
    <div style={{position: 'absolute', left: 163, top: 430, width: 97, height: 97, borderRadius: 49, background: '#FFF', boxShadow: OMBRE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={30} height={42} viewBox="0 0 30 42"><path d="M21 6L8 21l13 15" stroke={ENCRE} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
    <div style={{position: 'absolute', left: 289, top: 430, width: 368, height: 97, borderRadius: 49, background: '#FFF', boxShadow: OMBRE}}>
      <div style={{position: 'absolute', left: 36, top: 28}}><Ic n="site" t={40} e={2} /></div>
      <div style={{position: 'absolute', left: 124, top: 22, fontFamily: I, fontSize: 38, fontWeight: 500, color: '#B4B4BA', opacity: placeholder}}>tape…</div>
      <div style={{position: 'absolute', left: 295, top: 28}}><Ic n="refresh" t={40} e={2.6} /></div>
    </div>
    <div style={{position: 'absolute', left: 690, top: 431, width: 96, height: 96, borderRadius: 48, background: '#FFF', boxShadow: OMBRE, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9}}>
      {[0, 1, 2].map((i) => <div key={i} style={{width: 10, height: 10, borderRadius: 5, background: ENCRE}} />)}
    </div>
  </>
);
const Plan1: React.FC<{r: number}> = ({r}) => {
  if (r > 57) return null;
  const c = ligne(D.CAM_P1, D.CAM_P1_DEBUT, r, true)!;
  const ch = r <= 23 ? ligne(D.CHARGEMENT, 0, r) : null;
  const pt = r >= 24 && r < 57 ? ligne(D.POINT, D.POINT_DEBUT, r) : null;
  return (
    <>
      <Groupe c={c}><Barre /></Groupe>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {ch && <>
          <rect x={X(ch[0])} y={Y(ch[2])} width={(ch[1] - ch[0]) * K} height={(ch[3] - ch[2]) * K} rx={(ch[3] - ch[2]) * K / 2} fill={ENCRE} />
          {ch[4] != null && <rect x={X(ch[4])} y={Y(ch[2])} width={(ch[5] - ch[4]) * K} height={(ch[3] - ch[2]) * K} rx={(ch[3] - ch[2]) * K / 2} fill={V} />}
        </>}
        {pt && <ellipse cx={X(pt[0])} cy={Y(pt[1])} rx={(pt[2] / 2) * K} ry={(pt[3] / 2) * K} fill={ENCRE} />}
      </svg>
    </>
  );
};

// ---------- plan 2 : champ de saisie, frappe de l'adresse, départ en filé (57–111) ----------
const ADRESSE = 'www.elzak.ch';
const Plan2: React.FC<{r: number}> = ({r}) => {
  if (r < 57 || r > 112) return null;
  // 57–71 : groupe placé par le chevron mesuré ; 72+ : caméra mesurée (ancre 75)
  let c: number[];
  if (r < 72) {const ch = ligne(D.CHEVRON, D.CHEVRON_DEBUT, r)!; const s = (ch[3] - ch[1]) / 58; c = [s, 0, ch[0] - 235 * s, ch[1] - 453 * s];}
  else c = ligne(D.CAM_P2, D.CAM_P2_DEBUT, r, true)!;
  // largeur du texte tapé mesurée dans la réf. (px, images 80–100) → nombre de lettres affichées
  const LARG: [number, number][] = [[80, 0], [82, 17], [84, 32], [86, 48], [88, 81], [90, 115], [92, 169], [94, 265], [96, 315], [98, 369], [100, 405]];
  let w = 405; for (let j = 0; j < LARG.length - 1; j++) if (r < LARG[j + 1][0]) {w = r < LARG[0][0] ? 0 : L(LARG[j][1], LARG[j + 1][1], (r - LARG[j][0]) / 2); break;}
  const n = Math.min(ADRESSE.length, Math.ceil((ADRESSE.length * w) / 405 - 0.15));
  const cu = r < 72 ? ligne(D.CURSEUR, D.CURSEUR_DEBUT, r) : null;
  const clign = 1;
  return (
    <>
      <Groupe c={c}>
        <div style={{position: 'absolute', left: 183, top: 407, width: 144, height: 148, borderRadius: 74, background: '#FFF', boxShadow: OMBRE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={40} height={60} viewBox="0 0 30 42"><path d="M21 6L8 21l13 15" stroke={ENCRE} strokeWidth={4.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div style={{position: 'absolute', left: 381, top: 407, width: 2400, height: 148, borderRadius: 74, background: '#FFF', boxShadow: OMBRE}} />
        <div style={{position: 'absolute', left: 445, top: 440, height: 80, display: 'flex', alignItems: 'center', fontFamily: I, fontSize: 64, fontWeight: 500, color: ENCRE, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>
          <span>{ADRESSE.slice(0, n)}</span>
          {r >= 72 && <span style={{display: 'inline-block', width: 6, height: 73, marginLeft: n ? 6 : 26, background: ENCRE, opacity: clign, borderRadius: 2}} />}
        </div>
      </Groupe>
      {cu && <div style={{position: 'absolute', left: X(cu[0]), top: Y(cu[1]), width: Math.max(6, cu[2] - cu[0]) * K, height: (cu[3] - cu[1]) * K, background: ENCRE, borderRadius: 3}} />}
    </>
  );
};

// ---------- plans 3–5 : avatar ELZAK, pilules « Commente › », « DEVIS › », « stp › », trait violet (112–273) ----------
const Avatar: React.FC<{cx: number; cy: number; ra: number; label: string; px: number; py: number; pw: number; ph: number; prot?: number}> = ({cx, cy, ra, label, px, py, pw, ph, prot = 0}) => (
  <>
    <div style={{position: 'absolute', left: cx - ra, top: cy - ra, width: ra * 2, height: ra * 2, borderRadius: ra, background: '#FFF', boxShadow: '0 18px 40px rgba(20,20,40,0.20)', overflow: 'hidden'}}>
      <Photo />
    </div>
    <div style={{position: 'absolute', left: px - pw / 2, top: py - ph / 2, width: pw, height: ph, borderRadius: ph / 2, background: '#E6E6EA', boxShadow: '0 8px 20px rgba(20,20,40,0.16)', transform: `rotate(${prot}deg)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: I, fontSize: 44, fontWeight: 600, color: ENCRE, whiteSpace: 'nowrap'}}>
      {label}<svg width={18} height={30} viewBox="0 0 12 20"><path d="M3 3l7 7-7 7" stroke={ENCRE} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </>
);
const AV3 = {cx: 506, cy: 421, ra: 192, label: 'Commente', px: 506, py: 638, pw: 330, ph: 108};
const AV4 = {cx: 516, cy: 416, ra: 192, label: 'DEVIS', px: 518, py: 633, pw: 243, ph: 108};
const AV5 = {cx: 484, cy: 426, ra: 192, label: 'stp', px: 451, py: 643, pw: 200, ph: 105, prot: 8.6};
const Trait: React.FC<{r: number}> = ({r}) => {
  if (r < 156 || r > 274) return null;
  const t = D.TRAIT[Math.round(r) - D.TRAIT_DEBUT];
  if (!t || t.p.length < 2) return null;
  // lissage (moyenne glissante sur 7 points) : la ligne médiane mesurée garde le bruit des pixels
  const pts: number[][] = t.p.map((_: number[], i: number) => {
    const a = Math.max(0, i - 3), b = Math.min(t.p.length - 1, i + 3); let x = 0, y = 0;
    for (let j = a; j <= b; j++) {x += t.p[j][0]; y += t.p[j][1];}
    return i === 0 || i === t.p.length - 1 ? t.p[i] : [x / (b - a + 1), y / (b - a + 1)];
  });
  const d = pts.map((p: number[], i: number) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  const e = Math.max(9, t.e) * K * 1.1;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <path d={d} stroke={V} strokeOpacity={0.45} strokeWidth={e * 3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{filter: 'blur(14px)'}} />
      <path d={d} stroke={V} strokeWidth={e} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const avCentre = (r: number) => {const a = ligne(D.AVATAR, D.AVATAR_DEBUT, r); return a;};
const Plans345: React.FC<{r: number}> = ({r}) => {
  if (r < 112 || r > 273) return null;
  const el: React.ReactNode[] = [];
  // plan 3
  if (r <= 161) {
    let c: number[];
    if (r < 116) {const a = avCentre(r)!; c = [1, 0, a[0] + 192 - 506, 0];}
    else c = ligne(D.CAM_P3, D.CAM_P3_DEBUT, Math.min(r, 158), false)!;
    if (r > 158) {const p = ligne(D.CAM_P3, D.CAM_P3_DEBUT, 158)!, q = ligne(D.CAM_P3, D.CAM_P3_DEBUT, 157)!, k = r - 158; c = [p[0], p[1] + (p[1] - q[1]) * k, p[2] + (p[2] - q[2]) * k * (1 + k * 0.4), p[3] + (p[3] - q[3]) * k * (1 + k * 0.4)];}
    el.push(<Groupe key="p3" c={c}><Avatar {...AV3} /></Groupe>);
  }
  // plan 4
  if (r >= 160 && r <= 204) {
    let c: number[];
    if (r < 164) {const a = avCentre(r); const cx = a && a[0] > 300 ? a[0] + 192 : 693 + (164 - r) * 62, cy = a && a[0] > 300 ? a[1] + 192 : 503 + (164 - r) * 80; c = [1, 0, cx - 516, cy - 416];}
    else if (r <= 201) c = ligne(D.CAM_P4, D.CAM_P4_DEBUT, r)!;
    else {const p = ligne(D.CAM_P4, D.CAM_P4_DEBUT, 201)!, q = ligne(D.CAM_P4, D.CAM_P4_DEBUT, 200)!, k = r - 201; c = [p[0], p[1] + (p[1] - q[1]) * k, p[2] + (p[2] - q[2]) * k * (1 + k * 0.4), p[3] + (p[3] - q[3]) * k * (1 + k * 0.4)];}
    el.push(<Groupe key="p4" c={c}><Avatar {...AV4} /></Groupe>);
  }
  // plan 5
  if (r >= 203) {
    let c: number[];
    if (r < 208) {const a = avCentre(r); const ok = a && a[1] > 300; const cx = ok ? a![2] - 192 : 0, cy = ok ? (a![1] + Math.min(a![3], 960)) / 2 : 0;
      const p = ligne(D.CAM_P5, D.CAM_P5_DEBUT, 208)!; c = ok ? [p[0], p[1], cx - 484 * p[0], cy - 426 * p[0]] : [p[0], p[1], p[2] - (208 - r) * 70, p[3] + (208 - r) * 80];}
    else c = ligne(D.CAM_P5, D.CAM_P5_DEBUT, r, true)!;
    el.push(<Groupe key="p5" c={c} o={1 - ss((r - 271) / 2)}><Avatar {...AV5} /></Groupe>);
  }
  return <><Trait r={r} />{el}</>;
};

// ---------- plan 6 : « Logiciels / sur / mesure / pour / toi. » (274–372) ----------
const MOTS: [number, number, string][] = [[274, 289, 'Logiciels'], [290, 299, 'sur'], [300, 309, 'mesure'], [310, 319, 'pour'], [320, 373, 'toi.']];
const Plan6: React.FC<{r: number}> = ({r}) => {
  if (r < 274 || r > 373) return null;
  const m = MOTS.find(([a, b]) => r >= a && r <= b + 0.99);
  if (!m) return null;
  const b = ligne(D.MOTS, D.MOTS_DEBUT, r) ?? ligne(D.MOTS, D.MOTS_DEBUT, 368)!;
  const c = ligne(D.CAM_P6, D.CAM_P6_DEBUT, r, true)!;
  const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2;
  const accent = m[2] === 'toi.';
  const fin = accent ? ss((r - 367) / 5) : 0;
  const fs = (accent ? 92 : 74) * c[0] * K;
  return (
    <div style={{position: 'absolute', left: X(cx), top: Y(cy), transform: `translate(-50%,-50%) rotate(${c[1]}deg)`, opacity: 1 - fin, filter: fin ? `blur(${fin * 10}px)` : undefined}}>
      {accent && <div style={{position: 'absolute', left: '50%', top: '50%', width: 330 * K, height: 190 * K, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,75,240,0.55), rgba(91,75,240,0.18) 55%, rgba(91,75,240,0) 100%)', filter: 'blur(16px)'}} />}
      <div style={{position: 'relative', fontFamily: I, fontSize: fs, fontWeight: 700, letterSpacing: '-0.02em', color: accent ? V : ENCRE, whiteSpace: 'nowrap', lineHeight: 1,
        textShadow: accent ? '0 0 18px rgba(91,75,240,0.55)' : undefined}}>{m[2]}</div>
    </div>
  );
};

// ---------- plans 7–8 : tuiles (carte d'applis, puis 2 tuiles en 3D) (374–531) ----------
type P2 = [number, number];
const homographie = (q: P2[], w: number, h: number) => {
  const [x0, y0] = q[0], [x1, y1] = q[1], [x2, y2] = q[2], [x3, y3] = q[3];
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, hh;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) {a = x1 - x0; b = x3 - x0; c = x0; d = y1 - y0; e = y3 - y0; f = y0; g = 0; hh = 0;}
  else {
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den; hh = (dx1 * sy - sx * dy1) / den;
    a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; c = x0; d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; f = y0;
  }
  a /= w; d /= w; g /= w; b /= h; e /= h; hh /= h;
  return `matrix3d(${[a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, c, f, 0, 1].map((v) => v.toFixed(8)).join(',')})`;
};
const T = 404;
const Tuile: React.FC<{q: P2[]; children: React.ReactNode; o?: number}> = ({q, children, o = 1}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: T, height: T, transformOrigin: '0 0', transform: homographie(q.map(([x, y]) => [X(x), Y(y)] as P2), T, T), opacity: o}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 86, background: '#FFFFFF', boxShadow: '0 22px 46px rgba(20,20,40,0.13), 0 4px 10px rgba(20,20,40,0.06)', overflow: 'hidden'}}>{children}</div>
  </div>
);
const ICONES: [IcN, string][] = [['mail', V], ['agenda', ENCRE], ['crm', LAV], ['doc', '#2E2E36']];
const Dock: React.FC<{r: number; o: number}> = ({r, o}) => {
  const n = (k: number) => eo((r - 374 - k * 1.5) / 4);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 56, top: 158, width: 296 * Math.max(0.25, n(3) * 0.75 + 0.25), height: 96, borderRadius: 48, background: '#EFEFF2', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.04)'}} />
      {ICONES.map(([ic, c], k) => (
        <div key={k} style={{position: 'absolute', left: [80, 145, 209, 274][k], top: 179 - (k > 1 ? 2 : 0), width: 44, height: 44, borderRadius: 11, background: c, opacity: n(k), transform: `scale(${0.6 + 0.4 * n(k)})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n={ic} t={28} c="#FFF" e={2.2} /></div>
      ))}
    </div>
  );
};
const PILULE = [40, 172, 364, 232], CARRE = [107, 107, 297, 297], ONGLETS = [0, 127, 404, 236], PAYER = [36, 136, 368, 270];
const interR = (a: number[], b: number[], k: number) => a.map((v, i) => L(v, b[i], k));
const ContenuA: React.FC<{r: number}> = ({r}) => {
  const k = ss((r - 508) / 6), rc = interR(PILULE, CARRE, k);
  const o = ss((r - 460) / 6);
  return (
    <div style={{position: 'absolute', left: rc[0], top: rc[1], width: rc[2] - rc[0], height: rc[3] - rc[1], borderRadius: L(30, 34, k), background: ENCRE, opacity: o, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', opacity: 1 - k}}>
        <span style={{fontFamily: I, fontSize: 22, fontWeight: 600, color: '#FFF', whiteSpace: 'nowrap'}}>Relance envoyée</span><Ic n="fleche" t={28} c="#FFF" e={2.4} />
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: ss((r - 512) / 4)}}>
        <div style={{width: 64, height: 64, borderRadius: 32, background: V, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n="check" t={38} c="#FFF" e={3} /></div>
        <span style={{fontFamily: I, fontSize: 24, fontWeight: 600, color: '#FFF'}}>Fait</span>
        <span style={{fontFamily: I, fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.5)'}}>exemple</span>
      </div>
    </div>
  );
};
const ContenuB: React.FC<{r: number}> = ({r}) => {
  const k = cl((r - 494) / 10), rc = interR(ONGLETS, PAYER, k);
  const items: [IcN, string][] = [['maison', 'Accueil'], ['doc', 'Devis'], ['relance', 'Factures'], ['crm', 'CRM'], ['agenda', 'Agenda']];
  return (
    <div style={{position: 'absolute', left: rc[0], top: rc[1], width: rc[2] - rc[0], height: rc[3] - rc[1], borderRadius: L(0, 34, k), background: '#1A1A1E', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 6px', opacity: 1 - ss((r - 493) / 3)}}>
        {items.map(([ic, t], i) => (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 10px', borderRadius: 40, background: i === 2 ? 'rgba(255,255,255,0.16)' : 'transparent'}}>
            <Ic n={ic} t={30} c="#FFF" e={2.2} /><span style={{fontFamily: I, fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)'}}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: ss((r - 496) / 4)}}>
        {['MK', 'AB', 'SR', 'LT'].map((t, i) => (
          <div key={i} style={{position: 'absolute', left: 30 + i * 72, top: 22, width: 56, height: 56, borderRadius: 28, background: ['#6A5BFF', '#8C80FF', '#A99FFF', '#4335D6'][i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: I, fontSize: 19, fontWeight: 700, color: '#FFF'}}>{t}</div>
        ))}
        <div style={{position: 'absolute', left: 96, top: 90, width: 140, height: 32, borderRadius: 16, background: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: I, fontSize: 17, fontWeight: 700, color: ENCRE}}>Envoyer</div>
        <div style={{position: 'absolute', right: 18, top: 99, fontFamily: I, fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.45)'}}>exemple</div>
      </div>
    </div>
  );
};
const Pointeur: React.FC<{r: number}> = ({r}) => {
  if (r < 417 || r > 462) return null;
  const k = eo((r - 417) / 13), x = L(300, 238, k), y = L(430, 214, k), press = r > 431 && r < 437 ? 0.86 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${press})`, transformOrigin: '0 0', opacity: ss((r - 417) / 3)}}>
      <svg width={40} height={52} viewBox="0 0 20 26"><path d="M2 2l15 11.5-6.6 1.2 3.9 7.8-3 1.5-3.9-7.8L2 21z" fill={ENCRE} stroke="#FFF" strokeWidth={1.4} strokeLinejoin="round" /></svg>
    </div>
  );
};
const quadCam = (c: number[]): P2[] => [[271, 275], [675, 275], [675, 679], [271, 679]].map(([x, y]) => appCam(c, x, y) as P2);
const Plans78: React.FC<{r: number}> = ({r}) => {
  if (r < 374 || r > 531.5) return null;
  const qa: P2[] = r < 400 ? quadCam(ligne(D.CAM_P7, D.CAM_P7_DEBUT, r, true)!) : (D.TUILE_A[Math.min(D.TUILE_A.length - 1, Math.round(r) - D.TUILE_A_DEBUT)] as P2[]);
  // avant 440 (première mesure de la tuile B) : la tuile mesurée à 440 glisse depuis la droite, à la vitesse mesurée 440→444
  let qb: P2[] | null = null;
  if (r >= 440) qb = D.TUILE_B[Math.min(D.TUILE_B.length - 1, Math.round(r) - D.TUILE_B_DEBUT)] as P2[];
  else if (r >= 422) {
    const a = D.TUILE_B[40] as P2[], b = D.TUILE_B[44] as P2[];
    const v = [0, 1].map((j) => (a.reduce((t, p) => t + p[j], 0) - b.reduce((t, p) => t + p[j], 0)) / 16);
    qb = a.map(([x, y]) => [x + v[0] * (440 - r), y + v[1] * (440 - r)] as P2);
  }
  const oA = ss((r - 374) / 8);
  return (
    <>
      <Tuile q={qa} o={oA}>
        <Dock r={r} o={1 - ss((r - 456) / 6)} />
        {r >= 458 && <ContenuA r={r} />}
        <Pointeur r={r} />
      </Tuile>
      {qb && <Tuile q={qb} o={ss((r - 422) / 6)}><ContenuB r={r} /></Tuile>}
    </>
  );
};

// ---------- plan 9 : médaillon ELZAK, points violets, nom (530–655) + reprise de la boucle ----------
const NOM = 'ELZAK';
const Plan9: React.FC<{r: number}> = ({r}) => {
  if (r < 531.5 || r > 656) return null;
  const c = ligne(D.CAM_P9, D.CAM_P9_DEBUT, r, true)!;
  const sortie = 1 - ss((r - 652) / 3);
  const pts = (D.POINTS_BLEUS[Math.round(r) - D.POINTS_BLEUS_DEBUT] ?? []) as number[][];
  const [pcx, pcy] = appCam(c, 480, 405), pr = 214 * c[0];
  const lueur = ss((r - 594) / 16);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: sortie}}>
      <Groupe c={c}>
        <div style={{position: 'absolute', left: 480 - 330, top: 405 - 300, width: 660, height: 600, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,75,240,0.30), rgba(140,128,255,0.12) 60%, rgba(140,128,255,0) 100%)', opacity: lueur, filter: 'blur(10px)'}} />
        <div style={{position: 'absolute', left: 480 - 214, top: 405 - 214, width: 428, height: 428, borderRadius: 214, background: '#FFF', boxShadow: '0 22px 50px rgba(20,20,40,0.14), 0 3px 10px rgba(20,20,40,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 214, overflow: 'hidden'}}><Photo /></div>
        </div>
        <div style={{position: 'absolute', left: 0, width: 960, top: 640, display: 'flex', justifyContent: 'center', fontFamily: I, fontSize: 68, fontWeight: 800, color: ENCRE, letterSpacing: '0.01em'}}>
          {NOM.split('').map((ch, i) => {const k = eo((r - 592 - i * 2.2) / 7); return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 34}px) rotate(${(1 - k) * 14}deg)`}}>{ch}</span>;})}
        </div>
        <div style={{position: 'absolute', left: 0, width: 960, top: 728, textAlign: 'center', fontFamily: I, fontSize: 30, fontWeight: 600, color: '#8A8A92', opacity: ss((r - 610) / 10)}}>@zachary.cmj</div>
      </Groupe>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {r >= 540 && r <= 602 && pts.filter((p) => Math.hypot(p[0] - pcx, p[1] - pcy) > pr + 4 && p[2] < 700).map((p, i) => (
          <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={Math.sqrt(p[2] / Math.PI) * K * 1.05} fill={V} />
        ))}
      </svg>
    </div>
  );
};
const Reprise: React.FC<{r: number}> = ({r}) => {
  if (r < 657) return null;
  const o = ss((r - 657) / 5), c = ligne(D.CAM_P1, D.CAM_P1_DEBUT, 0)!, ch = ligne(D.CHARGEMENT, 0, 0)!;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Groupe c={c}><Barre /></Groupe>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={X(ch[0])} y={Y(ch[2])} width={(ch[1] - ch[0]) * K * 0.3} height={(ch[3] - ch[2]) * K} rx={(ch[3] - ch[2]) * K / 2} fill={V} />
      </svg>
    </div>
  );
};

// ---------- V2 : textes animés (zone libre du 9:16, au-dessus / au-dessous du carré de la réf.) ----------
// Phrases reprises d'elzak.ch (21.12.2026), passées au tutoiement. Mots qui montent d'un masque, décalés de 4 images,
// entrée rapide qui se pose (ease-out), sortie vers le haut avec flou. Accent violet sur un mot.
type Mot = {t: string; a?: boolean};
type Bloc = {d: number; f: number; y: number; lignes: Mot[][]; taille: number; poids?: number; gris?: boolean};
const m = (s: string, accents: string[] = []): Mot[] => s.split(' ').map((t) => ({t, a: accents.includes(t)}));
const BLOCS: Bloc[] = [
  {d: 2, f: 108, y: 370, taille: 74, lignes: [m('Ton travail avance.', ['avance.']), m('Même quand les tâches'), m("s'accumulent.")]},
  {d: 114, f: 270, y: 330, taille: 70, lignes: [m('Je crée pour ton entreprise')]},
  {d: 124, f: 162, y: 430, taille: 96, poids: 800, lignes: [m('des sites web,', ['sites'])]},
  {d: 166, f: 204, y: 430, taille: 96, poids: 800, lignes: [m('des logiciels,', ['logiciels,'])]},
  {d: 210, f: 270, y: 430, taille: 96, poids: 800, lignes: [m('des assistants IA.', ['IA.'])]},
  {d: 326, f: 370, y: 1030, taille: 58, gris: true, lignes: [m('qui simplifient ton quotidien.')]},
  {d: 380, f: 456, y: 380, taille: 74, lignes: [m('Tes outils', ['outils']), m('travaillent ensemble.')]},
  {d: 462, f: 530, y: 380, taille: 74, lignes: [m('Les tâches répétitives'), m("s'enchaînent seules.", ['seules.'])]},
  {d: 598, f: 655, y: 1335, taille: 64, poids: 800, lignes: [m('Commente DEVIS', ['DEVIS'])]},
  {d: 608, f: 655, y: 1422, taille: 40, gris: true, lignes: [m('Devis gratuit et sans engagement')]},
];
const Legende: React.FC<{b: Bloc; r: number}> = ({b, r}) => {
  if (r < b.d - 1 || r > b.f + 1) return null;
  const sortie = ss((r - (b.f - 9)) / 9);
  let k = 0;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: b.y, textAlign: 'center', opacity: 1 - sortie, transform: `translateY(${-sortie * 40}px)`, filter: sortie > 0.01 ? `blur(${sortie * 8}px)` : undefined}}>
      {b.lignes.map((l, i) => (
        <div key={i} style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: b.taille * 0.26, lineHeight: 1.08, overflow: 'hidden', paddingBottom: b.taille * 0.12}}>
          {l.map((w, j) => {
            const e = eo((r - b.d - (k++) * 4) / 14);
            return (
              <span key={j} style={{display: 'inline-block', fontFamily: I, fontSize: b.taille, fontWeight: b.poids ?? 700, letterSpacing: '-0.025em', whiteSpace: 'nowrap',
                color: w.a ? V : b.gris ? '#7A7A84' : ENCRE, transform: `translateY(${(1 - e) * 110}%)`, opacity: Math.min(1, e * 1.6)}}>{w.t}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const Legendes: React.FC<{r: number}> = ({r}) => <>{BLOCS.map((b, i) => <Legende key={i} b={b} r={r} />)}</>;

const Scene: React.FC = () => {
  const r = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: FOND, overflow: 'hidden'}}>
      <Plan1 r={r} />
      <Plan2 r={r} />
      <Plans345 r={r} />
      <Plan6 r={r} />
      <Plans78 r={r} />
      <Plan9 r={r} />
      <Reprise r={r} />
      <Legendes r={r} />
    </AbsoluteFill>
  );
};
const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    const f = new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'});
    f.load().then((x) => {document.fonts.add(x); setPret(true);}).catch(() => setPret(true));
  }, [h]);
  useEffect(() => {if (pret) continueRender(h);}, [pret, h]);
  return pret;
};
const Film: React.FC<{flou: boolean}> = ({flou}) => {
  const pret = usePolices();
  if (!pret) return null;
  return flou ? <CameraMotionBlur samples={5} shutterAngle={180}><Scene /></CameraMotionBlur> : <Scene />;
};
export const FilmSuisElzak2: React.FC = () => <Film flou />;
export const FilmSuisElzak2Brouillon: React.FC = () => <Film flou={false} />;

// RECONSTRUCTION ELZAK de la référence « arpit » (ref_d) — 18.12.2026. Voir analyse.md (découpage plan par plan).
// Même minutage, mêmes cadrages, même lumière (jaune → lavande / violet ELZAK), mêmes couches et transitions ;
// contenu 100 % ELZAK (vraies captures d'elzak.ch, textes vérifiés sur elzak.ch, données d'interface = « exemple »).
// 1080x1920, 60 i/s, 26,4 s. Pas de voix ; musique ajoutée par Zachary dans Instagram ; bruitages = 4 sons déjà payés.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {PANO_ARPIT_PROPRE as PANO, DERIVE_APRES_COUPE, lireCourbe} from '../../presets/courbes-mesurees';

export const FILM = {w: 1080, h: 1920, fps: 60, duree: 26.4};
const W = 1080, HH = 1920, FPS = 60;
const I = 'Inter ELZAK';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);
const eo5 = (k: number) => 1 - Math.pow(1 - cl(k), 5);
const ei = (k: number) => Math.pow(cl(k), 3);
const eio = (k: number) => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const img = (n: string) => staticFile(`arpit-elzak/${n}`);

// mesure de texte (polices chargées avant le rendu → déterministe)
const cacheLarg = new Map<string, number>();
const larg = (txt: string, px: number, poids = 500, ls = -0.045, it = false) => {
  const cle = `${txt}|${px}|${poids}|${ls}|${it}`;
  const c = cacheLarg.get(cle); if (c !== undefined) return c;
  if (typeof document === 'undefined') return txt.length * px * 0.55;
  const cv = document.createElement('canvas').getContext('2d')!;
  cv.font = `${it ? 'italic ' : ''}${poids} ${px}px "${I}"`;
  const w = cv.measureText(txt).width + ls * px * txt.length;
  cacheLarg.set(cle, w); return w;
};

// flou directionnel (obturateur 180° : traînée ≈ moitié du déplacement d'une image)
const Flou: React.FC<{id: string; sx: number; sy?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({id, sx, sy = 0, children, style}) => {
  const actif = sx > 0.5 || sy > 0.5;
  return (
    <div style={{position: 'absolute', inset: 0, filter: actif ? `url(#${id})` : 'none', ...style}}>
      {actif && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={`${Math.min(60, sx).toFixed(2)} ${Math.min(60, sy).toFixed(2)}`} /></filter></svg>}
      {children}
    </div>
  );
};
const vitesse = (f: (t: number) => number, t: number) => Math.abs(f(t) - f(t - 1 / FPS));

// ---------------- fonds ----------------
const FondClair: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#FBFAFF', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background:
      'radial-gradient(75% 45% at 8% 6%, rgba(140,128,255,.95) 0%, rgba(140,128,255,0) 70%),' +
      'radial-gradient(85% 45% at 100% 100%, rgba(120,104,255,.9) 0%, rgba(120,104,255,0) 70%),' +
      'radial-gradient(60% 35% at 0% 92%, rgba(170,160,255,.7) 0%, rgba(170,160,255,0) 70%)'}} />
    {/* traînées de lumière blanche en diagonale (comme la réf.) */}
    <div style={{position: 'absolute', left: -500 + t * 18, top: 300, width: 2200, height: 380, borderRadius: '50%', transform: 'rotate(-38deg)',
      background: 'radial-gradient(closest-side, rgba(255,255,255,.95), rgba(255,255,255,0))', filter: 'blur(30px)'}} />
    <div style={{position: 'absolute', left: -300 - t * 12, top: 1150, width: 2000, height: 260, borderRadius: '50%', transform: 'rotate(-30deg)',
      background: 'radial-gradient(closest-side, rgba(255,255,255,.8), rgba(255,255,255,0))', filter: 'blur(26px)'}} />
  </AbsoluteFill>
);
const FondNoir: React.FC<{t: number; trainee?: number}> = ({t, trainee = 1}) => (
  <AbsoluteFill style={{background: '#050507', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(95% 32% at 50% 102%, rgba(91,75,240,.75) 0%, rgba(91,75,240,.25) 45%, rgba(91,75,240,0) 75%)'}} />
    <div style={{position: 'absolute', left: 280 - t * 10, top: 120, width: 1500, height: 170, borderRadius: '50%', transform: 'rotate(-24deg)', opacity: trainee,
      background: 'radial-gradient(closest-side, rgba(170,160,255,.55), rgba(140,128,255,.12) 60%, rgba(140,128,255,0))', filter: 'blur(18px)'}} />
    <div style={{position: 'absolute', left: 560 - t * 6, top: 230, width: 900, height: 40, borderRadius: '50%', transform: 'rotate(-24deg)', opacity: trainee,
      background: 'radial-gradient(closest-side, rgba(230,226,255,.7), rgba(230,226,255,0))', filter: 'blur(6px)'}} />
  </AbsoluteFill>
);

const Loupe: React.FC<{c: string; s: number; ep?: number}> = ({c, s, ep = 2.6}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke={c} strokeWidth={ep} />
    <path d="M15.5 15.5L21 21" stroke={c} strokeWidth={ep + 0.2} strokeLinecap="round" /></svg>
);
const Curseur: React.FC<{t: number; h: number; c: string; force?: boolean}> = ({t, h, c, force}) => (
  <span style={{display: 'inline-block', width: Math.max(3, h * 0.035), height: h * 0.82, background: c, marginLeft: h * 0.04, verticalAlign: '-0.08em',
    opacity: force || Math.floor(t * 2.4) % 2 === 0 ? 1 : 0}} />
);

// Mots qui apparaissent un par un (flou → net), option italique par mot. Centré sur la largeur finale.
type Mot = {m: string; t: number; it?: boolean};
const Mots: React.FC<{mots: Mot[]; t: number; px: number; y: number; couleur: string; centre?: number; poids?: number; depart?: string; dx?: number; op?: number}> =
  ({mots, t, px, y, couleur, centre = W / 2, poids = 500, depart, dx = 0, op = 1}) => {
    const total = mots.reduce((s, w) => s + larg(w.m, px, poids, -0.04, w.it) + px * 0.24, -px * 0.24);
    return (
      <div style={{position: 'absolute', left: centre - total / 2 + dx, top: y, whiteSpace: 'nowrap', opacity: op}}>
        {mots.map((w, i) => {
          const k = cl((t - w.t) / 0.22);
          return <span key={i} style={{display: 'inline-block', fontFamily: I, fontWeight: poids, fontSize: px, letterSpacing: '-0.04em',
            fontStyle: w.it ? 'italic' : 'normal', marginRight: i < mots.length - 1 ? px * 0.24 : 0,
            color: k < 1 && depart ? depart : couleur, opacity: eo(k), filter: k < 1 ? `blur(${(1 - eo(k)) * px * 0.12}px)` : 'none',
            transform: `translateY(${(1 - eo(k)) * px * 0.08}px)`, transition: 'none'}}>{w.m}</span>;
        })}
      </div>
    );
  };

// =============== PLAN 2 : « Tu recopies [doc] tout. » (0 – 1,32) ===============
const P2: React.FC<{t: number}> = ({t}) => {
  const px = 104;
  const x = (u: number) => {
    let v = L(0.62 * W, 0.12 * W, eo5(u / 0.62));
    v -= 0.07 * W * cl((u - 0.62) / 0.6);                       // dérive lente
    v -= 1.7 * W * ei((u - 1.2) / 0.16);                          // coup de fouet
    return v;
  };
  const vx = vitesse(x, t);
  const kMot1 = cl((t - 0.04) / 0.2), kIc = cl((t - 0.48) / 0.18), kMot2 = cl((t - 0.52) / 0.18);
  const w1 = larg('Tu recopies', px, 500, -0.045);
  return (
    <Flou id="p2" sx={vx * 0.5}>
      <div style={{position: 'absolute', left: x(t), top: 760, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: I, fontWeight: 500, fontSize: px, letterSpacing: '-0.045em', color: ENCRE, opacity: eo(kMot1),
          filter: `blur(${(1 - eo(kMot1)) * 10}px)`, width: w1}}>Tu recopies</span>
        <div style={{width: 168, height: 168, borderRadius: 40, margin: '0 26px 0 34px', background: 'linear-gradient(160deg, #26262C 0%, #0B0B0E 70%)',
          boxShadow: '0 22px 40px rgba(40,30,120,.30), inset 0 2px 0 rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: eo(kIc), transform: `scale(${L(0.55, 1, eo5(kIc))})`, filter: `blur(${(1 - eo(kIc)) * 8}px)`}}>
          <svg width={86} height={86} viewBox="0 0 24 24" fill="none">
            <rect x="7" y="3" width="12" height="15" rx="2.2" stroke={LAV} strokeWidth="1.9" />
            <path d="M5 7v11.5A2.5 2.5 0 0 0 7.5 21H15" stroke={LAV} strokeWidth="1.9" strokeLinecap="round" />
            <path d="M10 8h6M10 11.5h6M10 15h3.5" stroke={V} strokeWidth="1.9" strokeLinecap="round" /></svg>
        </div>
        <span style={{fontFamily: I, fontWeight: 500, fontSize: px, letterSpacing: '-0.045em', color: ENCRE, opacity: eo(kMot2),
          filter: `blur(${(1 - eo(kMot2)) * 10}px)`}}>tout.</span>
      </div>
    </Flou>
  );
};

// =============== PLAN 3 : « On construit le| » géant tapé (1,32 – 2,05) ===============
const P3: React.FC<{t: number}> = ({t}) => {
  const px = 290, txt = 'On construit le';
  const u = t - 1.32;
  const n = Math.round(cl((u - 0.02) * 22, 0, txt.length));
  const x = (uu: number) => {
    const nf = cl((uu - 0.02) * 22, 0, txt.length), n0 = Math.floor(nf);
    const wa = larg(txt.slice(0, Math.max(1, n0)), px, 600, -0.05), wb = larg(txt.slice(0, Math.max(1, Math.min(txt.length, n0 + 1))), px, 600, -0.05);
    const wTyped = L(wa, wb, nf - n0);
    let v = 0.66 * W - wTyped;                                   // le curseur reste vers la droite : la caméra suit la frappe
    v += 1.2 * W * (1 - eo5(uu / 0.14));                          // arrivée en coup de fouet depuis la droite
    v -= 1.9 * W * ei((uu - 0.6) / 0.13);                         // sortie : la carte pousse le texte
    return v;
  };
  const vx = vitesse(x, u);
  return (
    <Flou id="p3" sx={vx * 0.15}>
      <div style={{position: 'absolute', left: x(u), top: 700, whiteSpace: 'nowrap', fontFamily: I, fontWeight: 600, fontSize: px, letterSpacing: '-0.05em', color: ENCRE}}>
        {txt.slice(0, n)}<Curseur t={t} h={px} c={ENCRE} force />
      </div>
    </Flou>
  );
};

// =============== PLAN 4 : carte « Relances envoyées » (1,82 – 3,6) ===============
const Carte: React.FC<{t: number; pay?: boolean}> = ({t, pay}) => {
  const n = Math.round(L(1, 27, cl((t - 2.0) / 1.12)));                  // réf. : montée régulière 1 → 27 en 1,1 s
  const k = eo(cl((t - 2.05) / 1.2));
  const pts = [0, 0.08, 0.06, 0.18, 0.22, 0.2, 0.36, 0.42, 0.55, 0.62, 0.78, 0.86];
  const chemin = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i / (pts.length - 1)) * 720} ${210 - p * 180 * k}`).join(' ');
  return (
    <div style={{width: pay ? 1000 : 900, height: pay ? 560 : 940, borderRadius: 54, background: 'linear-gradient(170deg, #17171C 0%, #0A0A0D 60%)', position: 'relative', overflow: 'hidden',
      boxShadow: '0 50px 110px rgba(40,26,140,.38), inset 0 2px 0 rgba(255,255,255,.08)'}}>
      <div style={{position: 'absolute', left: 64, top: 70, fontFamily: I, fontWeight: 500, fontSize: 34, color: '#8E8D98', letterSpacing: '-0.01em'}}>Relances envoyées</div>
      <div style={{position: 'absolute', left: 64, top: 118, display: 'flex', alignItems: 'baseline', gap: 26}}>
        <span style={{fontFamily: I, fontWeight: 600, fontSize: 118, color: '#F6F6F8', letterSpacing: '-0.05em'}}>{n}</span>
        <span style={{fontFamily: I, fontWeight: 600, fontSize: 34, color: LAV}}>▲ cette semaine</span>
      </div>
      <div style={{position: 'absolute', right: 56, top: 74, padding: '8px 18px', borderRadius: 30, border: '2px solid rgba(255,255,255,.18)',
        fontFamily: I, fontWeight: 500, fontSize: 26, color: '#B9B8C2'}}>exemple</div>
      <svg width={760} height={240} style={{position: 'absolute', left: 64, top: pay ? 190 : 300, transform: pay ? 'scale(1.15, 0.7)' : 'none', transformOrigin: '0 0'}}>
        <defs><linearGradient id="aire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={V} stopOpacity=".45" /><stop offset="1" stopColor={V} stopOpacity="0" /></linearGradient></defs>
        <path d={`${chemin} L 720 240 L 0 240 Z`} fill="url(#aire)" />
        <path d={chemin} stroke={LAV} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 64, right: 64, top: pay ? 370 : 590, height: 2, background: 'rgba(255,255,255,.09)'}} />
      {pay && <div style={{position: 'absolute', right: 56, bottom: 50, padding: '14px 34px', borderRadius: 40, background: V, fontFamily: I, fontWeight: 600, fontSize: 30, color: '#fff'}}>Détails</div>}
      <div style={{position: 'absolute', left: 64, top: pay ? 400 : 650, display: 'flex', alignItems: 'flex-end', gap: 22, height: 120}}>
        {[0.45, 0.7, 0.55, 1, 0.8].map((h, i) => <div key={i} style={{width: 34, borderRadius: 17, height: 120 * h * eo(cl((t - 2.1 - i * 0.07) / 0.4)), background: i === 3 ? LAV : V}} />)}
      </div>
      {!pay && <div style={{position: 'absolute', left: 64, top: 800, fontFamily: I, fontWeight: 500, fontSize: 28, color: '#6E6D78'}}>Devis relancés automatiquement</div>}
    </div>
  );
};
const P4: React.FC<{t: number}> = ({t}) => {
  const u = t - 1.82;
  // avant la coupe-zoom (2,67) : petite, arrive de droite ; après : ×1,6, poussée lente et dérive à gauche
  const zoom = t >= 2.67;
  const x = (uu: number) => {
    const tt = uu + 1.82;
    if (tt < 2.67) return L(1.25 * W, 0.2 * W, eo5((tt - 1.82) / 0.32)) - 0.03 * W * cl((tt - 2.15) / 0.5);
    return L(0.38 * W, 0.2 * W, eo(cl((tt - 2.67) / 0.6))) - 0.02 * W * cl((tt - 3.2) / 0.4) + 1.3 * W * ei((tt - 3.48) / 0.12);
  };
  const s = zoom ? L(1.0, 1.06, cl((t - 2.67) / 0.9)) : 0.98;
  const y = zoom ? 370 : 560;
  const vx = vitesse(x, u);
  return (
    <Flou id="p4" sx={vx * 0.5}>
      <div style={{position: 'absolute', left: x(u), top: y, transform: `scale(${s})`, transformOrigin: '0 0'}}><Carte t={t} pay={!zoom} /></div>
      {/* grand triangle « lecture » translucide qui déborde de la carte (décor de la réf.) */}
      <svg width={420} height={420} viewBox="0 0 100 100" style={{position: 'absolute', left: x(u) + (zoom ? 330 : 520) * s, top: y + (zoom ? 760 : 330) * s, opacity: 0.5, transform: `scale(${s * (zoom ? 1 : 0.6)})`, transformOrigin: '0 0'}}>
        <path d="M30 18 L84 50 L30 82 Z" fill="rgba(156,144,255,.55)" stroke="rgba(255,255,255,.6)" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
    </Flou>
  );
};

// =============== PLANS 5–8 : noir, pilules en verre, collage de vraies captures (3,6 – 8,13) ===============
type Pil = {txt: string; recherche?: boolean};
const PILS: Pil[] = [{txt: 'Site web'}, {txt: 'CRM'}, {txt: 'Automatiser', recherche: true}, {txt: 'Agent IA'}];
const ECART = 1180;
const PANS = [4.41, 5.21, 6.06];
const VIT_PAN = 1.5;                                             // la réf. glisse plus vite ici (pic 0,19 s après le départ)
const POS0 = 0.18 * ECART * lireCourbe(DERIVE_APRES_COUPE, 0.5);
const Y_PIL = 850;
const camP = (t: number) => {
  let x = 0.18 * ECART * lireCourbe(DERIVE_APRES_COUPE, t - 3.62);
  for (const p of PANS) x += ECART * lireCourbe(PANO, (t - p) * VIT_PAN);
  return x;
};
const PiluleVerre: React.FC<{txt: string; px?: number; h?: number; collage?: boolean}> = ({txt, px = 186, h = 280, collage}) => (
  <div style={{height: h, borderRadius: h / 2, padding: `0 ${h * 0.42}px`, display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden',
    background: 'linear-gradient(180deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.04) 50%, rgba(255,255,255,.10) 100%)',
    boxShadow: `inset 0 ${h * 0.014}px 0 rgba(255,255,255,.85), inset 0 -${h * 0.014}px ${h * 0.03}px rgba(255,255,255,.35), inset 0 0 0 ${h * 0.011}px rgba(255,255,255,.55), inset ${h * 0.05}px 0 ${h * 0.1}px rgba(255,255,255,.12), 0 ${h * 0.12}px ${h * 0.3}px rgba(0,0,0,.7)`}}>
    {collage && <div style={{position: 'absolute', inset: 0, opacity: 0.55, filter: 'blur(3px) saturate(1.3)'}}>
      <Img src={img('home.jpg')} style={{position: 'absolute', left: '30%', top: '-40%', width: '45%', transform: 'rotate(-6deg)'}} />
      <Img src={img('crm.jpg')} style={{position: 'absolute', left: '42%', top: '30%', width: '40%', transform: 'rotate(4deg)'}} /></div>}
    <div style={{position: 'absolute', left: h * 0.25, right: h * 0.25, top: h * 0.05, height: h * 0.28, borderRadius: h,
      background: 'linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0))'}} />
    <div style={{fontFamily: I, fontWeight: 500, fontSize: px, letterSpacing: '-0.045em', color: '#F7F7FA', whiteSpace: 'nowrap', position: 'relative',
      textShadow: '0 2px 14px rgba(0,0,0,.4)'}}>{txt}</div>
  </div>
);
const PiluleRecherche: React.FC<{t: number; px?: number; h?: number}> = ({t, px = 132, h = 280}) => {
  const txt = 'Automatiser';
  const n = Math.round(cl((t - 5.36) * 24, 0, txt.length));
  const fill = cl((t - 5.3) / 0.15) * (1 - cl((t - 5.78) / 0.3));       // remplissage violet qui balaie puis s'efface
  const balaie = eo(cl((t - 5.3) / 0.2));
  return (
    <div style={{height: h, borderRadius: h / 2, padding: `0 ${h * 0.08}px 0 ${h * 0.24}px`, display: 'flex', alignItems: 'center', gap: h * 0.14, position: 'relative', overflow: 'hidden',
      background: 'linear-gradient(180deg, #FFFFFF 0%, #ECEBF2 100%)', boxShadow: `0 ${h * 0.12}px ${h * 0.3}px rgba(0,0,0,.6), inset 0 ${h * 0.012}px 0 #fff`}}>
      <div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: `${balaie * 100}%`, background: `linear-gradient(90deg, rgba(91,75,240,${fill}) 0%, rgba(140,128,255,${fill}) 100%)`}} />
      <div style={{position: 'relative', fontFamily: I, fontWeight: 500, fontSize: px, letterSpacing: '-0.04em', whiteSpace: 'nowrap', minWidth: larg('Automatiser', px, 500, -0.04) + px * 0.1,
        color: fill > 0.5 ? '#FFFFFF' : ENCRE}}>{txt.slice(0, n)}<Curseur t={t} h={px} c={fill > 0.5 ? '#fff' : V} force={n > 0 && n < txt.length} /></div>
      <div style={{position: 'relative', width: h * 0.82, height: h * 0.82, borderRadius: h, background: '#0B0B0E', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,.2)'}}><Loupe c={LAV} s={h * 0.4} /></div>
    </div>
  );
};
const Collage: React.FC<{t: number; x: number}> = ({t, x}) => (
  <div style={{position: 'absolute', left: 540 - x + POS0 - 230, top: -160 - t * 8}}>
    {['home.jpg', 'agent.jpg', 's_auto.jpg', 'crm.jpg', 's_ia.jpg', 'o_sa-taches.jpg', 's_site.jpg', 'o_client.jpg'].map((f, i) => (
      <Img key={i} src={img(f)} style={{position: 'absolute', left: [0, 60, -30, 40, 10, 70, -20, 30][i], top: i * 270, width: 440, borderRadius: 10,
        transform: `rotate(${[-3, 2.5, -1.5, 3, -2.5, 1.5, -3, 2][i]}deg)`, filter: 'brightness(.88) saturate(1.1)', boxShadow: '0 24px 50px rgba(0,0,0,.65)'}} />
    ))}
  </div>
);
const P58: React.FC<{t: number}> = ({t}) => {
  const large = t >= 7.15;
  const x = camP(t);
  const vx = vitesse(camP, t);
  const entree = 1 - eo5((t - 3.62) / 0.22);                   // la première pilule arrive d'en haut à droite (flou)
  const pos = (i: number) => POS0 + ECART * (i - (i ? 0.18 : 0));
  if (!large) {
    return (
      <AbsoluteFill>
        <Flou id="p58c" sx={vx * 0.2 + entree * 25} sy={entree * 20}><div style={{position: 'absolute', inset: 0, transform: `translate(${entree * 500}px, ${-entree * 500}px)`}}><Collage t={t} x={x} /></div></Flou>
        <Flou id="p58" sx={vx * 0.2 + entree * 25} sy={entree * 20}>
          <div style={{position: 'absolute', left: 540 - x + entree * 500, top: Y_PIL - entree * 500}}>
            {PILS.map((p, i) => (
              <div key={i} style={{position: 'absolute', left: pos(i), top: 0, transform: 'translate(-50%,-50%)'}}>
                {p.recherche ? <PiluleRecherche t={t} /> : <PiluleVerre txt={p.txt} collage={i === 0} />}
              </div>
            ))}
          </div>
        </Flou>
      </AbsoluteFill>
    );
  }
  // coupe-zoom 7,15 : plan large, toute la rangée + collage, dérive lente (centré sur la recherche, comme la réf.)
  const u = t - 7.15;
  const s = 0.45;
  const lp = PILS.map((p) => (p.recherche ? 0.32 * 280 + larg('Automatiser', 132, 500, -0.04) + 13 + 0.14 * 280 + 0.82 * 280 : larg(p.txt, 186, 500, -0.045) + 0.84 * 280));
  const centreRech = lp[0] + lp[1] + 140 + lp[2] / 2;
  const dxf = (uu: number) => -70 * eo(uu / 1.2);
  const dx = dxf(u);
  const vs = vitesse(dxf, u);
  return (
    <Flou id="p58l" sx={vs * 0.5}>
      <div style={{position: 'absolute', left: 30 + dx * 0.8, top: -40, width: 230}}>
        {['agent.jpg', 'home.jpg', 's_auto.jpg', 'crm.jpg', 's_ia.jpg', 'o_client.jpg', 's_site.jpg', 'o_sa-taches.jpg'].map((f, i) => (
          <Img key={i} src={img(f)} style={{position: 'absolute', left: [0, 30, -10, 20, 0, 30, -10, 20][i], top: i * 150, width: 230, borderRadius: 6, filter: 'brightness(.85)',
            transform: `rotate(${[-3, 2.5, -1.5, 3, -2.5, 1.5, -3, 2][i]}deg)`}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 0.6 * W - centreRech * s + dx, top: Y_PIL, transform: `translateY(-50%) scale(${s})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 70}}>
        {PILS.map((p, i) => (p.recherche ? <PiluleRecherche key={i} t={9} /> : <PiluleVerre key={i} txt={p.txt} />))}
      </div>
    </Flou>
  );
};

// =============== PLANS 9–10 : rectangle blanc qui s'ouvre, pilule « Connecté » (8,13 – 9,1) ===============
const P910: React.FC<{t: number}> = ({t}) => {
  const ouv = eo5((t - 8.13) / 0.16);
  const k = eo5((t - 8.28) / 0.42);
  return (
    <AbsoluteFill>
      {t < 8.32 && <AbsoluteFill style={{background: '#050507'}}>
        <div style={{position: 'absolute', left: W / 2 - L(260, 900, ouv), top: 780 - L(60, 1100, ouv), width: L(520, 1800, ouv), height: L(120, 2400, ouv),
          borderRadius: L(60, 0, ouv), background: '#FFFFFF'}} /></AbsoluteFill>}
      {t >= 8.28 && <>
        <FondClair t={t} />
        <div style={{position: 'absolute', left: W / 2 + 20 * cl((t - 8.7) / 0.4), top: 880, transform: `translate(-50%,-50%) scale(${L(0.35, 1, k)})`,
          filter: k < 0.95 ? `blur(${(1 - k) * 14}px)` : 'none', opacity: cl((t - 8.28) / 0.06)}}>
          <div style={{height: 290, borderRadius: 145, padding: '0 90px', display: 'flex', alignItems: 'center', background: 'linear-gradient(180deg,#FFFFFF,#F5F4FA)',
            boxShadow: '0 30px 70px rgba(70,56,190,.30), 0 0 0 6px rgba(255,255,255,.95), 0 0 0 10px rgba(140,128,255,.45), 0 0 50px rgba(140,128,255,.5), inset 0 -4px 12px rgba(91,75,240,.10)'}}>
            <span style={{fontFamily: I, fontWeight: 500, fontSize: 168, letterSpacing: '-0.05em', color: ENCRE}}>Connecté</span>
          </div>
        </div>
      </>}
    </AbsoluteFill>
  );
};

// =============== PLANS 11–12 : « Conçu pour ne faire qu'un. » → capture qui défile (9,1 – 13,15) ===============
const P11: React.FC<{t: number}> = ({t}) => {
  const recul = L(1.5, 1, eo5((t - 9.1) / 0.32));
  const sortie = (u: number) => -1.4 * W * ei((u - 10.6) / 0.14);
  const vx = vitesse(sortie, t);
  return (
    <Flou id="p11" sx={vx * 0.5}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${sortie(t)}px) scale(${recul})`, transformOrigin: '540px 880px'}}>
        <Mots t={t} px={80} y={835} couleur={ENCRE} depart="#8E86C9" mots={[{m: 'Conçu', t: 9.1}, {m: 'pour', t: 9.6}, {m: 'ne', t: 9.8}, {m: 'faire', t: 9.95}, {m: "qu'un.", t: 10.2}]} />
      </div>
    </Flou>
  );
};
const P12: React.FC<{t: number}> = ({t}) => {
  const xe = (u: number) => L(1.15 * W, 0.135 * W, eo5((u - 10.6) / 0.3)) - 0.17 * W * eio(cl((u - 11.3) / 1.1)) - 1.6 * W * ei((u - 13.12) / 0.14);
  const vx = vitesse(xe, t);
  const sc = L(1, 1.2, eio(cl((t - 11.3) / 1.1))) + 0.03 * cl((t - 12.4) / 0.8);
  return (
    <AbsoluteFill>
      <Flou id="p12" sx={vx * 0.5}>
        <div style={{position: 'absolute', left: xe(t), top: 690, width: 960, height: 540, borderRadius: 14, overflow: 'hidden', transform: `scale(${sc})`, transformOrigin: '0 50%',
          boxShadow: '0 40px 90px rgba(50,36,160,.35)', background: '#1B1060'}}>
          {t < 11.35 ? <Img src={img('home.jpg')} style={{width: 960}} />
            : <Sequence from={Math.round(11.35 * FPS)} layout="none"><OffthreadVideo src={img('defilement-bureau-1440x900.mp4')} style={{width: 960}} muted /></Sequence>}
        </div>
        {/* loupe violette avec traînée de points */}
        <div style={{position: 'absolute', left: xe(t) - 60 + 30 * Math.sin(t * 1.3), top: 1130 - 20 * cl((t - 11) / 2), display: 'flex', alignItems: 'center', gap: 12}}>
          {[0, 1, 2, 3].map((d) => <div key={d} style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.9)', opacity: 0.3 + d * 0.18}} />)}
          <Loupe c={V} s={150} ep={3.2} />
        </div>
      </Flou>
      <Mots t={t} px={74} y={580} centre={350} couleur="#4A3FB8" mots={[{m: 'Plus', t: 11.15, it: true}, {m: 'rien', t: 11.35, it: true}]}
        dx={-1.6 * W * ei((t - 13.12) / 0.14)} />
      <Mots t={t} px={74} y={1290} centre={720} couleur={ENCRE} mots={[{m: 'ne', t: 11.8, it: true}, {m: 'tourne', t: 11.9, it: true}, {m: 'à', t: 12.0, it: true}, {m: 'part.', t: 12.08, it: true}]}
        dx={-1.6 * W * ei((t - 13.12) / 0.14)} />
    </AbsoluteFill>
  );
};

// =============== PLAN 13 : cartes réalisations en carrousel, « Fini le bricolage. » (13,15 – 15,0) ===============
const CARTES = [
  {f: 'agrumi.jpg', titre: 'AGRUMI · SITE WEB', note: 'réalisation (exemple)'},
  {f: 'crm.jpg', titre: 'CRM GARAGE · LOGICIEL', note: 'démo, données fictives'},
  {f: 'pouterby.jpg', titre: 'POUTERBY · SITE WEB', note: 'réalisation (exemple)'},
  {f: 'o_sa-supervision.jpg', titre: 'SUPER AGENT · IA', note: 'démo, données fictives'},
];
const CarteReal: React.FC<{c: typeof CARTES[number]}> = ({c}) => (
  <div style={{width: 700, background: '#0B0B0E', borderRadius: 10, overflow: 'hidden', boxShadow: '0 40px 90px rgba(40,26,140,.4)'}}>
    <Img src={img(c.f)} style={{width: 700, height: 438, objectFit: 'cover', display: 'block'}} />
    <div style={{padding: '22px 30px 26px'}}>
      <div style={{fontFamily: I, fontWeight: 800, fontSize: 40, color: '#FFFFFF', letterSpacing: '-0.01em'}}>{c.titre}</div>
      <div style={{fontFamily: I, fontWeight: 600, fontSize: 28, color: LAV, marginTop: 6}}>{c.note}</div>
    </div>
  </div>
);
const P13: React.FC<{t: number}> = ({t}) => {
  // position du carrousel (en nombre de cartes) : arrivée, petit glissement, gros coup de fouet 13,6–13,95, pose, glissement
  const pos = (u: number) => -1.2 * (1 - eo5((u - 13.15) / 0.3)) + 2.0 * eio((u - 13.58) / 0.38) + 0.12 * cl((u - 14.0) / 0.9) + 0.8 * ei((u - 14.85) / 0.15);
  const p = pos(t);
  const vx = vitesse(pos, t) * 900;
  const sat = 1 - cl((t - 14.75) / 0.2);
  return (
    <AbsoluteFill style={{filter: `saturate(${sat}) brightness(${L(0.55, 1, sat)})`}}>
      <Flou id="p13" sx={vx * 0.5}>
        {CARTES.map((c, i) => (
          <div key={i} style={{position: 'absolute', left: 130 + (i - p) * 900, top: 470, transform: `scale(1.17) rotate(${i % 2 ? 1.2 : -1}deg)`, transformOrigin: '0 0'}}><CarteReal c={c} /></div>
        ))}
      </Flou>
      <Mots t={t} px={112} y={300} centre={540} couleur={ENCRE} poids={800} mots={[{m: 'Fini', t: 13.3, it: true}, {m: 'le', t: 13.9, it: true}]} op={1 - cl((t - 14.15) / 0.1)} />
      {/* « bricolage. » révélé par un masque gauche → droite (comme « guesswork. ») */}
      <div style={{position: 'absolute', left: 330, top: 300, fontFamily: I, fontWeight: 800, fontStyle: 'italic', fontSize: 120, letterSpacing: '-0.04em', color: ENCRE,
        clipPath: `inset(0 ${(1 - eo(cl((t - 14.18) / 0.26))) * 100}% 0 0)`}}>bricolage.</div>
    </AbsoluteFill>
  );
};

// =============== PLANS 15–16 : noir, lignes de tableau, « Ce n'est pas de la théorie. » (15,0 – 17,8) ===============
const LIGNE = ['Exemple SA', 'Devis 0412', 'Accepté', 'Relance auto'];
const LigneTab: React.FC<{clair: number}> = ({clair}) => (
  <div style={{width: 900, height: 118, borderRadius: 8, background: `rgb(${L(120, 250, clair)},${L(120, 250, clair)},${L(128, 252, clair)})`, display: 'flex', alignItems: 'center',
    padding: '0 28px', gap: 22, boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>
    {['Client', 'Document', 'Statut', 'Suivi'].map((h, i) => (
      <div key={i} style={{flex: 1}}>
        <div style={{fontFamily: I, fontWeight: 600, fontSize: 22, color: '#55545E'}}>{h} ⇅</div>
        <div style={{fontFamily: I, fontWeight: 500, fontSize: 26, color: i === 2 ? V : '#1E1E24', marginTop: 4}}>{LIGNE[i]}</div>
      </div>
    ))}
  </div>
);
const P1516: React.FC<{t: number}> = ({t}) => {
  const monte = eio(cl((t - 15.15) / 0.75));
  const plonge = 1 + 0.45 * eio(cl((t - 15.85) / 0.8)) + 0.7 * ei(cl((t - 16.6) / 0.5));
  const etire = ei(cl((t - 16.95) / 0.6));
  const flash = cl(1 - Math.abs(t - 17.7) / 0.06);
  return (
    <AbsoluteFill>
      <FondNoir t={t} />
      <Flou id="p15" sx={etire * 50}>
        <div style={{position: 'absolute', left: 540, top: L(1050, 860, monte), transform: `scale(${plonge}) scaleX(${1 + etire * 2.2})`}}>
          {[-3, -2, -1, 0, 1, 2, 3].map((r) => {
            const k = cl((t - 15.05 - Math.abs(r) * 0.06) / 0.3);
            return <div key={r} style={{position: 'absolute', left: -450, top: r * 150 - 59, opacity: eo(k) * (1 - Math.abs(r) * 0.12),
              transform: `perspective(1400px) rotateX(${-r * 9}deg) scale(${1 - Math.abs(r) * 0.06})`, filter: `blur(${Math.abs(r) * 1.4}px)`}}>
              <LigneTab clair={1 - Math.abs(r) * 0.33} /></div>;
          })}
        </div>
      </Flou>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${L(-180, -560, monte) - 60 * cl((t - 15.9) / 1)}px)`}}>
        <Mots t={t} px={74} y={820} couleur="#F4F4F6" depart="#8E8D98" mots={[{m: 'Ce', t: 15.2}, {m: "n'est", t: 15.3}, {m: 'pas', t: 15.42, it: true}, {m: 'de', t: 15.5, it: true}, {m: 'la', t: 15.56, it: true}, {m: 'théorie.', t: 15.62, it: true}]}
          op={1 - etire} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 30, color: '#6E6D78', opacity: cl((t - 15.6) / 0.3) * (1 - etire)}}>Données d'exemple</div>
      <Mots t={t} px={70} y={1010} couleur="#E8E6FF" mots={[{m: "C'est", t: 17.05, it: true}, {m: 'ce', t: 17.12, it: true}, {m: 'qui', t: 17.18, it: true}, {m: 'arrive', t: 17.24, it: true}, {m: 'quand', t: 17.32, it: true}]}
        op={1 - cl((t - 17.62) / 0.1)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 920, height: 80, background: '#FFFFFF', opacity: flash, filter: 'blur(10px)'}} />
    </AbsoluteFill>
  );
};

// =============== PLAN 17 : « Rien n'est laissé au hasard. » géant tapé → petit (17,8 – 19,42) ===============
const P17: React.FC<{t: number}> = ({t}) => {
  const txt = "Rien n'est laissé au hasard.";
  const px = 300;
  const nAt = (u: number) => Math.round(cl((u - 17.86) * 22, 0, txt.length));
  const etat = (u: number) => {
    const n = nAt(u);
    const k = eio(cl((u - 18.42) / 0.36));
    const s = L(1, 0.24, k);
    const wT = larg(txt.slice(0, Math.max(1, n)), px, 700, -0.05);
    const wF = larg(txt, px, 700, -0.05);
    const gros = 0.86 * W - wT;                                  // curseur à droite, le texte défile à gauche en se tapant
    const petit = W / 2 - (wF * 0.24) / 2;
    return {n, s, x: L(gros, petit, k)};
  };
  const e = etat(t);
  const vx = Math.abs(e.x - etat(t - 1 / FPS).x);
  return (
    <AbsoluteFill>
      <FondNoir t={t} />
      <Flou id="p17" sx={vx * 0.5}>
        <div style={{position: 'absolute', left: e.x, top: 960 - (px * e.s) * 0.6, transform: `scale(${e.s})`, transformOrigin: '0 0', whiteSpace: 'nowrap',
          fontFamily: I, fontWeight: 700, fontSize: px, letterSpacing: '-0.05em', color: '#F7F7FA', textShadow: '0 0 40px rgba(140,128,255,.35)'}}>
          {txt.slice(0, e.n)}<Curseur t={t} h={px} c="#F7F7FA" force={e.n < txt.length} />
        </div>
      </Flou>
    </AbsoluteFill>
  );
};

// =============== PLAN 18 : éclair → pilule « ELZAK SUR MESURE » (19,42 – 21,0) ===============
const P18: React.FC<{t: number}> = ({t}) => {
  const k = eo5((t - 19.5) / 0.45);
  return (
    <AbsoluteFill>
      <FondClair t={t} />
      <AbsoluteFill style={{background: '#C9C7D2', opacity: 1 - cl((t - 19.42) / 0.1)}} />
      <div style={{position: 'absolute', left: W / 2 + 30 * cl((t - 19.9) / 1.1), top: 880, transform: `translate(-50%,-50%) scale(${L(0.85, 1, k)})`,
        filter: k < 0.97 ? `blur(${(1 - k) * 18}px)` : 'none', opacity: cl((t - 19.48) / 0.12) * (1 - cl((t - 20.85) / 0.15))}}>
        <div style={{height: 170, borderRadius: 85, padding: '0 64px', display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap',
          boxShadow: '0 0 60px rgba(255,255,255,.9), 0 20px 50px rgba(70,56,190,.18)'}}>
          <span style={{fontFamily: I, fontWeight: 800, fontSize: 62, color: 'rgba(91,75,240,.28)', letterSpacing: '0.02em'}}>ELZAK</span>
          <span style={{fontFamily: I, fontWeight: 800, fontSize: 62, color: V, letterSpacing: '0.02em'}}>SUR MESURE</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =============== PLANS 19–21 : mot par mot, phrase tapée, appel à l'action (21,0 – 26,4) ===============
const P1921: React.FC<{t: number}> = ({t}) => {
  const txt = 'On construit le tien.';
  const n = Math.round(cl((t - 22.82) * 22, 0, txt.length));
  const px = 82;
  const w = larg(txt.slice(0, n), px, 500, -0.04);
  const monte = eio(cl((t - 24.4) / 0.5));
  const kc = cl((t - 24.55) / 0.3), kd = cl((t - 24.65) / 0.3), ki = cl((t - 25.0) / 0.35);
  return (
    <AbsoluteFill>
      <FondClair t={t} />
      {t < 22.7 && <Mots t={t} px={62} y={846} couleur={ENCRE} depart="#B4AEE0" op={1 - cl((t - 22.55) / 0.1)}
        mots={[{m: 'On', t: 21.1}, {m: 'ne', t: 21.28}, {m: 'vend', t: 21.44}, {m: 'pas', t: 21.6}, {m: 'de', t: 21.74}, {m: 'logiciel', t: 21.86}, {m: 'tout', t: 22.02}, {m: 'fait.', t: 22.14}]} />}
      {t >= 22.7 && <div style={{position: 'absolute', left: W / 2 - w / 2, top: L(840, 560, monte), whiteSpace: 'nowrap', fontFamily: I, fontWeight: 500, fontSize: px,
        letterSpacing: '-0.04em', color: ENCRE}}>{txt.slice(0, n)}<Curseur t={t} h={px} c={V} force={n > 0 && n < txt.length} /></div>}
      {/* appel à l'action */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: I, fontWeight: 600, fontSize: 130, letterSpacing: '-0.05em', color: ENCRE,
        opacity: eo(kc), transform: `translateY(${(1 - eo(kc)) * 20}px)`, filter: kc < 1 ? `blur(${(1 - eo(kc)) * 12}px)` : 'none'}}>Commente</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 890, textAlign: 'center', fontFamily: I, fontWeight: 800, fontSize: 290, letterSpacing: '-0.05em', color: V,
        opacity: eo(kd), transform: `scale(${L(0.9, 1, eo5(kd)) + 0.02 * cl((t - 25) / 1.4)})`, filter: kd < 1 ? `blur(${(1 - eo(kd)) * 16}px)` : 'none'}}>DEVIS</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 56, color: '#3A3946', opacity: eo(ki), lineHeight: 1.4}}>
        elzak.ch<br /><span style={{color: '#6B6A73', fontSize: 46}}>Sion, Valais</span></div>
    </AbsoluteFill>
  );
};

const Film: React.FC<{son: boolean}> = ({son}) => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    const f = new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'});
    f.load().then((x) => { document.fonts.add(x); setPret(true); continueRender(poignee); });
  }, [poignee]);
  const t = useCurrentFrame() / FPS;
  if (!pret) return <AbsoluteFill style={{background: '#FBFAFF'}} />;
  const clair = t < 3.6 || (t >= 8.28 && t < 15.0) || t >= 19.42;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#050507'}}>
      {son && <Audio src={staticFile('arpit-elzak/mix.wav')} />}
      {t < 3.6 && <><FondClair t={t} />{t < 1.42 && <P2 t={t} />}{t >= 1.3 && t < 2.1 && <P3 t={t} />}{t >= 1.8 && <P4 t={t} />}</>}
      {t >= 3.6 && t < 8.13 && <><FondNoir t={t} /><P58 t={t} /></>}
      {t >= 8.13 && t < 9.1 && <P910 t={t} />}
      {t >= 9.1 && t < 15.0 && <><FondClair t={t} />{t < 10.8 && <P11 t={t} />}{t >= 10.55 && t < 13.35 && <P12 t={t} />}{t >= 13.12 && <P13 t={t} />}</>}
      {t >= 15.0 && t < 17.8 && <P1516 t={t} />}
      {t >= 17.8 && t < 19.42 && <P17 t={t} />}
      {t >= 19.42 && t < 21.0 && <P18 t={t} />}
      {t >= 21.0 && <P1921 t={t} />}
      {/* grain léger */}
      <AbsoluteFill style={{opacity: clair ? 0.03 : 0.05, backgroundImage: `radial-gradient(${clair ? 'rgba(0,0,0,.9)' : 'rgba(255,255,255,.9)'} 0.6px, transparent 0.7px)`, backgroundSize: '3px 3px', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
export const FilmArpitElzak: React.FC = () => <Film son />;
export const FilmArpitElzakMuet: React.FC = () => <Film son={false} />;

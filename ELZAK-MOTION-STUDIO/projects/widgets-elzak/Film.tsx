// « widgets-elzak » — reconstruction mesurée d'une vidéo de lancement de widgets (référence carrée 960x960, vraie capture 60 i/s,
// 643 images = 10,72 s), refaite en plein écran 9:16 1080x1920, 60 i/s, mêmes images.
// Toutes les positions / tailles / rotations / couleurs de fond viennent des mesures image par image (mesures/*.py → donnees.ts) :
// texte d'ouverture, nuage de 8 widgets (échelle + rotation d'ensemble ajustées, erreur < 1–6 px), logo, mot, pilule, point,
// particules, coins du widget principal (quads → homographie CSS), fondu du fond, taches de couleur, texte final, compteurs.
// 9:16 : même champ horizontal (K = 1080/960) ; le nuage est complété au-dessus et en dessous (mêmes mouvements mesurés) ;
// le fond (dégradé, taches) est étiré verticalement.
// Contenu ELZAK : textes d'elzak.ch, données d'interface marquées « exemple », aucun prix, aucun logo ni interface d'un tiers.
// Carte : vrai fond OpenStreetMap (© OpenStreetMap contributors, ODbL, via Overture Maps) centré sur Sion.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import * as D from './donnees';

export const FILM_WE = {w: 1080, h: 1920, fps: 60, duree: 643};

const H = 'Hanken WE', I = 'Inter WE';
const V = '#5B4BF0', LAV = '#8C80FF';
const C1 = '#7B6CFF', C2 = '#A99FFF', C3 = '#D9D4FF'; // 3 anneaux / compteurs : famille du violet ELZAK (un seul accent)
const K = 1080 / 960;
const X = (x: number) => 540 + (x - 480) * K;
const Y = (y: number) => 960 + (y - 480) * K;

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const ss = (k: number) => {k = cl(k); return k * k * (3 - 2 * k);};
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);

// lecture d'un tableau mesuré (une ligne par image depuis `debut`), interpolé entre deux images
const lit = (a: any[], debut: number, r: number, j?: number): number | null => {
  const t = cl(r - debut, 0, a.length - 1), i = Math.floor(t), f = t - i;
  const g = (k: number) => {const v = a[Math.min(a.length - 1, k)]; return j === undefined ? v : v == null ? null : v[j];};
  const p = g(i), q = g(i + 1);
  if (p == null) return q;
  if (q == null || f === 0) return p;
  return L(p, q, f);
};
const dans = (a: any[], debut: number, r: number) => r >= debut && r <= debut + a.length - 1;

// ---------- éléments communs ----------
const RobotTraits: React.FC<{coul: string; antenne?: number; ep?: number}> = ({coul, antenne = 1, ep = 1}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    {antenne > 0.02 && <>
      <path d={`M32 17V${L(17, 6, antenne)}`} stroke={coul} strokeWidth={2.6 * ep} strokeLinecap="round" />
      <circle cx="32" cy={L(15, 4, antenne)} r={3.1 * Math.max(0.3, antenne)} fill={coul} opacity={cl(antenne * 3)} />
    </>}
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1 * ep} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1 * ep} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);
const Robot: React.FC<{t: number; coul: string}> = ({t, coul}) => (
  <svg width={t} height={t} viewBox="0 0 64 64" style={{display: 'block', overflow: 'visible'}}><RobotTraits coul={coul} /></svg>
);
type IcN = 'mail' | 'check' | 'agenda' | 'site' | 'crm' | 'auto' | 'ia' | 'msg' | 'cloche' | 'relance' | 'tel' | 'doc';
const Ic: React.FC<{n: IcN; t: number; c?: string; e?: number}> = ({n, t, c = '#FFFFFF', e = 2}) => {
  const p = {stroke: c, strokeWidth: e, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const d: Record<IcN, React.ReactNode> = {
    mail: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" {...p} /><path d="M4 7l8 6 8-6" {...p} /></>,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...p} />,
    agenda: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" {...p} /><path d="M3.5 10h17M8 3v4M16 3v4" {...p} /></>,
    site: <><rect x="3" y="5" width="18" height="14" rx="2.5" {...p} /><path d="M3 9h18M6 7h.01M8.5 7h.01" {...p} /></>,
    crm: <><circle cx="9" cy="9" r="3.2" {...p} /><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5M15.5 6.5a3 3 0 010 5.5M17.5 14.5c1.6.7 2.6 2.3 3 4.5" {...p} /></>,
    auto: <><path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20v-4.5h4.5" {...p} /></>,
    ia: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" {...p} /><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" {...p} /></>,
    msg: <path d="M4 5.5h16v10H9l-5 4z" {...p} />,
    cloche: <><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z" {...p} /><path d="M10 20.5a2 2 0 004 0" {...p} /></>,
    relance: <><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" {...p} /><path d="M12 8v4.5l3 2" {...p} /></>,
    tel: <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16.5 16.5 0 014.5 5.5a2 2 0 012-2z" {...p} />,
    doc: <><path d="M6 3h8l4 4v14H6z" {...p} /><path d="M14 3v4h4M9 12h6M9 16h6" {...p} /></>,
  };
  return <svg width={t} height={t} viewBox="0 0 24 24" style={{display: 'block'}}>{d[n]}</svg>;
};
const Exemple: React.FC<{s?: number; c?: string}> = ({s = 13, c = 'rgba(255,255,255,0.42)'}) => (
  <span style={{fontFamily: I, fontSize: s, fontWeight: 500, color: c, letterSpacing: '0.02em'}}>exemple</span>
);
const FOND_W = 'linear-gradient(180deg,#2F2F31 0%,#1C1C1E 100%)';

// ---------- widgets du nuage (dessinés en 200 x 200, mis à l'échelle) ----------
const Tuile: React.FC<{children: React.ReactNode; fond?: string}> = ({children, fond = FOND_W}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 42, background: fond, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,0.18)'}}>{children}</div>
);
const Txt: React.FC<{x: number; y: number; s: number; c?: string; w?: number; f?: string; children: React.ReactNode; ls?: string; al?: 'left' | 'center' | 'right'; lw?: number}> =
  ({x, y, s, c = '#FFFFFF', w = 600, f = I, children, ls, al = 'left', lw}) => (
    <div style={{position: 'absolute', left: x, top: y, width: lw, fontFamily: f, fontSize: s, fontWeight: w, color: c, lineHeight: 1.1, whiteSpace: 'nowrap', letterSpacing: ls, textAlign: al}}>{children}</div>
  );

const WHorloge: React.FC<{r: number}> = ({r}) => {
  const m = 10 * 60 + 9 + r / 60; // aiguilles qui avancent (heure générique)
  const ah = ((m / 60) % 12) * 30, am = (m % 60) * 6, as = (r / 60) * 360 * 0.25;
  return (
    <Tuile><svg width={200} height={200} viewBox="0 0 200 200">
      {Array.from({length: 60}).map((_, i) => {const a = (i * 6 * Math.PI) / 180, l = i % 5 === 0 ? 12 : 5;
        return <line key={i} x1={100 + Math.sin(a) * 84} y1={100 - Math.cos(a) * 84} x2={100 + Math.sin(a) * (84 - l)} y2={100 - Math.cos(a) * (84 - l)} stroke={i % 5 === 0 ? '#FFF' : '#8A8A8E'} strokeWidth={i % 5 === 0 ? 3 : 1.4} />;})}
      {[12, 3, 6, 9].map((h, i) => <text key={h} x={100 + [0, 58, 0, -58][i]} y={100 + [-50, 8, 66, 8][i]} textAnchor="middle" fontFamily={I} fontWeight={600} fontSize={20} fill="#FFF">{h}</text>)}
      <text x={100} y={136} textAnchor="middle" fontFamily={I} fontWeight={700} fontSize={13} fill="#8A8A8E" letterSpacing="1.5">SION</text>
      <line x1={100} y1={100} x2={100 + Math.sin((ah * Math.PI) / 180) * 42} y2={100 - Math.cos((ah * Math.PI) / 180) * 42} stroke="#FFF" strokeWidth={6} strokeLinecap="round" />
      <line x1={100} y1={100} x2={100 + Math.sin((am * Math.PI) / 180) * 64} y2={100 - Math.cos((am * Math.PI) / 180) * 64} stroke="#FFF" strokeWidth={4.5} strokeLinecap="round" />
      <line x1={100 - Math.sin((as * Math.PI) / 180) * 14} y1={100 + Math.cos((as * Math.PI) / 180) * 14} x2={100 + Math.sin((as * Math.PI) / 180) * 74} y2={100 - Math.cos((as * Math.PI) / 180) * 74} stroke={LAV} strokeWidth={2} strokeLinecap="round" />
      <circle cx={100} cy={100} r={5} fill={LAV} /><circle cx={100} cy={100} r={2} fill="#1C1C1E" />
    </svg></Tuile>
  );
};
const WCalendrier: React.FC = () => {
  // décembre 2026 : le 1er est un mardi ; aujourd'hui = lundi 21
  const cases: (number | null)[] = [null, ...Array.from({length: 31}, (_, i) => i + 1)];
  return (
    <Tuile>
      <Txt x={20} y={16} s={15} c={LAV} w={700} ls="0.08em">DÉCEMBRE</Txt>
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => <Txt key={i} x={18 + i * 24.5} y={44} s={12} c="#8A8A8E" w={600} lw={20} al="center">{j}</Txt>)}
      {cases.map((n, i) => n === null ? null : (
        <div key={i} style={{position: 'absolute', left: 18 + (i % 7) * 24.5, top: 64 + Math.floor(i / 7) * 25, width: 20, height: 20, borderRadius: 10,
          background: n === 21 ? V : 'transparent', fontFamily: I, fontSize: 12.5, fontWeight: 600, color: i % 7 >= 5 ? '#8A8A8E' : '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      ))}
    </Tuile>
  );
};
const WClient: React.FC = () => (
  <Tuile fond="linear-gradient(160deg,#3A3550 0%,#1F1D2B 100%)">
    <div style={{position: 'absolute', left: 54, top: 22, width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(160deg,#A99FFF,#5B4BF0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: H, fontWeight: 700, fontSize: 38, color: '#FFF'}}>MK</div>
    <Txt x={0} y={124} s={17} w={700} lw={200} al="center">Nouveau client</Txt>
    <Txt x={0} y={146} s={13} c="rgba(255,255,255,0.6)" w={500} lw={200} al="center">M. Keller · exemple</Txt>
    <div style={{position: 'absolute', left: 14, top: 14, width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n="tel" t={16} /></div>
    <div style={{position: 'absolute', right: 14, top: 14, width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n="msg" t={16} /></div>
  </Tuile>
);
const Anneau: React.FC<{cx: number; cy: number; rr: number; e: number; p: number; c: string}> = ({cx, cy, rr, e, p, c}) => {
  const per = 2 * Math.PI * rr;
  return <>
    <circle cx={cx} cy={cy} r={rr} stroke={c} strokeOpacity={0.22} strokeWidth={e} fill="none" />
    <circle cx={cx} cy={cy} r={rr} stroke={c} strokeWidth={e} fill="none" strokeLinecap="round" strokeDasharray={`${per * cl(p, 0.001, 1)} ${per}`} transform={`rotate(-90 ${cx} ${cy})`} />
  </>;
};
const WTaches: React.FC = () => (
  <Tuile>
    <svg width={200} height={200} style={{position: 'absolute'}}><Anneau cx={46} cy={46} rr={22} e={7} p={1} c={C1} /></svg>
    <div style={{position: 'absolute', left: 37, top: 37}}><Ic n="check" t={18} c={C1} e={3} /></div>
    <Txt x={20} y={102} s={44} w={600} f={H}>100 %</Txt>
    <Txt x={20} y={152} s={14} c="rgba(255,255,255,0.62)" w={500}>Tâches faites</Txt>
    <div style={{position: 'absolute', left: 20, top: 172}}><Exemple s={11} /></div>
  </Tuile>
);
const WCarte: React.FC = () => (
  <Tuile fond="#DDE3D7">
    <Img src={staticFile('widgets-elzak/carte-sion.jpg')} style={{position: 'absolute', left: -20, top: -20, width: 240, height: 240}} />
    <div style={{position: 'absolute', left: 100 - 13, top: 100 - 13, width: 26, height: 26, borderRadius: 13, background: V, border: '4px solid #FFF', boxShadow: '0 3px 8px rgba(0,0,0,0.3)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: 'linear-gradient(180deg,rgba(28,28,30,0),rgba(28,28,30,0.85))'}} />
    <Txt x={16} y={160} s={15} w={700}>Sion, Valais</Txt>
    <Txt x={16} y={180} s={8} c="rgba(255,255,255,0.7)" w={500}>© OpenStreetMap</Txt>
  </Tuile>
);
const WFacture: React.FC = () => (
  <Tuile>
    <Txt x={20} y={20} s={13} c="rgba(255,255,255,0.55)" w={600}>Facture n° 0412</Txt>
    <Txt x={20} y={42} s={30} w={700} f={H}>Payée</Txt>
    <Txt x={20} y={80} s={12} c="rgba(255,255,255,0.45)" w={500}>Relance automatique</Txt>
    <div style={{position: 'absolute', left: 20, top: 128, width: 46, height: 46, borderRadius: 23, background: V, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n="check" t={26} e={3} /></div>
    <div style={{position: 'absolute', right: 18, bottom: 16}}><Exemple s={11} /></div>
  </Tuile>
);
const WAgent: React.FC = () => (
  <Tuile fond="linear-gradient(160deg,#2A2550 0%,#17152A 100%)">
    <div style={{position: 'absolute', left: 18, top: 18}}><Robot t={58} coul={C2} /></div>
    <Txt x={20} y={124} s={17} w={700}>Super Agent</Txt>
    <div style={{position: 'absolute', left: 20, top: 152, display: 'flex', alignItems: 'center', gap: 6}}>
      <div style={{width: 9, height: 9, borderRadius: 5, background: C1}} /><span style={{fontFamily: I, fontSize: 12.5, fontWeight: 600, color: C2}}>Lancer la tâche</span>
    </div>
  </Tuile>
);
const WDemandes: React.FC = () => {
  const b = [0.45, 0.7, 0.55, 0.9, 0.62, 0.38, 0.8];
  return (
    <Tuile>
      <Txt x={18} y={18} s={14} w={700}>Demandes</Txt>
      <Txt x={18} y={38} s={11.5} c="rgba(255,255,255,0.5)" w={500}>cette semaine · exemple</Txt>
      {b.map((h, i) => <div key={i} style={{position: 'absolute', left: 22 + i * 23, top: 168 - h * 92, width: 13, height: h * 92, borderRadius: 7, background: i === 3 ? C1 : 'rgba(169,159,255,0.45)'}} />)}
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => <Txt key={i} x={20 + i * 23} y={174} s={10} c="#8A8A8E" w={600} lw={17} al="center">{j}</Txt>)}
    </Tuile>
  );
};
const WInfo: React.FC<{ic: IcN; t: string; s: string; ex?: boolean}> = ({ic, t, s, ex = true}) => (
  <Tuile>
    <div style={{position: 'absolute', left: 20, top: 20, width: 52, height: 52, borderRadius: 16, background: 'rgba(123,108,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n={ic} t={28} c={C2} e={2.2} /></div>
    <Txt x={20} y={112} s={19} w={700}>{t}</Txt>
    <Txt x={20} y={140} s={13.5} c="rgba(255,255,255,0.6)" w={500}>{s}</Txt>
    {ex && <div style={{position: 'absolute', left: 20, top: 168}}><Exemple s={11} /></div>}
  </Tuile>
);

// 8 widgets mesurés (positions à l'image 50) + compléments 9:16 au-dessus / en dessous (positions dans le repère de la réf.)
type WDef = {x: number; y: number; t: number; el: (r: number) => React.ReactNode};
const NUAGE_W: WDef[] = [
  {x: D.NUAGE_REF[0][0], y: D.NUAGE_REF[0][1], t: D.NUAGE_REF[0][2], el: (r) => <WHorloge r={r} />},
  {x: D.NUAGE_REF[1][0], y: D.NUAGE_REF[1][1], t: D.NUAGE_REF[1][2], el: () => <WCalendrier />},
  {x: D.NUAGE_REF[2][0], y: D.NUAGE_REF[2][1], t: D.NUAGE_REF[2][2], el: () => <WClient />},
  {x: D.NUAGE_REF[3][0], y: D.NUAGE_REF[3][1], t: D.NUAGE_REF[3][2], el: () => <WTaches />},
  {x: D.NUAGE_REF[4][0], y: D.NUAGE_REF[4][1], t: D.NUAGE_REF[4][2], el: () => <WCarte />},
  {x: D.NUAGE_REF[5][0], y: D.NUAGE_REF[5][1], t: D.NUAGE_REF[5][2], el: () => <WFacture />},
  {x: D.NUAGE_REF[6][0], y: D.NUAGE_REF[6][1], t: D.NUAGE_REF[6][2], el: () => <WAgent />},
  {x: D.NUAGE_REF[7][0], y: D.NUAGE_REF[7][1], t: D.NUAGE_REF[7][2], el: () => <WDemandes />},
  {x: 170, y: -90, t: 200, el: () => <WInfo ic="doc" t="Devis n° 0413" s="Envoyé" />},
  {x: 470, y: -150, t: 200, el: () => <WInfo ic="agenda" t="Planning" s="Mardi · 14:30" />},
  {x: 790, y: -70, t: 200, el: () => <WInfo ic="site" t="Site web" s="En ligne" ex={false} />},
  {x: 640, y: -340, t: 200, el: () => <WInfo ic="msg" t="Messages" s="3 nouveaux" />},
  {x: 250, y: -320, t: 200, el: () => <WInfo ic="cloche" t="Rappel" s="Demain · 9:00" />},
  {x: 170, y: 1010, t: 200, el: () => <WInfo ic="crm" t="CRM" s="Fiche client à jour" />},
  {x: 560, y: 1030, t: 200, el: () => <WInfo ic="relance" t="Relance" s="Envoyée toute seule" />},
  {x: 860, y: 900, t: 200, el: () => <WInfo ic="auto" t="Automatisation" s="Active" />},
  {x: 350, y: 1260, t: 200, el: () => <WInfo ic="ia" t="Agent IA" s="Prêt" ex={false} />},
  {x: 760, y: 1250, t: 200, el: () => <WInfo ic="mail" t="E-mail" s="Réponse préparée" />},
];

const Nuage: React.FC<{r: number}> = ({r}) => {
  if (r < D.NUAGE_DEBUT || r > 140) return null;
  const s = lit(D.NUAGE, D.NUAGE_DEBUT, r, 0)!, th = (lit(D.NUAGE, D.NUAGE_DEBUT, r, 1)! * Math.PI) / 180;
  const tx = lit(D.NUAGE, D.NUAGE_DEBUT, r, 2)!, ty = lit(D.NUAGE, D.NUAGE_DEBUT, r, 3)!;
  const c = Math.cos(th), sn = Math.sin(th);
  return <>{NUAGE_W.map((w, i) => {
    const dx = w.x - 480, dy = w.y - 480;
    const px = 480 + s * (c * dx - sn * dy) + tx, py = 480 + s * (sn * dx + c * dy) + ty;
    const t = w.t * s * K, ox = X(px), oy = Y(py);
    if (ox + t / 2 < -40 || ox - t / 2 > 1120 || oy + t / 2 < -40 || oy - t / 2 > 1960) return null;
    return <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 200, height: 200, transformOrigin: '0 0', transform: `translate(${ox - t / 2}px,${oy - t / 2}px) scale(${t / 200})`}}>{w.el(r)}</div>;
  })}</>;
};

// ---------- texte d'ouverture, logo, mot, pilule, point ----------
const FS_INTRO = 101; // px réf. (boîte capitale→jambage mesurée 95 px)
const Intro: React.FC<{r: number}> = ({r}) => {
  if (r > 23.5) return null;
  const top = lit(D.INTRO, 0, r, 2)!, g = lit(D.INTRO, 0, r, 4)!;
  const fs = FS_INTRO * K, base = Y(top) + 0.72 * fs;
  const gg = Math.round(cl(g, 0, 255));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <text x={540} y={base} textAnchor="middle" fontFamily={H} fontWeight={700} fontSize={fs} letterSpacing={-0.01 * fs} fill={`rgb(${gg},${gg},${gg})`}>Découvre</text>
    </svg>
  );
};

const Logo: React.FC<{r: number}> = ({r}) => {
  if (r < 26 || r >= 143) return null;
  const x = lit(D.LOGO, D.LOGO_DEBUT, r, 0)!, y = lit(D.LOGO, D.LOGO_DEBUT, r, 1)!, w = lit(D.LOGO, D.LOGO_DEBUT, r, 2)!, h = lit(D.LOGO, D.LOGO_DEBUT, r, 3)!;
  // apparition mesurée : blanc → noir de 26 à 33
  const k = eo((r - 26) / 7), g = Math.round(L(244, 17, k));
  const coul = `rgb(${g},${g},${g})`;
  // la feuille du logo de la réf. rejoint le corps (112–120) → chez nous l'antenne rentre dans la tête
  const ant = 1 - ss((r - 111) / 9);
  // corps = boîte mesurée (bas ancré) ; 136–142 le logo rétrécit et devient un disque
  const bas = y + h, cx = x + w / 2 - (27.5 * (w * 1.22) / 55 - w / 2); // le robot (plus large que le corps mesuré) garde le bord droit mesuré : le mot sort au même endroit
  const disque = ss((r - 137) / 5);
  const u = (w * 1.22) / 55; // le robot (oreilles comprises) a la largeur du corps mesuré
  const top = bas - 61 * u;
  return (
    <div style={{position: 'absolute', left: 0, top: 0}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g opacity={1 - disque} transform={`translate(${X(cx - 32 * u)} ${Y(top)}) scale(${u * K})`}><RobotTraits coul={coul} antenne={ant} ep={1.45} /></g>
        {disque > 0 && <circle cx={X(x + w / 2)} cy={Y(bas - h / 2)} r={(Math.min(w, h) / 2) * K} fill={coul} opacity={disque} />}
      </svg>
    </div>
  );
};

const FS_MOT = 104, W_MOT = 351;
const Mot: React.FC<{r: number}> = ({r}) => {
  if (r < 75 || r >= 137) return null;
  let droite: number, g: number;
  if (r <= 121) {droite = lit(D.MOT, D.MOT_DEBUT, r, 0)!; g = lit(D.MOT, D.MOT_DEBUT, r, 1)!;}
  else {droite = L(783, lit(D.PILULE, D.PILULE_DEBUT, Math.max(128, r), 1)!, ss((r - 121) / 7)); g = r < 133 ? 20 : lit(D.PILULE, D.PILULE_DEBUT, r, 4)!;}
  const gauche = droite - W_MOT;
  const logoD = lit(D.LOGO, D.LOGO_DEBUT, r, 0)! + lit(D.LOGO, D.LOGO_DEBUT, r, 2)! + 6;
  const flou = r < 133 ? 0 : (r - 132) * 3;
  const gg = Math.round(cl(g, 0, 200));
  const fs = FS_MOT * K, base = Y(445) + 0.70 * fs * 1.08;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: flou ? `blur(${flou}px)` : undefined}}>
      <defs><clipPath id="we-masque-mot"><rect x={X(logoD)} y={0} width={1080} height={1920} /></clipPath></defs>
      <g clipPath={r < 121 ? 'url(#we-masque-mot)' : undefined}>
        <text x={X(gauche)} y={base} fontFamily={H} fontWeight={700} fontSize={fs} letterSpacing={-0.005 * fs} textLength={W_MOT * K * 0.985} lengthAdjust="spacingAndGlyphs" fill={`rgb(${gg},${gg},${gg})`}>ELZAK</text>
      </g>
    </svg>
  );
};

const Pilule: React.FC<{r: number}> = ({r}) => {
  if (r < 137 || r > 146.5) return null;
  const x0 = lit(D.PILULE, D.PILULE_DEBUT, r, 0)!, x1 = lit(D.PILULE, D.PILULE_DEBUT, r, 1)!, y0 = lit(D.PILULE, D.PILULE_DEBUT, r, 2)!, y1 = lit(D.PILULE, D.PILULE_DEBUT, r, 3)!;
  const g = lit(D.PILULE, D.PILULE_DEBUT, r, 4)!;
  const gg = Math.round(cl(g * 0.75, 0, 200));
  return <div style={{position: 'absolute', left: X(x0), top: Y(y0), width: (x1 - x0) * K, height: (y1 - y0) * K, borderRadius: 999, background: `rgb(${gg},${gg},${gg})`, filter: 'blur(1.5px)'}} />;
};

// point violet + gerbe de particules (trajectoire mesurée 143–176)
const ALEA = (i: number) => {const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s);};
const Point: React.FC<{r: number}> = ({r}) => {
  if (r < 143 || r > 180) return null;
  const rr = Math.min(r, 176);
  const x = lit(D.POINT, D.POINT_DEBUT, rr, 0)!, y = lit(D.POINT, D.POINT_DEBUT, rr, 1)!, rad = lit(D.POINT, D.POINT_DEBUT, rr, 2)!;
  const fin = 1 - ss((r - 175) / 3);
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) {
    const t0 = 145 + ALEA(i) * 27, vie = 10 + ALEA(i + 9) * 14, k = (r - t0) / vie;
    if (k < 0 || k > 1) continue;
    const px = lit(D.POINT, D.POINT_DEBUT, t0, 0)!, py = lit(D.POINT, D.POINT_DEBUT, t0, 1)!;
    const a = (ALEA(i + 3) * 1.6 - 0.35) * Math.PI, v = 1.2 + ALEA(i + 5) * 3.2, d = v * (r - t0);
    const ox = px + Math.cos(a) * d + (ALEA(i + 7) - 0.5) * 30, oy = py + Math.sin(a) * d * 0.8 + (ALEA(i + 8) - 0.5) * 30;
    const pr = (1.8 + ALEA(i + 11) * 4.5) * (1 - k * 0.6);
    parts.push(<circle key={i} cx={X(ox)} cy={Y(oy)} r={pr * K} fill={ALEA(i + 13) > 0.5 ? V : LAV} opacity={(1 - k) * 0.85} />);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {parts}
      <circle cx={X(x)} cy={Y(y)} r={rad * K} fill={V} opacity={fin} style={{filter: 'drop-shadow(0 0 10px rgba(91,75,240,0.8))'}} />
    </svg>
  );
};

// ---------- widget principal (coins mesurés → homographie) ----------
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
const quad = (r: number): P2[] | null => {
  const debut = D.QUADS_DEBUT, n = D.QUADS.length;
  if (r < debut || r > debut + n - 1) return null;
  const t = r - debut, i = Math.floor(t), f = t - i;
  const A = D.QUADS[i], B = D.QUADS[Math.min(n - 1, i + 1)];
  // pendant la rotation (485–494, −10°/image) on n'interpole pas les coins (ils changent d'ordre) : image la plus proche
  const Q = (r >= 485 && r <= 495) ? (f < 0.5 ? A : B) : null;
  return [0, 1, 2, 3].map((k) => Q ? [Q[k][0], Q[k][1]] as P2 : [L(A[k][0], B[k][0], f), L(A[k][1], B[k][1], f)] as P2);
};
const dist = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// contenu du widget (dessiné dans le repère réf. de taille w x h)
const Compteurs: React.FC<{r: number; u: number}> = ({r, u}) => {
  const p = (() => {const c = D.COMPTEUR as number[][]; if (r <= c[0][0]) return 0; for (let i = 0; i < c.length - 1; i++) if (r <= c[i + 1][0]) return L(c[i][1], c[i + 1][1], (r - c[i][0]) / (c[i + 1][0] - c[i][0])); return 1;})();
  const lignes: [number, number, string, string][] = [[38, 50, 'DEVIS', C1], [20, 30, 'RELANCES', C2], [7, 12, 'RDV', C3]];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 454, height: 454, transformOrigin: '0 0', transform: `scale(${u})`}}>
      <svg width={454} height={454} style={{position: 'absolute'}}>
        {lignes.map(([v, m, , c], i) => <Anneau key={i} cx={122} cy={112} rr={56 - i * 17} e={14} p={(v / m) * p} c={c} />)}
      </svg>
      {lignes.map(([v, m, unite, c], i) => (
        <div key={i} style={{position: 'absolute', left: 42, top: 212 + i * 68, fontFamily: H, fontWeight: 600, fontSize: 62, color: c, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
          {Math.round(v * p)}/{m}<span style={{fontSize: 30, fontWeight: 700, marginLeft: 6, letterSpacing: '0.02em'}}>{unite}</span>
        </div>
      ))}
      <div style={{position: 'absolute', right: 34, top: 40}}><Exemple s={22} /></div>
    </div>
  );
};
const Graphiques: React.FC<{o: number; r: number}> = ({o, r}) => {
  const series: [string, string][] = [['DEVIS', C1], ['RELANCES', C2], ['RDV', C3]];
  return (
    <div style={{position: 'absolute', left: 350, top: 22, width: 350, height: 300, opacity: o}}>
      {series.map(([n, c], s) => (
        <div key={s} style={{position: 'absolute', left: 0, top: s * 96, width: 350, height: 90}}>
          <div style={{fontFamily: I, fontSize: 19, fontWeight: 700, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.04em'}}>{n}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, borderTop: '2px dashed rgba(255,255,255,0.18)'}} />
          {Array.from({length: 24}).map((_, i) => {
            const v = ALEA(s * 31 + i) * (i > 6 && i < 21 ? 1 : 0.25), hh = 4 + v * 40 * ss((r - 268 - i * 0.5) / 10);
            return <div key={i} style={{position: 'absolute', left: 6 + i * 14, top: 70 - hh, width: 7, height: hh, borderRadius: 3, background: c}} />;
          })}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, top: 284, width: 350, display: 'flex', justifyContent: 'space-between', fontFamily: I, fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.45)'}}>
        <span>8 h</span><span>12 h</span><span>16 h</span><span>20 h</span>
      </div>
    </div>
  );
};
const Vague: React.FC<{texte: string; t0: number; r: number; style: React.CSSProperties}> = ({texte, t0, r, style}) => (
  <div style={{...style, whiteSpace: 'nowrap'}}>
    {texte.split('').map((ch, i) => {const k = eo((r - t0 - i * 0.55) / 9); return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.7}em)`}}>{ch === ' ' ? '\u00A0' : ch}</span>;})}
  </div>
);
const TuileRobot: React.FC<{t: number}> = ({t}) => (
  <div style={{width: t, height: t, borderRadius: t * 0.18, background: 'linear-gradient(150deg,#8C80FF 0%,#5B4BF0 55%,#3A2DC0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(0,0,0,0.35)'}}>
    <Robot t={t * 0.62} coul="#FFFFFF" />
  </div>
);
const Bouton: React.FC<{s: number}> = ({s}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: s * 0.35, padding: `${s * 0.32}px ${s * 0.7}px`, borderRadius: 999, background: 'rgba(255,255,255,0.14)', fontFamily: I, fontSize: s, fontWeight: 600, color: '#FFF'}}>
    <svg width={s * 0.7} height={s * 0.7} viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z" fill="#FFF" /></svg>Lancer
  </div>
);
const Agent: React.FC<{r: number}> = ({r}) => {
  const lignes: [IcN, string, string][] = [['crm', 'Demandes clients', 'Classées dans le CRM'], ['mail', 'Réponses', 'Préparées'], ['relance', 'Relance devis', 'Envoyée']];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 728, height: 764}}>
      <div style={{position: 'absolute', left: 36, top: 40}}><TuileRobot t={222} /></div>
      <Vague texte="Super Agent" t0={362} r={r} style={{position: 'absolute', left: 292, top: 98, fontFamily: I, fontSize: 40, fontWeight: 700, color: '#FFF'}} />
      <Vague texte="Elzak" t0={365} r={r} style={{position: 'absolute', left: 292, top: 150, fontFamily: I, fontSize: 34, fontWeight: 500, color: 'rgba(255,255,255,0.6)'}} />
      <div style={{position: 'absolute', left: 292, top: 222, opacity: eo((r - 366) / 8), transform: `translateX(${(1 - eo((r - 366) / 8)) * -30}px)`}}><Bouton s={30} /></div>
      <div style={{position: 'absolute', right: 40, top: 40}}><Robot t={52} coul={LAV} /></div>
      <Vague texte="TÂCHES RÉCENTES · EXEMPLE" t0={366} r={r} style={{position: 'absolute', left: 34, top: 338, fontFamily: I, fontSize: 25, fontWeight: 700, color: LAV, letterSpacing: '0.05em'}} />
      {lignes.map(([ic, t, s], i) => (
        <div key={i} style={{position: 'absolute', left: 34, top: 398 + i * 120, width: 660, height: 108}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 104, height: 104, borderRadius: 22, background: 'rgba(123,108,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: eo((r - 370 - i * 6) / 8)}}><Ic n={ic} t={52} c={C2} e={2.2} /></div>
          <Vague texte={t} t0={372 + i * 6} r={r} style={{position: 'absolute', left: 128, top: 14, fontFamily: I, fontSize: 36, fontWeight: 600, color: '#FFF'}} />
          <Vague texte={s} t0={374 + i * 6} r={r} style={{position: 'absolute', left: 128, top: 60, fontFamily: I, fontSize: 30, fontWeight: 500, color: 'rgba(255,255,255,0.55)'}} />
          <div style={{position: 'absolute', right: 0, top: 30, width: 46, height: 46, borderRadius: 23, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: eo((r - 374 - i * 6) / 8)}}>
            <svg width={18} height={18} viewBox="0 0 10 10"><path d="M2.5 1l6 4-6 4z" fill="#FFF" /></svg>
          </div>
        </div>
      ))}
    </div>
  );
};
const Petit: React.FC<{r: number}> = ({r}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 457, height: 457}}>
    <div style={{position: 'absolute', left: 48, top: 54}}><TuileRobot t={141} /></div>
    <div style={{position: 'absolute', right: 52, top: 56}}><Robot t={50} coul={LAV} /></div>
    <Vague texte="Super Agent" t0={493} r={r} style={{position: 'absolute', left: 48, top: 226, fontFamily: I, fontSize: 38, fontWeight: 700, color: '#FFF'}} />
    <Vague texte="Elzak" t0={496} r={r} style={{position: 'absolute', left: 48, top: 276, fontFamily: I, fontSize: 32, fontWeight: 500, color: 'rgba(255,255,255,0.6)'}} />
    <div style={{position: 'absolute', left: 48, top: 340, opacity: eo((r - 495) / 9), transform: `translateX(${(1 - eo((r - 495) / 9)) * -40}px)`}}><Bouton s={32} /></div>
  </div>
);

const Principal: React.FC<{r: number}> = ({r}) => {
  let q = quad(r);
  if (!q && r > 553 && r < 562) {
    // après la dernière mesure : il continue de rétrécir (accélération mesurée 537–553) jusqu'à disparaître
    const Q = D.QUADS[D.QUADS.length - 1], k = cl((r - 553) / 7), s = 1 - k * k;
    q = Q.slice(0, 4).map((p: number[]) => [480 + (p[0] - 480) * s, 481 + (p[1] - 481) * s] as P2);
  }
  if (!q) return null;
  const qo = q.map(([x, y]) => [X(x), Y(y)] as P2);
  let w = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2, h = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2;
  if (r >= 446 && r <= 484) {w = 728; h = 764;}
  if (w < 4 || h < 4) return null;
  const rayon = Math.min(0.137 * Math.min(w, h), 62);
  // phases de contenu (instants mesurés)
  const oActivite = 1 - ss((r - 352) / 10);
  const oGraph = ss((w - 520) / 180) * (1 - ss((r - 352) / 10));
  const oAgent = ss((r - 362) / 8) * (1 - ss((r - 486) / 4));
  const oPetit = ss((r - 491.5) / 4);
  const u = r < 352 ? Math.min(h, w) / 454 : 337 / 454;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: homographie(qo, w, h)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: rayon, background: 'linear-gradient(180deg,#2E2E30 0%,#1B1B1D 100%)', boxShadow: '0 30px 70px rgba(20,10,60,0.22), 0 6px 18px rgba(0,0,0,0.18)', overflow: 'hidden'}}>
        {oActivite > 0 && r < 362 && <div style={{position: 'absolute', inset: 0, opacity: oActivite}}><Compteurs r={r} u={u} /></div>}
        {oGraph > 0.01 && <Graphiques o={oGraph} r={r} />}
        {oAgent > 0.01 && <div style={{position: 'absolute', left: 0, top: 0, opacity: oAgent}}><Agent r={r} /></div>}
        {oPetit > 0 && <div style={{position: 'absolute', left: 0, top: 0, opacity: oPetit, transformOrigin: '0 0', transform: `scale(${w / 457})`}}><Petit r={r} /></div>}
      </div>
    </div>
  );
};

// ---------- fond : gris clair, dégradé du bas (0–128), taches mesurées (262–545), fondu au noir (540–562) ----------
const COUL_TACHE = ['198,189,255', '123,108,255', '91,75,240', '169,159,255']; // vert, bleu, rouge, rose de la réf. → famille violette
const Taches: React.FC<{r: number}> = ({r}) => {
  if (r < D.TACHES_DEBUT || r > D.TACHES_DEBUT + D.TACHES.length - 1) return null;
  const i0 = Math.round(r - D.TACHES_DEBUT);
  const el: React.ReactNode[] = [];
  for (let c = 0; c < 4; c++) for (let qd = 0; qd < 4; qd++) {
    // lissage léger (± 1 image) sans effacer le battement des couleurs
    let a = 0, x = 0, y = 0, n = 0;
    for (let d = -1; d <= 1; d++) {
      const row = D.TACHES[cl(i0 + d, 0, D.TACHES.length - 1)], v = row?.[c]?.[qd];
      const wgt = d === 0 ? 2 : 1;
      if (v) {a += v[0] * wgt; x += v[1] * wgt; y += v[2] * wgt; n += wgt;}
    }
    if (!n || a / 4 < 300) continue;
    const A = a / 4, cx = x / n, cy = y / n, R = Math.sqrt(A / Math.PI) * 2.1;
    const ox = X(cx), oy = 960 + (cy - 480) * K * 1.6, rx = R * K, ry = R * K * 1.3;
    el.push(<div key={c * 4 + qd} style={{position: 'absolute', left: ox - rx, top: oy - ry, width: rx * 2, height: ry * 2, borderRadius: '50%',
      background: `radial-gradient(closest-side, rgba(${COUL_TACHE[c]},1) 0%, rgba(${COUL_TACHE[c]},0.9) 45%, rgba(${COUL_TACHE[c]},0) 100%)`}} />);
  }
  return <div style={{position: 'absolute', inset: 0, filter: 'blur(20px)'}}>{el}</div>;
};
const Fond: React.FC<{r: number}> = ({r}) => {
  const g = r < 540 ? 249 : lit(D.FONDU, D.FONDU_DEBUT, r)!;
  const deg = 1 - ss((r - 112) / 16);
  return (
    <AbsoluteFill style={{background: `rgb(${g},${g},${g})`}}>
      {deg > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 980, bottom: 0, opacity: deg,
        background: 'linear-gradient(180deg, rgba(200,195,255,0) 0%, rgba(200,195,255,0.7) 30%, rgba(160,150,255,0.9) 70%, rgba(135,122,255,1) 100%)'}} />}
      <Taches r={r} />
    </AbsoluteFill>
  );
};

// ---------- fin : « Logiciels sur mesure. » (révélation mesurée), puis le robot en éclats ----------
const LARG_FIN = 672; // largeur réelle du texte de la réf.
const TexteFin: React.FC<{r: number}> = ({r}) => {
  if (r < 558 || r > 633) return null;
  const x0 = lit(D.TEXTE_FIN, D.TEXTE_FIN_DEBUT, Math.min(r, 631), 0) ?? 150, x1 = lit(D.TEXTE_FIN, D.TEXTE_FIN_DEBUT, Math.min(r, 631), 1) ?? 789;
  const y0 = lit(D.TEXTE_FIN, D.TEXTE_FIN_DEBUT, Math.min(r, 631), 2) ?? 440, y1 = lit(D.TEXTE_FIN, D.TEXTE_FIN_DEBUT, Math.min(r, 631), 3) ?? 518;
  // entrée (≤ 612) : bord gauche + haut mesurés, lettres révélées de gauche à droite jusqu'au bord droit mesuré (masqué à 789 par l'interface)
  // sortie (≥ 613) : le bloc rétrécit vers le centre (largeur mesurée)
  const sortie = r >= 613;
  const larg = sortie ? Math.max(0, (Math.min(x1, 789) - x0) / (789 - 150)) : 1;
  const prog = sortie ? 1 : cl((x1 - x0) / (789 - x0));
  const fs = 74 * K;
  const texte = 'Logiciels sur mesure.';
  const gauche = sortie ? 480 - (LARG_FIN / 2) : x0 - 6, hautBase = sortie ? 518 : y1;
  const echelle = sortie ? larg : 1;
  const cta = ss((r - 588) / 14) * (sortie ? 1 - ss((r - 616) / 8) : 1);
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: `${X(480)}px ${Y(480)}px`, transform: `scale(${echelle})`, opacity: r > 630 ? 0 : 1}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${14}px rgba(91,75,240,0.9)) drop-shadow(0 0 ${36}px rgba(91,75,240,0.55))`}}>
        <text x={X(gauche)} y={Y(hautBase) - fs * 0.2} fontFamily={H} fontWeight={700} fontSize={fs} textLength={LARG_FIN * K} lengthAdjust="spacingAndGlyphs" fill="#7A6BFF">
          {texte.split('').map((ch, i) => {const k = cl((prog * texte.length - i) / 1.6); return <tspan key={i} opacity={k}>{ch}</tspan>;})}
        </text>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: Y(hautBase) + 40, textAlign: 'center', fontFamily: I, fontWeight: 600, fontSize: 42, color: 'rgba(255,255,255,0.8)', opacity: cta, letterSpacing: '0.01em'}}>
        Commente <span style={{color: '#8C80FF', fontWeight: 800}}>DEVIS</span> · elzak.ch
      </div>
    </div>
  );
};
const Eclats: React.FC<{r: number}> = ({r}) => {
  if (r < 633) return null;
  const k = eo((r - 633) / 11); // les éclats convergent (la vidéo boucle sur l'image 642)
  const tris: [number, number][][] = [];
  for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 4; gy++) {
    const x0 = gx * 16, y0 = gy * 16, x1 = x0 + 16, y1 = y0 + 16, m: [number, number] = [x0 + 6 + ALEA(gx * 7 + gy) * 4, y0 + 6 + ALEA(gx + gy * 5) * 4];
    tris.push([[x0, y0], [x1, y0], m], [[x1, y0], [x1, y1], m], [[x1, y1], [x0, y1], m], [[x0, y1], [x0, y0], m]);
  }
  const t = 175 * K, cx = 540, cy = Y(505);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 0 12px rgba(91,75,240,0.85))'}}>
      <defs>
        <linearGradient id="we-deg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A99FFF" /><stop offset="0.55" stopColor="#6A5BFF" /><stop offset="1" stopColor="#3A2DC0" /></linearGradient>
        {tris.map((p, i) => <clipPath key={i} id={`we-t${i}`}><polygon points={p.map((v) => v.join(',')).join(' ')} /></clipPath>)}
      </defs>
      <g transform={`translate(${cx - t / 2} ${cy - t / 2}) scale(${t / 64})`}>
        {tris.map((p, i) => {
          const mx = (p[0][0] + p[1][0] + p[2][0]) / 3 - 32, my = (p[0][1] + p[1][1] + p[2][1]) / 3 - 32;
          const ang = Math.atan2(my, mx) + (ALEA(i) - 0.5) * 1.2, d = (1 - k) * (30 + ALEA(i + 4) * 50);
          const rot = (1 - k) * (ALEA(i + 2) - 0.5) * 220;
          const o = cl((r - 633 - ALEA(i + 6) * 3) / 2);
          return <g key={i} opacity={o} transform={`translate(${Math.cos(ang) * d} ${Math.sin(ang) * d}) rotate(${rot} ${mx + 32} ${my + 32})`}>
            <g clipPath={`url(#we-t${i})`}><RobotTraits coul="url(#we-deg)" /></g>
          </g>;
        })}
      </g>
    </svg>
  );
};

const Scene: React.FC = () => {
  const r = useCurrentFrame();
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fond r={r} />
      <Nuage r={r} />
      <Logo r={r} />
      <Mot r={r} />
      <Pilule r={r} />
      <Point r={r} />
      <Principal r={r} />
      <Intro r={r} />
      <TexteFin r={r} />
      <Eclats r={r} />
    </AbsoluteFill>
  );
};

const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    const f = [new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); setPret(true);}).catch(() => setPret(true));
  }, [h]);
  useEffect(() => {if (pret) continueRender(h);}, [pret, h]);
  return pret;
};
const Film: React.FC<{flou: boolean}> = ({flou}) => {
  const pret = usePolices();
  if (!pret) return null;
  return flou ? <CameraMotionBlur samples={5} shutterAngle={180}><Scene /></CameraMotionBlur> : <Scene />;
};
export const FilmWidgetsElzak: React.FC = () => <Film flou />;
export const FilmWidgetsElzakBrouillon: React.FC = () => <Film flou={false} />;

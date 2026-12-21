// « Connect ELZAK » V3 (21.12.2026) = V2, mêmes animations, textes réécrits pour qu'on comprenne ce que fait ELZAK
// (titre clair, fenêtre « avant → après » avec les vraies applis, champ Action, fin « Logiciels sur mesure »).
// V2 (20.12.2026) = V1 + VRAIES applications (Google Sheets, WhatsApp, Gmail, Google Agenda, Notion) à la place
// des icônes génériques, à la demande de Zachary. Tout le reste est identique à Film.tsx.
// V1 — reconstruction MESURÉE de la référence kreatively.ke « Stop Using Different Applications! »
// (references/connect-ai/ref.mp4, hors git : 720x720, 30 i/s, 22,2 s = 666 images). Même format, mêmes temps à l'image près.
// Caméra : mesurée image par image (tools/courbes/mesure_mouvement.py → mesures/camera.json → camera.ts, une scène = un repère).
// Positions / tailles : boîtes mesurées sur les images de la réf. (repère 720 px, affiché ×1,5 en 1080x1080).
// Remplacements (aucune marque ni texte du tiers) : logos d'applis → outils génériques au trait ; Invideo/Claude → ELZAK ;
// filigrane Instagram + pseudo du tiers → supprimés ; avatar → robot ELZAK ; carte Instagram → tuile robot + @zachary.cmj.
// Textes : phrases d'elzak.ch (« Vos outils travaillent ensemble. », « Les étapes répétitives s'enchaînent seules… »,
// « Rien ne part sans votre accord. ») ; toute donnée d'interface est marquée « exemple ». Composition muette (son au montage).
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {CAM_S, CAM_X, CAM_Y, SCENES} from './camera';
import {LOGOS} from './logos';

export const FILM_CE3 = {w: 1080, h: 1080, fps: 30, duree: 666 / 30};
const H = 'Hanken CE', I = 'Inter CE', SERIF = 'Serif CE', BEBAS = 'Bebas CE';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);
const eo5 = (k: number) => 1 - Math.pow(1 - cl(k), 5);
const eio = (k: number) => {k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;};
const ei = (k: number) => Math.pow(cl(k), 3);
const tab = (t: Record<number, number>, r: number, ease: (k: number) => number = (k) => k) => {
  const k = Object.keys(t).map(Number).sort((a, b) => a - b);
  if (r <= k[0]) return t[k[0]];
  if (r >= k[k.length - 1]) return t[k[k.length - 1]];
  for (let j = 0; j < k.length - 1; j++) if (r <= k[j + 1]) return L(t[k[j]], t[k[j + 1]], ease((r - k[j]) / (k[j + 1] - k[j])));
  return 0;
};
const lin = (a: number[], r: number) => {const n = a.length - 1, i = Math.floor(cl(r, 0, n)), f = cl(r, 0, n) - i; return L(a[i], a[Math.min(n, i + 1)], f);};
const win = (r: number, a: number, b: number) => cl((r - a) / (b - a));

// ---------- caméra mesurée ----------
const cam = (r: number) => ({s: lin(CAM_S, r), x: lin(CAM_X, r), y: lin(CAM_Y, r)});
// position voulue à l'écran à l'image rk → position dans le repère de la scène (inverse de la caméra)
const monde = (rk: number, xs: number, ys: number) => {const c = cam(rk); return [(xs - 360 - c.x) / c.s + 360, (ys - 360 - c.y) / c.s + 360];};
// position dans le repère de la scène → position à l'écran à l'image rk
const ecran = (rk: number, wx: number, wy: number) => {const c = cam(rk); return [(wx - 360) * c.s + 360 + c.x, (wy - 360) * c.s + 360 + c.y];};
const Cam: React.FC<{r: number; children: React.ReactNode}> = ({r, children}) => {
  const c = cam(r);
  return <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 720, transformOrigin: '360px 360px',
    transform: `translate(${c.x}px, ${c.y}px) scale(${c.s})`}}>{children}</div>;
};
const Abs: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', ...style}}>{children}</div>
);

// ---------- éléments ----------
const Robot: React.FC<{taille: number; coul: string; trait?: number}> = ({taille, coul, trait = 1}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible', display: 'block'}}>
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth={2.6 * trait} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1 * trait} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1 * trait} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </svg>
);
type IconeNom = 'tableur' | 'mail' | 'agenda' | 'facture' | 'notes' | 'lien' | 'robot';
const Icone: React.FC<{n: IconeNom; t: number; c?: string}> = ({n, t, c = '#FFFFFF'}) => {
  if (n === 'robot') return <Robot taille={t} coul={c} />;
  const p = {stroke: c, strokeWidth: 1.9, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={t} height={t} viewBox="0 0 24 24" style={{display: 'block'}}>
      {n === 'tableur' && <><rect x="3.5" y="4" width="17" height="16" rx="2.5" {...p} /><path d="M3.5 9.5h17M3.5 14.8h17M9.5 4v16" {...p} /></>}
      {n === 'mail' && <><rect x="3" y="5.5" width="18" height="13" rx="2.5" {...p} /><path d="M3.8 7l8.2 6 8.2-6" {...p} /></>}
      {n === 'agenda' && <><rect x="3.5" y="5" width="17" height="15" rx="2.5" {...p} /><path d="M3.5 10h17M8 3v4M16 3v4" {...p} /><circle cx="9" cy="14.5" r="1.1" fill={c} /><circle cx="13.5" cy="14.5" r="1.1" fill={c} /></>}
      {n === 'facture' && <><path d="M6 3h9l3.5 3.5V21H6z" {...p} /><path d="M9 10h6M9 13.5h6M9 17h4" {...p} /></>}
      {n === 'notes' && <><rect x="4.5" y="3.5" width="15" height="17" rx="2.5" {...p} /><path d="M8 8.5h8M8 12h8M8 15.5h5" {...p} /></>}
      {n === 'lien' && <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" {...p} /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...p} /></>}
    </svg>
  );
};
// tuile d'outil (mêmes matières que les tuiles de la réf. : verre sombre, reflet en haut, bord clair)
// vraie appli : tuile au style de son icône (couleur officielle de la marque, logo officiel)
const APPS: Partial<Record<IconeNom, {d: string; fond: string; logo: string}>> = {
  tableur: {d: LOGOS.sheets, fond: '#FFFFFF', logo: '#34A853'},
  agenda: {d: LOGOS.agenda, fond: '#FFFFFF', logo: '#4285F4'},
  mail: {d: LOGOS.gmail, fond: '#FFFFFF', logo: '#EA4335'},
  facture: {d: LOGOS.whatsapp, fond: '#25D366', logo: '#FFFFFF'},
  notes: {d: LOGOS.notion, fond: '#FFFFFF', logo: '#000000'},
};
const Tuile: React.FC<{n: IconeNom; t: number; fond?: string; icone?: string}> = ({n, t, fond = '#17171B', icone = '#FFFFFF'}) => {
  const a = APPS[n];
  if (a) return (
    <div style={{width: t, height: t, borderRadius: t * 0.24, background: `linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${a.fond}`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.6), inset 0 0 0 1px rgba(0,0,0,0.07), 0 ${t * 0.08}px ${t * 0.22}px rgba(10,10,30,0.28)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={t * 0.54} height={t * 0.54} viewBox="0 0 24 24" style={{display: 'block'}}><path d={a.d} fill={a.logo} /></svg>
    </div>
  );
  return <TuileTrait n={n} t={t} fond={fond} icone={icone} />;
};
const TuileTrait: React.FC<{n: IconeNom; t: number; fond?: string; icone?: string}> = ({n, t, fond = '#17171B', icone = '#FFFFFF'}) => (
  <div style={{width: t, height: t, borderRadius: t * 0.24, background: `linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0) 45%), ${fond}`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.08), 0 ${t * 0.08}px ${t * 0.22}px rgba(10,10,30,0.35)`,
    display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Icone n={n} t={t * 0.56} c={icone} />
  </div>
);
const Curseur: React.FC<{x: number; y: number; main?: boolean; appui?: number; coul?: string; o?: number}> = ({x, y, main, appui = 0, coul = '#111', o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${1 - 0.12 * appui})`, transformOrigin: '0 0'}}>
    {main ? (
      <svg width="22" height="24" viewBox="0 0 22 24" style={{display: 'block', marginLeft: -7, marginTop: -2}}>
        <path d="M7 11V3.6a1.6 1.6 0 0 1 3.2 0V10l.1-1.6a1.6 1.6 0 0 1 3.2.2V11l.1-.9a1.5 1.5 0 0 1 3 .2v1.3l.1-.4a1.5 1.5 0 0 1 2.9.5V16c0 3.8-2.6 6.5-6.4 6.5h-1.3c-2.3 0-3.7-1-5-2.8L3.4 15a1.6 1.6 0 0 1 2.5-2L7 14.2z" fill="#fff" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ) : (
      <svg width="17" height="24" viewBox="0 0 17 24" style={{display: 'block'}}>
        <path d="M1.5 1.5v18.2l4.6-4.3 3 6.9 3-1.3-3-6.8h6.3z" fill={coul} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);
// texte qui apparaît lettre par lettre dans un ordre mélangé (mesuré : 1,27 → 1,73 s pour la 2e ligne)
const ordre = (n: number, graine: number) => {const a = [...Array(n).keys()]; let s = graine; for (let i = n - 1; i > 0; i--) {s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]];} return a;};

// ---------- scène A : flashs de couleur, tache blanche, « Arrête de jongler » (images 0 → 36) ----------
const COUL = ['#FF1700', '#FDC100', '#51DB00', '#00DA6F', '#00A4FE', '#170EFD', '#F324FE', '#FF1C3F', '#FE8D00', '#95E000', '#00D531', '#00D9FE'];
const TACHE = [0, 0, 0, 0, 0.1, 1.1, 3.2, 8.7, 15.8, 24.5, 33.1, 40.5, 48.7, 62.2, 75.6, 85.3, 91.2, 95.4, 97.6, 98.6, 99];   // % blanc mesuré
const Tache: React.FC<{r: number}> = ({r}) => {
  const pct = lin(TACHE, r) / 100;
  const R = Math.sqrt((pct * 720 * 720) / Math.PI) * 1.04;
  const pts = [...Array(48)].map((_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const w = 1 + 0.12 * Math.sin(3 * a + r * 0.5) + 0.08 * Math.sin(5 * a - r * 0.7 + 1) + 0.05 * Math.sin(7 * a + 2);
    return [355 + Math.cos(a) * R * w, 372 + Math.sin(a) * R * w];
  });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
  return (
    <svg width={720} height={720} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><filter id="ce-tache" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 + R * 0.04} /></filter></defs>
      {R > 0 && <path d={d} fill="#FFFFFF" filter="url(#ce-tache)" />}
    </svg>
  );
};
const L1 = 'Arrête de jongler', L1_COUPE = 9;          // « Arrête de » + « jongler » (2e mot en italique jusqu'à 0,72 s)
const SceneA: React.FC<{r: number}> = ({r}) => {
  const i = Math.floor(r);
  const fond = i < 12 ? COUL[i] : '#0080FD';
  // texte : posé à x 208 → 514 (centre 361), y 318 → 377 à 0,9 s (image 27)
  const [cx, cy] = monde(27, 361, 342);
  const nb = Math.floor(cl((r - 6) / 6) * L1.length + 0.001);      // lettres visibles : 0,2 → 0,4 s
  const it = 1 - win(r, 19, 22);                                     // italique → droit (0,63 → 0,73 s)
  const flou = Math.max(0, 1 - win(r, 6, 17)) * 4;
  const halo = win(r, 12, 18) * (1 - win(r, 26, 36));
  const trait = win(r, 6, 10) * (1 - win(r, 18, 24));
  const traitCoul = i < 12 ? (i % 2 ? '#3A8DFF' : '#E89A2B') : '#2B7BF2';
  return (
    <AbsoluteFill style={{background: fond}}>
      {r >= 18 && <AbsoluteFill style={{background: '#FFFFFF'}} />}
      {r < 22 && <Tache r={r} />}
      <Cam r={r}>
        <Abs x={cx} y={cy + 6} style={{width: 420, height: 160, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(43,123,242,0.20), rgba(43,123,242,0))', opacity: halo, filter: 'blur(10px)'}}><span /></Abs>
        <Abs x={cx} y={cy}>
          <div style={{whiteSpace: 'nowrap', fontFamily: H, fontWeight: 700, fontSize: 62, letterSpacing: '-0.01em', color: ENCRE, filter: `blur(${flou}px)`, lineHeight: 1}}>
            {L1.split('').map((ch, k) => {
              const vis = k < nb; const dk = cl((r - 6 - (k / L1.length) * 6) / 3);
              const serif = k >= L1_COUPE && it > 0.01;
              return <span key={k} style={{display: 'inline-block', opacity: vis ? 1 : 0, transform: `translateX(${(1 - eo(dk)) * 30}px)`,
                fontFamily: serif ? SERIF : H, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 700,
                fontSize: serif ? 67 : 62, whiteSpace: 'pre'}}>{ch}</span>;
            })}
          </div>
          <div style={{position: 'absolute', left: '58%', top: 66, height: 4, borderRadius: 2, width: 120 * trait, background: traitCoul, filter: 'blur(1px)'}} />
        </Abs>
      </Cam>
    </AbsoluteFill>
  );
};

// ---------- scène B : la phrase monte, « Entre tes applications ! » lettre par lettre, tuiles qui arrivent (36 → 87) ----------
const L2 = 'Entre tes applications !';
const TUILES: {n: IconeNom; fond: string; x: number; y: number; t: number; z: number}[] = [   // écran à 2,4 s (image 72)
  {n: 'tableur', fond: '#1B1B20', x: 170, y: 518, t: 132, z: 1},
  {n: 'agenda', fond: '#2C22C8', x: 252, y: 420, t: 132, z: 2},
  {n: 'mail', fond: '#0E0E10', x: 372, y: 387, t: 132, z: 4},
  {n: 'facture', fond: '#24201F', x: 490, y: 435, t: 132, z: 3},
  {n: 'notes', fond: '#1E1E22', x: 555, y: 540, t: 132, z: 5},
];
const posTuile = (k: number, r: number) => {
  const T = TUILES[k]; const [wx, wy] = monde(72, T.x, T.y);
  const p = eo(win(r, 58 + k * 0.8, 65 + k * 0.8));                  // arrivée en arc depuis le bas à droite : 2,0 → 2,27 s
  const ox = 220 * (1 - p) * (1 - p), oy = 300 * (1 - p);              // arc depuis le bas (à 2,1 s : presque au bon x, ~80 px plus bas, inclinées)
  const resp = Math.sin((r - 68) * 0.18 + k * 1.3) * 3 * win(r, 68, 74);   // respiration douce une fois posées
  return {x: wx + ox, y: wy + oy + resp, p};
};
const SceneB: React.FC<{r: number}> = ({r}) => {
  // ligne 1 : centre (361,342) à l'image 36 ; elle remonte et grise (1,2 → 1,9 s) puis sort par le haut (2,0 → 2,2 s)
  const [l1x, l1y] = monde(36, 361, 342);
  const [l2x, l2y] = monde(57, 357, 330);                             // ligne 2 posée à y 330 (écran) à 1,9 s
  const g = eio(win(r, 37, 46));
  const nb2 = L2.length; const ord = useMemo(() => ordre(nb2, 7), [nb2]);
  const sortieL1 = win(r, 58, 66);
  const sol = win(r, 58, 70);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: -100, right: -100, bottom: -60, height: 300, background: 'radial-gradient(60% 100% at 50% 100%, rgba(150,170,250,0.75), rgba(190,200,255,0.35) 55%, rgba(255,255,255,0) 100%)', opacity: sol, filter: 'blur(14px)'}} />
      <Cam r={r}>
        <Abs x={l1x} y={L(l1y, l2y - 92, g) - sortieL1 * 30}>
          <div style={{fontFamily: H, fontWeight: 700, fontSize: L(62, 44, g), color: `rgb(${L(17, 120, g)},${L(17, 120, g)},${L(20, 126, g)})`,
            whiteSpace: 'nowrap', opacity: 1 - sortieL1, filter: `blur(${sortieL1 * 4}px)`}}>{L1}</div>
        </Abs>
        <Abs x={l2x} y={l2y}>
          <div style={{fontFamily: H, fontWeight: 700, fontSize: 76, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
            {L2.split('').map((ch, k) => {
              const t0 = 36 + (ord[k] / nb2) * 7;                          // ordre mélangé : presque toutes les lettres à 1,4 s
              const a = win(r, t0, t0 + 2.5); const enc = win(r, t0 + 2, t0 + 9);
              const accent = k >= 10 && k <= 13;                           // « appl » reste violet un peu plus longtemps (« App » de la réf.)
              const c = accent ? `rgb(${L(91, 17, win(r, 50, 54))},${L(75, 17, win(r, 50, 54))},${L(240, 20, win(r, 50, 54))})` : `rgb(${L(91, 17, enc)},${L(75, 17, enc)},${L(240, 20, enc)})`;
              return <span key={k} style={{display: 'inline-block', whiteSpace: 'pre', color: c, opacity: a, filter: `blur(${(1 - a) * 6}px)`, transform: `translateY(${(1 - a) * 6}px)`}}>{ch}</span>;
            })}
          </div>
          <div style={{position: 'absolute', left: '45%', top: 88, height: 4, borderRadius: 2, width: 170 * win(r, 38, 41) * (1 - win(r, 43, 48)), background: V, filter: 'blur(1px)'}} />
        </Abs>
        {TUILES.map((T, k) => ({T, k})).sort((a, b) => a.T.z - b.T.z).map(({T, k}) => {
          const p = posTuile(k, r);
          if (r < 58 + k * 0.8) return null;
          const c = cam(72).s;
          return <Abs key={k} x={p.x} y={p.y} style={{transform: `translate(-50%,-50%) rotate(${(1 - p.p) * -40}deg)`}}><Tuile n={T.n} t={T.t / c} fond={T.fond} /></Abs>;
        })}
      </Cam>
    </AbsoluteFill>
  );
};

// ---------- scène C : les tuiles deviennent une liste, curseur, « Connecter » (87 → 138) ----------
const LISTE: {n: IconeNom; nom: string; sous: string; fond: string}[] = [
  {n: 'tableur', nom: 'Google Sheets', sous: 'Clients et devis à la main', fond: '#1B1B20'},
  {n: 'facture', nom: 'WhatsApp', sous: 'Messages des clients', fond: '#1B1B20'},
  {n: 'mail', nom: 'Gmail', sous: 'Relances une par une', fond: '#1B1B20'},
  {n: 'agenda', nom: 'Google Agenda', sous: 'Rendez-vous et planning', fond: '#1B1B20'},
  {n: 'notes', nom: 'Notion', sous: 'Tâches de l’équipe', fond: '#1B1B20'},
];
const LY = [112, 232, 360, 481, 601];       // centres des lignes mesurés à 3,8 s (repère écran)
const SceneC: React.FC<{r: number}> = ({r}) => {
  const m = eio(win(r, 88, 100));                                     // morphing 2,93 → 3,33 s
  const flouM = Math.sin(Math.PI * cl((r - 88) / 12)) * 10;
  const sortie = win(r, 128, 134);                                    // 4,27 → 4,47 s : blanchit, flou, glisse à gauche
  const titreO = 1 - win(r, 87, 93);
  const [l2x, l2y] = monde(57, 357, 330);
  const [tx, ty] = ecran(86, l2x, l2y), sB = cam(86).s;
  const OX = monde(114, 124, 0)[0] - 124;                             // compense la dérive de la caméra : liste à x 124 à 3,8 s
  // curseur : entre en bas à gauche 3,45 s, va sur le bouton (4,0 s), clic 4,27 s
  const cx = tab({103: -20, 106: 30, 112: 160, 118: 470, 121: 585, 124: 594, 140: 590}, r, eio);
  const cy = tab({103: 640, 106: 600, 112: 640, 118: 420, 121: 372, 124: 368, 140: 372}, r, eio);
  const appui = win(r, 127, 128.5) * (1 - win(r, 129.5, 131));
  const survol = win(r, 120, 123);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 60, top: 140, width: 620, height: 520, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(140,128,255,0.22), rgba(140,128,255,0))', filter: 'blur(20px)', opacity: 1 - sortie}} />
      <div style={{position: 'absolute', left: -100, right: -100, bottom: -60, height: 300, background: 'radial-gradient(60% 100% at 50% 100%, rgba(150,170,250,0.75), rgba(190,200,255,0.35) 55%, rgba(255,255,255,0) 100%)', opacity: 1 - win(r, 88, 98), filter: 'blur(14px)'}} />
      <Cam r={r}>
        <Abs x={tx} y={ty - win(r, 87, 93) * 40}><div style={{fontFamily: H, fontWeight: 700, fontSize: 76 * sB, whiteSpace: 'nowrap', color: ENCRE, opacity: titreO, filter: `blur(${(1 - titreO) * 8}px)`}}>{L2}</div></Abs>
        <div style={{position: 'absolute', inset: 0, filter: `blur(${flouM + sortie * 6}px)`, opacity: 1 - sortie * 0.9, transform: `translateX(${-ei(sortie) * 60}px)`}}>
          {LISTE.map((it, k) => {
            const p0 = posTuile(TUILES.findIndex((T) => T.n === it.n), 86);
            const [e0x, e0y] = ecran(86, p0.x, p0.y);
            const ix = L(e0x, OX + 125 + 38, m), iy = L(e0y, LY[k], m), it_t = L(132 / cam(72).s * sB, 57, m);
            const larg = L(it_t, 392, eo(win(r, 90 + k * 0.6, 99 + k * 0.6)));
            return (
              <React.Fragment key={k}>
                <div style={{position: 'absolute', left: OX + 125, top: LY[k] - 49.5, width: larg, height: 99, borderRadius: 18, opacity: win(r, 89, 95),
                  background: `linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 50%), linear-gradient(90deg, ${it.fond}, #0F0F12)`,
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.06), 0 10px 26px rgba(20,20,60,0.25)'}}>
                  <div style={{position: 'absolute', left: 92, top: 22, fontFamily: I, fontWeight: 600, fontSize: 22, color: '#FFFFFF', whiteSpace: 'nowrap', opacity: win(r, 96, 100)}}>{it.nom}</div>
                  <div style={{position: 'absolute', left: 92, top: 51, fontFamily: I, fontWeight: 500, fontSize: 19, color: 'rgba(255,255,255,0.55)', whiteSpace: 'nowrap', opacity: win(r, 96, 100)}}>{it.sous}</div>
                </div>
                <Abs x={ix} y={iy}><Tuile n={it.n} t={it_t} fond={it.fond} /></Abs>
              </React.Fragment>
            );
          })}
          <div style={{position: 'absolute', left: OX + 595, top: 307, transform: 'translateX(-50%)', fontFamily: I, fontWeight: 500, fontSize: 14, color: '#9A9AA2', opacity: win(r, 104, 108)}}>Tout relier</div>
          <Abs x={OX + 595} y={360} style={{opacity: win(r, 104, 108)}}>
            <div style={{width: 80, height: 80, borderRadius: 40, background: `rgba(${L(232, 214, survol)},${L(232, 214, survol)},${L(236, 220, survol)},1)`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - appui * 0.08})`}}>
              <svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke="#8E8E96" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </Abs>
        </div>
        {r >= 103 && <Curseur x={cx + OX} y={cy} main={r >= 119} appui={appui} o={1 - win(r, 132, 136)} />}
      </Cam>
      <AbsoluteFill style={{background: `rgba(255,255,255,${0.75 * sortie})`}} />
    </AbsoluteFill>
  );
};

// ---------- scène D : « Vos outils travaillent ensemble. », fenêtre ELZAK, clic, « Demande envoyée » (138 → 216) ----------
const TITRE_D = 'ELZAK relie tes applis.';
const Fenetre: React.FC<{r: number; pix: number}> = ({r, pix}) => {
  const appui = win(r, 192, 193.5) * (1 - win(r, 194.5, 196));
  return (
    <div style={{position: 'relative', width: 502, height: 370, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(180deg, #1E1C1D, #141314)',
      boxShadow: '0 0 0 1.5px #3A3838, 0 18px 40px rgba(0,0,0,0.30)'}}>
      <div style={{position: 'absolute', left: 22, top: 18, display: 'flex', alignItems: 'center', gap: 8, fontFamily: SERIF, fontSize: 27, color: '#F2EFEA'}}>
        <Robot taille={21} coul="#F2EFEA" /> Ton logiciel <span style={{color: LAV}}>·</span> ELZAK
      </div>
      <div style={{position: 'absolute', right: 22, top: 26, fontFamily: I, fontSize: 11.5, fontWeight: 600, color: 'rgba(242,239,234,0.55)', border: '1px solid rgba(242,239,234,0.25)', borderRadius: 6, padding: '3px 7px'}}>exemple</div>
      <div style={{position: 'absolute', left: 22, top: 62, fontFamily: I, fontSize: 14, color: 'rgba(242,239,234,0.7)'}}>Quand ça arrive… ton logiciel s’en occupe.</div>
      {([['tableur', 'Nouveau client', 'mail', 'E-mail de bienvenue'], ['mail', 'Devis sans réponse', 'mail', 'Relance automatique'], ['agenda', 'Rendez-vous pris', 'facture', 'Rappel au client']] as [IconeNom, string, IconeNom, string][]).map(([i1, t1, i2, t2], k) => (
        <div key={k} style={{position: 'absolute', left: 22, top: 94 + k * 60, width: 458, height: 50, borderRadius: 11, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', boxSizing: 'border-box', fontFamily: I, fontSize: 16, fontWeight: 600, color: '#F2EFEA', whiteSpace: 'nowrap'}}>
          <Tuile n={i1} t={30} /><span style={{width: 150}}>{t1}</span>
          <svg width="26" height="14" viewBox="0 0 26 14"><path d="M1 7h21M17 2l5 5-5 5" stroke={LAV} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Tuile n={i2} t={30} /><span>{t2}</span>
        </div>
      ))}
      <div style={{position: 'absolute', left: 22, bottom: 30, fontFamily: I, fontSize: 12, color: 'rgba(242,239,234,0.5)'}}>Rien ne part sans votre accord.</div>
      <div style={{position: 'absolute', right: 22, bottom: 22, display: 'flex', gap: 12, fontFamily: I, fontSize: 14, fontWeight: 700}}>
        <div style={{padding: '9px 18px', borderRadius: 8, background: V, color: '#FFFFFF', transform: `scale(${1 - appui * 0.06})`, boxShadow: '0 0 0 1px rgba(255,255,255,0.15) inset'}}>Activer</div>
      </div>
      {pix > 0 && <Pixels r={r} k={pix} />}
    </div>
  );
};
// dissolution en carrés (mesurée 6,55 → 6,9 s) : carrés de 42 px, teintes de la fenêtre, qui clignotent puis s'assombrissent
const Pixels: React.FC<{r: number; k: number}> = ({r, k}) => {
  const els: React.ReactNode[] = [];
  for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 12; gx++) {
    const h = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233 + Math.floor(r) * 0.7) * 43758.5453) % 1;
    const a = k * (0.25 + 0.6 * h);
    els.push(<div key={gx + '-' + gy} style={{position: 'absolute', left: gx * 42, top: gy * 42, width: 42, height: 42,
      background: h > 0.7 ? `rgba(91,75,240,${a * 0.55})` : h > 0.4 ? `rgba(60,50,80,${a})` : `rgba(10,10,12,${a})`}} />);
  }
  return <div style={{position: 'absolute', inset: 0}}>{els}</div>;
};
const MOT_D = 'Relances activées';
const SceneD: React.FC<{r: number}> = ({r}) => {
  // titre : mise au point 4,6 → 5,0 s, violet lumineux → encre 5,2 → 5,5 s ; posé x 143–576 (centre ~360), y ~352 à 5,5 s (image 165)
  const [tx, ty] = monde(165, 360, 352);
  const net = win(r, 139, 152);
  const enc = win(r, 156, 165);
  // fenêtre : monte du bas 5,73 → 5,93 s (images 172 → 178), posée sous le titre (écran 6,3 s : x 111–611, y 209–577 ; titre y 172)
  const [fx, fy] = monde(189, 361, 393);
  const [tx2, ty2] = monde(189, 360, 172);
  const monte = eo(win(r, 172, 181));
  const titreY = L(ty, ty2, eio(win(r, 172, 182)));
  // clic 6,4 → 6,5 s puis dissolution 6,55 → 6,9 s et « Demande envoyée »
  const pix = win(r, 196, 199) * (1 - win(r, 205, 210));
  const gris = win(r, 212, 216);
  const flouZ = Math.sin(Math.PI * cl((r - 211) / 11)) * 7;
  const cux = tab({140: 352, 165: 362, 175: 372, 186: 395, 190: 405, 205: 400, 216: 398}, r, eio);
  const cuy = tab({140: 372, 165: 382, 175: 395, 186: 540, 190: 548, 205: 545, 216: 540}, r, eio);
  const [cX, cY] = [cux, cuy].map((v, j) => (j ? monde(r, 0, v)[1] : monde(r, v, 0)[0]));
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 120, top: 250, width: 480, height: 220, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,75,240,0.18), rgba(91,75,240,0))', filter: 'blur(14px)', opacity: 1 - enc}} />
      <div style={{position: 'absolute', left: -60, right: -60, bottom: -80, height: 260, background: 'radial-gradient(60% 100% at 50% 100%, rgba(242,200,190,0.9), rgba(255,255,255,0))', opacity: win(r, 200, 214), filter: 'blur(10px)'}} />
      <Cam r={r}>
        <div style={{position: 'absolute', inset: 0, filter: `blur(${flouZ}px)`}}>
          <Abs x={tx} y={titreY}>
            <div style={{fontFamily: H, fontWeight: 700, fontSize: 52, whiteSpace: 'nowrap', letterSpacing: '-0.01em', color: `rgb(${L(91, 17, enc)},${L(75, 17, enc)},${L(240, 20, enc)})`,
              textShadow: `0 0 ${18 * (1 - enc)}px rgba(91,75,240,${0.6 * (1 - enc)})`, opacity: 1 - gris * 0.5}}>
              {TITRE_D.split(' ').map((w, k) => {const a = win(r, 139 + k * 1.2, 144 + k * 1.2); return <span key={k} style={{display: 'inline-block', marginRight: '0.27em', opacity: a, filter: `blur(${(1 - a) * 7}px)`}}>{w}</span>;})}
            </div>
            {[...Array(6)].map((_, k) => {const a = Math.sin(Math.PI * win(r, 140 + k * 2, 147 + k * 2)); return <div key={k} style={{position: 'absolute', left: 40 + k * 70, top: k % 2 ? -16 : 40, width: 6, height: 6, background: V, opacity: a}} />;})}
          </Abs>
          {r >= 171 && (
            <Abs x={fx} y={L(fy + 420, fy, monte)} style={{transform: `translate(-50%,-50%) scale(${1 / cam(189).s})`, filter: `blur(${(1 - monte) * 5}px)`, opacity: 1 - gris * 0.55}}>
              <Fenetre r={r} pix={pix} />
              {r >= 196 && (
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(14,13,14,${0.75 * win(r, 199, 205)})`, borderRadius: 16}}>
                  <div style={{fontFamily: H, fontWeight: 500, fontSize: 40, color: '#FFFFFF', whiteSpace: 'nowrap'}}>
                    {MOT_D.split('').map((ch, k) => {const a = eo(win(r, 197 + k * 0.45, 203 + k * 0.45)); return <span key={k} style={{display: 'inline-block', whiteSpace: 'pre', opacity: a, transform: `translate(${(1 - a) * (40 + k * 6)}px, ${(1 - a) * (k % 2 ? -30 : 24)}px) rotate(${(1 - a) * (k % 2 ? 50 : -40)}deg)`}}>{ch}</span>;})}
                  </div>
                </div>
              )}
            </Abs>
          )}
        </div>
      </Cam>
      {r >= 140 && <Curseur x={cX} y={cY} main={r >= 186 && r < 200} appui={win(r, 192, 193.5) * (1 - win(r, 194.5, 196))} o={1 - win(r, 208, 213)} />}
      <AbsoluteFill style={{background: `rgba(205,205,208,${0.5 * gris})`}} />
    </AbsoluteFill>
  );
};

// ---------- boîte de dialogue ELZAK (scènes E et F) ----------
const DIAL_W = 509, DIAL_H = 442;
const Dialogue: React.FC<{nom: string; decl: string; caret?: boolean; action?: number}> = ({nom, decl, caret, action = 0}) => (
  <div style={{position: 'relative', width: DIAL_W, height: DIAL_H, borderRadius: 14, background: '#202022', boxShadow: '0 0 0 1px #343436, 0 20px 46px rgba(40,20,20,0.30)', fontFamily: I, color: '#EDEDEF', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 16, top: 12, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(237,237,239,0.7)'}}><Robot taille={13} coul={LAV} /> Paramètres ELZAK</div>
    <div style={{position: 'absolute', left: 16, top: 38, fontSize: 15.5, fontWeight: 600}}>Nouvelle automatisation</div>
    <div style={{position: 'absolute', right: 18, top: 38, fontSize: 15, color: 'rgba(237,237,239,0.6)'}}>×</div>
    <div style={{position: 'absolute', left: 16, top: 66, width: 470, fontSize: 10.5, lineHeight: 1.55, color: 'rgba(237,237,239,0.65)'}}>
      Les étapes répétitives s’enchaînent seules, et chaque exécution laisse une trace. <span style={{color: LAV, textDecoration: 'underline'}}>Données d’exemple</span>
    </div>
    <div style={{position: 'absolute', left: 16, top: 98, width: 477, height: 22, borderRadius: 5, background: '#2A2A2D', border: '1px solid #38383B', fontSize: 13, fontWeight: 600, padding: '3px 9px', boxSizing: 'border-box', color: nom ? '#EDEDEF' : 'rgba(237,237,239,0.35)'}}>{nom || 'Nom'}</div>
    <div style={{position: 'absolute', left: 16, top: 126, fontSize: 9.5, color: 'rgba(237,237,239,0.4)'}}>Visible dans la liste des automatisations.</div>
    <div style={{position: 'absolute', left: 16, top: 148, width: 477, height: 22, borderRadius: 5, background: '#2A2A2D', border: '1px solid #38383B', fontSize: 13, fontWeight: 600, padding: '3px 9px', boxSizing: 'border-box', color: decl ? '#EDEDEF' : 'rgba(237,237,239,0.35)', whiteSpace: 'nowrap'}}>
      {decl || 'Déclencheur'}{caret && <span style={{display: 'inline-block', width: 1, height: 12, background: '#EDEDEF', marginLeft: 1, verticalAlign: -2}} />}
    </div>
    <div style={{position: 'absolute', left: 16, top: 176, width: 470, fontSize: 9.5, lineHeight: 1.5, color: 'rgba(237,237,239,0.4)'}}>Le moment où l’automatisation se lance, par exemple : un devis sans réponse.</div>
    <div style={{position: 'absolute', left: 16, top: 204, fontSize: 9.5, color: 'rgba(237,237,239,0.4)'}}>Action</div>
    <div style={{position: 'absolute', left: 16, top: 218, width: 477, height: 26, borderRadius: 5, background: '#2A2A2D', border: `1px solid ${action > 0.5 ? LAV : '#38383B'}`, fontSize: 13, fontWeight: 600, padding: '0 9px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 7, color: action > 0.01 ? '#EDEDEF' : 'rgba(237,237,239,0.35)', whiteSpace: 'nowrap'}}>
      {action > 0.01 ? <><span style={{opacity: action, display: 'flex'}}><Tuile n="mail" t={18} /></span><span style={{opacity: action}}>Envoyer la relance avec Gmail</span></> : 'Action'}
    </div>
    <div style={{position: 'absolute', left: 16, top: 270, width: 470, fontSize: 10, lineHeight: 1.6, color: 'rgba(237,237,239,0.6)'}}>
      Le code source, les données et les accès vous appartiennent. <span style={{color: LAV, textDecoration: 'underline'}}>En savoir plus sur elzak.ch</span>
    </div>
    <div style={{position: 'absolute', right: 16, bottom: 14, display: 'flex', gap: 8, fontSize: 10.5, fontWeight: 600}}>
      <div style={{padding: '5px 11px', borderRadius: 5, background: '#2E2E31', color: 'rgba(237,237,239,0.8)'}}>Annuler</div>
      <div style={{padding: '5px 11px', borderRadius: 5, background: '#5A5A60', color: '#FFFFFF'}}>Continuer</div>
    </div>
  </div>
);
const RosesBas: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: -80, right: -80, bottom: -40, height: 330, background: 'linear-gradient(180deg, rgba(243,211,203,0), rgba(243,211,203,0.95) 70%)', opacity: o}} />
);
const SceneE: React.FC<{r: number}> = ({r}) => {
  const [dx, dy] = monde(240, 367, 361);                               // dialogue à 8,0 s : x 113–622, y 140–582
  const ent = eo(win(r, 216, 220));
  const cux = tab({216: 330, 222: 368, 228: 365, 234: 380, 240: 372, 246: 446, 251: 460}, r, eio);
  const cuy = tab({216: 575, 222: 568, 228: 440, 234: 440, 240: 210, 246: 205, 251: 200}, r, eio);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <RosesBas o={1} />
      <div style={{position: 'absolute', left: 140, top: -60, width: 440, height: 140, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(243,196,186,0.8), rgba(243,196,186,0))', filter: 'blur(10px)'}} />
      <Cam r={r}>
        <Abs x={dx} y={dy} style={{transform: `translate(-50%,-50%) scale(${L(1.12, 1, ent) / cam(240).s})`, filter: `blur(${(1 - ent) * 6}px)`, opacity: L(0.4, 1, ent)}}>
          <Dialogue nom="" decl="" />
        </Abs>
        <Curseur x={cux} y={cuy} />
      </Cam>
      <AbsoluteFill style={{background: `rgba(205,205,208,${0.5 * (1 - ent)})`}} />
    </AbsoluteFill>
  );
};
// scène F : gros plan sur le dialogue, frappe, défilement, clic « Continuer » (251 → 332)
const NOM_F = 'Relance devis', DECL_F = 'Devis sans réponse après 3 jours (exemple)';
const SceneF: React.FC<{r: number}> = ({r}) => {
  const Zf = 1.37;
  const top = tab({251: 560, 262: 375, 270: 330, 282: 318, 298: 300, 310: -60, 318: -150, 332: -200}, r, eio);
  const nom = r < 258 ? '' : NOM_F.slice(0, Math.floor(cl((r - 258) / 4) * NOM_F.length));
  const decl = DECL_F.slice(0, Math.max(0, Math.floor((r - 262) * (DECL_F.length / 36))));
  const flouDef = Math.sin(Math.PI * cl((r - 297) / 14)) * 6;
  const caretX = 9 + Zf * (25 + Math.min(decl.length, 60) * 5.6);
  const appui = win(r, 325, 326.5) * (1 - win(r, 327.5, 329));
  const curX = r < 300 ? caretX + 4 : tab({300: caretX + 4, 312: 520, 320: 600, 332: 605}, r, eio);
  const curY = r < 300 ? top + Zf * 160 : tab({300: top + Zf * 160, 312: 420, 320: 393, 332: 390}, r, eio);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <RosesBas o={1} />
      <div style={{position: 'absolute', left: 9, top, transformOrigin: '0 0', transform: `scale(${Zf})`, filter: `blur(${flouDef + (1 - eo(win(r, 251, 263))) * 7}px)`}}>
        <Dialogue nom={nom} decl={decl} caret={r >= 262 && r < 300 && Math.floor(r / 8) % 2 === 0} action={win(r, 299, 304)} />
      </div>
      {[...Array(9)].map((_, k) => {const a = Math.sin(Math.PI * win(r, 256 + k * 1.3, 266 + k * 1.3)); return <div key={k} style={{position: 'absolute', left: 14 + (k * 37) % 120, top: top - 60 + ((k * 23) % 50), width: 14 + (k % 3) * 4, height: 14 + (k % 3) * 4, background: k % 2 ? LAV : '#C9C2FF', opacity: a}} />;})}
      <Curseur x={curX} y={curY} main={r >= 318} appui={appui} />
    </AbsoluteFill>
  );
};

// ---------- scène G : rayures diagonales, « Connexion… » (332 → 366) ----------
const MOT_G = 'Connexion à Gmail…';
const SceneG: React.FC<{r: number}> = ({r}) => {
  const bal = win(r, 331, 342);                                         // balayage 11,07 → 11,43 s
  const pos = L(-900, 900, L(bal, eio(bal), 0.25));
  const grisD = win(r, 334, 337);
  const vague = (r - 343) / 3.2;                                        // reflet sombre qui parcourt les lettres
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <RosesBas o={1 - win(r, 340, 346)} />
      {r < 340 && (
        <div style={{position: 'absolute', left: 9, top: -200, transformOrigin: '0 0', transform: 'scale(1.37)', opacity: 1 - grisD * 0.6, filter: `blur(${grisD * 3}px) grayscale(${grisD})`}}>
          <Dialogue nom={NOM_F} decl={DECL_F} action={1} />
        </div>
      )}
      <Cam r={r}>
        <Abs x={monde(354, 357, 376)[0]} y={monde(354, 357, 376)[1]}>
          <div style={{fontFamily: H, fontWeight: 500, fontSize: 36, whiteSpace: 'nowrap', opacity: win(r, 336, 341)}}>
            {MOT_G.split('').map((ch, k) => {const d = Math.abs(((vague - k) % 12 + 12) % 12 - 1); const c = d < 1.5 ? 20 : 120; return <span key={k} style={{color: `rgb(${c},${c},${c + 4})`}}>{ch}</span>;})}
          </div>
        </Abs>
      </Cam>
      <div style={{position: 'absolute', left: 360, top: 360, width: 1600, height: 1600, transform: `translate(-50%,-50%) translate(${pos}px, ${-pos}px) rotate(-45deg)`, filter: 'blur(5px)'}}>
        {[...Array(9)].map((_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 640 + k * 38, height: k % 2 ? 22 : 14, background: k % 2 ? '#0A0A0A' : '#FFFFFF', boxShadow: k % 2 ? '0 0 0 6px rgba(255,255,255,0.9)' : 'none'}} />)}
      </div>
      <div style={{position: 'absolute', left: 360, top: 360, width: 520 * win(r, 355, 366), height: 520 * win(r, 355, 366), transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(243,205,195,0.85), rgba(243,205,195,0))', filter: 'blur(10px)'}} />
    </AbsoluteFill>
  );
};

// ---------- scène H : pilule « Nouveau », anneau, phrase tapée qui défile (366 → 447) ----------
const PHRASE_H = 'Relance les clients qui n’ont pas répondu';
const Pilule: React.FC = () => (
  <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 22, background: 'linear-gradient(180deg, #F4F4F6, #DEDEE2)', boxShadow: '0 0 0 2px #C9C9CF, 0 8px 22px rgba(80,40,30,0.18)'}}>
    <Tuile n="robot" t={70} fond="#0E0E10" />
    <Icone n="lien" t={34} c="#55555C" />
    <Tuile n="mail" t={70} fond={V} />
    <div style={{position: 'absolute', right: -12, top: -18, padding: '3px 10px', borderRadius: 10, background: V, color: '#FFFFFF', fontFamily: I, fontSize: 13, fontWeight: 600}}>Nouveau</div>
  </div>
);
const SceneH: React.FC<{r: number}> = ({r}) => {
  // tout en coordonnées ÉCRAN mesurées sur la réf. (le suivi de caméra se trompe sur le texte flou du panoramique)
  const c = cam(r);
  const pilS = 1.44 * c.s;                                                            // pilule : 325 px de large à 12,27 s puis suit le recul mesuré
  const R = tab({369: 40, 371: 138, 373: 270, 375: 430, 378: 640}, r, (k) => k);       // anneau mesuré : 12,37 s r≈138, 12,5 s hors cadre
  const pts = [...Array(40)].map((_, i) => {const a = (i / 40) * Math.PI * 2; const w = 1 + 0.06 * Math.sin(3 * a + 1 + r * 0.2) + 0.04 * Math.sin(5 * a + 2) + 0.03 * Math.sin(8 * a); return [350 + Math.cos(a) * R * w, 372 + Math.sin(a) * R * w * 0.95];});
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
  // frappe : nombre de lettres relevé sur la réf. (1 à 13,0 s → phrase complète à 14,4 s)
  const nb = Math.round(tab({389: 1, 393: 4, 397: 9, 402: 15, 408: 21, 414: 27, 424: 33, 432: PHRASE_H.length}, r));
  const txt = r < 389 ? '' : PHRASE_H.slice(0, nb);
  // position du curseur de frappe à l'écran, relevée image par image sur la réf. (le texte est aligné à droite sur lui)
  const caretX = tab({389: 712, 393: 712, 397: 744, 402: 672, 408: 401, 414: 240, 424: 317, 432: 492, 440: 463, 445: 473, 448: 480}, r, (k) => k);
  const px = tab({366: 360, 380: 352, 384: 310, 389: 204, 393: 89, 397: -79, 402: -420}, r, (k) => k);   // pilule (centre écran mesuré)
  const ty = 360 + win(r, 434, 448) * 30;
  const caret = nb < PHRASE_H.length || Math.floor(r / 9) % 2 === 0;
  const sortieTxt = win(r, 444, 448);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: px, top: 372, width: 640 * c.s, height: 520 * c.s, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(243,205,195,0.9), rgba(243,205,195,0))', filter: 'blur(12px)', opacity: 1 - win(r, 388, 398)}} />
      <div style={{position: 'absolute', left: -50, right: -50, top: ty - 75, height: 150, background: 'radial-gradient(50% 50% at 50% 50%, rgba(240,196,184,0.85), rgba(240,196,184,0))', filter: 'blur(14px)', opacity: win(r, 386, 396) * (1 - sortieTxt)}} />
      {r >= 369 && r < 380 && <svg width={720} height={720} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: 1 - win(r, 377, 379)}}><path d={d} fill="none" stroke="#E9B8A6" strokeWidth={13} strokeLinejoin="round" /></svg>}
      {px > -300 && <Abs x={px} y={372} style={{transform: `translate(-50%,-50%) scale(${pilS})`}}><Pilule /></Abs>}
      <div style={{position: 'absolute', left: caretX, top: ty - 44, transform: 'translateX(-100%)', fontFamily: H, fontWeight: 500, fontSize: 74, color: '#3A2A26', whiteSpace: 'nowrap', letterSpacing: 0, opacity: 1 - sortieTxt, filter: `blur(${sortieTxt * 6}px)`}}>
        {txt}<span style={{display: 'inline-block', width: 3, height: 68, background: '#3A2A26', marginLeft: 3, verticalAlign: -10, opacity: caret && r >= 389 ? 1 : 0}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- scène I : planning (2 pistes) + puce « ELZAK » glissée (447 → 486) ----------
const SceneI: React.FC<{r: number}> = ({r}) => {
  const ent = win(r, 447, 456);
  const sortie = win(r, 480, 486);
  const chipX = tab({447: 452, 456: 443, 470: 440, 486: 432}, r, eio), chipY = tab({447: 452, 456: 449, 470: 447, 486: 444}, r, eio);
  const clips = ['Relance · client 1', 'Relance · client 2', 'Rappel · rendez-vous', 'Relance · client 3'];
  const MONO = `"${I}", monospace`;
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: -50, right: -50, top: 290, height: 150, background: 'radial-gradient(50% 50% at 50% 50%, rgba(240,196,184,0.85), rgba(240,196,184,0))', filter: 'blur(14px)', opacity: 1 - ent}} />
      <Cam r={r}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '360px 360px', transform: `translate(${-cam(468).x}px, ${-cam(468).y}px)`}}>
        <div style={{position: 'absolute', left: 79, top: 288, width: 557, height: 78, borderRadius: 5, background: '#265C90', border: '1.5px solid #8FB3DA', overflow: 'hidden',
          opacity: L(0.4, 1, ent) * (1 - sortie * 0.7), filter: `blur(${(1 - ent) * 5 + sortie * 3}px)`}}>
          <div style={{position: 'absolute', left: 8, top: 3, fontFamily: MONO, fontSize: 12.5, fontWeight: 600, color: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap'}}>▦ Relances envoyées toutes seules · semaine (exemple)</div>
          <div style={{position: 'absolute', right: 8, top: 3, fontFamily: MONO, fontSize: 12.5, color: 'rgba(255,255,255,0.75)'}}>elzak.ch</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 23, height: 2, background: 'rgba(255,255,255,0.85)'}} />
          <Img src={staticFile('connect-elzak/home.jpg')} style={{position: 'absolute', left: 0, top: 25, height: 53, width: 90, objectFit: 'cover'}} />
        </div>
        <div style={{position: 'absolute', left: 79, top: 378, width: 582, height: 64, borderRadius: 5, background: '#2E7A6C', border: '1.5px solid #86C6B4', overflow: 'hidden',
          opacity: L(0.4, 1, ent) * (1 - sortie * 0.7), filter: `blur(${(1 - ent) * 5 + sortie * 3}px)`}}>
          {clips.map((c, k) => (
            <div key={k} style={{position: 'absolute', left: k * 145.5, top: 0, width: 144, height: 64, borderRight: '2px solid rgba(20,50,45,0.6)'}}>
              <div style={{position: 'absolute', left: 6, top: 4, fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: 'rgba(255,255,255,0.95)', whiteSpace: 'nowrap'}}>{c}</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 24, height: 2, background: 'rgba(255,255,255,0.8)'}} />
              <svg width="144" height="38" style={{position: 'absolute', left: 0, bottom: 0}}>{[...Array(48)].map((_, j) => {const h = 3 + Math.pow(Math.abs(Math.sin(j * 0.31 + k * 3)), 3) * 26; return <rect key={j} x={j * 3} y={38 - h} width={2} height={h} fill="rgba(160,225,205,0.8)" />;})}</svg>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: chipX, top: chipY, transform: 'translate(-50%,-50%)', padding: '5px 20px', borderRadius: 10, background: V, border: '2.5px solid #17123F', fontFamily: I, fontSize: 22, fontWeight: 600, color: '#FFFFFF', opacity: ent * (1 - sortie)}}>ELZAK</div>
        <svg width="40" height="40" viewBox="0 0 22 22" style={{position: 'absolute', left: chipX - 83, top: chipY - 47, opacity: ent * (1 - sortie)}}><path d="M2 2l17 7-7 2.5L9.5 19z" fill={V} stroke="#17123F" strokeWidth="1.3" strokeLinejoin="round" /></svg>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// ---------- scène J : grande tuile robot qui rétrécit, puis signature + point (486 → 546) ----------
const SceneJ: React.FC<{r: number}> = ({r}) => {
  const c = cam(r);
  const pop = eo(win(r, 486, 489));
  const tuileO = 1 - win(r, 510, 512);
  return (
    <AbsoluteFill style={{background: '#FFFFFF'}}>
      <Abs x={360} y={360} style={{transform: `translate(-50%,-50%) scale(${c.s * L(1.06, 1, pop)})`, opacity: tuileO}}>
        <div style={{width: 205, height: 205, borderRadius: 50, background: 'radial-gradient(120% 120% at 20% 10%, #4A4A50 0%, #0D0D0F 55%)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.2), 0 10px 26px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Robot taille={120} coul="#FFFFFF" />
        </div>
      </Abs>
      {r >= 510 && (
        <Abs x={360} y={356} style={{opacity: win(r, 510, 513)}}>
          <Robot taille={78} coul={ENCRE} />
          <div style={{position: 'absolute', left: 39, top: 92, width: 8, height: 8, borderRadius: 4, background: V, transform: 'translateX(-50%)', opacity: win(r, 514, 516)}} />
        </Abs>
      )}
    </AbsoluteFill>
  );
};

// ---------- scène K : carte de fin (546 → 666) : tuile robot au trait, dégradé ELZAK 18,65 → 21,0 s, @zachary.cmj ----------
const SceneK: React.FC<{r: number}> = ({r}) => {
  const ech = tab({546: 1, 552: 1.15, 554: 1.0, 558: 1.0, 560: 1.05, 563: 1.0}, r);
  const deg = win(r, 559, 564) * (1 - win(r, 626, 632));
  const ang = (r - 559) * 4;
  return (
    <AbsoluteFill style={{background: '#404040'}}>
      <Abs x={360} y={322}>
        <svg width={110} height={110} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
          <defs><linearGradient id="ce-deg" x1="0" y1="1" x2="1" y2="0" gradientTransform={`rotate(${ang} 0.5 0.5)`}><stop offset="0" stopColor="#4468DE" /><stop offset="0.45" stopColor={V} /><stop offset="0.75" stopColor="#C93FD4" /><stop offset="1" stopColor="#F0A6F7" /></linearGradient></defs>
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="#FFFFFF" strokeWidth={8.5} />
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="url(#ce-deg)" strokeWidth={8.5} opacity={deg} />
          <g transform="translate(22 22) scale(0.875)"><RobotTraits coul="#FFFFFF" /></g>
          <g transform="translate(22 22) scale(0.875)" opacity={deg}><RobotTraits coul="url(#ce-deg)" /></g>
        </svg>
      </Abs>
      {r >= 551 && (
        <Abs x={360} y={489} style={{transform: `translate(-50%,-50%) scale(${ech})`, textAlign: 'center'}}>
          <div style={{fontFamily: BEBAS, fontSize: 46, color: '#FFFFFF', letterSpacing: '0.02em', whiteSpace: 'nowrap', lineHeight: 1}}>@ZACHARY.CMJ</div>
          <div style={{fontFamily: I, fontWeight: 600, fontSize: 19, color: '#FFFFFF', marginTop: 12, whiteSpace: 'nowrap'}}>Logiciels sur mesure · Sion, Valais</div>
          <div style={{fontFamily: I, fontWeight: 600, fontSize: 17, color: 'rgba(255,255,255,0.65)', marginTop: 8, whiteSpace: 'nowrap'}}>Commente <span style={{color: LAV}}>DEVIS</span> · elzak.ch</div>
        </Abs>
      )}
    </AbsoluteFill>
  );
};
const RobotTraits: React.FC<{coul: string}> = ({coul}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);

// ---------- montage ----------
const Scene: React.FC = () => {
  const r = useCurrentFrame();
  const S = SCENES;
  let el: React.ReactNode;
  if (r < S[1]) el = <SceneA r={r} />;
  else if (r < S[2]) el = <SceneB r={r} />;
  else if (r < S[3]) el = <SceneC r={r} />;
  else if (r < S[4]) el = <SceneD r={r} />;
  else if (r < S[5]) el = <SceneE r={r} />;
  else if (r < S[6]) el = <SceneF r={r} />;
  else if (r < S[7]) el = <SceneG r={r} />;
  else if (r < S[8]) el = <SceneH r={r} />;
  else if (r < S[9]) el = <SceneI r={r} />;
  else if (r < S[10]) el = <SceneJ r={r} />;
  else el = <SceneK r={r} />;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 720, transformOrigin: '0 0', transform: 'scale(1.5)', overflow: 'hidden'}}>{el}</div>
    </AbsoluteFill>
  );
};

const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  useMemo(() => {
    const f = [new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(SERIF, `url(${staticFile('fonts/instrument-serif-italic-latin.woff2')})`, {style: 'italic'}),
      new FontFace(BEBAS, `url(${staticFile('fonts/bebas-neue-latin.woff2')})`)];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); continueRender(h);}).catch(() => continueRender(h));
  }, [h]);
};
const Film: React.FC<{flou: boolean}> = ({flou}) => {
  usePolices();
  return flou ? <CameraMotionBlur samples={6} shutterAngle={180}><Scene /></CameraMotionBlur> : <Scene />;
};
export const FilmConnectElzak3: React.FC = () => <Film flou />;
export const FilmConnectElzakBrouillon3: React.FC = () => <Film flou={false} />;

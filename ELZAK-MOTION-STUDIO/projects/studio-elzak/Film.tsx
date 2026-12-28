// « Studio ELZAK » (20.12.2026) — adaptation de la référence « studio de création » (16:9, 1080x608, 30 i/s, 15,17 s ;
// références/studio-creation, hors git). Reconstruction MESURÉE : chaque position, rotation, ouverture de faisceau et bord de
// panneau vient des mesures image par image de la référence (mesures/*.py → courbes.ts + tables ci-dessous, repère 1080x608,
// indice = image à 30 i/s). Rien n'est animé « à l'œil ».
// Déroulé : projecteur lancé du bas (demi-tour), la tête saute, le corps rebondit, la tête retombe → la lumière s'allume
// (2,27 s) → le faisceau balaie et révèle le logo ELZAK (texte blanc visible seulement dans la lumière) → le projecteur traverse
// l'écran et tire un panneau violet « LE » → défilement vers le bas « STUDIO » (blanc) → panneau depuis la gauche « ELZAK » →
// défilement vers le bas : logo final sur dégradé violet + robot + @zachary.cmj → image noire → carte de fin (robot dans une tuile
// dont le trait prend le dégradé, « Commente DEVIS », elzak.ch · Sion, Valais).
// Remplacements (aucune marque tierce) : icône Instagram → robot ELZAK monochrome ; pseudo du tiers → @zachary.cmj ;
// « the CREATORS STUDIO. » → « le / ELZAK / STUDIO. » ; THE / CREATORS / STUDIO → LE / STUDIO / ELZAK.
// Format : 1080x1920, 60 i/s. Positions : x identique à la référence, y = 960 + (y−304)·1,25 (+ prolongement du lancer sous le
// cadre) ; objets ×1,35. Bords des panneaux : normalisés à l'écran. Composition muette : le son est ajouté au montage.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {CORPS_X, CORPS_Y, CORPS_ROT, TETE_X, TETE_Y, TETE_ROT, FAISCEAU_OUV} from './courbes';

export const FILM_SE = {w: 1080, h: 1920, fps: 60, duree: 910 / 60};
const FPS = 60, W = 1080, HH = 1920;
const H = 'Hanken ELZAK', I = 'Inter ELZAK';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114';
const BLANC = '#FDFBFC', PANNEAU = '#22168F';
const Z = 1.35;

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// lecture d'une courbe échantillonnée à 30 i/s (Catmull-Rom : vitesse continue entre les mesures)
const lit = (a: number[], r: number) => {
  const n = a.length - 1, i = Math.floor(cl(r, 0, n)), f = cl(r, 0, n) - i;
  const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[Math.min(n, i + 1)], p3 = a[Math.min(n, i + 2)];
  return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
};
// table {image: valeur} → valeur interpolée (linéaire, bornée)
const tab = (t: Record<number, number>, r: number) => {
  const k = Object.keys(t).map(Number).sort((a, b) => a - b);
  if (r <= k[0]) return t[k[0]];
  if (r >= k[k.length - 1]) return t[k[k.length - 1]];
  for (let j = 0; j < k.length - 1; j++) if (r <= k[j + 1]) return L(t[k[j]], t[k[j + 1]], (r - k[j]) / (k[j + 1] - k[j]));
  return 0;
};
const X = (x: number) => x;
const Y = (y: number) => 960 + (y - 304) * 1.25 + (y > 350 ? (2.59 * (y - 350) * (y - 350)) / 256 : 0);

// ---------- tables mesurées (mesures3, image 30 i/s → valeur en px de la réf.) ----------
// panneau 1 (depuis la droite) : bord gauche
const P1_BORD = {180: 1100, 183: 1064, 184: 1054, 185: 1039, 186: 1021, 187: 996, 188: 964, 189: 922, 190: 866, 191: 787, 192: 676,
  193: 530, 194: 387, 195: 276, 196: 202, 197: 149, 198: 109, 199: 79, 200: 56, 201: 38, 202: 24, 203: 14, 204: 7, 205: 2, 206: 0};
// défilement vers le bas n° 1 (bord haut du panneau 1) et n° 2 (bord haut du panneau 3)
const DEF1 = {207: 0, 208: 2, 209: 4, 210: 8, 211: 15, 212: 25, 213: 38, 214: 56, 215: 79, 216: 113, 217: 163, 218: 238, 219: 335,
  220: 420, 221: 478, 222: 517, 223: 544, 224: 564, 225: 579, 226: 590, 227: 597, 228: 603, 229: 606, 230: 608};
const DEF2 = {256: 0, 257: 4, 258: 8, 259: 16, 260: 28, 261: 44, 262: 66, 263: 100, 264: 148, 265: 222, 266: 326, 267: 420, 268: 480,
  269: 522, 270: 549, 271: 568, 272: 582, 273: 592, 274: 598, 275: 603, 276: 606, 277: 608};
// panneau 3 (depuis la gauche) : bord droit
const P3_BORD = {232: -20, 233: 7, 234: 15, 235: 23, 236: 39, 237: 61, 238: 91, 239: 132, 240: 191, 241: 275, 242: 402, 243: 576,
  244: 733, 245: 839, 246: 911, 247: 961, 248: 999, 249: 1025, 250: 1045, 251: 1059, 252: 1069, 253: 1075, 254: 1079, 255: 1100};
// carte de fin : pulsation de la tuile et du texte (boîtes mesurées / taille finale)
const TUILE_ECH = {335: 1.0, 339: 1.06, 341: 1.10, 343: 0.94, 346: 0.96, 349: 0.99, 351: 1.0};
const TXT_ECH = {340: 1.10, 341: 1.10, 342: 1.07, 343: 0.92, 345: 0.92, 346: 0.94, 348: 0.96, 349: 1.0};

// ---------- éléments ----------
const Robot: React.FC<{taille: number; coul: string; trait?: number}> = ({taille, coul, trait = 1}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible', display: 'block'}}>
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth={2.6 * trait} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={coul} strokeWidth={3 * trait} strokeLinecap="round" />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1 * trait} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill="none" stroke={coul} strokeWidth={3.1 * trait} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </svg>
);
// dégradé de marque (bleu → violet → magenta → rose), même famille que la fin de « Pas que du code » validée
const Degrade: React.FC<{id: string; angle: number}> = ({id, angle}) => (
  <linearGradient id={id} x1="0" y1="1" x2="1" y2="0" gradientTransform={`rotate(${angle} 0.5 0.5)`}>
    <stop offset="0" stopColor="#4468DE" /><stop offset="0.45" stopColor={V} /><stop offset="0.75" stopColor="#C93FD4" /><stop offset="1" stopColor="#F0A6F7" />
  </linearGradient>
);

// logo ELZAK : « le » (contour) / « ELZAK » (plein) / « STUDIO. » (contour) — taille s = corps de « ELZAK »
const Logo: React.FC<{s: number; coul?: string; trait?: number}> = ({s, coul = '#FFFFFF', trait = 1}) => (
  <div style={{position: 'relative', fontFamily: H, fontWeight: 800, lineHeight: 0.86, color: coul, textAlign: 'left', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: s * 0.42, color: 'transparent', WebkitTextStroke: `${Math.max(1.2, s * 0.012 * trait)}px ${coul}`, marginLeft: s * 0.04, letterSpacing: '0.02em'}}>le</div>
    <div style={{fontSize: s, letterSpacing: '0.04em'}}>ELZAK</div>
    <div style={{fontSize: s * 0.6, color: 'transparent', WebkitTextStroke: `${Math.max(1.2, s * 0.014 * trait)}px ${coul}`, letterSpacing: '0.18em', marginTop: s * 0.04}}>STUDIO.</div>
  </div>
);
const centre = (el: React.ReactNode, x: number, y: number, extra: React.CSSProperties = {}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', ...extra}}>{el}</div>
);

// ---------- scène 1 : projecteur, faisceau, logo révélé (images 0 → 206) ----------
const Projecteur: React.FC<{r: number; corps?: boolean; faisceau?: boolean}> = ({r, corps = true, faisceau = true}) => {
  const bx = X(lit(CORPS_X, r)), by = Y(lit(CORPS_Y, r));
  const orient = lit(CORPS_ROT, r) - 180;                     // 0 = vers le haut
  const tete = r >= 43;
  const hx = X(lit(TETE_X, r)), hy = Y(lit(TETE_Y, r));
  const hrot = r < 68 ? lit(TETE_ROT, r) : orient;
  const R = 21 * Z;                                           // rayon de la tête (demi-disque, lentille = côté plat)
  const allume = r >= 68 && faisceau;
  const ouv = lit(FAISCEAU_OUV, r);
  // lentille : milieu du côté plat de la tête
  const a = (hrot * Math.PI) / 180;
  const lx = hx + Math.sin(a) * 0.424 * R, ly = hy - Math.cos(a) * 0.424 * R;
  const d = ((orient - 90) * Math.PI) / 180, demi = ((ouv / 2) * Math.PI) / 180, Lg = 2800;
  const p1 = [lx + Math.cos(d - demi) * Lg, ly + Math.sin(d - demi) * Lg], p2 = [lx + Math.cos(d + demi) * Lg, ly + Math.sin(d + demi) * Lg];
  const poly = `${lx},${ly} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`;
  const cone = `polygon(${lx}px ${ly}px, ${p1[0]}px ${p1[1]}px, ${p2[0]}px ${p2[1]}px)`;
  return (
    <AbsoluteFill>
      {/* le faisceau est une fenêtre sur le fond final (mesuré : clair quand il pointe à gauche, sombre à droite) */}
      {allume && <AbsoluteFill style={{clipPath: cone}}><FondFinal /></AbsoluteFill>}
      {/* logo blanc : visible seulement dans la lumière (blanc sur blanc ailleurs, comme la réf.) */}
      {allume && (
        <AbsoluteFill style={{clipPath: cone}}>
          {centre(<Logo s={150} />, 540, 975)}
        </AbsoluteFill>
      )}
      {corps && (
        <svg width={W} height={HH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <g transform={`translate(${bx} ${by}) rotate(${orient})`}>
            <rect x={-37 * Z} y={-23 * Z} width={74 * Z} height={46 * Z} rx={11 * Z} fill="#000" />
          </g>
          {tete && (
            <g transform={`translate(${hx} ${hy}) rotate(${hrot})`}>
              <path d={`M${-R} ${-0.424 * R} A${R} ${R} 0 0 0 ${R} ${-0.424 * R} Z`} fill="#000" />
            </g>
          )}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// filigrane (en haut à droite dans la réf.) : robot + @zachary.cmj, dans la zone sûre
const Filigrane: React.FC<{r: number; fond: 'blanc' | 'violet'}> = ({r, fond}) => {
  const apparait = cl((r - 2) / 5);
  const colore = r >= 68;
  const o = apparait * (1 - cl((r - 267) / 5));
  if (o <= 0) return null;
  const sur = fond === 'violet';
  return (
    <div style={{position: 'absolute', right: 70, top: 270, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14}}>
      {sur ? <Robot taille={64} coul="#FFFFFF" /> : colore ? (
        <svg width={64} height={64} viewBox="0 0 64 64" style={{overflow: 'visible', display: 'block'}}><defs><Degrade id="se-fil" angle={0} /></defs>
          <RobotTrace coul="url(#se-fil)" /></svg>
      ) : <Robot taille={64} coul="#D9D7DE" />}
      <div style={{fontFamily: I, fontWeight: 600, fontSize: 26, letterSpacing: '0.04em', padding: '8px 16px', borderRadius: 30,
        color: sur ? '#FFFFFF' : '#FFFFFF', background: sur ? 'rgba(255,255,255,0.12)' : 'rgba(150,146,160,0.28)'}}>@zachary.cmj</div>
    </div>
  );
};
// robot en tracés seuls (pour le dégradé SVG)
const RobotTrace: React.FC<{coul: string; trait?: number}> = ({coul, trait = 1}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth={2.6 * trait} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={coul} strokeWidth={3 * trait} strokeLinecap="round" />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1 * trait} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill="none" stroke={coul} strokeWidth={3.1 * trait} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);

// ---------- mots sur panneaux ----------
const Mot: React.FC<{txt: string; coul: string}> = ({txt, coul}) => (
  <div style={{fontFamily: H, fontWeight: 800, fontSize: 132, letterSpacing: '0.03em', color: coul, whiteSpace: 'nowrap', lineHeight: 1}}>{txt}</div>
);

// fond final : dégradé violet (mesuré sur la réf. : clair à gauche, bande bleu-violet en haut à droite, sombre à droite)
const FondFinal: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(96deg, #F3EEFF 0%, #B9ADF8 12%, #8E7EF2 24%, #5F4EE0 40%, #3A2DA6 54%, #1D1736 72%, #15111F 100%)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 280, top: -700, width: 1400, height: 1500, transform: 'rotate(32deg)', borderRadius: '45%',
      background: 'radial-gradient(closest-side, rgba(70,62,200,0.95), rgba(60,52,170,0.55) 55%, rgba(40,34,110,0) 100%)', filter: 'blur(40px)'}} />
    <div style={{position: 'absolute', left: 560, top: 380, width: 1200, height: 2200, transform: 'rotate(32deg)',
      background: 'linear-gradient(90deg, rgba(20,16,32,0) 0%, rgba(20,16,32,0.9) 30%, rgba(18,14,28,1) 100%)', filter: 'blur(30px)'}} />
  </AbsoluteFill>
);
const FondFin: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(90deg, #3C393F 0%, #24213A 18%, #15132E 45%, #0D0B1C 70%, #060509 100%)'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(70% 35% at 60% 0%, rgba(40,36,110,0.55), rgba(40,36,110,0) 100%)'}} />
  </AbsoluteFill>
);

// ---------- scène 2 : panneaux + mots (images ~180 → 277) ----------
const Panneaux: React.FC<{r: number}> = ({r}) => {
  const e1 = tab(P1_BORD, r) / 1080;            // bord gauche du panneau 1 (0 = plein écran)
  const o1 = r < 207 ? 0 : tab(DEF1, r) / 608;  // défilement n° 1 (0 → 1)
  const e3 = tab(P3_BORD, r) / 1080;            // bord droit du panneau 3
  const o2 = r < 256 ? 0 : tab(DEF2, r) / 608;  // défilement n° 2
  const els: React.ReactNode[] = [];
  // panneau 1 + « LE » (avant qu'il soit sorti par le bas)
  if (r < 231) {
    const top = o1 * HH, left = e1 * W;
    els.push(
      <div key="p1" style={{position: 'absolute', left, top, width: W - left, height: HH, background: PANNEAU, overflow: 'hidden'}}>
        {centre(<Mot txt="LE" coul="#FFFFFF" />, 540, 960 - 0)}
      </div>,
    );
  }
  // panneau blanc + « STUDIO » : arrive d'en haut avec le défilement 1, sort à droite poussé par le panneau 3
  if (r >= 207 && r < 256) {
    const top = (o1 - 1) * HH, left = r >= 232 ? e3 * W : 0;
    els.push(
      <div key="pb" style={{position: 'absolute', left, top, width: W, height: HH, background: BLANC, overflow: 'hidden'}}>
        {centre(<Mot txt="STUDIO" coul={ENCRE} />, 540, 960)}
      </div>,
    );
  }
  // panneau 3 + « ELZAK » : depuis la gauche, puis descend avec le défilement 2
  if (r >= 232) {
    const right = e3 * W, top = o2 * HH;
    els.push(
      <div key="p3" style={{position: 'absolute', left: right - W, top, width: W, height: HH, background: PANNEAU, overflow: 'hidden'}}>
        {centre(<Mot txt="ELZAK" coul="#FFFFFF" />, 540, 960)}
      </div>,
    );
  }
  return <>{els}</>;
};

// ---------- scène 3 : logo final sur dégradé (images 256 → 334) ----------
const LogoFinal: React.FC<{r: number}> = ({r}) => {
  const o2 = r < 256 ? 0 : tab(DEF2, r) / 608;
  const dy = (o2 - 1) * HH;                                     // le logo descend avec le défilement 2
  const glisse = eio(cl((r - 270) / 9));                        // le logo s'écarte à droite quand le robot entre
  const ent = eo(cl((r - 272) / 8));
  return (
    <AbsoluteFill style={{transform: `translateY(${dy}px)`}}>
      <FondFinal />
      {/* format vertical : le logo monte au lieu de s'écarter à droite, le robot + pseudo entrent dessous (pas de chevauchement) */}
      {centre(<Logo s={196} />, 540, L(930, 860, glisse))}
      <div style={{position: 'absolute', left: 540, top: L(1185, 1130, ent), transform: 'translate(-50%,-50%)', opacity: ent, display: 'flex', alignItems: 'center', gap: 22}}>
        <Robot taille={84} coul="#FFFFFF" />
        <div style={{fontFamily: I, fontWeight: 600, fontSize: 36, color: '#FFFFFF', letterSpacing: '0.04em'}}>@zachary.cmj</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- scène 4 : carte de fin (images 335 → 455) ----------
const Carte: React.FC<{r: number}> = ({r}) => {
  const sT = tab(TUILE_ECH, r), sX = r < 340 ? 0 : tab(TXT_ECH, r);
  // trait de la tuile : blanc → dégradé (346–352) qui tourne → blanc (410–420), comme la réf.
  const deg = cl((r - 346) / 6) * (1 - cl((r - 410) / 10));
  const angle = (r - 346) * 3.2;
  const T = 250;
  return (
    <AbsoluteFill>
      <FondFin />
      {centre(<Logo s={196} coul="rgba(150,146,165,0.22)" />, 540, 905)}
      <div style={{position: 'absolute', left: 540, top: 899, transform: `translate(-50%,-50%) scale(${sT})`}}>
        <svg width={T} height={T} viewBox="0 0 100 100" style={{overflow: 'visible', display: 'block'}}>
          <defs><Degrade id="se-tuile" angle={angle} /></defs>
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="#FFFFFF" strokeWidth={8.5} />
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="url(#se-tuile)" strokeWidth={8.5} opacity={deg} />
          <g transform="translate(22 22) scale(0.875)"><RobotTrace coul="#FFFFFF" trait={1.15} /></g>
          <g transform="translate(22 22) scale(0.875)" opacity={deg}><RobotTrace coul="url(#se-tuile)" trait={1.15} /></g>
        </svg>
      </div>
      {r >= 340 && (
        <div style={{position: 'absolute', left: 540, top: 1180, transform: `translate(-50%,-50%) scale(${sX})`, textAlign: 'center', whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: H, fontWeight: 800, fontSize: 92, color: '#FFFFFF', letterSpacing: '0.01em'}}>
            Commente <span style={{color: LAV}}>DEVIS</span>
          </div>
          <div style={{fontFamily: I, fontWeight: 500, fontSize: 40, color: 'rgba(235,233,242,0.75)', marginTop: 14, letterSpacing: '0.02em'}}>elzak.ch · Sion, Valais</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- montage ----------
const Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const r = t * 30;                                             // image de la référence (30 i/s), fractionnaire
  if (r >= 334 && r < 335) return <AbsoluteFill style={{background: '#000'}} />;   // image noire mesurée (11,13 s)
  if (r >= 335) return <Carte r={r} />;
  const fondViolet = r >= 206 && r < 277;
  return (
    <AbsoluteFill style={{background: BLANC, overflow: 'hidden'}}>
      {r >= 256 && <LogoFinal r={r} />}
      {r < 206 && <Projecteur r={r} corps={r < 180} />}
      {r >= 180 && r < 277 && <Panneaux r={r} />}
      {r >= 180 && r < 206 && <Projecteur r={r} faisceau={false} />}
      {r < 272 && <Filigrane r={r} fond={fondViolet || (r >= 233 && r < 256) ? 'violet' : 'blanc'} />}
    </AbsoluteFill>
  );
};

// grain fixe léger (la réf. a du grain sur le faisceau et le dégradé)
const Grain: React.FC = () => (
  <svg width={W} height={HH} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id="se-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={W} height={HH} filter="url(#se-grain)" />
  </svg>
);

const Film: React.FC<{flou: boolean}> = ({flou}) => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    Promise.all([new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})]
      .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => { setPret(true); continueRender(poignee); });
  }, [poignee]);
  if (!pret) return <AbsoluteFill style={{background: BLANC}} />;
  return (
    <AbsoluteFill style={{background: BLANC}}>
      {flou ? <CameraMotionBlur samples={8} shutterAngle={200}><Scene /></CameraMotionBlur> : <Scene />}
      <Grain />
    </AbsoluteFill>
  );
};
export const FilmStudioElzak: React.FC = () => <Film flou />;
export const FilmStudioElzakBrouillon: React.FC = () => <Film flou={false} />;

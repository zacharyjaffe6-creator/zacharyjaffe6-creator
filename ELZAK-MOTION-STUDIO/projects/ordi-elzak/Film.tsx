// « ordi-elzak » — reconstruction mesurée de l'animation qui tourne sur l'écran filmé de la référence (promo de site en 3D),
// refaite en plein écran 9:16 (1080x1920, 30 i/s, 432 images = mêmes temps que la référence).
// Mesures (projects/ordi-elzak/mesures/) : coins de l'écran image par image → redressement ; homographies image → image ;
// caméra 3D rigide ajustée (camera.ts, erreur médiane 2,7 px) ; positions des éléments rétro-projetées sur la page ;
// instants d'apparition = pics du résidu après recalage ; geste « pose » mesuré (×1,5 → ×1 en ≈ 4 images) ; carte de fin mesurée.
// 9:16 : même champ HORIZONTAL que la référence (1 unité = 1080/1280 px) : même cadrage gauche-droite, le 9:16 montre plus haut/plus bas.
// Contenu dessiné à DS px par unité de dessin, chaque bloc a son échelle e (unités monde par unité de dessin).
// Contenu : textes réels d'elzak.ch (21.12.2026), données d'interface marquées « exemple », aucun prix.
// Filigrane Instagram + pseudo du tiers → supprimés ; carte Instagram → tuile robot ELZAK + @zachary.cmj.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {CAM_D, CAM_PITCH, CAM_ROLL, CAM_U, CAM_V, CAM_YAW, FOCALE, POSITIONS} from './camera';

export const FILM_OE = {w: 1080, h: 1920, fps: 30, duree: 432};

const H = 'Hanken OE', I = 'Inter OE', BEBAS = 'Bebas OE';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114', GRIS = '#6B6A73';
const ZOOM = 1.35; // cadrage resserré : on garde les 74 % centraux de la largeur de la réf. (tout le contenu y est), textes lisibles sur téléphone
const K = (1080 / 1280) * ZOOM; // px de sortie par unité de la référence
const DS = 1920 / 720; // px de contenu par unité de dessin
const PERS = FOCALE * K;

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const lin = (a: number[], r: number) => {const n = a.length - 1, i = Math.floor(cl(r, 0, n)), f = cl(r, 0, n) - i; return L(a[i], a[Math.min(n, i + 1)], f);};
const tab = (t: Record<number, number>, r: number) => {
  const k = Object.keys(t).map(Number).sort((a, b) => a - b);
  if (r <= k[0]) return t[k[0]];
  if (r >= k[k.length - 1]) return t[k[k.length - 1]];
  for (let j = 0; j < k.length - 1; j++) if (r <= k[j + 1]) return L(t[k[j]], t[k[j + 1]], (r - k[j]) / (k[j + 1] - k[j]));
  return 0;
};
const ss = (k: number) => {k = cl(k); return k * k * (3 - 2 * k);};
const eoExp = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(k)));

// ---------- caméra mesurée ----------
// La page de la référence est mesurée dans deux repères (avant / après le retour en arrière très flou 222–255) :
// décalage relevé sur le bouton du héros (+150, −150), raccordé pendant le flou.
const DEC = (r: number) => 1 - ss((r - 222) / 33);
const pos = (n: string) => {const p = POSITIONS[n]; return [p[0] + 150, p[1] - 150];};
type Cam = {R: number[][]; C: number[]};
const rot = (p: number, y: number, r: number) => {
  const d = Math.PI / 180, cp = Math.cos(p * d), sp = Math.sin(p * d), cy = Math.cos(y * d), sy = Math.sin(y * d), cr = Math.cos(r * d), sr = Math.sin(r * d);
  const Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]], Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rz = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]];
  const m = (A: number[][], B: number[][]) => A.map((a) => [0, 1, 2].map((j) => a[0] * B[0][j] + a[1] * B[1][j] + a[2] * B[2][j]));
  return m(Rz, m(Ry, Rx));
};
const camera = (r: number): Cam => {
  const t = cl(r, 0, 310), dec = DEC(t);
  const u = lin(CAM_U, t) + 150 * dec, v = lin(CAM_V, t) - 150 * dec, d = lin(CAM_D, t);
  const R = rot(lin(CAM_PITCH, t), lin(CAM_YAW, t), lin(CAM_ROLL, t));
  const fw = [R[2][0], R[2][1], R[2][2]]; // Rᵀ·(0,0,1)
  return {R, C: [u - d * fw[0], v - d * fw[1], -d * fw[2]]};
};
// matrice CSS d'un plan posé sur la page : origine (X0,Y0) en unités, hauteur z (unités, vers la caméra)
const matrice = (c: Cam, X0: number, Y0: number, z = 0, e = 1) => {
  const {R, C} = c;
  const w = [X0 - C[0], Y0 - C[1], -z - C[2]];
  const P = [0, 1, 2].map((i) => R[i][0] * w[0] + R[i][1] * w[1] + R[i][2] * w[2]);
  // local (xp, yp, zp) px → écran : D·R·Dz·local + t ; D = Dz = diag(1,1,−1)
  const q = (K * e) / DS;
  const M = [[R[0][0], R[0][1], -R[0][2]], [R[1][0], R[1][1], -R[1][2]], [-R[2][0], -R[2][1], R[2][2]]].map((l) => l.map((x) => x * q));
  const t = [P[0] * K + 540, P[1] * K + 960, PERS - P[2] * K];
  const m = [M[0][0], M[1][0], M[2][0], 0, M[0][1], M[1][1], M[2][1], 0, M[0][2], M[1][2], M[2][2], 0, t[0], t[1], t[2], 1];
  return {css: `matrix3d(${m.map((x) => x.toFixed(6)).join(',')})`, prof: P[2]};
};
// profondeur caméra d'un point de la page (pour écarter ce qui passe derrière l'objectif)
const prof = (c: Cam, X: number, Y: number) => {
  const w = [X - c.C[0], Y - c.C[1], -c.C[2]];
  return c.R[2][0] * w[0] + c.R[2][1] * w[1] + c.R[2][2] * w[2];
};

// ---------- geste « pose » mesuré (titre « Categorization? » de la réf., largeur sur la page / largeur posée) ----------
const POSE = {0: 1.55, 1: 1.42, 2: 1.16, 3: 1.08, 4: 1.05, 6: 1.02, 10: 1.0};
type Entree = {t: number; type?: 'pose' | 'gauche' | 'droite'};
const entree = (e: Entree | undefined, r: number) => {
  if (!e) return {o: 1, tr: ''};
  const k = r - e.t;
  if (k < 0) return {o: 0, tr: ''};
  const s = tab(POSE, k);
  if (e.type === 'gauche' || e.type === 'droite') {
    const dx = (e.type === 'gauche' ? -1 : 1) * 520 * DS * (1 - eoExp(k / 9));
    return {o: cl(k + 1), tr: `translateX(${dx}px) scale(${s})`};
  }
  return {o: cl(k + 1), tr: `scale(${s})`};
};

// Bloc posé sur la page : centre (X,Y), taille (w,h) en unités, contenu en px (1 u = K px)
const Bloc: React.FC<{r: number; c: Cam; X: number; Y: number; w: number; h: number; z?: number; s?: number; e?: Entree; children: React.ReactNode; style?: React.CSSProperties}> =
  ({r, c, X, Y, w: wd, h: hd, z = 0, s = 1, e, children, style}) => {
    const w = wd * s, h = hd * s;
    const corners = [[X - w / 2, Y - h / 2], [X + w / 2, Y - h / 2], [X - w / 2, Y + h / 2], [X + w / 2, Y + h / 2]];
    if (corners.every(([a, b]) => prof(c, a, b) < 40)) return null;
    const en = entree(e, r);
    if (en.o <= 0) return null;
    const m = matrice(c, X - w / 2, Y - h / 2, z, s);
    return (
      <div style={{position: 'absolute', left: 0, top: 0, width: wd * DS, height: hd * DS, transformOrigin: '0 0', transform: m.css, opacity: en.o}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: en.tr, ...style}}>{children}</div>
      </div>
    );
  };

// ---------- éléments ----------
const Robot: React.FC<{taille: number; coul: string}> = ({taille, coul}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible', display: 'block'}}><RobotTraits coul={coul} /></svg>
);
const RobotTraits: React.FC<{coul: string}> = ({coul}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);
type IcN = 'site' | 'logiciel' | 'ia' | 'mail' | 'agenda' | 'tableur' | 'facture' | 'message' | 'dossier' | 'check' | 'etoile';
const Ic: React.FC<{n: IcN; t: number; c?: string; e?: number}> = ({n, t, c = '#FFFFFF', e = 2}) => {
  const p = {stroke: c, strokeWidth: e, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const d: Record<IcN, React.ReactNode> = {
    site: <><rect x="3" y="5" width="18" height="14" rx="2.5" {...p} /><path d="M3 9h18M6 7h.01M8.5 7h.01" {...p} /></>,
    logiciel: <><rect x="3" y="4" width="18" height="16" rx="2.5" {...p} /><path d="M8 10l-2.5 2.5L8 15M16 10l2.5 2.5L16 15M13 9l-2 7" {...p} /></>,
    ia: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" {...p} /><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" {...p} /></>,
    mail: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" {...p} /><path d="M4 7l8 6 8-6" {...p} /></>,
    agenda: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" {...p} /><path d="M3.5 10h17M8 3v4M16 3v4" {...p} /></>,
    tableur: <><rect x="3.5" y="4" width="17" height="16" rx="2" {...p} /><path d="M3.5 9h17M3.5 14h17M10 4v16" {...p} /></>,
    facture: <><path d="M6 3h9l3 3v15H6z" {...p} /><path d="M9 10h6M9 13.5h6M9 17h4" {...p} /></>,
    message: <><path d="M4 5h16v11H9l-5 4z" {...p} /></>,
    dossier: <><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" {...p} /></>,
    check: <><path d="M5 12.5l4.5 4.5L19 7.5" {...p} /></>,
    etoile: <><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" {...p} /></>,
  };
  return <svg width={t} height={t} viewBox="0 0 24 24" style={{display: 'block'}}>{d[n]}</svg>;
};
const titre = (px: number, c = ENCRE): React.CSSProperties => ({fontFamily: H, fontWeight: 800, fontSize: px, lineHeight: 1.02, letterSpacing: '-0.035em', color: c});
const ui = (px: number, c = ENCRE, w = 500): React.CSSProperties => ({fontFamily: I, fontWeight: w, fontSize: px, lineHeight: 1.25, color: c});
const Pilule: React.FC<{texte: string; fond: string; coul?: string; px?: number; ic?: IcN}> = ({texte, fond, coul = '#FFFFFF', px = 30, ic}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: px * 0.35, background: fond, color: coul, borderRadius: 999, padding: `${px * 0.42}px ${px * 0.8}px`,
    boxShadow: '0 10px 24px rgba(17,17,20,0.12), inset 0 1px 0 rgba(255,255,255,0.35)', ...ui(px, coul, 600), whiteSpace: 'nowrap'}}>
    {ic && <Ic n={ic} t={px * 1.05} c={coul} e={2.4} />}{texte}
  </div>
);
const Enveloppe: React.FC<{w: number; rot: number}> = ({w, rot: a}) => (
  <div style={{width: w, height: w * 0.68, borderRadius: w * 0.09, background: 'linear-gradient(160deg,#FFFFFF,#ECEAF7)', transform: `rotate(${a}deg)`,
    boxShadow: '0 18px 30px rgba(40,20,120,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Ic n="mail" t={w * 0.5} c="#B7B0EE" e={1.6} />
  </div>
);
const CarteCoul = 'linear-gradient(160deg,#7466FF 0%,#5B4BF0 55%,#4C3BD9 100%)';

// ---------- texte ajusté à une largeur mesurée ----------
let CTX: CanvasRenderingContext2D | null = null;
const mesure = (t: string, fam: string, poids: number, ital: boolean) => {
  if (!CTX) CTX = document.createElement('canvas').getContext('2d');
  if (!CTX) return t.length * 55;
  CTX.font = `${ital ? 'italic ' : ''}${poids} 100px "${fam}"`;
  return CTX.measureText(t).width;
};
const Ajuste: React.FC<{lignes: string[]; largeur: number; fam?: string; poids?: number; ital?: boolean; coul?: string; align?: 'left' | 'center'; inter?: number; esp?: number}> =
  ({lignes, largeur, fam = H, poids = 800, ital = false, coul = ENCRE, align = 'center', inter = 1.0, esp = -0.035}) => {
    const m = Math.max(...lignes.map((l) => mesure(l, fam, poids, ital) + esp * 100 * (l.length - 1)));
    const fs = (largeur * DS * 100) / m;
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: align, fontFamily: fam, fontWeight: poids, fontStyle: ital ? 'italic' : 'normal',
        fontSize: fs, lineHeight: inter, letterSpacing: `${esp}em`, color: coul, whiteSpace: 'nowrap'}}>
        {lignes.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    );
  };

// ---------- la page ELZAK (repère page de face, unités ; centre X = 0) ----------
// Positions ET largeurs = mesures de la réf. (mesures/positions_page.json, mesures/tailles_page.json), rétro-projetées avec la caméra.
// La page de la réf. s'élargit vers le bas (prix 444 u, « Ready » 585 u, mot géant 1 596 u, dalle ≥ 1 927 u) : même chose ici.
const largeurPage = (y: number) => L(1280, 2500, cl((y - 3000) / 1400));
const Page: React.FC<{r: number; c: Cam}> = ({r, c}) => {
  const P = (n: string) => pos(n);
  const B = ({key, ...p}: Omit<React.ComponentProps<typeof Bloc>, 'r' | 'c'> & {key: string}) => <Bloc key={key} r={r} c={c} {...p} />;
  const [xFocus, yFocus] = P('focus_titre'), [xCartes, yCartes] = P('focus_cartes');
  const [xCat, yCat] = P('cat_titre'), [, yPil] = P('cat_pilule');
  const [xFeat, yFeat] = P('feat_titre'), [xNotif, yNotif] = P('feat_cartes');
  const [xWhy, yWhy] = P('why_titre'), [, yCit] = P('why_citation');
  const [xTools, yTools] = P('tools_titre');
  const [xFaq, yFaq] = P('faq_titre'), [, yQ] = P('faq_questions');
  const [xPrix, yPrix] = P('prix_titre'), [xCarte, yCarte] = P('prix_carte'), [x0, y0] = P('prix_0'), [x100, y100] = P('prix_100');
  const [xPret, yPret] = P('pret_titre'), [xNom, yNom] = P('plume');
  const blocs: React.ReactNode[] = [];
  // fond de la page (tuiles)
  for (let y = -340; y < 8100; y += 300) {
    const w = Math.max(largeurPage(y), largeurPage(y + 302));
    const w0 = largeurPage(y), w1 = largeurPage(y + 302), g0 = ((w - w0) / 2 / w) * 100, g1 = ((w - w1) / 2 / w) * 100;
    blocs.push(B({key: 'f' + y, X: 0, Y: y + 150, w: w / 6, h: 302 / 6, s: 6, children: <div style={{position: 'absolute', inset: 0, background: '#F6F5F8', clipPath: `polygon(${g0}% 0, ${100 - g0}% 0, ${100 - g1}% 100%, ${g1}% 100%)`}} />}));
  }
  // barre de navigation (Y −300 mesuré image 300)
  blocs.push(B({key: 'nav', X: 0, Y: -302, w: 560, h: 22, children: (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 50, height: 50, borderRadius: 14, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Robot taille={36} coul="#FFFFFF" /></div>
        <span style={{...titre(36), letterSpacing: '0.02em'}}>ELZAK</span></div>
      <div style={{display: 'flex', gap: 46, ...ui(26, GRIS)}}><span>Services</span><span>Réalisations</span><span>Questions</span><span>Contact</span></div>
      <div style={{background: ENCRE, color: '#FFF', borderRadius: 999, padding: '12px 24px', ...ui(24, '#FFF', 600)}}>Demander un devis</div>
    </div>)}));
  // dalle du héros : 1 019 u de large, Y −260 → 425 (mesuré images 280 / 300)
  blocs.push(B({key: 'heros', X: -5, Y: 82, w: 1019 / 3, h: 685 / 3, s: 3, children: (
    <div style={{position: 'absolute', inset: 0, borderRadius: 37, background: CarteCoul, boxShadow: '0 13px 0 #3A2BB8, 0 37px 60px rgba(60,40,200,0.35)'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 37, background: 'radial-gradient(120% 60% at 50% 0%, rgba(255,255,255,0.22), rgba(255,255,255,0) 60%)'}} />
    </div>)}));
  blocs.push(B({key: 'badge', X: 0, Y: -176, w: 300, h: 26, children: (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{background: 'rgba(255,255,255,0.18)', border: '3px solid rgba(255,255,255,0.35)', borderRadius: 999, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 16, ...ui(30, '#FFF', 600)}}>
        <span style={{width: 18, height: 18, borderRadius: 9, background: '#B9F5CF'}} />Elzak · Studio numérique à Sion</div></div>)}));
  blocs.push(B({key: 'h1', X: 0, Y: -55, w: 458, h: 160, e: {t: 5, type: 'droite'}, children: <Ajuste lignes={['Votre travail', 'avance.']} largeur={458} coul="#FFFFFF" />}));
  blocs.push(B({key: 'h1b', X: 0, Y: 48, w: 420, h: 30, e: {t: 7, type: 'droite'}, children: <Ajuste lignes={['Même quand les tâches s’accumulent.']} largeur={420} coul="rgba(255,255,255,0.88)" poids={700} />}));
  blocs.push(B({key: 'sous', X: 0, Y: 90, w: 520, h: 30, e: {t: 12}, children: <Ajuste lignes={['Elzak conçoit des sites web, des logiciels et des assistants IA', 'qui simplifient le quotidien des entreprises.']} largeur={420} fam={I} poids={500} coul="rgba(255,255,255,0.8)" inter={1.35} esp={0} />}));
  blocs.push(B({key: 'boutons', X: 0, Y: 145, w: 340, h: 34, e: {t: 16}, children: (
    <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
      <div style={{background: ENCRE, borderRadius: 999, padding: '22px 36px', ...ui(32, '#FFF', 600)}}>Demander un devis</div>
      <div style={{background: '#FFF', borderRadius: 999, padding: '22px 36px', ...ui(32, ENCRE, 600)}}>Découvrir Super Agent</div></div>)}));
  blocs.push(B({key: 'agent', X: 0, Y: 305, w: 300, h: 150, s: 1.85, e: {t: 16}, children: (
    <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: '#FFFFFF', boxShadow: '0 30px 60px rgba(30,15,120,0.35)', padding: '30px 34px', boxSizing: 'border-box'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><span style={{width: 34, height: 34, borderRadius: 17, background: '#3DD68C'}} /><span style={ui(24, ENCRE, 700)}>Elzak Super Agent</span><span style={{...ui(19, GRIS), marginLeft: 'auto'}}>exemple</span></div>
      <div style={{...ui(19, LAV, 700), letterSpacing: '0.12em', marginTop: 22}}>INSTRUCTION</div>
      <div style={{...ui(25, ENCRE), marginTop: 8}}>Prépare les demandes clients reçues aujourd’hui, classe les informations dans le CRM et prépare les réponses.</div>
      <div style={{display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap'}}>{['Analyser', 'Organiser', 'Préparer', 'Vérifier', 'Votre accord'].map((x, i) => (
        <span key={x} style={{borderRadius: 999, padding: '8px 16px', background: i === 4 ? V : '#EFEDFB', ...ui(19, i === 4 ? '#FFF' : V, 600)}}>{x}</span>))}</div>
      <div style={{...ui(17, GRIS), marginTop: 18}}>Exemple de demande, données fictives. Rien ne part sans votre accord.</div>
    </div>)}));
  ([[-392, -74, -14], [382, -113, 16], [-410, 260, 12], [352, 289, -10], [-330, -210, -8], [300, 360, 9]] as const).forEach(([x, y, a], i) =>
    blocs.push(B({key: 'env' + i, X: x, Y: y, w: 70, h: 60, s: 1.35, z: 6, e: {t: 16 + (i % 3)}, children: <div style={{position: 'absolute', left: 0, top: 10}}><Enveloppe w={70 * DS * 0.72} rot={a} /></div>})));
  // « Ce que nous faisons. » (64 u mesuré → 80 u, 2 lignes) + 3 cartes de 89 u
  blocs.push(B({key: 'focusT', X: xFocus, Y: yFocus, w: 80, h: 40, e: {t: 43}, children: <Ajuste lignes={['Ce que nous', 'faisons.']} largeur={80} ital align="left" />}));
  ([['site', 'Sites web', 'Rapides, clairs, pensés pour passer à l’action.'], ['logiciel', 'Logiciels sur mesure', 'CRM, outils métier, automatisations.'], ['ia', 'Assistants IA', 'Ils préparent, vous validez.']] as const).forEach(([ic, t, s], i) =>
    blocs.push(B({key: 'carte' + i, X: xCartes - 105 + i * 105, Y: yCartes + 18, w: 114, h: 120, s: 89 / 114, e: {t: 40 + i}, children: (
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{height: 76 * DS, borderRadius: 30, background: CarteCoul, boxShadow: '0 12px 0 #3A2BB8, 0 30px 50px rgba(60,40,200,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ic n={ic} t={86} e={1.8} /></div>
        <div style={{...ui(25, ENCRE, 700), marginTop: 18}}>{t}</div><div style={{...ui(19, GRIS), marginTop: 4}}>{s}</div>
      </div>)})));
  // « Vous gardez la main. » (157 u) + pilules (étapes du Super Agent, elzak.ch)
  blocs.push(B({key: 'catT', X: xCat, Y: yCat, w: 157, h: 60, e: {t: 58}, children: <Ajuste lignes={['Vous gardez', 'la main.']} largeur={157} />}));
  ([[-175, yCat - 88, 'Analyser', '#E6F8EE', '#13804A', 'check', 62], [175, yCat - 70, 'Organiser', '#B9F5CF', '#0D5E36', 'dossier', 62], [0, yPil + 10, 'Votre accord', V, '#FFF', 'check', 66],
    [-260, yPil + 50, 'Préparer', '#3DD68C', '#FFF', 'mail', 70], [250, yPil + 40, 'Vérifier', '#C9C2FF', '#2A1E9C', 'etoile', 70]] as const).forEach(([x, y, t, f, co, ic, tt], i) =>
    blocs.push(B({key: 'pil' + i, X: x, Y: y, w: 130, h: 26, s: 0.6, e: {t: tt}, children: (
      <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center'}}><Pilule texte={t} fond={f} coul={co} px={i === 2 ? 34 : 27} ic={ic} /></div>)})));
  // « Réponses préparées. » (172 u) + 3 notifications de 187 u
  blocs.push(B({key: 'featT', X: xFeat, Y: yFeat, w: 172, h: 70, e: {t: 87}, children: <Ajuste lignes={['Réponses', 'préparées.']} largeur={150} ital align="left" />}));
  blocs.push(B({key: 'featS', X: xFeat, Y: yFeat + 62, w: 172, h: 40, e: {t: 89}, children: <Ajuste lignes={['Une réponse rédigée pour chaque', 'demande, sans envoi.']} largeur={150} fam={I} poids={500} coul={GRIS} align="left" esp={0} inter={1.35} />}));
  ([['Demande de devis', 'Réponse préparée · exemple', 0], ['Prise de rendez-vous', 'En attente de votre accord', 1], ['Question sur une facture', 'Réponse préparée · exemple', 2]] as const).forEach(([t, s, i]) =>
    blocs.push(B({key: 'notif' + i, X: xNotif + 10 + i * 12, Y: yNotif - 110 + i * 48, w: 250, h: 52, s: 187 / 250, z: 2 + i * 2, e: {t: 82 + i}, children: (
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#FFFFFF', border: `5px solid ${i === 2 ? V : LAV}`, boxShadow: '0 22px 40px rgba(60,40,200,0.25)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', boxSizing: 'border-box'}}>
        <div style={{width: 58, height: 58, borderRadius: 29, background: i === 1 ? '#C9C2FF' : '#EFEDFB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}><Ic n={i === 1 ? 'agenda' : 'mail'} t={32} c={V} /></div>
        <div><div style={ui(24, ENCRE, 700)}>{t}</div><div style={ui(19, i === 1 ? V : GRIS, 600)}>{s}</div></div>
      </div>)})));
  // « Nos réalisations. » (196 u) + 3 fiches (concepts / démo, tels qu'annoncés sur elzak.ch)
  blocs.push(B({key: 'whyT', X: xWhy, Y: yWhy, w: 196, h: 70, e: {t: 95}, children: <Ajuste lignes={['Nos', 'réalisations.']} largeur={196} />}));
  ([['Nordlys', 'Refuge pour observer les aurores boréales', 'Concept · marque fictive', -190, 10], ['Agrumi', 'Boutique de gamelles en céramique pour chiens', 'Concept · marque fictive', 190, 30], ['Atelier', 'CRM automatisé pour un garage : vue 3D, réparations et stock', 'Démo · données fictives', -20, 150]] as const).forEach(([n, d, m, x, dy], i) =>
    blocs.push(B({key: 'real' + i, X: xWhy + x, Y: yCit + dy, w: 175, h: 105, s: 0.95, e: {t: 106 + i * 2}, children: (
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{...ui(23, ENCRE), fontStyle: 'italic'}}>« {d} »</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18}}><span style={{width: 50, height: 50, borderRadius: 25, background: ['#C9C2FF', '#F6B48A', '#3DD68C'][i]}} />
          <div><div style={ui(22, ENCRE, 700)}>{n}</div><div style={ui(17, GRIS)}>{m}</div></div></div>
      </div>)})));
  // « Automatiser l'administratif. » (321 u) + icônes d'outils
  blocs.push(B({key: 'toolsT', X: xTools, Y: yTools, w: 321, h: 90, e: {t: 117}, children: <Ajuste lignes={['Automatiser', 'l’administratif.']} largeur={321} />}));
  blocs.push(B({key: 'toolsS', X: xTools, Y: yTools + 66, w: 330, h: 20, e: {t: 119}, children: <Ajuste lignes={['Racontez-nous une tâche qui vous prend du temps.']} largeur={230} fam={I} poids={500} coul={GRIS} esp={0} />}));
  ([['mail', -230, 140, '#5B4BF0'], ['agenda', 70, 175, '#3DD68C'], ['tableur', 250, 125, '#111114'], ['facture', -70, 250, '#8C80FF'], ['message', -270, 320, '#3DD68C'], ['dossier', 210, 310, '#5B4BF0']] as const).forEach(([n, x, dy, f], i) =>
    blocs.push(B({key: 'tool' + i, X: xTools + x, Y: yTools + dy, w: 40, h: 40, s: 1.1, e: {t: 120 + i}, children: (
      <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: f, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 26px rgba(17,17,20,0.2)'}}><Ic n={n} t={62} e={2} /></div>)})));
  // « Questions fréquentes. » (≥ 228 u, entre par la gauche) + questions réelles d'elzak.ch
  blocs.push(B({key: 'faqT', X: xFaq, Y: yFaq, w: 260, h: 90, e: {t: 137, type: 'gauche'}, children: <Ajuste lignes={['Questions', 'fréquentes.']} largeur={260} ital align="left" />}));
  ['Faut-il changer nos outils ?', 'Où sont hébergées les données ?', 'Combien cela coûte-t-il ?', 'À qui appartiennent le code et les données ?', 'Que se passe-t-il si l’assistant se trompe ?'].forEach((q, i) =>
    blocs.push(B({key: 'q' + i, X: xFaq + 420, Y: yQ - 70 + i * 32, w: 360, h: 28, s: 0.95, e: {t: 141 + i}, children: (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #DEDCE5', ...ui(25, ENCRE, 600)}}>
        <span><span style={{color: LAV, marginRight: 14}}>0{i + 1}</span>{q}</span><span style={{color: V, fontSize: 34}}>+</span></div>)})));
  // « Chiffrage sur mesure. » (444 u) — aucun prix
  blocs.push(B({key: 'prixT', X: xPrix, Y: yPrix, w: 444, h: 50, e: {t: 158}, children: <Ajuste lignes={['Chiffrage sur mesure.']} largeur={444} />}));
  blocs.push(B({key: 'prixS', X: xPrix, Y: yPrix + 52, w: 300, h: 20, e: {t: 160}, children: <Ajuste lignes={['Gratuit et sans engagement.']} largeur={240} fam={I} poids={500} coul={GRIS} esp={0} />}));
  ([[x0 + 170, y0, 'Réponse', 'sous 24 heures en semaine'], [x100 + 170, y100, 'Questions', 'écrites pour lever les zones floues']] as const).forEach(([x, y, t, s], i) =>
    blocs.push(B({key: 'col' + i, X: x, Y: y + 120, w: 120, h: 120, s: 407 / 120, e: {t: 178}, children: (
      <div style={{position: 'absolute', inset: 0}}>
        <div style={titre(36)}>{t}</div><div style={{...ui(16, GRIS), marginTop: 6}}>{s}</div>
        <div style={{height: 22, borderRadius: 11, background: ENCRE, marginTop: 14}} />
        {[0, 1, 2].map((k) => <div key={k} style={{height: 6, width: `${80 - k * 15}%`, borderRadius: 3, background: '#DEDCE5', marginTop: 14}} />)}
      </div>)})));
  blocs.push(B({key: 'prixC', X: xCarte, Y: yCarte, w: 150, h: 200, s: 489 / 150, z: 4, e: {t: 167}, children: (
    <div style={{position: 'absolute', inset: 0, borderRadius: 32, background: CarteCoul, boxShadow: '0 12px 0 #3A2BB8, 0 40px 70px rgba(60,40,200,0.35)', padding: '30px 26px', boxSizing: 'border-box'}}>
      <div style={{...titre(40, '#FFF')}}>Proposition écrite</div>
      <div style={{background: '#FFF', borderRadius: 999, padding: '12px 0', textAlign: 'center', marginTop: 22, ...ui(18, V, 700)}}>Commencer ma demande</div>
      {['Périmètre détaillé', 'Prix ferme', 'Calendrier', 'Réponse sous 24 h'].map((x) => (
        <div key={x} style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 18, ...ui(19, '#FFF', 600)}}><Ic n="check" t={22} e={2.6} />{x}</div>))}
    </div>)}));
  // dalle finale violette (≥ 1 927 u) : « Qu'aimeriez-vous ne plus faire vous-même ? » (585 u) + ELZAK géant (1 596 u)
  blocs.push(B({key: 'fin', X: xNom, Y: (yPret + yNom) / 2 + 80, w: 2100 / 8, h: (yNom - yPret + 760) / 8, s: 8, children: (
    <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: CarteCoul, boxShadow: '0 9px 0 #3A2BB8'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: 'radial-gradient(100% 40% at 50% 0%, rgba(255,255,255,0.2), rgba(255,255,255,0) 70%)'}} /></div>)}));
  blocs.push(B({key: 'pretT', X: xPret, Y: yPret, w: 585, h: 160, e: {t: 184}, children: <Ajuste lignes={['Qu’aimeriez-vous ne plus', 'faire vous-même ?']} largeur={585} coul="#FFFFFF" />}));
  blocs.push(B({key: 'pretB', X: xPret, Y: yPret + 125, w: 200, h: 40, s: 0.9, e: {t: 187}, children: (
    <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center'}}><div style={{background: '#FFF', borderRadius: 999, padding: '18px 34px', ...ui(26, V, 700)}}>Demander un devis</div></div>)}));
  blocs.push(B({key: 'nom', X: xNom, Y: yNom, w: 1596 / 2.5, h: 420 / 2.5, s: 2.5, z: 3, e: {t: 197}, children: <Ajuste lignes={['ELZAK']} largeur={1596 / 2.5} poids={900} coul="#FFFFFF" esp={-0.02} />}));
  return <>{blocs}</>;
};


// ---------- carte de fin (mesurée : noir à 311, image figée assombrie à ≈ 25 % dès 312, logo ×1,09 → ×0,91 → ×1) ----------
const LOGO_L = {312: 125, 313: 129, 314: 135, 316: 137, 317: 139, 319: 133, 320: 115, 322: 115, 323: 119, 325: 121, 326: 127};
const Fin: React.FC<{r: number}> = ({r}) => {
  const l = tab(LOGO_L, r) * 1.5;
  const deg = ss((r - 322) / 14) * (1 - ss((r - 386) / 14));
  const ang = (r - 322) * 3;
  const yT = tab({317: 1152, 320: 1117, 326: 1134}, r);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(7,7,10,0.76)'}} />
      <div style={{position: 'absolute', left: 540 - l / 2, top: 905 - l / 2, width: l, height: l}}>
        <svg width={l} height={l} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
          <defs><linearGradient id="oe-deg" x1="0" y1="1" x2="1" y2="0" gradientTransform={`rotate(${ang} 0.5 0.5)`}><stop offset="0" stopColor="#4468DE" /><stop offset="0.45" stopColor={V} /><stop offset="0.75" stopColor="#C93FD4" /><stop offset="1" stopColor="#F0A6F7" /></linearGradient></defs>
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="#FFFFFF" strokeWidth={8.5} />
          <rect x={5} y={5} width={90} height={90} rx={26} fill="none" stroke="url(#oe-deg)" strokeWidth={8.5} opacity={deg} />
          <g transform="translate(22 22) scale(0.875)"><RobotTraits coul="#FFFFFF" /></g>
          <g transform="translate(22 22) scale(0.875)" opacity={deg}><RobotTraits coul="url(#oe-deg)" /></g>
        </svg>
      </div>
      {r >= 317 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: yT - 29, textAlign: 'center'}}>
          <div style={{fontFamily: BEBAS, fontSize: 64, color: '#FFFFFF', letterSpacing: '0.02em', lineHeight: 0.9}}>@ZACHARY.CMJ</div>
          {r >= 326 && <div style={{fontFamily: I, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.72)', marginTop: 22, opacity: ss((r - 326) / 6)}}>Commente <span style={{color: LAV}}>DEVIS</span> · elzak.ch · Sion, Valais</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- montage ----------
const Scene: React.FC = () => {
  const fr = useCurrentFrame();
  if (fr >= 311 && fr < 312) return <AbsoluteFill style={{background: '#000'}} />;
  const r = fr >= 312 ? 310 : fr;
  const c = camera(r);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#ECEAF1'}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #F3F2F6 0%, #ECEAF1 45%, #C9BCF7 80%, #9C8BF6 100%)'}} />
      <div style={{position: 'absolute', inset: 0, perspective: `${PERS}px`, perspectiveOrigin: '540px 960px'}}>
        <Page r={r} c={c} />
      </div>
      {fr >= 312 && <Fin r={fr} />}
    </AbsoluteFill>
  );
};

const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    const f = [new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(BEBAS, `url(${staticFile('fonts/bebas-neue-latin.woff2')})`)];
    Promise.all(f.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); setPret(true);}).catch(() => setPret(true));
  }, [h]);
  useEffect(() => {if (pret) continueRender(h);}, [pret, h]);
  return pret;
};
const Film: React.FC<{flou: boolean}> = ({flou}) => {
  const pret = usePolices();
  if (!pret) return null;
  return flou ? <CameraMotionBlur samples={6} shutterAngle={180}><Scene /></CameraMotionBlur> : <Scene />;
};
export const FilmOrdiElzak: React.FC = () => <Film flou />;
export const FilmOrdiElzakBrouillon: React.FC = () => <Film flou={false} />;

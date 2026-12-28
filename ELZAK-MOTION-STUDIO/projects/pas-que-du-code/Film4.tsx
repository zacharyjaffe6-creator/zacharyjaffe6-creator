// V4 (18.12.2026) : un mot sur CHAQUE tic du son jusqu'au silence (9,47 et 9,71 s étaient vides) : le mot final se construit
// plus lentement « au / auto. / automa / automati / automatis / automatise. / automatise. » ; fondu vers la carte dans le silence
// (9,78–10,0 s), « Commente DEVIS » sur le gros impact (10,0 s).
// V3 (18.12.2026) : fin adoucie — plus d'écran vide ni de coupe sèche : « automatise. » s'efface (flou + léger zoom) pendant
// que le fond glisse du clair au gris de la carte ; la carte apparaît en douceur, dérive lentement, fondu au noir long à la fin.
// V2 (18.12.2026, retours de Zachary) : plus de filigrane robot + pseudo (celui de la référence ne servait qu'à protéger
// son auteur : on ne le copie pas) ; motifs discrets dans le fond (cercles, pointillés, taches) ; les mots forment une vraie
// phrase ; carte de fin ELZAK (« Commente DEVIS ») au lieu d'une copie de la carte Instagram.
// « Pas que du code » — adaptation ELZAK de la référence typo cinétique (@YP.MOTIONSTUDIO, 720x1280, 30 i/s, 13,4 s).
// Même construction que la référence : un mot par coupe, fond clair / noir en alternance, mots centrés, petit mot posé
// au-dessus d'un mot géant pour les 2 premières phrases, liste de mots qui accélère, mot final construit lettre par lettre
// (« au / auto. / automa / automatise. »), écran vide, carte de fin gris foncé où le pictogramme se remplit d'un dégradé.
// Différences voulues : texte ELZAK en français, robot ELZAK à la place du logo Instagram (aucune marque tierce),
// coupes calées sur les attaques du son choisi par Zachary (rendyr.video, ajouté dans Instagram, jamais intégré ici).
// Format : 1080x1920 (référence ×1,5), 30 i/s comme la référence.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

export const FILM4 = {w: 1080, h: 1920, fps: 30, duree: 14.5};
const FPS = 30;
const H = 'Hanken ELZAK', I = 'Inter ELZAK';
const V = '#5B4BF0';
const CLAIR = '#F4F4F5', NOIR = '#050506', GRIS_FIN = '#3C3C3E';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - k, 4);
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const pr = (t: number, a: number, d: number, e: (k: number) => number = eo) => e(cl((t - a) / d));

// ---------- plans : attaques du son (librosa, musique.wav) arrondies à l'image ----------
type Entree = 'flou' | 'glisse' | 'tord' | 'net';
type Plan = {t: number; fond: 'clair' | 'noir'; petit?: string; mot: string; geant?: boolean; entree: Entree; point?: boolean};
const A = [0.19, 0.84, 1.42, 1.97, 2.48, 2.97, 3.39, 3.83, 4.25, 4.62, 4.99, 5.34, 5.74, 6.06, 6.39, 6.71, 7.01, 7.31, 7.59, 7.89,
  8.17, 8.43, 8.68, 8.96, 9.22, 9.47, 9.71];
// phrase : « Pas que du code. On crée des logiciels sur mesure, des sites, des CRM, des agents IA pour ton entreprise.
// Et on automatise. »
const LISTE = ['des', 'logiciels', 'sur mesure,', 'des', 'sites,', 'des', 'CRM,', 'des', 'agents IA', 'pour', 'ton',
  'entreprise.', 'Et', 'on'];
const ENTREES: Entree[] = ['net', 'tord', 'net', 'glisse', 'net', 'flou', 'net', 'tord', 'net', 'net', 'glisse', 'net', 'net', 'flou'];
const PLANS: Plan[] = [
  {t: 0, fond: 'clair', mot: 'pas', entree: 'flou'},
  {t: A[1], fond: 'noir', petit: 'pas', mot: 'que', geant: true, entree: 'net'},
  {t: A[2], fond: 'clair', mot: 'du', entree: 'glisse'},
  {t: A[3], fond: 'noir', petit: 'du', mot: 'code', geant: true, entree: 'net'},
  {t: A[4], fond: 'clair', mot: 'on', geant: true, entree: 'net'},
  {t: A[5], fond: 'noir', mot: 'crée', entree: 'tord'},
  ...LISTE.map((m, i): Plan => ({t: A[6 + i], fond: i % 2 === 0 ? 'clair' : 'noir', mot: m, entree: ENTREES[i]})),
  {t: A[20], fond: 'clair', mot: 'au', entree: 'net'},
  {t: A[21], fond: 'noir', mot: 'auto.', entree: 'net', point: true},
  {t: A[22], fond: 'clair', mot: 'automa', entree: 'net'},
  {t: A[23], fond: 'noir', mot: 'automati', entree: 'net'},
  {t: A[24], fond: 'clair', mot: 'automatis', entree: 'net'},
  {t: A[25], fond: 'noir', mot: 'automatise.', entree: 'net', point: true},
  {t: A[26], fond: 'clair', mot: 'automatise.', entree: 'net', point: true},
];
const T_CARTE = 10.0;  // carte de fin : sur le gros impact du son
const T_HIT = 10.0;    // gros impact du son : le robot se remplit du dégradé
const T_NOIR = 13.8;   // début du fondu au noir (0,7 s)
const T_SORT = 9.78;   // « automatise. » commence à s'effacer
const melange = (a: string, b: string, k: number) => {
  const q = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const A = q(a), B = q(b);
  return `rgb(${A.map((v, i) => Math.round(L(v, B[i], cl(k)))).join(',')})`;
};

// grain : poussières fixes par plan (comme la référence)
const graine = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Poussiere: React.FC<{plan: number; coul: string}> = ({plan, coul}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 26}, (_, i) => {
      const k = plan * 97 + i * 13;
      return <circle key={i} cx={graine(k) * 1080} cy={graine(k + 1) * 1920} r={0.8 + graine(k + 2) * 1.8} fill={coul} opacity={0.18 + graine(k + 3) * 0.35} />;
    })}
  </svg>
);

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
const RobotDegrade: React.FC<{taille: number; angle: number}> = ({taille, angle}) => {
  const g = 'url(#pqc4-degrade)';
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible', display: 'block'}}>
      <defs><linearGradient id="pqc4-degrade" x1="6" y1="62" x2="58" y2="2" gradientUnits="userSpaceOnUse" gradientTransform={`rotate(${angle} 32 32)`}>
        <stop offset="0" stopColor="#4468DE" /><stop offset="0.45" stopColor={V} /><stop offset="0.75" stopColor="#C93FD4" /><stop offset="1" stopColor="#F0A6F7" />
      </linearGradient></defs>
      <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={g} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={g} />
      <path d="M32 13V6" stroke={g} strokeWidth={2.6 * 1.25} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={g} />
      <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={g} strokeWidth={3 * 1.25} strokeLinecap="round" />
      <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={g} strokeWidth={3.1 * 1.25} strokeLinecap="round" />
      <rect x="14" y="17" width="36" height="32" rx="13" fill="none" stroke={g} strokeWidth={3.1 * 1.25} />
      <circle cx="25" cy="33" r="3.4" fill={g} /><circle cx="39" cy="33" r="3.4" fill={g} />
    </svg>
  );
};

// décor de fond : petits motifs (cercles au trait, cercles pointillés, points, taches organiques) qui changent à chaque
// coupe et dérivent très lentement ; tenus hors de la bande du texte (y ≈ 760–1180)
const Decor: React.FC<{plan: number; clair: boolean; t: number}> = ({plan, clair, t}) => {
  const c = clair ? '#16161A' : '#EDEDF2';
  const o = clair ? 0.13 : 0.16;
  const els: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const k = plan * 53 + i * 17;
    const x = 80 + graine(k) * 920;
    const haut = graine(k + 1) < 0.5;
    const y = haut ? 250 + graine(k + 2) * 460 : 1230 + graine(k + 2) * 430;
    const r = 18 + graine(k + 3) * 70;
    const dx = Math.sin(t * 0.7 + i) * 6, dy = Math.cos(t * 0.6 + i * 2) * 6;
    const type = Math.floor(graine(k + 4) * 5);
    const tr = `translate(${x + dx} ${y + dy}) rotate(${graine(k + 5) * 360 + t * 8})`;
    if (type === 0) els.push(<circle key={i} transform={tr} r={r} fill="none" stroke={c} strokeWidth={3} />);
    if (type === 1) els.push(<circle key={i} transform={tr} r={r} fill="none" stroke={c} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />);
    if (type === 2) els.push(<circle key={i} transform={tr} r={6 + graine(k + 6) * 10} fill={c} />);
    if (type === 3) {
      // tache : contour organique à 8 lobes
      const pts = Array.from({length: 8}, (_, j) => { const a = (j / 8) * Math.PI * 2; const rr = r * (0.7 + graine(k + 10 + j) * 0.5); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
      let d = '';
      pts.forEach((p, j) => { const q = pts[(j + 1) % 8]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (j === 0 ? `M${(pts[7][0] + p[0]) / 2} ${(pts[7][1] + p[1]) / 2}` : '') + ` Q${p[0]} ${p[1]} ${m[0]} ${m[1]}`; });
      els.push(<path key={i} transform={tr} d={d + 'Z'} fill={c} opacity={0.55} />);
    }
    if (type === 4) els.push(<g key={i} transform={tr}><circle r={r * 0.5} fill="none" stroke={c} strokeWidth={3} /><circle r={r * 0.9} fill="none" stroke={c} strokeWidth={2} /></g>);
  }
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>{els}</svg>;
};

// un mot : corps de la référence (×1,5) — mot courant 190 px, mot géant ~560 px ; réduit si trop large
const ESP = -0.045;
let ctx: CanvasRenderingContext2D | null = null;
const largeur = (txt: string, px: number) => {
  if (typeof document === 'undefined') return txt.length * px * 0.55;
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  ctx!.font = `700 ${px}px "${H}"`;
  return ctx!.measureText(txt).width + ESP * px * (txt.length - 1);
};
const Mot: React.FC<{txt: string; px: number; coul: string; point?: boolean}> = ({txt, px, coul, point}) => {
  const corps = point && txt.endsWith('.') ? txt.slice(0, -1) : txt;
  return (
    <span style={{fontFamily: H, fontWeight: 700, fontSize: px, letterSpacing: `${ESP}em`, color: coul, lineHeight: 1, whiteSpace: 'nowrap'}}>
      {corps}{point && txt.endsWith('.') ? <span style={{color: V}}>.</span> : null}
    </span>
  );
};

const ScenePlan: React.FC<{p: Plan; i: number; t: number}> = ({p, i, t}) => {
  const clair = p.fond === 'clair';
  const encre = clair ? '#0B0B0C' : '#F7F7F8';
  const dt = t - p.t;
  // entrées de 2–4 images, puis mot quasi immobile (poussée minime)
  let filtre = 'none', tf = '';
  if (p.entree === 'flou') { const b = L(16, 0, pr(dt, 0, 0.2)); filtre = b > 0.2 ? `blur(${b}px)` : 'none'; }
  if (p.entree === 'glisse') { const k = pr(dt, 0, 0.1); tf = `translateX(${L(-70, 0, k)}px)`; const b = L(14, 0, k); filtre = b > 0.2 ? `blur(${b}px)` : 'none'; }
  if (p.entree === 'tord') { const k = pr(dt, 0, 0.1); tf = `skewX(${L(-22, 0, k)}deg) scaleY(${L(1.25, 1, k)})`; const b = L(5, 0, k); filtre = b > 0.2 ? `blur(${b}px)` : 'none'; }
  const pousse = 1 + 0.012 * cl(dt / 0.6);
  // sortie du dernier mot : disparition rapide (écran vide)
  // dernier plan : le mot s'efface en douceur (flou + zoom léger) et le fond glisse vers le gris de la carte
  const dernier = i === PLANS.length - 1;
  const ks = dernier ? pr(t, T_SORT, 0.2, eio) : 0;
  const kf = dernier ? pr(t, T_SORT + 0.04, T_CARTE - T_SORT - 0.04, eio) : 0;
  const o = 1 - ks;
  if (dernier && ks > 0) { filtre = `blur(${L(0, 14, ks)}px)`; tf = `scale(${L(1, 1.07, ks)})`; }
  // mise en page
  let contenu: React.ReactNode;
  if (p.geant) {
    const px = Math.min(560, 900 / Math.max(1, largeur(p.mot, 560) / 560));
    const lg = largeur(p.mot, px);
    contenu = (
      <div style={{position: 'absolute', left: (1080 - lg) / 2, top: 1130 - px * 0.98, width: lg}}>
        {p.petit ? <div style={{position: 'absolute', left: px * 0.02, top: px * 0.02 - 120}}><Mot txt={p.petit} px={150} coul={encre} /></div> : null}
        <Mot txt={p.mot} px={px} coul={encre} />
      </div>
    );
  } else {
    const px = Math.min(190, 930 / Math.max(1, largeur(p.mot, 190) / 190));
    contenu = <div style={{position: 'absolute', left: 0, right: 0, top: 981 - px * 0.74, textAlign: 'center'}}><Mot txt={p.mot} px={px} coul={encre} point={p.point} /></div>;
  }
  return (
    <AbsoluteFill style={{background: dernier ? melange(CLAIR, GRIS_FIN, kf) : clair ? CLAIR : NOIR}}>
      <AbsoluteFill style={{opacity: 1 - kf}}><Poussiere plan={i} coul={clair ? '#2A2A2E' : '#D8D8DE'} /><Decor plan={i} clair={clair} t={t} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: o, filter: filtre, transform: `${tf} scale(${pousse})`, transformOrigin: '540px 960px'}}>{contenu}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// carte de fin ELZAK : robot signature (petit), « Commente » puis « DEVIS » violet au gros impact, elzak.ch · Sion, Valais
const Carte: React.FC<{t: number}> = ({t}) => {
  const dt = t - T_CARTE;
  const a1 = pr(dt, 0, 0.3), a2 = pr(t, T_HIT + 0.1, 0.28), a3 = pr(t, T_HIT + 0.3, 0.5);
  const derive = L(1, 1.03, cl((t - T_CARTE) / (FILM4.duree - T_CARTE)));
  const oDecor = pr(dt, 0, 0.5);
  const fl = (k: number) => (k < 0.98 ? `blur(${L(10, 0, k)}px)` : 'none');
  const noir = pr(t, T_NOIR, 0.7, eio);
  return (
    <AbsoluteFill style={{background: GRIS_FIN}}>
      <AbsoluteFill style={{opacity: oDecor}}><Decor plan={77} clair={false} t={t} /></AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${derive})`}}>
      <div style={{position: 'absolute', left: 540 - 45, top: 650, opacity: a1, filter: fl(a1)}}><Robot taille={90} coul="#FFFFFF" trait={1.2} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: a1, filter: fl(a1), transform: `scale(${L(0.94, 1, a1)})`}}>
        <Mot txt="Commente" px={150} coul="#FFFFFF" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center', opacity: a2, filter: fl(a2), transform: `scale(${L(1.12, 1, a2)})`}}>
        <Mot txt="DEVIS" px={270} coul={V} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: a3 * 0.85, fontFamily: I, fontWeight: 500,
        fontSize: 38, letterSpacing: 1, color: '#FFFFFF'}}>elzak.ch · Sion, Valais</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: noir}} />
    </AbsoluteFill>
  );
};

const Film: React.FC = () => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    Promise.all([new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})]
      .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => { ctx = null; setPret(true); continueRender(poignee); });
  }, [poignee]);
  const t = useCurrentFrame() / FPS;
  if (!pret) return <AbsoluteFill style={{background: CLAIR}} />;
  // instant de coupe arrondi à l'image (la coupe tombe sur l'image de l'attaque)
  const coupe = (x: number) => Math.round(x * FPS) / FPS - 1e-6;
  let idx = 0;
  for (let i = 0; i < PLANS.length; i++) if (t >= coupe(PLANS[i].t)) idx = i;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < coupe(T_CARTE) ? (
        <ScenePlan p={PLANS[idx]} i={idx} t={t} />
      ) : <Carte t={t} />}
    </AbsoluteFill>
  );
};
export const FilmPasQueDuCode4: React.FC = () => <Film />;

// « Pas que du code » — adaptation ELZAK de la référence typo cinétique (@YP.MOTIONSTUDIO, 720x1280, 30 i/s, 13,4 s).
// Même construction que la référence : un mot par coupe, fond clair / noir en alternance, mots centrés, petit mot posé
// au-dessus d'un mot géant pour les 2 premières phrases, liste de mots qui accélère, mot final construit lettre par lettre
// (« au / auto. / automa / automatise. »), écran vide, carte de fin gris foncé où le pictogramme se remplit d'un dégradé.
// Différences voulues : texte ELZAK en français, robot ELZAK à la place du logo Instagram (aucune marque tierce),
// coupes calées sur les attaques du son choisi par Zachary (rendyr.video, ajouté dans Instagram, jamais intégré ici).
// Format : 1080x1920 (référence ×1,5), 30 i/s comme la référence.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

export const FILM = {w: 1080, h: 1920, fps: 30, duree: 13.5};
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
  8.17, 8.43, 8.68, 8.96, 9.22];
const LISTE = ['logiciels', 'sites', 'CRM', 'outils', 'agents IA', 'sur mesure', 'précision', 'énergie', 'design', 'rythme',
  'idées', 'impact', 'solutions', 'détails'];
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
  {t: A[23], fond: 'noir', mot: 'automatise.', entree: 'net', point: true},
  {t: A[24], fond: 'clair', mot: 'automatise.', entree: 'net', point: true},
];
const T_VIDE = 9.47;   // le mot final disparaît (écran clair vide)
const T_CARTE = 9.71;  // carte de fin (dernière attaque avant le silence)
const T_HIT = 10.0;    // gros impact du son : le robot se remplit du dégradé
const T_NOIR = 13.3;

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
  const g = 'url(#pqc-degrade)';
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible', display: 'block'}}>
      <defs><linearGradient id="pqc-degrade" x1="6" y1="62" x2="58" y2="2" gradientUnits="userSpaceOnUse" gradientTransform={`rotate(${angle} 32 32)`}>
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

// filigrane : petit robot + pseudo, à droite au-dessus du texte (place du filigrane de la référence : y 598–749 px)
const Filigrane: React.FC<{coul: string; o: number}> = ({coul, o}) => (
  <div style={{position: 'absolute', right: 108, top: 590, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
    <Robot taille={66} coul={coul} trait={1.2} />
    <div style={{marginTop: 34, fontFamily: I, fontWeight: 700, fontSize: 27, letterSpacing: 0.4, color: coul, transform: 'scaleX(0.84)',
      transformOrigin: 'right center', whiteSpace: 'nowrap'}}>@ZACHARY.CMJ</div>
  </div>
);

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
  const o = i === PLANS.length - 1 ? 1 - pr(t, T_VIDE - 0.1, 0.1) : 1;
  const opFili = clair ? 0.32 : 0.9;
  const coulFili = clair ? '#9C9CA3' : '#FFFFFF';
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
    <AbsoluteFill style={{background: clair ? CLAIR : NOIR}}>
      <Poussiere plan={i} coul={clair ? '#2A2A2E' : '#D8D8DE'} />
      <Filigrane coul={coulFili} o={opFili} />
      <AbsoluteFill style={{opacity: o, filter: filtre, transform: `${tf} scale(${pousse})`, transformOrigin: '540px 960px'}}>{contenu}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// carte de fin : gris foncé, robot blanc qui apparaît, se remplit du dégradé ELZAK au hit, redevient blanc
const Carte: React.FC<{t: number}> = ({t}) => {
  const dt = t - T_CARTE;
  const s = L(0.82, 1, pr(dt, 0, 0.22));
  const b = L(10, 0, pr(dt, 0, 0.15));
  const deg = pr(t, T_HIT, 0.35, eio) * (1 - pr(t, 11.15, 0.45, eio));
  const angle = L(-60, 120, cl((t - T_HIT) / 1.6));
  const oPseudo = pr(dt, 0.08, 0.2);
  const noir = pr(t, T_NOIR - 0.08, 0.08);
  return (
    <AbsoluteFill style={{background: GRIS_FIN}}>
      <div style={{position: 'absolute', left: 540 - 105, top: 795, width: 210, height: 210, transform: `scale(${s})`, filter: b > 0.2 ? `blur(${b}px)` : 'none'}}>
        <div style={{position: 'absolute', inset: 0}}><Robot taille={210} coul="#FFFFFF" trait={1.15} /></div>
        <div style={{position: 'absolute', inset: 0, opacity: deg}}><RobotDegrade taille={210} angle={angle} /></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1128, textAlign: 'center', opacity: oPseudo, fontFamily: I, fontWeight: 700,
        fontSize: 40, letterSpacing: 0.6, color: '#FFFFFF'}}><span style={{display: 'inline-block', transform: 'scaleX(0.86)'}}>@ZACHARY.CMJ</span></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', opacity: oPseudo * 0.62, fontFamily: I, fontWeight: 500,
        fontSize: 30, letterSpacing: 1.2, color: '#FFFFFF'}}>elzak.ch · Sion, Valais</div>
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
        t >= coupe(T_VIDE) ? <AbsoluteFill style={{background: CLAIR}}><Poussiere plan={99} coul="#2A2A2E" /></AbsoluteFill>
          : <ScenePlan p={PLANS[idx]} i={idx} t={t} />
      ) : <Carte t={t} />}
    </AbsoluteFill>
  );
};
export const FilmPasQueDuCode: React.FC = () => <Film />;

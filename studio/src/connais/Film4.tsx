import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Carte2, CW2, CH2} from './Cartes2';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Fonts} from '../elzak2/fx';
import {RobotMono, Pointeur, Icone} from '../connect2/ui';

// V4 : plus d'entrain — messages courts qui arrivent « portés par le vent » (caméra qui pousse, flou de vitesse
// directionnel), transitions sans coupe entre les scènes, matière « liquid glass » (verre dépoli + reflets).
// V3 : messages qui restent plus longtemps à l'écran (temps de lecture) + le vrai site filmé sur ORDINATEUR.
// V2 : cartes animées qui expliquent chaque service (Cartes2.tsx) + vrai enregistrement d'écran du site dans le téléphone.
// « Tu connais pas un développeur à Sion ? » — adaptation ELZAK de la pub Burger King (kreatively.ke) :
// mêmes enchaînements (bulles → barre de recherche → carrousel → ticket → pilule noire → objet → slogan → logo),
// monde clair de la référence, accent unique violet ELZAK. Aucune donnée inventée : services et phrases d'elzak.ch.

export const FPS = 60;
export const DUREE = 23.8;
export const TOTAL = Math.round(DUREE * FPS);

const V = '#5B4BF0';
const ENCRE = '#111114';
const GRIS = '#6B6A73';
const FOND = '#E7E6EB';
const SANS = "'Inter', sans-serif";
const DISPLAY = "'Hanken Grotesk', 'Inter', sans-serif";

const bz = (a: number, b: number, c: number, d: number) => Easing.bezier(a, b, c, d);
const OUT = bz(0.16, 1, 0.3, 1);
const IN = bz(0.7, 0, 0.84, 0);
const INOUT = bz(0.76, 0, 0.24, 1);
const BACK = bz(0.34, 1.45, 0.64, 1); // petit dépassement, comme la référence
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const L = (a: number, b: number, t: number) => a + (b - a) * t;
const pr = (s: number, a: number, d: number, e = OUT) =>
  interpolate(s, [a, a + d], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const vit = (s: number, a: number, d: number, e = OUT) => Math.abs(pr(s, a, d, e) - pr(s - 1 / FPS, a, d, e));

// ───────── temps (s) ─────────
export const PAS = 0.95; // temps par carte du carrousel
export const T = {
  b1: 0.1, b1o: 1.3,
  b1b: 1.3, b1bo: 2.75,
  b2: 2.75, b2o: 3.75,
  b2b: 3.75, b2bo: 5.0,
  b3: 5.0, b3o: 6.0,
  b4: 6.0, barre: 6.75,
  frappe: 7.15, clicBarre: 8.25, pilule: 8.45, carte: 8.65,
  carrousel: 8.95, clicCarte: 13.4,
  devis: 13.65, clicDevis: 14.85, noir: 15.25,
  objet: 16.3, icones: 16.7, envol: 19.45,
  slogan: 19.6, logo: 20.85, fin: 21.85, devisMot: 22.4,
};

/* ───────── texte en vague (lettres qui montent une à une, flou) ───────── */
const Vague: React.FC<{s: number; t: number; txt: string; pas?: number; style?: React.CSSProperties}> = ({s, t, txt, pas = 0.018, style}) => {
  // lettres groupées par mot (aucune coupure au milieu d'un mot)
  let n = 0;
  const mots = txt.split(/(\s+)/);
  return (
    <span style={style}>
      {mots.map((m, j) => (
        <span key={j} style={{display: 'inline-block', whiteSpace: 'pre'}}>
          {m.split('').map((c, i) => {
            const k = pr(s, t + n++ * pas, 0.45);
            return (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp(k * 2), transform: `translateY(${(1 - k) * 34}px) scale(${L(0.6, 1, k)})`, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined}}>
                {c}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
};

/* ───────── VENT : calque déplacé par la caméra, flou de vitesse dans le sens du mouvement ───────── */
type Pose = {x: number; y: number; r?: number; sc?: number; o?: number};
const Vent: React.FC<{id: string; s: number; f: (t: number) => Pose; style?: React.CSSProperties; flouX?: number; flouY?: number; children: React.ReactNode}> = ({id, s, f, style, flouX = 0, flouY = 0, children}) => {
  const a = f(s);
  const b = f(s - 1 / FPS);
  const bx = Math.min(90, Math.abs(a.x - b.x) * 0.6 + flouX);
  const by = Math.min(90, Math.abs(a.y - b.y) * 0.6 + flouY);
  const on = bx + by > 0.8;
  return (
    <>
      {on && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <defs>
            <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div style={{position: 'absolute', inset: 0, ...style, opacity: a.o ?? 1, transform: `translate(${a.x}px, ${a.y}px) rotate(${a.r ?? 0}deg) scale(${a.sc ?? 1})`, filter: on ? `url(#${id})` : undefined}}>
        {children}
      </div>
    </>
  );
};
/** entrée portée (arrive vite, se pose) + sortie aspirée (accélère), dans le sens de la caméra */
const porte = (t: number, a: number, b: number, din: [number, number, number], dout: [number, number, number], dIn = 0.5, dOut = 0.3): Pose => {
  const k = pr(t, a, dIn, OUT);
  const ko = pr(t, b - 0.04, dOut, IN);
  return {
    x: (1 - k) * din[0] + ko * dout[0], y: (1 - k) * din[1] + ko * dout[1], r: (1 - k) * din[2] + ko * dout[2],
    sc: L(0.82, 1, k) * L(1, 0.92, ko), o: clamp(k * 5) * (1 - clamp((ko - 0.55) * 2.4)),
  };
};

/* ───────── LIQUID GLASS : verre dépoli, bord lumineux, reflet spéculaire ───────── */
const verre = (teinte: string, sombre = false): React.CSSProperties => ({
  background: sombre
    ? `linear-gradient(160deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.07) 100%), ${teinte}`
    : `linear-gradient(160deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 42%, rgba(255,255,255,0.38) 100%), ${teinte}`,
  // (pas de backdrop-filter : il se brouille sous le flou de vitesse ; le fond est déjà flou, le verre est simulé)
  border: `1.5px solid ${sombre ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)'}`,
  boxShadow: sombre
    ? 'inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.08), inset 0 0 30px rgba(140,128,255,0.18), 0 30px 70px rgba(20,16,60,0.35)'
    : 'inset 0 2px 1px rgba(255,255,255,1), inset 0 -3px 8px rgba(255,255,255,0.45), inset 0 0 26px rgba(255,255,255,0.35), 0 24px 60px rgba(40,30,120,0.16)',
});
/** reflet en arc (le « liquide » qui glisse sur le verre) */
const Reflet: React.FC<{s: number; r: number; fort?: number}> = ({s, r, fort = 1}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: '-60%', left: `${-60 + ((s * 22) % 220)}%`, width: '45%', height: '220%', transform: 'rotate(22deg)', background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${0.32 * fort}) 50%, rgba(255,255,255,0) 100%)`}} />
  </div>
);

/* ───────── bulle de message (V4 : portée par le vent, verre liquide) ───────── */
const Bulle4: React.FC<{id: string; s: number; a: number; b: number; moi: boolean; nom: string; txt: React.ReactNode; n: number; size?: number; top?: number; sortie?: 'vent' | 'barre'; centre?: boolean}> = ({id, s, a, b, moi, nom, txt, n, size = 58, top = 840, sortie = 'vent', centre = false}) => {
  if (s < a - 0.02 || s > b + 0.4) return null;
  const sens = moi ? 1 : -1;
  const f = (t: number): Pose => {
    if (sortie === 'barre') {
      const p = porte(t, a, 99, [sens * 620, 520, sens * 12], [0, 0, 0]);
      const ko = pr(t, b, 0.32, IN);
      return {...p, sc: (p.sc ?? 1) * L(1, 0.8, ko), o: (p.o ?? 1) * (1 - ko)};
    }
    return porte(t, a, b, [sens * 620, 520, sens * 12], [-sens * 260, -980, -sens * 7]);
  };
  const fond = moi ? `linear-gradient(160deg, #7A6CFF 0%, ${V} 55%, #4A3BD8 100%)` : 'rgba(255,255,255,0.30)';
  return (
    <Vent id={id} s={s} f={f}>
      <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: centre ? 'center' : moi ? 'flex-end' : 'flex-start', padding: '0 70px'}}>
        <div style={{maxWidth: 860, position: 'relative'}}>
          <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 500, color: GRIS, textAlign: moi ? 'right' : 'left', margin: '0 26px 12px'}}>{nom}</div>
          <div
            style={{
              position: 'relative', color: moi ? '#fff' : ENCRE, fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.16, letterSpacing: -0.5, padding: '30px 44px', borderRadius: 60,
              ...(moi
                ? {background: fond, boxShadow: 'inset 0 2px 1px rgba(255,255,255,0.55), inset 0 -6px 18px rgba(20,10,90,0.35), 0 26px 60px rgba(91,75,240,0.35)'}
                : verre('rgba(255,255,255,0.28)')),
            }}
          >
            <Reflet s={s + n * 0.7} r={60} fort={moi ? 0.8 : 1} />
            <div style={{position: 'relative'}}>{typeof txt === 'string' ? <Vague s={s} t={a + 0.05} txt={txt} pas={Math.min(0.014, 0.4 / txt.length)} /> : txt}</div>
          </div>
        </div>
      </div>
    </Vent>
  );
};

/* ───────── bulle de message ───────── */
const Bulle: React.FC<{s: number; a: number; b: number; moi: boolean; nom: string; txt: string; size?: number; w?: number}> = ({s, a, b, moi, nom, txt, size = 50, w = 820}) => {
  if (s < a - 0.02 || s > b + 0.4) return null;
  const k = pr(s, a, 0.55, BACK);
  const ko = pr(s, b, 0.32, IN);
  const flou = vit(s, a, 0.55) * 500 + ko * 22;
  const fond = moi ? V : '#C7C6CD';
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center',
        opacity: clamp(k * 3) * (1 - ko), transform: `translateX(${(moi ? 1 : -1) * (1 - k) * 160 + (moi ? -1 : 1) * ko * 60}px) scale(${L(0.55, 1, k) * L(1, 0.8, ko)})`,
        filter: flou > 0.4 ? `blur(${Math.min(20, flou).toFixed(1)}px)` : undefined,
      }}
    >
      <div style={{maxWidth: w, position: 'relative'}}>
        <div style={{fontFamily: SANS, fontSize: 36, color: GRIS, textAlign: moi ? 'right' : 'left', margin: '0 20px 10px'}}>{nom}</div>
        <div style={{background: fond, color: moi ? '#fff' : ENCRE, fontFamily: SANS, fontWeight: 500, fontSize: size, lineHeight: 1.22, padding: '26px 38px', borderRadius: 52, boxShadow: '0 18px 40px rgba(20,20,40,0.10)'}}>
          <Vague s={s} t={a + 0.08} txt={txt} pas={Math.min(0.018, 0.9 / txt.length)} />
        </div>
        {/* queue de la bulle */}
        <svg width={44} height={36} viewBox="0 0 44 36" style={{position: 'absolute', bottom: -4, [moi ? 'right' : 'left']: -10, transform: moi ? undefined : 'scaleX(-1)'}}>
          <path d="M0 0 C 4 20, 18 32, 44 34 C 30 26, 26 14, 26 0 Z" fill={fond} />
        </svg>
      </div>
    </div>
  );
};

/* ───────── curseur (main) ───────── */
const Curseur: React.FC<{x: number; y: number; press?: number; o?: number}> = ({x, y, press = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${1 - press * 0.15})`, transformOrigin: '0 0'}}>
    <Pointeur size={64} />
  </div>
);
/** trajectoire de curseur par images-clés (s, x, y) */
const traj = (s: number, k: [number, number, number][]) => {
  const ts = k.map((p) => p[0]);
  const opt = {easing: INOUT, extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
  return {x: interpolate(s, ts, k.map((p) => p[1]), opt), y: interpolate(s, ts, k.map((p) => p[2]), opt)};
};

/* ───────── cartes du carrousel : vraies pages de services d'elzak.ch ───────── */
const CARTES = [
  {titre: 'Site web', sous: 'elzak.ch/creation-site-internet', img: 's_site.jpg'},
  {titre: 'CRM sur mesure', sous: 'elzak.ch/crm-sur-mesure', img: 's_crm.jpg'},
  {titre: 'Automatisations', sous: 'elzak.ch/automatisation-entreprise', img: 's_auto.jpg'},
  {titre: 'Assistant IA', sous: 'elzak.ch/assistant-ia-entreprise', img: 's_ia.jpg'},
  {titre: 'Logiciel sur mesure', sous: 'elzak.ch/outils-sur-mesure-entreprise', img: 's_logiciel.jpg'},
];
const CW = 640, CH = 600, GAP = 50;
const Carte: React.FC<{c: (typeof CARTES)[0]; focus: number; press?: number}> = ({c, focus, press = 0}) => (
  <div
    style={{
      width: CW, height: CH, background: '#fff', borderRadius: 56, padding: 26, boxSizing: 'border-box',
      boxShadow: `0 ${30 + focus * 20}px ${70 + focus * 30}px rgba(20,20,40,${0.10 + focus * 0.06})`, transform: `scale(${L(0.9, 1, focus) * (1 - press * 0.04)})`,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16}}>
      <div style={{width: 40, height: 40, borderRadius: 12, background: ENCRE, display: 'grid', placeItems: 'center'}}>
        <RobotMono size={30} />
      </div>
    </div>
    <div style={{width: CW - 52, height: 330, borderRadius: 34, overflow: 'hidden', background: '#1a1240'}}>
      <Img src={staticFile(`outil/captures/${c.img}`)} style={{width: CW - 52, height: (CW - 52) * (1000 / 1600) * 1.25, objectFit: 'cover', objectPosition: '0 0', transform: 'scale(1.25)', transformOrigin: '0 0'}} />
    </div>
    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 48, color: ENCRE, marginTop: 26, letterSpacing: -1}}>{c.titre}</div>
    <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: GRIS, marginTop: 6}}>{c.sous}</div>
  </div>
);

/* ───────── ticket « Ton devis » (sans aucun prix) ───────── */
const LIGNES = ['Analyse de ton activité', 'Écrans et données', 'Développement', 'Mise en service'];
const Devis: React.FC<{s: number}> = ({s}) => (
  <div style={{position: 'relative', width: 880, borderRadius: 56, padding: '50px 56px', boxSizing: 'border-box', ...verre('rgba(255,255,255,0.55)')}}>
    <Reflet s={s} r={56} fort={0.7} />
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 56, color: ENCRE, letterSpacing: -1}}>Ton devis</div>
      <div style={{fontFamily: SANS, fontSize: 30, color: GRIS, border: '1.5px solid #D8D7DD', borderRadius: 999, padding: '6px 18px'}}>Données d'exemple</div>
    </div>
    {LIGNES.map((l, i) => {
      const k = pr(s, T.devis + 0.25 + i * 0.12, 0.45);
      return (
        <div key={l} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', opacity: k, transform: `translateY(${(1 - k) * 24}px)`, filter: `blur(${(1 - k) * 6}px)`}}>
          <div style={{fontFamily: SANS, fontSize: 40, color: ENCRE}}>{l}</div>
          <div style={{width: 46, height: 46, borderRadius: 23, background: 'rgba(91,75,240,0.12)', display: 'grid', placeItems: 'center'}}>
            <Icone nom="check" size={28} color={V} trait={2.6} />
          </div>
        </div>
      );
    })}
    <div style={{height: 2, background: '#ECEBF0', margin: '18px 0 22px'}} />
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: pr(s, T.devis + 0.8, 0.4)}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: ENCRE}}>Devis</div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: V}}>gratuit, sans engagement</div>
    </div>
  </div>
);

/* ───────── ordinateur portable (l'« objet » de la pub) : vrai enregistrement d'elzak.ch sur ordinateur ───────── */
const LW = 1000, LH = 660, BZ = 22;
const Ordinateur: React.FC<{s0: number}> = ({s0}) => (
  <div style={{width: LW + 80, position: 'relative'}}>
    <div style={{marginLeft: 40, width: LW, height: LH, borderRadius: '34px 34px 10px 10px', background: '#0d0d10', padding: `${BZ}px ${BZ}px ${BZ + 8}px`, boxSizing: 'border-box', boxShadow: '0 50px 100px rgba(20,20,40,0.26), inset 0 0 0 3px #2a2a30'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 8, overflow: 'hidden', position: 'relative', background: '#1a1240'}}>
        <Img src={staticFile('connais/site_bureau_fin.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        <Sequence from={Math.round((T.objet + 0.15) * FPS)} durationInFrames={Math.round(3.0 * FPS)} layout="none">
          <OffthreadVideo src={staticFile('connais/site_bureau.mp4')} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
        {s0 < T.objet + 0.15 && <Img src={staticFile('connais/site_bureau_debut.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />}
        {/* reflet léger de la vitre */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 38%)'}} />
      </div>
      <div style={{position: 'absolute', top: 8, left: '50%', marginLeft: -5, width: 10, height: 10, borderRadius: 5, background: '#26262c'}} />
    </div>
    {/* socle */}
    <div style={{width: LW + 80, height: 34, background: 'linear-gradient(#D9D8DE, #A9A8B0)', borderRadius: '6px 6px 30px 30px', boxShadow: '0 24px 40px rgba(20,20,40,0.22)', position: 'relative'}}>
      <div style={{position: 'absolute', top: 0, left: '50%', marginLeft: -90, width: 180, height: 12, borderRadius: '0 0 12px 12px', background: '#9C9BA3'}} />
    </div>
  </div>
);

/* ───────── téléphone (V2, gardé pour référence) ───────── */
const Telephone: React.FC<{s0: number}> = ({s0}) => (
  <div style={{width: 470, height: 960, borderRadius: 78, background: '#0d0d10', padding: 16, boxSizing: 'border-box', boxShadow: '0 60px 110px rgba(20,20,40,0.28), inset 0 0 0 3px #2a2a30'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 64, overflow: 'hidden', position: 'relative', background: '#1a1240'}}>
      {/* vrai enregistrement d'écran d'elzak.ch (mobile, défilement) */}
      <Img src={staticFile('connais/site_fin.jpg')} style={{position: 'absolute', inset: 0, width: '100%'}} />
      <Sequence from={Math.round((T.objet + 0.15) * FPS)} durationInFrames={Math.round(2.0 * FPS)} layout="none">
        <OffthreadVideo src={staticFile('connais/site.mp4')} muted style={{position: 'absolute', inset: 0, width: '100%'}} />
      </Sequence>
      {s0 < T.objet + 0.15 && <Img src={staticFile('connais/site_debut.jpg')} style={{position: 'absolute', inset: 0, width: '100%'}} />}
      <div style={{position: 'absolute', top: 16, left: '50%', marginLeft: -62, width: 124, height: 36, borderRadius: 18, background: '#000'}} />
    </div>
  </div>
);
const SERVICES = [
  {ic: 'notes', t: 'Site'},
  {ic: 'planning', t: 'Logiciel'},
  {ic: 'clients', t: 'CRM'},
  {ic: 'check', t: 'Auto'},
  {ic: 'mail', t: 'IA'},
];

/* ───────── scène ───────── */
const Scene: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const camera = 1 + 0.035 * Math.sin((s / DUREE) * Math.PI); // très légère respiration

  // ── barre de recherche (naît de la bulle « elzak.ch ») ──
  const barreK = pr(s, T.barre, 0.5, INOUT);
  const piluleK = pr(s, T.pilule, 0.22, INOUT);
  const carteK = pr(s, T.carte, 0.35, INOUT);
  const montreBarre = s >= T.barre && s < T.carte + 0.36;
  const tape = 'elzak.ch';
  const nb = clamp(Math.floor((s - T.frappe) / 0.1) + 1, 0, tape.length);
  const barreW = L(L(380, 900, barreK), 520, piluleK);
  const barreH = L(L(120, 130, barreK), 150, piluleK) * L(1, 1, carteK);
  const blob = pr(s, T.barre, 0.6) * (1 - pr(s, T.pilule, 0.3));

  // ── carrousel ──
  const trackA = (t: number) => {
    let v = 0;
    for (let i = 1; i < 5; i++) v += pr(t, T.carrousel + i * PAS - 0.4, 0.4, INOUT);
    return v;
  };
  const track = trackA(s);
  const vitCar = Math.abs(track - trackA(s - 1 / FPS)) * (CW2 + GAP);
  const entreeCar = pr(s, T.carte, 0.5);
  const sortCar = pr(s, T.devis - 0.1, 0.3, IN);

  // ── devis → pilule noire → téléphone ──
  const devK = pr(s, T.devis, 0.55);
  const devO = pr(s, T.noir, 0.3, INOUT);
  const noirK = pr(s, T.noir + 0.1, 0.4, BACK);
  const noirO = pr(s, T.objet, 0.35, IN);
  const prog = interpolate(s, [T.noir + 0.3, T.objet - 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const telK = pr(s, T.objet + 0.05, 0.6, BACK);
  const telO = pr(s, T.envol, 0.35, IN);

  // ── curseur ──
  const cur = traj(s, [
    [0.2, 860, 1560], [2.7, 800, 1460], [5.0, 760, 1400], [6.9, 980, 1220], [8.0, 912, 978], [8.9, 1000, 1300],
    [12.7, 900, 1400], [13.3, 620, 1060], [13.9, 720, 860], [14.75, 640, 740], [15.25, 900, 1300], [23.8, 1000, 1500],
  ]);
  const press = Math.max(
    pr(s, T.clicBarre - 0.06, 0.06) - pr(s, T.clicBarre + 0.04, 0.15),
    pr(s, T.clicCarte - 0.06, 0.06) - pr(s, T.clicCarte + 0.04, 0.15),
    pr(s, T.clicDevis - 0.06, 0.06) - pr(s, T.clicDevis + 0.04, 0.15),
  );
  const curO = (1 - pr(s, T.noir, 0.3)) * pr(s, 0.15, 0.4);

  // ── slogan + logo + fin ──
  const sloganO = pr(s, T.logo - 0.25, 0.25, IN);
  const logoK = pr(s, T.logo, 0.5, BACK);
  const logoMonte = pr(s, T.fin, 0.7, INOUT);

  return (
    <AbsoluteFill style={{background: FOND, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, #F1F0F4 0%, #E3E2E8 100%)'}} />
      {/* nappes de lumière qui dérivent (le verre liquide les réfracte) */}
      <div style={{position: 'absolute', left: 120 + 140 * Math.sin(s * 0.7), top: 520 + 160 * Math.cos(s * 0.5), width: 760, height: 760, borderRadius: 380, background: 'radial-gradient(circle, rgba(91,75,240,0.34) 0%, rgba(91,75,240,0) 68%)'}} />
      <div style={{position: 'absolute', left: 420 + 160 * Math.cos(s * 0.6), top: 1040 + 140 * Math.sin(s * 0.8), width: 820, height: 820, borderRadius: 410, background: 'radial-gradient(circle, rgba(160,150,255,0.40) 0%, rgba(160,150,255,0) 68%)'}} />
      <AbsoluteFill style={{transform: `scale(${camera})`}}>
        {/* 1. conversation */}
        <Bulle4 id="b1" n={1} s={s} a={T.b1} b={T.b1o} moi nom="Toi" size={66} top={800} txt="Tu connais pas un dev à Sion ?" />
        <Bulle4 id="b1b" n={2} s={s} a={T.b1b} b={T.b1bo} moi nom="Toi" size={58} top={820} txt="Qui fait des sites web et des logiciels sur mesure ?" />
        <Bulle4 id="b2" n={3} s={s} a={T.b2} b={T.b2o} moi={false} nom="Un pote" size={68} top={820} txt="Ouais, j'en connais un." />
        <Bulle4
          id="b2b" n={4} s={s} a={T.b2b} b={T.b2bo} moi={false} nom="Un pote" size={64} top={780}
          txt={
            <>
              <Vague s={s} t={T.b2b + 0.05} txt="Il est incroyable : " pas={0.016} />
              <br />
              <Vague s={s} t={T.b2b + 0.4} txt="ELZAK." pas={0.04} style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, letterSpacing: 2, color: V, lineHeight: 1.05}} />
            </>
          }
        />
        <Bulle4 id="b3" n={5} s={s} a={T.b3} b={T.b3o} moi nom="Toi" size={72} top={840} txt="C'est quoi son site ?" />
        <Bulle4 id="b4" n={6} s={s} a={T.b4} b={T.barre + 0.05} moi={false} nom="Un pote" size={84} top={840} sortie="barre" centre txt="elzak.ch" />

        {/* 2. barre de recherche */}
        {montreBarre && (
          <>
            <div style={{position: 'absolute', left: 540 - 420, top: 980 - 420, width: 840, height: 840, borderRadius: 420, background: 'radial-gradient(circle, rgba(140,128,255,0.45) 0%, rgba(140,128,255,0) 70%)', opacity: blob, transform: `scale(${0.6 + blob * 0.5})`}} />
            <div
              style={{
                position: 'absolute', left: 540 - barreW / 2, top: 980 - barreH / 2, width: barreW, height: barreH, borderRadius: 999,
                ...verre('rgba(255,255,255,0.45)'), display: 'flex', alignItems: 'center', padding: '0 40px', boxSizing: 'border-box', gap: 22,
                opacity: 1 - carteK, transform: `scale(${L(1, 1.25, carteK)})`, filter: carteK > 0 ? `blur(${carteK * 14}px)` : undefined,
              }}
            >
              <div style={{opacity: barreK * (1 - piluleK), display: 'flex', alignItems: 'center', gap: 22, flex: 1}}>
                <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={GRIS} strokeWidth={2.2} strokeLinecap="round">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <div style={{fontFamily: SANS, fontSize: 54, fontWeight: 500, color: nb > 0 ? ENCRE : '#A9A8B0', flex: 1, whiteSpace: 'nowrap'}}>
                  {nb > 0 ? tape.slice(0, nb) : 'Rechercher'}
                  <span style={{display: 'inline-block', width: 3, height: 56, background: V, marginLeft: 4, verticalAlign: 'middle', opacity: Math.floor(s * 2.4) % 2 === 0 || (s > T.frappe && s < T.frappe + 0.9) ? 1 : 0}} />
                </div>
                <div style={{width: 2, height: 56, background: '#E2E1E6'}} />
                <div style={{width: 64, height: 64, borderRadius: 18, background: V, display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.12 * (pr(s, T.clicBarre - 0.05, 0.06) - pr(s, T.clicBarre + 0.05, 0.2))})`}}>
                  <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 3. carrousel des services (vraies pages) */}
        {s >= T.carte && s < T.devis + 0.3 && (
          <Vent id="car" s={s} flouX={Math.min(70, vitCar * 0.55)} f={(t) => ({x: -1500 * pr(t, T.devis - 0.3, 0.32, IN), y: 0, r: 0, sc: 1, o: 1})}>
          <div style={{position: 'absolute', left: 540 - CW2 / 2, top: 980 - CH2 / 2, opacity: entreeCar, transform: `scale(${L(0.5, 1, entreeCar)})`}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const x = (i - track) * (CW2 + GAP);
              const focus = clamp(1 - Math.abs(i - track));
              const blurMv = Math.abs(interpolate(s - 1 / FPS, [0, 1], [0, 0]) ) * 0; // place réservée
              const pressC = i === 4 ? Math.max(0, pr(s, T.clicCarte - 0.06, 0.06) - pr(s, T.clicCarte + 0.04, 0.15)) : 0;
              const apparition = i === 0 ? 1 : pr(s, T.carrousel - 0.2 + i * 0.06, 0.4);
              return (
                <div key={i} style={{position: 'absolute', left: x, top: 0, opacity: apparition, filter: blurMv ? undefined : undefined}}>
                  <Carte2 i={i} t={s - (T.carrousel + i * PAS - 0.25)} focus={focus} press={pressC} />
                </div>
              );
            })}
          </div>
          </Vent>
        )}

        {/* 4. ticket « Ton devis » */}
        {s >= T.devis && s < T.noir + 0.35 && (
          <Vent id="dev" s={s} f={(t) => porte(t, T.devis - 0.02, T.noir, [1500, 0, 6], [0, -1700, -4], 0.55, 0.3)}>
            <div style={{position: 'absolute', left: 100, top: 700}}>
              <Devis s={s} />
            </div>
          </Vent>
        )}

        {/* 5. pilule noire « projet en cours » */}
        {s >= T.noir && s < T.objet + 0.4 && (
          <Vent id="noir" s={s} f={(t) => porte(t, T.noir - 0.02, T.objet, [0, 1500, 0], [0, -1600, 0], 0.5, 0.3)}>
          <div style={{position: 'absolute', left: 540 - 380, top: 900, width: 760}}>
            <div style={{position: 'relative', borderRadius: 44, padding: '34px 44px 36px', ...verre('rgba(14,14,20,0.78)', true)}}>
              <Reflet s={s} r={44} fort={0.35} />
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 46, color: '#fff', textAlign: 'center'}}>Projet en cours</div>
              <div style={{fontFamily: SANS, fontSize: 30, color: '#9C9BA6', textAlign: 'center', marginTop: 6}}>Réponse sous 24 heures en semaine</div>
              <div style={{height: 8, borderRadius: 4, background: '#2A2A31', marginTop: 26, overflow: 'hidden'}}>
                <div style={{height: 8, width: `${prog * 100}%`, borderRadius: 4, background: V, boxShadow: '0 0 18px 4px rgba(91,75,240,0.9)'}} />
              </div>
            </div>
          </div>
          </Vent>
        )}

        {/* 6. l'objet : le vrai site sur téléphone + les 5 services (à la place des étoiles) */}
        {s >= T.objet && s < T.slogan + 0.3 && (
          <>
            <Vent id="pc" s={s} f={(t) => porte(t, T.objet - 0.02, T.envol, [0, 1500, 0], [0, -1700, -6], 0.55, 0.35)}>
              <div style={{position: 'absolute', left: 0, top: 560, transform: 'scale(0.93)'}}>
                <Ordinateur s0={s} />
              </div>
            </Vent>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center', gap: 26}}>
              {SERVICES.map((sv, i) => {
                const k = pr(s, T.icones + i * 0.1, 0.35, BACK);
                const o = pr(s, T.envol + 0.05 + i * 0.03, 0.4, IN);
                return (
                  <div key={sv.t} style={{opacity: clamp(k * 2) * (1 - o), transform: `translate(${o * (i - 2) * 60}px, ${-o * (500 + i * 90)}px) scale(${k}) rotate(${o * (i - 2) * 25}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
                    <div style={{width: 96, height: 96, borderRadius: 30, display: 'grid', placeItems: 'center', ...verre('rgba(17,17,20,0.82)', true)}}>
                      <Icone nom={sv.ic} size={52} color="#fff" trait={1.9} />
                    </div>
                    <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, color: ENCRE}}>{sv.t}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* 7. slogan (phrase d'elzak.ch) */}
        {s >= T.slogan && s < T.logo + 0.1 && (
          <Vent id="slo" s={s} f={(t) => porte(t, T.slogan - 0.1, T.logo - 0.1, [0, 1200, 0], [0, -1400, 0], 0.5, 0.3)}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: 132, letterSpacing: -4, color: ENCRE}}>
            <Vague s={s} t={T.slogan} txt="Ton " pas={0.03} />
            <Vague s={s} t={T.slogan + 0.25} txt="travail " pas={0.03} />
            <Vague s={s} t={T.slogan + 0.55} txt="avance." pas={0.035} style={{color: V}} />
          </div>
          </Vent>
        )}

        {/* 8. logo puis fin */}
        {s >= T.logo && (
          <div style={{position: 'absolute', left: 0, right: 0, top: L(820, 420, logoMonte), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: L(36, 26, logoMonte), opacity: clamp(logoK * 2), transform: `scale(${L(0.3, 1, logoK) * L(1, 0.75, logoMonte)})`, filter: logoK < 0.6 ? `blur(${(0.6 - logoK) * 20}px)` : undefined}}>
            <div style={{width: 200, height: 200, borderRadius: 56, background: ENCRE, display: 'grid', placeItems: 'center', boxShadow: '0 30px 60px rgba(20,20,40,0.22)'}}>
              <RobotMono size={140} />
            </div>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 150, color: ENCRE, letterSpacing: 4}}>ELZAK</span>
          </div>
        )}
        {s >= T.fin && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center'}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 130, color: ENCRE, letterSpacing: -4, opacity: pr(s, T.fin + 0.2, 0.5), transform: `translateY(${(1 - pr(s, T.fin + 0.2, 0.5)) * 50}px)`}}>
              Commente
            </div>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 290, lineHeight: 1, color: V, letterSpacing: -10, opacity: clamp(pr(s, T.devisMot, 0.5) * 2.5), transform: `scale(${L(1.4, 1, pr(s, T.devisMot, 0.5))})`, filter: `blur(${(1 - pr(s, T.devisMot, 0.5)) * 20}px)`}}>
              DEVIS
            </div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 46, color: ENCRE, marginTop: 40, opacity: pr(s, T.devisMot + 0.45, 0.5)}}>
              elzak.ch <span style={{color: '#A9A8B0'}}>·</span> <span style={{color: GRIS}}>Sion, Valais</span>
            </div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 38, color: GRIS, marginTop: 16, opacity: pr(s, T.devisMot + 0.65, 0.5)}}>@zachary.cmj</div>
          </div>
        )}

        {/* curseur */}
        {curO > 0 && <Curseur x={cur.x} y={cur.y} press={press} o={curO} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ConnaisFilm4: React.FC<{son: string | null; flou: boolean}> = ({son, flou}) => (
  <Fonts>
    {flou ? (
      <CameraMotionBlur samples={6} shutterAngle={180}>
        <Scene />
      </CameraMotionBlur>
    ) : (
      <Scene />
    )}
    {son && <Audio src={staticFile(son)} />}
  </Fonts>
);

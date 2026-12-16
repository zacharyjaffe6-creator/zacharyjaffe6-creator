import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Fonts} from '../elzak2/fx';
import {DISPLAY, SANS, Ic} from './ui';
import {L, Robot, ombre, EclatClair} from './Styleframes2';
import {Fenetre3, DocumentDevis} from './Styleframes3';
import {CarteOSM2, Attribution2} from './CarteOSM2';
import {OUTILS2, Vignette} from './Vignettes';

// V3 (16.12.2026) : voix Anna P (ElevenLabs) + sous-titres en typographie cinétique, mot par mot, calés sur
// l'alignement de la voix (work/glovo/voix/voix_mots3.json, prise posée d'un seul bloc), un mot violet par phrase, rendus nets hors flou de mouvement.
// Sans musique (ajoutée dans Instagram). Son : outil/mix_voix3.wav (voix continue) ; variante musique = aperçu de contrôle seulement (voix des dernières vidéos : eleven_v3 + chaîne « pub »). Base = Film2 (V2 intacte).
// V2 (16.12.2026) : 1) texte tapé net (calque sans flou de mouvement) + temps d'arrêt avant le clic ;
// 2) vignettes de la liste différenciées ; 3) carte avec couverture du sol OSM + relief ; 4) fin avec logo construit
// et vraies captures en orbite. Carte des temps sonores inchangée (même mix.wav).
// « Choisis ton outil » — film complet, 17,5 s = 1050 images à 60 i/s, calé sur la carte des temps (CLAUDE.md).
// Principes : un objet héros à la fois, la caméra bouge, transitions portées par les objets, vrais assets.

export const DUREE_FILM3 = 1050;
const FPS = 60;

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.bezier(0.65, 0, 0.35, 1);
const EI = Easing.bezier(0.7, 0, 0.84, 0);
const LIN = (x: number) => x;
const p = (t: number, a: number, b: number, e: (x: number) => number = EO) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const dans = (t: number, a: number, b: number) => t >= a && t < b;

/* Calques : pendant le gros plan de la barre, le texte tapé, le bouton et le curseur sont rendus une 2e fois HORS du
   flou de mouvement (calque « net ») ; dans le calque flou (« fond ») ils sont masqués. */
type Calque = 'tout' | 'fond' | 'net';
const CalqueCtx = createContext<Calque>('tout');
const NET_A = 2.95;
const NET_B = 4.15;
const useNet = (): React.CSSProperties => {
  const c = useContext(CalqueCtx);
  return c === 'fond' ? {visibility: 'hidden'} : c === 'net' ? {visibility: 'visible'} : {};
};

/** Ligne de texte qui monte d'un masque (lisible à 85 % ≈ départ + 0,114 s). */
const Masque: React.FC<{t: number; a: number; style?: React.CSSProperties; children: React.ReactNode; sortie?: number}> = ({t, a, style, children, sortie = 0}) => {
  const k = p(t, a, a + 0.42);
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style}}>
      <div style={{transform: `translateY(${(1 - k) * 110 - sortie * 110}%)`, opacity: k > 0 ? 1 : 0}}>{children}</div>
    </div>
  );
};

const titre = (fs: number, c = L.encre): React.CSSProperties => ({fontFamily: DISPLAY, fontWeight: 700, fontSize: fs, color: c, letterSpacing: -fs * 0.031, lineHeight: 1.04, whiteSpace: 'nowrap'});

/* ================================================================= éléments du logo */
const Tuile: React.FC<{s: number; antenne: string; robotK?: number; style?: React.CSSProperties}> = ({s, antenne, robotK = 1, style}) => (
  <div
    style={{
      position: 'absolute',
      width: s,
      height: s,
      borderRadius: s * 0.27,
      background: 'linear-gradient(155deg, #34343B 0%, #1A1A1F 55%, #111114 100%)',
      boxShadow: `${ombre(s / 220)}, inset 0 ${Math.max(1, s / 110)}px 0 rgba(255,255,255,0.16), inset 0 -${s * 0.045}px ${s * 0.11}px rgba(0,0,0,0.35)`,
      display: 'grid',
      placeItems: 'center',
      ...style,
    }}
  >
    <div style={{transform: `scale(${0.8 + 0.2 * robotK})`, opacity: robotK}}>
      <Robot size={s * 0.68} trait="#FFFFFF" visage="#1D1D22" antenne={antenne} />
    </div>
  </div>
);
const NOM: React.CSSProperties = {fontFamily: DISPLAY, fontWeight: 650, fontSize: 190, lineHeight: 1, color: L.encre, letterSpacing: -4, whiteSpace: 'nowrap'};

/* ================================================================= 1. VOICI (0,00 → 1,10) */
const Voici: React.FC<{t: number}> = ({t}) => {
  const lettres = 'Voici'.split('');
  const ordre = [0.27, 0.56, 0.11, 0.56, 0.43]; // désordre, sur les 4 pops 0,11 · 0,27 · 0,43 · 0,56
  const sortie = p(t, 0.88, 1.07, EI);
  const push = 1 + 0.05 * p(t, 0, 0.88, LIN);
  return (
    <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `translateX(${sortie * 320}px) scale(${push * (1 + 0.6 * sortie)})`, opacity: 1 - p(t, 0.95, 1.07, LIN), display: 'flex'}}>
        {lettres.map((c, i) => {
          const k = p(t, ordre[i] - 0.06, ordre[i] + 0.16);
          return (
            <span key={i} style={{...NOM, fontWeight: 700, fontSize: 330, letterSpacing: -10, opacity: k, filter: `blur(${(1 - k) * 14}px)`, transform: `translateY(${(1 - k) * 24}px)`, display: 'inline-block'}}>
              {c}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= 2. LOGO QUI SE CONSTRUIT (1,10 → 2,00) */
const LogoConstruit: React.FC<{t: number}> = ({t}) => {
  const apparait = p(t, 1.1, 1.135, LIN); // carré plein en 2 images, impact 1,16
  const robot = p(t, 1.18, 1.4);
  const antenne = interpolateColors(p(t, 1.58, 1.61, LIN), [0, 1], ['#FFFFFF', L.violet]);
  const claque = 1 + 0.06 * (1 - p(t, 1.6, 1.8)) * (t >= 1.6 ? 1 : 0); // se pose sans rebond
  const glisse = p(t, 1.68, 2.02, EIO);
  const tx = lerp(430, 96, glisse); // tuile : du centre vers sa place dans le bloc
  const onde = p(t, 1.3, 1.5, EO);
  const push = lerp(0.965, 1, p(t, 1.1, 2.0, Easing.bezier(0.3, 0, 0.3, 1)));
  return (
    <AbsoluteFill style={{transform: `scale(${push})`}}>
      {/* onde fine autour du logo (réf. 1,30 → 1,45) */}
      <div
        style={{
          position: 'absolute',
          left: tx + 110 - 160,
          top: 960 - 160,
          width: 320,
          height: 320,
          borderRadius: '50%',
          border: `3px solid ${L.violet}`,
          opacity: (1 - onde) * (t > 1.3 ? 0.45 : 0),
          transform: `scale(${0.7 + onde * 0.9})`,
        }}
      />
      {/* le nom sort de derrière la tuile */}
      <div style={{position: 'absolute', left: tx + 220, top: 960 - 95, width: 900, height: 230, overflow: 'hidden'}}>
        <div style={{...NOM, transform: `translateX(${lerp(-680, 48, glisse)}px)`, filter: `blur(${(1 - p(t, 1.75, 2.02)) * 10}px)`}}>ELZAK</div>
      </div>
      <Tuile
        s={220}
        antenne={antenne}
        robotK={robot}
        style={{left: tx, top: 960 - 110, opacity: apparait, transform: `scale(${lerp(0.82, 1, apparait) * claque})`}}
      />
    </AbsoluteFill>
  );
};

/* ================================================================= 3 + 4. BARRE → LISTE (2,00 → 7,25) */
const BX = 40;
const BW = 1000;
const BH = 150;
const BY = 665;
const TXT_X = BX + 44 + 46 + 24;
const FS = 44;
const CW = FS * 0.52;
const BTN = {x: BX + BW - 22 - 106, y: BY + (BH - 106) / 2, d: 106};
const PLACEHOLDER = 'De quoi ton entreprise a besoin ?';
const FRAPPE = 'Un CRM ?';
const TOUCHES = [3.02, 3.1, 3.2, 3.31, 3.38, 3.45, 3.53, 3.6]; // ≈ 12 frappes/s, pauses aux espaces
const tapes = (t: number) => TOUCHES.filter((x) => x <= t).length;
const SUGG = [
  {n: 'site', l: 'Site web'},
  {n: 'logiciel', l: 'Logiciel sur mesure'},
  {n: 'crm', l: 'CRM sur mesure'},
  {n: 'auto', l: 'Automatisation'},
  {n: 'ia', l: 'Agent IA'},
];
const RH = 100;
const OUTILS = [
  {f: 's_site', l: 'Site web', u: 'creation-site-internet'},
  {f: 's_logiciel', l: 'Logiciel sur mesure', u: 'outils-sur-mesure-entreprise'},
  {f: 's_crm', l: 'CRM', u: 'crm-sur-mesure'},
  {f: 's_auto', l: 'Automatisation', u: 'automatisation-entreprise'},
  {f: 's_ia', l: 'Agent IA', u: 'assistant-ia-entreprise'},
];
const CARTE = {x: 50, y: 330, w: 980, h: 1174};
const LIGNE0 = 174;
const PAS = 162;

const cameraBarre = (t: number) => {
  const s2 = 1.9;
  const demi = 540 / s2;
  const caret = TXT_X + tapes(t) * CW;
  const cxSuivi = Math.min(Math.max(caret + 60, BX + demi - 20), BX + BW - demi + 30);
  let cx = 540;
  let cy = BY + 75;
  let s = 1 + 0.035 * p(t, 2.0, 2.47, LIN);
  const k1 = p(t, 2.47, 2.72, EIO);
  cy = lerp(cy, 960, k1);
  s = lerp(s, 1, k1);
  const k2 = p(t, 2.97, 3.17, EO); // gros plan dans la barre
  cx = lerp(cx, cxSuivi, k2);
  cy = lerp(cy, BY + 75, k2);
  s = lerp(s, s2, k2);
  // arrêt net sur « Un CRM ? » (3,60 → 3,64), puis la caméra s'écarte pour montrer texte + bouton ensemble au clic
  const kz = p(t, 3.64, 3.71, EIO);
  cx = lerp(cx, 540, kz);
  s = lerp(s, 1.06, kz);
  const k3 = p(t, 3.86, 4.12, Easing.bezier(0.45, 0, 0.15, 1)); // retour plan large posé pile à 4,12
  cy = lerp(cy, 960, k3);
  s = lerp(s, 1, k3);
  s *= 1 + 0.025 * p(t, 4.12, 4.55, LIN) * (1 - p(t, 4.55, 4.85, EIO));
  s *= 1 + 0.035 * p(t, 4.85, 6.3, LIN); // caméra jamais figée sur la liste
  return {cx, cy, s};
};
const transfo = (c: {cx: number; cy: number; s: number}, prof = 1) => {
  const s = 1 + (c.s - 1) * prof;
  const cx = 540 + (c.cx - 540) * prof;
  const cy = 960 + (c.cy - 960) * prof;
  return `translate(540px, 960px) scale(${s}) translate(${-cx}px, ${-cy}px)`;
};

const CAPTURES = [
  {f: 'o_sa-supervision', url: 'Super Agent · supervision (démo)', x: -70, y: 250, w: 540, prof: 0.55, flou: 3, ap: 2.66},
  {f: 'agent', url: 'elzak.ch/super-agent', x: 600, y: 300, w: 500, prof: 0.7, flou: 1.5, ap: 2.66},
  {f: 'devis', url: 'elzak.ch/devis', x: 330, y: 140, w: 400, prof: 0.35, flou: 5, ap: 2.8},
  {f: 'home', url: 'elzak.ch', x: 560, y: 1395, w: 560, prof: 0.8, flou: 1.5, ap: 2.8},
  {f: 'crm', url: 'CRM garage (démo)', x: -150, y: 1350, w: 560, prof: 1.35, flou: 9, ap: 2.8},
  {f: 'o_sa-taches', url: 'Super Agent · tâches (démo)', x: 820, y: 1050, w: 420, prof: 0.45, flou: 5, ap: 2.66},
];

const Capture: React.FC<{c: (typeof CAPTURES)[number]; t: number; cam: {cx: number; cy: number; s: number}}> = ({c, t, cam}) => {
  const a = p(t, c.ap, c.ap + 0.4, EO);
  const asp = p(t, 4.55, 4.75, Easing.bezier(0.55, 0, 0.8, 0.4)); // aspirées dans la carte (W 4,63)
  const op = p(t, c.ap, c.ap + 0.12, LIN) * (1 - asp);
  const ecart = asp * 0.75 * (540 - (c.x + c.w / 2));
  const ecartY = asp * 0.75 * (917 - (c.y + c.w * 0.32));
  if (op <= 0) return null;
  return (
    <AbsoluteFill style={{transform: transfo(cam, c.prof), transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: c.x + ecart, top: c.y + ecartY, opacity: op, transform: `scale(${(0.72 + 0.28 * a) * (1 - 0.55 * asp)}) rotate(${(c.x < 300 ? -1 : 1) * 3}deg)`, filter: `blur(${c.flou + (1 - a) * 10}px)`}}>
        <Fenetre3 f={c.f} url={c.url} w={c.w} />
      </div>
    </AbsoluteFill>
  );
};

const BarreListe: React.FC<{t: number}> = ({t}) => {
  const net = useNet();
  const cam = cameraBarre(t);
  // le logo s'étire en barre (W 2,55)
  const m = p(t, 2.46, 2.64, EIO);
  const tuile = {x: 96, y: BY + 75 - 110, w: 220, h: 220};
  const nomOp = 1 - p(t, 2.42, 2.53, EI);
  const robotOp = 1 - p(t, 2.44, 2.52, EI);
  const fondBarre = interpolateColors(m, [0, 0.35, 0.75, 1], ['#1E1E23', '#2A2A30', '#F4F3F6', '#FFFFFF']);
  const contenu = p(t, 2.6, 2.72);
  // suggestions (posées sur l'impact 4,12)
  const ouv = p(t, 3.9, 4.2, EO);
  const panneau = ouv * (SUGG.length * RH + 28);
  const sortie = p(t, 4.55, 4.65, EI); // la ligne de recherche s'efface
  const suggOut = p(t, 4.56, 4.66, EI);
  // la barre devient la carte « Choisis ton outil » (W 4,63)
  const kL = p(t, 4.6, 4.84, EIO);
  const box = {
    x: lerp(m < 1 ? lerp(tuile.x, BX, m) : BX, CARTE.x, kL),
    y: lerp(m < 1 ? lerp(tuile.y, BY, m) : BY, CARTE.y, kL),
    w: lerp(m < 1 ? lerp(tuile.w, BW, m) : BW, CARTE.w, kL),
    h: lerp(m < 1 ? lerp(tuile.h, BH, m) : BH + panneau, CARTE.h, kL),
  };
  const rTop = lerp(lerp(60, 75, m), 64, kL);
  const rBas = lerp(lerp(60, 75 - 35 * ouv, m), 64, kL);
  // frappe
  const n = tapes(t);
  const derniere = n > 0 ? TOUCHES[n - 1] : 0;
  const caretOn = (t >= 2.97 && t < 3.72) ? 1 : Math.floor((t - Math.max(derniere, 2.62)) / 0.53) % 2 === 0 ? 1 : 0;
  // curseur, clic 3,72
  const arr = p(t, 3.4, 3.68, EO);
  const cur = {x: lerp(BX + BW + 160, BTN.x + 58, arr), y: lerp(BY + 420, BTN.y + 56, arr)};
  const curOp = p(t, 3.4, 3.46) * (1 - p(t, 4.2, 4.35));
  const onde = p(t, 3.72, 4.05, EO);
  // liste : lignes qui arrivent (p 5,00 · 5,13 · 5,23 · 5,39), sélection qui descend (P 5,90 · 6,07 · 6,17)
  const arrivees = [4.93, 5.0, 5.13, 5.23, 5.39];
  const sel = t < 6.07 ? 0 : t < 6.17 ? 1 : 2;
  const selY = t < 6.07 ? 0 : t < 6.17 ? lerp(0, 1, p(t, 6.07, 6.15)) : lerp(1, 2, p(t, 6.17, 6.25));
  const selOp = p(t, 5.9, 5.96, LIN);
  // 6,35 : la carte bascule en 3D, géante, et défile ; le texte arrive en haut (I 6,35)
  const bascule = p(t, 6.24, 6.44, EIO);
  const defile = p(t, 6.42, 7.3, LIN);
  const disque = p(t, 4.75, 5.15) * (1 - p(t, 6.2, 6.36, EI));
  return (
    <AbsoluteFill>
      {CAPTURES.filter((c) => c.prof < 1).map((c) => (
        <Capture key={c.f} c={c} t={t} cam={cam} />
      ))}
      {/* disque pâle derrière la liste (comme le disque de la référence) */}
      <div style={{position: 'absolute', left: 540 - 640, top: 917 - 640, width: 1280, height: 1280, borderRadius: '50%', background: L.violetPale, filter: 'blur(6px)', opacity: disque, transform: `scale(${0.85 + 0.15 * disque})`}} />

      <AbsoluteFill style={{transform: transfo(cam), transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 96 + 220 + 48, top: BY + 75 - 95, ...NOM, opacity: nomOp, transform: `translateX(${p(t, 2.42, 2.53, EI) * 120}px)`}}>ELZAK</div>

        <AbsoluteFill style={{perspective: 2400}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate(${bascule * 300}px, ${bascule * 690}px) rotateY(${-24 * bascule}deg) rotateX(${12 * bascule}deg) scale(${1 + 0.5 * bascule})`,
              transformOrigin: `${CARTE.x + CARTE.w / 2}px ${CARTE.y + CARTE.h / 2}px`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: box.x,
                top: box.y,
                width: box.w,
                height: box.h,
                borderRadius: `${rTop}px ${rTop}px ${rBas}px ${rBas}px`,
                background: fondBarre,
                boxShadow: m < 0.5 ? `${ombre(1)}, inset 0 2px 0 rgba(255,255,255,0.16)` : `0 1px 6px rgba(32,33,36,0.16), ${ombre(0.9)}, inset 0 1px 0 #FFFFFF`,
                overflow: 'hidden',
              }}
            >
              <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 220, display: 'grid', placeItems: 'center', opacity: robotOp}}>
                <Robot size={150} trait="#FFFFFF" visage="#1D1D22" antenne={L.violet} />
              </div>
              {/* ligne de recherche */}
              <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, opacity: contenu * (1 - sortie), transform: `translateY(${-sortie * 30}px)`}}>
                <div style={{position: 'absolute', left: 44, top: (BH - 46) / 2}}>
                  <Ic n="loupe" s={46} c="#70757A" w={2.1} />
                </div>
                <div style={{position: 'absolute', left: TXT_X - BX, top: 0, height: BH, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 500, fontSize: FS, whiteSpace: 'pre', letterSpacing: -0.2, ...net}}>
                  {n === 0 ? (
                    <>
                      <span style={{display: 'inline-block', width: 3.5, height: 56, background: L.violet, marginRight: 4, opacity: caretOn}} />
                      <span style={{color: '#8E8C96'}}>{PLACEHOLDER}</span>
                    </>
                  ) : (
                    <>
                      <span style={{color: '#202124'}}>{FRAPPE.slice(0, n)}</span>
                      <span style={{display: 'inline-block', width: 3.5, height: 56, background: L.violet, marginLeft: 3, opacity: caretOn}} />
                    </>
                  )}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: BTN.x - BX,
                    top: BTN.y - BY,
                    width: BTN.d,
                    height: BTN.d,
                    borderRadius: '50%',
                    background: 'linear-gradient(150deg, #7466FF 0%, #5B4BF0 60%, #4A3BD8 100%)',
                    boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.3), 0 6px 14px rgba(91,75,240,0.35)',
                    display: 'grid',
                    placeItems: 'center',
                    transform: `scale(${dans(t, 3.7, 3.82) ? 0.92 : 1})`,
                    ...net,
                  }}
                >
                  <svg width={50} height={50} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </div>
              </div>
              {/* suggestions */}
              <div style={{position: 'absolute', left: 0, top: BH, width: BW, opacity: ouv * (1 - suggOut)}}>
                <div style={{height: 1.5, margin: '0 44px', background: '#E8E7EB'}} />
                {SUGG.map((sg, i) => {
                  const a = p(t, 3.88 + i * 0.03, 4.1 + i * 0.03, EO);
                  return (
                    <div key={sg.n} style={{height: RH, display: 'flex', alignItems: 'center', gap: 30, padding: '0 44px', opacity: a, transform: `translateY(${(1 - a) * -18}px)`}}>
                      <Ic n={sg.n} s={44} c="#70757A" w={1.9} />
                      <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 42, color: '#202124', letterSpacing: -0.3}}>{sg.l}</span>
                    </div>
                  );
                })}
              </div>
              {/* contenu de la carte « Choisis ton outil » (vraies pages elzak.ch) */}
              {t > 4.65 && (
                <div style={{position: 'absolute', left: 0, top: 0, width: CARTE.w, transform: `translateY(${-defile * 150}px)`}}>
                  <div style={{position: 'absolute', left: 54, top: 56, overflow: 'hidden', height: 110}}>
                    <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 88, color: L.encre, letterSpacing: -2.5, lineHeight: 1.15, display: 'flex', gap: '0.24em'}}>
                      {([['Choisis', 4.69], ['ton', 5.09], ['outil', 5.25]] as const).map(([m, d]) => (
                        <span key={m} style={{display: 'inline-block', transform: `translateY(${(1 - p(t, d - 0.06, d + 0.3)) * 110}%)`}}>{m}</span>
                      ))}
                    </div>
                  </div>
                  {/* surlignage de la sélection */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 36,
                      right: 36,
                      top: LIGNE0 + selY * PAS,
                      height: 156,
                      borderRadius: 36,
                      background: '#F1EFFE',
                      boxShadow: `inset 0 0 0 4px ${L.violet}`,
                      opacity: selOp,
                    }}
                  />
                  {OUTILS2.map((o, i) => {
                    const a = p(t, arrivees[i], arrivees[i] + 0.28);
                    const s = i === sel && selOp > 0;
                    const coche = i === 2 && t >= 6.17;
                    return (
                      <div
                        key={o.f}
                        style={{
                          position: 'absolute',
                          left: 36,
                          right: 36,
                          top: LIGNE0 + i * PAS,
                          height: 156,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 26,
                          padding: '0 18px 0 22px',
                          opacity: a,
                          transform: `translateY(${(1 - a) * 34}px)`,
                        }}
                      >
                        <Vignette o={o} zoom={1 + 0.06 * p(t, arrivees[i], arrivees[i] + 1.4, LIN)} />
                        <div style={{flex: 1, minWidth: 0}}>
                          <div style={{fontFamily: SANS, fontWeight: s ? 650 : 560, fontSize: 46, color: L.encre, letterSpacing: -0.9, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{o.l}</div>
                          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 25, color: L.gris2, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>elzak.ch/{o.u}</div>
                        </div>
                        <div style={{width: 52, height: 52, borderRadius: '50%', border: `3px solid ${coche ? L.violet : '#D8D6DC'}`, background: coche ? L.violet : 'transparent', display: 'grid', placeItems: 'center', flexShrink: 0}}>
                          {coche && <Ic n="check" s={34} c="#FFFFFF" w={3} />}
                        </div>
                      </div>
                    );
                  })}
                  <div
                    style={{
                      position: 'absolute',
                      left: 36,
                      right: 36,
                      top: LIGNE0 + 5 * PAS + 18,
                      height: 136,
                      borderRadius: 40,
                      background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
                      boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 12px 26px rgba(91,75,240,0.3)',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: SANS,
                      fontWeight: 650,
                      fontSize: 52,
                      color: '#FFFFFF',
                      opacity: p(t, 5.46, 5.7),
                      transform: `translateY(${(1 - p(t, 5.46, 5.7)) * 30}px)`,
                    }}
                  >
                    Continuer
                  </div>
                </div>
              )}
            </div>
          </div>
        </AbsoluteFill>

        {/* onde du clic */}
        <div
          style={{
            position: 'absolute',
            left: BTN.x + BTN.d / 2 - 100,
            top: BTN.y + BTN.d / 2 - 100,
            width: 200,
            height: 200,
            borderRadius: '50%',
            border: `3px solid ${L.violet}`,
            opacity: (1 - onde) * (t >= 3.72 ? 0.6 : 0),
            transform: `scale(${0.5 + onde})`,
            ...net,
          }}
        />
        <svg width={70} height={91} viewBox="0 0 20 26" style={{position: 'absolute', left: cur.x, top: cur.y, opacity: curOp, transform: `scale(${dans(t, 3.7, 3.8) ? 0.86 : 1})`, transformOrigin: '10% 5%', filter: 'drop-shadow(0 6px 10px rgba(20,18,30,0.28))', overflow: 'visible', ...net}}>
          <path d="M2 1.5v19.5l5.2-4.6 3.3 7.4 3.4-1.5-3.3-7.2h7z" fill={L.encre} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </AbsoluteFill>

      {CAPTURES.filter((c) => c.prof > 1).map((c) => (
        <Capture key={c.f} c={c} t={t} cam={cam} />
      ))}

      {/* texte de la scène inclinée = la voix : « on le construit. » (« construit » dit à 6,42, juste après I 6,35) */}
      {t > 6.2 && (
        <div style={{position: 'absolute', left: 70, top: 270}}>
          <Masque t={t} a={6.236}>
            <div style={titre(170)}>On le</div>
          </Masque>
          <Masque t={t} a={6.3}>
            <div style={titre(170, L.violet)}>construit.</div>
          </Masque>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================= rayures (7,10 → 7,38, W très fort 7,30) */
const Rayures: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 7.1, 7.4, Easing.bezier(0.45, 0, 0.55, 1));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -1200 + lerp(2600, -2400, k), top: -600, width: 3600, height: 3200, transform: 'rotate(-28deg)', display: 'flex', gap: 70}}>
        {Array.from({length: 11}).map((_, i) => (
          <div key={i} style={{width: 150 + (i % 3) * 50, height: '100%', background: 'linear-gradient(90deg, #1A1A1E 0%, #2E2E33 100%)', flexShrink: 0}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= 5. DEVIS (7,24 → 9,05) */
const Devis: React.FC<{t: number}> = ({t}) => {
  const ap = p(t, 7.24, 7.4, LIN);
  const net = p(t, 7.45, 7.95, EO); // mise au point (P 7,60 apparition, P 7,95 net)
  const zoom = lerp(0.94, 1, p(t, 7.24, 7.95)) * (1 + 0.05 * p(t, 7.95, 8.9, LIN));
  const pli = p(t, 8.86, 9.01, EIO); // tout se replie (W 8,95)
  const bouton = p(t, 8.05, 8.3);
  const arr = p(t, 8.2, 8.5, EO);
  const cur = {x: lerp(960, 610, arr), y: lerp(1760, 1440, arr)};
  const onde = p(t, 8.55, 8.88, EO);
  const eclat = (a: number, b: number) => p(t, a, b, LIN);
  return (
    <AbsoluteFill style={{opacity: ap * (1 - pli), transform: `scale(${zoom * (1 - 0.75 * pli)})`}}>
      <AbsoluteFill style={{perspective: 2600, filter: `blur(${(1 - net) * 22}px)`}}>
        <div style={{position: 'absolute', left: 120, top: 560, transform: 'scale(0.82) rotateX(10deg) rotateZ(-2deg)', transformOrigin: '420px 0'}}>
          <div style={{position: 'absolute', left: 18, top: 16, width: 840, height: 840 * 1.414, background: '#F4F3F2', borderRadius: 6, boxShadow: ombre(0.8)}} />
          <DocumentDevis w={840} />
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: lerp(1520, 1392, bouton),
          height: 124,
          borderRadius: 62,
          background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
          boxShadow: `inset 0 2px 0 rgba(255,255,255,0.28), ${ombre(0.8)}`,
          display: 'grid',
          placeItems: 'center',
          fontFamily: SANS,
          fontWeight: 650,
          fontSize: 52,
          color: '#FFFFFF',
          opacity: bouton,
          transform: `scale(${dans(t, 8.55, 8.65) ? 0.96 : 1})`,
        }}
      >
        Demander mon devis
      </div>
      <div style={{position: 'absolute', left: 610 - 120, top: 1454 - 120, width: 240, height: 240, borderRadius: '50%', border: '3px solid #FFFFFF', opacity: (1 - onde) * (t >= 8.55 ? 0.8 : 0), transform: `scale(${0.4 + onde})`}} />
      <svg width={70} height={91} viewBox="0 0 20 26" style={{position: 'absolute', left: cur.x, top: cur.y, opacity: p(t, 8.2, 8.26), transform: `scale(${dans(t, 8.53, 8.63) ? 0.86 : 1})`, transformOrigin: '10% 5%', filter: 'drop-shadow(0 6px 10px rgba(20,18,30,0.28))', overflow: 'visible'}}>
        <path d="M2 1.5v19.5l5.2-4.6 3.3 7.4 3.4-1.5-3.3-7.2h7z" fill={L.encre} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {/* éclats sombres qui passent devant la caméra (W 8,70 + I 8,77) */}
      {dans(t, 8.4, 8.75) && <EclatClair x={lerp(1200, -700, eclat(8.4, 8.75))} y={lerp(-200, 500, eclat(8.4, 8.75))} w={480} h={300} r={-30} flou={14} o={0.8} />}
      {dans(t, 8.55, 8.92) && <EclatClair x={lerp(-900, 1100, eclat(8.55, 8.92))} y={lerp(1300, 300, eclat(8.55, 8.92))} w={900} h={560} r={22} flou={22} o={0.85} />}
      {dans(t, 8.66, 8.98) && <EclatClair x={lerp(-500, 1300, eclat(8.66, 8.98))} y={lerp(-300, 900, eclat(8.66, 8.98))} w={620} h={380} r={-18} flou={18} o={0.75} />}
    </AbsoluteFill>
  );
};

/* ================================================================= 6. ADRESSE (8,95 → 10,85) */
const EPINGLES = [
  {x: 150, y: 840, t: 9.15}, {x: 880, y: 820, t: 9.15}, {x: 520, y: 1320, t: 9.15},
  {x: 410, y: 780, t: 9.22}, {x: 130, y: 1270, t: 9.22},
  {x: 900, y: 1290, t: 9.31}, {x: 680, y: 850, t: 9.31}, {x: 280, y: 1430, t: 9.31},
];
const ADRESSE = 'Sion, Valais';
const TOUCHES_A = [9.62, 9.68, 9.75, 9.82, 9.92, 9.99, 10.1, 10.17, 10.24, 10.3, 10.34, 10.4];
const Epingle: React.FC<{c: string; s?: number}> = ({c, s = 92}) => (
  <svg width={s} height={s * 1.3} viewBox="0 0 80 104" style={{overflow: 'visible', filter: 'drop-shadow(0 8px 8px rgba(20,18,30,0.22))'}}>
    <path d="M40 100C40 100 6 62 6 38a34 34 0 0 1 68 0c0 24-34 62-34 62z" fill={c} stroke="#FFFFFF" strokeWidth={5} />
    <circle cx={40} cy={38} r={13} fill="#FFFFFF" />
  </svg>
);
const Adresse: React.FC<{t: number}> = ({t}) => {
  const fin = p(t, 10.68, 10.86, EI);
  const push = 1 + 0.04 * p(t, 9.0, 10.68, LIN);
  const couleur = interpolateColors(t, [10.25, 10.33, 10.52, 10.6], ['#A9A7AF', '#8C80FF', '#8C80FF', L.violet]);
  const ouvre = p(t, 9.2, 9.42, EO);
  const contenu = p(t, 9.36, 9.48);
  const n = TOUCHES_A.filter((x) => x <= t).length;
  const derniere = n > 0 ? TOUCHES_A[n - 1] : 9.4;
  const caretOn = n > 0 && t < 10.45 ? 1 : Math.floor((t - derniere) / 0.53) % 2 === 0 ? 1 : 0;
  const w = 1000 * ouvre;
  return (
    <AbsoluteFill style={{transform: `scale(${push * (1 - 0.85 * fin)})`, opacity: 1 - p(t, 10.75, 10.86, LIN)}}>
      {EPINGLES.map((e, i) => {
        const k = p(t, e.t - 0.2, e.t, Easing.bezier(0.55, 0, 0.9, 0.5)); // chute qui accélère, posée net
        return (
          <div key={i} style={{position: 'absolute', left: e.x - 46, top: lerp(e.y - 560, e.y - 120, k), opacity: p(t, e.t - 0.2, e.t - 0.12, LIN), filter: `blur(${(1 - k) * 6}px)`}}>
            <Epingle c={couleur} />
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: 540 - w / 2,
          top: 960 - 75,
          width: w,
          height: 150,
          borderRadius: 75,
          background: '#FFFFFF',
          boxShadow: `0 1px 6px rgba(32,33,36,0.16), ${ombre(0.9)}`,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 150, opacity: contenu, transform: `translateX(${-(1000 - w) / 2}px)`}}>
          <div style={{position: 'absolute', left: 44, top: 52}}>
            <Ic n="pin" s={46} c="#70757A" w={2.1} />
          </div>
          <div style={{position: 'absolute', left: 114, top: 0, height: 150, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 44, whiteSpace: 'pre'}}>
            {n === 0 ? (
              <>
                <span style={{display: 'inline-block', width: 3.5, height: 56, background: L.violet, marginRight: 4, opacity: caretOn}} />
                <span style={{color: '#8E8C96'}}>Où est ton entreprise ?</span>
              </>
            ) : (
              <>
                <span style={{color: '#202124'}}>{ADRESSE.slice(0, n)}</span>
                <span style={{display: 'inline-block', width: 3.5, height: 56, background: L.violet, marginLeft: 3, opacity: caretOn}} />
              </>
            )}
          </div>
          <div
            style={{
              position: 'absolute',
              right: 22,
              top: 22,
              height: 106,
              padding: '0 40px',
              borderRadius: 53,
              background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28)',
              display: 'grid',
              placeItems: 'center',
              fontFamily: SANS,
              fontWeight: 650,
              fontSize: 40,
              color: '#FFFFFF',
            }}
          >
            Confirmer
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= 7. CARTE OSM (10,85 → 12,40) */
const SION = {x: (7.36 - 6.08) * 780, y: (46.62 - 46.233) * 780 * 1.44};
const Carte: React.FC<{t: number}> = ({t}) => {
  const z = p(t, 10.86, 11.95, Easing.bezier(0.25, 0.1, 0.15, 1)); // la caméra recule en continu ×3,5 → ×0,9
  const s = Math.exp(lerp(Math.log(3.5), Math.log(0.9), z));
  const px = lerp(540, SION.x * 0.9 + 60, z);
  const py = lerp(1120, SION.y * 0.9 + 950, z);
  const tx = px - SION.x * s;
  const ty = py - SION.y * s;
  const voile = p(t, 10.95, 11.2);
  const blanc = p(t, 12.0, 12.35, EIO);
  return (
    <AbsoluteFill style={{opacity: p(t, 10.82, 10.92, LIN)}}>
      <CarteOSM2 s={s} tx={tx} ty={ty} trace={p(t, 10.95, 11.9, EIO)} etiquettesMinY={760} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(253,251,252,1) 0%, rgba(253,251,252,0.97) 30%, rgba(253,251,252,0) 43%)', opacity: voile}} />
      {/* titre = sous-titre cinétique de la voix (calque Mots, hors flou) */}
      {/* fondu bas : la carte s'arrête proprement sous la zone utile */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(253,251,252,0) 80%, rgba(253,251,252,1) 92%)'}} />
      <Attribution2 />
      <AbsoluteFill style={{background: L.fond, opacity: blanc}} />
    </AbsoluteFill>
  );
};

/* ================================================================= 8–11. FIN V2 : LOGO CONSTRUIT + CAPTURES EN ORBITE */
const ORBITE = [
  {f: 'agrumi', url: 'Agrumi (exemple)'},
  {f: 'crm', url: 'CRM garage (démo)'},
  {f: 'o_sa-taches', url: 'Super Agent · tâches (démo)'},
  {f: 'o_client', url: 'Fiche client (démo)'},
  {f: 'agent', url: 'elzak.ch/super-agent'},
  {f: 'o_sa-supervision', url: 'Super Agent · supervision (démo)'},
  {f: 'verge', url: 'Verge (exemple)'},
  {f: 'devis', url: 'elzak.ch/devis'},
];
const Orbite: React.FC<{t: number}> = ({t}) => {
  const range = p(t, 13.95, 14.62, Easing.bezier(0.6, 0, 0.75, 0.2)); // tout se range (riser)
  const items = ORBITE.map((o, i) => {
    const entree = p(t, 12.46 + i * 0.035, 12.95 + i * 0.035);
    const th = (i / ORBITE.length) * Math.PI * 2 + 0.42 + 0.3 * (t - 12.4) + range * 1.1; // orbite douce
    const prof = Math.cos(th); // 1 = au fond (haut), -1 = devant (bas)
    const rx = 700 * (1 - 0.85 * range);
    const ry = 700 * (1 - 0.85 * range);
    const x = 540 + rx * Math.sin(th);
    const y = 930 - ry * prof;
    const sc = lerp(0.62, 1.2, (1 - prof) / 2) * lerp(0.7, 1, entree) * (1 - 0.7 * range);
    const flou = 1.2 + 5.5 * Math.abs(prof) + (1 - entree) * 12; // profondeur de champ : net sur le plan du logo
    const op = entree * (1 - p(t, 14.25, 14.6, LIN)) * lerp(0.75, 1, (1 - prof) / 2);
    return {o, x, y, sc, flou, op, prof};
  });
  return (
    <AbsoluteFill>
      {items
        .sort((a, b) => b.prof - a.prof)
        .map(({o, x, y, sc, flou, op}) =>
          op <= 0.001 ? null : (
            <div key={o.f} style={{position: 'absolute', left: x - 230, top: y - 160, opacity: op, transform: `scale(${sc})`, filter: `blur(${flou}px)`}}>
              <Fenetre3 f={o.f} url={o.url} w={460} />
            </div>
          ),
        )}
    </AbsoluteFill>
  );
};
const Fin: React.FC<{t: number}> = ({t}) => {
  // le logo se construit comme au début (W 12,40 → tuile ; robot tracé ; antenne qui claque P 12,66 ; nom qui glisse)
  const apparait = p(t, 12.4, 12.435, LIN);
  const robot = p(t, 12.46, 12.64);
  const antenne = interpolateColors(p(t, 12.65, 12.68, LIN), [0, 1], ['#FFFFFF', L.violet]);
  const claque = 1 + 0.06 * (1 - p(t, 12.66, 12.86)) * (t >= 12.66 ? 1 : 0);
  const glisse = p(t, 12.72, 13.08, EIO);
  const tx0 = lerp(430, 96, glisse);
  const onde = p(t, 12.5, 12.72, EO);
  const tenue = 1 + 0.02 * p(t, 13.08, 13.95, LIN);
  // 13,95 → 14,75 : le bloc glisse en signature en haut à gauche (riser), puis quasi-immobile jusqu'au hit
  const sig = p(t, 13.95, 14.75, EIO);
  const k = lerp(tenue, 0.3, sig);
  const ox = lerp(0, 76 - 96 * 0.3, sig);
  const oy = lerp(0, 252 - 850 * 0.3, sig);
  const derive = 1 + 0.015 * p(t, 15.18, 17.5, LIN);
  const ligne = p(t, 15.42, 15.8, EO);
  return (
    <AbsoluteFill>
      <Orbite t={t} />
      {/* voile très léger : le logo reste l'objet net du premier plan */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 620px 360px at 540px 960px, rgba(253,251,252,0.85) 0%, rgba(253,251,252,0.45) 55%, rgba(253,251,252,0) 100%)', opacity: p(t, 12.5, 12.9) * (1 - sig)}} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${ox}px, ${oy}px) scale(${k})`, transformOrigin: '0 0'}}>
        <div
          style={{
            position: 'absolute',
            left: tx0 + 110 - 160,
            top: 960 - 160,
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: `3px solid ${L.violet}`,
            opacity: (1 - onde) * (t > 12.5 ? 0.45 : 0),
            transform: `scale(${0.7 + onde * 0.9})`,
          }}
        />
        <div style={{position: 'absolute', left: tx0 + 220, top: 960 - 95, width: 900, height: 230, overflow: 'hidden'}}>
          <div style={{...NOM, transform: `translateX(${lerp(-680, 48, glisse)}px)`, filter: `blur(${(1 - p(t, 12.78, 13.08)) * 10}px)`}}>ELZAK</div>
        </div>
        <Tuile s={220} antenne={antenne} robotK={robot} style={{left: tx0, top: 960 - 110, opacity: apparait, transform: `scale(${lerp(0.82, 1, apparait) * claque})`}} />
      </div>
      {/* HIT 15,18 : « Commente DEVIS » lisible pile à l'impact */}
      {t >= 15.0 && (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${derive})`, transformOrigin: '50% 40%'}}>
          <div style={{position: 'absolute', left: 70, top: 600}}>
            <Masque t={t} a={15.066}>
              <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 168, color: L.encre, letterSpacing: -5, lineHeight: 1}}>Commente</div>
            </Masque>
            <Masque t={t} a={15.066}>
              <div style={{fontFamily: DISPLAY, fontWeight: 750, fontSize: 350, color: L.violet, letterSpacing: -12, lineHeight: 0.92, marginLeft: -10}}>DEVIS</div>
            </Masque>
          </div>
          <div style={{position: 'absolute', left: 76, top: 1150, height: 3, width: 928 * ligne, background: L.ligne}} />
          <div style={{position: 'absolute', left: 76, top: 1196}}>
            <Masque t={t} a={15.5}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 84, color: L.encre, letterSpacing: -2, lineHeight: 1}}>elzak.ch</div>
            </Masque>
            <Masque t={t} a={15.62} style={{marginTop: 24}}>
              <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 44, color: L.gris}}>PME du Valais et de Suisse romande</div>
            </Masque>
            <Masque t={t} a={15.74} style={{marginTop: 14}}>
              <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 40, color: L.gris2}}>@zachary.cmj · Sion, Valais</div>
            </Masque>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================= SOUS-TITRES CINÉTIQUES (voix) */
// temps = début de chaque mot dans la voix (voix_mots.json) ; chaque mot monte de son masque 0,06 s avant d'être dit
type Mot = [string, number, boolean?];
const GROUPES: {a: number; b: number; x: number; y: number; fs: number; lignes: Mot[][]}[] = [
  {a: 2.01, b: 4.6, x: 70, y: 270, fs: 112, lignes: [[['Un', 2.05], ['site,', 2.14], ['un', 2.63], ['CRM,', 2.73, true]], [['un', 3.49], ['agent', 3.65], ['IA ?', 3.89]]]},
  {a: 7.03, b: 8.84, x: 70, y: 250, fs: 128, lignes: [[['Un', 7.07], ['logiciel', 7.18]], [['pensé', 7.77], ['pour', 8.15], ['toi.', 8.38, true]]]},
  {a: 8.91, b: 9.93, x: 70, y: 280, fs: 128, lignes: [[['Conçu', 8.95], ['à', 9.35], ['Sion,', 9.45]]]},
  {a: 9.95, b: 12.0, x: 70, y: 280, fs: 128, lignes: [[['Pour', 10.01], ['les', 10.16], ['PME', 10.31]], [['du', 10.69], ['Valais', 10.87, true], ['et', 11.39], ['de', 11.51]], [['Suisse', 11.65], ['romande.', 11.95]]]},
];
const Mots: React.FC<{t: number}> = ({t}) => {
  const voile = p(t, 2.0, 2.2) * (1 - p(t, 4.58, 4.74, EI));
  return (
    <AbsoluteFill>
      {/* voile clair en haut pendant la barre : les mots restent lisibles sur les captures */}
      {voile > 0 && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(253,251,252,0.96) 0%, rgba(253,251,252,0.95) 29%, rgba(253,251,252,0) 38%)', opacity: voile}} />}
      {GROUPES.map((g, gi) => {
        if (t < g.a - 0.1 || t > g.b + 0.4) return null;
        const sortie = g.b >= 12 ? 0 : p(t, g.b, g.b + 0.14, EI);
        const fondu = g.b >= 12 ? 1 - p(t, 12.2, 12.42, EIO) : 1;
        return (
          <div key={gi} style={{position: 'absolute', left: g.x, top: g.y, opacity: (1 - sortie) * fondu, transform: `translateY(${-sortie * 60}px)`}}>
            {g.lignes.map((l, li) => (
              <div key={li} style={{...titre(g.fs), display: 'flex', gap: '0.26em', overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
                {l.map(([m, d, v]) => {
                  const k = p(t, d - 0.06, d + 0.32);
                  return (
                    <span key={m + d} style={{display: 'inline-block', color: v ? L.violet : L.encre, transform: `translateY(${(1 - k) * 110}%)`, opacity: k > 0 ? 1 : 0}}>
                      {m}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ================================================================= montage */
const Scene: React.FC<{net?: boolean}> = ({net = false}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: net ? 'transparent' : L.fond, overflow: 'hidden', visibility: net ? 'hidden' : undefined}}>
      {!net && t < 1.1 && <Voici t={t} />}
      {!net && dans(t, 1.09, 2.0) && <LogoConstruit t={t} />}
      {dans(t, 2.0, 7.26) && <BarreListe t={t} />}
      {!net && dans(t, 7.22, 9.08) && <Devis t={t} />}
      {!net && dans(t, 7.08, 7.42) && <Rayures t={t} />}
      {!net && dans(t, 8.95, 10.88) && <Adresse t={t} />}
      {!net && dans(t, 10.8, 12.4) && <Carte t={t} />}
      {!net && t >= 12.34 && <Fin t={t} />}
    </AbsoluteFill>
  );
};

export const OutilFilm3: React.FC<{son?: boolean; flou?: boolean; musique?: boolean}> = ({son = true, flou = true, musique = false}) => {
  const t = useCurrentFrame() / FPS;
  const fenetre = t >= NET_A && t < NET_B;
  return (
    <Fonts>
      <AbsoluteFill style={{background: L.fond}}>
        <CalqueCtx.Provider value={fenetre ? 'fond' : 'tout'}>
          {flou ? (
            <CameraMotionBlur samples={10} shutterAngle={180}>
              <Scene />
            </CameraMotionBlur>
          ) : (
            <Scene />
          )}
        </CalqueCtx.Provider>
        {/* calque net : texte tapé, bouton, curseur — jamais flous */}
        {fenetre && (
          <CalqueCtx.Provider value="net">
            <Scene net />
          </CalqueCtx.Provider>
        )}
        <Mots t={t} />
        {son && <Audio src={staticFile(musique ? 'outil/mix_voix3_musique.wav' : 'outil/mix_voix3.wav')} />}
      </AbsoluteFill>
    </Fonts>
  );
};

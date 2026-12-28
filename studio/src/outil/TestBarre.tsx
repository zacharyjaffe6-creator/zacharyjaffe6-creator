import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, random, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Fonts} from '../elzak2/fx';
import {DISPLAY, SANS, Ic} from './ui';
import {L, Robot, ombre} from './Styleframes2';

// TEST DE MOUVEMENT — scène « barre de recherche », temps de la référence 2,00 → 5,00 s (180 images à 60 i/s).
// Partition (carte des temps) : p 2,08 · W 2,55 · p 2,66 / 2,80 · W 2,97 · p 3,15 / 3,42 / 3,57 · P 3,72 (clic) · I 4,12 · W 4,63.
// Principe : la caméra bouge, les objets se posent. Vraies captures d'elzak.ch en arrière-plan, à plusieurs profondeurs.

export const T0 = 2.0;
export const DUREE_TEST = 180;

const EO = Easing.bezier(0.16, 1, 0.3, 1); // arrivée rapide, pose longue
const EIO = Easing.bezier(0.65, 0, 0.35, 1);
const EI = Easing.bezier(0.7, 0, 0.84, 0);
const p = (t: number, a: number, b: number, e: (x: number) => number = EO) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------------------------------------------------------- frappe naturelle */
const PHRASE = 'De quoi ton entreprise a besoin ?';
const FRAPPE_DEBUT = 2.7;
const FRAPPE_FIN = 3.62;
// délais irréguliers (graine fixe), plus longs après une espace : rythme humain, pas une machine
const DELAIS = (() => {
  const d = PHRASE.split('').map((c, i) => (0.6 + random(`k${i}`) * 0.8) * (PHRASE[i - 1] === ' ' ? 1.7 : 1));
  const s = d.reduce((a, b) => a + b, 0);
  let acc = 0;
  return d.map((x) => (acc += x) / s);
})();
const tapes = (t: number) => {
  if (t < FRAPPE_DEBUT) return 0;
  const k = (t - FRAPPE_DEBUT) / (FRAPPE_FIN - FRAPPE_DEBUT);
  return DELAIS.filter((x) => x <= k).length;
};

/* ---------------------------------------------------------------- géométrie (monde) */
const BX = 40;
const BW = 1000;
const BH = 150;
const BY = 665; // haut de la barre
const TXT_X = BX + 44 + 46 + 24; // début du texte
const FS = 42;
const CW = FS * 0.5; // chasse moyenne Inter 500 (suivi caméra seulement)
const BTN = {x: BX + BW - 22 - 106, y: BY + (BH - 106) / 2, d: 106};
const SUGG = [
  {n: 'site', l: 'Site web'},
  {n: 'logiciel', l: 'Logiciel sur mesure'},
  {n: 'crm', l: 'CRM sur mesure'},
  {n: 'auto', l: 'Automatisation'},
  {n: 'ia', l: 'Agent IA'},
];
const RH = 100;

/* ---------------------------------------------------------------- caméra */
const camera = (t: number) => {
  const caret = (tt: number) => TXT_X + tapes(tt) * CW;
  // caret lissé (moyenne glissante sur 0,16 s) : la caméra suit sans à-coups
  let suivi = 0;
  for (let i = 0; i < 8; i++) suivi += caret(t - i * 0.02);
  suivi /= 8;
  const s2 = 1.9;
  const demi = 540 / s2;
  const cxSuivi = Math.min(Math.max(suivi + 60, BX + demi - 20), BX + BW - demi + 30);

  let cx = 540;
  let cy = BY + 75;
  let s = 1 + 0.035 * p(t, 2.0, 2.47, (x) => x);
  const k1 = p(t, 2.47, 2.72, EIO); // le logo s'étire : la caméra recadre
  cy = lerp(cy, 960, k1);
  s = lerp(s, 1, k1);
  const k2 = p(t, 2.97, 3.17, EO); // gros plan dans la barre
  cx = lerp(cx, cxSuivi, k2);
  cy = lerp(cy, BY + 75, k2);
  s = lerp(s, s2, k2);
  const k3 = p(t, 3.86, 4.12, Easing.bezier(0.45, 0, 0.15, 1)); // retour plan large, posé pile à 4,12
  cx = lerp(cx, 540, k3);
  cy = lerp(cy, 960, k3);
  s = lerp(s, 1, k3);
  s *= 1 + 0.025 * p(t, 4.12, 4.6, (x) => x); // dérive lente : jamais d'image figée
  const k4 = p(t, 4.55, 4.95, EIO); // poussée vers la liste (transition portée)
  cy = lerp(cy, 1000, k4);
  s = lerp(s, 1.08, k4);
  return {cx, cy, s};
};
const transfo = (c: {cx: number; cy: number; s: number}, prof = 1) => {
  const s = 1 + (c.s - 1) * prof;
  const cx = 540 + (c.cx - 540) * prof;
  const cy = 960 + (c.cy - 960) * prof;
  return `translate(540px, 960px) scale(${s}) translate(${-cx}px, ${-cy}px)`;
};

/* ---------------------------------------------------------------- vraies captures elzak.ch */
const CAPTURES = [
  {f: 'crm', url: 'elzak.ch/realisations/crm-garage', x: -70, y: 250, w: 540, prof: 0.55, flou: 3, ap: 2.66},
  {f: 'agent', url: 'elzak.ch/super-agent', x: 600, y: 300, w: 500, prof: 0.7, flou: 1.5, ap: 2.66},
  {f: 'devis', url: 'elzak.ch/devis', x: 330, y: 140, w: 400, prof: 0.35, flou: 5, ap: 2.8},
  {f: 'home', url: 'elzak.ch', x: 560, y: 1395, w: 560, prof: 0.8, flou: 1.5, ap: 2.8},
  {f: 'agrumi', url: 'elzak.ch/realisations/agrumi', x: -150, y: 1350, w: 560, prof: 1.35, flou: 9, ap: 2.8},
  {f: 'verge', url: 'elzak.ch/realisations/verge', x: 820, y: 1050, w: 420, prof: 0.45, flou: 5, ap: 2.66},
];

const Fenetre: React.FC<{f: string; url: string; w: number}> = ({f, url, w}) => (
  <div style={{width: w, borderRadius: 22, overflow: 'hidden', background: '#FFFFFF', boxShadow: ombre(w / 700)}}>
    <div style={{height: 38, background: '#F2F1F4', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', borderBottom: '1px solid #E6E4E9'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 11, height: 11, borderRadius: '50%', background: '#D5D3D9'}} />
      ))}
      <div style={{flex: 1, height: 22, margin: '0 30px', borderRadius: 11, background: '#FFFFFF', fontFamily: SANS, fontSize: 13, color: '#8A8892', display: 'grid', placeItems: 'center'}}>
        {url}
      </div>
    </div>
    <Img src={staticFile(`outil/captures/${f}.jpg`)} style={{display: 'block', width: w, height: w * 0.625, objectFit: 'cover', objectPosition: 'top'}} />
  </div>
);

/* ---------------------------------------------------------------- scène */
const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = T0 + frame / 60;
  const cam = camera(t);

  // 1) logo → barre (2,45 → 2,64) ; W 2,55
  const m = p(t, 2.46, 2.64, EIO);
  const tuile = {x: 96, y: BY + 75 - 110, w: 220, h: 220};
  const r = {
    x: lerp(tuile.x, BX, m),
    y: lerp(tuile.y, BY, m),
    w: lerp(tuile.w, BW, m),
    h: lerp(tuile.h, BH, m),
  };
  const nomOp = 1 - p(t, 2.42, 2.53, EI);
  const robotOp = 1 - p(t, 2.44, 2.52, EI);
  const fondBarre = interpolateColors(m, [0, 0.35, 0.75, 1], ['#1E1E23', '#2A2A30', '#F4F3F6', '#FFFFFF']);
  const contenu = p(t, 2.6, 2.72);

  // 2) suggestions qui descendent (3,25 →), comme une vraie recherche
  const ouv = p(t, 3.9, 4.2, EO); // les suggestions descendent pendant le retour large : posées sur l'impact 4,12
  const panneau = ouv * (SUGG.length * RH + 28);
  // transition de sortie (4,55 →) : la barre se replie, la liste devient la carte « Choisis ton outil »
  const sortie = p(t, 4.55, 4.65, EI);
  const titre = p(t, 4.67, 4.9, EO);

  const n = tapes(t);
  const dernier = n > 0 ? FRAPPE_DEBUT + DELAIS[n - 1] * (FRAPPE_FIN - FRAPPE_DEBUT) : FRAPPE_DEBUT;
  const caretOn = n < PHRASE.length && t < FRAPPE_FIN ? 1 : Math.floor((t - dernier) / 0.53) % 2 === 0 ? 1 : 0;

  // curseur : arrive 3,38 → 3,66, clic 3,72 (P), disparaît après le retour large
  const arr = p(t, 3.36, 3.66, EO);
  const cur = {x: lerp(BX + BW + 160, BTN.x + 58, arr), y: lerp(BY + 420, BTN.y + 56, arr)};
  const appui = t >= 3.7 && t < 3.8 ? 0.86 : 1;
  const curOp = p(t, 3.36, 3.42) * (1 - p(t, 4.2, 4.35));
  const onde = p(t, 3.72, 4.05, EO);

  return (
    <AbsoluteFill style={{background: L.fond, overflow: 'hidden'}}>
      {/* lumière de la référence (lavis chaud) transposée en lavande très pâle */}

      {/* captures derrière (profondeur < 1) */}
      {CAPTURES.filter((c) => c.prof < 1).map((c) => (
        <Capture key={c.f} c={c} t={t} cam={cam} sortie={sortie} />
      ))}

      {/* monde : logo, barre, suggestions, curseur */}
      <AbsoluteFill style={{transform: transfo(cam), transformOrigin: '0 0'}}>
        {/* nom ELZAK (le logo) */}
        <div
          style={{
            position: 'absolute',
            left: 96 + 220 + 48,
            top: BY + 75 - 95,
            fontFamily: DISPLAY,
            fontWeight: 650,
            fontSize: 190,
            lineHeight: 1,
            color: L.encre,
            letterSpacing: -4,
            opacity: nomOp,
            transform: `translateX(${p(t, 2.42, 2.53, EI) * 120}px)`,
          }}
        >
          ELZAK
        </div>

        {/* la tuile du logo qui devient la barre */}
        <div
          style={{
            position: 'absolute',
            left: r.x,
            top: r.y,
            width: r.w,
            height: r.h + panneau,
            borderRadius: `${lerp(60, 75, m)}px ${lerp(60, 75, m)}px ${lerp(60, 75 - 35 * ouv, m)}px ${lerp(60, 75 - 35 * ouv, m)}px`,
            background: fondBarre,
            boxShadow:
              m < 0.5
                ? `${ombre(1)}, inset 0 2px 0 rgba(255,255,255,0.16)`
                : `0 1px 6px rgba(32,33,36,0.16), ${ombre(0.9)}, inset 0 1px 0 #FFFFFF`,
            overflow: 'hidden',
            opacity: 1 - sortie * 0.0,
          }}
        >
          {/* robot du logo */}
          <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 220, display: 'grid', placeItems: 'center', opacity: robotOp}}>
            <Robot size={150} trait="#FFFFFF" visage="#1D1D22" antenne={L.violet} />
          </div>

          {/* ligne de recherche */}
          <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, opacity: contenu * (1 - sortie), transform: `translateY(${-sortie * 30}px)`}}>
            <div style={{position: 'absolute', left: 44, top: (BH - 46) / 2}}>
              <Ic n="loupe" s={46} c="#70757A" w={2.1} />
            </div>
            <div style={{position: 'absolute', left: TXT_X - BX, top: 0, height: BH, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 500, fontSize: FS, color: '#202124', whiteSpace: 'pre', letterSpacing: -0.2}}>
              {PHRASE.slice(0, n)}
              <span style={{display: 'inline-block', width: 3.5, height: 54, background: L.violet, marginLeft: 3, opacity: caretOn}} />
            </div>
            {/* bouton rechercher (accent) */}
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
                transform: `scale(${t >= 3.7 && t < 3.82 ? 0.92 : 1})`,
              }}
            >
              <svg width={50} height={50} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
          </div>

          {/* suggestions */}
          <div style={{position: 'absolute', left: 0, top: BH, width: BW, opacity: ouv}}>
            <div style={{height: 1.5, margin: '0 44px', background: '#E8E7EB', opacity: 1 - sortie}} />
            {SUGG.map((sg, i) => {
              const a = p(t, 3.88 + i * 0.03, 4.1 + i * 0.03, EO);
              return (
                <div
                  key={sg.n}
                  style={{
                    height: RH,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 30,
                    padding: '0 44px',
                    opacity: a,
                    transform: `translateY(${(1 - a) * -18}px)`,
                  }}
                >
                  <Ic n={sg.n} s={44} c="#70757A" w={1.9} />
                  <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 42, color: '#202124', letterSpacing: -0.3}}>{sg.l}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* titre de la carte suivante, qui prend la place de la barre */}
        <div style={{position: 'absolute', left: BX + 50, top: BY + 22, overflow: 'hidden', height: 110}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 84, color: L.encre, letterSpacing: -2, lineHeight: 1.2, transform: `translateY(${(1 - titre) * 110}%)`}}>
            Choisis ton outil
          </div>
        </div>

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
            transform: `scale(${0.5 + onde * 1.0})`,
          }}
        />

        {/* curseur */}
        <svg
          width={70}
          height={91}
          viewBox="0 0 20 26"
          style={{position: 'absolute', left: cur.x, top: cur.y, opacity: curOp, transform: `scale(${appui})`, transformOrigin: '10% 5%', filter: 'drop-shadow(0 6px 10px rgba(20,18,30,0.28))', overflow: 'visible'}}
        >
          <path d="M2 1.5v19.5l5.2-4.6 3.3 7.4 3.4-1.5-3.3-7.2h7z" fill={L.encre} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </AbsoluteFill>

      {/* captures devant (profondeur > 1, flou de premier plan) */}
      {CAPTURES.filter((c) => c.prof > 1).map((c) => (
        <Capture key={c.f} c={c} t={t} cam={cam} sortie={sortie} />
      ))}
    </AbsoluteFill>
  );
};

const Capture: React.FC<{c: (typeof CAPTURES)[number]; t: number; cam: {cx: number; cy: number; s: number}; sortie: number}> = ({c, t, cam, sortie}) => {
  const a = p(t, c.ap, c.ap + 0.4, EO);
  const op = p(t, c.ap, c.ap + 0.12, (x) => x) * (1 - p(t, 4.62, 4.85, EI));
  // à la sortie, les captures s'écartent du centre (elles « laissent passer » la caméra)
  const ecart = sortie * 220 * (c.x + c.w / 2 < 540 ? -1 : 1);
  return (
    <AbsoluteFill style={{transform: transfo(cam, c.prof), transformOrigin: '0 0'}}>
      <div
        style={{
          position: 'absolute',
          left: c.x + ecart,
          top: c.y,
          opacity: op,
          transform: `scale(${0.72 + 0.28 * a}) rotate(${(c.x < 300 ? -1 : 1) * 3}deg)`,
          filter: `blur(${c.flou + (1 - a) * 10}px)`,
        }}
      >
        <Fenetre f={c.f} url={c.url} w={c.w} />
      </div>
    </AbsoluteFill>
  );
};

export const TestBarre: React.FC<{son?: boolean; flou?: boolean}> = ({son = true, flou = true}) => (
  <Fonts>
    <AbsoluteFill style={{background: L.fond}}>
      {flou ? (
        <CameraMotionBlur samples={10} shutterAngle={180}>
          <Scene />
        </CameraMotionBlur>
      ) : (
        <Scene />
      )}
      {son && <Audio src={staticFile('outil/test-barre.wav')} />}
    </AbsoluteFill>
  </Fonts>
);

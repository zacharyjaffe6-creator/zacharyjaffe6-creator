import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, INOUT, L, OUT, P, PaperBg, clamp, color, font, shake, speed} from '../fx';
import {BEAT} from '../grid';

/**
 * PLAN 2 — L'odomètre (T4–T7). Gros plan macro de roues de chiffres plus grandes que le cadre : le temps qui fuit.
 * Entrée en traînée sur T4, rampe de vitesse, « Le vôtre. » claque sur T6 (graisse 200 → 800), sortie en traînée.
 * Les chiffres ne s'arrêtent jamais : aucun résultat chiffré n'est affirmé.
 */
const B = (k: number) => 8 + k * BEAT; // k = 0 ↔ T4
const CELL = 560; // hauteur d'une cellule de chiffre
const WIN = 920; // hauteur de la fenêtre visible
const CY = 640; // centre vertical de la fenêtre
const CW = 330; // largeur d'une colonne
const FS = 560;

// vitesse de la colonne des unités (chiffres / image) : rampe qui s'emballe
const spd = (ff: number) => 0.012 + 0.62 * Math.pow(P(ff, B(0), 36, [0.55, 0, 1, 1]), 1.6);
const unitsAt = (f: number) => {
  let v = 3.0;
  for (let i = 0; i < f; i++) v += spd(i);
  return v;
};
const inX = (f: number) => 1500 * (1 - P(f, 0, 9, OUT));
const outX = (f: number) => -1700 * P(f, B(3) + 4, 9, IN);

const Column: React.FC<{v: number; x: number; blurY: number; dim: number}> = ({v, x, blurY, dim}) => {
  const digits = Array.from({length: 40}, (_, i) => i % 10);
  const off = ((v % 10) + 10) * CELL - (WIN - CELL) / 2;
  const mask = 'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)';
  return (
    <div style={{position: 'absolute', left: x, top: CY - WIN / 2, width: CW, height: WIN, overflow: 'hidden', WebkitMaskImage: mask, maskImage: mask, opacity: dim}}>
      <HBlur x={0} y={blurY} style={{position: 'absolute', left: 0, top: 0, width: CW, transform: `translateY(${-off}px)`}}>
        {digits.map((d, i) => (
          <div key={i} style={{height: CELL, lineHeight: `${CELL}px`, textAlign: 'center', fontFamily: font.display, fontWeight: 800, fontSize: FS, letterSpacing: '-0.05em', color: color.ink}}>{d}</div>
        ))}
      </HBlur>
    </div>
  );
};

export const Plan2Odometre: React.FC<{composite?: boolean}> = ({composite}) => {
  const f = useCurrentFrame();
  const vU = unitsAt(f);
  const sp = spd(f) * CELL;
  const blurY = clamp(sp * 0.42, 0, 70);
  const dim = L(1, 0.22, P(f, B(2), 10, OUT));
  const sk = shake(f, B(0), 10);
  const sk2 = shake(f, B(2), 13);
  const camS = L(1.18, 1, P(f, B(0), 50, INOUT));
  const x0 = inX(f) + outX(f);
  const bx = f < 10 ? speed(inX, f) * 0.55 : speed(outX, f) * 0.55;
  // « Le vôtre. »
  const e = P(f, B(2) - 2, 11, OUT);
  const wgt = L(200, 800, e);
  const sc = L(1.4, 1, e);
  const left = 4 * 56;
  const cols = [-200, -200 + CW, -200 + CW * 2 + 160, -200 + CW * 3 + 160];
  return (
    <AbsoluteFill>
      {!composite && <PaperBg />}
      <AbsoluteFill style={{transform: `translate(${sk[0] + sk2[0]}px, ${sk[1] + sk2[1]}px) scale(${camS})`, transformOrigin: '50% 40%'}}>
        <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
          <Column v={vU / 60} x={cols[0]} blurY={blurY * 0.1} dim={dim} />
          <Column v={vU / 6} x={cols[1]} blurY={blurY * 0.2} dim={dim} />
          <div style={{position: 'absolute', left: -200 + CW * 2, top: CY - 290, width: 160, textAlign: 'center', fontFamily: font.display, fontWeight: 800, fontSize: FS, lineHeight: `${CELL}px`, letterSpacing: '-0.05em', color: color.ink, opacity: dim}}>:</div>
          <Column v={vU / 10} x={cols[2]} blurY={blurY * 0.55} dim={dim} />
          <Column v={vU} x={cols[3]} blurY={blurY} dim={dim} />
          {/* règles de lecture : la précision d'un instrument */}
          <div style={{position: 'absolute', left: 0, right: 0, top: CY - 300, height: 2, background: color.ink, opacity: 0.2}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: CY + 300, height: 2, background: color.ink, opacity: 0.2}} />
          <div style={{position: 'absolute', right: 56, top: 1180, textAlign: 'right', fontFamily: font.display, fontWeight: 500, fontSize: 52, lineHeight: 1.12, letterSpacing: '-0.03em', color: color.ink}}>
            {['Chaque tâche répétée', 'coûte du temps.'].map((t, i) => {
              const ee = P(f, B(0) + 8 + i * 4, 14, OUT);
              return <div key={i} style={{opacity: clamp(ee * 2.2), transform: `translateX(${(1 - ee) * 70}px)`, filter: `blur(${(1 - ee) * 8}px)`}}>{t}</div>;
            })}
          </div>
          {f >= B(2) - 2 && (
            <div style={{position: 'absolute', left, top: 1280, transform: `scale(${sc})`, transformOrigin: '0 100%', opacity: clamp(e * 3), fontFamily: font.display, fontWeight: wgt, fontSize: 300, lineHeight: 0.9, letterSpacing: '-0.06em', color: color.accent, filter: `blur(${(1 - e) * 6}px)`}}>
              Le<br />vôtre.
            </div>
          )}
        </HBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

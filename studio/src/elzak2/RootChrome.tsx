import React from 'react';
import {useCurrentFrame} from 'remotion';
import {color, font, P, clamp} from './fx';
import {T} from './grid';

/** Bandeau éditorial unique pour tout le film : index de plan (à gauche) + wordmark micro (à droite).
 *  Le texte change aux temps de bascule ; la teinte suit le fond (encre sur papier, clair sur violet). */
type Seg = {from: number; label: string; tone: 'ink' | 'light'};
const SEGS: Seg[] = [
  {from: 0, label: '01 / 12 — Encore.', tone: 'ink'},
  {from: T(4), label: '02 / 12 — le temps qui fuit', tone: 'ink'},
  {from: T(8), label: '03 / 12 — trois pertes', tone: 'ink'},
  {from: T(12), label: '04 / 12 — le nœud', tone: 'ink'},
  {from: T(16), label: '05 / 12 — le drop', tone: 'ink'},
  {from: T(20), label: '06 / 12 — sur mesure', tone: 'light'},
  {from: T(24), label: '07 / 12 — un cadre, quatre outils', tone: 'light'},
  {from: T(28), label: '08 / 12 — connecté', tone: 'light'},
  {from: T(32), label: '09 / 12 — sous contrôle', tone: 'light'},
  {from: T(36) + 2, label: '10 / 12 — la propriété', tone: 'ink'},
];
const END = T(40);

export const RootChrome: React.FC = () => {
  const f = useCurrentFrame();
  const i = SEGS.reduce((a, s, k) => (f >= s.from ? k : a), 0);
  const seg = SEGS[i];
  const prev = SEGS[Math.max(0, i - 1)];
  const sw = i === 0 ? 1 : P(f, seg.from, 9);
  const intro = P(f, 10, 10);
  const outro = 1 - P(f, END - 2, 8);
  const tone = seg.tone;
  const mix = (a: 'ink' | 'light', b: 'ink' | 'light') => (a === b ? 1 : 0);
  const cLabel = (t: 'ink' | 'light') => (t === 'ink' ? color.mute : color.glowLight);
  const cMark = (t: 'ink' | 'light') => (t === 'ink' ? color.text : '#fff');
  const op = intro * outro;
  return (
    <>
      <div style={{position: 'absolute', left: 56, top: 104, height: 30, overflow: 'hidden', opacity: op}}>
        {sw < 1 && i > 0 && <div style={{position: 'absolute', whiteSpace: 'nowrap', fontFamily: font.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.14em', textTransform: 'uppercase', color: cLabel(prev.tone), transform: `translateY(${-sw * 30}px)`, opacity: 1 - sw}}>{prev.label}</div>}
        <div style={{whiteSpace: 'nowrap', fontFamily: font.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.14em', textTransform: 'uppercase', color: cLabel(tone), transform: `translateY(${(1 - sw) * 30}px)`, opacity: clamp(sw * 1.6)}}>{seg.label}</div>
      </div>
      <div style={{position: 'absolute', right: 56, top: 100, opacity: op, fontFamily: font.display, fontWeight: 600, fontSize: 28, letterSpacing: '0.08em', color: cMark(tone)}}>ELZAK</div>
    </>
  );
};

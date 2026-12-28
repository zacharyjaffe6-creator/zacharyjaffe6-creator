import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HBlur, IN, L, OUT, P, VioletBg, clamp, color, font, shake, speed} from '../fx';
import {copy} from '../../elzak/theme';
import {BEAT} from '../grid';
import {Mascot} from '../../elzak/components/Mascot';
import {Pill} from './ui';

/**
 * PLAN 9 — Sous contrôle (T32–T35). Super Agent : un anneau en 5 segments (les 5 étapes), la carte « Deux actions à valider » ;
 * un point-curseur appuie sur Approuver sur T34. Tout le plan (fond compris) part ensuite en traînée vers le papier.
 */
const B = (k: number) => 8 + k * BEAT; // k = 0 ↔ T32
const STEPS = ['Analyser', 'Organiser', 'Préparer', 'Vérifier', 'Votre accord'];
const SEG_AT = [12, 22, 32, 40, B(2)]; // début de remplissage des 5 segments (le 5e = approbation, sur T34)
const CX = 540, CY = 830, R = 250;
const CARD = {x: 100, y: 1250, w: 880, h: 330};
const APPROVE = {x: CARD.x + 50 + 240 + 20 + 145, y: CARD.y + 190 + 37};
const outX = (f: number) => -1800 * P(f, 72, 9, IN);
const polar = (a: number) => [CX + R * Math.cos((a * Math.PI) / 180), CY + R * Math.sin((a * Math.PI) / 180)];
const arcPath = (i: number) => {
  const a0 = -90 + i * 72 + 6, a1 = -90 + (i + 1) * 72 - 6;
  const [x0, y0] = polar(a0), [x1, y1] = polar(a1);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

export const Plan9Controle: React.FC<{composite?: boolean}> = () => {
  const f = useCurrentFrame();
  const x0 = outX(f);
  const bx = speed(outX, f) * 0.55;
  const press = B(2); // 44
  const done = f >= press;
  const segP = SEG_AT.map((s, i) => P(f, s, i === 4 ? 12 : 9, OUT));
  const active = clamp(SEG_AT.filter((s) => f >= s).length - 1, 0, 4);
  const sk = shake(f, press, 9);
  // point-curseur
  const dotE = P(f, 36, 8, [0.5, 0, 0.1, 1]);
  const dx = L(CX, APPROVE.x + 44, dotE), dy = L(CY, APPROVE.y + 14, dotE);
  const pr = f >= press - 1 && f < press + 8 ? 1 - Math.sin(P(f, press - 1, 8, [0.4, 0, 0.6, 1]) * Math.PI) * 0.35 : 1;
  const dotOp = f < 36 ? 0 : 1 - P(f, press + 12, 8);
  const ring = P(f, press, 24, [0.2, 0.8, 0.3, 1]);
  const blink = ((f - 30) % 70) >= 0 && ((f - 30) % 70) < 5 && f > 30 ? 0.12 : 1;
  const hop = f >= press + 2 && f < press + 22 ? Math.sin(P(f, press + 2, 20, [0.3, 0, 0.7, 1]) * Math.PI) * 0.09 : 0;
  const cardE = P(f, 28, 14, OUT);
  return (
    <AbsoluteFill>
      <HBlur x={bx} style={{position: 'absolute', inset: 0, transform: `translateX(${x0}px)`}}>
        <VioletBg />
        <AbsoluteFill style={{transform: `translate(${sk[0]}px, ${sk[1]}px)`}}>
          {/* titre */}
          <div style={{position: 'absolute', left: 72, top: 230, fontFamily: font.display, fontSize: 130, lineHeight: 0.92, letterSpacing: '-0.055em', whiteSpace: 'nowrap'}}>
            {['L’IA prépare.', 'Vous validez.'].map((t, i) => {
              const e = P(f, B(0) - 4 + i * 8, 22, OUT);
              return (
                <div key={t} style={{height: 120, overflow: 'hidden', paddingBottom: 30, marginBottom: -30, boxSizing: 'content-box'}}>
                  <HBlur x={(1 - e) * 50} style={{transform: `translate(${(1 - e) * 200}px, ${(1 - e) * 112}%)`, opacity: clamp(e * 2.4), fontWeight: L(200, 600, e), color: i ? color.lavender : '#fff'}}>{t}</HBlur>
                </div>
              );
            })}
          </div>
          {/* anneau des 5 étapes */}
          <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920} viewBox="0 0 1080 1920" fill="none">
            {STEPS.map((_, i) => (
              <React.Fragment key={i}>
                <path d={arcPath(i)} stroke="rgba(255,255,255,0.18)" strokeWidth={30} strokeLinecap="round" opacity={P(f, 6 + i * 2, 8)} />
                <path d={arcPath(i)} stroke={i === 4 ? '#fff' : i === active && !done ? '#fff' : color.lavender} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - segP[i]} />
              </React.Fragment>
            ))}
            {ring > 0 && ring < 1 && <circle cx={CX} cy={CY} r={R + 30 + ring * 120} stroke="#fff" strokeWidth={4} opacity={(1 - ring) * 0.6} />}
          </svg>
          <div style={{position: 'absolute', left: CX - 190, top: CY - 86, width: 380, textAlign: 'center', fontFamily: font.sans, fontWeight: 600, fontSize: 30, letterSpacing: '0.14em', color: color.glowLight, opacity: P(f, 10, 8) * (1 - P(f, press + 8, 6))}}>
            ÉTAPE {active + 1} / 5
          </div>
          <div style={{position: 'absolute', left: CX - 200, top: CY - 40, width: 400, textAlign: 'center', fontFamily: font.display, fontWeight: 600, fontSize: 74, letterSpacing: '-0.04em', color: '#fff', opacity: P(f, 10, 8) * (1 - P(f, press + 8, 6))}}>
            {STEPS[active]}
          </div>
          {/* validation : la coche se trace, signée par une personne */}
          <svg style={{position: 'absolute', left: CX - 80, top: CY - 100, opacity: P(f, press + 8, 4)}} width={160} height={160} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5 L10 17.5 L19 7" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - P(f, press + 10, 12, [0.5, 0, 0.1, 1])} />
          </svg>
          <div style={{position: 'absolute', left: CX - 200, top: CY + 62, width: 400, textAlign: 'center', fontFamily: font.sans, fontWeight: 600, fontSize: 30, lineHeight: 1.2, letterSpacing: '0.1em', textTransform: 'uppercase', color: color.glowLight, opacity: P(f, press + 18, 10)}}>Validé par<br />une personne</div>
          {/* la mascotte regarde par-dessus la carte */}
          <div style={{position: 'absolute', left: 790, top: 1112, opacity: P(f, 26, 10)}}>
            <Mascot width={140} id="p9" blink={blink} think={f > 20 && f < press ? 0.5 + 0.5 * Math.sin(f / 3) : 0} hop={hop} />
          </div>
          {/* carte « Deux actions à valider » */}
          <div style={{position: 'absolute', left: CARD.x, top: CARD.y + (1 - cardE) * 140, width: CARD.w, height: CARD.h, borderRadius: 56, background: '#fff', padding: '46px 50px', opacity: clamp(cardE * 2), boxShadow: '0 60px 100px -40px rgba(6,5,11,0.6)'}}>
            <div style={{fontFamily: font.sans, fontWeight: 600, fontSize: 46, letterSpacing: '-0.02em', color: color.ink}}>Deux actions à valider</div>
            <div style={{fontFamily: font.sans, fontWeight: 500, fontSize: 32, color: color.mute, margin: '8px 0 34px'}}>Rien ne part sans votre accord.</div>
            <div style={{display: 'flex', gap: 20}}>
              <Pill bg="#EDEDF3" fg={color.ink} size={36}>Modifier</Pill>
              <div style={{transform: `scale(${pr})`}}><Pill bg={done ? color.accent : color.ink} fg="#fff" size={36}>{done ? 'Approuvé ✓' : 'Approuver'}</Pill></div>
            </div>
          </div>
          {/* point-curseur magenta */}
          <div style={{position: 'absolute', left: dx - 23 * pr, top: dy - 23 * pr, width: 46 * pr, height: 46 * pr, borderRadius: '50%', background: color.signal, opacity: dotOp, boxShadow: '0 0 0 12px rgba(222,114,232,0.22)'}} />
          <div style={{position: 'absolute', left: 0, top: 1700, width: 1080, textAlign: 'center', fontFamily: font.sans, fontWeight: 600, fontSize: 26, lineHeight: 1.35, letterSpacing: '0.14em', textTransform: 'uppercase', color: color.glowLight, opacity: P(f, 30, 12)}}>
            {copy.prototype} · Démonstration illustrative<br />Données fictives
          </div>
        </AbsoluteFill>
      </HBlur>
    </AbsoluteFill>
  );
};

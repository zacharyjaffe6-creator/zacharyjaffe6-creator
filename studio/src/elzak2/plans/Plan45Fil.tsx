import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Chrome, HBlur, IN, INOUT, L, OUT, P, PaperBg, clamp, color, font, speed} from '../fx';
import {BEAT} from '../grid';
import {CAM_END, KnotCanvas, LINE_Y} from '../Knot3D';
import {gradient} from '../../elzak/theme';

/**
 * PLANS 4 → 5 — « Le nœud » puis « Le drop » (T12–T19, l'image 0 = T12)
 * T12–T15 : dolly-in dans un nœud 3D. T15 : on tire le fil. T16 : le fil devient une droite parfaite,
 * le violet ELZAK se déplie comme un volet depuis elle. T18 : le point final magenta tombe. T19 : plongée dans le point.
 */
const T = (b: number) => (b - 12) * BEAT; // image locale du temps b
const PULL0 = T(15), PULL1 = T(16); // tirage : 18 images
const DROP = T(16);
const DOT = {x: 957.9, y: 1572.9, d: 46}; // position exacte du point final de « avance. » (mesurée dans la police)
const LAND = T(18);
const PLUNGE = T(19) - 2;

// --- caméra 3D ---
const camZ = (f: number) => {
  if (f < PULL0) return L(11.8, 6.2, P(f, 0, PULL0, [0.42, 0, 0.5, 1]));
  return L(6.2, CAM_END, P(f, PULL0, PULL1 - PULL0, [0.35, 0, 0.2, 1]));
};
const pullP = (f: number) => P(f, PULL0, PULL1 - PULL0, [0.32, 0, 0.55, 1]);

export const Plan45Fil: React.FC<{composite?: boolean}> = ({composite}) => {
  const f = useCurrentFrame();
  const p = pullP(f);
  const z = camZ(f);
  const rot = f * 0.018;
  const twangT = f > PULL1 ? f - PULL1 : 0;
  const trem = f < PULL0 ? Math.pow(f / PULL0, 2.2) * 0.05 : 0; // tension qui monte avec le riser
  const camX = (f < PULL0 ? 0.9 * Math.sin(f / 30) : L(0.9 * Math.sin(PULL0 / 30), 0, P(f, PULL0, PULL1 - PULL0, [0.35, 0, 0.2, 1]))) + trem * Math.sin(f * 2.3);
  const cam: [number, number, number] = [camX, trem * Math.cos(f * 2.9), z];
  const look: [number, number, number] = [camX * 0.4, f < PULL0 ? 0 : L(0, 0, 1), 0];
  const tilt = 0.28;
  const alive = f < PULL1 + 18; // la 3D vit jusqu'à la fin du twang
  const blurX = f >= PULL0 - 1 && f <= PULL1 + 6 ? clamp(Math.abs(p - pullP(f - 1)) * 120, 0, 9) : 0;
  const knotOpacity = 1 - P(f, PULL1 + 14, 5);
  const ruleOpacity = P(f, PULL1 + 14, 5);

  // masques « profondeur de champ » : centre net, périphérie floue (optique macro)
  const ex = P(f, PULL0 + 6, PULL1 - PULL0 - 4, INOUT); // le flou de champ s'efface quand le fil devient une droite nette
  const rx = 68 + ex * 260, ry = 46 + ex * 260;
  const mSharp = `radial-gradient(ellipse ${rx}% ${ry}% at 50% 47%, #000 52%, transparent 100%)`;
  const mBlur = `radial-gradient(ellipse ${rx}% ${ry}% at 50% 47%, transparent 52%, #000 100%)`;

  // --- violet : volet qui se déplie depuis la droite ---
  const flap = P(f, DROP, 19, [0.22, 0.9, 0.25, 1]);
    // --- titre ---
  const line = (i: number) => {
    const s = DROP + 4 + i * 4;
    const e = P(f, s, 20, OUT);
    return {e, w: L(200, 600, e), x: (1 - e) * -230, op: clamp(e * 2.4), ty: (1 - e) * 112};
  };
  const lines = ['Votre', 'travail', 'avance'];
  // --- point final ---
  const fallY = (ff: number) => {
    if (ff < LAND - 14) return 698;
    if (ff < LAND) return L(698, DOT.y, P(ff, LAND - 14, 14, [0.55, 0, 1, 0.45]));
    const b1 = ff - LAND;
    if (b1 < 5) return DOT.y - 36 * Math.sin((b1 / 5) * Math.PI);
    if (b1 < 9) return DOT.y - 11 * Math.sin(((b1 - 5) / 4) * Math.PI);
    return DOT.y;
  };
  const dotY = fallY(f);
  const dotVy = Math.abs(fallY(f) - fallY(f - 1));
  const ripple = P(f, LAND, 22, [0.2, 0.8, 0.3, 1]);
  // --- plongée dans le point ---
  const u = P(f, PLUNGE, T(19) + BEAT - PLUNGE, [0.5, 0, 0.9, 0.75]);
  const scale = Math.pow(70, u);
  const inner = P(f, PLUNGE + 3, 14, IN) * 0.92;

  const label = f < DROP ? '04 / 12 — le nœud' : '05 / 12 — le drop';

  return (
    <AbsoluteFill>
      {!composite && <PaperBg />}
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: `${DOT.x}px ${DOT.y}px`}}>
        {/* 3D : nœud → droite (deux couches pour une profondeur de champ optique) */}
        {alive && (
          <AbsoluteFill style={{opacity: knotOpacity, transform: `translateX(${1300 * (1 - P(f, 0, 10, OUT))}px)`}}>
            <HBlur x={Math.max(blurX, speed((ff) => 1300 * (1 - P(ff, 0, 10, OUT)), f) * 0.5)} y={0} style={{position: 'absolute', inset: 0}}>
              <AbsoluteFill style={{WebkitMaskImage: mSharp, maskImage: mSharp}}>
                <KnotCanvas p={p} twangT={twangT} rot={rot} tilt={tilt} cam={cam} look={look} />
              </AbsoluteFill>
              <AbsoluteFill style={{filter: 'blur(13px)', WebkitMaskImage: mBlur, maskImage: mBlur}}>
                <KnotCanvas p={p} twangT={twangT} rot={rot} tilt={tilt} cam={cam} look={look} />
              </AbsoluteFill>
            </HBlur>
          </AbsoluteFill>
        )}
        {/* la droite en 2D, relais exact de la 3D (y = 698) */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 696, height: 5, background: color.ink, opacity: ruleOpacity}} />

        {/* fondu papier bas : le texte reste net */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1240, height: 680, background: `linear-gradient(180deg, rgba(245,245,248,0) 0%, rgba(245,245,248,0.5) 30%, rgba(245,245,248,0.9) 62%, ${color.paper} 85%)`, opacity: 1 - P(f, DROP - 4, 6)}} />
        {/* la droite devient un instrument : graduations qui se propagent le long du fil */}
        {flap > 0 && Array.from({length: 46}).map((_, i) => {
          const major = i % 5 === 0;
          const e = P(f, DROP + 2 + i * 0.28, 7, OUT);
          const h = (major ? 44 : 22) * e;
          return <div key={i} style={{position: 'absolute', left: 18 + i * 23.5, top: 696 - h, width: major ? 3 : 2, height: h, background: color.ink, opacity: major ? 0.55 : 0.28}} />;
        })}
        {/* micro-texte du nœud */}
        <HBlur x={f >= T(15) - 4 ? clamp(speed((ff) => -1400 * P(ff, T(15) - 4, 8, IN), f) * 0.5, 0, 60) : 0} style={{position: 'absolute', left: 56, top: 1590, transform: `translateX(${-1400 * P(f, T(15) - 4, 8, IN)}px)`}}>
          {['Les outils s’empilent.', 'Rien ne se parle.'].map((t, i) => {
            const e = P(f, 8 + i * 5, 14, OUT);
            return (
              <div key={i} style={{fontFamily: font.display, fontWeight: 500, fontSize: 54, lineHeight: 1.12, letterSpacing: '-0.03em', color: color.ink, opacity: clamp(e * 2.2), transform: `translateX(${(1 - e) * 60}px)`, filter: `blur(${(1 - e) * 8}px)`}}>
                {t}
              </div>
            );
          })}
        </HBlur>

        {/* le violet se révèle en descendant depuis la droite (balayage net, parallaxe douce) */}
        <div style={{position: 'absolute', left: 0, top: 698, width: 1080, height: 1222, overflow: 'hidden', clipPath: `inset(0 0 ${(1 - flap) * 100}% 0)`}}>
          <div style={{position: 'absolute', inset: 0, background: gradient.violetBody, transform: `scale(${L(1.14, 1, flap)})`, transformOrigin: '50% 0%'}}>
            <div style={{position: 'absolute', inset: 0, background: gradient.violetFlare, transform: 'scale(1.5)', transformOrigin: '0 0'}} />
            <div style={{position: 'absolute', inset: 0, background: gradient.violetGlow, opacity: 0.5}} />
          </div>
        </div>
        {flap > 0 && flap < 0.98 && <div style={{position: 'absolute', left: 0, right: 0, top: 698 + flap * 1222 - 2, height: 4, background: color.lavender, opacity: (1 - flap) * 0.9, filter: 'blur(1.2px)'}} />}
        <div style={{position: 'absolute', left: 0, right: 0, top: 696, height: 5, background: color.ink, opacity: flap > 0 ? 1 : 0}} />

        {/* titre */}
        {flap > 0.04 && (
          <div style={{position: 'absolute', left: 56, top: 800, width: 1000, fontFamily: font.display, fontSize: 300, lineHeight: 0.92, letterSpacing: '-0.055em', whiteSpace: 'nowrap'}}>
            {lines.map((t, i) => {
              const l = line(i);
              return (
                <div key={t} style={{height: 276, overflow: 'hidden'}}>
                  <HBlur x={(1 - l.e) * 60} style={{transform: `translate(${l.x}px, ${l.ty}%)`, opacity: l.op, fontWeight: l.w, color: i === 2 ? color.lavender : '#fff'}}>
                    {t}
                  </HBlur>
                </div>
              );
            })}
          </div>
        )}
        <div style={{position: 'absolute', left: 56, top: 1790, opacity: P(f, DROP + 24, 14), fontFamily: font.sans, fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', color: color.glowLight}}>ELZAK · SION, VALAIS</div>

        {/* le point final magenta */}
        {f >= LAND - 14 && (
          <>
            {f >= LAND && <div style={{position: 'absolute', left: DOT.x - DOT.d / 2 - 0, top: DOT.y - DOT.d / 2, width: DOT.d, height: DOT.d, borderRadius: '50%', border: `3px solid ${color.signal}`, opacity: (1 - ripple) * 0.75, transform: `scale(${1 + ripple * 9})`}} />}
            <HBlur x={0} y={clamp(dotVy * 0.5, 0, 26)} style={{position: 'absolute', left: DOT.x - DOT.d / 2, top: dotY - DOT.d / 2, width: DOT.d, height: DOT.d}}>
              <div style={{position: 'relative', width: DOT.d, height: DOT.d, borderRadius: '50%', background: color.signal, overflow: 'hidden', transform: `scale(${P(f, LAND - 14, 3)})`}}>
                <div style={{position: 'absolute', left: '50%', top: '50%', width: '100%', height: '100%', borderRadius: '50%', background: '#12044A', transform: `translate(-50%,-50%) scale(${inner})`}} />
              </div>
            </HBlur>
          </>
        )}
      </AbsoluteFill>
      {!composite && <Chrome index={label.split(' — ')[0]} label={label.split(' — ')[1]} start={0} />}
    </AbsoluteFill>
  );
};
export const PLAN45_FRAMES = 8 * BEAT; // T12 → T20

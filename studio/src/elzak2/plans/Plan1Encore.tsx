import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Chrome, HBlur, INOUT, IN, L, OUT, P, PaperBg, clamp, color, font, shake, speed} from '../fx';
import {T} from '../grid';

/**
 * PLAN 1 — « Encore. »  (T0–T3, + sortie en whip)
 * Un mot géant entre en traînée réelle sur le temps 0, se contracte pour devenir la première ligne d'un registre
 * qui s'accélère jusqu'à former un mur de texte, puis sort en traînée.
 */
const SIZE = 100; // taille des lignes du mur
const LH = 100; // interligne du mur
const TOP = 214; // y de la première ligne
const LEFT = 56;
const BIG = 352; // taille du mot géant (« Encore. » tient pile dans le cadre, point compris)

type Ln = {words: string[]; f: number};
const mk = (t: string, f: number): Ln => ({words: t.split(' '), f});
const LINES: Ln[] = [
  mk('Encore une saisie.', T(1)),
  mk('Encore une relance.', T(2)),
  mk('Encore un fichier perdu.', T(3)),
  // rafale : le registre s'emballe
  mk('Encore un mail.', T(3) + 2),
  mk('Encore une facture.', T(3) + 3),
  mk('Encore un tableur à remplir.', T(3) + 4),
  mk('Encore un doublon.', T(3) + 5),
  mk('Encore un export.', T(3) + 6),
  mk('Encore une relance.', T(3) + 7),
  mk('Encore un appel.', T(3) + 8),
  mk('Encore une saisie.', T(3) + 9),
  mk('Encore un mot de passe.', T(3) + 9.5),
  mk('Encore un justificatif.', T(3) + 10),
  mk('Encore un rappel.', T(3) + 10.5),
  mk('Encore un fichier perdu.', T(3) + 11),
  mk('Encore une relance.', T(3) + 11.5),
];
const WHIP = T(3) + 12; // début de la sortie en traînée (elle chevauche l'entrée du plan 2)
const entryX = (f: number) => L(1500, 0, P(f, 0, 9, OUT));
const outX = (f: number) => -1700 * P(f, WHIP, 9, IN);

export const Plan1Encore: React.FC<{composite?: boolean}> = ({composite}) => {
  const f = useCurrentFrame();
  const count = LINES.filter((l) => f >= l.f).length;
  // caméra : recul lent pendant la formation du mur
  // caméra : se cale sur la première ligne (zoom 1,3) puis RECULE à mesure que le registre s'emballe ; chaque ligne donne un coup de caméra
  const kick = [T(1), T(2), T(3)].reduce((a, l) => a * (f >= l ? 1 + 0.014 * Math.exp(-(f - l) / 3) : 1), 1);
  const cam = L(1.06, 1, P(f, T(0), 34, INOUT)) * L(1, 1.3, P(f, T(1) - 2, 14, OUT)) * L(1, 1 / 1.3, P(f, T(1) + 10, WHIP - T(1) - 10, INOUT)) * kick;
  // tremblement bref à l'impact (déterministe)
  const hit = shake(f, T(0), 11);
  // composition : de T1 à T3 le registre est centré verticalement (haut et bas équilibrés) ; la caméra remonte ensuite quand le mur se remplit
  const camY = 440 * P(f, T(1) - 2, 16, OUT) * (1 - P(f, T(3), WHIP - T(3), INOUT));

  // --- ligne 0 : le mot géant qui devient la première ligne ---
  const e0 = P(f, T(1) - 2, 16, OUT);
  const bigScale = BIG / SIZE;
  const s0 = L(bigScale, 1, e0);
  const left0 = L(10, LEFT, e0);
  const top0 = L(470, TOP, e0);
  const w0 = L(800, 520, e0);
  const tr0 = L(-0.06, -0.035, e0);
  const x0 = f < T(1) - 2 ? entryX(f) + outX(f) : outX(f);
  const bx0 = f < 12 ? speed(entryX, f) * 0.55 : speed(outX, f) * 0.55;

  const wordReveal = (i: number, start: number) => {
    const p = P(f, start + i * 2.5, 9, OUT);
    return {opacity: clamp(p * 2.2), transform: `translateX(${(1 - p) * 70}px)`, filter: `blur(${(1 - p) * 9}px)`};
  };

  return (
    <AbsoluteFill>
      {!composite && <PaperBg />}
      <AbsoluteFill style={{transform: `translate(${hit[0]}px, ${hit[1] + camY}px) scale(${cam})`, transformOrigin: '56px 214px'}}>
        <div style={{position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 0%'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: `rotateX(${L(0, 8, P(f, T(1), 60, INOUT))}deg)`}}>
            {/* ligne 0 */}
            <HBlur x={bx0} style={{position: 'absolute', left: left0, top: top0, transform: `translateX(${x0}px) scale(${s0})`, transformOrigin: '0 0', whiteSpace: 'nowrap', fontFamily: font.display, fontWeight: w0, letterSpacing: `${tr0}em`, fontSize: SIZE, lineHeight: `${LH}px`, color: color.ink, opacity: count > 1 ? clamp(1 - (count - 1) * 0.05, 0.3, 1) : 1}}>
              <span>Encore</span>
              <span style={{display: 'inline-block', opacity: 1 - P(f, T(1) - 3, 4), width: P(f, T(1) - 3, 4) < 1 ? 'auto' : 0}}>{f < T(1) + 2 ? '.' : ''}</span>
              {[' une', ' saisie.'].map((w, i) => (
                <span key={i} style={{display: 'inline-block', ...(f >= T(1) ? wordReveal(i, T(1) + 3) : {opacity: 0})}}>{w}</span>
              ))}
            </HBlur>
            {/* lignes suivantes */}
            {LINES.slice(1).map((ln, k) => {
              const i = k + 1;
              if (f < ln.f) return null;
              const age = count - 1 - i;
              const op = clamp(1 - Math.max(0, count - 1 - i) * 0.05, 0.3, 1);
              return (
                <HBlur key={i} x={speed(outX, f) * 0.55} style={{position: 'absolute', left: LEFT, top: TOP + i * LH, transform: `translateX(${outX(f)}px)`, whiteSpace: 'nowrap', fontFamily: font.display, fontWeight: 500, letterSpacing: '-0.035em', fontSize: SIZE, lineHeight: `${LH}px`, color: color.ink, opacity: op, filter: age > 1 ? undefined : undefined}}>
                  <div style={{filter: `blur(${clamp(age * 0.16, 0, 1.8)}px)`}}>
                    {ln.words.map((w, wi) => (
                      <span key={wi} style={{display: 'inline-block', marginRight: '0.26em', ...wordReveal(wi, ln.f)}}>{w}</span>
                    ))}
                  </div>
                </HBlur>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      {!composite && <Chrome index="01 / 12" label="Encore." />}
    </AbsoluteFill>
  );
};
export const PLAN1_FRAMES = WHIP + 14;
export const PLAN1_WHIP = WHIP;

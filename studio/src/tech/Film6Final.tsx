// ELZAK · « Encore ce tableur » — V6 (un seul décor, caméra qui voyage) — base V5 : même images que la V4, voix continue (work/tech/voix/v5), ancrées mot par mot.
// Les images de Film4.tsx sont écrites sur la chronologie de la V3 ; ici on les rejoue sur la voix fluide
// (work/tech/voix/v4/plan.json) par une correspondance temps-nouveau → temps-ancien phrase par phrase.
// Plus de trou de voix ; le soupir s'ouvre sur un fond blanc avec le mot écrit, puis le téléphone arrive.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, L, clamp, OUT, INOUT} from '../elzak2/fx';
import {Images6} from './Film6';
import {T, p, FPS, SANS} from './Film';

export const TOTAL6 = Math.round(28.25 * FPS);

// (nouveau, ancien) : débuts et fins de chaque phrase dans les deux chronologies
const ANCRES: [number, number][] = [
  [0.6, 0.25], [0.96, 0.98], [1.46, 1.45], [2.78, 2.5], [3.38, 3.1], [4.9, 4.6], [5.54, 5.2],
  [6.36, 5.89], [6.6, 6.11], [7.32, 6.84], [8.22, 7.71], [8.5, 8.0], [9.28, 8.86], [9.48, 9.0], [10.42, 9.95],
  [10.86, 10.32], [11.08, 10.52], [12.16, 11.52], [12.98, 12.35], [13.4, 12.75], [13.66, 13.01],
  [14.78, 14.81], [15.4, 15.28], [15.72, 15.59], [16.34, 16.19], [16.64, 16.5], [16.9, 16.78], [17.64, 17.5],
  [18.76, 18.69], [19.04, 18.98], [20.12, 20.06], [21.06, 21.0],
  [22.02, 21.92], [22.2, 22.06], [22.88, 22.74], [23.08, 22.94], [23.46, 23.32], [24.06, 23.92],
  [24.74, 25.05], [24.9, 25.21], [28.25, 28.6],
];
const interp = (x: number, a: number, b: number) => {
  // a = colonne d'entrée, b = colonne de sortie
  if (x <= ANCRES[0][a]) return ANCRES[0][b] - (ANCRES[0][a] - x) * 0; // avant la première ancre : image de départ
  for (let i = 1; i < ANCRES.length; i++) {
    const [p0, p1] = [ANCRES[i - 1], ANCRES[i]];
    if (x <= p1[a]) return L(p0[b], p1[b], (x - p0[a]) / (p1[a] - p0[a]));
  }
  return ANCRES[ANCRES.length - 1][b] + (x - ANCRES[ANCRES.length - 1][a]);
};
const versAncien = (s: number) => interp(s, 0, 1);
const versNouveau = (s: number) => interp(s, 1, 0);

/** le mot du soupir, seul sur fond blanc, puis il s'efface quand le téléphone arrive */
const Soupir: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const lettres = 'Pfff…'.split('');
  const sortie = p(f, 0.62, 0.36, INOUT);
  if (sortie >= 1) return null;
  return (
    <AbsoluteFill style={{background: `rgba(255,255,255,${1 - sortie})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 230, letterSpacing: -10, color: '#0A0A10', transform: `translateY(${-sortie * 420}px) scale(${L(1, 0.55, sortie)})`, opacity: 1 - sortie * 0.9}}>
        {lettres.map((c, i) => {
          const k = p(f, 0.04 + i * 0.07, 0.22, OUT);
          // petit affaissement « dégoûté » des lettres
          const tombe = Math.sin(clamp((sec - 0.3) / 0.5) * Math.PI) * (i % 2 ? 6 : -4);
          return (
            <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 40 + tombe}px) scaleY(${L(1.25, 1, k)})`, color: i === 0 ? '#0A0A10' : '#3A3A46'}}>{c}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SFX_ANCIENS: [string, number, number][] = [
  ['whoosh', 2.42, 0.3], ['whoosh', 5.6, 0.35], ['bulle', 6.11, 0.3], ['bulle', 6.84, 0.3], ['bulle', 7.71, 0.3], ['whoosh', 8.62, 0.3],
  ['bulle', 9.45, 0.3], ['whoosh', 9.6, 0.35], ['whoosh', 10.15, 0.3], ['whoosh', 13.4, 0.35], ['logo', 16.45, 0.4], ['bulle', 17.1, 0.3],
  ['whoosh', 18.55, 0.3], ['whoosh', 19.8, 0.3], ['whoosh', 21.6, 0.3], ['whoosh', 25.6, 0.4], ['logo', 25.9, 0.5],
];

export const TechFilm6: React.FC<{musique?: boolean}> = ({musique = false}) => {
  const f = useCurrentFrame();
  const ancien = Math.max(0, Math.round(versAncien(f / FPS) * FPS));
  return (
    <Fonts>
      <AbsoluteFill style={{background: '#fff'}}>
        <Freeze frame={ancien}>
          <Images6 />
        </Freeze>
        <Soupir />
      </AbsoluteFill>
      <Audio src={staticFile('tech/voix_B_continue_traitee.mp3')} />
      {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL6 - fr) / 25)} />}
      <Sequence from={T(0.58)} durationInFrames={T(2)}><Audio src={staticFile('tech/sfx_whoosh.wav')} volume={0.3} /></Sequence>
      {SFX_ANCIENS.map(([n, t, v], i) => (
        <Sequence key={i} from={Math.round(versNouveau(t) * FPS)} durationInFrames={T(2)}>
          <Audio src={staticFile(`tech/sfx_${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </Fonts>
  );
};

// ELZAK · « Encore ce tableur » — V4.
// Les images de Film4.tsx sont écrites sur la chronologie de la V3 ; ici on les rejoue sur la voix fluide
// (work/tech/voix/v4/plan.json) par une correspondance temps-nouveau → temps-ancien phrase par phrase.
// Plus de trou de voix ; le soupir s'ouvre sur un fond blanc avec le mot écrit, puis le téléphone arrive.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, L, clamp, OUT, INOUT} from '../elzak2/fx';
import {Images4} from './Film4';
import {T, p, FPS, SANS} from './Film';

export const TOTAL4 = Math.round(27.6 * FPS);

// (nouveau, ancien) : débuts et fins de chaque phrase dans les deux chronologies
const ANCRES: [number, number][] = [
  [0.75, 0.0], [1.33, 0.98], [2.44, 2.091],
  [2.6, 2.45], [5.909, 5.759],
  [5.989, 5.839], [8.871, 8.721],
  [8.951, 8.801], [10.351, 10.201],
  [10.431, 10.281], [11.513, 11.363],
  [11.593, 11.443], [13.593, 13.443],
  [14.0, 14.63], [17.818, 18.448],
  [17.898, 18.528], [21.143, 21.773],
  [21.224, 21.854], [23.842, 24.472],
  [24.05, 25.0], [24.686, 25.636],
  [27.6, 28.6],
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
  const sortie = p(f, 0.72, 0.4, INOUT);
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

export const TechFilm4: React.FC<{musique?: boolean}> = ({musique = false}) => {
  const f = useCurrentFrame();
  const ancien = Math.max(0, Math.round(versAncien(f / FPS) * FPS));
  return (
    <Fonts>
      <AbsoluteFill style={{background: '#fff'}}>
        <Freeze frame={ancien}>
          <Images4 />
        </Freeze>
        <Soupir />
      </AbsoluteFill>
      <Audio src={staticFile('tech/voix_B_fluide.mp3')} />
      {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL4 - fr) / 25)} />}
      <Sequence from={T(0.7)} durationInFrames={T(2)}><Audio src={staticFile('tech/sfx_whoosh.wav')} volume={0.3} /></Sequence>
      {SFX_ANCIENS.map(([n, t, v], i) => (
        <Sequence key={i} from={Math.round(versNouveau(t) * FPS)} durationInFrames={T(2)}>
          <Audio src={staticFile(`tech/sfx_${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </Fonts>
  );
};

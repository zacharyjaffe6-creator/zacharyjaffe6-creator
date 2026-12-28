import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Fonts, PaperBg} from './fx';
import {PLANS, TOTAL} from './grid';
import {RootChrome} from './RootChrome';
import {Plan1Encore} from './plans/Plan1Encore';
import {Plan2Odometre} from './plans/Plan2Odometre';
import {Plan3Pertes} from './plans/Plan3Pertes';
import {Plan45Fil} from './plans/Plan45Fil';
import {Plan10Propriete} from './plans/Plan10Propriete';
import {Plan6Mesure} from './plans/Plan6Mesure';
import {Plan7Cadre} from './plans/Plan7Cadre';
import {Plan8Parle} from './plans/Plan8Parle';
import {Plan9Controle} from './plans/Plan9Controle';
import {Plan11Rupture} from './plans/Plan11Rupture';
import {Plan12Logo} from './plans/Plan12Logo';

type Entry = {key: keyof typeof PLANS; C: React.FC<{composite?: boolean}>};
const LIST: Entry[] = [
  {key: 'p1', C: Plan1Encore},
  {key: 'p2', C: Plan2Odometre},
  {key: 'p3', C: Plan3Pertes},
  {key: 'p45', C: Plan45Fil},
  {key: 'p6', C: Plan6Mesure},
  {key: 'p7', C: Plan7Cadre},
  {key: 'p8', C: Plan8Parle},
  {key: 'p9', C: Plan9Controle},
  {key: 'p10', C: Plan10Propriete},
  {key: 'p11', C: Plan11Rupture},
  {key: 'p12', C: Plan12Logo},
];

/** Film complet ELZAK V2 : un fond papier unique pour l'acte I, des plans qui se chevauchent (sortie en traînée ↔ entrée en traînée). */
export const ElzakV2: React.FC = () => (
  <AbsoluteFill style={{background: '#06050B'}}>
    <Fonts>
      <PaperBg />
      {LIST.map(({key, C}) => (
        <Sequence key={key} from={PLANS[key].zero} durationInFrames={PLANS[key].dur} layout="none">
          <C composite />
        </Sequence>
      ))}
      <RootChrome />
    </Fonts>
    <Audio src={staticFile('elzak2/audio/track-full.wav')} />
  </AbsoluteFill>
);
export {TOTAL};

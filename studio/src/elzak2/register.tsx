import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile} from 'remotion';
import {Fonts} from './fx';
import {Plan1Encore, PLAN1_FRAMES} from './plans/Plan1Encore';
import {Plan45Fil, PLAN45_FRAMES} from './plans/Plan45Fil';
import {Plan10Propriete, PLAN10_FRAMES} from './plans/Plan10Propriete';
import {ElzakV2} from './ElzakV2';
import {FPS, H, W, TOTAL} from './grid';

const Wrap: React.FC<{C: React.FC; audio: string}> = ({C, audio}) => (
  <AbsoluteFill>
    <Fonts><C /></Fonts>
    <Audio src={staticFile(`elzak2/audio/${audio}.wav`)} />
  </AbsoluteFill>
);
const P1: React.FC = () => <Wrap C={Plan1Encore} audio="test1" />;
const P45: React.FC = () => <Wrap C={Plan45Fil} audio="test45" />;
const P10: React.FC = () => <Wrap C={Plan10Propriete} audio="test10" />;

export const Elzak2Compositions: React.FC = () => (
  <>
    <Composition id="Test1-Encore" component={P1} durationInFrames={PLAN1_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Test45-Fil" component={P45} durationInFrames={PLAN45_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Test10-Propriete" component={P10} durationInFrames={PLAN10_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ElzakV2" component={ElzakV2} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
  </>
);

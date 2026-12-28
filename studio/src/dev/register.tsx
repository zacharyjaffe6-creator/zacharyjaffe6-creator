import React from 'react';
import {Composition} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {DevScenes} from './Scenes';
import {DevKinetic, TOTAL, FPS, V1, V2, V3} from './Kinetic';

const K: React.FC = () => <Fonts><DevKinetic v={V1} /></Fonts>;
const K2: React.FC = () => <Fonts><DevKinetic v={V2} /></Fonts>;
const K3: React.FC = () => <Fonts><DevKinetic v={V3} /></Fonts>;
const K4: React.FC = () => <Fonts><DevScenes /></Fonts>;

export const DevCompositions: React.FC = () => (
  <>
    <Composition id="Dev-Kinetic" component={K} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Dev-Kinetic-Souphics" component={K2} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Dev-Regies-Souphics" component={K3} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Dev-Regies-Scenes" component={K4} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);

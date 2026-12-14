import React from 'react';
import {Composition} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {DevKinetic, TOTAL, FPS} from './Kinetic';

const K: React.FC = () => <Fonts><DevKinetic /></Fonts>;

export const DevCompositions: React.FC = () => (
  <Composition id="Dev-Kinetic" component={K} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);

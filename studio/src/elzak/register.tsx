import React from 'react';
import {Composition} from 'remotion';
import {ElzakAd} from './ElzakAd';
import {FORMAT, FPS} from './theme';
import {TOTAL} from './layout';

export const ElzakCompositions: React.FC = () => (
  <Composition id="ElzakAd-vertical" component={ElzakAd} durationInFrames={TOTAL} fps={FPS} width={FORMAT.vertical.width} height={FORMAT.vertical.height} />
);

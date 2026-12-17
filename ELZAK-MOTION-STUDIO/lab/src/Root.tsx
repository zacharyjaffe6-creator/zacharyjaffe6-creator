import React from 'react';
import {Composition} from 'remotion';
import {TestGsap} from './tests/TestGsap';
import {TestVerre} from './tests/TestVerre';
import {FORMAT} from '../../presets/brand';
import {StyleframesDevZachary} from '../../projects/dev-zachary/Styleframes';

// Compositions de TEST uniquement (pas de pub ici). Les productions vont dans ../projects/<nom>/.
export const Root: React.FC = () => (
  <>
    <Composition id="Test-Gsap" component={TestGsap} durationInFrames={90} fps={FORMAT.fps} width={FORMAT.w} height={FORMAT.h} />
    <Composition id="Test-Verre" component={TestVerre} durationInFrames={60} fps={FORMAT.fps} width={FORMAT.w} height={FORMAT.h} />
    <StyleframesDevZachary />
  </>
);

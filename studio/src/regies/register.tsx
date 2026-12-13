import React from 'react';
import {Composition} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {Styleframes} from './Styleframes';

const SF: React.FC<{n: number}> = ({n}) => <Fonts><Styleframes n={n} /></Fonts>;

export const RegiesCompositions: React.FC = () => (
  <>
    {[0, 1, 2, 3].map((n) => (
      <Composition key={n} id={`Regies-Style${n + 1}`} component={SF} defaultProps={{n}} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
  </>
);

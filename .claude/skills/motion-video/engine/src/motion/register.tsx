import React from 'react';
import {Composition} from 'remotion';
import {ExampleReel, ReelProps} from './ExampleReel';
import {FORMATS, Format} from './lib';

// One composition per format from the same timeline.
const brand: ReelProps['brand'] = {name: 'Acme', accent: '#FF5A1F', bg: '#101012', ink: '#F4F1EA'};

export const MotionCompositions: React.FC = () => (
  <>
    {(Object.keys(FORMATS) as Format[]).map((f) => (
      <Composition
        key={f}
        id={`Reel-${f}`}
        component={ExampleReel}
        durationInFrames={12 * 30}
        fps={30}
        width={FORMATS[f].w}
        height={FORMATS[f].h}
        defaultProps={{format: f, brand}}
      />
    ))}
  </>
);

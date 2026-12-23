import React from 'react';
import {Composition} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {Styleframes} from './Styleframes';
import {Premium} from './Premium';
import {RegiesFilm, TOTAL, FPS} from './Film';

const SF: React.FC<{n: number}> = ({n}) => <Fonts><Styleframes n={n} /></Fonts>;
const FI: React.FC = () => <Fonts><RegiesFilm /></Fonts>;
const PR: React.FC<{n: number}> = ({n}) => <Fonts><Premium n={n} /></Fonts>;

export const RegiesCompositions: React.FC = () => (
  <>
    {[0, 1, 2, 3].map((n) => (
      <Composition key={n} id={`Regies-Style${n + 1}`} component={SF} defaultProps={{n}} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
    {[0, 1, 2, 3].map((n) => (
      <Composition key={'p' + n} id={`Regies-Premium${n + 1}`} component={PR} defaultProps={{n}} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="Regies-Film" component={FI} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);

import React from 'react';
import {Composition} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {SuisseFilm, TOTAL, FPS} from './Film';

const A: React.FC = () => <Fonts><SuisseFilm res={50} /></Fonts>;
const F: React.FC = () => <Fonts><SuisseFilm res={100} /></Fonts>;

export const SuisseCompositions: React.FC = () => (
  <>
    <Composition id="Suisse-Apercu" component={A} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Suisse-Final" component={F} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);

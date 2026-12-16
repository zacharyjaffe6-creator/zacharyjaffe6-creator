import React from 'react';
import {Composition} from 'remotion';
import {ConnaisFilm, FPS, TOTAL} from './Film';

// « Tu connais pas un développeur à Sion ? » : film (son sans musique + flou), brouillon, et aperçu avec musique (contrôle seulement).
export const ConnaisCompositions: React.FC = () => (
  <>
    <Composition id="Connais-Film" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix.wav', flou: true}} />
    <Composition id="Connais-Musique" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix_musique.wav', flou: true}} />
    <Composition id="Connais-Brouillon" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: null, flou: false}} />
  </>
);

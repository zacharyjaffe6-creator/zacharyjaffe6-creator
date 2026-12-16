import React from 'react';
import {Composition} from 'remotion';
import {ConnaisFilm, FPS, TOTAL} from './Film';
import {ConnaisFilm2, TOTAL as TOTAL2} from './Film2';
import {ConnaisFilm3, TOTAL as TOTAL3} from './Film3';
import {ConnaisFilm4, TOTAL as TOTAL4} from './Film4';

// « Tu connais pas un développeur à Sion ? » : film (son sans musique + flou), brouillon, et aperçu avec musique (contrôle seulement).
export const ConnaisCompositions: React.FC = () => (
  <>
    <Composition id="Connais-Film" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix.wav', flou: true}} />
    <Composition id="Connais-Musique" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix_musique.wav', flou: true}} />
    <Composition id="Connais-Brouillon" component={ConnaisFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: null, flou: false}} />
    <Composition id="Connais2-Film" component={ConnaisFilm2} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix2.wav', flou: true}} />
    <Composition id="Connais2-Brouillon" component={ConnaisFilm2} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} defaultProps={{son: null, flou: false}} />
    <Composition id="Connais3-Film" component={ConnaisFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix3.wav', flou: true}} />
    <Composition id="Connais3-Brouillon" component={ConnaisFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{son: null, flou: false}} />
    <Composition id="Connais4-Film" component={ConnaisFilm4} durationInFrames={TOTAL4} fps={FPS} width={1080} height={1920} defaultProps={{son: 'connais/mix4.wav', flou: true}} />
    <Composition id="Connais4-Brouillon" component={ConnaisFilm4} durationInFrames={TOTAL4} fps={FPS} width={1080} height={1920} defaultProps={{son: null, flou: false}} />
  </>
);

import React from 'react';
import {Composition} from 'remotion';
import {CrayonFilm, FPS, TOTAL} from './Film';

// « Crayon » : film complet (son + flou de mouvement) et brouillon rapide (sans flou).
export const CrayonCompositions: React.FC = () => (
  <>
    <Composition id="Crayon-Film" component={CrayonFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: true, flou: true}} />
    <Composition id="Crayon-Brouillon" component={CrayonFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: true, flou: false}} />
  </>
);

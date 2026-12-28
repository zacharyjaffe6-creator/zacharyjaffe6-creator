import React from 'react';
import {Composition} from 'remotion';
import {ConnectFilm, FPS, TOTAL} from './Film';

// Connect : version à publier, sans son (le son « Original audio – kreatively.ke » s'ajoute dans Instagram à 0:00).
// Connect-Son : copie de contrôle avec le son de la référence, pour vérifier la synchro.
export const ConnectCompositions: React.FC = () => (
  <>
    <Composition id="Connect" component={ConnectFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: false}} />
    <Composition id="Connect-Son" component={ConnectFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: true}} />
  </>
);

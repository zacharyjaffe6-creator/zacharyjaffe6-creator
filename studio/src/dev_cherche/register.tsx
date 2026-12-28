import React from 'react';
import {Composition} from 'remotion';
import {DevChercheFilm, FPS, TOTAL} from './Film';

// Dev-Cherche : version à publier (voix + effets, sans musique : « Let Him Cook » s'ajoute dans Instagram, démarré à 0:00).
// Dev-Cherche-Musique : copie de contrôle avec la musique.
export const DevChercheCompositions: React.FC = () => (
  <>
    <Composition id="Dev-Cherche" component={DevChercheFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Dev-Cherche-Musique" component={DevChercheFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
  </>
);

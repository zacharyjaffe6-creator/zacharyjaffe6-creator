import React from 'react';
import {Composition} from 'remotion';
import {ImpactFilm, FPS, TOTAL} from './Film';

// Impact : version à publier (voix + effets, sans musique : « Let Him Cook » s'ajoute dans Instagram, démarré à 0:00).
// Impact-Musique : copie de contrôle avec la musique.
export const ImpactCompositions: React.FC = () => (
  <>
    <Composition id="Impact" component={ImpactFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-Musique" component={ImpactFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
  </>
);

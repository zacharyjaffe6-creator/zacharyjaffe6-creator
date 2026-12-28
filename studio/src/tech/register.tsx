import React from 'react';
import {Composition} from 'remotion';
import {TechFilm, FPS, TOTAL} from './Film';
import {TechFilm2} from './Film2';
import {TechFilm3, TOTAL3} from './Film3';
import {TechFilm4, TOTAL4} from './Film4Final';
import {TechFilm5, TOTAL5} from './Film5Final';
import {TechFilm6, TOTAL6} from './Film6Final';

// Tech-Tableur : version à publier (voix + effets, sans musique : le son « Let Him Cook » s'ajoute dans Instagram, démarré à 0:00).
// Tech-Tableur-Musique : copie de contrôle avec la musique, pour vérifier le calage.
export const TechCompositions: React.FC = () => (
  <>
    <Composition id="Tech-Tableur" component={TechFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-Musique" component={TechFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Tech-Tableur-V2" component={TechFilm2} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-V2-Musique" component={TechFilm2} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Tech-Tableur-V3" component={TechFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-V3-Musique" component={TechFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Tech-Tableur-V4" component={TechFilm4} durationInFrames={TOTAL4} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-V4-Musique" component={TechFilm4} durationInFrames={TOTAL4} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Tech-Tableur-V5" component={TechFilm5} durationInFrames={TOTAL5} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-V5-Musique" component={TechFilm5} durationInFrames={TOTAL5} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Tech-Tableur-V6" component={TechFilm6} durationInFrames={TOTAL6} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Tech-Tableur-V6-Musique" component={TechFilm6} durationInFrames={TOTAL6} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
  </>
);

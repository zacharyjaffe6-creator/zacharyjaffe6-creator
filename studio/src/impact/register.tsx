import React from 'react';
import {Composition} from 'remotion';
import {ImpactFilm, FPS, TOTAL} from './Film';
import {ImpactFilm2, TOTAL as TOTAL2} from './Film2';
import {ImpactFilm3, TOTAL as TOTAL3} from './Film3';
import {ImpactFilm4} from './Film4';
import {ImpactFilm5} from './Film5';
import {ImpactFilm6} from './Film6';

// Impact : version à publier (voix + effets, sans musique : « Let Him Cook » s'ajoute dans Instagram, démarré à 0:00).
// Impact-Musique : copie de contrôle avec la musique.
export const ImpactCompositions: React.FC = () => (
  <>
    <Composition id="Impact" component={ImpactFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-Musique" component={ImpactFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    <Composition id="Impact-V2" component={ImpactFilm2} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-V2-Musique" component={ImpactFilm2} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    {/* V3 : direction « tech premium » sombre ; la musique démarre avec la voix (0:05). */}
    <Composition id="Impact-V3" component={ImpactFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-V3-Musique" component={ImpactFilm3} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    {/* V4 : un seul monde 3D, la caméra voyage entre les scènes ; son « balle qui avance » ; musique en fondu (contrôle). */}
    <Composition id="Impact-V4" component={ImpactFilm4} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-V4-Musique" component={ImpactFilm4} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    {/* V5 : mêmes trajets que la V4, animations internes « interface premium ». */}
    <Composition id="Impact-V5" component={ImpactFilm5} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-V5-Musique" component={ImpactFilm5} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
    {/* V6 : fond sobre, balle qui avance, son recréé d'après la référence, parcours de drone entre des scènes qui montrent une action. */}
    <Composition id="Impact-V6" component={ImpactFilm6} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: false}} />
    <Composition id="Impact-V6-Musique" component={ImpactFilm6} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} defaultProps={{musique: true}} />
  </>
);

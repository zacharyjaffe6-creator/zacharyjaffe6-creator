import React from 'react';
import {Composition, Still} from 'remotion';
import {TestBarre, DUREE_TEST} from './TestBarre';
import {O3Logo, O3Barre, O3Liste, O3Devis, O3Fin} from './Styleframes3';
import {O3Carte} from './CarteOSM';
import {OutilFilm, DUREE_FILM} from './Film';
import {OutilFilm2, DUREE_FILM2} from './Film2';
import {OutilFilm3, DUREE_FILM3} from './Film3';
import {O4Carte} from './CarteOSM2';
import {O2Logo, O2Barre, O2Liste, O2Devis, O2Carte, O2Fin} from './Styleframes2';
import {OSF1Logo, OSF2Barre, OSF3Liste, OSF4Devis, OSF5Carte, OSF6Fin} from './Styleframes';

// « Choisis ton outil » (adaptation pub Glovo / kreatively.ke) : styleframes.
export const OutilCompositions: React.FC = () => (
  <>
    <Still id="O-SF1-Logo" component={OSF1Logo} width={1080} height={1920} />
    <Still id="O-SF2-Barre" component={OSF2Barre} width={1080} height={1920} />
    <Still id="O-SF3-Liste" component={OSF3Liste} width={1080} height={1920} />
    <Still id="O-SF4-Devis" component={OSF4Devis} width={1080} height={1920} />
    <Still id="O-SF5-Carte" component={OSF5Carte} width={1080} height={1920} />
    <Still id="O-SF6-Fin" component={OSF6Fin} width={1080} height={1920} />
    {/* V2 : lumière de la référence */}
    <Still id="O2-SF1-Logo" component={O2Logo} width={1080} height={1920} />
    <Still id="O2-SF2-Barre" component={O2Barre} width={1080} height={1920} />
    <Still id="O2-SF3-Liste" component={O2Liste} width={1080} height={1920} />
    <Still id="O2-SF4-Devis" component={O2Devis} width={1080} height={1920} />
    <Still id="O2-SF5-Carte" component={O2Carte} width={1080} height={1920} />
    <Still id="O2-SF6-Fin" component={O2Fin} width={1080} height={1920} />
    {/* V3 : vrais assets */}
    <Still id="O3-SF1-Logo" component={O3Logo} width={1080} height={1920} />
    <Still id="O3-SF2-Barre" component={O3Barre} width={1080} height={1920} />
    <Still id="O3-SF3-Liste" component={O3Liste} width={1080} height={1920} />
    <Still id="O3-SF4-Devis" component={O3Devis} width={1080} height={1920} />
    <Still id="O3-SF5-Carte" component={O3Carte} width={1080} height={1920} />
    <Still id="O3-SF6-Fin" component={O3Fin} width={1080} height={1920} />
    {/* film complet */}
    <Composition id="Outil-Film" component={OutilFilm} durationInFrames={DUREE_FILM} fps={60} width={1080} height={1920} defaultProps={{son: true, flou: true}} />
    <Composition id="Outil-Film-Brouillon" component={OutilFilm} durationInFrames={DUREE_FILM} fps={60} width={1080} height={1920} defaultProps={{son: false, flou: false}} />
    <Composition id="Outil-Film-V2" component={OutilFilm2} durationInFrames={DUREE_FILM2} fps={60} width={1080} height={1920} defaultProps={{son: true, flou: true}} />
    <Composition id="Outil-Film-V2-Brouillon" component={OutilFilm2} durationInFrames={DUREE_FILM2} fps={60} width={1080} height={1920} defaultProps={{son: false, flou: false}} />
    <Composition id="Outil-Film-V3" component={OutilFilm3} durationInFrames={DUREE_FILM3} fps={60} width={1080} height={1920} defaultProps={{son: true, flou: true}} />
    <Composition id="Outil-Film-V3-Musique" component={OutilFilm3} durationInFrames={DUREE_FILM3} fps={60} width={1080} height={1920} defaultProps={{son: true, flou: true, musique: true}} />
    <Composition id="Outil-Film-V3-Brouillon" component={OutilFilm3} durationInFrames={DUREE_FILM3} fps={60} width={1080} height={1920} defaultProps={{son: false, flou: false}} />
    <Still id="O4-SF5-Carte" component={O4Carte} width={1080} height={1920} />
    {/* test de mouvement : barre de recherche (réf. 2,00 → 5,00 s) */}
    <Composition id="O-Test-Barre" component={TestBarre} durationInFrames={DUREE_TEST} fps={60} width={1080} height={1920} defaultProps={{son: true, flou: true}} />
    <Composition id="O-Test-Barre-Brouillon" component={TestBarre} durationInFrames={DUREE_TEST} fps={60} width={1080} height={1920} defaultProps={{son: false, flou: false}} />
  </>
);

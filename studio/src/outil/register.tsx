import React from 'react';
import {Still} from 'remotion';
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
  </>
);

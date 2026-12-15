import React from 'react';
import {Composition, Still} from 'remotion';
import {ConnectV2Film, FPS, TOTAL} from './Film';
import {SFChaos, SFFin, SFHook, SFProduit} from './Styleframes';

// Connect V2 : styleframes (images fixes) avant animation.
export const Connect2Compositions: React.FC = () => (
  <>
    <Still id="C2-SF1-Hook" component={SFHook} width={1080} height={1920} />
    <Still id="C2-SF2-Chaos" component={SFChaos} width={1080} height={1920} />
    <Still id="C2-SF3-Produit" component={SFProduit} width={1080} height={1920} />
    <Still id="C2-SF4-Fin" component={SFFin} width={1080} height={1920} />
    <Composition id="ConnectV2" component={ConnectV2Film} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: true}} />
    <Composition id="ConnectV2-Muet" component={ConnectV2Film} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{son: false}} />
  </>
);

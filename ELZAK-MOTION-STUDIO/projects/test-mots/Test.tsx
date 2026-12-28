// TEST DE GESTE (18.12.2026) — « mots qui entrent » mesuré sur drillup (presets/gestes/MotsEntree.tsx), 3 s, 60 i/s.
// Deux phrases d'exemple ELZAK enchaînées comme dans la référence ; fond clair qui reprend la lumière de la réf. en violet ELZAK.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {MotsEntree} from '../../presets/gestes/MotsEntree';

export const TEST_MOTS = {w: 1080, h: 1920, fps: 60, duree: 3};
const I = 'Inter ELZAK';
const Test: React.FC = () => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}).load()
      .then((x) => { document.fonts.add(x); setPret(true); continueRender(poignee); });
  }, [poignee]);
  const t = useCurrentFrame() / 60;
  if (!pret) return <AbsoluteFill style={{background: '#F2F1F6'}} />;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F3F2F7 0%, #ECEAF5 45%, #D9D4F7 78%, #C9C2F5 100%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -200, top: 1250, width: 1500, height: 900, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(91,75,240,.20), rgba(91,75,240,0))', transform: `translateX(${t * 40}px)`}} />
      <MotsEntree mots={['Tu', 'fais', 'tout', 'à', 'la', 'main…']} t={t - 0.13} largeur={1080} x0={150} y={860} px={92}
        police={I} accent="#7B6CF6" encre="#111114" idFlou="fm1" />
      <MotsEntree mots={['On', "l'automatise."]} t={t - 1.45} largeur={1080} x0={250} y={860} px={92}
        police={I} accent="#7B6CF6" encre="#111114" idFlou="fm2" />
    </AbsoluteFill>
  );
};
export const TestMots: React.FC = () => <Test />;

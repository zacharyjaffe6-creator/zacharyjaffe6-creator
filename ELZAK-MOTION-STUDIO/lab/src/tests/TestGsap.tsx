import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useGsapTimeline} from '../lib/useGsapTimeline';
import {COULEURS, GSAP_EASES, TYPO} from '../../../presets/brand';

export const TestGsap: React.FC = () => {
  const scope = useGsapTimeline((tl) => {
    tl.from('.mot', {yPercent: 120, opacity: 0, filter: 'blur(12px)', duration: 0.7, ease: GSAP_EASES.sortie, stagger: 0.12})
      .to('.barre', {scaleX: 1, duration: 0.6, ease: GSAP_EASES.inout}, 0.3);
  });
  return (
    <AbsoluteFill ref={scope} style={{background: COULEURS.fondNuit, justifyContent: 'center', alignItems: 'center', fontFamily: TYPO.titre}}>
      <div style={{overflow: 'hidden', display: 'flex', gap: 30, fontSize: 150, fontWeight: 700, color: COULEURS.blanc}}>
        <span className="mot" style={{display: 'inline-block'}}>Test</span>
        <span className="mot" style={{display: 'inline-block', color: COULEURS.violet}}>GSAP</span>
      </div>
      <div className="barre" style={{width: 600, height: 10, borderRadius: 5, background: COULEURS.violet, transform: 'scaleX(0)', marginTop: 40}} />
    </AbsoluteFill>
  );
};

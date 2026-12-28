// Objet de verre ELZAK (rendu Blender) dans Remotion. La source est une suite d'images : on peut la jouer à n'importe quelle vitesse
// (`image` = fonction temps → image Blender), donc la caler sur la voix sans relancer le rendu 3D.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

export const DEMO = {dossier: 'surmesure-elzak/demo-nuit2', images: 180};

export const ObjetVerre: React.FC<{dossier: string; images: number; image?: (f: number) => number}> = ({dossier, images, image}) => {
  const f = useCurrentFrame();
  const n = Math.min(images, Math.max(1, Math.round(image ? image(f) : f + 1)));
  return (
    <AbsoluteFill style={{backgroundColor: '#07070A'}}>
      <Img src={staticFile(`${dossier}/f_${String(n).padStart(4, '0')}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

export const DemoVerre: React.FC = () => <ObjetVerre {...DEMO} />;

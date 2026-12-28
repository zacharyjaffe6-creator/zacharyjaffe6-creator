// Démo verre V3 dans Remotion : même lecteur que la V2 (vitesse libre), nouvelle suite d'images. La V2 reste disponible à côté.
import React from 'react';
import {ObjetVerre} from '../v2/ObjetVerre';

export const DEMO3 = {dossier: 'surmesure-elzak/demo-nuit3', images: 180};
export const DemoVerre3: React.FC = () => <ObjetVerre {...DEMO3} />;

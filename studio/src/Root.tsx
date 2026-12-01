import React from 'react';
import {ElzakCompositions} from './elzak/register';

// Chaque film enregistre ses formats dans son propre register.tsx.
// (L'exemple du skill motion-video reste dans src/motion/ comme référence ; il n'est pas enregistré ici.)
export const Root: React.FC = () => <ElzakCompositions />;

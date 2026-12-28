import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ville} from './Ville';
export const TestVille: React.FC = () => {const f = useCurrentFrame(); return <AbsoluteFill style={{background: '#fff'}}><Ville T={16.9 + f / 30} /></AbsoluteFill>;};

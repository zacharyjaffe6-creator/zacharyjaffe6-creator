import React from 'react';
import {ElzakCompositions} from './elzak/register';
import {Elzak2Compositions} from './elzak2/register';
import {RegiesCompositions} from './regies/register';
import {DevCompositions} from './dev/register';
import {SuisseCompositions} from './suisse/register';
import {TechCompositions} from './tech/register';
import {DevChercheCompositions} from './dev_cherche/register';
import {ImpactCompositions} from './impact/register';
import {ConnectCompositions} from './connect/register';
import {Connect2Compositions} from './connect2/register';
import {OutilCompositions} from './outil/register';
import {CrayonCompositions} from './crayon/register';
import {ConnaisCompositions} from './connais/register';

// Chaque film enregistre ses formats dans son propre register.tsx.
// (L'exemple du skill motion-video reste dans src/motion/ comme référence ; il n'est pas enregistré ici.)
export const Root: React.FC = () => (
  <>
    <Elzak2Compositions />
    <ElzakCompositions />
    <RegiesCompositions />
    <DevCompositions />
    <SuisseCompositions />
    <TechCompositions />
    <DevChercheCompositions />
    <ImpactCompositions />
      <ConnectCompositions />
      <Connect2Compositions />
      <OutilCompositions />
      <CrayonCompositions />
      <ConnaisCompositions />
  </>
);

import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Label, Title} from '../components/Base';
import {NavPill} from '../components/Brand';
import {ServiceCard, ServiceKind} from '../components/Cards';
import {color, copy, radius} from '../theme';
import {GEO} from '../layout';
import {prog} from '../motion';

/** Scène 4 — SUR MESURE, CONNECTÉ : cinq services, des fils se tracent depuis le nœud central. */
const CW = 400, CH = 270;
const CARDS: {kind: ServiceKind; x: number; y: number; rot: number; wire: [number, number]}[] = [
  {kind: 'site', x: 60, y: 560, rot: 16, wire: [400, 830]},
  {kind: 'crm', x: 620, y: 560, rot: -16, wire: [680, 830]},
  {kind: 'auto', x: 60, y: 920, rot: 16, wire: [460, 1055]},
  {kind: 'assistant', x: 620, y: 920, rot: -16, wire: [620, 1055]},
  {kind: 'software', x: 340, y: 1280, rot: 0, wire: [540, 1280]},
];

export const S4Tools: React.FC = () => {
  const f = useCurrentFrame();
  const hub = GEO.hub;
  return (
    <AbsoluteFill>
      <Backdrop mode="violet" />
      <NavPill mode="violet" start={0} />
      <Label mode="violet" start={22} y={206}>02 · Construire</Label>
      <Title mode="violet" lines={[{text: 'Faits pour vous.'}, {text: 'Reliés entre eux.', tone: 'fg2', delay: 14}]} start={26} size={100} y={252} />
      <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
        {CARDS.map((c, i) => {
          const d = prog(f, 78 + i * 8, 26);
          const [wx, wy] = c.wire;
          const len = Math.hypot(wx - hub.x, wy - hub.y);
          const travel = (((f - 110 - i * 9) % 60) + 60) % 60 / 60;
          return (
            <g key={c.kind}>
              <line x1={hub.x} y1={hub.y} x2={wx} y2={wy} stroke={color.lavender} strokeWidth={3} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} opacity={0.9} />
              <circle cx={wx} cy={wy} r={9 * d} fill={color.signal} />
              {f > 112 + i * 9 && <circle cx={hub.x + (wx - hub.x) * travel} cy={hub.y + (wy - hub.y) * travel} r={6} fill={color.white} opacity={Math.sin(travel * Math.PI)} />}
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
        {CARDS.map((c, i) => {
          const q = prog(f, 22 + i * 7, 34);
          const step = Math.floor(Math.max(0, f - 118) / 14);
          const lit = f >= 118 && step % 5 === i ? Math.sin((((f - 118) % 14) / 14) * Math.PI) : 0;
          return (
            <div key={c.kind} style={{position: 'absolute', left: c.x, top: c.y + (1 - q) * 110, opacity: Math.min(1, q * 2.4), filter: `blur(${(1 - q) * 10}px)`}}>
              <div style={{transform: `rotateY(${c.rot * (1 - 0.35 * q) + (1 - q) * Math.sign(c.rot || 1) * 24}deg) scale(${1 + 0.04 * lit})`, position: 'relative'}}>
                <ServiceCard kind={c.kind} w={CW} h={CH} t={f} />
                <div style={{position: 'absolute', inset: -8, borderRadius: radius.card + 8, border: `5px solid ${color.signal}`, opacity: lit * 0.9, pointerEvents: 'none'}} />
              </div>
            </div>
          );
        })}
      </div>
      <Label mode="violet" start={90} y={1690} align="center" x={0} width={1080}>{copy.disclaimer}</Label>
    </AbsoluteFill>
  );
};

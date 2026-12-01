import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Label, Title} from '../components/Base';
import {NavPill} from '../components/Brand';
import {ToolCard, ToolKind} from '../components/Cards';
import {color, depth, ease, font, type} from '../theme';
import {clamp, keys, lerp, prog} from '../motion';

/** Scène 2 — LE PROBLÈME : carrousel d'outils inclinés en 3D, mots géants derrière. */
const KINDS: ToolKind[] = ['mail', 'sheet', 'agenda', 'invoice', 'notes', 'form'];
const CW = 560, CH = 540, SP = 640;

export const S2Problem: React.FC = () => {
  const f = useCurrentFrame();
  const p = keys(f, [
    {f: 0, v: 0}, {f: 40, v: 0}, {f: 62, v: 1}, {f: 88, v: 1}, {f: 110, v: 2}, {f: 136, v: 2}, {f: 158, v: 3},
  ]);
  const e = prog(f, 16, 28);
  const mx = lerp(60, -1700, prog(f, 0, 190, [0.3, 0, 0.7, 1]));
  return (
    <AbsoluteFill>
      <Backdrop mode="paper" />
      <NavPill mode="paper" start={0} />
      <Label mode="paper" start={20} y={206}>Aujourd’hui</Label>
      <div style={{position: 'absolute', left: mx, top: 420, whiteSpace: 'nowrap', fontFamily: font.display, fontWeight: font.weight.display, fontSize: type.giant, letterSpacing: `${font.tracking.display}em`, color: color.text, lineHeight: 0.93, opacity: prog(f, 4, 24)}}>
        Dispersé. Répété. Perdu.
      </div>
      <div style={{position: 'absolute', inset: 0, perspective: depth.perspective}}>
        {KINDS.map((kind, i) => {
          const dx = (i - p) * SP;
          const a = clamp(Math.abs(dx) / SP, 0, 1.4);
          const rot = clamp(-dx / SP, -1.3, 1.3) * 24;
          return (
            <div key={kind} style={{position: 'absolute', left: 540 + dx - CW / 2, top: 750 + (1 - e) * 170, opacity: e, zIndex: 100 - Math.round(Math.abs(dx)), transform: `rotateY(${rot}deg) scale(${1 - 0.12 * Math.min(1, a)}) translateZ(${-120 * Math.min(1, a)}px)`, filter: `blur(${Math.min(1, a) * 5}px)`}}>
              <ToolCard kind={kind} w={CW} h={CH} />
            </div>
          );
        })}
      </div>
      <Title mode="paper" lines={[{text: 'Des outils qui'}, {text: 'ne se parlent pas.', tone: 'fg2', delay: 12}]} start={44} size={92} y={1420} />
    </AbsoluteFill>
  );
};

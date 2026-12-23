import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Label, Pill, Title} from '../components/Base';
import {NavPill} from '../components/Brand';
import {ToolCard, ToolKind} from '../components/Cards';
import {color, ease, font, shadow, spring as _s} from '../theme';
import {GEO} from '../layout';
import {lerp, prog} from '../motion';

/** Scène 3 — ELZAK COMPREND : les outils s'alignent, le cadre de repérage se ferme, un balayage lit l'activité. */
const SCALE = 0.62, CW = 560, CH = 520;
const KINDS: ToolKind[] = ['mail', 'sheet', 'agenda', 'invoice'];
const GX = GEO.frame.x + 37, GY = GEO.frame.y + 37;
const TARGET = [
  [GX, GY], [GX + CW * SCALE + 24, GY],
  [GX, GY + CH * SCALE + 24], [GX + CW * SCALE + 24, GY + CH * SCALE + 24],
];
const SCATTER = [[-200, -260, -16], [220, -200, 12], [-170, 220, 10], [190, 260, -12]];

export const S3Understand: React.FC = () => {
  const f = useCurrentFrame();
  const fr = GEO.frame;
  const close = prog(f, 34, 30);
  const scan = prog(f, 60, 40, [0.76, 0, 0.24, 1]);
  const scanY = fr.y + scan * fr.h;
  const inset = (1 - close) * 90;
  const corner = (cx: number, cy: number, sx: number, sy: number) => (
    <div style={{position: 'absolute', left: cx - (sx > 0 ? 0 : 70) - sx * inset, top: cy - (sy > 0 ? 0 : 70) - sy * inset, width: 70, height: 70, borderLeft: sx > 0 ? `7px solid ${color.accent}` : undefined, borderRight: sx < 0 ? `7px solid ${color.accent}` : undefined, borderTop: sy > 0 ? `7px solid ${color.accent}` : undefined, borderBottom: sy < 0 ? `7px solid ${color.accent}` : undefined, opacity: close, borderRadius: 6}} />
  );
  return (
    <AbsoluteFill>
      <Backdrop mode="paper" />
      <NavPill mode="paper" start={0} />
      <Label mode="paper" start={14} y={206}>01 · Comprendre</Label>
      <Title mode="paper" lines={[{text: 'D’abord, comprendre'}, {text: 'votre métier.', tone: 'fg2', delay: 12}]} start={18} size={92} y={252} />
      <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
        {KINDS.map((kind, i) => {
          const q = prog(f, 12 + i * 6, 40);
          const [sx, sy, sr] = SCATTER[i];
          return (
            <div key={kind} style={{position: 'absolute', left: TARGET[i][0] + (1 - q) * sx, top: TARGET[i][1] + (1 - q) * sy, width: CW * SCALE, height: CH * SCALE, opacity: Math.min(1, q * 2.5), transform: `rotate(${(1 - q) * sr}deg) rotateY(${(1 - q) * 20}deg)`}}>
              <div style={{transform: `scale(${SCALE})`, transformOrigin: '0 0'}}><ToolCard kind={kind} w={CW} h={CH} /></div>
            </div>
          );
        })}
      </div>
      {corner(fr.x, fr.y, 1, 1)}
      {corner(fr.x + fr.w, fr.y, -1, 1)}
      {corner(fr.x, fr.y + fr.h, 1, -1)}
      {corner(fr.x + fr.w, fr.y + fr.h, -1, -1)}
      {scan > 0 && scan < 1 && (
        <>
          <div style={{position: 'absolute', left: fr.x, width: fr.w, top: scanY - 150, height: 150, background: `linear-gradient(180deg, rgba(91,75,240,0), rgba(91,75,240,0.16))`}} />
          <div style={{position: 'absolute', left: fr.x, width: fr.w, top: scanY - 2, height: 4, background: color.accent, boxShadow: `0 0 24px ${color.accent}`}} />
        </>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1460, display: 'flex', justifyContent: 'center', gap: 16}}>
        {['Votre activité', 'Votre équipe', 'Vos outils'].map((t, i) => {
          const q = prog(f, 66 + i * 12, 20);
          return (
            <div key={t} style={{opacity: q, transform: `translateY(${(1 - q) * 24}px) scale(${lerp(0.94, 1, q)})`, filter: `blur(${(1 - q) * 8}px)`}}>
              <Pill bg={color.white} fg={color.text} size={30} style={{boxShadow: shadow.card}}>
                <span style={{width: 14, height: 14, borderRadius: 7, background: color.accent, display: 'inline-block'}} />{t}
              </Pill>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

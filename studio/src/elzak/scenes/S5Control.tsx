import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Label, Pill, Title} from '../components/Base';
import {NavPill} from '../components/Brand';
import {Mascot} from '../components/Mascot';
import {UICard} from '../components/Cards';
import {color, copy, font, radius, shadow} from '../theme';
import {breathe, clamp, lerp, prog} from '../motion';

/** Scène 5 — IA SOUS CONTRÔLE : instruction → étapes → « Deux actions à valider » → Approuver (le point signal appuie). */
const TEXT = 'Prépare les demandes clients d’aujourd’hui et prépare les réponses.';
export const S5Control: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 6, 34);
  const typed = Math.floor(prog(f, 20, 30, [0.4, 0, 0.6, 1]) * TEXT.length);
  const stepStart = [48, 60, 72, 84, 122];
  const stepFill = stepStart.map((s) => prog(f, s, 12, [0.4, 0, 0.2, 1]));
  const done = f >= 122; // approuvé
  const press = f >= 116 && f < 128 ? prog(f, 116, 4) * (1 - prog(f, 120, 8)) : 0;
  const blinkFrame = (f - 60) % 100;
  const blink = blinkFrame >= 0 && blinkFrame < 6 ? 0.12 : 1;
  const think = f > 44 && f < 100 ? 0.5 + 0.5 * Math.sin(f / 3) : 0;
  const hop = f >= 122 && f < 144 ? Math.sin(prog(f, 122, 20, [0.3, 0, 0.7, 1]) * Math.PI) * 0.09 : 0;
  const result = prog(f, 88, 20);
  const box = prog(f, 96, 22);
  return (
    <AbsoluteFill>
      <Backdrop mode="paper" />
      <NavPill mode="paper" start={0} />
      <Label mode="paper" start={22} y={206}>03 · L’IA sous contrôle</Label>
      <Title mode="paper" lines={[{text: 'L’IA prépare.'}, {text: 'Vous décidez.', tone: 'fg2', delay: 12}]} start={26} size={116} y={252} />
      <div style={{position: 'absolute', left: 90, top: 500 + (1 - enter) * 160, opacity: enter, filter: `blur(${(1 - enter) * 10}px)`, transform: `translateY(${breathe(f, 4, 120)}px)`}}>
        <UICard w={900} h={1000} r={radius.panel} pad={48} style={{boxShadow: shadow.card}}>
          <div style={{display: 'flex', gap: 12}}>
            <Pill bg="#EEEDFE" fg={color.accent} size={26}>Super Agent</Pill>
            <Pill bg="#F1F1F5" fg={color.text2} size={26}>{copy.prototype}</Pill>
          </div>
          <div style={{position: 'absolute', right: 52, top: 26}}><Mascot width={128} id="s5" blink={blink} think={think} hop={hop} /></div>
          <div style={{marginTop: 62, fontSize: 22, fontWeight: 600, letterSpacing: '0.14em', color: color.mute}}>INSTRUCTION</div>
          <div style={{marginTop: 16, background: color.paper, borderRadius: 30, padding: '30px 34px', height: 190, fontSize: 38, lineHeight: 1.35, fontWeight: 500, color: color.text2}}>
            {TEXT.slice(0, typed)}
            <span style={{display: 'inline-block', width: 3, height: 40, background: color.accent, marginLeft: 3, verticalAlign: 'middle', opacity: typed < TEXT.length ? 1 : 0}} />
          </div>
          <div style={{marginTop: 46, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12}}>
            {copy.steps.map((s, i) => (
              <div key={s}>
                <div style={{height: 8, borderRadius: 4, background: '#E3E2EC', overflow: 'hidden'}}><div style={{height: '100%', width: `${stepFill[i] * 100}%`, background: i === 4 ? color.accent : color.text}} /></div>
                <div style={{marginTop: 12, fontSize: 21, fontWeight: 600, color: stepFill[i] > 0.5 ? color.text : color.mute, letterSpacing: '-0.005em', whiteSpace: 'nowrap'}}>{s}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop: 50, opacity: result, transform: `translateY(${(1 - result) * 16}px)`}}>
            <div style={{fontFamily: font.display, fontWeight: 500, fontSize: 46, letterSpacing: '-0.03em', color: color.text}}>Réponses préparées</div>
            <div style={{marginTop: 8, fontSize: 28, color: done ? color.accent : color.mute, fontWeight: 500}}>{done ? 'Approuvé par vous' : 'En attente de votre accord'}</div>
          </div>
          <div style={{position: 'absolute', left: 48, top: 760, width: 804, height: 180, borderRadius: 36, background: color.paper, padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: box, transform: `translateY(${(1 - box) * 30}px)`}}>
            <div style={{maxWidth: 330}}><div style={{fontSize: 33, fontWeight: 600, color: color.text, letterSpacing: '-0.01em', lineHeight: 1.1}}>Deux actions à valider</div><div style={{marginTop: 8, fontSize: 25, color: color.mute, fontWeight: 500, lineHeight: 1.25}}>Rien ne part sans votre accord.</div></div>
            <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
              <Pill bg="#E7E7EE" fg={color.text} size={28}>Modifier</Pill>
              <div style={{transform: `scale(${1 - press * 0.07})`}}><Pill bg={done ? color.accent : color.text} fg="#fff" size={28}>{done ? 'Approuvé ✓' : 'Approuver'}</Pill></div>
            </div>
          </div>
        </UICard>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center', opacity: prog(f, 104, 20)}}>
        <Pill bg={color.white} fg={color.text} size={28} style={{boxShadow: shadow.card}}><span style={{width: 14, height: 14, borderRadius: 7, background: color.signal}} />{copy.validated}</Pill>
      </div>
      <Label mode="paper" start={106} y={1650} align="center" x={0} width={1080}>{copy.disclaimer}</Label>
    </AbsoluteFill>
  );
};

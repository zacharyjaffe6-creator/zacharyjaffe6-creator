import React from 'react';
import {color, font, radius, shadow} from '../theme';
import {Pill} from './Base';

const Bar: React.FC<{w: number | string; h?: number; bg?: string; style?: React.CSSProperties}> = ({w, h = 14, bg = '#E3E2EC', style}) => (
  <div style={{width: w, height: h, borderRadius: h, background: bg, flex: 'none', ...style}} />
);

/** Carte d'interface blanche : étiquette + contenu. Base commune de toutes les illustrations. */
export const UICard: React.FC<{w: number; h: number; label?: string; children?: React.ReactNode; style?: React.CSSProperties; r?: number; pad?: number}> = ({w, h, label, children, style, r = 40, pad = 28}) => (
  <div style={{width: w, height: h, borderRadius: r, background: color.white, boxShadow: shadow.card, padding: pad, position: 'relative', overflow: 'hidden', fontFamily: font.sans, ...style}}>
    {label && (
      <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: pad * 0.6}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: color.accent}} />
        <div style={{fontSize: Math.max(22, w * 0.045), fontWeight: 600, color: color.text, letterSpacing: '-0.01em'}}>{label}</div>
      </div>
    )}
    {children}
  </div>
);

/** --- Outils du quotidien (scène 2) : illustrations génériques, sans marque tierce --- */
export type ToolKind = 'mail' | 'sheet' | 'agenda' | 'invoice' | 'notes' | 'form';
const TOOL_LABEL: Record<ToolKind, string> = {mail: 'Messagerie', sheet: 'Tableur', agenda: 'Agenda', invoice: 'Factures', notes: 'Notes', form: 'Formulaire'};

export const ToolCard: React.FC<{kind: ToolKind; w: number; h: number}> = ({kind, w, h}) => {
  const g = '#E3E2EC';
  let body: React.ReactNode = null;
  if (kind === 'mail')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 44, height: 44, borderRadius: 22, background: i % 2 ? '#D9D6F7' : g, flex: 'none'}} />
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 9}}><Bar w={`${70 - i * 6}%`} h={13} bg="#CFCEDA" /><Bar w={`${92 - i * 9}%`} h={11} /></div>
            {i < 3 && <div style={{width: 16, height: 16, borderRadius: 8, background: color.signal}} />}
          </div>
        ))}
      </div>
    );
  if (kind === 'sheet')
    body = (
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8}}>
        {Array.from({length: 28}).map((_, i) => (
          <div key={i} style={{height: 46, borderRadius: 8, background: i < 4 ? '#CFCEDA' : i % 7 === 3 ? '#D9D6F7' : i % 5 === 0 ? '#F3E3F7' : g}} />
        ))}
      </div>
    );
  if (kind === 'agenda')
    body = (
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8, position: 'relative'}}>
        {Array.from({length: 25}).map((_, i) => (
          <div key={i} style={{height: 62, borderRadius: 10, background: g, position: 'relative'}}>
            {(i === 3 || i === 8 || i === 13) && <div style={{position: 'absolute', inset: 6, borderRadius: 8, background: i === 8 ? color.accent : '#BEB8F5'}} />}
            {(i === 8 || i === 13) && <div style={{position: 'absolute', left: 14, top: 18, width: '70%', height: 12, borderRadius: 6, background: color.signal, opacity: 0.9}} />}
          </div>
        ))}
      </div>
    );
  if (kind === 'invoice')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        <Bar w="55%" h={22} bg="#CFCEDA" />
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{display: 'flex', justifyContent: 'space-between'}}><Bar w={`${64 - i * 7}%`} h={14} /><Bar w="16%" h={14} bg="#CFCEDA" /></div>)}
        <div style={{height: 2, background: g}} />
        <div style={{display: 'flex', justifyContent: 'flex-end'}}><Bar w="34%" h={26} bg={color.accent} /></div>
      </div>
    );
  if (kind === 'notes')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, transform: 'rotate(-1.5deg)'}}>
        {[90, 74, 96, 58, 84, 66, 80, 92, 52, 78].map((wd, i) => <Bar key={i} w={`${wd}%`} h={14} bg={i === 2 || i === 7 ? '#BEB8F5' : g} />)}
      </div>
    );
  if (kind === 'form')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {[0, 1, 2, 3].map((i) => <div key={i}><Bar w="30%" h={12} bg="#CFCEDA" /><div style={{height: 62, borderRadius: 16, border: `3px solid ${g}`, marginTop: 10}} /></div>)}
        <Pill bg={color.text} fg="#fff" size={24} style={{alignSelf: 'flex-start'}}>Envoyer</Pill>
      </div>
    );
  return <UICard w={w} h={h} label={TOOL_LABEL[kind]} r={radius.card}>{body}</UICard>;
};

/** --- Services ELZAK (scène 4) --- */
export type ServiceKind = 'site' | 'crm' | 'auto' | 'assistant' | 'software';
export const SERVICE_LABEL: Record<ServiceKind, string> = {site: 'Site web', crm: 'CRM sur mesure', auto: 'Automatisation', assistant: 'Assistant IA', software: 'Logiciel métier'};

export const ServiceCard: React.FC<{kind: ServiceKind; w: number; h: number; t?: number}> = ({kind, w, h, t = 0}) => {
  const g = '#E9E8F2';
  let body: React.ReactNode = null;
  if (kind === 'site')
    body = (
      <div style={{borderRadius: 18, border: `3px solid ${g}`, overflow: 'hidden'}}>
        <div style={{height: 26, background: g, display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 8, height: 8, borderRadius: 4, background: '#C4C2D3'}} />)}</div>
        <div style={{height: 78, background: `linear-gradient(135deg, ${color.violet600}, ${color.accent})`, padding: 14}}><Bar w={`${46 + 10 * Math.sin(t / 14)}%`} h={14} bg="#fff" /><Bar w="34%" h={10} bg="#ffffff88" style={{marginTop: 9}} /></div>
        <div style={{display: 'flex', gap: 10, padding: 12}}><Bar w="40%" h={10} /><Bar w="26%" h={10} /><Pill bg={color.text} fg="#fff" size={14} style={{marginLeft: 'auto'}}>Réserver</Pill></div>
      </div>
    );
  if (kind === 'crm')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 34, height: 34, borderRadius: 17, background: ['#D9D6F7', '#F3E3F7', '#CFD9FA'][i]}} />
            <div style={{flex: 1}}><Bar w={`${64 - i * 10}%`} h={11} bg="#CFCEDA" /><Bar w="40%" h={9} style={{marginTop: 7}} /></div>
            <Pill bg={i === 0 ? '#EEEDFE' : '#F1F1F5'} fg={i === 0 ? color.accent : color.text2} size={13}>{i === 0 ? ['Client', 'Relance', 'Devis'][Math.floor(t / 42) % 3] : ['Client', 'Relance', 'Devis'][i]}</Pill>
          </div>
        ))}
      </div>
    );
  if (kind === 'auto')
    body = (
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: h * 0.4, padding: '0 6px', position: 'relative'}}>
        <div style={{position: 'absolute', left: 36, right: 36, top: '50%', height: 3, background: g}} />
        <div style={{position: 'absolute', left: 36, top: 'calc(50% - 5px)', width: 12, height: 12, borderRadius: 6, background: color.signal, transform: `translateX(${((t * 0.9) % 1) * (w - 56 - 72 - 24)}px)`}} />
        {['Reçu', 'Trié', 'Classé'].map((l, i) => (
          <div key={i} style={{width: 66, height: 66, borderRadius: 20, background: i === 1 ? color.accent : g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: i === 1 ? '#fff' : color.text2, position: 'relative'}}>{l}</div>
        ))}
      </div>
    );
  if (kind === 'assistant')
    body = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <div style={{alignSelf: 'flex-end', background: color.accent, borderRadius: 18, padding: '10px 16px', width: '66%'}}><Bar w="100%" h={10} bg="#ffffffcc" /><Bar w="60%" h={10} bg="#ffffff88" style={{marginTop: 7}} /></div>
        <div style={{alignSelf: 'flex-start', background: g, borderRadius: 18, padding: '10px 16px', width: '74%'}}><Bar w="100%" h={10} bg="#B9B7CB" /><Bar w="80%" h={10} bg="#CFCEDA" style={{marginTop: 7}} /><Bar w="45%" h={10} bg="#CFCEDA" style={{marginTop: 7}} /></div>
        <div style={{display: 'flex', gap: 6, paddingLeft: 8}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 10, height: 10, borderRadius: 5, background: color.signal, opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 0.25 + i))}} />)}</div>
      </div>
    );
  if (kind === 'software')
    body = (
      <div style={{display: 'flex', gap: 14}}>
        <div style={{width: 54, display: 'flex', flexDirection: 'column', gap: 10}}>{[0, 1, 2, 3].map((i) => <div key={i} style={{height: 22, borderRadius: 8, background: i === 1 ? color.accent : g}} />)}</div>
        <div style={{flex: 1}}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: h * 0.34}}>{[0.45, 0.7, 0.55, 0.9, 0.62, 0.8].map((v, i) => <div key={i} style={{flex: 1, height: `${Math.min(1, v * (0.86 + 0.14 * Math.sin(t / 9 + i * 1.3))) * 100}%`, borderRadius: 8, background: i === Math.floor(t / 30) % 6 ? color.accent : '#D9D6F7'}} />)}</div>
          <div style={{display: 'flex', gap: 10, marginTop: 12}}><Bar w="34%" h={30} bg={g} style={{borderRadius: 10}} /><Bar w="34%" h={30} bg={g} style={{borderRadius: 10}} /></div>
        </div>
      </div>
    );
  return <UICard w={w} h={h} label={SERVICE_LABEL[kind]} r={radius.card} pad={26}>{body}</UICard>;
};

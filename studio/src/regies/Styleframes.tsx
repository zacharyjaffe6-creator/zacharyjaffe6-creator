import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

// Planche de style « Régies 15 s » — images fixes à valider avant l'animation.
// Grammaire visuelle inspirée de la référence (interface claire, cartes 3D, bulles, curseur),
// habillée aux couleurs ELZAK (violet #5B4BF0, magenta signal #DE72E8, fond papier).
export const C = {
  paper: '#F4F3F8', ink: '#0A0A10', text2: '#3A3A44', mute: '#8A8A96', line: '#E4E2EC',
  violet: '#5B4BF0', magenta: '#DE72E8', mag2: '#C93FD4', red: '#E5484D', green: '#2FB36B', white: '#FFFFFF',
};
const D = "'Hanken Grotesk', sans-serif";
const S = "'Inter', sans-serif";
const shadow = '0 30px 60px -20px rgba(40,30,90,.28), 0 8px 18px -6px rgba(40,30,90,.14)';

const Bg: React.FC<{mood: 'rouge' | 'calme' | 'fin'}> = ({mood}) => (
  <AbsoluteFill style={{background: C.paper}}>
    <AbsoluteFill style={{background: 'radial-gradient(70% 45% at 70% 18%, rgba(91,75,240,.10), transparent 70%)'}} />
    {mood === 'rouge' && <AbsoluteFill style={{background: 'radial-gradient(90% 40% at 30% 105%, rgba(229,72,77,.32), rgba(229,72,77,.08) 55%, transparent 75%)'}} />}
    {mood === 'calme' && <AbsoluteFill style={{background: 'radial-gradient(90% 40% at 70% 105%, rgba(222,114,232,.22), transparent 70%)'}} />}
    {mood === 'fin' && <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 45%, rgba(91,75,240,.14), transparent 70%)'}} />}
  </AbsoluteFill>
);

const Pill: React.FC<{children: React.ReactNode; x: number; y: number; rot?: number; sel?: number; size?: number}> = ({children, x, y, rot = 0, sel = 0, size = 58}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) perspective(1400px) rotateX(${rot * .6}deg) rotateZ(${rot}deg)`,
    background: C.white, borderRadius: 999, padding: '26px 54px', boxShadow: shadow, fontFamily: D, fontWeight: 700, fontSize: size,
    color: C.ink, letterSpacing: -1, whiteSpace: 'nowrap', overflow: 'hidden'}}>
    {sel > 0 && <div style={{position: 'absolute', inset: 0, width: `${sel * 100}%`, background: C.violet}} />}
    <span style={{position: 'relative', color: sel > 0.9 ? C.white : C.ink}}>{children}</span>
  </div>
);

const Dot: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 22}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.magenta,
    boxShadow: `0 0 0 10px rgba(222,114,232,.18), 0 0 40px rgba(222,114,232,.6)`}} />
);

const Card: React.FC<{x: number; y: number; w: number; rx?: number; ry?: number; rz?: number; children: React.ReactNode; pad?: number}> = ({x, y, w, rx = 0, ry = 0, rz = 0, children, pad = 44}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-50%) perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
    background: C.white, borderRadius: 44, padding: pad, boxShadow: shadow, fontFamily: S, color: C.ink}}>{children}</div>
);

const Tag: React.FC<{c: string; children: React.ReactNode}> = ({c, children}) => (
  <span style={{fontSize: 24, fontWeight: 700, color: c, background: c + '1A', borderRadius: 999, padding: '6px 16px', marginLeft: 12}}>{children}</span>
);

const Check: React.FC<{on?: boolean}> = ({on = true}) => (
  <div style={{width: 52, height: 52, borderRadius: '50%', background: on ? C.green : C.line, display: 'grid', placeItems: 'center', flex: 'none'}}>
    <svg width="28" height="28" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

const Mail: React.FC<{from: string; sub: string; red?: boolean}> = ({from, sub, red}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '20px 0', borderBottom: `2px solid ${C.line}`}}>
    <div style={{width: 18, height: 18, borderRadius: '50%', background: red ? C.red : C.violet, flex: 'none'}} />
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{fontSize: 30, fontWeight: 700}}>{from}</div>
      <div style={{fontSize: 26, color: C.mute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{sub}</div>
    </div>
  </div>
);

const Giant: React.FC<{children: React.ReactNode; y: number}> = ({children, y}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: D, fontWeight: 900, fontSize: 158, letterSpacing: -8,
    fontStyle: 'italic', color: 'transparent', backgroundImage: 'linear-gradient(180deg,#9C9AAB,#5E5C6E)', WebkitBackgroundClip: 'text', backgroundClip: 'text',
    filter: 'drop-shadow(0 18px 24px rgba(40,30,90,.25))'}}>{children}</div>
);

const Mascotte: React.FC<{s: number}> = ({s}) => <Img src={staticFile('elzak/logo/elzak-mascot.svg')} style={{width: s, height: s * 360 / 320}} />;

// 1 · Accroche : le problème (lundi 8 h, 40 e-mails de locataires)
const F1: React.FC = () => (
  <AbsoluteFill>
    <Bg mood="rouge" />
    <Pill x={540} y={330} rot={-4} sel={1}>Régie&nbsp;?</Pill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: 64, color: C.text2}}>Lundi · 08:00</div>
    <Card x={540} y={1060} w={820} rx={14} rz={-3}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
        <div style={{fontFamily: D, fontWeight: 800, fontSize: 44}}>Boîte de réception</div>
        <div style={{background: C.red, color: C.white, fontFamily: D, fontWeight: 800, fontSize: 38, borderRadius: 999, padding: '6px 24px'}}>40</div>
      </div>
      <Mail red from="Locataire · Rue du Rhône 12" sub="Fuite d'eau dans la salle de bains, urgent !" />
      <Mail red from="Locataire · Av. de la Gare 8" sub="Résiliation de bail au 31 mars" />
      <Mail red from="Candidat" sub="Visite possible du 3,5 pièces ?" />
      <Mail red from="Locataire · Ch. des Vignes 4" sub="Relance : toujours pas de réponse…" />
    </Card>
    <Giant y={1420}>LOCATAIRES</Giant>
    <Dot x={930} y={1340} />
  </AbsoluteFill>
);

// 2 · L'assistant ELZAK lit, trie, classe dans le CRM
const Fiche: React.FC<{t: string; d: string; tag: React.ReactNode; on?: boolean}> = ({t, d, tag, on = true}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '22px 0', borderBottom: `2px solid ${C.line}`}}>
    <Check on={on} />
    <div style={{flex: 1}}>
      <div style={{fontSize: 32, fontWeight: 700}}>{t}{tag}</div>
      <div style={{fontSize: 26, color: C.mute}}>{d}</div>
    </div>
  </div>
);
const F2: React.FC = () => (
  <AbsoluteFill>
    <Bg mood="calme" />
    <Pill x={540} y={300} rot={3} size={50}>Assistant ELZAK</Pill>
    <Card x={540} y={900} w={860} ry={-10} rx={6}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14}}>
        <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 64, height: 64}} />
        <div style={{fontFamily: D, fontWeight: 800, fontSize: 44}}>CRM · Demandes du jour</div>
      </div>
      <Fiche t="Fuite d'eau" d="Rue du Rhône 12 · intervention" tag={<Tag c={C.red}>Urgent</Tag>} />
      <Fiche t="Demande de visite" d="3,5 pièces · Sion" tag={<Tag c={C.violet}>Location</Tag>} />
      <Fiche t="Résiliation" d="Av. de la Gare 8 · 31 mars" tag={<Tag c={C.violet}>Bail</Tag>} />
      <Fiche t="Relance" d="Ch. des Vignes 4" tag={<Tag c={C.mute}>À répondre</Tag>} on={false} />
      <div style={{marginTop: 30, fontSize: 24, color: C.mute, fontWeight: 600}}>Trié aujourd'hui</div>
      <div style={{height: 22, borderRadius: 999, background: C.line, marginTop: 12, overflow: 'hidden'}}>
        <div style={{width: '74%', height: '100%', background: `repeating-linear-gradient(-45deg, ${C.green} 0 14px, #5ACB8C 14px 28px)`}} />
      </div>
    </Card>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1460, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: 92, letterSpacing: -3, color: C.ink}}>
      Lu. Trié. <span style={{color: C.violet}}>Classé.</span></div>
    <Dot x={930} y={1300} r={18} />
  </AbsoluteFill>
);

// 3 · La réponse est prête : un humain valide
const Main: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg style={{position: 'absolute', left: x, top: y}} width="150" height="180" viewBox="0 0 100 120">
    <path d="M38 8c0-5 8-5 8 0v42l4-1V30c0-5 8-5 8 0v20l4 0V36c0-5 8-5 8 0v18l3 1V46c0-5 8-5 8 0v34c0 18-12 32-30 32h-6c-12 0-18-6-24-16L14 72c-3-5 4-10 8-6l16 16V8z"
      fill="#fff" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);
const F3: React.FC = () => (
  <AbsoluteFill>
    <Bg mood="calme" />
    <Card x={540} y={820} w={860} rx={8} rz={2}>
      <div style={{fontSize: 26, color: C.mute, fontWeight: 600}}>Brouillon préparé par l'assistant</div>
      <div style={{fontFamily: D, fontWeight: 800, fontSize: 40, margin: '10px 0 22px'}}>Re : Fuite d'eau · Rue du Rhône 12</div>
      <div style={{fontSize: 30, lineHeight: 1.45, color: C.text2}}>
        Bonjour Madame Rey,<br />merci pour votre message. Un sanitaire passera demain entre 8 h et 10 h. Nous vous confirmons le rendez-vous par SMS.<br />Meilleures salutations
      </div>
      <div style={{display: 'flex', gap: 20, marginTop: 34}}>
        <div style={{flex: 1, textAlign: 'center', padding: '24px 0', borderRadius: 999, border: `3px solid ${C.line}`, fontWeight: 700, fontSize: 32, color: C.text2}}>Modifier</div>
        <div style={{flex: 1.4, textAlign: 'center', padding: '24px 0', borderRadius: 999, background: `linear-gradient(90deg, ${C.violet}, ${C.mag2})`, color: C.white,
          fontWeight: 800, fontSize: 34, boxShadow: '0 16px 30px -10px rgba(201,63,212,.55)'}}>Approuver</div>
      </div>
    </Card>
    <Main x={700} y={1012} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1430, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: 104, letterSpacing: -4, color: C.ink}}>
      Vous <span style={{color: C.mag2}}>validez.</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1570, textAlign: 'center', fontFamily: S, fontWeight: 600, fontSize: 40, color: C.mute}}>Rien ne part sans vous.</div>
  </AbsoluteFill>
);

// 4 · Fin de marque
const Spark: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 40}) => (
  <svg style={{position: 'absolute', left: x - s / 2, top: y - s / 2}} width={s} height={s} viewBox="0 0 20 20"><path d="M10 0C11 7 13 9 20 10 13 11 11 13 10 20 9 13 7 11 0 10 7 9 9 7 10 0Z" fill={C.ink} /></svg>
);
const F4: React.FC = () => (
  <AbsoluteFill>
    <Bg mood="fin" />
    {[210, 870].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 0, bottom: 0, borderLeft: '2px dashed rgba(10,10,16,.18)'}} />)}
    {[560, 1330].map((y) => <div key={y} style={{position: 'absolute', top: y, left: 0, right: 0, borderTop: '2px dashed rgba(10,10,16,.18)'}} />)}
    <Spark x={210} y={560} /><Spark x={870} y={1330} />
    <div style={{position: 'absolute', left: 540, top: 820, transform: 'translate(-50%,-50%)'}}><Mascotte s={300} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: D, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: C.ink}}>ELZAK</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', fontFamily: S, fontWeight: 600, fontSize: 44, color: C.text2}}>L'IA au service des régies romandes</div>
    <div style={{position: 'absolute', left: 540, top: 1420, transform: 'translate(-50%,-50%)', display: 'flex', gap: 22, alignItems: 'center'}}>
      <div style={{fontFamily: D, fontWeight: 800, fontSize: 46, color: C.violet}}>elzak.ch</div>
      <div style={{background: C.ink, color: C.white, fontFamily: D, fontWeight: 800, fontSize: 38, borderRadius: 999, padding: '20px 40px'}}>Devis gratuit</div>
    </div>
  </AbsoluteFill>
);

export const FRAMES = [F1, F2, F3, F4];
export const Styleframes: React.FC<{n: number}> = ({n}) => {
  const F = FRAMES[n] ?? F1;
  return <F />;
};

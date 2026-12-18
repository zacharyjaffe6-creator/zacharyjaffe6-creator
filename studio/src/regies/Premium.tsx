import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

// Planche de style PREMIUM « Régies » : verre dépoli, lumière colorée, profondeur de champ, grain, typographie éditoriale.
export const C = {ink: '#0B0A12', text2: '#4A4858', mute: '#8E8B9E', violet: '#5B4BF0', magenta: '#DE72E8', mag2: '#C93FD4', red: '#F0444C', green: '#22B573'};
export const D = "'Hanken Grotesk', sans-serif";
export const S = "'Inter', sans-serif";

export const Grain: React.FC = () => (
  <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.35, pointerEvents: 'none'}}>
    <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
  </AbsoluteFill>
);

export const Orb: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 1}) => (
  <div style={{position: 'absolute', left: x - r * 1.6, top: y - r * 1.6, width: r * 3.2, height: r * 3.2, opacity: o,
    background: `radial-gradient(circle, ${c} 0%, ${c}CC 18%, ${c}66 38%, ${c}22 56%, ${c}00 70%)`}} />
);

export const Stage: React.FC<{children: React.ReactNode; warm?: boolean}> = ({children, warm}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#F7F5FC 0%,#EEEAF8 55%,#E6E1F4 100%)', overflow: 'hidden'}}>
    <Orb x={880} y={260} r={420} c="#B9B0FF" o={0.55} />
    <Orb x={120} y={1650} r={520} c={warm ? '#FF8F9A' : '#F2A9F8'} o={warm ? 0.5 : 0.45} />
    <Orb x={980} y={1500} r={300} c="#8E7CFF" o={0.25} />
    {children}
    <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(40,25,90,.16) 100%)'}} />
    <Grain />
  </AbsoluteFill>
);

export const glass = (a = 0.5): React.CSSProperties => ({
  background: `linear-gradient(155deg, rgba(255,255,255,${a + 0.25}) 0%, rgba(255,255,255,${a}) 45%, rgba(255,255,255,${a - 0.15}) 100%)`,
  backdropFilter: 'blur(36px) saturate(170%)', WebkitBackdropFilter: 'blur(36px) saturate(170%)',
  border: '1.5px solid rgba(255,255,255,.85)',
  boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.95), inset 0 -20px 40px -20px rgba(120,100,220,.18), 0 60px 90px -40px rgba(45,25,110,.45), 0 18px 30px -12px rgba(45,25,110,.18)',
});

export const Glass: React.FC<{x: number; y: number; w: number; h?: number; t?: string; blur?: number; o?: number; r?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, t = '', blur = 0, o = 1, r = 48, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) ${t}`, borderRadius: r, ...glass(), filter: blur ? `blur(${blur}px)` : undefined, opacity: o, ...style}}>{children}</div>
);

export const Eyebrow: React.FC<{children: React.ReactNode; y: number; c?: string}> = ({children, y, c = C.text2}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: S, fontWeight: 600, fontSize: 30, letterSpacing: '0.32em', textTransform: 'uppercase', color: c}}>{children}</div>
);
export const Title: React.FC<{children: React.ReactNode; y: number; size?: number}> = ({children, y, size = 150}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.045em', color: C.ink}}>{children}</div>
);
export const Grad: React.FC<{children: React.ReactNode; a?: string; b?: string}> = ({children, a = C.violet, b = C.mag2}) => (
  <span style={{backgroundImage: `linear-gradient(100deg, ${a}, ${b})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{children}</span>
);

export const Signal: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 26}) => (
  <>
    <Orb x={x} y={y} r={r * 5} c={C.magenta} o={0.35} />
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
      background: 'radial-gradient(circle at 35% 30%, #FFE6FF, #F08CF8 40%, #C93FD4 100%)',
      boxShadow: `0 0 ${r}px ${r / 3}px rgba(240,140,248,.85), 0 0 ${r * 4}px ${r}px rgba(222,114,232,.45)`}} />
  </>
);

export const MailRow: React.FC<{who: string; sub: string; w: number}> = ({who, sub, w}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 38px', height: '100%', width: w, boxSizing: 'border-box'}}>
    <div style={{width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(145deg,#FFD9DC,#FFB3B8)', display: 'grid', placeItems: 'center', fontFamily: D, fontWeight: 800, fontSize: 28, color: C.red, flex: 'none'}}>@</div>
    <div style={{minWidth: 0, fontFamily: S}}>
      <div style={{fontSize: 30, fontWeight: 700, color: C.ink}}>{who}</div>
      <div style={{fontSize: 26, color: C.mute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{sub}</div>
    </div>
  </div>
);

// 1 · Accroche : une cascade d'e-mails en verre, 40 non lus
const P1: React.FC = () => {
  const mails = [['Rue du Rhône 12', 'Fuite d’eau, urgent'], ['Av. de la Gare 8', 'Résiliation au 31 mars'], ['Candidat · 3,5 p.', 'Visite possible samedi ?'], ['Ch. des Vignes 4', 'Relance, toujours rien…'], ['Rue de Lausanne 3', 'Clés perdues'], ['Place du Midi 9', 'Chauffage en panne']];
  return (
    <Stage warm>
      {mails.map(([w, s], i) => {
        const k = i - 2;
        const blur = Math.abs(k) > 1 ? 6 + Math.abs(k) * 3 : 0;
        return (
          <Glass key={i} x={540 + k * 18} y={960 + k * 150} w={820} h={128} r={36} blur={blur} o={1 - Math.abs(k) * 0.12}
            t={`perspective(1800px) rotateX(38deg) rotateZ(-8deg) translateZ(${-Math.abs(k) * 60}px)`}>
            <MailRow who={w} sub={s} w={820} />
          </Glass>
        );
      })}
      <div style={{position: 'absolute', left: 810, top: 700, width: 150, height: 150, borderRadius: '50%', display: 'grid', placeItems: 'center',
        background: 'radial-gradient(circle at 35% 30%, #FF8A90, #F0444C 60%, #C8222B)', boxShadow: '0 0 60px rgba(240,68,76,.55), inset 0 2px 0 rgba(255,255,255,.6)',
        fontFamily: D, fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: '-0.04em'}}>40</div>
      <Eyebrow y={250}>Lundi · 08 h 00</Eyebrow>
      <Title y={320}>Quarante<br /><Grad a="#F0444C" b="#C93FD4">e-mails.</Grad></Title>
      <Eyebrow y={1690} c={C.mute}>Régies immobilières</Eyebrow>
    </Stage>
  );
};

// 2 · L'assistant : le signal magenta aspire et range les demandes en trois colonnes
const Col: React.FC<{x: number; title: string; n: string; c: string; items: string[]; blur?: number; rot: number}> = ({x, title, n, c, items, blur = 0, rot}) => (
  <Glass x={x} y={1080} w={300} h={560} r={40} blur={blur} t={`perspective(1600px) rotateY(${rot}deg)`}>
    <div style={{padding: 30, fontFamily: S}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: c}}>{title}</div>
        <div style={{fontFamily: D, fontWeight: 800, fontSize: 34, color: C.ink}}>{n}</div>
      </div>
      {items.map((t) => (
        <div key={t} style={{marginTop: 22, padding: '22px 20px', borderRadius: 22, background: 'rgba(255,255,255,.72)', boxShadow: '0 10px 20px -12px rgba(45,25,110,.3)', display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 30, height: 30, borderRadius: '50%', background: C.green, display: 'grid', placeItems: 'center', flex: 'none'}}>
            <svg width="17" height="17" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{fontSize: 24, fontWeight: 600, color: C.ink, lineHeight: 1.2}}>{t}</div>
        </div>
      ))}
    </div>
  </Glass>
);
const P2: React.FC = () => (
  <Stage>
    <Title y={250} size={128}>Lu. Trié.<br /><Grad>Classé.</Grad></Title>
    <Eyebrow y={560} c={C.violet}>Assistant ELZAK · CRM</Eyebrow>
    <Col x={210} rot={22} title="Urgent" n="3" c={C.red} items={['Fuite d’eau', 'Chauffage']} blur={1.5} />
    <Col x={540} rot={0} title="Visites" n="12" c={C.violet} items={['3,5 p. · Sion', '4,5 p. · Sierre', 'Studio · Martigny']} />
    <Col x={870} rot={-22} title="Baux" n="5" c={C.mag2} items={['Résiliation', 'Avenant']} blur={1.5} />
    {[[300, 760], [470, 700], [700, 730], [860, 690]].map(([x, y], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: 6, height: 90, borderRadius: 3, transform: `rotate(${(540 - x) / 8}deg)`,
        background: 'linear-gradient(180deg, rgba(240,140,248,0), rgba(240,140,248,.9))', filter: 'blur(1px)'}} />
    ))}
    <Signal x={540} y={680} r={30} />
    <Glass x={940} y={1640} w={260} h={120} r={30} blur={14} o={0.7} t="rotate(12deg)" />
  </Stage>
);

// 3 · La validation humaine
export const Cursor: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg style={{position: 'absolute', left: x, top: y, filter: 'drop-shadow(0 14px 18px rgba(20,10,60,.35))'}} width="84" height="110" viewBox="0 0 24 32">
    <path d="M2 2v24l6.5-6.2 4.2 9.6 4-1.8-4.1-9.3H21L2 2z" fill="#0B0A12" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const P3: React.FC = () => (
  <Stage>
    <Glass x={170} y={560} w={420} h={260} r={40} blur={16} o={0.6} t="rotate(-10deg)" />
    <Glass x={540} y={900} w={860} r={52} t="perspective(1800px) rotateX(10deg) rotateY(-8deg)">
      <div style={{padding: 50, fontFamily: S}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 16, height: 16, borderRadius: '50%', background: C.magenta, boxShadow: `0 0 18px ${C.magenta}`}} />
          <div style={{fontSize: 24, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: C.mag2}}>Réponse préparée</div>
        </div>
        <div style={{fontFamily: D, fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em', margin: '18px 0 20px', color: C.ink}}>Fuite d’eau · Rue du Rhône 12</div>
        <div style={{fontSize: 31, lineHeight: 1.5, color: C.text2}}>Bonjour Madame Rey, un sanitaire passera demain entre 8 h et 10 h. Nous vous confirmons le rendez-vous par SMS.</div>
        <div style={{display: 'flex', gap: 20, marginTop: 40}}>
          <div style={{flex: 1, textAlign: 'center', padding: '26px 0', borderRadius: 999, background: 'rgba(255,255,255,.6)', border: '1.5px solid rgba(255,255,255,.9)', fontWeight: 600, fontSize: 32, color: C.text2}}>Modifier</div>
          <div style={{flex: 1.5, position: 'relative', textAlign: 'center', padding: '26px 0', borderRadius: 999, background: `linear-gradient(100deg, ${C.violet}, ${C.mag2})`, color: '#fff',
            fontWeight: 700, fontSize: 34, boxShadow: '0 24px 40px -14px rgba(201,63,212,.7), inset 0 1.5px 0 rgba(255,255,255,.5)'}}>Approuver
            <div style={{position: 'absolute', left: '62%', top: '58%', width: 150, height: 150, marginLeft: -75, marginTop: -75, borderRadius: '50%', border: '3px solid rgba(255,255,255,.75)', boxShadow: '0 0 30px rgba(255,255,255,.5)'}} />
          </div>
        </div>
      </div>
    </Glass>
    <Cursor x={735} y={1068} />
    <Title y={1350} size={140}>Vous<br /><Grad>validez.</Grad></Title>
    <Eyebrow y={1660} c={C.mute}>Rien ne part sans vous</Eyebrow>
  </Stage>
);

// 4 · Fin de marque : la mascotte sur un socle de verre, lumière et reflet
const P4: React.FC = () => (
  <Stage>
    <Orb x={540} y={800} r={330} c="#A99BFF" o={0.55} />
    <div style={{position: 'absolute', left: 540, top: 1040, width: 620, height: 120, transform: 'translate(-50%,-50%) perspective(900px) rotateX(70deg)', borderRadius: '50%', ...glass(0.45)}} />
    <div style={{position: 'absolute', left: 540, top: 800, transform: 'translate(-50%,-50%)', filter: 'drop-shadow(0 40px 40px rgba(30,20,90,.35))'}}>
      <Img src={staticFile('elzak/logo/elzak-mascot.svg')} style={{width: 380, height: 428}} />
    </div>
    <div style={{position: 'absolute', left: 540, top: 1150, transform: 'translate(-50%,0) scaleY(-1)', opacity: 0.12, filter: 'blur(4px)',
      WebkitMaskImage: 'linear-gradient(to top, #000, transparent 50%)', maskImage: 'linear-gradient(to top, #000, transparent 50%)'}}>
      <Img src={staticFile('elzak/logo/elzak-mascot.svg')} style={{width: 380, height: 428}} />
    </div>
    <Title y={1210} size={190}><Grad a={C.ink} b="#3B2E9E">ELZAK</Grad></Title>
    <Eyebrow y={1420}>L’IA au service des régies romandes</Eyebrow>
    <Glass x={540} y={1600} w={560} h={130} r={999}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 26, fontFamily: D}}>
        <span style={{fontWeight: 800, fontSize: 44, color: C.violet}}>elzak.ch</span>
        <span style={{width: 2, height: 46, background: 'rgba(11,10,18,.15)'}} />
        <span style={{fontWeight: 700, fontSize: 38, color: C.ink}}>Devis gratuit</span>
      </div>
    </Glass>
  </Stage>
);

const FR = [P1, P2, P3, P4];
export const Premium: React.FC<{n: number}> = ({n}) => {
  const F = FR[n] ?? P1;
  return <F />;
};

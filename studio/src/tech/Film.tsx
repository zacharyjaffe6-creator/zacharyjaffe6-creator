// ELZAK · « Encore ce tableur » — reprise des animations de la référence (téléphone, avalanche de notifications,
// fond clair à cercles, fond violet + orbe, carte de verre, grand texte final), adaptée au texte B.
// Les temps (en secondes) viennent de la transcription mot à mot de work/tech/voix/B_soupir_coupe.mp3.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, INOUT, color} from '../elzak2/fx';

export const FPS = 30;
export const TOTAL = 30 * FPS;
export const T = (s: number) => Math.round(s * FPS);
/** progression 0→1 entre deux instants en secondes */
export const p = (f: number, a: number, d: number, e = OUT) => P(f, T(a), Math.max(1, T(d)), e);
export const entre = (f: number, a: number, b: number) => f >= T(a) && f < T(b);

export const VIOLET = color.accent; // #5B4BF0
export const BLEU = '#4468DE';
const LAV = '#9C92FF';
export const SANS = 'Inter, sans-serif';

// ---------------------------------------------------------------- texte
/** mot qui arrive flou → net, en montant légèrement */
export const Mot: React.FC<{t: number; children: React.ReactNode; col?: string; style?: React.CSSProperties; d?: number; dy?: number}> = ({t, children, col, style, d = 0.28, dy = 26}) => {
  const f = useCurrentFrame();
  const k = p(f, t, d);
  return (
    <span style={{display: 'inline-block', opacity: k, filter: `blur(${(1 - k) * 14}px)`, transform: `translateY(${(1 - k) * dy}px) scale(${L(0.92, 1, k)})`, color: col, ...style}}>
      {children}
    </span>
  );
};

/** lettres révélées de gauche à droite, chacune floue → nette */
export const Lettres: React.FC<{t: number; txt: string; d?: number; col?: string | ((i: number, n: number) => string); pas?: number}> = ({t, txt, d = 0.3, col, pas = 0.03}) => {
  const f = useCurrentFrame();
  return (
    <>
      {txt.split('').map((c, i) => {
        const k = p(f, t + i * pas, d);
        return (
          <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: `blur(${(1 - k) * 10}px)`, transform: `translateX(${(1 - k) * 18}px)`, color: typeof col === 'function' ? col(i, txt.length) : col}}>
            {c}
          </span>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- téléphone
export const PW = 500;
export const PH = 1040;

export const Tableur: React.FC = () => {
  const lignes = [
    ['M. Keller', '4.1', "1'850", 'Payé'], ['Mme Girard', '2.3', "1'420", 'À relancer'], ['M. Roux', '5.2', "2'100", 'Payé'],
    ['M. Keller', '4.1', "1'850", 'Payé'], ['Mme Blanc', '1.4', "1'290", 'En attente'], ['M. Weber', '3.2', "1'980", 'À relancer'],
    ['Mme Morel', '6.1', "2'350", 'Payé'], ['M. Huber', '2.1', "1'380", 'Payé'], ['Mme Girard', '2.3', "1'420", 'À relancer'],
    ['M. Graf', '5.4', "2'050", 'En attente'], ['Mme Perrin', '1.2', "1'190", 'Payé'], ['M. Schmid', '3.3', "1'760", 'À relancer'],
    ['M. Keller', '4.1', "1'850", 'Payé'], ['Mme Fontaine', '6.3', "2'420", 'Payé'], ['M. Lambert', '2.4', "1'510", 'En attente'],
  ];
  const doublon = (n: string) => n === 'M. Keller' || n === 'Mme Girard';
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS, color: '#222'}}>
      <div style={{height: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 34px 8px', fontWeight: 600, fontSize: 19}}>
        <span>9:41</span><span style={{letterSpacing: 2}}>●●● ▮</span>
      </div>
      <div style={{background: '#1F7A46', color: '#fff', padding: '16px 22px 14px', fontWeight: 600, fontSize: 18}}>
        Locataires_2026_FINAL_v3.xlsx
        <div style={{fontWeight: 400, opacity: 0.75, fontSize: 14, marginTop: 4}}>Modifié par 3 personnes</div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '30px 1.5fr .6fr .9fr 1.1fr', fontSize: 14}}>
        {['', 'Locataire', 'Appt', 'Loyer', 'Statut'].map((h, i) => (
          <div key={i} style={{background: '#F2F2F2', borderBottom: '1px solid #ddd', borderRight: '1px solid #e4e4e4', padding: '9px 7px', color: '#666', fontWeight: 600}}>{h}</div>
        ))}
        {lignes.map((l, r) => (
          <React.Fragment key={r}>
            <div style={{background: '#F2F2F2', borderBottom: '1px solid #e4e4e4', padding: '12px 4px', color: '#999', textAlign: 'center'}}>{r + 2}</div>
            {l.map((c, i) => (
              <div key={i} style={{borderBottom: '1px solid #e8e8e8', borderRight: '1px solid #eee', padding: '12px 7px', whiteSpace: 'nowrap', overflow: 'hidden',
                background: i === 3 && c === 'À relancer' ? '#FDE3E1' : doublon(l[0]) ? '#FFF4C2' : '#fff', color: i === 3 && c === 'À relancer' ? '#B3261E' : '#222'}}>{c}</div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const Telephone: React.FC<{rx: number; ry?: number; rz?: number; s?: number; x?: number; y?: number; flou?: number; ombre?: number}> = ({rx, ry = 0, rz = 0, s = 1, x = 0, y = 0, flou = 0, ombre = 1}) => {
  const couches = 16;
  return (
    <>
      {/* ombre portée douce, posée sous l'appareil */}
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW * 1.05 * s, height: PH * 0.5 * s, marginLeft: (-PW * 1.05 * s) / 2,
        transform: `translate(${x + 30 * s}px, ${y + PH * 0.36 * s}px) rotate(${rz}deg)`, borderRadius: '50%', background: 'rgba(20,20,35,0.55)',
        filter: `blur(${50 * s + flou}px)`, opacity: ombre * clamp(rx / 40, 0.35, 1)}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW, height: PH, marginLeft: -PW / 2, marginTop: -PH / 2,
        transform: `translate(${x}px, ${y}px) perspective(1300px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`,
        transformStyle: 'preserve-3d', filter: flou > 0.3 ? `blur(${flou}px)` : undefined}}>
        {/* épaisseur : tranches successives, titane clair sur le bord */}
        {Array.from({length: couches}).map((_, i) => (
          <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 86, transform: `translateZ(${-(i + 1) * 2.2}px)`,
            background: i < 2 ? '#B9BAC0' : i < couches - 2 ? `linear-gradient(90deg, #3A3B40, #8E8F95 ${30 + i}%, #2B2C30)` : '#1C1C20'}} />
        ))}
        <div style={{position: 'absolute', inset: 0, borderRadius: 86, padding: 7,
          background: 'linear-gradient(145deg, #D9DADF 0%, #6E6F75 18%, #2E2F33 50%, #85868C 82%, #C8C9CE 100%)',
          boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.5)'}}>
          <div style={{position: 'absolute', inset: 7, borderRadius: 80, background: '#050506', padding: 13}}>
            <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 68, overflow: 'hidden'}}>
              <Tableur />
              {/* reflet de verre */}
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,.12) 100%)'}} />
              <div style={{position: 'absolute', left: '50%', top: 16, width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: '#000'}} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- notifications
export type N = {nom: string; msg: string; h: string; lueur: string; badge?: string};
export const MAILS: N[] = [
  {nom: 'Locataire · Appt 3.2', msg: "Fuite sous l'évier, quelqu'un peut passer ?", h: '08:12', lueur: '#36D57A', badge: '2'},
  {nom: 'M. Keller', msg: 'Re: Re: Décompte de charges', h: '08:15', lueur: '#F5C542', badge: '3'},
  {nom: 'Gérance', msg: 'Quelle version du tableur est la bonne ?', h: '08:21', lueur: '#FF5A5F', badge: '1'},
  {nom: 'Propriétaire · Lot 12', msg: "Pouvez-vous m'envoyer l'état locatif ?", h: '08:26', lueur: '#36D57A', badge: '2'},
  {nom: 'Concierge', msg: "Clés de l'appt 5.1 récupérées", h: '08:30', lueur: '#36D57A'},
  {nom: 'Mme Girard', msg: "Changement d'IBAN pour le loyer", h: '08:34', lueur: '#F5C542', badge: '4'},
  {nom: 'Locataire · Appt 1.4', msg: 'Résiliation : date de sortie ?', h: '08:41', lueur: '#36D57A', badge: '1'},
  {nom: 'Comptabilité', msg: 'Il manque 3 loyers dans le fichier', h: '08:47', lueur: '#FF5A5F', badge: '2'},
];
const initiales = (n: string) => n.replace(/^(M\.|Mme)\s/, '').split(/[\s·]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const teinte = (n: string) => ['#7C8CFF', '#F59E6B', '#5CC8A8', '#C38BFF', '#FF8FA3', '#6BB6F5'][n.length % 6];

export const Notif: React.FC<{n: N; w?: number}> = ({n, w = 620}) => (
  <div style={{width: w, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 30, background: 'rgba(255,255,255,0.9)',
    border: `2px solid ${n.lueur}AA`, boxShadow: `0 0 34px ${n.lueur}66, 0 18px 40px rgba(0,0,0,.12)`, fontFamily: SANS}}>
    <div style={{width: 64, height: 64, borderRadius: 32, flex: 'none', background: `linear-gradient(150deg, ${teinte(n.nom)}, #2A2F45)`, color: '#fff',
      display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 24}}>{initiales(n.nom)}</div>
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 24, color: '#111'}}>
        <span>{n.nom}</span><span style={{fontWeight: 600, fontSize: 20, color: n.lueur === '#FF5A5F' ? '#E0383E' : '#2BB673'}}>{n.h}</span>
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 4, fontSize: 21, color: '#777', whiteSpace: 'nowrap'}}>
        <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{n.msg}</span>
        {n.badge && <span style={{flex: 'none', minWidth: 30, height: 30, borderRadius: 15, background: n.lueur, color: '#fff', fontSize: 18, fontWeight: 700, display: 'grid', placeItems: 'center'}}>{n.badge}</span>}
      </div>
    </div>
  </div>
);

/** fiche identique recopiée dans trois outils */
export const Fiche: React.FC<{outil: string; teinteBarre: string}> = ({outil, teinteBarre}) => (
  <div style={{width: 560, borderRadius: 30, overflow: 'hidden', background: 'rgba(255,255,255,0.93)', boxShadow: '0 24px 60px rgba(0,0,0,.16), 0 0 0 2px rgba(255,255,255,.9)', fontFamily: SANS}}>
    <div style={{background: teinteBarre, color: '#fff', padding: '14px 24px', fontWeight: 600, fontSize: 22, display: 'flex', gap: 10, alignItems: 'center'}}>
      <span style={{opacity: 0.6, letterSpacing: 3}}>●●●</span>{outil}
    </div>
    <div style={{padding: '20px 26px', display: 'grid', gridTemplateColumns: '150px 1fr', rowGap: 12, fontSize: 23}}>
      {[['Locataire', 'M. Keller'], ['Appartement', '4.1'], ['Loyer', "CHF 1'850"], ['Bail', '01.04.2026']].map(([k, v]) => (
        <React.Fragment key={k}><span style={{color: '#999'}}>{k}</span><span style={{fontWeight: 600, color: '#1a1a1a'}}>{v}</span></React.Fragment>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- décors
export const FondBlanc: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 40%, #FFFFFF 0%, #F2F2F5 100%)'}} />;

export const FondClair: React.FC<{t0: number}> = ({t0}) => {
  const f = useCurrentFrame();
  const r = (f - T(t0)) * 0.12;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(80% 60% at 40% 55%, #FFFFFF 0%, #E9F2FB 55%, #D8E7F7 100%)'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.95) 2.4px, transparent 3px)', backgroundSize: '96px 96px', backgroundPosition: '12px 30px', opacity: 0.9}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`rotate(${r} 380 1060)`}>
          {[220, 360, 520, 700, 900, 1120].map((R, i) => (
            <circle key={i} cx={380} cy={1060} r={R} fill="none" stroke="#FFFFFF" strokeWidth={i % 2 ? 2 : 3} strokeDasharray={i === 2 ? '900 300' : undefined} opacity={0.85 - i * 0.1} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const FondViolet: React.FC = () => {
  const f = useCurrentFrame();
  const a = f * 0.012;
  return (
    <AbsoluteFill style={{background: '#07031A'}}>
      <AbsoluteFill style={{background: `radial-gradient(40% 30% at ${50 + Math.sin(a) * 18}% ${30 + Math.cos(a * 0.8) * 8}%, #2A0F6E88 0%, transparent 70%),
        radial-gradient(45% 35% at ${30 + Math.cos(a * 0.7) * 15}% ${72 + Math.sin(a) * 6}%, #1B0A5A99 0%, transparent 70%),
        radial-gradient(35% 25% at ${78 + Math.sin(a * 1.3) * 8}% ${55}%, #3A147055 0%, transparent 70%)`}} />
    </AbsoluteFill>
  );
};

export const Orbe: React.FC<{x: number; y: number; r: number; pulse?: number; anneau?: number}> = ({x, y, r, pulse = 0, anneau = 1}) => {
  const f = useCurrentFrame();
  const rot = f * 3;
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
      <div style={{position: 'absolute', inset: -r * 1.55, borderRadius: '50%', border: `${Math.max(1, r * 0.03)}px solid rgba(108,92,255,${0.35 * anneau})`,
        boxShadow: `0 0 ${r * 0.6}px rgba(91,75,240,${0.35 * anneau}), inset 0 0 ${r * 0.6}px rgba(91,75,240,${0.25 * anneau})`}} />
      <div style={{position: 'absolute', inset: -r * 0.35, borderRadius: '50%', border: `${Math.max(1, r * 0.04)}px solid rgba(91,75,240,${0.55 * anneau})`, boxShadow: `0 0 ${r * 0.4}px rgba(91,75,240,.5)`}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%',
        background: `radial-gradient(circle at 38% 32%, #FFFFFF 0%, #BFD2FF 7%, #4E7BFF 26%, #2347E0 48%, #16279B 72%, #0B1260 100%)`,
        boxShadow: `0 0 ${r * (0.9 + pulse)}px rgba(60,110,255,.95), 0 0 ${r * (2.2 + pulse * 2)}px rgba(91,75,240,.75)`}} />
      <div style={{position: 'absolute', inset: r * 0.12, borderRadius: '50%', transform: `rotate(${rot}deg)`,
        background: 'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,.55) 40deg, transparent 90deg, transparent 200deg, rgba(140,180,255,.45) 250deg, transparent 300deg)', filter: `blur(${r * 0.08}px)`, mixBlendMode: 'screen'}} />
    </div>
  );
};

export const Onde: React.FC<{t0: number; y: number}> = ({t0, y}) => {
  const f = useCurrentFrame();
  const k = p(f, t0, 0.4);
  return (
    <div style={{position: 'absolute', left: 140, right: 140, top: y, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: k}}>
      {Array.from({length: 64}).map((_, i) => {
        const centre = 1 - Math.abs(i - 32) / 32;
        const a = (Math.sin(f * 0.55 + i * 1.7) * 0.5 + 0.5) * (Math.sin(f * 0.21 + i * 0.6) * 0.5 + 0.5);
        const h = 4 + a * 60 * centre * centre * k;
        return <div key={i} style={{width: 4, height: h, borderRadius: 2, background: `rgba(205,200,255,${0.35 + centre * 0.6})`}} />;
      })}
    </div>
  );
};

export const Icone: React.FC<{d: string}> = ({d}) => (
  <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
export const ICONES = {
  fidu: 'M4 20V9l8-5 8 5v11M9 20v-6h6v6M4 20h16',
  regie: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5',
  garage: 'M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v1M17 19v1',
  artisan: 'M14 4l6 6-3 3-6-6zM11 7l-7 7 3 3 7-7',
};

// ---------------------------------------------------------------- film
export const TechFilm: React.FC<{musique?: boolean}> = ({musique = false}) => {
  const f = useCurrentFrame();
  const sec = f / FPS;

  // ----- 0 – 6.1 s : téléphone + titre -----
  const scene1 = () => {
    // 0 – 0.55 : très gros plan sur l'écran qui recule ; puis téléphone couché qui se redresse
    const gros = f < T(0.55);
    const leve = p(f, 0.55, 1.9, INOUT);
    const face = p(f, 2.42, 1.3, INOUT);
    const rx = gros ? 8 : L(58, 16, leve) - 16 * face;
    const rz = gros ? 0 : L(-6, 0, leve);
    const s = gros ? L(3.4, 2.2, p(f, 0, 0.55)) : L(1.12, 1.2, leve) + 0.14 * face + 0.05 * p(f, 4.6, 1.5);
    const y = gros ? 520 : L(300, 230, leve) + L(0, 40, face);
    const recopie = p(f, 6.1, 0.5);
    const flou = 22 * recopie;
    const titre1 = p(f, 0.9, 0.2) * (1 - p(f, 3.6, 0.25));
    const titre2 = p(f, 4.65, 0.2) * (1 - p(f, 6.0, 0.2));
    return (
      <>
        <FondBlanc />
        <AbsoluteFill style={{opacity: gros ? p(f, 0.05, 0.2) : 1}}>
          <Telephone rx={rx} rz={rz} s={s} y={y} flou={flou} />
        </AbsoluteFill>
        {/* titre posé au-dessus de l'appareil, avec son reflet couché */}
        {titre1 > 0 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: L(470, 300, face), textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -4, color: '#0A0A10', opacity: titre1,
            transform: `perspective(1400px) rotateX(${L(18, 4, leve)}deg)`}}>
            <Mot t={1.08}>Encore</Mot> <Mot t={1.36}>ce</Mot> <Mot t={1.6} col={VIOLET}>tableur.</Mot>
            <div style={{position: 'absolute', left: 0, right: 0, top: 96, transform: 'scaleY(-0.35) skewX(-20deg)', transformOrigin: 'top', filter: 'blur(9px)', opacity: 0.18 * p(f, 1.6, 0.4)}}>
              Encore ce tableur.
            </div>
          </div>
        )}
        {titre2 > 0 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -3.5, color: '#0A0A10', opacity: titre2, lineHeight: 1.05}}>
            <Mot t={4.72}>Logiciel</Mot> <Mot t={5.18}>de</Mot> <Mot t={5.38} col={VIOLET}>gestion ?</Mot>
          </div>
        )}
        {/* premières notifications autour de l'appareil (entreprises…) */}
        {[{t: 3.1, x: 610, y: 760, n: 0, r: -4}, {t: 3.7, x: 40, y: 1080, n: 2, r: 3}, {t: 4.2, x: 560, y: 1350, n: 5, r: -2}].map((c, i) => {
          const k = p(f, c.t, 0.35);
          const sortie = p(f, 6.0, 0.3);
          return (
            <div key={i} style={{position: 'absolute', left: c.x, top: c.y, opacity: k * (1 - sortie), transform: `translateX(${(1 - k) * (c.x > 400 ? 160 : -160)}px) rotate(${c.r}deg) scale(${0.78 * L(0.9, 1, k)})`, transformOrigin: 'left center', filter: `blur(${(1 - k) * 10}px)`}}>
              <Notif n={MAILS[c.n]} w={560} />
            </div>
          );
        })}
      </>
    );
  };

  // ----- 6.1 – 10.85 s : la même fiche ×3, puis avalanche d'e-mails -----
  const scene2 = () => {
    const fiches = [
      {t: 6.38, outil: 'Tableur', c: '#1F7A46', x: 70, y: 470, r: -5},
      {t: 7.18, outil: 'Messagerie', c: '#2F6BE0', x: 430, y: 820, r: 4},
      {t: 8.14, outil: 'Dossier papier scanné', c: '#5A5F6B', x: 110, y: 1170, r: -3},
    ];
    const av = p(f, 9.3, 1.3, INOUT);
    const fin = p(f, 10.55, 0.3);
    return (
      <>
        <FondBlanc />
        <AbsoluteFill style={{filter: `blur(${L(22, 34, av)}px)`, opacity: 0.85}}>
          <Telephone rx={0} s={1.15} y={130} ombre={0.6} />
        </AbsoluteFill>
        {fiches.map((c, i) => {
          const k = p(f, c.t, 0.4);
          const recul = av;
          return (
            <div key={i} style={{position: 'absolute', left: c.x, top: c.y, opacity: k * (1 - recul * 0.85), filter: `blur(${(1 - k) * 16 + recul * 14}px)`,
              transform: `translateY(${(1 - k) * 120}px) rotate(${c.r * (1 - k * 0.5)}deg) scale(${L(1.25, 1, k) * L(1, 0.7, recul)})`}}>
              <Fiche outil={c.outil} teinteBarre={c.c} />
            </div>
          );
        })}
        {/* compteur ×3 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 96, letterSpacing: -3.5, color: '#0A0A10', opacity: 1 - av}}>
          <Mot t={7.86}>à</Mot> <Mot t={8.14} col={VIOLET}>trois</Mot> <Mot t={8.46}>endroits.</Mot>
        </div>
        {/* avalanche */}
        {Array.from({length: 26}).map((_, i) => {
          const t0 = 9.3 + i * 0.045;
          const k = p(f, t0, 0.45);
          if (k <= 0) return null;
          const x = random(`x${i}`) * 820 - 60;
          const y = random(`y${i}`) * 1700 + 60;
          const z = 0.45 + random(`z${i}`) * 0.55;
          const sx = (x - 400) * (1 - k) * 0.6;
          const sy = (y - 960) * (1 - k) * 0.6;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, opacity: k * (1 - fin), transform: `translate(${-sx}px, ${-sy}px) scale(${z * L(0.3, 1, k)})`, transformOrigin: 'left top',
              filter: `blur(${(1 - k) * 12 + (z < 0.6 ? 2.5 : 0) + fin * 14}px)`}}>
              <Notif n={MAILS[i % MAILS.length]} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center', opacity: p(f, 9.5, 0.2) * (1 - fin)}}>
          <div style={{padding: '16px 40px', borderRadius: 26, background: 'rgba(255,255,255,.92)', boxShadow: '0 20px 60px rgba(0,0,0,.18)', fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: -3, color: '#0A0A10',
            transform: `scale(${1 + 0.06 * (1 - p(f, 10.0, 0.25))* (sec > 10 ? 1 : 0)})`}}>
            <Mot t={9.54}>Trié</Mot> <Mot t={10.22}>à</Mot> <Mot t={10.4} col={VIOLET}>la main ?</Mot>
          </div>
        </div>
        {/* poussière de transition */}
        {Array.from({length: 40}).map((_, i) => {
          const k = p(f, 10.45 + random(`d${i}`) * 0.2, 0.4);
          if (k <= 0 || k >= 1) return null;
          return <div key={i} style={{position: 'absolute', left: random(`dx${i}`) * 1080, top: random(`dy${i}`) * 1920, width: 14, height: 14, borderRadius: 7, background: '#5a4a44', opacity: 0.6 * (1 - k), filter: 'blur(3px)', transform: `scale(${L(0.4, 1.6, k)})`}} />;
        })}
      </>
    );
  };

  // ----- 10.85 – 14.3 s : fond clair, « ça ralentit tout le monde » -----
  const scene3 = () => {
    const a = p(f, 10.85, 0.3);
    const l1 = 1 - p(f, 12.05, 0.2);
    const sweep = p(f, 13.55, 0.6, INOUT);
    const ralenti = sec > 12.84 ? 1 : 0;
    return (
      <AbsoluteFill style={{opacity: a}}>
        <FondClair t0={10.85} />
        {l1 > 0 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 92, letterSpacing: -3, color: '#0A0A10', opacity: l1}}>
            <Lettres t={11.05} txt="Ça fonctionne…" pas={0.035} />
          </div>
        )}
        {sec >= 12.1 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: SANS, letterSpacing: -3, color: '#0A0A10'}}>
            <div style={{fontWeight: 500, fontSize: 62, color: '#4A4A58'}}><Lettres t={12.16} txt="jusqu'au jour où" pas={0.025} /></div>
            <div style={{fontWeight: 800, fontSize: 118, lineHeight: 1.08, marginTop: 18, letterSpacing: -5}}>
              <Lettres t={12.84} txt="ça ralentit" pas={0.05 + 0.02 * ralenti} d={0.45} />
            </div>
            <div style={{fontWeight: 800, fontSize: 118, lineHeight: 1.08, letterSpacing: -5}}>
              <Lettres t={13.52} txt="tout le monde." pas={0.03} col={(i, n) => (sweep * (n + 4) - 4 > i ? (sweep * (n + 4) - 2 > i ? VIOLET : BLEU) : '#0A0A10')} />
            </div>
          </div>
        )}
      </AbsoluteFill>
    );
  };

  // ----- 14.3 – 22.0 s : violet, orbe, « sur mesure », métiers -----
  const scene4 = () => {
    const nait = p(f, 14.3, 0.7, OUT);
    const coup = sec >= 16.5 ? 1 - p(f, 16.5, 0.5) : 0;
    const versBas = p(f, 17.2, 0.6, INOUT);
    const disparait = p(f, 19.8, 0.4);
    const ox = L(540, 760, versBas);
    const oy = L(1020, 1060, versBas);
    const r = L(6, 95, nait) * L(1, 0.7, versBas) * (1 + coup * 0.25) * (1 - disparait);
    const titre = p(f, 14.3, 0.2) * (1 - p(f, 17.1, 0.25));
    const souligne = p(f, 16.4, 0.6, INOUT);
    const pill = p(f, 17.35, 0.3) * (1 - p(f, 18.45, 0.15));
    const glow = p(f, 18.6, 0.5);
    const glowOut = p(f, 19.85, 0.2);
    const carte = p(f, 19.9, 0.55, INOUT);
    const flash = sec >= 16.5 ? 0.35 * (1 - p(f, 16.5, 0.35)) : 0;
    return (
      <>
        <FondViolet />
        {sec < 17.4 && <Onde t0={14.5} y={300} />}
        {r > 1 && <Orbe x={ox} y={oy} r={r} pulse={coup} anneau={nait} />}
        <AbsoluteFill style={{background: `radial-gradient(circle at ${ox}px ${oy}px, rgba(110,130,255,${flash}) 0%, transparent 55%)`}} />
        {titre > 0 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: SANS, color: '#fff', opacity: titre}}>
            <div style={{fontWeight: 400, fontSize: 60, letterSpacing: -1.5, color: '#D8D4FF'}}>
              <Mot t={14.34}>À Sion,</Mot> <Mot t={15.0} style={{fontWeight: 700}}>Elzak</Mot> <Mot t={15.34}>développe</Mot>
            </div>
            <div style={{fontSize: 96, letterSpacing: -3.5, marginTop: 10, display: 'inline-block', position: 'relative'}}>
              <Mot t={15.76} style={{fontWeight: 300}}>des outils</Mot>{' '}
              <Mot t={16.34} style={{fontWeight: 800, backgroundImage: `linear-gradient(180deg, #B9B2FF, ${VIOLET})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', textShadow: 'none'}}>sur mesure</Mot>
              <div style={{position: 'absolute', left: 0, bottom: -18, height: 3, width: `${souligne * 100}%`, backgroundImage: 'linear-gradient(90deg, rgba(185,178,255,.9) 50%, transparent 50%)', backgroundSize: '12px 3px'}} />
            </div>
          </div>
        )}
        {pill > 0 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: pill, filter: `blur(${(1 - pill) * 10}px)`}}>
            <div style={{fontFamily: SANS, fontSize: 30, color: '#9A96B8', marginBottom: 12, alignSelf: 'center'}}>pour les</div>
            <div style={{padding: '18px 54px', borderRadius: 30, background: 'rgba(255,255,255,.12)', border: '1.5px solid rgba(255,255,255,.18)', boxShadow: '0 20px 60px rgba(0,0,0,.4)', backdropFilter: 'blur(14px)',
              fontFamily: SANS, fontWeight: 300, fontSize: 100, letterSpacing: -3, color: '#fff'}}>
              <Lettres t={17.44} txt="Fiduciaires" pas={0.03} />
            </div>
          </div>
        )}
        {glow > 0 && glowOut < 1 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -4, lineHeight: 1.02,
            opacity: 1 - glowOut, filter: `blur(${glowOut * 12}px)`,
            color: '#fff', textShadow: `0 0 ${L(60, 18, glow)}px rgba(120,150,255,${L(1, 0.55, glow)}), 0 0 ${L(120, 40, glow)}px rgba(91,75,240,.8)`}}>
            <Lettres t={18.6} txt="Régies" pas={0.03} /><br />
            <Lettres t={18.95} txt="immobilières" pas={0.03} />
          </div>
        )}
        {carte > 0 && (() => {
          const items: [string, string, number][] = [['Fiduciaires', ICONES.fidu, 19.95], ['Régies immobilières', ICONES.regie, 20.05], ['Garages', ICONES.garage, 20.16], ['Artisans', ICONES.artisan, 21.2]];
          const W = L(80, 640, carte);
          const H = L(560, 600, carte);
          return (
            <div style={{position: 'absolute', left: 540 - W / 2 + L(140, 0, carte), top: 960 - H / 2, width: W, height: H, borderRadius: 54, border: '2px solid rgba(255,255,255,.55)',
              background: `rgba(160,150,230,${0.14 * carte})`, backdropFilter: 'blur(18px)', boxShadow: '0 40px 90px rgba(0,0,0,.45), inset 0 0 40px rgba(255,255,255,.08)', overflow: 'hidden'}}>
              <div style={{margin: 16, height: 110, borderRadius: 40, background: 'linear-gradient(180deg, #8C95E8, #5361C4)', opacity: p(f, 20.2, 0.3), display: 'flex', alignItems: 'center', padding: '0 34px',
                fontFamily: SANS, fontWeight: 600, fontSize: 50, color: '#fff', letterSpacing: -1}}>Sur mesure</div>
              <div style={{padding: '18px 40px', display: 'flex', flexDirection: 'column', gap: 30}}>
                {items.map(([t, d, ti]) => {
                  const k = p(f, ti, 0.3);
                  const actif = t === 'Régies immobilières';
                  return (
                    <div key={t} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: k, transform: `translateX(${(1 - k) * 30}px)`, fontFamily: SANS, fontSize: 40, fontWeight: actif ? 700 : 500, color: actif ? '#fff' : '#E4E2F5', whiteSpace: 'nowrap'}}>
                      <Icone d={d} />{t}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </>
    );
  };

  // ----- 22.0 – 26.2 s : fond blanc, grand texte -----
  const scene5 = () => {
    const l1 = 1 - p(f, 24.9, 0.1);
    const pas = p(f, 24.95, 0.3);
    const inv = p(f, 25.08, 0.45);
    const zoom = p(f, 25.85, 0.4, [0.7, 0, 0.84, 0]);
    return (
      <AbsoluteFill style={{background: '#fff'}}>
        {l1 > 0 && (
          <div style={{position: 'absolute', left: 60, right: 60, top: 760, fontFamily: SANS, letterSpacing: -4, color: '#0A0A10', opacity: l1}}>
            <div style={{fontWeight: 500, fontSize: 64, color: '#4A4A58', letterSpacing: -2}}>
              <Mot t={22.12}>Un</Mot> <Mot t={22.28}>logiciel</Mot> <Mot t={22.74}>qui</Mot> <Mot t={23.0}>suit</Mot>
            </div>
            <div style={{fontWeight: 800, fontSize: 124, lineHeight: 1.02, marginTop: 14}}>
              <Mot t={23.24}>votre</Mot> <Mot t={23.66}>façon</Mot><br />
              <Mot t={24.0}>de</Mot> <Mot t={24.3} style={{backgroundImage: `linear-gradient(90deg, ${VIOLET}, ${BLEU})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>travailler.</Mot>
            </div>
          </div>
        )}
        {sec >= 24.95 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: -7, color: '#0A0A10',
            transform: `scale(${L(1, 9, zoom)})`, transformOrigin: '64% 50%'}}>
            <span style={{display: 'inline-block', opacity: pas, transform: `scale(${L(1.15, 1, pas)})`}}>Pas</span>{' '}
            <span style={{display: 'inline-block', color: VIOLET, opacity: inv, filter: `blur(${(1 - inv) * 24}px)`, textShadow: `0 0 ${(1 - inv) * 80}px ${BLEU}`}}>l'inverse.</span>
          </div>
        )}
      </AbsoluteFill>
    );
  };

  // ----- 26.2 – 30 s : fin -----
  const scene6 = () => {
    const k = p(f, 26.3, 0.5);
    const coup = sec >= 30 - 0.05 ? 1 : 0;
    const hue = (f - T(26.3)) * 4;
    return (
      <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'absolute', width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, rgba(91,75,240,.45), transparent 65%)`, opacity: k, filter: `hue-rotate(${Math.sin(hue / 40) * 40}deg)`}} />
        <div style={{opacity: k, transform: `scale(${L(0.85, 1, k) + coup * 0.03})`, filter: `blur(${(1 - k) * 12}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 190, height: 190, borderRadius: 48, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 0 60px rgba(91,75,240,.6)'}}>
            <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 140, height: 140}} />
          </div>
          <div style={{marginTop: 46, fontFamily: SANS, fontWeight: 800, fontSize: 96, letterSpacing: -2, color: '#fff'}}>ELZAK</div>
          <div style={{marginTop: 8, fontFamily: SANS, fontWeight: 500, fontSize: 40, color: '#B9B2FF', opacity: p(f, 26.8, 0.4)}}>elzak.ch</div>
          <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 400, fontSize: 30, letterSpacing: 6, textTransform: 'uppercase', color: '#8A86A8', opacity: p(f, 27.1, 0.4)}}>Studio numérique · Sion</div>
        </div>
      </AbsoluteFill>
    );
  };

  const SFX: [string, number, number][] = [
    ['whoosh', 0.5, 0.35], ['bulle', 3.1, 0.25], ['bulle', 3.7, 0.25], ['bulle', 4.2, 0.25], ['whoosh', 6.1, 0.3],
    ['bulle', 6.38, 0.35], ['bulle', 7.18, 0.35], ['bulle', 8.14, 0.35], ['whoosh', 9.3, 0.35], ['whoosh', 10.8, 0.35],
    ['whoosh', 14.25, 0.3], ['logo', 16.45, 0.35], ['whoosh', 17.25, 0.25], ['whoosh', 19.85, 0.3], ['whoosh', 22.0, 0.3], ['whoosh', 25.85, 0.4], ['logo', 26.3, 0.5],
  ];

  return (
    <Fonts>
      <AbsoluteFill style={{background: '#fff'}}>
        {entre(f, 0, 6.15) && scene1()}
        {entre(f, 6.1, 10.95) && scene2()}
        {entre(f, 10.85, 14.32) && scene3()}
        {entre(f, 14.3, 22.05) && scene4()}
        {entre(f, 22.0, 26.3) && scene5()}
        {entre(f, 26.25, 31) && scene6()}
      </AbsoluteFill>
      <Audio src={staticFile('tech/voix_B.mp3')} />
      {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL - fr) / 30)} />}
      {SFX.map(([n, t, v], i) => (
        <Sequence key={i} from={T(t)} durationInFrames={T(2)}>
          <Audio src={staticFile(`tech/sfx_${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </Fonts>
  );
};

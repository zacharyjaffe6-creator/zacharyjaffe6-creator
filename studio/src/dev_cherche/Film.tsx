import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Toujours à la recherche d'un développeur ? » — adaptation ELZAK de la référence (Kreatively).
// Voix : Anna P, prise 8 (copie d'écoute + 1,5 s de silence inséré après la question, pour la recherche).
// Musique : « Let Him Cook », ajoutée dans Instagram (démarrée à 0:00). La variante -Musique sert seulement au contrôle.

export const FPS = 30;
export const TOTAL = Math.round(23.6 * FPS);
const s2f = (s: number) => Math.round(s * FPS);
const SANS = 'Inter, system-ui, sans-serif';
const BLEU = '#2F6BFF';
const VIOLET = '#5B4BF0';
const ENCRE = '#0E1116';

/** progression en secondes */
const pr = (sec: number, a: number, d: number, e = OUT) => P(sec * FPS, a * FPS, d * FPS, e);
const fen = (sec: number, a: number, b: number, fi = 0.25, fo = 0.3) => clamp((sec - a) / fi) * (1 - clamp((sec - (b - fo)) / fo));

/* ───────────────────────── mots qui arrivent avec flou de mouvement ───────────────────────── */
type Arrivee = {t: number; dx?: number; dy?: number; rot?: number; sc?: number; dur?: number};
const Mot: React.FC<{
  sec: number; a: Arrivee; sortie?: number; children: React.ReactNode; style?: React.CSSProperties; sortieDx?: number; sortieDy?: number;
}> = ({sec, a, sortie, children, style, sortieDx = 0, sortieDy = -60}) => {
  const k = pr(sec, a.t, a.dur ?? 0.42);
  const vit = pr(sec, a.t, a.dur ?? 0.42) - pr(sec - 1 / FPS, a.t, a.dur ?? 0.42);
  const ks = sortie === undefined ? 0 : pr(sec, sortie, 0.32, IN);
  const flou = Math.min(26, vit * 260) + ks * 22 + (1 - clamp(k * 3)) * 10;
  const x = L(a.dx ?? 0, 0, k) + ks * sortieDx;
  const y = L(a.dy ?? 40, 0, k) + ks * sortieDy;
  return (
    <span
      style={{
        display: 'inline-block',
        opacity: clamp(k * 2.5) * (1 - ks),
        transform: `translate(${x}px, ${y}px) rotate(${L(a.rot ?? 0, 0, k)}deg) scale(${L(a.sc ?? 0.7, 1, k)})`,
        filter: flou > 0.3 ? `blur(${flou.toFixed(1)}px)` : undefined,
        whiteSpace: 'pre',
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/* ───────────────────────── fonds ───────────────────────── */
const FondSombre: React.FC<{sec: number; chaud: number}> = ({sec, chaud}) => (
  <AbsoluteFill style={{background: 'radial-gradient(80% 55% at 50% 42%, #202024 0%, #0B0B0D 70%, #050506 100%)'}}>
    <AbsoluteFill
      style={{
        opacity: chaud,
        background: `radial-gradient(70% 34% at 50% ${104 - 4 * Math.sin(sec * 1.3)}%, rgba(255,120,40,0.55) 0%, rgba(200,40,90,0.35) 40%, rgba(0,0,0,0) 75%)`,
      }}
    />
  </AbsoluteFill>
);

const FondClair: React.FC<{sec: number}> = ({sec}) => {
  const anneaux = [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 50%, #EEF1F6 0%, #DFE4EC 100%)', overflow: 'hidden'}}>
      {anneaux.map((i) => {
        const r = 260 + i * 190 + ((sec * 40) % 190);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: 540 - r, top: 1000 - r, width: r * 2, height: r * 2, borderRadius: '50%',
              boxShadow: 'inset 0 0 60px rgba(255,255,255,0.75), 0 0 40px rgba(255,255,255,0.5)',
              opacity: 0.55 * (1 - i / 7),
            }}
          />
        );
      })}
      <AbsoluteFill style={{background: `radial-gradient(70% 30% at 50% ${100 + 3 * Math.sin(sec)}%, rgba(110,170,255,0.55) 0%, rgba(150,200,255,0.2) 50%, rgba(0,0,0,0) 80%)`}} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── petits éléments ───────────────────────── */
const Marque: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: size, height: size, ...style}} />
);

const Emoji: React.FC<{src: string; x: number; y: number; t: number; sec: number; size?: number; sortie?: number; rot?: number}> = ({src, x, y, t, sec, size = 330, sortie, rot = 0}) => {
  const k = pr(sec, t, 0.6, [0.34, 1.56, 0.64, 1]);
  const ks = sortie === undefined ? 0 : pr(sec, sortie, 0.4, IN);
  const flou = (1 - clamp(k * 1.6)) * 16 + ks * 20;
  return (
    <Img
      src={staticFile(`dev_cherche/${src}.png`)}
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
        transform: `translateY(${L(380, 0, k) + ks * 420 + 10 * Math.sin(sec * 2.4 + x)}px) rotate(${L(rot - 25, rot, k) + 4 * Math.sin(sec * 1.7 + x)}deg)`,
        opacity: clamp(k * 3) * (1 - ks), filter: flou > 0.3 ? `blur(${flou}px)` : undefined,
      }}
    />
  );
};

const Curseur: React.FC<{x: number; y: number; appui?: number; o?: number}> = ({x, y, appui = 0, o = 1}) => (
  <svg width="64" height="64" viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${1 - 0.18 * appui})`, transformOrigin: '20% 15%', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.25))'}}>
    <path d="M5 3l14 8.2-6.2 1.3 3.6 7-2.7 1.4-3.6-7L5 18z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

const Coche: React.FC<{k: number; size: number; couleur?: string}> = ({k, size, couleur = BLEU}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{filter: `drop-shadow(0 0 ${18 * k}px rgba(47,107,255,0.65))`}}>
    <circle cx="50" cy="50" r="44" fill="none" stroke={couleur} strokeWidth="7" strokeDasharray="277" strokeDashoffset={277 * (1 - clamp(k * 1.4))} transform="rotate(-90 50 50)" strokeLinecap="round" />
    <path d="M31 52l13 13 25-29" fill="none" stroke={couleur} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={70 * (1 - clamp((k - 0.45) * 2))} />
  </svg>
);

const verre: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(255,255,255,0.92), rgba(255,255,255,0.7))',
  boxShadow: '0 30px 60px rgba(40,70,130,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
  border: '1px solid rgba(255,255,255,0.85)',
  borderRadius: 34,
};

/* ═════════════════════════ SCÈNE A — la question (fond sombre) 0 → 4.3 s ═════════════════════════ */
const SceneA: React.FC<{sec: number}> = ({sec}) => {
  const sortie = pr(sec, 2.75, 0.4, IN);
  const tape = 'développeur';
  const nTape = Math.round(clamp((sec - 1.62) / 0.55) * tape.length);
  const boite = pr(sec, 1.38, 0.22) * (1 - clamp((sec - 1.62) / 0.12));
  const blanc = Math.floor(sec * 2.6) % 2 === 0 ? 1 : 0.15;
  const icone = pr(sec, 1.9, 0.45, [0.34, 1.56, 0.64, 1]);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - sortie, transform: `scale(${1 - 0.25 * sortie}) translateY(${-120 * sortie}px)`, filter: sortie > 0.01 ? `blur(${sortie * 24}px)` : undefined}}>
      <div style={{fontFamily: SANS, color: '#fff', textAlign: 'center', textShadow: '0 0 28px rgba(255,255,255,0.35)', marginTop: -120}}>
        <div style={{fontSize: 76, fontWeight: 600, letterSpacing: -1.5}}>
          <Mot sec={sec} a={{t: 0.2, dx: -80, dy: 30, rot: -8, sc: 0.6}}>Toujours </Mot>
          <Mot sec={sec} a={{t: 0.55, dx: 40, dy: -40, rot: 6, sc: 0.5}}>à la </Mot>
          <Mot sec={sec} a={{t: 0.95, dx: 90, dy: 20, rot: 4, sc: 0.55}}>recherche</Mot>
        </div>
        <div style={{fontSize: 88, fontWeight: 800, letterSpacing: -3, marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, lineHeight: 1}}>
          <span style={{display: 'inline-flex', width: 100 * clamp(icone), overflow: 'visible', justifyContent: 'center'}}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 96, height: 96, borderRadius: 24,
              background: 'linear-gradient(150deg, rgba(255,255,255,0.28), rgba(255,255,255,0.06))', border: '2px solid rgba(255,255,255,0.55)',
              boxShadow: '0 0 40px rgba(120,160,255,0.45)', fontSize: 46, fontWeight: 800, color: '#CFE0FF', fontFamily: 'monospace',
              transform: `scale(${icone}) rotate(${(1 - icone) * -40}deg)`, opacity: clamp(icone * 2),
            }}>{'</>'}</span>
          </span>
          <Mot sec={sec} a={{t: 1.25, dx: -60, dy: 50, rot: -6, sc: 0.6}}>d'un</Mot>
          <span style={{position: 'relative', display: 'inline-block', width: 640, textAlign: 'left', whiteSpace: 'nowrap'}}>
            <span style={{
              position: 'absolute', left: 0, top: -6, height: 100, width: 520 * boite, borderRadius: 8,
              background: 'linear-gradient(180deg, #8CB8FF, #4D86FF)', boxShadow: '0 0 60px 10px rgba(90,150,255,0.65)', opacity: clamp(boite * 3),
            }} />
            <span style={{position: 'relative'}}>{tape.slice(0, nTape)}</span>
            <span style={{opacity: clamp((sec - 2.15) * 6)}}> ?</span>
            <span style={{display: 'inline-block', width: 46, height: 9, marginLeft: 10, background: '#fff', opacity: sec > 1.6 ? blanc : 0, verticalAlign: 'baseline', boxShadow: '0 0 18px #fff'}} />
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* recherche pendant la pause : icône, « Rechercher », champ qui se tape, puis résultat ELZAK */
const SceneRecherche: React.FC<{sec: number}> = ({sec}) => {
  const k = pr(sec, 2.85, 0.55, [0.34, 1.4, 0.64, 1]);
  const titre = 'Rechercher';
  const q = 'Où trouver un développeur ?';
  const nq = Math.round(clamp((sec - 3.15) / 0.7) * q.length);
  const res = pr(sec, 3.92, 0.3);
  const clic = pr(sec, 4.02, 0.1) * (1 - pr(sec, 4.14, 0.12));
  // la pilule « se plie » et tombe au moment de « Parce que »
  const pli = pr(sec, 4.22, 0.5, IN);
  const champW = L(560, L(740, 800, res), k);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: clamp((sec - 2.85) * 5) * (1 - clamp((pli - 0.6) * 2.5))}}>
      <div style={{position: 'absolute', top: 560 - 140 * res, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - res, filter: res > 0.02 ? `blur(${res * 18}px)` : undefined}}>
        <div style={{
          width: 150, height: 150, borderRadius: 40, transform: `scale(${k})`,
          background: 'linear-gradient(140deg, #7B5CFF 0%, #2F6BFF 55%, #2FD3FF 100%)',
          boxShadow: `0 0 ${80 * k}px rgba(110,110,255,0.75)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="80" height="80" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#fff" strokeWidth="2.4" /><path d="M15 15l5 5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></svg>
        </div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 92, color: '#fff', marginTop: 26, letterSpacing: -2, textShadow: '0 0 30px rgba(255,255,255,0.35)'}}>
          {titre.split('').map((c, i) => (
            <Mot key={i} sec={sec} a={{t: 2.95 + i * 0.03, dy: 30, sc: 0.4, dur: 0.3}}>{c}</Mot>
          ))}
        </div>
      </div>
      <div style={{
        position: 'absolute', top: 960, width: champW, height: 104, borderRadius: 60,
        background: 'linear-gradient(180deg, rgba(40,40,46,0.9), rgba(20,20,24,0.9))',
        border: '2.5px solid rgba(255,255,255,0.75)', boxShadow: '0 0 40px rgba(255,255,255,0.18), inset 0 2px 10px rgba(255,255,255,0.15)',
        display: 'flex', alignItems: 'center', padding: '0 34px', gap: 20, fontFamily: SANS, fontSize: 38, color: '#fff',
        transform: `translateY(${-360 * res + pli * 900}px) perspective(900px) rotateX(${pli * 55}deg) scaleX(${1 + 0.18 * Math.sin(pli * Math.PI)}) scale(${(1 - 0.05 * clic) * L(0.8, 1, k)})`,
        filter: pli > 0.02 ? `blur(${pli * 20}px)` : undefined, opacity: k,
      }}>
        {res < 0.5 ? (
          <>
            <svg width="38" height="38" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#bbb" strokeWidth="2.4" /><path d="M15 15l5 5" stroke="#bbb" strokeWidth="2.6" strokeLinecap="round" /></svg>
            <span style={{opacity: nq ? 1 : 0.5}}>{nq ? q.slice(0, nq) : 'Rechercher'}<span style={{opacity: Math.floor(sec * 3) % 2 ? 1 : 0}}>|</span></span>
          </>
        ) : (
          <>
            <span style={{flex: 1, textAlign: 'center', fontWeight: 600, fontSize: 34, whiteSpace: 'nowrap', opacity: (res - 0.5) * 2}}>ELZAK&nbsp;&nbsp;|&nbsp;&nbsp;Logiciels sur mesure</span>
            <span style={{width: 66, height: 66, borderRadius: 33, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(255,255,255,0.8)'}}>
              <Marque size={52} />
            </span>
          </>
        )}
      </div>
      {sec > 3.75 && sec < 4.4 && <Curseur x={L(760, 660, pr(sec, 3.75, 0.25))} y={L(1180, 1000 - 360 * res + 12, pr(sec, 3.75, 0.25))} appui={clic} />}
    </AbsoluteFill>
  );
};

/* ═════════════════════════ SCÈNE B — « presque » (fond clair) 4.3 → 8.9 s ═════════════════════════ */
const SceneB: React.FC<{sec: number}> = ({sec}) => {
  const out1 = 6.62;
  const barre = Math.min(0.94, pr(sec, 5.0, 0.9) * 0.94);
  const coince = sec > 5.9 ? Math.sin(sec * 38) * 3 * clamp((sec - 5.9) * 4) : 0;
  const carte = pr(sec, 5.25, 0.5);
  const ks = pr(sec, out1, 0.32, IN);
  const out2 = 8.75;
  return (
    <AbsoluteFill style={{fontFamily: SANS, color: ENCRE}}>
      {/* « Vos logiciels font presque ce que vous voulez. » */}
      <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontSize: 84, fontWeight: 600, letterSpacing: -2.5}}>
        <Mot sec={sec} a={{t: 4.3, dx: -50, dy: 60, rot: -12, sc: 0.5}} sortie={out1} sortieDx={-200} sortieDy={0}>Vos </Mot>
        <Mot sec={sec} a={{t: 4.52, dx: 40, dy: -30, rot: 5, sc: 0.6}} sortie={out1 + 0.03} sortieDx={-200} sortieDy={0}>logiciels </Mot>
        <Mot sec={sec} a={{t: 4.85, dy: 40, sc: 0.7}} sortie={out1 + 0.06} sortieDx={-200} sortieDy={0} style={{fontSize: 60, verticalAlign: 'super'}}>font</Mot>
        <br />
        <Mot sec={sec} a={{t: 5.02, dx: 120, rot: 8, sc: 0.4}} sortie={out1 + 0.08} sortieDx={-200} sortieDy={0} style={{color: BLEU, fontWeight: 800, fontSize: 132, fontStyle: 'italic'}}>presque</Mot>
        <br />
        <Mot sec={sec} a={{t: 5.9, dy: 30, sc: 0.8}} sortie={out1 + 0.1} sortieDx={-200} sortieDy={0} style={{fontSize: 54, fontWeight: 500, color: '#5B6372'}}>ce que vous voulez.</Mot>
      </div>
      {/* carte de progression qui cale à 94 % */}
      <div style={{
        position: 'absolute', left: 170, top: 1180, width: 740, padding: '34px 40px', ...verre,
        opacity: carte * (1 - ks), transform: `translate(${coince - 300 * ks}px, ${L(140, 0, carte)}px) rotate(${L(6, -2, carte)}deg)`,
        filter: ks > 0.02 || carte < 0.9 ? `blur(${(1 - carte) * 14 + ks * 20}px)` : undefined,
      }}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 600}}>
          <span>Ce que vous voulez</span>
          <span style={{color: BLEU}}>{Math.round(barre * 100)} %</span>
        </div>
        <div style={{marginTop: 22, height: 22, borderRadius: 11, background: '#E3E8F0', overflow: 'hidden'}}>
          <div style={{width: `${barre * 100}%`, height: '100%', borderRadius: 11, background: 'linear-gradient(90deg, #7BA6FF, #2F6BFF)', boxShadow: '0 0 20px rgba(47,107,255,0.6)'}} />
        </div>
        <div style={{marginTop: 18, fontSize: 26, color: '#8A93A3'}}>{sec > 5.9 ? 'Il manque toujours quelque chose…' : 'Chargement…'}</div>
      </div>

      {/* « Et presque, ça coûte cher. » */}
      <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', letterSpacing: -3}}>
        <div style={{fontSize: 70, fontWeight: 600}}>
          <Mot sec={sec} a={{t: 6.88, dx: -40, dy: 30, sc: 0.5, rot: -8}} sortie={out2} sortieDy={-120}>Et </Mot>
          <Mot sec={sec} a={{t: 7.08, dx: 60, dy: -20, sc: 0.4, rot: 6}} sortie={out2} sortieDy={-120} style={{color: BLEU, fontStyle: 'italic', fontWeight: 800}}>presque,</Mot>
        </div>
        <div style={{fontSize: 128, fontWeight: 800, marginTop: 10}}>
          <Mot sec={sec} a={{t: 7.86, dy: 80, sc: 0.5}} sortie={out2 + 0.04} sortieDy={-120}>ça </Mot>
          <Mot sec={sec} a={{t: 7.96, dx: 50, dy: -60, sc: 0.5, rot: 10}} sortie={out2 + 0.06} sortieDy={-120}>coûte </Mot>
          <br />
          <Mot sec={sec} a={{t: 8.15, dy: 90, sc: 1.6, dur: 0.3}} sortie={out2 + 0.08} sortieDy={-120} style={{fontSize: 180}}>cher.</Mot>
        </div>
      </div>
      <Emoji src="souffle" x={330} y={1560} t={7.2} sec={sec} sortie={8.7} rot={-8} />
      <Emoji src="argent" x={760} y={1530} t={8.05} sec={sec} sortie={8.75} rot={10} size={360} />
    </AbsoluteFill>
  );
};

/* ═════════════════════════ SCÈNE C — copier-coller, abonnements, outils isolés 8.9 → 14 s ═════════════════════════ */
const Touche: React.FC<{lettre: string; appui: number}> = ({lettre, appui}) => (
  <div style={{
    width: 190, height: 190, borderRadius: 42, ...verre,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    transform: `translateY(${appui * 16}px) scale(${1 - appui * 0.06})`,
    boxShadow: `0 ${30 - appui * 22}px ${60 - appui * 40}px rgba(40,70,130,${0.22 - appui * 0.1}), inset 0 -8px 0 rgba(200,210,230,${0.6 - appui * 0.4})`,
    fontFamily: SANS, fontWeight: 700, color: ENCRE,
  } as React.CSSProperties}>
    <span style={{fontSize: 56, color: '#7A8394'}}>⌘</span><span style={{fontSize: 84}}>{lettre}</span>
  </div>
);

const ABOS = [
  {n: 'CRM', p: '49.– / mois', c: '#2F6BFF'},
  {n: 'Agenda', p: '19.– / mois', c: '#7B5CFF'},
  {n: 'Factures', p: '35.– / mois', c: '#12A579'},
  {n: 'Formulaires', p: '25.– / mois', c: '#FF8A2A'},
  {n: 'Stockage', p: '15.– / mois', c: '#E0459B'},
];
const OUTILS: [string, number, number][] = [['Clients', 300, 900], ['Devis', 780, 880], ['Planning', 280, 1360], ['Factures', 800, 1380]];

const SceneC: React.FC<{sec: number}> = ({sec}) => {
  const fin1 = 10.3;
  const fin2 = 11.9;
  const fin3 = 13.85;
  const t1 = (sec >= 8.85 && sec < fin1 + 0.4);
  const t2 = (sec >= 10.3 && sec < fin2 + 0.6);
  const t3 = (sec >= 11.85 && sec < fin3 + 0.5);
  // touches : appuis rythmés sur « copier » / « coller »
  const appuis = [9.5, 9.62, 9.75, 9.88, 10.0, 10.12];
  const ap = (i: number) => appuis.reduce((m, t, j) => (j % 2 === i ? Math.max(m, 1 - clamp(Math.abs(sec - t) / 0.07)) : m), 0);
  const sk = pr(sec, fin1, 0.35, IN);
  return (
    <AbsoluteFill style={{fontFamily: SANS, color: ENCRE}}>
      {t1 && (
        <>
          <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', fontSize: 96, fontWeight: 700, letterSpacing: -3}}>
            <Mot sec={sec} a={{t: 8.95, dy: 50, sc: 0.5, rot: -6}} sortie={fin1} sortieDy={-140}>Des heures</Mot>
            <br />
            <Mot sec={sec} a={{t: 9.25, dx: -40, sc: 0.6}} sortie={fin1 + 0.04} sortieDy={-140} style={{fontSize: 58, fontWeight: 500, color: '#5B6372'}}>de </Mot>
            <Mot sec={sec} a={{t: 9.45, dx: 120, rot: 8, sc: 0.4, dur: 0.3}} sortie={fin1 + 0.06} sortieDy={-140} style={{color: BLEU, fontStyle: 'italic', fontWeight: 800}}>copier-coller</Mot>
          </div>
          <div style={{position: 'absolute', top: 1020, width: '100%', display: 'flex', justifyContent: 'center', gap: 60, opacity: pr(sec, 9.3, 0.3) * (1 - sk), transform: `translateY(${L(200, 0, pr(sec, 9.3, 0.4)) + sk * 300}px)`, filter: sk > 0.02 ? `blur(${sk * 20}px)` : undefined}}>
            <Touche lettre="C" appui={ap(0)} />
            <Touche lettre="V" appui={ap(1)} />
          </div>
          <Emoji src="sablier" x={540} y={1520} t={9.2} sec={sec} sortie={fin1} size={260} rot={-10} />
        </>
      )}
      {t2 && (
        <>
          <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontSize: 92, fontWeight: 700, letterSpacing: -3}}>
            <Mot sec={sec} a={{t: 10.4, dx: -60, dy: 40, sc: 0.5, rot: -8}} sortie={fin2} sortieDx={-260} sortieDy={0}>des abonnements</Mot>
            <br />
            <Mot sec={sec} a={{t: 11.1, dy: -60, sc: 0.5}} sortie={fin2 + 0.05} sortieDx={-260} sortieDy={0} style={{fontStyle: 'italic', color: BLEU, fontWeight: 800}}>qui s'empilent</Mot>
          </div>
          {ABOS.map((a, i) => {
            const t = 10.55 + i * 0.2;
            const k = pr(sec, t, 0.45, [0.34, 1.3, 0.64, 1]);
            const ks = pr(sec, fin2 + i * 0.03, 0.4, IN);
            const y = 1500 - i * 70;
            return (
              <div key={i} style={{
                position: 'absolute', left: 190, top: y, width: 700, height: 150, ...verre, borderRadius: 30,
                display: 'flex', alignItems: 'center', padding: '0 36px', gap: 26,
                transform: `translate(${ks * (i % 2 ? 700 : -700)}px, ${L(-900, 0, k)}px) rotate(${L(i % 2 ? 14 : -14, (i % 2 ? 1 : -1) * (2 + i), k)}deg) scale(${1 - i * 0.02})`,
                opacity: clamp(k * 3) * (1 - ks), filter: k < 0.95 || ks > 0.02 ? `blur(${(1 - k) * 18 + ks * 18}px)` : undefined, zIndex: i,
              }}>
                <div style={{width: 76, height: 76, borderRadius: 20, background: a.c, boxShadow: `0 8px 20px ${a.c}66`}} />
                <div style={{flex: 1}}>
                  <div style={{fontSize: 38, fontWeight: 700}}>{a.n}</div>
                  <div style={{fontSize: 26, color: '#8A93A3'}}>Abonnement</div>
                </div>
                <div style={{fontSize: 34, fontWeight: 700, color: '#3B4250'}}>{a.p}</div>
              </div>
            );
          })}
        </>
      )}
      {t3 && (
        <>
          <div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', fontSize: 88, fontWeight: 700, letterSpacing: -3}}>
            <Mot sec={sec} a={{t: 11.95, dy: 60, sc: 0.5}} sortie={fin3} sortieDy={-140}>des outils</Mot>
            <br />
            <Mot sec={sec} a={{t: 12.5, dx: 80, sc: 0.5, rot: 6}} sortie={fin3 + 0.05} sortieDy={-140} style={{fontStyle: 'italic', color: BLEU, fontWeight: 800}}>qui ne se parlent pas.</Mot>
          </div>
          <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, opacity: 1 - pr(sec, fin3, 0.3)}}>
            {[[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]].map(([a, b], i) => {
              const A = OUTILS[a], B = OUTILS[b];
              const dess = pr(sec, 12.2 + i * 0.08, 0.35);
              const casse = pr(sec, 12.95 + i * 0.06, 0.3, [0.34, 1.56, 0.64, 1]);
              const mx = (A[1] + B[1]) / 2, my = (A[2] + B[2]) / 2;
              const ux = (B[1] - A[1]), uy = (B[2] - A[2]);
              const g = 0.12 * casse;
              return (
                <g key={i} stroke="#9AA6BA" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" opacity={dess}>
                  <line x1={A[1]} y1={A[2]} x2={L(A[1], mx - ux * g, dess)} y2={L(A[2], my - uy * g, dess)} />
                  <line x1={B[1]} y1={B[2]} x2={L(B[1], mx + ux * g, dess)} y2={L(B[2], my + uy * g, dess)} />
                  {casse > 0.05 && <text x={mx} y={my + 16} textAnchor="middle" fontSize={44 * casse} fontWeight={800} fill="#9AA6BA" stroke="none" fontFamily={SANS}>?</text>}
                </g>
              );
            })}
          </svg>
          {OUTILS.map(([n, x, y], i) => {
            const k = pr(sec, 11.95 + i * 0.09, 0.5, [0.34, 1.4, 0.64, 1]);
            const ks = pr(sec, fin3, 0.35, IN);
            const flotte = 8 * Math.sin(sec * 2 + i * 1.7);
            return (
              <div key={n} style={{
                position: 'absolute', left: x - 110, top: y - 110 + flotte, width: 220, height: 220, ...verre, borderRadius: 54,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14,
                transform: `scale(${k * (1 - 0.3 * ks)}) rotate(${(1 - k) * 30}deg)`, opacity: clamp(k * 3) * (1 - ks),
                filter: ks > 0.02 ? `blur(${ks * 18}px)` : undefined,
              }}>
                <div style={{width: 84, height: 84, borderRadius: 24, background: ABOS[i].c, opacity: 0.9}} />
                <div style={{fontSize: 32, fontWeight: 700}}>{n}</div>
              </div>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

/* ═════════════════════════ SCÈNE D — Elzak code le logiciel exact 14 → 17.8 s ═════════════════════════ */
const MODULES = [
  ['Vos clients', 'Fiches · historique · relances'],
  ['Vos devis', 'Créés en un clic'],
  ['Votre planning', 'Équipe · chantiers · rendez-vous'],
];
const FAIT = ['Vos process', 'Vos équipes', 'Vos données', 'Rien de superflu'];

const SceneD: React.FC<{sec: number}> = ({sec}) => {
  const plus = pr(sec, 13.95, 0.45, [0.34, 1.56, 0.64, 1]);
  const etire = pr(sec, 14.3, 0.4);
  const clic = pr(sec, 14.72, 0.08) * (1 - pr(sec, 14.82, 0.12));
  const ouvre = pr(sec, 14.9, 0.55, INOUT);
  const glisse = pr(sec, 16.45, 0.55, INOUT);
  const sortie = pr(sec, 17.55, 0.4, IN);
  const bw = L(150, 560, etire);
  return (
    <AbsoluteFill style={{fontFamily: SANS, color: ENCRE}}>
      {/* le bouton « + » qui s'étire en « + Nouveau logiciel » */}
      <div style={{
        position: 'absolute', left: 540 - bw / 2, top: 885, width: bw, height: 150, borderRadius: 34, background: '#fff',
        boxShadow: `0 0 ${70 * plus}px rgba(80,140,255,0.55), 0 20px 40px rgba(40,70,130,0.15)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, color: BLEU,
        transform: `scale(${plus * (1 - 0.06 * clic) * L(1, 3.2, ouvre)})`, opacity: clamp(plus * 3) * (1 - clamp(ouvre * 2.2)),
        filter: ouvre > 0.02 ? `blur(${ouvre * 30}px)` : undefined,
      }}>
        <span style={{fontSize: 96, fontWeight: 300, lineHeight: 1, marginTop: -8}}>+</span>
        <span style={{fontSize: 52, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 400 * etire, opacity: etire}}>Nouveau logiciel</span>
      </div>
      {sec > 14.2 && sec < 15.2 && <Curseur x={L(800, 690, pr(sec, 14.25, 0.4))} y={L(1300, 975, pr(sec, 14.25, 0.4))} appui={clic} o={1 - clamp(ouvre * 3)} />}

      {/* tableau de bord du logiciel (exemple) */}
      <div style={{
        position: 'absolute', left: 120, top: 520, width: 840, padding: '48px 46px', ...verre, borderRadius: 44,
        opacity: clamp(ouvre * 1.6) * (1 - sortie),
        transform: `translateX(${-260 * glisse}px) scale(${L(1.35, 1, ouvre) * L(1, 0.86, glisse)}) rotate(${L(0, -3, glisse)}deg)`,
        filter: ouvre < 0.9 || sortie > 0.02 ? `blur(${(1 - ouvre) * 26 + sortie * 22}px)` : glisse > 0.05 ? `blur(${glisse * 3}px)` : undefined,
      }}>
        <div style={{fontSize: 26, color: BLEU, fontWeight: 600}}>‹ Accueil</div>
        <div style={{fontSize: 70, fontWeight: 800, color: BLEU, letterSpacing: -2, marginTop: 8}}>Votre logiciel</div>
        <div style={{fontSize: 30, color: '#5B6372', marginBottom: 26}}>Sur mesure · conçu par Elzak</div>
        {MODULES.map(([t, d], i) => {
          const k = pr(sec, 15.25 + i * 0.22, 0.4);
          const ok = pr(sec, 15.6 + i * 0.22, 0.35, [0.34, 1.56, 0.64, 1]);
          return (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '24px 0', borderTop: '2px solid #E6EAF1', opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
              <div style={{width: 64, height: 64, borderRadius: 18, background: ABOS[i].c}} />
              <div style={{flex: 1}}>
                <div style={{fontSize: 38, fontWeight: 700}}>{t}</div>
                <div style={{fontSize: 26, color: '#8A93A3'}}>{d}</div>
              </div>
              <div style={{fontSize: 26, fontWeight: 700, color: '#12A579', padding: '10px 18px', borderRadius: 20, background: '#E3F7EF', transform: `scale(${ok})`}}>Connecté ✓</div>
            </div>
          );
        })}
        <div style={{fontSize: 22, color: '#A4ACBA', marginTop: 12}}>Exemple d'interface</div>
      </div>

      {/* panneau « Fait pour vous. » */}
      <div style={{
        position: 'absolute', left: 470, top: 640, width: 560, padding: '44px 42px', ...verre, borderRadius: 40,
        opacity: glisse * (1 - sortie), transform: `translateX(${L(500, 0, glisse)}px) rotate(${L(8, 2, glisse)}deg)`,
        filter: glisse < 0.9 || sortie > 0.02 ? `blur(${(1 - glisse) * 20 + sortie * 22}px)` : undefined,
      }}>
        <div style={{fontSize: 56, fontWeight: 800, color: BLEU, letterSpacing: -1.5, marginBottom: 16}}>Fait pour vous.</div>
        {FAIT.map((t, i) => {
          const k = pr(sec, 16.75 + i * 0.14, 0.35);
          return (
            <div key={t} style={{fontSize: 36, fontWeight: 500, padding: '20px 0', borderBottom: '2px solid #E6EAF1', opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
              {t}
            </div>
          );
        })}
      </div>

      {/* « Elzak code le logiciel exact » en surtitre */}
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontSize: 66, fontWeight: 700, letterSpacing: -2}}>
        <Mot sec={sec} a={{t: 14.1, dy: 40, sc: 0.5}} sortie={17.55}>Le logiciel </Mot>
        <Mot sec={sec} a={{t: 15.5, dx: 80, sc: 0.4, rot: 8, dur: 0.3}} sortie={17.58} style={{color: BLEU, fontStyle: 'italic', fontWeight: 800}}>exact.</Mot>
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════════════════ SCÈNE E — Ni plus. Ni moins. (blanc) 17.8 → 20.3 s ═════════════════════════ */
const SceneE: React.FC<{sec: number}> = ({sec}) => {
  const coche = pr(sec, 18.9, 0.7);
  const fade = pr(sec, 19.75, 0.55, INOUT);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: SANS, color: L(0, 1, fade) > 0.5 ? '#fff' : ENCRE}}>
      <div style={{marginTop: -260, transform: `scale(${L(0.6, 1, pr(sec, 18.9, 0.5, [0.34, 1.56, 0.64, 1]))})`, opacity: clamp((sec - 18.9) * 4) * (1 - fade)}}>
        <Coche k={coche} size={220} />
      </div>
      <div style={{fontSize: 132, fontWeight: 800, letterSpacing: -4, marginTop: 40, textAlign: 'center', lineHeight: 1.1, opacity: 1 - fade, filter: fade > 0.02 ? `blur(${fade * 20}px)` : undefined}}>
        <Mot sec={sec} a={{t: 17.85, dx: -80, dy: 30, sc: 0.5, rot: -8}}>Ni plus.</Mot>
        <br />
        <Mot sec={sec} a={{t: 18.85, dx: 80, dy: -30, sc: 0.5, rot: 8}} style={{color: BLEU}}>Ni moins.</Mot>
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════════════════ SCÈNE F — outro ELZAK (noir) 20 → fin ═════════════════════════ */
const SceneF: React.FC<{sec: number}> = ({sec}) => {
  const k = pr(sec, 20.15, 0.7, [0.34, 1.4, 0.64, 1]);
  const teinte = (sec - 20.2) * 60;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: SANS}}>
      <div style={{position: 'relative', width: 300, height: 300, marginTop: -200, transform: `scale(${k})`, opacity: clamp(k * 2)}}>
        <div style={{position: 'absolute', inset: -60, borderRadius: '50%', background: `radial-gradient(circle, hsla(${240 + 30 * Math.sin(teinte / 40)},90%,65%,0.55) 0%, rgba(0,0,0,0) 70%)`}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 80, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 80px rgba(120,120,255,0.5)'}}>
          <Marque size={220} />
        </div>
      </div>
      <div style={{color: '#fff', fontSize: 120, fontWeight: 800, letterSpacing: 6, marginTop: 70}}>
        {'ELZAK'.split('').map((c, i) => (
          <Mot key={i} sec={sec} a={{t: 20.3 + i * 0.05, dy: 50, sc: 0.4, dur: 0.35}}>{c}</Mot>
        ))}
      </div>
      <div style={{color: '#C9CDF8', fontSize: 50, fontWeight: 500, marginTop: 10}}>
        <Mot sec={sec} a={{t: 20.95, dy: 30, sc: 0.8}}>Logiciels sur mesure</Mot>
      </div>
      <div style={{color: 'rgba(255,255,255,0.6)', fontSize: 38, fontWeight: 600, letterSpacing: 4, marginTop: 60}}>
        <Mot sec={sec} a={{t: 21.7, dy: 20, sc: 0.9}}>ELZAK.CH</Mot>
      </div>
    </AbsoluteFill>
  );
};

/* coin persistant (comme le pseudo de la référence) */
const Coin: React.FC<{sec: number; sombre: number}> = ({sec, sombre}) => {
  const o = clamp((sec - 0.3) * 3) * (1 - clamp((sec - 19.9) * 3));
  const c = sombre > 0.5 ? '#fff' : 'rgba(14,17,22,0.35)';
  return (
    <div style={{position: 'absolute', right: 70, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: o}}>
      <Marque size={64} style={{filter: sombre > 0.5 ? 'brightness(0) invert(1)' : 'grayscale(1) opacity(0.45)'}} />
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 2.5, color: c}}>ELZAK.CH</div>
    </div>
  );
};

/* ═════════════════════════ Images (sans son) ═════════════════════════ */
export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  // fonds : sombre → clair (pli de la pilule) → blanc → gris → noir
  const clair = pr(sec, 4.3, 0.5, INOUT);
  const blanc = pr(sec, 17.6, 0.45, INOUT);
  const noir = pr(sec, 19.75, 0.6, INOUT);
  const chaud = pr(sec, 2.85, 0.6) * (1 - clair);
  // caméra : légère dérive continue + secousse aux impacts
  const choc = (t: number) => Math.exp(-Math.max(0, sec - t) * 12) * (sec > t ? 1 : 0);
  const zoom = 1 + 0.025 * Math.sin(sec * 0.6) + 0.02 * choc(8.15) + 0.015 * choc(5.02);
  return (
    <Fonts>
      <AbsoluteFill style={{background: '#000'}}>
        <FondSombre sec={sec} chaud={chaud} />
        <AbsoluteFill style={{opacity: clair * (1 - noir)}}><FondClair sec={sec} /></AbsoluteFill>
        <AbsoluteFill style={{opacity: blanc * (1 - noir), background: 'radial-gradient(80% 60% at 50% 45%, #FFFFFF 0%, #F4F5F8 100%)'}} />
        <AbsoluteFill style={{opacity: noir, background: `rgb(${L(120, 0, clamp((sec - 19.75) / 0.9))},${L(120, 0, clamp((sec - 19.75) / 0.9))},${L(124, 0, clamp((sec - 19.75) / 0.9))})`}} />
        <AbsoluteFill style={{transform: `scale(${zoom}) translate(${4 * Math.sin(sec * 0.9)}px, ${5 * Math.cos(sec * 0.7)}px)`}}>
          {sec < 3.4 && <SceneA sec={sec} />}
          {sec > 2.8 && sec < 4.9 && <SceneRecherche sec={sec} />}
          {sec > 4.2 && sec < 9.2 && <SceneB sec={sec} />}
          {sec > 8.8 && sec < 14.4 && <SceneC sec={sec} />}
          {sec > 13.8 && sec < 18.1 && <SceneD sec={sec} />}
          {sec > 17.7 && sec < 20.5 && <SceneE sec={sec} />}
          {sec > 20 && <SceneF sec={sec} />}
        </AbsoluteFill>
        <Coin sec={sec} sombre={sec < 4.4 || sec > 20 ? 1 : 0} />
      </AbsoluteFill>
    </Fonts>
  );
};

const SFX: [number, string, number][] = [
  [2.72, 'whoosh', 0.28], [2.9, 'bulle', 0.35], [4.05, 'bulle', 0.4], [4.25, 'whoosh', 0.35],
  [5.02, 'bulle', 0.3], [6.62, 'whoosh', 0.25], [7.2, 'bulle', 0.3], [8.05, 'bulle', 0.35], [8.75, 'whoosh', 0.3],
  [10.3, 'whoosh', 0.25], [10.6, 'bulle', 0.25], [11.9, 'whoosh', 0.25], [12.0, 'bulle', 0.25], [13.85, 'whoosh', 0.3],
  [14.0, 'bulle', 0.35], [14.75, 'bulle', 0.4], [14.95, 'whoosh', 0.3], [16.45, 'whoosh', 0.25], [17.6, 'whoosh', 0.28],
  [18.9, 'bulle', 0.35], [19.8, 'whoosh', 0.3], [20.2, 'logo', 0.45],
];

export const DevChercheFilm: React.FC<{musique?: boolean}> = ({musique = false}) => (
  <AbsoluteFill>
    <Images />
    <Audio src={staticFile('dev_cherche/voix_pause.mp3')} />
    {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL - fr) / 25)} />}
    {SFX.map(([t, n, v], i) => (
      <Sequence key={i} from={s2f(t)} durationInFrames={s2f(2)}>
        <Audio src={staticFile(`tech/sfx_${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const _interp = interpolate;

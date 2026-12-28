import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Connecte tout » — adaptation ELZAK d'une référence motion (format court, fond clair, UI + curseur).
// Chaque plan est calé sur un bruitage de la bande son « Original audio – kreatively.ke » (contient Drake – Fair Trade).
// Repères mesurés sur la référence (temps en s) : 0.62/0.81/1.07 mots · 2.83 icônes · 4.27 clic liste · 5.69 clic texte ·
// 6.23 clic bouton · 6.75 toast · 7.84→9.45 frappe · 10.99 validation · 11.41/11.95 « Connexion… » · 12.83 pilule ·
// 13.19→14.8 frappe · 15.69 dépôt · 17.12 mascotte · 18.55 carte de fin.
// La vidéo publiée est SANS son : le son s'ajoute dans Instagram (« Utiliser l'audio », démarré à 0:00).

export const FPS = 30;
export const TOTAL = Math.round(20.4 * FPS);
const SANS = 'Inter, system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';
const VIOLET = '#5B4BF0';
const MAGENTA = '#DE72E8';
const LAVANDE = '#ADA7F2';
const ORANGE = '#F08A4B';
const VERT = '#2FBF71';
const ENCRE = '#0A0A10';
const DOUX = [0.22, 1, 0.36, 1] as const;
const RESSORT = [0.34, 1.45, 0.64, 1] as const;

const pr = (s: number, a: number, d: number, e: readonly number[] = OUT) => P(s * FPS, a * FPS, d * FPS, e);
/* valeur animée par images-clés [temps, valeur] */
const kf = (s: number, pts: [number, number][], e: readonly number[] = INOUT) => {
  if (s <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) return L(pts[i - 1][1], pts[i][1], P(s, pts[i - 1][0], pts[i][0] - pts[i - 1][0], e));
  return pts[pts.length - 1][1];
};
const entre = (s: number, a: number, b: number) => s >= a && s < b;

/* ───── briques ───── */
const Fond: React.FC<{s: number; teinte?: string; force?: number}> = ({s, teinte = LAVANDE, force = 0.5}) => (
  <AbsoluteFill style={{background: '#FBFAFC'}}>
    <AbsoluteFill style={{background: `radial-gradient(48% 30% at ${50 + 6 * Math.sin(s * 0.7)}% ${50 + 4 * Math.cos(s * 0.5)}%, ${teinte}${Math.round(force * 255).toString(16).padStart(2, '0')} 0%, rgba(255,255,255,0) 70%)`}} />
  </AbsoluteFill>
);
/* texte flou → net */
const Net: React.FC<{k: number; children: React.ReactNode; style?: React.CSSProperties}> = ({k, children, style}) => (
  <div style={{opacity: clamp(k * 1.4), filter: k < 0.99 ? `blur(${(1 - k) * 18}px)` : undefined, transform: `scale(${L(1.08, 1, k)})`, ...style}}>{children}</div>
);
/* lettres qui apparaissent dans le désordre, avec un reflet bleu (comme la référence) */
const Desordre: React.FC<{s: number; t: number; texte: string; dur?: number}> = ({s, t, texte, dur = 0.55}) => (
  <span>
    {texte.split('').map((ch, i) => {
      const r = (Math.sin(i * 91.7) * 43758.5) % 1;
      const k = pr(s, t + Math.abs(r) * dur, 0.25, DOUX);
      const bleu = 1 - pr(s, t + dur + 0.1, 0.5);
      return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: k < 0.99 ? `blur(${(1 - k) * 8}px)` : undefined, color: bleu > 0.05 ? `rgba(${L(10, 91, bleu)},${L(10, 75, bleu)},${L(16, 240, bleu)},1)` : ENCRE}}>{ch}</span>;
    })}
  </span>
);
/* frappe au clavier avec curseur texte */
const Frappe: React.FC<{s: number; t: number; d: number; texte: string; caret?: boolean}> = ({s, t, d, texte, caret = true}) => {
  const n = Math.round(clamp((s - t) / d) * texte.length);
  return <span style={{whiteSpace: 'pre'}}>{texte.slice(0, n)}{caret && <span style={{opacity: Math.floor(s * 3) % 2 ? 1 : 0, fontWeight: 300}}>|</span>}</span>;
};
const Curseur: React.FC<{x: number; y: number; clic?: number; o?: number}> = ({x, y, clic = 0, o = 1}) => (
  <svg width="56" height="56" viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${1 - 0.18 * Math.sin(Math.PI * clamp(clic))})`, transformOrigin: '10% 10%', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.25))'}}>
    <path d="M4 2l15 9.5-6.6 1.4L16 20l-2.6 1.2-3.6-7.2L4 18z" fill="#111" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
const clicA = (s: number, t: number) => clamp((s - t) / 0.18);
/* icônes d'outils génériques (aucune marque) */
const ICO: Record<string, string> = {
  table: 'M3 5h18v14H3z M3 10h18 M3 15h18 M9 5v14',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  agenda: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  facture: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h4',
  note: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 12h7 M9 16h5',
};
const OUTILS: [string, string, string, string][] = [
  ['Tableur', 'Suivi des clients', 'table', '#2FBF71'], ['E-mails', 'Relances à la main', 'mail', '#4D8DFF'],
  ['Agenda', 'Planning des équipes', 'agenda', '#F08A4B'], ['Factures', 'Comptabilité', 'facture', '#DE72E8'], ['Notes', 'Dossiers clients', 'note', '#8A8A96'],
];
const Tuile: React.FC<{ic: string; c: string; taille: number}> = ({ic, c, taille}) => (
  <div style={{width: taille, height: taille, borderRadius: taille * 0.26, background: `linear-gradient(150deg, ${c}, ${c}CC)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.35)'}}>
    <svg width={taille * 0.55} height={taille * 0.55} viewBox="0 0 24 24">{ICO[ic].split(' M').map((d, i) => <path key={i} d={(i ? 'M' : '') + d} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />)}</svg>
  </div>
);
const Marque: React.FC<{taille: number; fond?: string}> = ({taille, fond = '#fff'}) => (
  <div style={{width: taille, height: taille, borderRadius: taille * 0.27, background: fond, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(0,0,0,0.25)'}}>
    <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: taille * 0.78, height: taille * 0.78}} />
  </div>
);
/* tache liquide qui grandit ou se retire (transitions « goutte » de la référence) */
const Goutte: React.FC<{s: number; k: number; c1: string; c2: string; cx?: number; cy?: number}> = ({s, k, c1, c2, cx = 540, cy = 960}) => {
  const r = k * 1500;
  const br = [0, 1, 2, 3].map((i) => 45 + 8 * Math.sin(s * 5 + i * 1.7)).map((v) => `${v}%`).join(' ');
  return <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: `${br} / ${[...br.split(' ')].reverse().join(' ')}`, background: `radial-gradient(circle, ${c1} 0%, ${c2} 70%)`, filter: 'blur(28px)'}} />;
};
const Toile: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', borderRadius: 30, background: '#121216', color: '#fff', boxShadow: '0 40px 90px rgba(20,10,60,0.35)', overflow: 'hidden', fontFamily: SANS, ...style}}>{children}</div>
);

/* ───── 1 · 0 → 3,0 s : « Arrêtez de jongler entre vos applications ! » + icônes ───── */
const Ouverture: React.FC<{s: number}> = ({s}) => {
  const haut = pr(s, 1.18, 0.45, DOUX);
  const ico = (i: number) => pr(s, 1.95 + i * 0.07, 0.5, RESSORT);
  const pulse = s > 2.83 ? Math.exp(-(s - 2.83) * 7) : 0;
  const sortie = pr(s, 2.95, 0.3, IN);
  const pos: [number, number, number][] = [[-170, 40, -12], [-40, -60, 6], [100, -10, -4], [210, 70, 10], [30, 110, -8]];
  return (
    <AbsoluteFill style={{opacity: 1 - sortie, filter: sortie > 0.01 ? `blur(${sortie * 30}px)` : undefined}}>
      <div style={{position: 'absolute', width: '100%', top: L(880, 660, haut), textAlign: 'center', fontFamily: SANS, fontWeight: 700, letterSpacing: -2, fontSize: L(96, 60, haut), color: L(0, 1, haut) > 0.5 ? '#6A6A75' : ENCRE}}>
        <span style={{display: 'inline-block', marginRight: 22}}><Net k={pr(s, 0.25, 0.4, DOUX)}>Arrêtez</Net></span>
        <span style={{display: 'inline-block', marginRight: 22}}><Net k={pr(s, 0.62, 0.35, DOUX)}>de</Net></span>
        <span style={{display: 'inline-block'}}><Net k={pr(s, 0.81, 0.35, DOUX)}>jongler</Net></span>
      </div>
      <div style={{position: 'absolute', width: '100%', top: 760, textAlign: 'center', fontFamily: SANS, fontWeight: 750, letterSpacing: -3, fontSize: 86}}>
        <Desordre s={s} t={1.22} texte="entre vos applications !" dur={0.6} />
      </div>
      {OUTILS.map(([n, , ic, c], i) => {
        const k = ico(i);
        return (
          <div key={n} style={{position: 'absolute', left: 540 + pos[i][0] - 90, top: 1080 + pos[i][1] - 90, transform: `scale(${k * (1 + 0.12 * pulse)}) rotate(${pos[i][2]}deg)`, opacity: clamp(k * 3)}}>
            <Tuile ic={ic} c={c} taille={180} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 140, right: 140, top: 1000, height: 300, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,75,240,0.35), rgba(255,255,255,0))', opacity: pr(s, 2.0, 0.5), zIndex: -1, filter: 'blur(20px)'}} />
    </AbsoluteFill>
  );
};

/* ───── 2 · 3,0 → 4,4 s : la liste des outils, clic sur « Connecter » ───── */
const Liste: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 3.0, 0.35, DOUX), sortie = pr(s, 4.27, 0.3);
  const cx = kf(s, [[3.2, 1000], [3.65, 640], [3.95, 880]]), cy = kf(s, [[3.2, 1500], [3.65, 990], [3.95, 975]]);
  const bouton = pr(s, 3.6, 0.3, RESSORT);
  return (
    <AbsoluteFill style={{opacity: k * (1 - sortie * 0.85), filter: k < 0.99 || sortie > 0 ? `blur(${(1 - k) * 24 + sortie * 10}px)` : undefined, transform: 'scale(1.22)'}}>
      <div style={{position: 'absolute', left: 140, right: 140, top: 640, height: 640, background: 'radial-gradient(closest-side, rgba(77,141,255,0.35), rgba(255,255,255,0))', filter: 'blur(30px)'}} />
      {OUTILS.map(([n, sous, ic, c], i) => {
        const sel = i === 2 && s > 3.6;
        return (
          <div key={n} style={{position: 'absolute', left: 250, width: 520, top: 610 + i * 130, height: 108, borderRadius: 22, background: sel ? '#1E1E26' : '#121216', border: sel ? `2px solid ${VIOLET}` : '2px solid transparent',
            boxShadow: sel ? `0 0 30px rgba(91,75,240,0.5)` : '0 14px 30px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', boxSizing: 'border-box',
            opacity: sortie > 0 ? 1 - sortie * (i === 2 ? 0.3 : 1) : 1, transform: `translateY(${(1 - pr(s, 3.0 + i * 0.04, 0.4, DOUX)) * 40}px)`}}>
            <Tuile ic={ic} c={c} taille={64} />
            <div style={{fontFamily: SANS, color: '#fff'}}><div style={{fontSize: 30, fontWeight: 600}}>{n}</div><div style={{fontSize: 20, color: 'rgba(255,255,255,0.55)'}}>{sous}</div></div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 800, top: 1000 - 46, width: 92, height: 92, borderRadius: 46, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${bouton * (1 - 0.15 * Math.sin(Math.PI * clicA(s, 4.0)))})`, fontSize: 44, color: VIOLET}}>→</div>
      <div style={{position: 'absolute', left: 760, top: 1060, width: 170, textAlign: 'center', fontFamily: SANS, fontSize: 20, color: '#6A6A75', opacity: bouton}}>Connecter</div>
      <Curseur x={cx} y={cy} clic={clicA(s, 4.0)} o={pr(s, 3.2, 0.2)} />
    </AbsoluteFill>
  );
};

/* ───── 3 · 4,4 → 5,75 s : « Connectez tout à ELZAK » ───── */
const Connectez: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 4.5, 0.4, DOUX);
  const reflet = pr(s, 4.7, 0.9, INOUT);
  const sortie = pr(s, 5.72, 0.12);
  const cx = kf(s, [[4.4, 700], [5.0, 500], [5.55, 480]]), cy = kf(s, [[4.4, 1020], [5.0, 1010], [5.55, 990]]);
  return (
    <AbsoluteFill style={{opacity: 1 - sortie}}>
      <div style={{position: 'absolute', left: 160, right: 160, top: 820, height: 260, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(77,141,255,0.30), rgba(255,255,255,0))', opacity: 1 - reflet * 0.7, filter: 'blur(20px)'}} />
      <div style={{position: 'absolute', width: '100%', top: 860, textAlign: 'center', fontFamily: SANS, fontWeight: 650, fontSize: 86, letterSpacing: -2.5, lineHeight: 1.1}}>
        <Net k={k}>
          <span style={{display: 'inline-block', background: `linear-gradient(90deg, ${ENCRE} ${reflet * 100 - 20}%, ${VIOLET} ${reflet * 100}%, #4D8DFF ${reflet * 100 + 15}%, ${VIOLET} ${reflet * 100 + 30}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>Connectez tout<br />à un logiciel ELZAK</span>
        </Net>
      </div>
      <Curseur x={cx} y={cy} clic={clicA(s, 5.55)} />
    </AbsoluteFill>
  );
};

/* ───── 4 · 5,75 → 7,2 s : la fenêtre ELZAK, clic, pixels, « Outils connectés » ───── */
const Fenetre: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 5.72, 0.35, DOUX);
  const pix = clamp((s - 6.45) / 0.3);
  const toast = pr(s, 6.7, 0.25, DOUX);
  const sortie = pr(s, 7.0, 0.25);
  const titre = pr(s, 5.7, 0.3, DOUX) * (1 - pr(s, 6.9, 0.3));
  return (
    <AbsoluteFill style={{opacity: 1 - sortie, filter: sortie > 0 ? `blur(${sortie * 20}px)` : undefined}}>
      <div style={{position: 'absolute', width: '100%', top: L(860, 610, k), textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: L(86, 44, k), color: '#3A3A44', opacity: titre}}>Connectez tout à un logiciel ELZAK</div>
      <Toile style={{left: 170, width: 740, top: 770, height: 460, transform: `scale(${1.18 * (L(0.85, 1, k) + 0.03 * pr(s, 6.0, 1.0))})`, opacity: clamp(k * 2)}}>
        <div style={{padding: '34px 38px', opacity: 1 - toast}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Marque taille={54} /><div style={{fontSize: 30, fontWeight: 650}}>ELZAK · votre logiciel sur mesure</div></div>
          <div style={{fontSize: 22, color: 'rgba(255,255,255,0.6)', marginTop: 26, lineHeight: 1.5}}>Vos clients, devis, factures et plannings réunis dans un seul outil, construit pour votre entreprise.</div>
          {[0, 1].map((j) => <div key={j} style={{marginTop: j ? 12 : 30, width: j ? 420 : 600, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.1)'}} />)}
          <div style={{display: 'flex', gap: 16, marginTop: 40}}>
            <div style={{padding: '16px 28px', borderRadius: 14, background: ORANGE, fontSize: 22, fontWeight: 650, transform: `scale(${1 - 0.06 * Math.sin(Math.PI * clicA(s, 6.2))})`}}>Connecter mes outils</div>
            <div style={{padding: '16px 28px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.2)', fontSize: 22, color: 'rgba(255,255,255,0.7)'}}>Plus tard</div>
          </div>
        </div>
        {/* dissolution en pixels */}
        {pix > 0 && <div style={{position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(6, 1fr)'}}>
          {Array.from({length: 60}, (_, i) => { const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; return <div key={i} style={{background: r < 0.5 ? '#2A2A33' : '#3A3A46', opacity: pix > r * 0.6 ? 1 - toast : 0}} />; })}
        </div>}
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 52, fontWeight: 650, opacity: toast, filter: toast < 0.99 ? `blur(${(1 - toast) * 10}px)` : undefined}}>
          <span style={{color: VERT}}>✓</span> Outils connectés
        </div>
      </Toile>
      <Curseur x={kf(s, [[5.75, 480], [6.1, 300], [6.2, 300]])} y={kf(s, [[5.75, 990], [6.1, 1140], [6.2, 1145]])} clic={clicA(s, 6.2)} o={1 - pr(s, 6.6, 0.2)} />
    </AbsoluteFill>
  );
};

/* ───── 5 · 7,2 → 10,8 s : nouvelle automatisation, champs tapés, « Activer » ───── */
const Automatisation: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 7.15, 0.35, DOUX);
  // caméra : zoom sur les champs pendant la frappe, recul pour la validation
  const z = kf(s, [[7.2, 1.0], [7.9, 1.25], [9.3, 1.35], [9.8, 1.05], [10.4, 1.15]]);
  const ox = kf(s, [[7.2, 0], [7.9, 60], [9.3, 40], [9.8, 0], [10.4, -120]]), oy = kf(s, [[7.2, 0], [7.9, 80], [8.6, -20], [9.3, -120], [9.8, 0], [10.4, -140]]);
  const swipe = clamp((s - 10.72) / 0.4);
  const champs: [string, string, number, number][] = [['Nom', 'Relance des factures', 7.75, 0.6], ['Quand', 'Une facture reste impayée', 8.45, 0.7], ['Alors', 'Envoyer la relance par e-mail', 9.15, 0.6]];
  return (
    <AbsoluteFill style={{opacity: k}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, background: 'radial-gradient(60% 50% at 50% 100%, rgba(240,138,75,0.30), rgba(255,255,255,0))'}} />
      <AbsoluteFill style={{transform: `translate(${ox}px, ${oy}px) scale(${z})`, filter: swipe > 0 ? `blur(${swipe * 14}px)` : undefined}}>
        <Toile style={{left: 150, width: 780, top: 600, height: 720, transform: `scale(${L(0.9, 1, k)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '26px 32px 8px', fontSize: 20, color: 'rgba(255,255,255,0.5)'}}><Marque taille={34} />Réglages ELZAK</div>
          <div style={{padding: '8px 32px', fontSize: 34, fontWeight: 650}}>Nouvelle automatisation</div>
          <div style={{padding: '0 32px', fontSize: 19, color: 'rgba(255,255,255,0.5)'}}>Exemple : une tâche répétitive qui se fait toute seule.</div>
          {champs.map(([lab, val, t, d], i) => (
            <div key={lab} style={{margin: '26px 32px 0'}}>
              <div style={{fontSize: 18, color: 'rgba(255,255,255,0.5)', marginBottom: 10}}>{lab}</div>
              <div style={{height: 70, borderRadius: 14, border: `1.5px solid ${entre(s, t - 0.1, t + d + 0.3) ? VIOLET : 'rgba(255,255,255,0.14)'}`, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 26}}>
                <Frappe s={s} t={t} d={d} texte={val} caret={entre(s, t - 0.1, t + d + 0.3)} />
              </div>
            </div>
          ))}
          <div style={{position: 'absolute', right: 32, bottom: 30, display: 'flex', gap: 14}}>
            <div style={{padding: '15px 26px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.2)', fontSize: 21, color: 'rgba(255,255,255,0.7)'}}>Annuler</div>
            <div style={{padding: '15px 30px', borderRadius: 12, background: s > 10.5 ? VERT : '#fff', color: s > 10.5 ? '#fff' : ENCRE, fontSize: 21, fontWeight: 650, transform: `scale(${1 - 0.08 * Math.sin(Math.PI * clicA(s, 10.45))})`}}>{s > 10.5 ? '✓ Activée' : 'Activer'}</div>
          </div>
        </Toile>
        <Curseur x={kf(s, [[9.6, 700], [10.3, 815], [10.45, 815]])} y={kf(s, [[9.6, 1150], [10.3, 1262], [10.45, 1265]])} clic={clicA(s, 10.45)} o={pr(s, 9.6, 0.2)} />
      </AbsoluteFill>
      {/* balayage diagonal flou (transition) */}
      {swipe > 0 && swipe < 1 && Array.from({length: 7}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: -600 + 2600 * P(swipe, 0, 1, INOUT) - i * 120, top: -400, width: 60 + (i % 3) * 30, height: 2800, background: i % 2 ? '#1A1A22' : '#E9E6F2', transform: 'rotate(32deg)', filter: 'blur(14px)', opacity: 0.85}} />
      ))}
    </AbsoluteFill>
  );
};

/* ───── 6 · 11,1 → 13,1 s : « Connexion… » puis la pilule outil ⟷ ELZAK ───── */
const Connexion: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 11.1, 0.3, DOUX);
  const goutte = clamp((s - 12.1) / 0.55);
  const pil = pr(s, 12.45, 0.45, RESSORT);
  const hit = s > 12.83 ? Math.exp(-(s - 12.83) * 8) : 0;
  const sortie = pr(s, 13.0, 0.28, IN);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - pr(s, 12.15, 0.3)}}>
        <div style={{position: 'absolute', width: '100%', top: 930, textAlign: 'center', fontFamily: SANS, fontSize: 52, fontWeight: 500, color: ENCRE, opacity: k}}>
          <Frappe s={s} t={11.2} d={0.55} texte="Connexion" caret={false} />{'.'.repeat(Math.min(3, Math.max(0, Math.floor((s - 11.75) / 0.12))))}
        </div>
      </AbsoluteFill>
      {goutte > 0 && <Goutte s={s} k={P(goutte, 0, 1, OUT) * 0.3 * (1 - sortie)} c1="rgba(255,255,255,0.95)" c2="rgba(240,138,75,0.32)" />}
      {goutte > 0 && <div style={{position: 'absolute', left: 540 - 220 * (1 - goutte * 0) - 0, top: 960 - 220, width: 440, height: 440, borderRadius: '50%', border: '3px solid rgba(240,138,75,0.55)', transform: `scale(${P(goutte, 0, 1, OUT) * (1 - sortie)})`, filter: 'blur(1px)'}} />}
      <div style={{position: 'absolute', left: 540 - 190, top: 960 - 70, width: 380, height: 140, borderRadius: 40, background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
        transform: `scale(${1.5 * pil * (1 + 0.1 * hit) * (1 - sortie * 0.6)}) translateX(${-sortie * 300}px)`, opacity: clamp(pil * 3) * (1 - sortie), filter: sortie > 0 ? `blur(${sortie * 16}px)` : undefined}}>
        <Tuile ic="table" c="#2FBF71" taille={92} />
        <svg width="46" height="46" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="#8A8A96" strokeWidth="2" strokeLinecap="round" /></svg>
        <Marque taille={92} fond="#F1EFFA" />
        <div style={{position: 'absolute', right: -14, top: -16, padding: '6px 14px', borderRadius: 14, background: ORANGE, color: '#fff', fontFamily: SANS, fontSize: 20, fontWeight: 700, transform: `scale(${pr(s, 12.8, 0.3, RESSORT)})`}}>Relié</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───── 7 · 13,1 → 15,0 s : on demande, comme à un assistant ───── */
const Demande: React.FC<{s: number}> = ({s}) => {
  const texte = 'Relance mes clients et mets à jour le planning';
  const t0 = 13.15, d = 1.6;
  const n = clamp((s - t0) / d);
  const largeur = texte.length * 44; // ≈ largeur du texte à 80 px
  const x = 540 - Math.max(0, n * largeur - 420);
  const k = pr(s, 13.1, 0.2), sortie = pr(s, 14.85, 0.2);
  return (
    <AbsoluteFill style={{opacity: k * (1 - sortie)}}>
      <div style={{position: 'absolute', left: 140, right: 140, top: 760, height: 400, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(240,138,75,0.32), rgba(255,255,255,0))', filter: 'blur(20px)'}} />
      <div style={{position: 'absolute', left: x - 380, top: 905, fontFamily: SANS, fontSize: 80, fontWeight: 450, letterSpacing: -1.5, color: ENCRE, whiteSpace: 'nowrap',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 0)', }}>
        <Frappe s={s} t={t0} d={d} texte={texte} />
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, #FBFAFC 0%, rgba(251,250,252,0) 18%, rgba(251,250,252,0) 82%, #FBFAFC 100%)'}} />
      <div style={{position: 'absolute', width: '100%', top: 820, textAlign: 'center', fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: '#8A8A96', opacity: pr(s, 13.2, 0.3)}}>AGENT IA · EXEMPLE</div>
    </AbsoluteFill>
  );
};

/* ───── 8 · 15,0 → 16,2 s : le planning se remplit tout seul ───── */
const Planning: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 14.95, 0.3, DOUX), sortie = pr(s, 16.05, 0.2);
  const drag = P(clamp((s - 15.15) / 0.5), 0, 1, INOUT);
  const hit = s > 15.69 ? Math.exp(-(s - 15.69) * 7) : 0;
  const bx = L(620, 360, drag), by = L(1240, 1015, drag);
  return (
    <AbsoluteFill style={{opacity: k * (1 - sortie), filter: k < 0.99 || sortie > 0 ? `blur(${(1 - k) * 16 + sortie * 12}px)` : undefined, transform: 'scale(1.12)'}}>
      <div style={{position: 'absolute', left: 110, width: 860, top: 760, height: 420, borderRadius: 24, transformOrigin: '50% 50%', background: '#fff', boxShadow: '0 30px 70px rgba(30,20,80,0.18)', overflow: 'hidden', transform: `scale(${1 + 0.02 * hit})`}}>
        <div style={{display: 'flex', fontFamily: MONO, fontSize: 18, color: '#8A8A96', padding: '20px 30px', borderBottom: '1px solid #EEE', gap: 0}}>
          {['LUN', 'MAR', 'MER', 'JEU', 'VEN'].map((j) => <div key={j} style={{flex: 1}}>{j}</div>)}
        </div>
        {[[0, 2, 'Chantier Girard', VIOLET], [1, 3, 'Visite Favre', '#4D8DFF'], [3, 4, 'Devis à envoyer', ORANGE]].map(([a, b, n, c], i) => (
          <div key={i} style={{position: 'absolute', left: 30 + (a as number) * 160, top: 90 + i * 100, width: ((b as number) - (a as number)) * 160 + 140, height: 72, borderRadius: 14, background: `${c}22`, border: `2px solid ${c}`, display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: SANS, fontSize: 22, color: ENCRE}}>{n}</div>
        ))}
        {/* emplacement visé */}
        <div style={{position: 'absolute', left: 190, top: 290, width: 300, height: 72, borderRadius: 14, border: '2px dashed rgba(91,75,240,0.4)', opacity: 1 - pr(s, 15.69, 0.2)}} />
      </div>
      {/* le bloc déposé par l'agent */}
      <div style={{position: 'absolute', left: bx - 150, top: by, width: 300, height: 72, borderRadius: 14, background: s > 15.69 ? `${VERT}22` : '#fff', border: `2px solid ${VERT}`, boxShadow: drag < 1 ? '0 16px 30px rgba(0,0,0,0.18)' : undefined, display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: SANS, fontSize: 22, color: ENCRE, transform: `rotate(${(1 - drag) * -4}deg) scale(${1 + 0.06 * hit})`}}>
        Relance · M. Keller
      </div>
      <div style={{position: 'absolute', left: bx + 70, top: by + 64, padding: '6px 16px', borderRadius: 12, background: VIOLET, color: '#fff', fontFamily: SANS, fontSize: 20, fontWeight: 650, opacity: 1 - pr(s, 15.85, 0.2)}}>ELZAK</div>
      <Curseur x={bx + 40} y={by + 30} o={1 - pr(s, 15.85, 0.2)} clic={clicA(s, 15.6)} />
      <div style={{position: 'absolute', width: '100%', top: 1240, textAlign: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: VERT, opacity: pr(s, 15.75, 0.25)}}>✓ RELANCE ENVOYÉE · PLANNING À JOUR</div>
    </AbsoluteFill>
  );
};

/* ───── 9 · 16,2 → 18,2 s : la marque, puis la mascotte ───── */
const Marques: React.FC<{s: number}> = ({s}) => {
  const a = pr(s, 16.15, 0.3, RESSORT);
  const reduit = kf(s, [[16.2, 1], [16.9, 0.55]], OUT);
  const mascotte = s >= 16.95;
  const bob = Math.sin((s - 17.12) * 7) * 6 * (s > 17.12 ? Math.exp(-(s - 17.12) * 1.5) : 0);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {!mascotte && <div style={{transform: `scale(${a * reduit})`}}><Marque taille={300} fond={ENCRE} /></div>}
      {mascotte && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, transform: `translateY(${bob}px) scale(${pr(s, 16.95, 0.3, RESSORT)})`}}>
          <Marque taille={130} />
          <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: '#8A8A96'}}><Frappe s={s} t={17.2} d={0.5} texte="STUDIO NUMÉRIQUE · SION" caret={false} /></div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───── 10 · 18,2 → fin : carte de fin ───── */
const Fin: React.FC<{s: number}> = ({s}) => {
  const hit = s > 18.55 ? Math.exp(-(s - 18.55) * 5) : 0;
  const ang = (s - 18.2) * 140;
  const couleur = pr(s, 18.5, 0.25);
  return (
    <AbsoluteFill style={{background: '#2E2E33', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${1 + 0.08 * hit})`}}>
        <div style={{width: 230, height: 230, borderRadius: 64, padding: 7, background: couleur > 0 ? `conic-gradient(from ${ang}deg, ${VIOLET}, ${MAGENTA}, ${ORANGE}, ${LAVANDE}, ${VIOLET})` : '#fff', boxSizing: 'border-box'}}>
          <div style={{width: '100%', height: '100%', borderRadius: 58, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 170, height: 170}} />
          </div>
        </div>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 700, letterSpacing: 6, color: '#fff'}}>ELZAK.CH</div>
        <div style={{fontFamily: SANS, fontSize: 26, color: 'rgba(255,255,255,0.6)', opacity: pr(s, 18.9, 0.4)}}>Logiciels sur mesure · automatisations · agents IA</div>
      </div>
    </AbsoluteFill>
  );
};

export const ConnectFilm: React.FC<{son?: boolean}> = ({son = false}) => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const flash = clamp(1 - s / 0.45);
  return (
    <Fonts>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {s < 18.2 && <Fond s={s} teinte={s > 11 && s < 15 ? '#F7C7A6' : s > 7.1 && s < 11 ? '#F7C7A6' : LAVANDE} force={0.45} />}
        {s < 3.35 && <Ouverture s={s} />}
        {entre(s, 2.95, 4.65) && <Liste s={s} />}
        {entre(s, 4.35, 5.9) && <Connectez s={s} />}
        {entre(s, 5.65, 7.3) && <Fenetre s={s} />}
        {entre(s, 7.1, 11.15) && <Automatisation s={s} />}
        {entre(s, 11.05, 13.35) && <Connexion s={s} />}
        {entre(s, 13.05, 15.1) && <Demande s={s} />}
        {entre(s, 14.9, 16.3) && <Planning s={s} />}
        {entre(s, 16.1, 18.2) && <Marques s={s} />}
        {s >= 18.2 && <Fin s={s} />}
        {/* flash d'ouverture : goutte violette qui se retire */}
        {flash > 0 && <AbsoluteFill style={{background: `rgba(91,75,240,${flash})`}} />}
        {s < 0.6 && <Goutte s={s} k={clamp(1 - s / 0.55) * 1.2} c1={`rgba(173,167,242,${clamp(1 - s / 0.6)})`} c2="rgba(91,75,240,0)" />}
      </AbsoluteFill>
      {son && <Audio src={staticFile('connect/son_ref.wav')} />}
    </Fonts>
  );
};

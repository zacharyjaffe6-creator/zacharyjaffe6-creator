import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Impact » V5 — même monde 3D et mêmes trajets caméra que la V4 (Film4.tsx, inchangé),
// mais animations internes refaites façon interface premium : textes révélés, contours tracés, icônes au trait, flux de données.
// Voix : voix_impact_v3.mp3 posée à V0 = 5,0 s. La musique « Let Him Cook » démarre AVEC la voix (à 0:05 dans la vidéo),
// ce qui fait tomber l'impact (24,9 s) sur l'accent de la musique à ≈ 19,9 s du morceau.

export const FPS = 30;
export const TOTAL = 47 * FPS;
export const V0 = 5.0;
const IMPACT = 24.9;
const SANS = 'Inter, system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';
const NOIR = '#050507';
const VIOLET = '#7B6CFF';
const BLEU = '#4D8DFF';
const CUIVRE = '#FF9A4D';
const VERT = '#3DDC97';

const pr = (sec: number, a: number, d: number, e = OUT) => P(sec * FPS, a * FPS, d * FPS, e);
const v = (t: number) => V0 + t;
const POP = [0.34, 1.56, 0.64, 1] as const;
const DOUX = [0.22, 1, 0.36, 1] as const;

// mots après l'impact (temps film)
const W = {
  elzak: 25.53, studio: 26.27, sion: 27.19, taches: 27.59, auto: 29.21, clients: 29.97, reunis: 30.95,
  outils: 32.13, connectes: 33.23, fidu: 34.09, regies: 35.25, garages: 35.91, artisans: 36.47,
  code: 37.27, exact: 38.39, entreprise: 39.29, elzak2: 40.47, mesure: 41.21, rapide: 42.19, attente: 42.95, ecrivez: 44.19, fin: 45.85,
};

/* ───────────── briques de style ───────────── */
const degrade = (a = '#FFFFFF', b = '#8E8EA0'): React.CSSProperties => ({
  background: `linear-gradient(180deg, ${a} 10%, ${b} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
});
const verre: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(255,255,255,0.075), rgba(255,255,255,0.02))',
  border: '1px solid rgba(255,255,255,0.11)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10), 0 40px 80px rgba(0,0,0,0.55)',
  borderRadius: 34,
};
/* reflet lumineux qui balaie une surface */
const Balayage: React.FC<{sec: number; t: number; dur?: number; r?: number}> = ({sec, t, dur = 0.9, r = 34}) => {
  const k = pr(sec, t, dur, INOUT);
  if (k <= 0 || k >= 1) return null;
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: '-50%', bottom: '-50%', width: '35%', left: `${L(-40, 120, k)}%`, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.16), rgba(255,255,255,0))'}} />
    </div>
  );
};

/* ───────────── primitives « interface premium » ───────────── */
/* texte révélé lettre par lettre : montée courte + flou qui se dissipe, sans rebond */
const Revele: React.FC<{sec: number; t: number; texte: string; grad?: [string, string]; pas?: number; dur?: number}> = ({sec, t, texte, grad = ['#FFFFFF', '#8E8EA0'], pas = 0.022, dur = 0.5}) => {
  let n = 0;
  const mots = texte.split(' ');
  return (
    <span>
      {mots.map((m, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && ' '}
          <span style={{display: 'inline-block', whiteSpace: 'nowrap'}}>
            {m.split('').map((ch, i) => {
              const k = pr(sec, t + n++ * pas, dur, DOUX);
              return <span key={i} style={{display: 'inline-block', opacity: clamp(k * 1.6), transform: `translateY(${(1 - k) * 0.35}em)`, filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined, ...degrade(grad[0], grad[1])}}>{ch}</span>;
            })}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
};
/* filet lumineux qui se trace depuis le centre */
const Ligne: React.FC<{sec: number; t: number; x: number; y: number; w: number; c?: string}> = ({sec, t, x, y, w, c = 'rgba(185,180,255,0.9)'}) => {
  const k = pr(sec, t, 0.8, DOUX);
  return <div style={{position: 'absolute', left: x + (w * (1 - k)) / 2, top: y, width: w * k, height: 1.5, background: `linear-gradient(90deg, rgba(255,255,255,0), ${c}, rgba(255,255,255,0))`}} />;
};
/* panneau : le contour se dessine, puis le verre et le contenu apparaissent ; une lumière court sur le bord */
const Cadre: React.FC<{id: string; sec: number; t: number; x: number; y: number; w: number; h: number; r?: number; accent?: string; fond?: string; children?: React.ReactNode}> = ({id, sec, t, x, y, w, h, r = 30, accent = VIOLET, fond, children}) => {
  const k = pr(sec, t, 0.75, DOUX), f = pr(sec, t + 0.25, 0.5, DOUX);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: r, background: fond ?? 'linear-gradient(160deg, rgba(255,255,255,0.065), rgba(255,255,255,0.015))', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 40px 90px rgba(0,0,0,0.55)', opacity: f}} />
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs><linearGradient id={`bord-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}><stop offset="0" stopColor="rgba(255,255,255,0.4)" /><stop offset="1" stopColor={accent} stopOpacity="0.45" /></linearGradient></defs>
        <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx={r} fill="none" stroke={`url(#bord-${id})`} strokeWidth="1.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
        <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx={r} fill="none" stroke={accent} strokeWidth="2" pathLength={1} strokeDasharray="0.06 0.94" strokeDashoffset={-(sec * 0.18) % 1} opacity={0.9 * f} style={{filter: `drop-shadow(0 0 6px ${accent})`}} />
      </svg>
      <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', opacity: f, filter: f < 0.98 ? `blur(${(1 - f) * 8}px)` : undefined}}>{children}</div>
    </div>
  );
};
/* icônes au trait (dessinées progressivement avec k) */
const ICONES: Record<string, string> = {
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  table: 'M3 5h18v14H3z M3 10h18 M3 15h18 M9 5v14',
  note: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 12h7 M9 16h5',
  sms: 'M4 5h16v11H9l-5 4z M8 10h8',
  dossier: 'M3 6h6l2 2h10v11H3z',
  appel: 'M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z',
  clients: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 14a6 6 0 0 1 3.5 6',
  devis: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 9h3 M9 13h7 M9 17h7',
  planning: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5 M8 14h3 M13 14h3',
  factures: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h4',
  fichier: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 12h7 M9 16h7',
};
const Icone: React.FC<{nom: string; taille: number; k?: number; c?: string}> = ({nom, taille, k = 1, c = 'rgba(255,255,255,0.85)'}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" style={{flexShrink: 0}}>
    {ICONES[nom].split(' M').map((d, i) => <path key={i} d={(i ? 'M' : '') + d} fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />)}
  </svg>
);

/* ───────────── fond : noir profond, lueurs, sol en perspective, grain ───────────── */
const Fond: React.FC<{sec: number; teinte: number; fil: number}> = ({sec, teinte, fil}) => (
  <AbsoluteFill style={{background: NOIR, overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `radial-gradient(60% 35% at 50% 18%, rgba(123,108,255,${0.16 + 0.1 * teinte}) 0%, rgba(0,0,0,0) 70%)`}} />
    <AbsoluteFill style={{background: `radial-gradient(70% 30% at 50% 100%, rgba(255,154,77,${0.06 + 0.12 * teinte}) 0%, rgba(0,0,0,0) 70%)`}} />
    {/* tramage statique quasi invisible : évite les bandes dans les dégradés sombres (pas de grain animé) */}
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('elzak/fx/noise.png')})`, backgroundSize: '256px 256px', opacity: 0.018}} />
  </AbsoluteFill>
);

/* ───────────── HUD fin ───────────── */
const Hud: React.FC<{sec: number}> = ({sec}) => {
  const c = 'rgba(255,255,255,0.5)';
  const rec = Math.floor(sec * 2) % 2 === 0;
  const fr = Math.floor((sec % 1) * 30);
  const tc = `00:00:${String(Math.floor(sec)).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  const apres = sec > IMPACT;
  const tick = (st: React.CSSProperties) => <div style={{position: 'absolute', width: 34, height: 34, ...st}} />;
  const b = '2px solid rgba(255,255,255,0.28)';
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: c, pointerEvents: 'none'}}>
      {tick({left: 50, top: 108, borderLeft: b, borderTop: b})}
      {tick({right: 50, top: 108, borderRight: b, borderTop: b})}
      {tick({left: 50, bottom: 108, borderLeft: b, borderBottom: b})}
      {tick({right: 50, bottom: 108, borderRight: b, borderBottom: b})}
      <div style={{position: 'absolute', left: 56, top: 58, display: 'flex', alignItems: 'center', gap: 12}}>
        <span style={{width: 12, height: 12, borderRadius: 6, background: apres ? VERT : '#FF4D3D', boxShadow: `0 0 12px ${apres ? VERT : '#FF4D3D'}`, opacity: rec ? 1 : 0.3}} />
        {apres ? 'EN DIRECT · ELZAK' : sec > 10 ? `EN ATTENTE · ${sec.toFixed(1)} s` : `REC ${tc}`}
      </div>
      <div style={{position: 'absolute', right: 56, top: 58}}>{apres ? 'SION · 46.23°N 7.36°E' : '100 000 IPS'}</div>
      {/* règle graduée qui défile en bas */}
      <div style={{position: 'absolute', left: 110, right: 110, bottom: 60, height: 20, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)', maskImage: 'linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.35) 2px, transparent 2px)', backgroundSize: '24px 100%', backgroundPosition: `${-sec * (apres ? 160 : 12)}px 0`, transform: 'scaleY(0.5)', transformOrigin: 'bottom'}} />
      </div>
    </div>
  );
};

/* ───────────── objets 3D (rendus Blender, éclairage studio sombre) ───────────── */
const CAN_W = 500, CAN_H = 963, BAL_W = 593, BAL_H = 300;
const Canette: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  const w = (h * CAN_W) / CAN_H;
  return (
    <>
      {/* reflet sur le sol */}
      <Img src={staticFile('impact/canette_sombre.png')} style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, transform: 'scaleY(-1)', opacity: 0.22,
        WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 45%)', maskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 45%)', filter: 'blur(2px)'}} />
      <div style={{position: 'absolute', left: x - w * 0.7, top: y - 14, width: w * 1.4, height: 28, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(180,170,255,0.18), rgba(0,0,0,0))'}} />
      <Img src={staticFile('impact/canette_sombre.png')} style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h}} />
    </>
  );
};
const Balle: React.FC<{x: number; y: number; h: number; flou?: number; chaleur?: number}> = ({x, y, h, flou = 0, chaleur = 0.4}) => {
  const w = (h * BAL_W) / BAL_H;
  const fr = useCurrentFrame();
  return (
    <>
      {/* anneaux d'air comprimé derrière la balle */}
      {[0, 1, 2, 3].map((i) => {
        const ph = ((fr / 30) * 0.9 + i / 4) % 1;
        return <div key={i} style={{position: 'absolute', left: x - w * 0.9 - ph * w * 3.2, top: y - h * (0.55 + ph * 0.9), width: h * 0.5, height: h * (1.1 + ph * 1.8), borderRadius: '50%', border: '1.5px solid rgba(190,215,255,0.5)', borderLeftColor: 'transparent', opacity: (1 - ph) * 0.55}} />;
      })}
      {/* traînée de chaleur */}
      <div style={{position: 'absolute', left: x - w * 9, top: y - h * 0.18, width: w * 8.4, height: h * 0.36, borderRadius: h, background: `linear-gradient(90deg, rgba(255,154,77,0), rgba(255,154,77,${0.35 * chaleur}))`, filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: x - w * 9, top: y - 1, width: w * 8.6, height: 2, background: `linear-gradient(90deg, rgba(255,220,180,0), rgba(255,220,180,${0.7 * chaleur}))`}} />
      <Img src={staticFile('impact/balle_sombre.png')} style={{position: 'absolute', left: x - w, top: y - h / 2, width: w, height: h, filter: `drop-shadow(0 0 ${10 * chaleur}px rgba(255,154,77,0.5))${flou > 0.3 ? ` blur(${flou}px)` : ''}`}} />
    </>
  );
};
/* versions fil de fer lumineuses */
const CanetteFil: React.FC<{x: number; y: number; h: number; k: number}> = ({x, y, h, k}) => {
  const w = (h * CAN_W) / CAN_H * 0.96, ry = w * 0.13, n = 11;
  return (
    <svg style={{position: 'absolute', left: x - w / 2 - 10, top: y - h - ry - 10, overflow: 'visible', filter: 'drop-shadow(0 0 6px rgba(120,200,255,0.9))'}} width={w + 20} height={h + 2 * ry + 20}>
      <g transform="translate(10,10)" stroke="#8FD8FF" strokeWidth="1.6" fill="none" opacity={k}>
        {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={w / 2} cy={ry + (h * i) / 8} rx={w / 2} ry={ry} opacity={i === 0 ? 1 : 0.7} />)}
        {Array.from({length: n}, (_, i) => {
          const xx = w / 2 - (w / 2) * Math.cos((Math.PI * i) / (n - 1));
          return <line key={i} x1={xx} y1={ry} x2={xx} y2={ry + h} opacity={0.8} />;
        })}
      </g>
    </svg>
  );
};
const BalleFil: React.FC<{x: number; y: number; h: number; k: number}> = ({x, y, h, k}) => {
  const w = (h * BAL_W) / BAL_H;
  return (
    <svg style={{position: 'absolute', left: x - w, top: y - h / 2, overflow: 'visible', filter: 'drop-shadow(0 0 5px rgba(120,200,255,0.9))'}} width={w} height={h}>
      <g stroke="#8FD8FF" strokeWidth="1.5" fill="none" opacity={k}>
        <path d={`M0 ${h * 0.05} H${w * 0.55} C${w * 0.85} ${h * 0.05} ${w} ${h * 0.3} ${w} ${h / 2} C${w} ${h * 0.7} ${w * 0.85} ${h * 0.95} ${w * 0.55} ${h * 0.95} H0 Z`} />
        {[0.12, 0.3, 0.45, 0.55, 0.7, 0.85].map((t) => <line key={t} x1={w * t} y1={h * 0.05} x2={w * t} y2={h * 0.95} />)}
        {[0.3, 0.5, 0.7].map((t) => <line key={t} x1={0} y1={h * t} x2={w * 0.98} y2={h * t} />)}
      </g>
    </svg>
  );
};

/* légende : ligne fine + ligne forte en dégradé */
const Legende: React.FC<{sec: number; t1: number; t2: number; fin: number; fine: string; forte: string; y?: number; taille?: number}> = ({sec, t1, t2, fin, fine, forte, y = 1400, taille = 66}) => {
  const a = pr(sec, t1, 0.45, DOUX), b = pr(sec, t2, 0.5, DOUX), s = pr(sec, fin, 0.3, IN);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, opacity: 1 - s, filter: s > 0.02 ? `blur(${s * 12}px)` : undefined}}>
      <div style={{fontSize: 36, fontWeight: 400, letterSpacing: 0.5, color: 'rgba(255,255,255,0.5)', opacity: a, transform: `translateY(${(1 - a) * 18}px)`}}>{fine}</div>
      <div style={{fontSize: taille, fontWeight: 600, letterSpacing: -1.5, marginTop: 8, opacity: b > 0 ? 1 : 0}}><Revele sec={sec} t={t2} texte={forte} pas={0.016} dur={0.45} /></div>
    </div>
  );
};

/* ═════════════ 1 · la balle (0 → impact) ═════════════ */
const balleX = (sec: number) => L(L(170, 525, clamp(sec / 24.35)), 598, pr(sec, IMPACT - 0.55, 0.55, IN));
const compteur = (sec: number) => (sec < 10 ? Math.max(1, Math.round(182 * Math.pow(1 - sec / 10, 1.6))) : sec < IMPACT - 0.55 ? 1 : Math.max(0, Math.round(1 - pr(sec, IMPACT - 0.55, 0.5, IN))));
const SceneBalle: React.FC<{sec: number; fil: number}> = ({sec, fil}) => {
  const push = 1 + 0.32 * pr(sec, 0, 10, INOUT) + 0.32 * pr(sec, IMPACT - 1.2, 1.2, IN);
  const tremble = sec > IMPACT - 1.2 && sec < IMPACT ? Math.sin(sec * 90) * 3 * clamp((sec - (IMPACT - 1.2)) / 1.2) : 0;
  const n = compteur(sec);
  const urgent = n <= 25;
  const bx = balleX(sec);
  const flou = pr(sec, IMPACT - 0.55, 0.55, IN) * 22;
  const cpt = 1 - pr(sec, v(0.85), 0.4, IN);
  const prog = 1 - n / 182;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push}) translate(${tremble}px, ${tremble * 0.6}px)`, transformOrigin: '620px 860px'}}>
        <div style={{opacity: 1 - fil}}>
          <Balle x={bx} y={840} h={44} flou={flou} chaleur={0.35 + 0.65 * pr(sec, IMPACT - 1.2, 1.2)} />
          <Canette x={700} y={1008} h={340} />
        </div>
        <BalleFil x={bx} y={840} h={44} k={fil} />
        <CanetteFil x={700} y={1008} h={340} k={fil} />
        {fil > 0.05 && (
          <>
            <div style={{position: 'absolute', left: 520, top: 620, fontFamily: MONO, fontSize: 16, color: '#8FD8FF', opacity: fil}}>canette.obj · 0 polygone réel</div>
            <div style={{position: 'absolute', left: 270, top: 870, fontFamily: MONO, fontSize: 16, color: '#8FD8FF', opacity: fil}}>projectile.obj</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontFamily: MONO, fontSize: 16, color: '#8FD8FF', opacity: fil}}>vitesse = 0,0001 m/s · impact = jamais</div>
          </>
        )}
      </AbsoluteFill>
      {/* lecture de données à gauche */}
      <div style={{position: 'absolute', left: 80, top: 300, fontFamily: MONO, fontSize: 18, lineHeight: 2, color: 'rgba(255,255,255,0.45)', opacity: cpt}}>
        <div>DISTANCE&nbsp;&nbsp;<span style={{color: '#fff'}}>{(0.42 * (1 - prog)).toFixed(3)} m</span></div>
        <div>VITESSE&nbsp;&nbsp;&nbsp;<span style={{color: '#fff'}}>0,0001 m/s</span></div>
        <div>CIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{color: CUIVRE}}>VERROUILLÉE</span></div>
      </div>
      {/* compteur premium */}
      <div style={{position: 'absolute', top: 1200, width: '100%', textAlign: 'center', opacity: cpt}}>
        <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: 6, color: 'rgba(255,255,255,0.45)'}}>IMAGES AVANT L'IMPACT</div>
        <div style={{fontFamily: SANS, fontSize: 210, fontWeight: 200, letterSpacing: -6, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums',
          ...(urgent ? degrade('#FFD3A8', CUIVRE) : degrade()), filter: urgent ? `drop-shadow(0 0 24px rgba(255,154,77,0.45))` : undefined}}>
          {String(n).padStart(3, '0')}
        </div>
        <div style={{margin: '10px auto 0', width: 520, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.1)'}}>
          <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${VIOLET}, ${urgent ? CUIVRE : BLEU})`, boxShadow: `0 0 14px ${urgent ? CUIVRE : BLEU}`}} />
        </div>
      </div>
      <Legende sec={sec} t1={v(0.95)} t2={v(2.6)} fin={v(2.88)} fine="Vous venez de regarder" forte="une balle." />
      <Legende sec={sec} t1={v(2.95)} t2={v(3.3)} fin={v(4.35)} fine="Une balle" forte="qui n'existe pas." />
      <Legende sec={sec} t1={v(4.45)} t2={v(5.9)} fin={v(7.2)} fine="Et vous attendez toujours" forte="l'impact." />
      <Legende sec={sec} t1={v(15.9)} t2={v(17.5)} fin={IMPACT - 0.05} fine="Chez Elzak, on code le logiciel" forte="qui fait enfin bouger les choses." />
    </AbsoluteFill>
  );
};

/* ═════════════ 2 · téléphone flottant : vos équipes attendent ═════════════ */
const PH_W = 560, PH_H = 1140;
const Spinner: React.FC<{sec: number; size: number; c?: string}> = ({sec, size, c = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 50 50" style={{transform: `rotate(${sec * 360}deg)`}}>
    <circle cx="25" cy="25" r="20" fill="none" stroke={c} strokeOpacity="0.15" strokeWidth="4" />
    <circle cx="25" cy="25" r="20" fill="none" stroke={c} strokeWidth="4" strokeDasharray="34 126" strokeLinecap="round" />
  </svg>
);
const CartePeine: React.FC<{sec: number; t: number; fin: number; lueur: string; children: React.ReactNode}> = ({sec, t, fin, lueur, children}) => {
  const k = pr(sec, t, 0.5, DOUX), s = pr(sec, fin, 0.28, IN);
  return (
    <div style={{position: 'absolute', left: 26, right: 26, top: 400, padding: '32px 30px', ...verre, borderRadius: 28,
      boxShadow: `${verre.boxShadow}, 0 0 60px ${lueur}33`,
      transform: `translateY(${L(40, 0, k) - s * 40}px)`, opacity: clamp(k * 2) * (1 - s),
      filter: k < 0.9 || s > 0.02 ? `blur(${(1 - k) * 10 + s * 12}px)` : undefined, color: '#fff', fontFamily: SANS}}>
      {children}
      <Balayage sec={sec} t={t + 0.25} r={28} />
    </div>
  );
};
const Telephone: React.FC<{sec: number}> = ({sec}) => {
  if (sec < v(6.3) || sec > v(16.9)) return null;
  const entre = pr(sec, v(6.5), 0.8, DOUX);
  const ryD = L(-24, -8, entre) + 4 * Math.sin(sec * 0.7);
  const sc = L(0.85, 0.92, entre);
  const vue2 = pr(sec, v(10.75), 0.35);
  return (
    <AbsoluteFill style={{opacity: clamp(entre * 2)}}>
      <div style={{position: 'absolute', left: 540 - PH_W / 2, top: 900 - PH_H / 2, width: PH_W, height: PH_H, transform: `perspective(1800px) rotateY(${ryD}deg) rotateX(6deg) scale(${sc})`}}>
        {/* cadre titane */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 82, background: 'linear-gradient(135deg, #5A5A66, #1A1A20 30%, #3A3A44 60%, #121216)', boxShadow: '0 60px 120px rgba(0,0,0,0.7), 0 0 80px rgba(123,108,255,0.15)'}} />
        <div style={{position: 'absolute', inset: 12, borderRadius: 72, overflow: 'hidden', background: '#07070B'}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(90% 50% at 50% 0%, rgba(123,108,255,0.25), rgba(0,0,0,0) 70%)'}} />
          <div style={{position: 'absolute', top: 20, left: '50%', marginLeft: -70, width: 140, height: 38, borderRadius: 20, background: '#000'}} />
          <div style={{position: 'absolute', top: 92, left: 40, right: 40, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 22, fontWeight: 600, color: 'rgba(255,255,255,0.8)'}}>
            <span>Votre équipe</span><span style={{color: 'rgba(255,255,255,0.4)'}}>Exemples</span>
          </div>
          {/* vue 1 : la scène balle en miniature, en attente */}
          <div style={{position: 'absolute', inset: 0, opacity: 1 - vue2}}>
            <Img src={staticFile('impact/balle_sombre.png')} style={{position: 'absolute', left: 150, top: 462, width: 60, height: 30}} />
            <Img src={staticFile('impact/canette_sombre.png')} style={{position: 'absolute', left: 260, top: 380, width: 100, height: 193}} />
            <div style={{position: 'absolute', top: 690, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, fontFamily: SANS, color: 'rgba(255,255,255,0.55)', fontSize: 26}}>
              <Spinner sec={sec} size={60} c="rgba(255,255,255,0.7)" />En attente…
            </div>
          </div>
          {/* vue 2 : les attentes du quotidien */}
          {vue2 > 0 && (
            <div style={{position: 'absolute', inset: 0, opacity: vue2}}>
              <div style={{position: 'absolute', top: 160, left: 40, fontFamily: SANS, fontSize: 40, fontWeight: 700, ...degrade()}}>Aujourd'hui</div>
              <CartePeine sec={sec} t={v(10.9)} fin={v(12.1)} lueur={BLEU}>
                <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
                  <div style={{width: 76, height: 76, borderRadius: 20, border: '1px solid rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icone nom="fichier" taille={40} c="#8FB8FF" /></div>
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 27, fontWeight: 600}}>rapport_final_v7.xlsx</div>
                    <div style={{fontSize: 21, color: 'rgba(255,255,255,0.5)', marginTop: 6}}>Ouverture du fichier…</div>
                  </div>
                  <Spinner sec={sec} size={50} c={BLEU} />
                </div>
                <div style={{marginTop: 24, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)'}}>
                  <div style={{width: `${8 + 4 * clamp((sec - v(10.9)) / 1.2)}%`, height: '100%', borderRadius: 3, background: BLEU, boxShadow: `0 0 12px ${BLEU}`}} />
                </div>
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1}}><Revele sec={sec} t={v(10.9) + 0.3} texte="Un fichier qui charge." pas={0.014} dur={0.4} /></div>
              </CartePeine>
              <CartePeine sec={sec} t={v(12.15)} fin={v(13.7)} lueur={CUIVRE}>
                <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
                  <div style={{width: 70, height: 70, borderRadius: 35, border: `2px solid ${CUIVRE}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Spinner sec={sec * 0.4} size={40} c={CUIVRE} /></div>
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 27, fontWeight: 600}}>Devis n° 0412</div>
                    <div style={{fontSize: 21, color: CUIVRE, marginTop: 6}}>En attente de validation · 3 jours</div>
                  </div>
                </div>
                <div style={{display: 'flex', gap: 12, marginTop: 24}}>
                  {['Envoyé', 'Relancé', 'Relancé'].map((t, i) => (
                    <div key={i} style={{flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', fontSize: 19, color: 'rgba(255,255,255,0.7)', opacity: clamp((sec - v(12.3) - i * 0.25) * 5)}}>{t}</div>
                  ))}
                </div>
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1}}><Revele sec={sec} t={v(12.15) + 0.3} texte="Une validation qui traîne." pas={0.014} dur={0.4} /></div>
              </CartePeine>
              <CartePeine sec={sec} t={v(13.75)} fin={v(15.6)} lueur={VIOLET}>
                <div style={{display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 3, fontFamily: MONO, fontSize: 19, color: 'rgba(255,255,255,0.8)'}}>
                  {['Client', 'Heures', 'Total', 'Keller', '12', '1440', 'Girard', '8', '960', 'Favre', '15', '1800'].map((t, i) => {
                    const vis = i < 3 || i % 3 !== 2 ? t : clamp((sec - v(14.2) - i * 0.08) * 3) > 0.5 ? t : '';
                    return <div key={i} style={{padding: '9px 10px', background: i < 3 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', fontWeight: i < 3 ? 700 : 400}}>{vis}</div>;
                  })}
                </div>
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1}}><Revele sec={sec} t={v(13.75) + 0.3} texte="Un rapport refait à la main." pas={0.014} dur={0.4} /></div>
              </CartePeine>
            </div>
          )}
        </div>
        {/* reflet du verre */}
        <div style={{position: 'absolute', inset: 12, borderRadius: 72, background: 'linear-gradient(120deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 35%)', pointerEvents: 'none'}} />
      </div>
      <Legende sec={sec} t1={v(7.4)} t2={v(8.7)} fin={v(10.75)} fine="Vos équipes, elles," forte="attendent comme ça. Tous les jours." y={1530} taille={54} />
    </AbsoluteFill>
  );
};

/* ═════════════ 3 · impact ═════════════ */
const ECLATS: [number, number][][] = [
  [[0, 0], [45, 0], [38, 22], [0, 18]], [[45, 0], [100, 0], [100, 25], [38, 22]],
  [[0, 18], [38, 22], [30, 45], [0, 40]], [[38, 22], [100, 25], [100, 48], [55, 46], [30, 45]],
  [[0, 40], [30, 45], [22, 66], [0, 62]], [[30, 45], [55, 46], [60, 70], [22, 66]], [[55, 46], [100, 48], [100, 72], [60, 70]],
  [[0, 62], [22, 66], [35, 85], [0, 84]], [[22, 66], [60, 70], [58, 88], [35, 85]], [[60, 70], [100, 72], [100, 90], [58, 88]],
  [[0, 84], [35, 85], [40, 100], [0, 100]], [[35, 85], [58, 88], [70, 100], [40, 100]], [[58, 88], [100, 90], [100, 100], [70, 100]],
];
const Impact: React.FC<{sec: number; couche: 'monde' | 'ecran'}> = ({sec, couche}) => {
  const tr = sec - IMPACT;
  if (tr < 0 || tr > 2.4) return null;
  const t = tr < 0.45 ? tr * 0.3 : 0.135 + (tr - 0.45) * 1.25; // ralenti puis accélération
  const h = 340, w = (h * CAN_W) / CAN_H;
  const cx0 = 700, cy0 = 840;
  if (couche === 'monde') return (
      <AbsoluteFill style={{transform: 'scale(1.64)', transformOrigin: '620px 860px'}}>
        {ECLATS.map((pts, i) => {
          const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
          const dir = Math.atan2(cy - 45, cx - 10) + (i % 2 ? 0.3 : -0.3);
          const vit = 520 + (i * 97) % 380;
          return (
            <Img key={i} src={staticFile('impact/canette_sombre.png')} style={{
              position: 'absolute', left: cx0 - w / 2, top: 1008 - h, width: w, height: h,
              clipPath: `polygon(${pts.map((p) => `${p[0]}% ${p[1]}%`).join(',')})`,
              transform: `translate(${Math.cos(dir) * vit * t + 260 * t}px, ${Math.sin(dir) * vit * t + 900 * t * t}px) rotate(${(i % 3 - 1) * 260 * t}deg)`, transformOrigin: `${cx}% ${cy}%`,
              opacity: 1 - clamp((t - 0.7) / 0.5), filter: `drop-shadow(0 0 8px rgba(255,154,77,${0.6 * (1 - clamp(t * 2))}))`,
            }} />
          );
        })}
        {/* étincelles incandescentes */}
        {Array.from({length: 60}, (_, i) => {
          const a = (i * 137.5 * Math.PI) / 180;
          const r = (160 + (i * 53) % 560) * Math.pow(t, 0.55);
          const len = 18 + (i % 5) * 10;
          return <div key={i} style={{position: 'absolute', left: cx0 - 60 + Math.cos(a) * r, top: cy0 + Math.sin(a) * r * 0.8 + 300 * t * t, width: len, height: 3, borderRadius: 2,
            background: `linear-gradient(90deg, rgba(255,200,140,0), ${i % 4 ? '#FFC58A' : '#FFFFFF'})`, transform: `rotate(${(a * 180) / Math.PI}deg)`, boxShadow: '0 0 8px rgba(255,154,77,0.9)', opacity: 1 - clamp((t - 0.4) / 0.6)}} />;
        })}
      </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {/* onde de choc + lignes de vitesse */}
      {(() => {
        const o = clamp(tr / 0.8);
        return <div style={{position: 'absolute', left: 640 - 1000 * o, top: 830 - 1000 * o, width: 2000 * o, height: 2000 * o, borderRadius: '50%', border: `${14 * (1 - o)}px solid rgba(255,170,100,${0.7 * (1 - o)})`, filter: 'blur(3px)'}} />;
      })()}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: Math.exp(-tr * 4)}}>
        {Array.from({length: 28}, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          const r1 = 180 + 600 * Math.min(1, tr * 3), r2 = r1 + 260;
          return <line key={i} x1={640 + Math.cos(a) * r1} y1={830 + Math.sin(a) * r1} x2={640 + Math.cos(a) * r2} y2={830 + Math.sin(a) * r2} stroke="rgba(255,220,190,0.6)" strokeWidth="2" />;
        })}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 640px 830px, #FFF4E8 0%, rgba(255,154,77,0.6) 25%, rgba(0,0,0,0) 60%)', opacity: Math.exp(-tr * 5), mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: '#fff', opacity: Math.exp(-tr * 16) * 0.95}} />
    </AbsoluteFill>
  );
};

/* ═════════════ 4 · après l'impact (V5 : animations « interface premium ») ═════════════ */
const Plan: React.FC<{sec: number; a: number; b: number; children: React.ReactNode}> = ({sec, a, b, children}) => {
  if (sec < a - 0.75 || sec > b + 0.9) return null;
  const k = pr(sec, a - 0.7, 0.4), s = pr(sec, b + 0.45, 0.4);
  return <AbsoluteFill style={{opacity: k * (1 - s)}}>{children}</AbsoluteFill>;
};
/* titre : lettres révélées, partie finale en couleur d'accent */
const Titre: React.FC<{sec: number; t: number; a: string; b?: string; accent?: string; size?: number; y?: number}> = ({sec, t, a, b, accent = '#FFFFFF', size = 112, y = 1380}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: size, fontWeight: 650, letterSpacing: -4, lineHeight: 1.1}}>
    <Revele sec={sec} t={t} texte={a} />
    {b && <Revele sec={sec} t={t + a.length * 0.022} texte={b} grad={['#FFFFFF', accent]} />}
  </div>
);
const Pre: React.FC<{sec: number; t: number; children: string; y?: number}> = ({sec, t, children, y = 300}) => (
  <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: MONO, fontSize: 24, letterSpacing: 6, textTransform: 'uppercase'}}>
    <span style={{width: 8, height: 8, borderRadius: 4, background: CUIVRE, boxShadow: `0 0 10px ${CUIVRE}`, opacity: pr(sec, t, 0.3)}} />
    <Revele sec={sec} t={t} texte={children.toUpperCase()} pas={0.012} dur={0.35} grad={['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.45)']} />
  </div>
);
const pointQ = (a: [number, number], c: [number, number], b: [number, number], u: number): [number, number] => [
  (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];

/* — Sion : radar — */
const SceneSion: React.FC<{sec: number}> = ({sec}) => {
  const d = pr(sec, W.studio - 0.2, 1.0, DOUX);
  const cnt = clamp((sec - W.studio) / 1.1);
  const pt: [number, number] = [345, 255];
  return (
    <Plan sec={sec} a={IMPACT + 0.3} b={W.taches - 0.15}>
      <div style={{position: 'absolute', top: 380, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 180, fontWeight: 200, letterSpacing: L(70, 36, pr(sec, W.elzak - 0.1, 1.4, DOUX)), paddingLeft: 36}}>
        <Revele sec={sec} t={W.elzak - 0.12} texte="ELZAK" pas={0.06} dur={0.7} grad={['#FFFFFF', '#A8A2FF']} />
      </div>
      <Ligne sec={sec} t={W.elzak + 0.25} x={290} y={630} w={500} />
      {/* balayage radar */}
      <div style={{position: 'absolute', left: 250, top: 690, width: 580, height: 580, borderRadius: '50%', opacity: d,
        background: `conic-gradient(from ${sec * 110}deg, rgba(255,154,77,0) 0deg, rgba(255,154,77,0) 300deg, rgba(255,154,77,0.22) 359deg, rgba(255,154,77,0) 360deg)`}} />
      <svg width="600" height="600" style={{position: 'absolute', left: 240, top: 680, overflow: 'visible'}}>
        {[90, 170, 250].map((r, i) => <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr(sec, W.studio - 0.2 + i * 0.08, 0.8, DOUX)} />)}
        <circle cx="300" cy="300" r="290" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="6" strokeDasharray="1.2 13.97" opacity={d} />
        <line x1={300 - 290 * d} y1="300" x2={300 + 290 * d} y2="300" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="300" y1={300 - 290 * d} x2="300" y2={300 + 290 * d} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {[0, 1, 2].map((i) => { const ph = (sec * 0.8 + i / 3) % 1; return <circle key={i} cx={pt[0]} cy={pt[1]} r={8 + 70 * ph} fill="none" stroke={CUIVRE} strokeWidth="1.2" opacity={(1 - ph) * 0.8 * pr(sec, W.sion - 0.3, 0.3)} />; })}
        <circle cx={pt[0]} cy={pt[1]} r={7 * pr(sec, W.sion - 0.3, 0.3)} fill={CUIVRE} style={{filter: `drop-shadow(0 0 10px ${CUIVRE})`}} />
        <path d={`M${pt[0]} ${pt[1]} L${pt[0] + 90} ${pt[1] - 90} H${pt[0] + 230}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr(sec, W.sion - 0.2, 0.45, DOUX)} />
      </svg>
      <div style={{position: 'absolute', left: 240 + pt[0] + 100, top: 680 + pt[1] - 150, fontFamily: MONO, color: 'rgba(255,255,255,0.85)', opacity: pr(sec, W.sion, 0.3)}}>
        <div style={{fontSize: 26, letterSpacing: 4}}>SION · VS</div>
        <div style={{fontSize: 20, color: CUIVRE, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>{(46.23 * cnt).toFixed(2)}°N {(7.36 * cnt).toFixed(2)}°E</div>
      </div>
      <Pre sec={sec} t={W.studio} y={1330}>Studio numérique</Pre>
      <Titre sec={sec} t={W.sion - 0.12} a="" b="Sion." accent={CUIVRE} size={160} y={1390} />
    </Plan>
  );
};

/* — Tâches : file d'automatisations — */
const TACHES = ['Relances clients', 'Saisie des heures', 'Factures du mois', 'Rapport hebdomadaire', 'Planning des équipes'];
const SceneTaches: React.FC<{sec: number}> = ({sec}) => {
  const faites = TACHES.filter((_, i) => sec > W.auto - 0.05 + i * 0.1).length;
  const scan = pr(sec, W.auto - 0.4, 0.95, INOUT);
  return (
    <Plan sec={sec} a={W.taches - 0.12} b={W.clients - 0.12}>
      <Pre sec={sec} t={W.taches}>Vos tâches répétitives ?</Pre>
      <div style={{position: 'absolute', inset: 0, transform: `perspective(1600px) rotateY(${-7 + 5 * pr(sec, W.taches, 2.2)}deg) rotateX(4deg)`}}>
        <Cadre id="taches" sec={sec} t={W.taches - 0.3} x={120} y={390} w={840} h={720} accent={VERT}>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '30px 40px 22px', fontFamily: MONO, fontSize: 19, letterSpacing: 4, color: 'rgba(255,255,255,0.5)'}}>
            <span>AUTOMATISATIONS</span><span style={{display: 'flex', alignItems: 'center', gap: 10}}><span style={{width: 8, height: 8, borderRadius: 4, background: faites ? VERT : 'rgba(255,255,255,0.3)', boxShadow: faites ? `0 0 10px ${VERT}` : undefined}} />EXEMPLES</span>
          </div>
          <div style={{height: 1, margin: '0 40px', background: 'rgba(255,255,255,0.08)'}} />
          {TACHES.map((t, i) => {
            const k = pr(sec, W.taches + 0.05 + i * 0.07, 0.5, DOUX);
            const f = pr(sec, W.auto - 0.35 + i * 0.1, 0.3, INOUT);
            const ok = pr(sec, W.auto - 0.05 + i * 0.1, 0.35, DOUX);
            return (
              <div key={t} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 26, height: 112, margin: '0 40px', opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 24}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 6}px)` : undefined, fontFamily: SANS}}>
                <svg width="46" height="46" viewBox="0 0 46 46">
                  <circle cx="23" cy="23" r="21" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
                  <circle cx="23" cy="23" r="21" fill="none" stroke={VERT} strokeWidth="1.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - f} transform="rotate(-90 23 23)" />
                  <path d="M14 23.5l6 6L32 17" fill="none" stroke={VERT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ok} />
                </svg>
                <div style={{flex: 1, fontSize: 34, fontWeight: 500, color: `rgba(255,255,255,${L(0.95, 0.5, ok)})`}}>{t}</div>
                <div style={{fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: ok > 0.5 ? VERT : 'rgba(255,255,255,0.35)'}}>{ok > 0.5 ? 'AUTOMATISÉ' : 'MANUEL'}</div>
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, background: 'rgba(255,255,255,0.06)'}} />
                <div style={{position: 'absolute', left: 0, bottom: 0, height: 1.5, width: `${f * 100}%`, background: `linear-gradient(90deg, rgba(61,220,151,0), ${VERT})`, opacity: 1 - ok * 0.6}} />
              </div>
            );
          })}
          <div style={{position: 'absolute', left: 40, bottom: 26, fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: 'rgba(255,255,255,0.45)'}}>
            <span style={{color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{faites}/5</span> · {faites === 5 ? '0 ACTION MANUELLE' : 'EN COURS'}
          </div>
          {scan > 0 && scan < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: L(80, 680, scan), height: 2, background: `linear-gradient(90deg, rgba(61,220,151,0), ${VERT}, rgba(61,220,151,0))`, boxShadow: `0 0 24px ${VERT}`}} />}
        </Cadre>
      </div>
      <Titre sec={sec} t={W.auto - 0.1} a="" b="Automatisées." accent={VERT} />
    </Plan>
  );
};

/* — Clients : les données convergent vers une fiche — */
const SOURCES: [string, string, number, number][] = [['E-mail', 'mail', -290, -420], ['Tableur', 'table', 290, -420], ['Notes', 'note', -330, 330], ['SMS', 'sms', 330, 330], ['Dossier', 'dossier', 0, -500], ['Appel', 'appel', 0, 470]];
const SceneClients: React.FC<{sec: number}> = ({sec}) => {
  const C: [number, number] = [540, 900];
  const flux = sec - (W.reunis - 0.3);
  const sortie = pr(sec, W.reunis + 0.25, 0.4);
  const fiche = pr(sec, W.reunis + 0.05, 0.6, DOUX);
  const squel = 1 - pr(sec, W.reunis + 0.45, 0.35);
  return (
    <Plan sec={sec} a={W.clients - 0.12} b={W.outils - 0.12}>
      <Pre sec={sec} t={W.clients} y={250}>Vos clients ?</Pre>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        {SOURCES.map(([n, , dx, dy], i) => {
          const A: [number, number] = [C[0] + dx, C[1] + dy], Q: [number, number] = [C[0] + dx * 0.15 + (dy > 0 ? 120 : -120), C[1] + dy * 0.55];
          const tr = pr(sec, W.clients + 0.1 + i * 0.05, 0.6, DOUX);
          return (
            <g key={n}>
              <path d={`M${A[0]} ${A[1]} Q${Q[0]} ${Q[1]} ${C[0]} ${C[1]}`} fill="none" stroke="rgba(150,150,255,0.25)" strokeWidth="1.2" strokeDasharray="3 7" pathLength={1} opacity={tr * (1 - sortie)} />
              {flux > 0 && [0, 1, 2].map((j) => {
                const u = clamp((flux - i * 0.04 - j * 0.12) / 0.45);
                if (u <= 0 || u >= 1) return null;
                const [px, py] = pointQ(A, Q, C, P(u, 0, 1, IN));
                return <circle key={j} cx={px} cy={py} r="4" fill="#fff" style={{filter: 'drop-shadow(0 0 8px #B9B4FF)'}} />;
              })}
            </g>
          );
        })}
      </svg>
      {SOURCES.map(([n, ic, dx, dy], i) => {
        const k = pr(sec, W.clients - 0.35 + i * 0.06, 0.5, DOUX);
        return (
          <div key={n} style={{position: 'absolute', left: C[0] + dx - 110, top: C[1] + dy - 38, width: 220, height: 76, borderRadius: 18, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.03)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: SANS, fontSize: 27, color: 'rgba(255,255,255,0.85)',
            opacity: clamp(k * 1.5) * (1 - sortie), transform: `translateY(${(1 - k) * 20}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined}}>
            <Icone nom={ic} taille={30} k={k} />{n}
          </div>
        );
      })}
      <div style={{position: 'absolute', inset: 0, transform: `perspective(1600px) rotateX(${L(14, 3, fiche)}deg)`}}>
        <Cadre id="fiche" sec={sec} t={W.reunis + 0.05} x={170} y={680} w={740} h={440} accent={VIOLET}>
          <div style={{position: 'absolute', top: 26, right: 30, display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: VERT, opacity: pr(sec, W.reunis + 0.6, 0.3)}}>
            <span style={{width: 7, height: 7, borderRadius: 4, background: VERT, boxShadow: `0 0 8px ${VERT}`, opacity: 0.5 + 0.5 * Math.sin(sec * 6)}} />SYNCHRONISÉ
          </div>
          {/* squelette de chargement puis contenu */}
          <div style={{position: 'absolute', inset: 0, padding: '36px 40px', opacity: squel}}>
            {[[96, 96, 48], [320, 30, 8], [200, 20, 6]].map(([w, h, r], i) => <div key={i} style={{position: i === 0 ? 'absolute' : 'relative', left: i ? 124 : 0, top: i === 1 ? 14 : i === 2 ? 30 : 0, width: w, height: h, borderRadius: r, background: `linear-gradient(90deg, rgba(255,255,255,0.05), rgba(255,255,255,0.14) ${50 + 50 * Math.sin(sec * 5)}%, rgba(255,255,255,0.05))`}} />)}
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 40, top: 200 + i * 66, width: 540 - i * 80, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.07)'}} />)}
          </div>
          <div style={{position: 'absolute', inset: 0, padding: '36px 40px', opacity: 1 - squel, fontFamily: SANS, color: '#fff'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
              <svg width="96" height="96" viewBox="0 0 96 96">
                <defs><linearGradient id="anneauMK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={VIOLET} /><stop offset="1" stopColor={BLEU} /></linearGradient></defs>
                <circle cx="48" cy="48" r="45" fill="rgba(123,108,255,0.08)" stroke="url(#anneauMK)" strokeWidth="2" />
                <text x="48" y="58" textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="30" fontWeight="600" letterSpacing="1">MK</text>
              </svg>
              <div>
                <div style={{fontSize: 40, fontWeight: 650, letterSpacing: -0.5}}>M. Keller</div>
                <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: 'rgba(255,255,255,0.45)', marginTop: 6}}>FICHE CLIENT · EXEMPLE</div>
              </div>
            </div>
            <div style={{height: 1, background: 'rgba(255,255,255,0.08)', margin: '28px 0 8px'}} />
            {([['mail', 'E-mail reçu'], ['devis', 'Devis envoyé'], ['factures', 'Facture réglée']] as const).map(([ic, t], i) => {
              const k = pr(sec, W.reunis + 0.55 + i * 0.1, 0.45, DOUX);
              return (
                <div key={t} style={{display: 'flex', alignItems: 'center', gap: 18, height: 66, fontSize: 27, color: 'rgba(255,255,255,0.85)', opacity: k, transform: `translateX(${(1 - k) * 20}px)`}}>
                  <Icone nom={ic} taille={28} k={k} c="#B9B4FF" />{t}
                  <span style={{marginLeft: 'auto', width: 7, height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.3)'}} />
                </div>
              );
            })}
          </div>
        </Cadre>
      </div>
      <Titre sec={sec} t={W.reunis + 0.3} a="Au même " b="endroit." accent={VIOLET} />
    </Plan>
  );
};

/* — Outils : réseau connecté autour d'un cœur — */
const OUT4: [string, string, number, number][] = [['Clients', 'clients', 250, 570], ['Devis', 'devis', 830, 570], ['Planning', 'planning', 250, 1190], ['Factures', 'factures', 830, 1190]];
const SceneOutils: React.FC<{sec: number}> = ({sec}) => {
  const H: [number, number] = [540, 880];
  const lie = pr(sec, W.connectes - 0.2, 0.55, DOUX);
  const coeur = pr(sec, W.outils - 0.1, 0.6, DOUX);
  const onde = sec > W.connectes + 0.2 ? (sec - W.connectes - 0.2) : -1;
  return (
    <Plan sec={sec} a={W.outils - 0.12} b={W.fidu - 0.12}>
      <Pre sec={sec} t={W.outils}>Vos outils ?</Pre>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs><linearGradient id="lienO" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="880" y2="0"><stop offset="0" stopColor={BLEU} /><stop offset="1" stopColor={VIOLET} /></linearGradient></defs>
        {/* anneau extérieur entre les outils */}
        <rect x="250" y="570" width="580" height="620" rx="0" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 10" opacity={lie} />
        {OUT4.map(([n, , x, y], i) => {
          const Q: [number, number] = [(H[0] + x) / 2 + (i % 2 ? 60 : -60), (H[1] + y) / 2];
          const base = pr(sec, W.outils + 0.15 + i * 0.07, 0.6, DOUX);
          return (
            <g key={n}>
              <path d={`M${H[0]} ${H[1]} Q${Q[0]} ${Q[1]} ${x} ${y}`} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - base} />
              <path d={`M${H[0]} ${H[1]} Q${Q[0]} ${Q[1]} ${x} ${y}`} fill="none" stroke="url(#lienO)" strokeWidth="2.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - lie} style={{filter: 'drop-shadow(0 0 6px rgba(123,108,255,0.9))'}} />
              {lie > 0.9 && [0, 1].map((j) => {
                const u = (sec * 0.9 + i * 0.23 + j * 0.5) % 1;
                const [px, py] = j ? pointQ([x, y], Q, H, u) : pointQ(H, Q, [x, y], u);
                return <circle key={j} cx={px} cy={py} r="4.5" fill="#fff" style={{filter: 'drop-shadow(0 0 8px #fff)'}} />;
              })}
            </g>
          );
        })}
        {onde >= 0 && onde < 1 && <circle cx={H[0]} cy={H[1]} r={80 + 560 * P(onde, 0, 1, OUT)} fill="none" stroke="rgba(185,180,255,0.6)" strokeWidth="1.5" opacity={1 - onde} />}
      </svg>
      {/* cœur */}
      <div style={{position: 'absolute', left: H[0] - 95, top: H[1] - 95, width: 190, height: 190, borderRadius: '50%', border: '1px dashed rgba(185,180,255,0.45)', transform: `rotate(${sec * 30}deg) scale(${coeur})`}} />
      <div style={{position: 'absolute', left: H[0] - 50, top: H[1] - 50, width: 100, height: 100, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: coeur, transform: `scale(${L(0.8, 1, coeur)})`, boxShadow: `0 0 ${40 + 40 * lie}px rgba(123,108,255,0.6)`}}>
        <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 78, height: 78}} />
      </div>
      {OUT4.map(([n, ic, x, y], i) => {
        const k = pr(sec, W.outils + i * 0.07, 0.55, DOUX);
        const on = pr(sec, W.connectes + 0.1 + i * 0.05, 0.35);
        return (
          <div key={n} style={{position: 'absolute', left: x - 85, top: y - 85, width: 170, height: 170, opacity: clamp(k * 1.5), filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined, transform: `translateY(${(1 - k) * 20}px)`}}>
            <svg width="170" height="170" style={{position: 'absolute', inset: 0}}>
              <circle cx="85" cy="85" r="80" fill="rgba(10,10,16,0.9)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
              <circle cx="85" cy="85" r="80" fill="none" stroke={BLEU} strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on} transform="rotate(-90 85 85)" style={{filter: `drop-shadow(0 0 8px ${BLEU})`}} />
            </svg>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icone nom={ic} taille={58} k={k} c={on > 0.5 ? '#fff' : 'rgba(255,255,255,0.8)'} /></div>
            <div style={{position: 'absolute', top: 186, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: 'rgba(255,255,255,0.7)'}}>{n.toUpperCase()}</div>
            <div style={{position: 'absolute', top: 216, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: VERT, opacity: on}}>● CONNECTÉ</div>
          </div>
        );
      })}
      <Titre sec={sec} t={W.connectes - 0.1} a="Enfin " b="connectés." accent={BLEU} y={1440} />
    </Plan>
  );
};

/* — Secteurs : un panneau par secteur, alignés en couloir — */
const SECTEURS: [string, number, string][] = [['Fiduciaires', W.fidu, BLEU], ['Régies', W.regies, VIOLET], ['Garages', W.garages, CUIVRE], ['Artisans', W.artisans, VERT]];
const SceneSecteur: React.FC<{sec: number; i: number}> = ({sec, i}) => {
  if (sec < W.fidu - 0.9 || sec > W.code + 0.6) return null;
  const [mot, t, c] = SECTEURS[i];
  const t0 = t - 0.4;
  return (
    <AbsoluteFill style={{opacity: pr(sec, W.fidu - 0.85, 0.35) * (1 - pr(sec, W.code + 0.1, 0.4))}}>
      <AbsoluteFill style={{background: `radial-gradient(45% 20% at 50% 45%, ${c}22 0%, rgba(0,0,0,0) 70%)`, opacity: pr(sec, t0, 0.5)}} />
      {i === 0 && <Pre sec={sec} t={W.fidu - 0.45} y={600}>On code pour les</Pre>}
      <div style={{position: 'absolute', top: 680, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: 6, color: c, opacity: pr(sec, t0 + 0.1, 0.3)}}>{`SECTEUR ${String(i + 1).padStart(2, '0')} / 04`}</div>
      <div style={{position: 'absolute', top: 730, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 190, fontWeight: 650, letterSpacing: -7}}>
        <Revele sec={sec} t={t0} texte={mot} pas={0.028} dur={0.45} grad={['#FFFFFF', c]} />
      </div>
      <Ligne sec={sec} t={t0 + 0.2} x={240} y={990} w={600} c={c} />
      <div style={{position: 'absolute', top: 1015, width: '100%', display: 'flex', justifyContent: 'center', gap: 10}}>
        {SECTEURS.map((sct, j) => <div key={j} style={{width: 46, height: 3, background: j === i ? sct[2] : 'rgba(255,255,255,0.15)', opacity: j === i ? pr(sec, t0 + 0.2, 0.3) : 1}} />)}
      </div>
    </AbsoluteFill>
  );
};

/* — Code : éditeur + terminal de compilation — */
const CODE: [string, string][][] = [
  [['const ', '#C792EA'], ['logiciel', '#FFFFFF'], [' = ', '#89DDFF'], ['surMesure', '#82AAFF'], ['({', '#89DDFF']],
  [['  pour', '#F07178'], [': ', '#89DDFF'], ["'votre entreprise'", '#C3E88D'], [',', '#89DDFF']],
  [['  process', '#F07178'], [': ', '#89DDFF'], ['lesVôtres', '#82AAFF'], [',', '#89DDFF']],
  [['  attente', '#F07178'], [': ', '#89DDFF'], ['0', '#F78C6C'], [',', '#89DDFF']],
  [['})', '#89DDFF']],
];
const SceneCode: React.FC<{sec: number}> = ({sec}) => {
  const lignes = CODE.map((l) => l.reduce((b, p) => b + p[0].length, 0));
  const total = lignes.reduce((a, b) => a + b, 0);
  const tape = Math.round(clamp((sec - W.code - 0.05) / 1.0) * total);
  let cumul = 0, active = 0;
  lignes.forEach((n, i) => { if (tape > cumul) active = i; cumul += n; });
  let reste = tape;
  const build = pr(sec, W.exact - 0.15, 0.85, INOUT);
  const fini = pr(sec, W.entreprise - 0.15, 0.35);
  return (
    <Plan sec={sec} a={W.code - 0.12} b={W.elzak2 - 0.15}>
      <div style={{position: 'absolute', inset: 0, transform: `perspective(1800px) rotateY(${L(-12, -4, pr(sec, W.code, 2.5))}deg) rotateX(4deg)`}}>
        <Cadre id="code" sec={sec} t={W.code - 0.3} x={100} y={400} w={880} h={760} accent={BLEU} fond="rgba(10,10,16,0.92)">
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '22px 28px', borderBottom: '1px solid rgba(255,255,255,0.07)'}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, border: '1.5px solid rgba(255,255,255,0.25)'}} />)}
            <div style={{marginLeft: 18, fontFamily: MONO, fontSize: 19, color: 'rgba(255,255,255,0.55)'}}>votre-logiciel.ts</div>
            <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: 'rgba(255,255,255,0.35)'}}>TYPESCRIPT</div>
          </div>
          <div style={{position: 'relative', padding: '24px 0', fontFamily: MONO, fontSize: 31, lineHeight: '56px'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 24 + active * 56, height: 56, background: 'rgba(77,141,255,0.08)', borderLeft: `2px solid ${BLEU}`, opacity: 1 - build}} />
            {CODE.map((l, i) => (
              <div key={i} style={{position: 'relative', height: 56, display: 'flex', paddingLeft: 28}}>
                <span style={{width: 50, color: i === active ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)'}}>{i + 1}</span>
                {l.map(([txt, c], j) => { const vis = txt.slice(0, Math.max(0, reste)); reste -= txt.length; return <span key={j} style={{color: c, whiteSpace: 'pre'}}>{vis}</span>; })}
                {i === active && build < 0.5 && <span style={{width: 3, height: 38, marginTop: 9, background: '#fff', opacity: Math.floor(sec * 2.5) % 2 ? 1 : 0.2}} />}
              </div>
            ))}
          </div>
          {/* terminal */}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.35)', padding: '26px 30px', fontFamily: MONO, fontSize: 24, color: 'rgba(255,255,255,0.7)', opacity: pr(sec, W.exact - 0.4, 0.3)}}>
            <div><span style={{color: BLEU}}>›</span> elzak build</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22}}>
              <div style={{flex: 1, height: 3, background: 'rgba(255,255,255,0.08)'}}><div style={{width: `${build * 100}%`, height: '100%', background: `linear-gradient(90deg, ${BLEU}, ${VERT})`, boxShadow: `0 0 10px ${BLEU}`}} /></div>
              <span style={{width: 70, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{Math.round(build * 100)}%</span>
            </div>
            <div style={{marginTop: 26, color: VERT, opacity: fini, transform: `translateY(${(1 - fini) * 10}px)`}}>✓ Compilé · votre logiciel est prêt</div>
          </div>
        </Cadre>
      </div>
      <Titre sec={sec} t={W.exact - 0.1} a="Le logiciel " b="exact." accent={CUIVRE} y={1290} />
    </Plan>
  );
};

/* — Signature — */
const Signature: React.FC<{sec: number}> = ({sec}) => {
  const mots: [string, number][] = [['SUR MESURE', W.mesure], ['RAPIDE', W.rapide], ['SANS ATTENTE', W.attente]];
  const fin = pr(sec, W.fin, 0.6, INOUT);
  const marque = pr(sec, W.fin + 0.15, 0.7, DOUX);
  return (
    <AbsoluteFill style={{fontFamily: SANS}}>
      <AbsoluteFill style={{opacity: 1 - fin, filter: fin > 0.02 ? `blur(${fin * 14}px)` : undefined}}>
        <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontSize: 190, fontWeight: 200, letterSpacing: L(70, 38, pr(sec, W.elzak2 - 0.12, 1.4, DOUX)), paddingLeft: 38}}>
          <Revele sec={sec} t={W.elzak2 - 0.12} texte="ELZAK" pas={0.06} dur={0.7} grad={['#FFFFFF', '#A8A2FF']} />
        </div>
        <Ligne sec={sec} t={W.elzak2 + 0.2} x={240} y={935} w={600} />
        <div style={{position: 'absolute', top: 970, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: MONO, fontSize: 27, letterSpacing: 6}}>
          {mots.map(([m, t], i) => (
            <React.Fragment key={m}>
              {i > 0 && <span style={{width: 1, height: 26, background: 'rgba(255,255,255,0.3)', opacity: pr(sec, t - 0.1, 0.3)}} />}
              <Revele sec={sec} t={t - 0.1} texte={m} pas={0.015} dur={0.35} grad={['#FFFFFF', 'rgba(255,255,255,0.7)']} />
            </React.Fragment>
          ))}
        </div>
        <Pilule sec={sec} t={W.ecrivez - 0.1} y={1110} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: fin}}>
        <svg width="400" height="400" style={{position: 'absolute', left: 340, top: 500, overflow: 'visible', opacity: marque}}>
          <circle cx="200" cy="200" r="180" fill="none" stroke="rgba(123,108,255,0.5)" strokeWidth="1.5" pathLength={1} strokeDasharray="0.3 0.2" strokeDashoffset={sec * 0.12} />
          <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" pathLength={1} strokeDasharray="0.12 0.13" strokeDashoffset={-sec * 0.2} />
        </svg>
        <div style={{position: 'absolute', left: 540 - 110, top: 590, width: 220, height: 220, borderRadius: 60, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${L(0.85, 1, marque)})`, opacity: marque, boxShadow: '0 0 100px rgba(123,108,255,0.55)'}}>
          <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 168, height: 168}} />
        </div>
        <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontSize: 70, fontWeight: 300, letterSpacing: 18, paddingLeft: 18}}><Revele sec={sec} t={W.fin + 0.35} texte="ELZAK" pas={0.05} grad={['#FFFFFF', '#A8A2FF']} /></div>
        <div style={{position: 'absolute', top: 1062, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 23, letterSpacing: 4}}><Revele sec={sec} t={W.fin + 0.55} texte="STUDIO NUMÉRIQUE · SION · ELZAK.CH" pas={0.01} dur={0.3} grad={['rgba(255,255,255,0.65)', 'rgba(255,255,255,0.5)']} /></div>
        <Pilule sec={sec} t={W.fin + 0.7} y={1150} petit />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/* bouton d'appel : contour qui se dessine + lumière qui tourne */
const Pilule: React.FC<{sec: number; t: number; y: number; petit?: boolean}> = ({sec, t, y, petit}) => {
  const w = petit ? 560 : 680, h = petit ? 84 : 100;
  const k = pr(sec, t, 0.7, DOUX), f = pr(sec, t + 0.2, 0.5, DOUX);
  return (
    <div style={{position: 'absolute', left: 540 - w / 2, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: 'rgba(255,255,255,0.04)', opacity: f, boxShadow: `0 0 ${50 * f}px rgba(255,154,77,0.25)`}} />
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx={h / 2 - 0.75} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
        <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx={h / 2 - 0.75} fill="none" stroke={CUIVRE} strokeWidth="2.5" pathLength={1} strokeDasharray="0.12 0.88" strokeDashoffset={-(sec * 0.35) % 1} opacity={f} style={{filter: `drop-shadow(0 0 6px ${CUIVRE})`}} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: petit ? 31 : 37, color: '#fff', opacity: f, filter: f < 0.98 ? `blur(${(1 - f) * 6}px)` : undefined}}>
        Écrivez&nbsp;<b style={{...degrade('#FFE0C4', CUIVRE)}}>« IMPACT »</b>&nbsp;en message
      </div>
    </div>
  );
};

/* ═════════════ le monde 3D et la caméra ═════════════ */
type Pose = {x: number; z: number; ry: number};
const POSES: Record<string, Pose> = {
  balle: {x: 0, z: 0, ry: 0},
  tel: {x: 2300, z: -1100, ry: -40},
  sion: {x: 0, z: -3700, ry: 0},
  taches: {x: -2300, z: -5000, ry: 42},
  clients: {x: -1500, z: -7800, ry: -12},
  outils: {x: 1300, z: -9700, ry: -40},
  s0: {x: 800, z: -11900, ry: -10},
  s1: {x: -400, z: -13400, ry: 12},
  s2: {x: 700, z: -14900, ry: -8},
  s3: {x: -300, z: -16400, ry: 8},
  code: {x: 2300, z: -18300, ry: -44},
  fin: {x: 0, z: -20700, ry: 0},
};
// [début du mouvement, arrivée, destination]
const TRAJETS: [number, number, string][] = [
  [v(6.45), v(7.25), 'tel'], [v(15.55), v(16.45), 'balle'], [IMPACT + 0.08, W.elzak - 0.02, 'sion'],
  [W.taches - 0.12, W.taches + 0.42, 'taches'], [W.clients - 0.5, W.clients + 0.05, 'clients'], [W.outils - 0.5, W.outils + 0.05, 'outils'],
  [W.fidu - 0.55, W.fidu + 0.0, 's0'], [W.regies - 0.38, W.regies + 0.02, 's1'], [W.garages - 0.36, W.garages + 0.02, 's2'], [W.artisans - 0.36, W.artisans + 0.02, 's3'],
  [W.code - 0.5, W.code + 0.05, 'code'], [W.elzak2 - 0.5, W.elzak2 + 0.05, 'fin'],
];
const camera = (sec: number) => {
  let a = POSES.balle, b = POSES.balle, k = 0, d0 = 0, d1 = 1;
  for (const [t0, t1, nom] of TRAJETS) {
    if (sec >= t1) { a = b = POSES[nom]; k = 0; }
    else if (sec >= t0) { b = POSES[nom]; d0 = t0; d1 = t1; k = clamp((sec - t0) / (t1 - t0)); break; }
    else break;
  }
  const e = P(k, 0, 1, INOUT);
  const vol = Math.sin(Math.PI * k);
  const sens = Math.sign((b.ry - a.ry) || (b.x - a.x) || 1);
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  // respiration lente pendant les plans fixes : léger travelling avant + petite orbite
  const tenue = sec - (k === 0 ? 0 : d0);
  let ry = L(a.ry, b.ry, e) + 3.5 * Math.sin(sec * 0.45) - sens * 6 * vol;
  let back = Math.min(420, dist * 0.12) * vol - 60 * Math.sin(sec * 0.35);
  // approche de la balle avant l'impact
  back -= 140 * pr(sec, IMPACT - 1.3, 1.3, IN) * (sec < IMPACT + 0.1 ? 1 : 0);
  if (sec < v(6.45)) { back += L(380, 0, pr(sec, 0, v(6.4), INOUT)); ry += L(10, 0, pr(sec, 0, v(6.4), INOUT)); }
  void tenue; void d1;
  return {x: L(a.x, b.x, e), z: L(a.z, b.z, e), ry, rx: -2 + 1.5 * Math.sin(sec * 0.3) + 4 * vol, roll: -sens * 3.5 * vol, back};
};

const SOL_Y = 1180;
const Panneau: React.FC<{p: Pose; lueur?: string; children: React.ReactNode}> = ({p, lueur = VIOLET, children}) => (
  <div style={{position: 'absolute', left: -540, top: -960, width: 1080, height: 1920, transform: `translate3d(${p.x}px, 0px, ${p.z}px) rotateY(${p.ry}deg)`}}>
    <AbsoluteFill style={{background: `radial-gradient(42% 26% at 50% 48%, ${lueur}1F 0%, rgba(0,0,0,0) 70%)`}} />
    {children}
  </div>
);
/* sol quadrillé : une dalle qui suit la caméra par pas entiers de la grille, donc immobile dans le monde */
const Sol: React.FC<{cx: number; cz: number; ry: number}> = ({cx, cz, ry}) => {
  const G = 150, T = 7200;
  const fx = cx - Math.sin((ry * Math.PI) / 180) * 1400, fz = cz + Math.cos((ry * Math.PI) / 180) * 1400 - 1400;
  const sx = Math.round(fx / G) * G, sz = Math.round(fz / G) * G;
  return (
    <div style={{position: 'absolute', left: -T / 2, top: -T / 2, width: T, height: T, transform: `translate3d(${sx}px, ${SOL_Y}px, ${sz}px) rotateX(90deg)`,
      backgroundImage: 'linear-gradient(rgba(150,160,255,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(150,160,255,0.16) 2px, transparent 2px)', backgroundSize: `${G}px ${G}px`, backgroundPosition: `${T / 2}px ${T / 2}px`,
      WebkitMaskImage: `radial-gradient(closest-side at ${50 + ((fx - sx) / T) * 100}% ${50 + ((fz - sz) / T) * 100}%, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 100%)`, maskImage: `radial-gradient(closest-side at ${50 + ((fx - sx) / T) * 100}% ${50 + ((fz - sz) / T) * 100}%, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 100%)`}} />
  );
};
/* chemin lumineux au sol qui relie les scènes, avec une impulsion de lumière pendant chaque trajet */
const ORDRE = ['balle', 'tel', 'balle', 'sion', 'taches', 'clients', 'outils', 's0', 's1', 's2', 's3', 'code', 'fin'];
const Chemin: React.FC<{sec: number}> = ({sec}) => (
  <>
    {ORDRE.slice(1).map((nom, i) => {
      const A = POSES[ORDRE[i]], B = POSES[nom];
      const dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz);
      if (len < 1) return null;
      const ang = (Math.atan2(-dz, dx) * 180) / Math.PI;
      const [t0, t1] = TRAJETS[i];
      const k = clamp((sec - t0) / (t1 - t0));
      const allume = sec >= t0;
      return (
        <div key={i} style={{position: 'absolute', left: -len / 2, top: -3, width: len, height: 6, transform: `translate3d(${(A.x + B.x) / 2}px, ${SOL_Y - 2}px, ${(A.z + B.z) / 2}px) rotateY(${ang}deg) rotateX(90deg)`,
          background: allume ? `linear-gradient(90deg, rgba(123,108,255,0.55) 0%, rgba(123,108,255,0.55) ${k * 100 - 8}%, #FFFFFF ${k * 100}%, rgba(123,108,255,0.12) ${k * 100 + 1}%)` : 'rgba(123,108,255,0.12)',
          boxShadow: allume ? '0 0 18px rgba(123,108,255,0.8)' : undefined, borderRadius: 3}} />
      );
    })}
    {Object.entries(POSES).map(([nom, p]) => (
      <div key={nom} style={{position: 'absolute', left: -260, top: -260, width: 520, height: 520, borderRadius: '50%', transform: `translate3d(${p.x}px, ${SOL_Y - 3}px, ${p.z}px) rotateX(90deg) rotateZ(${sec * 20}deg)`,
        border: '2px solid rgba(123,108,255,0.35)', borderTopColor: 'rgba(255,255,255,0.8)', boxShadow: '0 0 30px rgba(123,108,255,0.25), inset 0 0 30px rgba(123,108,255,0.2)'}} />
    ))}
  </>
);
/* poussière lumineuse dans l'espace : donne la profondeur pendant les mouvements */
const POUSSIERE = Array.from({length: 150}, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return {x: (r(1) - 0.5) * 8000, y: -1300 + r(2) * 2300, z: 1500 - r(3) * 23500, s: 3 + r(4) * 5, c: r(5) < 0.2 ? CUIVRE : r(5) < 0.6 ? '#B9B4FF' : '#FFFFFF', ph: r(6) * 6.28};
});
const Poussiere: React.FC<{sec: number}> = ({sec}) => (
  <>
    {POUSSIERE.map((d, i) => (
      <div key={i} style={{position: 'absolute', left: -d.s / 2, top: -d.s / 2, width: d.s, height: d.s, borderRadius: '50%', background: d.c, boxShadow: `0 0 ${d.s * 3}px ${d.c}`,
        opacity: 0.35 + 0.35 * Math.sin(sec * 1.3 + d.ph), transform: `translate3d(${d.x}px, ${d.y + 40 * Math.sin(sec * 0.4 + d.ph)}px, ${d.z}px)`}} />
    ))}
  </>
);

/* ═════════════ assemblage ═════════════ */
export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const fil = pr(sec, v(2.95), 0.35) * (1 - pr(sec, v(4.35), 0.35));
  const coups: [number, number][] = [[IMPACT, 30], [W.sion, 6], [W.auto, 6], [W.reunis + 0.3, 6], [W.connectes, 6], [W.fidu, 7], [W.regies, 7], [W.garages, 7], [W.artisans, 7], [W.exact, 6], [W.elzak2, 6], [W.ecrivez, 5]];
  const shake = coups.reduce((m, [t, a], i) => (sec >= t ? Math.max(m, Math.exp(-(sec - t) * (i === 0 ? 6 : 13)) * a) : m), 0);
  const teinte = sec > IMPACT ? Math.exp(-(sec - IMPACT) * 1.5) : pr(sec, IMPACT - 2, 2, IN) * 0.6;
  const c = camera(sec);
  const voir = (t0: number, t1: number) => sec >= t0 && sec <= t1;
  return (
    <Fonts>
      <AbsoluteFill style={{background: NOIR, overflow: 'hidden'}}>
        <Fond sec={sec} teinte={teinte} fil={fil} />
        <AbsoluteFill style={{transform: `translate(${Math.sin(sec * 61) * shake}px, ${Math.cos(sec * 47) * shake}px)`}}>
          <AbsoluteFill style={{perspective: '1400px'}}>
            <div style={{position: 'absolute', left: 540, top: 960, width: 0, height: 0, transformStyle: 'preserve-3d',
              transform: `translateZ(${-c.back}px) rotateZ(${c.roll}deg) rotateX(${c.rx}deg) rotateY(${-c.ry}deg) translate3d(${-c.x}px, 0px, ${-c.z}px)`}}>
              <Sol cx={c.x} cz={c.z} ry={c.ry} />
              <Chemin sec={sec} />
              <Poussiere sec={sec} />
              {voir(0, IMPACT + 0.38) && (
                <Panneau p={POSES.balle}>
                  {sec < IMPACT && <SceneBalle sec={sec} fil={fil} />}
                  <Impact sec={sec} couche="monde" />
                </Panneau>
              )}
              {voir(v(6.3), v(16.9)) && <Panneau p={POSES.tel} lueur={BLEU}><Telephone sec={sec} /></Panneau>}
              {voir(IMPACT, W.taches + 1) && <Panneau p={POSES.sion} lueur={CUIVRE}><SceneSion sec={sec} /></Panneau>}
              {voir(W.taches - 0.9, W.clients + 1) && <Panneau p={POSES.taches} lueur={VERT}><SceneTaches sec={sec} /></Panneau>}
              {voir(W.clients - 0.9, W.outils + 1) && <Panneau p={POSES.clients}><SceneClients sec={sec} /></Panneau>}
              {voir(W.outils - 0.9, W.fidu + 1) && <Panneau p={POSES.outils} lueur={BLEU}><SceneOutils sec={sec} /></Panneau>}
              {(['s0', 's1', 's2', 's3'] as const).map((nom, i) => voir(W.fidu - 0.9, W.code + 0.7) && <Panneau key={nom} p={POSES[nom]} lueur={SECTEURS[i][2]}><SceneSecteur sec={sec} i={i} /></Panneau>)}
              {voir(W.code - 0.9, W.elzak2 + 1) && <Panneau p={POSES.code} lueur={BLEU}><SceneCode sec={sec} /></Panneau>}
              {sec > W.elzak2 - 0.9 && <Panneau p={POSES.fin}><Signature sec={sec} /></Panneau>}
            </div>
          </AbsoluteFill>
          <Impact sec={sec} couche="ecran" />
        </AbsoluteFill>
        {/* vignette */}
        <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)', pointerEvents: 'none'}} />
        <Hud sec={sec} />
      </AbsoluteFill>
    </Fonts>
  );
};

const SFX: [number, string, number][] = [
  [0, 'impact/sfx_balle.wav', 0.55],
  [v(2.95), 'tech/sfx_whoosh.wav', 0.2], [v(4.35), 'tech/sfx_whoosh.wav', 0.2], [v(7.2), 'tech/sfx_whoosh.wav', 0.3],
  [v(10.8), 'tech/sfx_whoosh.wav', 0.25], [v(10.9), 'tech/sfx_bulle.wav', 0.25], [v(12.15), 'tech/sfx_bulle.wav', 0.25], [v(13.75), 'tech/sfx_bulle.wav', 0.25],
  [v(15.75), 'tech/sfx_whoosh.wav', 0.3], [IMPACT - 0.55, 'tech/sfx_whoosh.wav', 0.45], [IMPACT, 'impact/sfx_impact.wav', 0.9],
  [W.elzak - 0.1, 'tech/sfx_logo.wav', 0.3], [W.sion, 'tech/sfx_bulle.wav', 0.3],
  [W.taches - 0.12, 'tech/sfx_whoosh.wav', 0.22], [W.auto, 'tech/sfx_bulle.wav', 0.32],
  [W.clients - 0.12, 'tech/sfx_whoosh.wav', 0.22], [W.reunis + 0.2, 'tech/sfx_bulle.wav', 0.32],
  [W.outils - 0.12, 'tech/sfx_whoosh.wav', 0.22], [W.connectes, 'tech/sfx_bulle.wav', 0.32],
  [W.fidu - 0.08, 'impact/sfx_impact.wav', 0.2], [W.regies - 0.08, 'impact/sfx_impact.wav', 0.2], [W.garages - 0.08, 'impact/sfx_impact.wav', 0.2], [W.artisans - 0.08, 'impact/sfx_impact.wav', 0.2],
  [W.code - 0.12, 'tech/sfx_whoosh.wav', 0.22], [W.entreprise - 0.1, 'tech/sfx_bulle.wav', 0.32],
  [W.elzak2 - 0.12, 'tech/sfx_whoosh.wav', 0.28], [W.ecrivez, 'tech/sfx_bulle.wav', 0.38], [W.fin + 0.15, 'tech/sfx_logo.wav', 0.42],
];

export const ImpactFilm5: React.FC<{musique?: boolean}> = ({musique = false}) => (
  <AbsoluteFill>
    <Images />
    <Sequence from={Math.round(V0 * FPS)}><Audio src={staticFile('impact/voix_impact_v3.mp3')} /></Sequence>
    {/* contrôle : la musique démarre avec la voix et monte doucement sur 3,5 s */}
    {musique && (
      <Sequence from={Math.round(V0 * FPS)}>
        <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * Math.pow(clamp(fr / (3.5 * FPS)), 1.6) * clamp((TOTAL - V0 * FPS - fr) / 25)} />
      </Sequence>
    )}
    {SFX.map(([t, src, vol], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={src.includes('balle') ? 26 * FPS : 2 * FPS}>
        <Audio src={staticFile(src)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Impact » V6 — fond sobre ; la balle avance vraiment (comme la référence) ; son de la balle recréé d'après la référence ;
// après l'impact, un parcours de drone entre des installations où chaque animation montre une action (Film5.tsx inchangé).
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
const Fond: React.FC<{sec: number; teinte: number; fil: number}> = ({teinte}) => (
  <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 42%, #131317 0%, #0A0A0D 55%, #050506 100%)'}}>
    <AbsoluteFill style={{background: `radial-gradient(60% 40% at 50% 50%, rgba(255,154,77,${0.10 * teinte}) 0%, rgba(0,0,0,0) 70%)`}} />
    {/* tramage statique quasi invisible : évite les bandes dans les dégradés sombres */}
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
const balleX = (sec: number) => {
  const u = clamp(sec / 10);
  const avance = L(-80, 548, 0.45 * u + 0.55 * (1 - (1 - u) ** 2));
  return L(avance + 14 * clamp((sec - 10) / (IMPACT - 10.6)), 598, pr(sec, IMPACT - 0.55, 0.55, IN));
};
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

/* ═════════════ 4 · après l'impact : des installations dans l'espace, visitées par un drone ═════════════ */
const SOL = 960;
const Objet: React.FC<{x: number; y: number; z: number; ry?: number; rx?: number; w: number; h: number; origine?: string; children?: React.ReactNode}> = ({x, y, z, ry = 0, rx = 0, w, h, origine, children}) => (
  <div style={{position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateX(${rx}deg)`, transformOrigin: origine}}>{children}</div>
);
const Etiq: React.FC<{c?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({c = 'rgba(255,255,255,0.45)', children, style}) => (
  <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: c, ...style}}>{children}</div>
);
const suit = (pts: [number, number][], u: number): [number, number] => { // point le long d'une polyligne (0→1)
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = clamp(u) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [L(pts[i][0], pts[i + 1][0], k), L(pts[i][1], pts[i + 1][1], k)]; } d -= seg[i]; }
  return pts[pts.length - 1];
};

/* — A · ELZAK, puis le regard descend vers Sion — */
const SionTitre: React.FC<{sec: number}> = ({sec}) => (
  <Objet x={0} y={-250} z={-3900} w={1400} h={520}>
    <div style={{position: 'absolute', top: 30, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 200, fontWeight: 200, letterSpacing: L(80, 40, pr(sec, W.elzak - 0.1, 1.4, DOUX)), paddingLeft: 40}}>
      <Revele sec={sec} t={W.elzak - 0.12} texte="ELZAK" pas={0.06} dur={0.7} grad={['#FFFFFF', '#C9C6FF']} />
    </div>
    <Ligne sec={sec} t={W.elzak + 0.25} x={400} y={300} w={600} />
    <Pre sec={sec} t={W.studio} y={345}>Studio numérique</Pre>
  </Objet>
);
const SionSol: React.FC<{sec: number}> = ({sec}) => {
  const d = pr(sec, W.studio + 0.1, 1.0, DOUX), on = pr(sec, W.sion - 0.35, 0.35);
  const cnt = clamp((sec - W.sion + 0.2) / 0.9);
  return (
    <>
      <Objet x={0} y={SOL - 500} z={-3200} w={6} h={1000}><div style={{width: '100%', height: '100%', background: `linear-gradient(180deg, rgba(255,154,77,0), ${CUIVRE})`, opacity: on, boxShadow: `0 0 20px ${CUIVRE}`}} /></Objet>
      <Objet x={0} y={SOL} z={-3200} rx={90} w={1600} h={1600}>
        <div style={{position: 'absolute', left: 150, top: 150, width: 1300, height: 1300, borderRadius: '50%', opacity: d * 0.9, background: `conic-gradient(from ${sec * 100}deg, rgba(255,154,77,0) 0deg, rgba(255,154,77,0) 300deg, rgba(255,154,77,0.18) 359deg, rgba(255,154,77,0) 360deg)`}} />
        <svg width="1600" height="1600" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {[200, 420, 650].map((r, i) => <circle key={r} cx="800" cy="800" r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr(sec, W.studio + i * 0.1, 0.9, DOUX)} />)}
          <line x1={800 - 700 * d} y1="800" x2={800 + 700 * d} y2="800" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
          <line x1="800" y1={800 - 700 * d} x2="800" y2={800 + 700 * d} stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
          {[0, 1, 2].map((i) => { const ph = (sec * 0.7 + i / 3) % 1; return <circle key={i} cx="800" cy="800" r={14 + 160 * ph} fill="none" stroke={CUIVRE} strokeWidth="3" opacity={(1 - ph) * on} />; })}
          <circle cx="800" cy="800" r={16 * on} fill={CUIVRE} style={{filter: `drop-shadow(0 0 16px ${CUIVRE})`}} />
          <path d="M800 800 L960 640 H1300" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr(sec, W.sion - 0.2, 0.4, DOUX)} />
        </svg>
        <div style={{position: 'absolute', left: 990, top: 560, fontFamily: MONO, color: '#fff', opacity: pr(sec, W.sion, 0.3)}}>
          <div style={{fontSize: 40, letterSpacing: 6}}>SION · VS</div>
          <div style={{fontSize: 30, color: CUIVRE, marginTop: 8, fontVariantNumeric: 'tabular-nums'}}>{(46.23 * cnt).toFixed(2)}°N · {(7.36 * cnt).toFixed(2)}°E</div>
        </div>
        <div style={{position: 'absolute', top: 900, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 220, fontWeight: 650, letterSpacing: -8}}>
          <Revele sec={sec} t={W.sion - 0.15} texte="Sion." grad={['#FFFFFF', CUIVRE]} />
        </div>
      </Objet>
    </>
  );
};

/* — B · tâches sur une ligne : elles passent la porte ELZAK et ressortent automatisées — */
const TACHES = ['Relances clients', 'Saisie des heures', 'Factures du mois', 'Rapport hebdomadaire', 'Planning des équipes'];
const TICONES = ['mail', 'planning', 'factures', 'devis', 'clients'];
const LIGNE_T = {x: -3000, z: -4800, ry: 50};
const PORTE = 1650, RAIL = 640;
const Chaine: React.FC<{sec: number}> = ({sec}) => {
  const passe = TACHES.filter((_, i) => sec >= W.auto - 0.3 + i * 0.15).length;
  return (
    <Objet x={LIGNE_T.x} y={0} z={LIGNE_T.z} ry={LIGNE_T.ry} w={2800} h={1100}>
      <div style={{position: 'absolute', left: 60, top: 0, width: 1300, height: 300}}><Pre sec={sec} t={W.taches} y={150}>Vos tâches répétitives ?</Pre></div>
      {/* rail : gris avant la porte, vert après */}
      <div style={{position: 'absolute', left: 80, top: RAIL, width: (PORTE - 80) * pr(sec, W.taches - 0.2, 0.9, DOUX), height: 2, background: 'rgba(255,255,255,0.16)'}} />
      <div style={{position: 'absolute', left: PORTE, top: RAIL, width: 1000 * pr(sec, W.auto - 0.3, 0.8, DOUX), height: 2, background: `linear-gradient(90deg, ${VERT}, rgba(61,220,151,0))`}} />
      {/* porte ELZAK */}
      {(() => {
        const flash = TACHES.reduce((m, _, i) => { const g = W.auto - 0.3 + i * 0.15; return sec >= g ? Math.max(m, Math.exp(-(sec - g) * 9)) : m; }, 0);
        const k = pr(sec, W.taches + 0.1, 0.8, DOUX);
        return (
          <>
            <div style={{position: 'absolute', left: PORTE - 2, top: RAIL - 380 * k, width: 4, height: 760 * k, background: `linear-gradient(180deg, rgba(61,220,151,0), ${VERT}, rgba(61,220,151,0))`, boxShadow: `0 0 ${20 + 60 * flash}px ${VERT}`, opacity: 0.6 + 0.4 * flash}} />
            <div style={{position: 'absolute', left: PORTE - 230, top: RAIL - 380, width: 460, height: 760, background: `radial-gradient(closest-side, rgba(61,220,151,${0.18 * flash}), rgba(0,0,0,0))`}} />
            <div style={{position: 'absolute', left: PORTE - 55, top: RAIL - 520, width: 110, height: 110, borderRadius: 30, background: '#fff', opacity: k, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${30 + 50 * flash}px rgba(61,220,151,0.6)`}}>
              <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 84, height: 84}} />
            </div>
            <Etiq c={VERT} style={{position: 'absolute', left: PORTE - 300, width: 600, textAlign: 'center', top: RAIL + 400, opacity: k}}>ELZAK · AUTOMATISATION</Etiq>
          </>
        );
      })()}
      {TACHES.map((t, i) => {
        const s0 = W.taches + 0.35 + i * 0.2, g = W.auto - 0.3 + i * 0.15, e = g + 0.6;
        const p1 = P(clamp((sec - s0) / (g - s0)), 0, 1, INOUT), p2 = P(clamp((sec - g) / (e - g)), 0, 1, DOUX);
        const pile: [number, number] = [330 + i * 14, RAIL - 90 - i * 26], slot: [number, number] = [2300, 330 + i * 140];
        const [cx, cy] = sec < g ? [L(pile[0], PORTE, p1), L(pile[1], RAIL - 70, P(clamp(p1 * 3), 0, 1, DOUX))] : [L(PORTE, slot[0], p2), L(RAIL - 70, slot[1], p2)];
        const ok = sec >= g;
        const app = pr(sec, W.taches - 0.1 + i * 0.06, 0.45, DOUX);
        return (
          <div key={t} style={{position: 'absolute', left: cx - 190, top: cy - 60, width: 380, height: 120, borderRadius: 22, background: 'rgba(16,16,22,0.95)', border: `1.5px solid ${ok ? VERT : 'rgba(255,255,255,0.16)'}`,
            boxShadow: ok ? `0 0 30px rgba(61,220,151,0.25)` : '0 20px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', opacity: app, filter: app < 0.98 ? `blur(${(1 - app) * 8}px)` : undefined, zIndex: 10 - i}}>
            <Icone nom={TICONES[i]} taille={34} c={ok ? VERT : 'rgba(255,255,255,0.75)'} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: SANS, fontSize: 27, fontWeight: 550, color: '#fff'}}>{t}</div>
              <Etiq c={ok ? VERT : 'rgba(255,255,255,0.4)'} style={{fontSize: 15, marginTop: 4}}>{ok ? '✓ AUTOMATISÉ' : 'MANUEL'}</Etiq>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 1900, top: 40, width: 800, height: 200}}><Titre sec={sec} t={W.auto - 0.15} a="" b="Automatisées." accent={VERT} size={100} y={60} /></div>
      <Etiq style={{position: 'absolute', left: 2110, top: 1020, opacity: pr(sec, W.auto, 0.3)}}><span style={{color: '#fff'}}>{passe}/5</span> · {passe === 5 ? '0 ACTION MANUELLE' : 'EN COURS'}</Etiq>
    </Objet>
  );
};

/* — C · les infos éparpillées volent dans la fiche client — */
const CLI = {x: -1800, y: -100, z: -7800, ry: 15};
const SOURCES: [string, string, number, number, number][] = [['E-mail', 'mail', -900, -420, 600], ['Tableur', 'table', 850, -380, 350], ['Notes', 'note', -1000, 300, -250], ['SMS', 'sms', 950, 360, 500], ['Dossier', 'dossier', -420, -650, -700], ['Appel', 'appel', 520, 620, -450]];
const tuileOff = (i: number): [number, number] => [-275 + (i % 3) * 280, -170 + Math.floor(i / 3) * 180];
const dockT = (i: number) => W.reunis - 0.3 + i * 0.08;
const Tuile: React.FC<{nom: string; ic: string; plein: number; lignes?: boolean}> = ({nom, ic, plein, lignes}) => (
  <div style={{width: 260, height: 160, borderRadius: 20, border: plein > 0.5 ? `1.5px solid ${VIOLET}` : '1.5px dashed rgba(255,255,255,0.18)', background: plein > 0.5 ? 'rgba(123,108,255,0.10)' : 'rgba(255,255,255,0.02)',
    boxShadow: plein > 0.5 ? `0 0 26px rgba(123,108,255,${0.35 * plein})` : undefined, padding: '20px 22px', boxSizing: 'border-box', fontFamily: SANS, color: '#fff'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 25, fontWeight: 550, opacity: 0.35 + 0.65 * plein}}><Icone nom={ic} taille={28} c={plein > 0.5 ? '#C9C6FF' : '#fff'} />{nom}</div>
    {lignes && [0, 1].map((j) => <div key={j} style={{marginTop: j ? 10 : 22, width: j ? 120 : 190, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.14)'}} />)}
    {!lignes && plein > 0.5 && <Etiq c="#C9C6FF" style={{fontSize: 15, marginTop: 30}}>✓ RELIÉ</Etiq>}
  </div>
);
const Clients: React.FC<{sec: number}> = ({sec}) => {
  const tous = sec > dockT(5) + 0.6;
  const rad = (CLI.ry * Math.PI) / 180;
  return (
    <>
      <Objet x={CLI.x} y={CLI.y} z={CLI.z} ry={CLI.ry} w={1000} h={1240}>
        <div style={{position: 'absolute', inset: 0, top: -40}}><Pre sec={sec} t={W.clients} y={60}>Vos clients ?</Pre></div>
        <Cadre id="fiche6" sec={sec} t={W.clients - 0.1} x={50} y={140} w={900} h={640} accent={VIOLET} fond="rgba(14,14,20,0.94)">
          <div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '36px 44px 0'}}>
            <svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="45" fill="rgba(123,108,255,0.08)" stroke={VIOLET} strokeWidth="2" /><text x="48" y="58" textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="30" fontWeight="600">MK</text></svg>
            <div><div style={{fontFamily: SANS, fontSize: 40, fontWeight: 650, color: '#fff'}}>M. Keller</div><Etiq style={{marginTop: 6}}>FICHE CLIENT · EXEMPLE</Etiq></div>
            <Etiq c={tous ? VERT : 'rgba(255,255,255,0.35)'} style={{marginLeft: 'auto', alignSelf: 'flex-start', marginTop: 8}}>{tous ? '● TOUT EST ICI' : `${SOURCES.filter((_, i) => sec > dockT(i) + 0.55).length}/6 RELIÉS`}</Etiq>
          </div>
          {SOURCES.map(([n, ic], i) => (
            <div key={n} style={{position: 'absolute', left: 45 + (i % 3) * 280, top: 230 + Math.floor(i / 3) * 180}}><Tuile nom={n} ic={ic} plein={pr(sec, dockT(i) + 0.5, 0.2)} /></div>
          ))}
        </Cadre>
        <div style={{position: 'absolute', inset: 0}}><Titre sec={sec} t={W.reunis + 0.35} a="Au même " b="endroit." accent={VIOLET} size={100} y={880} /></div>
      </Objet>
      {SOURCES.map(([n, ic, ox, oy, oz], i) => {
        const k = P(clamp((sec - dockT(i)) / 0.55), 0, 1, INOUT);
        if (k >= 1) return null;
        const [tx, ty] = tuileOff(i);
        const fin = [CLI.x + tx * Math.cos(rad) + 6 * Math.sin(rad), CLI.y + ty, CLI.z - tx * Math.sin(rad) + 6 * Math.cos(rad)];
        const dep = [CLI.x + ox, CLI.y + oy + 18 * Math.sin(sec * 1.4 + i), CLI.z + oz];
        const app = pr(sec, W.clients - 0.6 + i * 0.07, 0.5, DOUX);
        return (
          <Objet key={n} x={L(dep[0], fin[0], k)} y={L(dep[1], fin[1], k) - Math.sin(Math.PI * k) * 120} z={L(dep[2], fin[2], k)} ry={L(CLI.ry + (i % 2 ? -12 : 12), CLI.ry, k)} w={260} h={160}>
            <div style={{opacity: app, filter: app < 0.98 ? `blur(${(1 - app) * 8}px)` : undefined, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', borderRadius: 20, background: 'rgba(16,16,22,0.96)'}}><Tuile nom={n} ic={ic} plein={0.4} lignes /></div>
          </Objet>
        );
      })}
    </>
  );
};

/* — D · quatre outils séparés : un devis accepté met à jour tout le reste — */
const HUB = {x: 1200, z: -10800};
const FEN: [string, string, number, number][] = [['Devis', 'devis', 500, -10100], ['Clients', 'clients', 1900, -10100], ['Planning', 'planning', 500, -11500], ['Factures', 'factures', 1900, -11500]];
const T_ACC = W.outils + 0.35, T_HUB = W.connectes - 0.25, T_MAJ = W.connectes + 0.1;
const Fenetre: React.FC<{sec: number; i: number}> = ({sec, i}) => {
  const [nom, ic] = FEN[i];
  const maj = pr(sec, T_MAJ + (i - 1) * 0.12, 0.4, DOUX);
  const lignes: [string, string, boolean][] =
    i === 0 ? [['Devis n° 0412 · M. Keller', sec > T_ACC ? '✓ Accepté' : 'En attente', sec > T_ACC], ['Devis n° 0409', 'Envoyé', false], ['Devis n° 0405', 'Accepté', false]]
    : i === 1 ? [['M. Keller', maj > 0.5 ? 'Devis accepté' : 'Prospect', maj > 0.5], ['Mme Girard', 'Client', false], ['M. Favre', 'Client', false]]
    : i === 2 ? [['Intervention · M. Keller', 'Planifiée', true], ['Chantier Girard', 'Lun.', false], ['Visite Favre', 'Mer.', false]]
    : [['Facture n° 0412 · M. Keller', 'Créée', true], ['Facture n° 0409', 'Payée', false], ['Facture n° 0405', 'Payée', false]];
  const k = pr(sec, W.outils - 0.3 + i * 0.05, 0.6, DOUX);
  return (
    <Objet x={FEN[i][2]} y={SOL - 3} z={FEN[i][3]} rx={90} w={760} h={640}>
      {i === 0 && <div style={{position: 'absolute', inset: 0, top: -130}}><Pre sec={sec} t={W.outils} y={0}>Vos outils ?</Pre></div>}
      <Cadre id={`fen${i}`} sec={sec} t={W.outils - 0.35 + i * 0.05} x={0} y={60} w={760} h={520} r={26} accent={BLEU} fond="rgba(14,14,20,0.95)">
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontFamily: SANS, fontSize: 30, fontWeight: 600, color: '#fff'}}>
          <Icone nom={ic} taille={34} c="#9FC2FF" />{nom}<Etiq style={{marginLeft: 'auto', fontSize: 14}}>EXEMPLES</Etiq>
        </div>
        {lignes.map(([a, b, vif], j) => {
          const nouveau = i >= 2 && j === 0;
          const e = nouveau ? maj : 1;
          const hl = i === 0 && j === 0 ? pr(sec, T_ACC, 0.3) * (1 - pr(sec, T_HUB + 0.4, 0.6)) : (i === 1 && j === 0 ? maj * (1 - pr(sec, T_MAJ + 1, 0.6)) : nouveau ? maj * (1 - pr(sec, T_MAJ + 1.1, 0.6)) : 0);
          return (
            <div key={j} style={{display: 'flex', alignItems: 'center', height: 118, padding: '0 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: `rgba(61,220,151,${0.1 * hl})`,
              opacity: e, transform: `translateY(${(1 - e) * -30}px)`, fontFamily: SANS, fontSize: 26, color: 'rgba(255,255,255,0.85)'}}>
              {a}<span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: vif ? VERT : 'rgba(255,255,255,0.4)'}}>{b}</span>
            </div>
          );
        })}
      </Cadre>
      <div style={{position: 'absolute', inset: 0, opacity: k * 0}} />
    </Objet>
  );
};
const Reseau: React.FC<{sec: number}> = ({sec}) => {
  const C = 1500;
  const chemins = FEN.map(([, , x, z]) => { const lx = x - HUB.x + C, ly = z - HUB.z + C; return [[lx, ly], [lx, C], [C, C]] as [number, number][]; });
  const lie = pr(sec, T_HUB - 0.3, 0.5, DOUX);
  return (
    <>
      <Objet x={HUB.x} y={SOL} z={HUB.z} rx={90} w={3000} h={3000}>
        <svg width="3000" height="3000" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {chemins.map((pts, i) => {
            const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr(sec, W.outils, 0.8, DOUX)} />
                <path d={d} fill="none" stroke={i === 0 ? VERT : BLEU} strokeWidth="6" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - (i === 0 ? pr(sec, T_ACC + 0.1, T_HUB - T_ACC, INOUT) : lie)} style={{filter: `drop-shadow(0 0 10px ${i === 0 ? VERT : BLEU})`}} />
              </g>
            );
          })}
          {/* le paquet « devis accepté » : du devis au cœur, puis du cœur vers les autres outils */}
          {(() => {
            const u1 = clamp((sec - T_ACC - 0.1) / (T_HUB - T_ACC - 0.1));
            const out: React.ReactNode[] = [];
            if (u1 > 0 && u1 < 1) { const [px, py] = suit(chemins[0], u1); out.push(<circle key="a" cx={px} cy={py} r="16" fill="#fff" style={{filter: `drop-shadow(0 0 16px ${VERT})`}} />); }
            [1, 2, 3].forEach((i) => { const u = clamp((sec - T_HUB) / (T_MAJ + (i - 1) * 0.12 - T_HUB)); if (u > 0 && u < 1) { const [px, py] = suit([...chemins[i]].reverse(), u); out.push(<circle key={i} cx={px} cy={py} r="16" fill="#fff" style={{filter: `drop-shadow(0 0 16px ${BLEU})`}} />); } });
            if (sec > T_MAJ + 0.5) chemins.forEach((pts, i) => { const u = (sec * 0.6 + i * 0.25) % 1; const [px, py] = suit(i % 2 ? pts : [...pts].reverse(), u); out.push(<circle key={`c${i}`} cx={px} cy={py} r="9" fill="#fff" opacity="0.8" />); });
            return out;
          })()}
          {[120, 190].map((r, i) => <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="rgba(185,180,255,0.5)" strokeWidth="3" strokeDasharray={i ? '8 18' : undefined} opacity={pr(sec, W.outils + 0.2, 0.5)} transform={`rotate(${sec * (i ? -30 : 20)} ${C} ${C})`} />)}
          {(() => { const o = sec - T_HUB; return o > 0 && o < 1 ? <circle cx={C} cy={C} r={120 + 900 * P(o, 0, 1, OUT)} fill="none" stroke="rgba(185,180,255,0.7)" strokeWidth="4" opacity={1 - o} /> : null; })()}
        </svg>
        <div style={{position: 'absolute', top: C + 1140, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 190, fontWeight: 650, letterSpacing: -6}}>
          <Revele sec={sec} t={W.connectes - 0.15} texte="Enfin " /><Revele sec={sec} t={W.connectes} texte="connectés." grad={['#FFFFFF', BLEU]} />
        </div>
      </Objet>
      <Objet x={HUB.x} y={SOL - 4} z={HUB.z} rx={90} w={200} h={200}>
        <div style={{width: '100%', height: '100%', borderRadius: 46, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pr(sec, W.outils + 0.1, 0.5), boxShadow: `0 0 ${40 + 60 * lie}px rgba(123,108,255,0.7)`}}>
          <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 150, height: 150}} />
        </div>
      </Objet>
    </>
  );
};

/* — E · secteurs : quatre panneaux le long du parcours, chacun montre son métier — */
const SECTEURS: [string, number, string][] = [['Fiduciaires', W.fidu, BLEU], ['Régies', W.regies, VIOLET], ['Garages', W.garages, CUIVRE], ['Artisans', W.artisans, VERT]];
const PANNEAUX = [{x: -650, z: -13000, ry: 28}, {x: 650, z: -14200, ry: -28}, {x: -650, z: -15400, ry: 28}, {x: 650, z: -16600, ry: -28}];
const MiniFidu: React.FC<{sec: number; t: number}> = ({sec, t}) => (
  <>{[['Relevés bancaires', 'Rapprochés'], ['TVA du trimestre', 'Calculée'], ['Bouclement annuel', 'Prêt']].map(([x, y], j) => {
    const k = pr(sec, t + 0.1 + j * 0.15, 0.35, DOUX);
    return (
      <div key={x} style={{position: 'relative', display: 'flex', alignItems: 'center', height: 96, padding: '0 30px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontFamily: SANS, fontSize: 27, color: '#fff'}}>
        {x}<span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: k > 0.5 ? VERT : 'rgba(255,255,255,0.3)'}}>{k > 0.5 ? `✓ ${y.toUpperCase()}` : '···'}</span>
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 2, width: `${k * 100}%`, background: BLEU, opacity: 1 - k * 0.7}} />
      </div>
    );
  })}</>
);
const MiniRegie: React.FC<{sec: number; t: number}> = ({sec, t}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, padding: 26}}>
    {Array.from({length: 8}, (_, j) => {
      const k = pr(sec, t + 0.05 + j * 0.06, 0.3, DOUX), loue = [0, 1, 3, 4, 6, 7].includes(j);
      return (
        <div key={j} style={{height: 106, borderRadius: 14, border: `1.5px solid ${k > 0.5 ? (loue ? VIOLET : 'rgba(255,255,255,0.3)') : 'rgba(255,255,255,0.1)'}`, background: k > 0.5 && loue ? 'rgba(123,108,255,0.14)' : 'transparent', padding: 14, boxSizing: 'border-box'}}>
          <Etiq c="rgba(255,255,255,0.7)" style={{fontSize: 15}}>LOT {Math.floor(j / 4) + 1}.{(j % 4) + 1}</Etiq>
          <Etiq c={loue ? '#C9C6FF' : 'rgba(255,255,255,0.45)'} style={{fontSize: 14, marginTop: 10, opacity: k}}>{loue ? 'LOUÉ' : 'LIBRE'}</Etiq>
        </div>
      );
    })}
  </div>
);
const MiniGarage: React.FC<{sec: number; t: number}> = ({sec, t}) => {
  const k = pr(sec, t + 0.1, 0.9, INOUT);
  const et = ['Diagnostic', 'Pièces', 'Réparation', 'Prêt'];
  return (
    <div style={{position: 'relative', height: 300, padding: '0 50px'}}>
      <Etiq style={{paddingTop: 26}}>ORDRE DE RÉPARATION · EXEMPLE</Etiq>
      <div style={{position: 'absolute', left: 90, right: 90, top: 150, height: 3, background: 'rgba(255,255,255,0.12)'}}><div style={{width: `${k * 100}%`, height: '100%', background: CUIVRE, boxShadow: `0 0 10px ${CUIVRE}`}} /></div>
      {et.map((e, j) => {
        const on = k >= j / 3 - 0.001;
        return (
          <div key={e} style={{position: 'absolute', left: 90 + (j * (760 - 180 - 100)) / 3 - 0, top: 132, width: 40, textAlign: 'center'}}>
            <div style={{width: 40, height: 40, borderRadius: 20, border: `2px solid ${on ? CUIVRE : 'rgba(255,255,255,0.25)'}`, background: on ? CUIVRE : '#0E0E14', boxShadow: on ? `0 0 14px ${CUIVRE}` : undefined}} />
            <div style={{position: 'absolute', top: 58, left: -70, width: 180, textAlign: 'center', fontFamily: SANS, fontSize: 22, color: on ? '#fff' : 'rgba(255,255,255,0.45)'}}>{e}</div>
          </div>
        );
      })}
    </div>
  );
};
const MiniArtisan: React.FC<{sec: number; t: number}> = ({sec, t}) => (
  <div style={{position: 'relative', height: 300, padding: '22px 30px'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: 'rgba(255,255,255,0.45)'}}>{['LUN', 'MAR', 'MER', 'JEU', 'VEN'].map((d) => <span key={d} style={{width: 130, textAlign: 'center'}}>{d}</span>)}</div>
    {[[0, 2, 'Chantier A'], [1, 4, 'Chantier B'], [2, 3, 'Dépannage']].map(([a, b, n], j) => {
      const k = pr(sec, t + 0.1 + j * 0.15, 0.4, DOUX);
      return <div key={j} style={{position: 'absolute', left: 30 + (a as number) * 140, top: 70 + j * 70, height: 52, width: ((b as number) - (a as number) + 1) * 140 - 12, borderRadius: 12, background: `rgba(61,220,151,${0.12})`, border: `1.5px solid ${VERT}`,
        transformOrigin: 'left', transform: `scaleX(${k})`, display: 'flex', alignItems: 'center', paddingLeft: 16, fontFamily: SANS, fontSize: 21, color: '#fff', overflow: 'hidden', whiteSpace: 'nowrap'}}>{n}</div>;
    })}
  </div>
);
const Panneau: React.FC<{sec: number; i: number}> = ({sec, i}) => {
  const [mot, t, c] = SECTEURS[i];
  const t0 = t - 0.45;
  const p = PANNEAUX[i];
  return (
    <Objet x={p.x} y={-50} z={p.z} ry={p.ry} w={1000} h={1200}>
      {i === 0 && <Pre sec={sec} t={W.fidu - 0.55} y={40}>On code pour les</Pre>}
      <Etiq c={c} style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontSize: 20, letterSpacing: 6, opacity: pr(sec, t0, 0.3)}}>{`SECTEUR ${String(i + 1).padStart(2, '0')} / 04`}</Etiq>
      <div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 170, fontWeight: 650, letterSpacing: -6}}><Revele sec={sec} t={t0} texte={mot} pas={0.028} dur={0.45} grad={['#FFFFFF', c]} /></div>
      <Ligne sec={sec} t={t0 + 0.2} x={200} y={400} w={600} c={c} />
      <Cadre id={`sect${i}`} sec={sec} t={t0 + 0.05} x={120} y={460} w={760} h={320} r={24} accent={c} fond="rgba(14,14,20,0.94)">
        {i === 0 ? <MiniFidu sec={sec} t={t0} /> : i === 1 ? <MiniRegie sec={sec} t={t0} /> : i === 2 ? <MiniGarage sec={sec} t={t0} /> : <MiniArtisan sec={sec} t={t0} />}
      </Cadre>
    </Objet>
  );
};

/* — F · le code s'écrit au sol, puis le logiciel se lève — */
const CODE: [string, string][][] = [
  [['const ', '#C792EA'], ['logiciel', '#FFFFFF'], [' = ', '#89DDFF'], ['surMesure', '#82AAFF'], ['({', '#89DDFF']],
  [['  pour', '#F07178'], [': ', '#89DDFF'], ["'votre entreprise'", '#C3E88D'], [',', '#89DDFF']],
  [['  process', '#F07178'], [': ', '#89DDFF'], ['lesVôtres', '#82AAFF'], [',', '#89DDFF']],
  [['  attente', '#F07178'], [': ', '#89DDFF'], ['0', '#F78C6C'], [',', '#89DDFF']],
  [['})', '#89DDFF']],
];
const ED_Z = -18800, APP_Z = -19350;
const Atelier: React.FC<{sec: number}> = ({sec}) => {
  const lignes = CODE.map((l) => l.reduce((b, p) => b + p[0].length, 0));
  const total = lignes.reduce((a, b) => a + b, 0);
  const tape = Math.round(clamp((sec - W.code - 0.05) / 1.0) * total);
  let cumul = 0, active = 0;
  lignes.forEach((n, i) => { if (tape > cumul) active = i; cumul += n; });
  let reste = tape;
  const build = pr(sec, W.exact - 0.1, 0.8, INOUT);
  const leve = pr(sec, W.exact + 0.55, 0.9, INOUT);
  const pret = pr(sec, W.entreprise - 0.05, 0.4, DOUX);
  return (
    <>
      <Objet x={0} y={SOL} z={ED_Z} rx={90} w={1100} h={820}>
        <Cadre id="ed6" sec={sec} t={W.code - 0.45} x={0} y={0} w={1100} h={820} accent={BLEU} fond="rgba(12,12,18,0.95)">
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.07)'}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 15, height: 15, borderRadius: 8, border: '1.5px solid rgba(255,255,255,0.25)'}} />)}
            <div style={{marginLeft: 18, fontFamily: MONO, fontSize: 21, color: 'rgba(255,255,255,0.55)'}}>votre-logiciel.ts</div>
          </div>
          <div style={{position: 'relative', padding: '26px 0', fontFamily: MONO, fontSize: 36, lineHeight: '64px'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 26 + active * 64, height: 64, background: 'rgba(77,141,255,0.08)', borderLeft: `3px solid ${BLEU}`, opacity: 1 - build}} />
            {CODE.map((l, i) => (
              <div key={i} style={{position: 'relative', height: 64, display: 'flex', paddingLeft: 30}}>
                <span style={{width: 56, color: i === active ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)'}}>{i + 1}</span>
                {l.map(([txt, c], j) => { const vis = txt.slice(0, Math.max(0, reste)); reste -= txt.length; return <span key={j} style={{color: c, whiteSpace: 'pre'}}>{vis}</span>; })}
                {i === active && build < 0.3 && <span style={{width: 3, height: 44, marginTop: 10, background: '#fff', opacity: Math.floor(sec * 2.5) % 2 ? 1 : 0.2}} />}
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, borderTop: '1px solid rgba(255,255,255,0.08)', padding: '26px 32px', fontFamily: MONO, fontSize: 26, color: 'rgba(255,255,255,0.7)', opacity: pr(sec, W.exact - 0.35, 0.3)}}>
            <div><span style={{color: BLEU}}>›</span> elzak build <span style={{float: 'right', fontVariantNumeric: 'tabular-nums'}}>{Math.round(build * 100)}%</span></div>
            <div style={{marginTop: 22, height: 4, background: 'rgba(255,255,255,0.08)'}}><div style={{width: `${build * 100}%`, height: '100%', background: `linear-gradient(90deg, ${BLEU}, ${VERT})`, boxShadow: `0 0 10px ${BLEU}`}} /></div>
          </div>
        </Cadre>
      </Objet>
      <Objet x={0} y={SOL} z={-18100} rx={90} w={1500} h={260}>
        <Titre sec={sec} t={W.exact - 0.1} a="Le logiciel " b="exact." accent={CUIVRE} size={130} y={40} />
      </Objet>
      {leve > 0 && (
        <Objet x={0} y={SOL - 380} z={APP_Z} rx={L(-88, 0, leve)} origine="50% 100%" w={1000} h={760}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 32, background: 'rgba(14,14,20,0.97)', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: `0 0 ${80 * pret}px rgba(61,220,151,0.25), 0 50px 100px rgba(0,0,0,0.6)`, overflow: 'hidden', fontFamily: SANS, color: '#fff'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: 28, fontWeight: 600}}>
              <div style={{width: 40, height: 40, borderRadius: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 32, height: 32}} /></div>
              Votre logiciel<Etiq style={{marginLeft: 'auto'}}>APERÇU</Etiq>
            </div>
            <div style={{display: 'flex', height: 660}}>
              <div style={{width: 250, borderRight: '1px solid rgba(255,255,255,0.07)', padding: '20px 0'}}>
                {(['clients', 'devis', 'planning', 'factures'] as const).map((ic, j) => {
                  const k = pr(sec, W.exact + 1.2 + j * 0.08, 0.35, DOUX);
                  return <div key={ic} style={{display: 'flex', alignItems: 'center', gap: 14, height: 70, padding: '0 26px', fontSize: 24, opacity: k, transform: `translateX(${(1 - k) * -20}px)`, background: j === 0 ? 'rgba(123,108,255,0.12)' : undefined}}><Icone nom={ic} taille={26} c="#C9C6FF" />{ic[0].toUpperCase() + ic.slice(1)}</div>;
                })}
              </div>
              <div style={{flex: 1, padding: 34}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: pret, transform: `translateY(${(1 - pret) * 14}px)`}}>
                  <div style={{width: 64, height: 64, borderRadius: 32, border: `2px solid ${VERT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 20px ${VERT}`}}>
                    <svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={VERT} strokeWidth="2.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pret} /></svg>
                  </div>
                  <div><div style={{fontSize: 34, fontWeight: 650}}>Compilé · prêt</div><Etiq c={VERT} style={{marginTop: 4}}>● EN LIGNE</Etiq></div>
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 40}}>
                  {[0, 1, 2, 3].map((j) => { const k = pr(sec, W.exact + 1.35 + j * 0.08, 0.4, DOUX); return <div key={j} style={{height: 150, borderRadius: 18, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', opacity: k, transform: `scale(${L(0.94, 1, k)})`, padding: 20, boxSizing: 'border-box'}}><div style={{width: '55%', height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.18)'}} /><div style={{width: '35%', height: 30, borderRadius: 8, background: 'rgba(123,108,255,0.3)', marginTop: 30}} /></div>; })}
                </div>
              </div>
            </div>
          </div>
        </Objet>
      )}
    </>
  );
};

/* ═════════════ parcours du drone ═════════════ */
// [temps, x, y, z, cap (°), plongée (°), distance]
const CLES: number[][] = [
  [0, 0, 0, 0, 10, 3, 1950], [5, 0, 0, 0, 4, 1, 1650], [10, 0, 0, 0, -2, 0, 1480], [11.5, 150, 0, -150, -8, 0, 1500],
  [12.6, 2300, 0, -1100, -40, 2, 1550], [16.5, 2300, 0, -1100, -34, 0, 1450], [20.4, 2300, 0, -1100, -30, 0, 1420],
  [21.5, 0, 0, 0, 6, 0, 1450], [23.7, 0, 0, 0, 2, 0, 1420], [24.9, 60, -30, 0, 0, 0, 1180],
  [25.45, 0, -250, -3900, 0, 2, 1500], [26.35, 0, -180, -3850, 0, 16, 1600], [27.15, 0, SOL, -3200, 0, 70, 1450], [27.45, 0, SOL, -3250, 4, 72, 1500],
  [27.85, -3578, 0, -4111, 50, 5, 1500], [28.6, -3193, 0, -4570, 46, 3, 1450], [29.4, -2486, 0, -5413, 52, 3, 1550], [29.85, -2389, 0, -5528, 55, 3, 1700],
  [30.35, -1800, -100, -7800, 26, -4, 2600], [30.95, -1800, -100, -7800, 18, -1, 1900], [31.65, -1800, -100, -7800, 12, 0, 1450], [32.0, -1800, -100, -7800, 10, 0, 1500],
  [32.4, 500, SOL, -10100, 0, 58, 1350], [32.85, 520, SOL, -10120, -4, 62, 1300], [33.45, 900, SOL, -10450, -5, 66, 2700], [33.9, 1200, SOL, -10450, 0, 68, 3400],
  [34.2, -650, -50, -13000, 25, 0, 1750], [35.3, 650, -50, -14200, -25, 0, 1750], [35.95, -650, -50, -15400, 25, 0, 1750], [36.55, 650, -50, -16600, -25, 0, 1750], [37.0, 650, -50, -16600, -26, 0, 1700],
  [37.55, 0, SOL, ED_Z, 0, 66, 1500], [38.4, 0, SOL, ED_Z + 20, 4, 58, 1450], [39.0, 0, 500, -19200, 0, 25, 1700], [39.6, 0, SOL - 380, APP_Z, 0, 4, 1500], [40.2, 0, SOL - 380, APP_Z, -3, 2, 1550],
  [40.75, 0, 0, -22000, 0, -6, 1900], [42.5, 0, 0, -22000, 0, 0, 1550], [45.8, 0, 0, -22000, 0, 0, 1450], [47, 0, 0, -22000, 0, 0, 1500],
];
const camBrute = (sec: number) => {
  const n = CLES.length;
  if (sec <= CLES[0][0]) return CLES[0].slice(1);
  if (sec >= CLES[n - 1][0]) return CLES[n - 1].slice(1);
  let i = 1; while (CLES[i][0] < sec) i++;
  const a = CLES[i - 1], b = CLES[i], p0 = CLES[Math.max(0, i - 2)], p3 = CLES[Math.min(n - 1, i + 1)];
  const h = b[0] - a[0], u = (sec - a[0]) / h;
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return a.slice(1).map((_, j) => {
    const m1 = i - 2 >= 0 ? ((b[j + 1] - p0[j + 1]) / (b[0] - p0[0])) * 0.8 : 0;
    const m2 = i + 1 < n ? ((p3[j + 1] - a[j + 1]) / (p3[0] - a[0])) * 0.8 : 0;
    return h00 * a[j + 1] + h10 * h * m1 + h01 * b[j + 1] + h11 * h * m2;
  });
};
const camera = (sec: number) => {
  const [x, y, z, cap, plonge, dist] = camBrute(sec);
  const vCap = camBrute(sec + 0.05)[3] - camBrute(sec - 0.05)[3];
  // petites oscillations de drone + inclinaison dans les virages
  return {x, y: y + 6 * Math.sin(sec * 0.9), z, cap: cap + 0.8 * Math.sin(sec * 0.5), plonge: plonge + 0.6 * Math.sin(sec * 0.7), dist, roulis: clamp(-vCap * 0.35, -7, 7)};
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

/* ═════════════ assemblage ═════════════ */
export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const fil = pr(sec, v(2.95), 0.35) * (1 - pr(sec, v(4.35), 0.35));
  const coups: [number, number][] = [[IMPACT, 30], [W.sion, 5], [W.auto, 4], [W.connectes, 5], [W.fidu, 4], [W.regies, 4], [W.garages, 4], [W.artisans, 4], [W.exact, 4], [W.elzak2, 5]];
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
              transform: `translateZ(${1400 - c.dist}px) rotateZ(${c.roulis}deg) rotateX(${-c.plonge}deg) rotateY(${-c.cap}deg) translate3d(${-c.x}px, ${-c.y}px, ${-c.z}px)`}}>
              {voir(0, IMPACT + 0.12) && (
                <Objet x={0} y={0} z={0} w={1080} h={1920}>
                  {sec < IMPACT && <SceneBalle sec={sec} fil={fil} />}
                  <Impact sec={sec} couche="monde" />
                </Objet>
              )}
              {voir(v(6.3), v(16.9)) && <Objet x={2300} y={0} z={-1100} ry={-40} w={1080} h={1920}><Telephone sec={sec} /></Objet>}
              {voir(IMPACT, W.taches + 0.6) && <SionTitre sec={sec} />}
              {voir(IMPACT, W.taches + 0.9) && <SionSol sec={sec} />}
              {voir(W.taches - 0.7, W.clients + 0.9) && <Chaine sec={sec} />}
              {voir(W.clients - 0.9, W.outils + 0.5) && <Clients sec={sec} />}
              {voir(W.outils - 0.6, W.fidu + 0.5) && <>{[0, 1, 2, 3].map((i) => <Fenetre key={i} sec={sec} i={i} />)}<Reseau sec={sec} /></>}
              {voir(W.fidu - 1.0, W.code + 0.6) && [0, 1, 2, 3].map((i) => <Panneau key={i} sec={sec} i={i} />)}
              {voir(W.code - 0.8, W.elzak2 + 0.6) && <Atelier sec={sec} />}
              {sec > W.elzak2 - 0.9 && <Objet x={0} y={0} z={-22000} w={1080} h={1920}><Signature sec={sec} /></Objet>}
            </div>
          </AbsoluteFill>
          <Impact sec={sec} couche="ecran" />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none'}} />
        <Hud sec={sec} />
      </AbsoluteFill>
    </Fonts>
  );
};

const SFX: [number, string, number][] = [
  [0, 'impact/sfx_balle_v2.wav', 0.6],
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

export const ImpactFilm6: React.FC<{musique?: boolean}> = ({musique = false}) => (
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

import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Impact » — adaptation ELZAK de la référence « balle au ralenti ».
// Voix : Anna P, prise 4 (début au rythme naturel, suite à ×1,1), posée à V0 = 5,45 s
// pour que « …bouger les choses. » finisse juste avant le coup fort de « Let Him Cook » à 25,0 s
// (musique ajoutée dans Instagram, démarrée à 0:00 ; temps forts : 10,0 · 16,5 · 25,0 · 30,0 s ; temps = 2,42 + n × 0,5806).

export const FPS = 30;
export const TOTAL = 34 * FPS;
const V0 = 5.45;
const IMPACT = 25.0;
const SANS = 'Inter, system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';
const FOND = '#F3F1EE';
const ENCRE = '#141414';
const ORANGE = '#C9652B';
const BLEU = '#2F6BFF';

const pr = (sec: number, a: number, d: number, e = OUT) => P(sec * FPS, a * FPS, d * FPS, e);
const v = (t: number) => V0 + t; // temps voix → temps film
const POP = [0.34, 1.56, 0.64, 1] as const;

/* ───────────── HUD constant : coins, REC, compteur de temps ───────────── */
const Coins: React.FC<{c: string}> = ({c}) => {
  const b = (st: React.CSSProperties) => <div style={{position: 'absolute', width: 44, height: 44, ...st}} />;
  const tr = `3px solid ${c}`;
  return (
    <>
      {b({left: 54, top: 110, borderLeft: tr, borderTop: tr})}
      {b({right: 54, top: 110, borderRight: tr, borderTop: tr})}
      {b({left: 54, bottom: 110, borderLeft: tr, borderBottom: tr})}
      {b({right: 54, bottom: 110, borderRight: tr, borderBottom: tr})}
    </>
  );
};
const Hud: React.FC<{sec: number; sombre: number}> = ({sec, sombre}) => {
  const c = sombre > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(20,20,20,0.55)';
  const rec = Math.floor(sec * 2) % 2 === 0;
  const tc = (s: number) => {
    const fr = Math.floor((s % 1) * 30);
    return `00:00:${String(Math.floor(s)).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  };
  const modeAttente = sec > 10.0;
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: MONO, fontSize: 22, letterSpacing: 1, color: c}}>
      <Coins c={sombre > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(20,20,20,0.25)'} />
      <div style={{position: 'absolute', left: 60, top: 60, display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{width: 14, height: 14, borderRadius: 7, background: '#E0402F', opacity: rec ? 1 : 0.25}} />
        {modeAttente ? `EN ATTENTE ${sec.toFixed(1)} s` : `REC ${tc(sec)}`}
      </div>
      <div style={{position: 'absolute', right: 60, top: 60}}>{modeAttente ? 'ELZAK.CH' : '100 000 IPS'}</div>
    </div>
  );
};

/* ───────────── objets 3D (rendus Blender) ───────────── */
const CAN_W = 500, CAN_H = 963; // taille native du rendu
const BAL_W = 593, BAL_H = 300;

const Canette: React.FC<{x: number; y: number; h: number; style?: React.CSSProperties}> = ({x, y, h, style}) => {
  const w = (h * CAN_W) / CAN_H;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, ...style}}>
      <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -h * 0.02, height: h * 0.05, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.35), rgba(0,0,0,0))'}} />
      <Img src={staticFile('impact/canette.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    </div>
  );
};
const Balle: React.FC<{x: number; y: number; h: number; flou?: number}> = ({x, y, h, flou = 0}) => {
  const w = (h * BAL_W) / BAL_H;
  return (
    <>
      <div style={{position: 'absolute', left: x - w * 6, top: y - 1, width: w * 5.6, height: 2, background: 'linear-gradient(90deg, rgba(20,20,20,0), rgba(20,20,20,0.18))'}} />
      <Img src={staticFile('impact/balle.png')} style={{position: 'absolute', left: x - w, top: y - h / 2, width: w, height: h, filter: flou > 0.3 ? `blur(${flou}px)` : undefined}} />
    </>
  );
};

/* fil de fer (scène « qui n'existe pas ») */
const CanetteFil: React.FC<{x: number; y: number; h: number; k: number}> = ({x, y, h, k}) => {
  const w = h * 0.5;
  const ry = w * 0.12;
  const n = 9;
  return (
    <svg style={{position: 'absolute', left: x - w / 2 - 10, top: y - h - ry - 10, overflow: 'visible'}} width={w + 20} height={h + 2 * ry + 20}>
      <g transform="translate(10,10)" stroke="#9A9A9A" strokeWidth="2" fill="none" opacity={k}>
        {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={w / 2} cy={ry + (h * i) / 6} rx={w / 2} ry={ry} strokeDasharray={i === 0 ? undefined : `${w * 1.6} ${w * 1.6}`} strokeDashoffset={i === 0 ? 0 : -w * 1.6} />)}
        {Array.from({length: n}, (_, i) => {
          const xx = w / 2 - (w / 2) * Math.cos((Math.PI * i) / (n - 1));
          return <line key={i} x1={xx} y1={ry} x2={xx} y2={ry + h} />;
        })}
      </g>
    </svg>
  );
};
const BalleFil: React.FC<{x: number; y: number; h: number; k: number}> = ({x, y, h, k}) => {
  const w = (h * BAL_W) / BAL_H;
  return (
    <svg style={{position: 'absolute', left: x - w, top: y - h / 2, overflow: 'visible'}} width={w} height={h}>
      <g stroke="#9A9A9A" strokeWidth="2" fill="none" opacity={k}>
        <path d={`M0 ${h * 0.05} H${w * 0.55} C${w * 0.85} ${h * 0.05} ${w} ${h * 0.3} ${w} ${h / 2} C${w} ${h * 0.7} ${w * 0.85} ${h * 0.95} ${w * 0.55} ${h * 0.95} H0 Z`} />
        {[0.12, 0.3, 0.45, 0.55, 0.7, 0.85].map((t) => <line key={t} x1={w * t} y1={h * 0.05} x2={w * t} y2={h * 0.95} />)}
        {[0.3, 0.5, 0.7].map((t) => <line key={t} x1={0} y1={h * t} x2={w * 0.98} y2={h * t} />)}
      </g>
    </svg>
  );
};

/* ───────────── légende façon référence : ligne fine + ligne grasse ───────────── */
const Legende: React.FC<{sec: number; t1: number; t2: number; fin: number; fine: string; grasse: React.ReactNode; y?: number; sombre?: boolean}> = ({sec, t1, t2, fin, fine, grasse, y = 1330, sombre}) => {
  const a = pr(sec, t1, 0.35);
  const b = pr(sec, t2, 0.35);
  const s = pr(sec, fin, 0.25, IN);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, opacity: 1 - s, filter: s > 0.02 ? `blur(${s * 10}px)` : undefined}}>
      <div style={{fontSize: 38, fontWeight: 400, color: sombre ? 'rgba(255,255,255,0.6)' : '#8A8A8A', opacity: a, transform: `translateY(${(1 - a) * 16}px)`}}>{fine}</div>
      <div style={{fontSize: 62, fontWeight: 500, color: sombre ? '#fff' : ENCRE, marginTop: 6, letterSpacing: -1, opacity: b, transform: `translateY(${(1 - b) * 22}px)`, filter: b < 0.9 ? `blur(${(1 - b) * 8}px)` : undefined}}>{grasse}</div>
    </div>
  );
};

/* ───────────── scène balle (0 → impact) ───────────── */
// position de la balle : très lente, puis fond sur la canette juste avant l'impact
const balleX = (sec: number) => {
  const lent = L(250, 470, clamp(sec / 24)); // ralenti « 100 000 images/s »
  const fonce = pr(sec, 24.35, 0.65, IN);
  return L(lent, 585, fonce);
};
const compteur = (sec: number) => {
  if (sec < 10) return Math.max(1, Math.round(182 * Math.pow(1 - sec / 10, 1.6)));
  if (sec < 24.35) return 1;
  return Math.max(0, Math.round(1 - pr(sec, 24.35, 0.6, IN)));
};

const SceneBalle: React.FC<{sec: number}> = ({sec}) => {
  const fil = pr(sec, v(2.95), 0.3) * (1 - pr(sec, v(4.35), 0.3));
  const push = 1 + 0.38 * clamp(sec / 10) + 0.25 * pr(sec, 23.8, 1.2, IN);
  const tremble = sec > 23.8 && sec < IMPACT ? Math.sin(sec * 90) * 3 * clamp((sec - 23.8) / 1.2) : 0;
  const n = compteur(sec);
  const orange = n <= 25;
  const bx = balleX(sec);
  const flou = sec > 24.35 ? pr(sec, 24.35, 0.65, IN) * 22 : 0;
  return (
    <AbsoluteFill>
      {/* grille du mode fil de fer */}
      <AbsoluteFill style={{opacity: fil, backgroundImage: 'linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)', backgroundSize: '54px 54px'}} />
      <AbsoluteFill style={{transform: `scale(${push}) translate(${tremble}px, ${tremble * 0.6}px)`, transformOrigin: '600px 820px'}}>
        <div style={{opacity: 1 - fil}}>
          <Balle x={bx} y={800} h={46} flou={flou} />
          <Canette x={700} y={960} h={330} />
        </div>
        <BalleFil x={bx} y={800} h={46} k={fil} />
        <CanetteFil x={700} y={960} h={330} k={fil} />
        {fil > 0.05 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontFamily: MONO, fontSize: 17, color: '#8A8A8A', opacity: fil}}>
            canette.obj&nbsp;&nbsp;|&nbsp;&nbsp;0 polygone réel
          </div>
        )}
        {fil > 0.05 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: MONO, fontSize: 17, color: '#8A8A8A', opacity: fil}}>
            vitesse = 0,0001 m/s&nbsp;&nbsp;|&nbsp;&nbsp;impact = jamais
          </div>
        )}
      </AbsoluteFill>
      {/* compteur « images avant l'impact » */}
      <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: 1 - pr(sec, v(0.85), 0.35, IN)}}>
        <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: '#8A8A8A'}}>IMAGES AVANT L'IMPACT</div>
        <div style={{fontFamily: SANS, fontSize: 150, fontWeight: 300, color: orange ? ORANGE : ENCRE, letterSpacing: -2, lineHeight: 1.1, transform: `scale(${1 + (sec > 9.95 && sec < 10.4 ? 0.12 * (1 - (sec - 9.95) / 0.45) : 0)})`}}>
          {String(n).padStart(3, '0')}
        </div>
      </div>
      <Legende sec={sec} t1={v(0.95)} t2={v(2.7)} fin={v(2.9)} fine="Vous venez de regarder" grasse={<>une <b>balle.</b></>} />
      <Legende sec={sec} t1={v(2.95)} t2={v(3.3)} fin={v(4.35)} fine="Une balle" grasse={<>qui <b>n'existe pas.</b></>} />
      <Legende sec={sec} t1={v(4.45)} t2={v(5.9)} fin={v(7.3)} fine="Et vous attendez toujours" grasse={<b>l'impact.</b>} />
      <Legende sec={sec} t1={v(15.9)} t2={v(17.5)} fin={IMPACT - 0.05} fine="Chez Elzak, on code le logiciel" grasse={<>qui fait <b>enfin bouger</b> les choses.</>} />
    </AbsoluteFill>
  );
};

/* ───────────── téléphone : vos équipes attendent ───────────── */
const PH_W = 560, PH_H = 1140;
const Spinner: React.FC<{sec: number; size: number; c?: string}> = ({sec, size, c = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 50 50" style={{transform: `rotate(${sec * 360}deg)`}}>
    <circle cx="25" cy="25" r="20" fill="none" stroke={c} strokeOpacity="0.2" strokeWidth="5" />
    <circle cx="25" cy="25" r="20" fill="none" stroke={c} strokeWidth="5" strokeDasharray="40 126" strokeLinecap="round" />
  </svg>
);

const CartePeine: React.FC<{sec: number; t: number; fin: number; children: React.ReactNode}> = ({sec, t, fin, children}) => {
  const k = pr(sec, t, 0.4, POP);
  const s = pr(sec, fin, 0.22, IN);
  return (
    <div style={{
      position: 'absolute', left: 30, right: 30, top: 300, padding: '34px 32px', borderRadius: 30,
      background: 'linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))', border: '1px solid rgba(255,255,255,0.16)',
      transform: `translateY(${L(260, 0, k) - s * 200}px) scale(${L(0.8, 1, k)})`, opacity: clamp(k * 3) * (1 - s),
      filter: k < 0.9 || s > 0.02 ? `blur(${(1 - k) * 12 + s * 14}px)` : undefined, color: '#fff', fontFamily: SANS,
    }}>
      {children}
    </div>
  );
};

const Telephone: React.FC<{sec: number}> = ({sec}) => {
  const entre = pr(sec, v(7.25), 0.7, INOUT);
  const sort = pr(sec, v(15.75), 0.6, INOUT);
  const sombre = pr(sec, 16.45, 0.12); // bascule sur le temps fort 16,5 s
  const x = 540, y = 960;
  const sc = L(1.9, 1, entre) * L(1, 1.9, sort);
  if (entre <= 0 || sort >= 1) return null;
  return (
    <AbsoluteFill style={{opacity: clamp(entre * 3) * (1 - clamp((sort - 0.6) * 2.5))}}>
      <div style={{
        position: 'absolute', left: x - PH_W / 2, top: y - PH_H / 2, width: PH_W, height: PH_H, borderRadius: 74,
        background: '#0A0A0C', padding: 14, boxShadow: '0 40px 90px rgba(0,0,0,0.28)', transform: `scale(${sc})`,
      }}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 62, overflow: 'hidden', background: L(0, 1, sombre) > 0.5 ? '#0F1020' : '#FBFAF8'}}>
          {/* en-tête */}
          <div style={{position: 'absolute', top: 26, left: 40, right: 40, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 22, fontWeight: 600, color: sombre > 0.5 ? '#fff' : ENCRE}}>
            <span>9:41</span><span>Votre équipe</span><span>●●●</span>
          </div>
          {/* avant 16,5 : la scène balle en miniature, qui « attend » */}
          {sombre < 1 && (
            <div style={{position: 'absolute', inset: 0, opacity: 1 - sombre}}>
              <div style={{position: 'absolute', left: 90, top: 470, width: 120, height: 2, background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.2))'}} />
              <Img src={staticFile('impact/balle.png')} style={{position: 'absolute', left: 170, top: 456, width: 56, height: 28}} />
              <Img src={staticFile('impact/canette.png')} style={{position: 'absolute', left: 250, top: 380, width: 100, height: 193}} />
              <div style={{position: 'absolute', top: 680, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, fontFamily: SANS, color: '#8A8A8A', fontSize: 26}}>
                <Spinner sec={sec} size={64} c="#8A8A8A" />
                En attente…
              </div>
            </div>
          )}
          {/* après 16,5 : les trois attentes du quotidien */}
          {sombre > 0 && (
            <div style={{position: 'absolute', inset: 0, opacity: sombre, background: 'radial-gradient(90% 60% at 50% 100%, rgba(91,75,240,0.45), rgba(0,0,0,0) 70%)'}}>
              <div style={{position: 'absolute', top: 120, left: 40, fontFamily: SANS, fontSize: 30, fontWeight: 700, color: '#fff'}}>Aujourd'hui</div>
              <div style={{position: 'absolute', top: 166, left: 40, fontFamily: SANS, fontSize: 22, color: 'rgba(255,255,255,0.55)'}}>Exemples</div>
              <CartePeine sec={sec} t={v(10.9)} fin={v(12.1)}>
                <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                  <div style={{width: 74, height: 90, borderRadius: 12, background: '#1F8F55', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 10, fontSize: 18, fontWeight: 800}}>XLSX</div>
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 28, fontWeight: 700}}>rapport_final_v7.xlsx</div>
                    <div style={{fontSize: 22, color: 'rgba(255,255,255,0.6)', marginTop: 6}}>Ouverture du fichier…</div>
                  </div>
                  <Spinner sec={sec} size={54} />
                </div>
                <div style={{marginTop: 26, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.12)'}}>
                  <div style={{width: `${8 + 4 * clamp((sec - v(10.9)) / 1.2)}%`, height: '100%', borderRadius: 6, background: '#fff'}} />
                </div>
                <div style={{fontSize: 52, fontWeight: 700, marginTop: 30}}>Un fichier qui charge.</div>
              </CartePeine>
              <CartePeine sec={sec} t={v(12.15)} fin={v(13.7)}>
                <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
                  <div style={{width: 74, height: 74, borderRadius: 37, background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38}}>⏳</div>
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 28, fontWeight: 700}}>Devis n° 0412</div>
                    <div style={{fontSize: 22, color: '#FFB86B', marginTop: 6}}>En attente de validation · 3 jours</div>
                  </div>
                </div>
                <div style={{display: 'flex', gap: 14, marginTop: 26}}>
                  {['Envoyé', 'Relancé', 'Relancé'].map((t, i) => (
                    <div key={i} style={{flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 14, background: 'rgba(255,255,255,0.08)', fontSize: 20, opacity: clamp((sec - v(12.3) - i * 0.25) * 5)}}>{t}</div>
                  ))}
                </div>
                <div style={{fontSize: 52, fontWeight: 700, marginTop: 30}}>Une validation qui traîne.</div>
              </CartePeine>
              <CartePeine sec={sec} t={v(13.75)} fin={v(15.6)}>
                <div style={{display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 4, fontFamily: MONO, fontSize: 20}}>
                  {['Client', 'Heures', 'Total', 'Keller', '12', '', 'Girard', '8', '', 'Favre', '15', ''].map((t, i) => {
                    const tape = i % 3 === 2 && i > 2 ? String(Math.round([0, 0, 0, 0, 0, 1440, 0, 0, 960, 0, 0, 1800][i] * clamp((sec - v(14.2) - i * 0.06) * 2.5))) : t;
                    return <div key={i} style={{padding: '10px 10px', background: i < 3 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)', fontWeight: i < 3 ? 700 : 400}}>{tape === '0' ? '' : tape}</div>;
                  })}
                </div>
                <div style={{fontSize: 52, fontWeight: 700, marginTop: 30}}>Un rapport refait à la main.</div>
              </CartePeine>
            </div>
          )}
        </div>
      </div>
      <Legende sec={sec} t1={v(7.4)} t2={v(8.7)} fin={v(10.75)} fine="Vos équipes, elles," grasse={<>attendent comme ça. <b>Tous les jours.</b></>} y={1560} />
    </AbsoluteFill>
  );
};

/* ───────────── impact : la canette vole en éclats ───────────── */
const ECLATS: [number, number][][] = [
  [[0, 0], [45, 0], [38, 22], [0, 18]], [[45, 0], [100, 0], [100, 25], [38, 22]],
  [[0, 18], [38, 22], [30, 45], [0, 40]], [[38, 22], [100, 25], [100, 48], [55, 46], [30, 45]],
  [[0, 40], [30, 45], [22, 66], [0, 62]], [[30, 45], [55, 46], [60, 70], [22, 66]], [[55, 46], [100, 48], [100, 72], [60, 70]],
  [[0, 62], [22, 66], [35, 85], [0, 84]], [[22, 66], [60, 70], [58, 88], [35, 85]], [[60, 70], [100, 72], [100, 90], [58, 88]],
  [[0, 84], [35, 85], [40, 100], [0, 100]], [[35, 85], [58, 88], [70, 100], [40, 100]], [[58, 88], [100, 90], [100, 100], [70, 100]],
];
const Impact: React.FC<{sec: number}> = ({sec}) => {
  const t = sec - IMPACT;
  if (t < 0 || t > 2.2) return null;
  const push = 1.63; // même cadrage que la fin de la scène balle
  const h = 330, w = (h * CAN_W) / CAN_H;
  const flash = Math.exp(-t * 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 820px'}}>
        {ECLATS.map((pts, i) => {
          const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
          const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
          const dir = Math.atan2(cy - 45, cx - 10) + (i % 2 ? 0.3 : -0.3);
          const vit = 520 + (i * 97) % 380;
          const dx = Math.cos(dir) * vit * t + 260 * t;
          const dy = Math.sin(dir) * vit * t + 900 * t * t;
          return (
            <Img key={i} src={staticFile('impact/canette.png')} style={{
              position: 'absolute', left: 700 - w / 2, top: 960 - h, width: w, height: h,
              clipPath: `polygon(${pts.map((p) => `${p[0]}% ${p[1]}%`).join(',')})`,
              transform: `translate(${dx}px, ${dy}px) rotate(${(i % 3 - 1) * 260 * t}deg)`, transformOrigin: `${cx}% ${cy}%`,
              opacity: 1 - clamp((t - 0.7) / 0.5), filter: `blur(${Math.min(6, t * 10)}px)`,
            }} />
          );
        })}
        {Array.from({length: 40}, (_, i) => {
          const a = (i * 137.5 * Math.PI) / 180;
          const r = (200 + (i * 53) % 500) * Math.pow(t, 0.6);
          return <div key={i} style={{position: 'absolute', left: 640 + Math.cos(a) * r, top: 800 + Math.sin(a) * r * 0.8 + 300 * t * t, width: 8 + (i % 4) * 4, height: 3 + (i % 3) * 2, background: i % 5 ? '#2A2A2A' : '#B8B8BC', transform: `rotate(${i * 40 + t * 500}deg)`, opacity: 1 - clamp((t - 0.5) / 0.6)}} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.9}} />
    </AbsoluteFill>
  );
};

/* ───────────── logo + signature + appel ───────────── */
const Signature: React.FC<{sec: number; fin?: boolean}> = ({sec, fin = false}) => {
  const k = pr(sec, IMPACT + 0.35, 0.8);
  const sombre = pr(sec, 32.4, 0.6, INOUT);
  const mots: [string, number][] = [['SUR MESURE', v(20.9)], ['RAPIDE', v(21.7)], ['SANS ATTENTE', v(22.5)]];
  const cta = pr(sec, 30.0, 0.45, POP);
  const marque = pr(sec, 32.6, 0.6, POP);
  const teinte = (sec - 32.6) * 70;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: SANS}}>
      {!fin && <div style={{marginTop: -140, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', fontSize: 176, fontWeight: 200, letterSpacing: 34, marginRight: -34, color: sombre > 0.5 ? '#fff' : ENCRE, opacity: clamp(k * 1.5), filter: k < 0.95 ? `blur(${(1 - k) * 18}px)` : undefined, transform: `scale(${L(1.25, 1, k)})`}}>
          ELZAK
        </div>
        <div style={{display: 'flex', gap: 28, marginTop: 30, fontSize: 30, letterSpacing: 9, color: sombre > 0.5 ? 'rgba(255,255,255,0.75)' : '#555'}}>
          {mots.map(([m, t], i) => {
            const a = pr(sec, t, 0.35);
            return (
              <React.Fragment key={m}>
                {i > 0 && <span style={{opacity: a}}>|</span>}
                <span style={{opacity: a, transform: `translateY(${(1 - a) * 20}px)`, display: 'inline-block', filter: a < 0.9 ? `blur(${(1 - a) * 8}px)` : undefined}}>{m}</span>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{
          marginTop: 70, padding: '18px 40px', borderRadius: 50, border: `2px solid ${sombre > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(20,20,20,0.35)'}`,
          fontSize: 34, color: sombre > 0.5 ? '#fff' : ENCRE, transform: `scale(${cta})`, opacity: clamp(cta * 3),
        }}>
          Écrivez <b>« IMPACT »</b> en message
        </div>
      </div>}
      {/* fin : la marque ELZAK apparaît par-dessus, sur fond sombre */}
      {fin && <>
      <div style={{position: 'absolute', top: 760, width: 210, height: 210, borderRadius: 56, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${marque})`, opacity: clamp(marque * 3), boxShadow: `0 0 90px hsla(${235 + 25 * Math.sin(teinte / 50)},90%,65%,0.7)`}}>
        <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 160, height: 160}} />
      </div>
      <div style={{position: 'absolute', top: 1000, fontSize: 40, fontWeight: 700, letterSpacing: 3, color: '#fff', opacity: pr(sec, 32.9, 0.4)}}>ELZAK.CH</div>
      <div style={{position: 'absolute', top: 1090, padding: '16px 36px', borderRadius: 50, border: '2px solid rgba(255,255,255,0.5)', fontSize: 32, color: '#fff', opacity: pr(sec, 33.1, 0.4)}}>Écrivez <b>« IMPACT »</b> en message</div>
      </>}
    </AbsoluteFill>
  );
};

/* ═════════════ images ═════════════ */
export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const sombre = pr(sec, 32.4, 0.6, INOUT);
  const telAct = sec > v(7.2) && sec < v(16.4);
  const choc = sec > IMPACT ? Math.exp(-(sec - IMPACT) * 7) : 0;
  const shake = choc * 22;
  return (
    <Fonts>
      <AbsoluteFill style={{background: FOND, overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `translate(${Math.sin(sec * 61) * shake}px, ${Math.cos(sec * 47) * shake}px)`}}>
          {sec < IMPACT && (
            <AbsoluteFill style={{opacity: telAct ? 1 - pr(sec, v(7.25), 0.35) + pr(sec, v(15.9), 0.4) : 1}}>
              <SceneBalle sec={sec} />
            </AbsoluteFill>
          )}
          {telAct && <Telephone sec={sec} />}
          <Impact sec={sec} />
          {sec > IMPACT && <Signature sec={sec} />}
        </AbsoluteFill>
        <AbsoluteFill style={{background: '#2B2B2E', opacity: sombre * 0.92, pointerEvents: 'none'}} />
        {sec > 32.4 && <AbsoluteFill style={{opacity: sombre}}><Signature sec={sec} fin /></AbsoluteFill>}
        <Hud sec={sec} sombre={sombre} />
      </AbsoluteFill>
    </Fonts>
  );
};

const SFX: [number, string, number][] = [
  [v(2.95), 'tech/sfx_whoosh.wav', 0.2], [v(4.35), 'tech/sfx_whoosh.wav', 0.2], [v(7.25), 'tech/sfx_whoosh.wav', 0.3],
  [16.45, 'tech/sfx_whoosh.wav', 0.35], [v(10.9), 'tech/sfx_bulle.wav', 0.3], [v(12.15), 'tech/sfx_bulle.wav', 0.3], [v(13.75), 'tech/sfx_bulle.wav', 0.3],
  [v(15.75), 'tech/sfx_whoosh.wav', 0.3], [24.35, 'tech/sfx_whoosh.wav', 0.4], [IMPACT, 'impact/sfx_impact.wav', 0.75],
  [30.0, 'tech/sfx_bulle.wav', 0.35], [32.6, 'tech/sfx_logo.wav', 0.45],
];

export const ImpactFilm: React.FC<{musique?: boolean}> = ({musique = false}) => (
  <AbsoluteFill>
    <Images />
    <Sequence from={Math.round(V0 * FPS)}><Audio src={staticFile('impact/voix_impact_p4.mp3')} /></Sequence>
    {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL - fr) / 25)} />}
    {SFX.map(([t, src, vol], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={2 * FPS}>
        <Audio src={staticFile(src)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

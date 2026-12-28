import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Impact » — adaptation ELZAK de la référence « balle au ralenti ».
// Voix : Anna P, prise 4 (début au rythme naturel, suite à ×1,1), posée à V0 = 5,45 s
// pour que « …bouger les choses. » finisse juste avant le coup fort de « Let Him Cook » à 25,0 s
// (musique ajoutée dans Instagram, démarrée à 0:00 ; temps forts : 10,0 · 16,5 · 25,0 · 30,0 s ; temps = 2,42 + n × 0,5806).

export const FPS = 30;
export const TOTAL = 47 * FPS;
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
        {sec > IMPACT ? 'EN DIRECT · ELZAK' : modeAttente ? `EN ATTENTE ${sec.toFixed(1)} s` : `REC ${tc(sec)}`}
      </div>
      <div style={{position: 'absolute', right: 60, top: 60}}>{sec > IMPACT ? 'SION · 46.23°N 7.36°E' : modeAttente ? 'ELZAK.CH' : '100 000 IPS'}</div>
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
  const tr = sec - IMPACT;
  if (tr < 0 || tr > 2.2) return null;
  const t = tr < 0.45 ? tr * 0.3 : 0.135 + (tr - 0.45) * 1.25; // ralenti puis accélération
  const onde = clamp(tr / 0.7);
  const push = 1.63; // même cadrage que la fin de la scène balle
  const h = 330, w = (h * CAN_W) / CAN_H;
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
      <div style={{position: 'absolute', left: 640 - 900 * onde, top: 800 - 900 * onde, width: 1800 * onde, height: 1800 * onde, borderRadius: '50%', border: `${10 * (1 - onde)}px solid rgba(201,101,43,${0.8 * (1 - onde)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 640px 800px, #fff 0%, #FFE2C8 35%, rgba(255,255,255,0) 70%)', opacity: Math.exp(-tr * 6)}} />
      <AbsoluteFill style={{background: '#fff', opacity: Math.exp(-tr * 14) * 0.95}} />
    </AbsoluteFill>
  );
};


/* ═════════════ après l'impact : ce que fait ELZAK, calé mot à mot ═════════════ */
// temps des mots (film) relevés sur voix_impact_v2.mp3
const W = {
  elzak: 25.63, studio: 26.37, sion: 27.29, taches: 27.69, auto: 29.31, clients: 30.07, reunis: 31.05,
  outils: 32.23, connectes: 33.33, fidu: 34.19, regies: 35.35, garages: 36.01, artisans: 36.57,
  code: 37.37, exact: 38.49, entreprise: 39.39, elzak2: 40.57, mesure: 41.31, rapide: 42.29, attente: 43.05, ecrivez: 44.29, fin: 45.95,
};

const Plan: React.FC<{sec: number; a: number; b: number; children: React.ReactNode; dark?: boolean}> = ({sec, a, b, children, dark}) => {
  if (sec < a - 0.05 || sec > b + 0.3) return null;
  const k = pr(sec, a, 0.28);
  const s = pr(sec, b, 0.25, IN);
  return (
    <AbsoluteFill style={{
      background: dark ? '#0B0B0D' : undefined,
      opacity: clamp(k * 2.5) * (1 - s),
      transform: `scale(${L(1.12, 1, k) * L(1, 0.92, s)}) translateY(${s * -80}px)`,
      filter: k < 0.95 || s > 0.02 ? `blur(${(1 - k) * 16 + s * 18}px)` : undefined,
    }}>
      {children}
    </AbsoluteFill>
  );
};

/* gros titre qui « claque » */
const Claque: React.FC<{sec: number; t: number; children: React.ReactNode; size?: number; color?: string; y?: number; italic?: boolean}> = ({sec, t, children, size = 120, color = ENCRE, y = 1360, italic}) => {
  const k = pr(sec, t, 0.32, POP);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: size, fontWeight: 800, letterSpacing: -4, color,
      fontStyle: italic ? 'italic' : undefined, opacity: clamp(k * 3), transform: `scale(${L(1.8, 1, clamp(k))})`, filter: k < 0.9 ? `blur(${(1 - k) * 14}px)` : undefined}}>
      {children}
    </div>
  );
};
const Sur: React.FC<{sec: number; t: number; children: React.ReactNode; y?: number; color?: string}> = ({sec, t, children, y = 1270, color = '#8A8A8A'}) => {
  const k = pr(sec, t, 0.3);
  return <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 44, color, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>{children}</div>;
};

const verre: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(255,255,255,0.95), rgba(255,255,255,0.78))', border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 30px 70px rgba(30,30,40,0.14)', borderRadius: 36,
};

/* 1 · ELZAK, studio numérique à Sion — réticule de précision sur Sion */
const SceneSion: React.FC<{sec: number}> = ({sec}) => {
  const logo = pr(sec, W.elzak - 0.1, 0.45, POP);
  const vise = pr(sec, W.studio, 0.8, INOUT);
  const coord = '46.23° N · 7.36° E';
  const nc = Math.round(clamp((sec - W.sion) / 0.5) * coord.length);
  return (
    <Plan sec={sec} a={IMPACT + 0.3} b={W.taches - 0.15}>
      <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 190, fontWeight: 200, letterSpacing: 36, marginLeft: 18, color: ENCRE,
        transform: `scale(${L(2.2, 1, clamp(logo))})`, opacity: clamp(logo * 3), filter: logo < 0.9 ? `blur(${(1 - logo) * 20}px)` : undefined}}>ELZAK</div>
      <svg width="520" height="520" viewBox="0 0 520 520" style={{position: 'absolute', left: 280, top: 760, opacity: clamp(vise * 3), transform: `scale(${L(2.6, 1, vise)}) rotate(${L(-90, 0, vise)}deg)`}}>
        <circle cx="260" cy="260" r="200" fill="none" stroke={ORANGE} strokeWidth="4" strokeDasharray="1257" strokeDashoffset={1257 * (1 - vise)} />
        <circle cx="260" cy="260" r="120" fill="none" stroke={ORANGE} strokeWidth="2" opacity="0.6" />
        {[0, 90, 180, 270].map((a) => <line key={a} x1="260" y1="20" x2="260" y2="110" stroke={ORANGE} strokeWidth="4" transform={`rotate(${a} 260 260)`} />)}
        <circle cx="260" cy="260" r={10 + 6 * Math.sin(sec * 8)} fill={ORANGE} />
      </svg>
      <div style={{position: 'absolute', top: 1310, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: '#8A8A8A', opacity: pr(sec, W.studio, 0.3)}}>STUDIO NUMÉRIQUE</div>
      <Claque sec={sec} t={W.sion - 0.05} y={1360} size={150}>Sion<span style={{color: ORANGE}}>.</span></Claque>
      <div style={{position: 'absolute', top: 1560, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 30, color: ORANGE}}>{coord.slice(0, nc)}</div>
    </Plan>
  );
};

/* 2 · Vos tâches répétitives ? Automatisées. */
const TACHES = ['Relances clients', 'Saisie des heures', 'Factures du mois', 'Rapport hebdomadaire', 'Planning des équipes'];
const SceneTaches: React.FC<{sec: number}> = ({sec}) => (
  <Plan sec={sec} a={W.taches - 0.1} b={W.clients - 0.12}>
    <Sur sec={sec} t={W.taches} y={330}>Vos tâches répétitives ?</Sur>
    <div style={{position: 'absolute', left: 150, top: 440, width: 780, padding: '30px 40px', ...verre}}>
      {TACHES.map((t, i) => {
        const k = pr(sec, W.taches + 0.1 + i * 0.12, 0.35);
        const ok = pr(sec, W.auto - 0.1 + i * 0.1, 0.3, POP);
        return (
          <div key={t} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '24px 0', borderBottom: i < 4 ? '2px solid #EEECE8' : undefined, opacity: k, transform: `translateX(${(1 - k) * 80}px)`, fontFamily: SANS}}>
            <div style={{width: 54, height: 54, borderRadius: 16, border: `3px solid ${ok > 0.5 ? '#12A579' : '#CFCBC4'}`, background: ok > 0.5 ? '#12A579' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 34, fontWeight: 800, transform: `scale(${1 + 0.25 * Math.sin(Math.PI * clamp(ok))})`}}>{ok > 0.5 ? '✓' : ''}</div>
            <div style={{flex: 1, fontSize: 38, fontWeight: 600, color: ok > 0.5 ? '#9A968F' : ENCRE, textDecoration: ok > 0.5 ? 'line-through' : undefined}}>{t}</div>
            <div style={{fontSize: 24, fontWeight: 700, color: '#12A579', opacity: ok}}>AUTO</div>
          </div>
        );
      })}
    </div>
    <Claque sec={sec} t={W.auto - 0.05} y={1330} color="#12A579" italic>Automatisées.</Claque>
  </Plan>
);

/* 3 · Vos clients ? Réunis au même endroit. */
const SOURCES: [string, string, number, number][] = [['📧', 'E-mail', -320, -420], ['📊', 'Tableur', 330, -380], ['📝', 'Notes', -360, 260], ['📱', 'SMS', 340, 300], ['📁', 'Dossier', 0, -560], ['☎️', 'Appel', 0, 470]];
const SceneClients: React.FC<{sec: number}> = ({sec}) => {
  const reunit = pr(sec, W.reunis - 0.15, 0.55, INOUT);
  const fiche = pr(sec, W.reunis + 0.25, 0.45, POP);
  return (
    <Plan sec={sec} a={W.clients - 0.1} b={W.outils - 0.12}>
      <Sur sec={sec} t={W.clients} y={300}>Vos clients ?</Sur>
      {SOURCES.map(([ic, n, dx, dy], i) => {
        const k = pr(sec, W.clients + i * 0.06, 0.35, POP);
        return (
          <div key={n} style={{position: 'absolute', left: 540 + dx * (1 - reunit) - 120, top: 900 + dy * (1 - reunit) - 60, width: 240, padding: '20px 0', ...verre, borderRadius: 26,
            textAlign: 'center', fontFamily: SANS, fontSize: 30, fontWeight: 600, transform: `scale(${k * L(1, 0.3, reunit)}) rotate(${(i % 2 ? 6 : -6) * (1 - reunit)}deg)`, opacity: clamp(k * 3) * (1 - clamp((reunit - 0.7) * 3.3))}}>
            <span style={{fontSize: 40}}>{ic}</span> {n}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 190, top: 700, width: 700, padding: '36px 40px', ...verre, transform: `scale(${fiche})`, opacity: clamp(fiche * 3), fontFamily: SANS}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 96, height: 96, borderRadius: 48, background: 'linear-gradient(135deg,#7B5CFF,#2F6BFF)', color: '#fff', fontSize: 40, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>MK</div>
          <div><div style={{fontSize: 42, fontWeight: 800}}>M. Keller</div><div style={{fontSize: 26, color: '#8A8A8A'}}>Client · exemple</div></div>
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 28, flexWrap: 'wrap'}}>
          {['E-mails', 'Devis', 'Factures', 'Notes', 'Appels'].map((t, i) => (
            <div key={t} style={{padding: '10px 20px', borderRadius: 20, background: '#F1EFEB', fontSize: 24, fontWeight: 600, opacity: clamp((sec - W.reunis - 0.4 - i * 0.07) * 6)}}>{t}</div>
          ))}
        </div>
      </div>
      <Claque sec={sec} t={W.reunis + 0.35} y={1330}>Au même endroit.</Claque>
    </Plan>
  );
};

/* 4 · Vos outils ? Enfin connectés. */
const OUT4: [string, number, number, string][] = [['Clients', 300, 640, '#2F6BFF'], ['Devis', 780, 640, '#7B5CFF'], ['Planning', 300, 1080, '#12A579'], ['Factures', 780, 1080, '#FF8A2A']];
const SceneOutils: React.FC<{sec: number}> = ({sec}) => {
  const lie = pr(sec, W.connectes - 0.1, 0.45);
  return (
    <Plan sec={sec} a={W.outils - 0.1} b={W.fidu - 0.12}>
      <Sur sec={sec} t={W.outils} y={330}>Vos outils ?</Sur>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        {[[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]].map(([a, b], i) => {
          const A = OUT4[a], B = OUT4[b];
          const len = Math.hypot(B[1] - A[1], B[2] - A[2]);
          const pulse = ((sec * 1.6 + i * 0.3) % 1);
          return (
            <g key={i}>
              <line x1={A[1]} y1={A[2]} x2={B[1]} y2={B[2]} stroke="#D6D2CB" strokeWidth="4" strokeDasharray="6 14" />
              <line x1={A[1]} y1={A[2]} x2={B[1]} y2={B[2]} stroke={ORANGE} strokeWidth="6" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - lie)} />
              {lie > 0.95 && <circle cx={L(A[1], B[1], pulse)} cy={L(A[2], B[2], pulse)} r="9" fill={ORANGE} />}
            </g>
          );
        })}
      </svg>
      {OUT4.map(([n, x, y, c], i) => {
        const k = pr(sec, W.outils + i * 0.08, 0.4, POP);
        const flash = Math.exp(-Math.max(0, sec - W.connectes - 0.35) * 5) * (sec > W.connectes + 0.35 ? 1 : 0);
        return (
          <div key={n} style={{position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, ...verre, borderRadius: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
            transform: `scale(${k * (1 + 0.08 * flash)})`, boxShadow: `0 0 ${70 * flash}px rgba(201,101,43,0.6), 0 30px 70px rgba(30,30,40,0.14)`, fontFamily: SANS}}>
            <div style={{width: 92, height: 92, borderRadius: 26, background: c}} />
            <div style={{fontSize: 34, fontWeight: 700}}>{n}</div>
          </div>
        );
      })}
      <Claque sec={sec} t={W.connectes - 0.05} y={1330} color={ORANGE} italic>Enfin connectés.</Claque>
    </Plan>
  );
};

/* 5 · Fiduciaires, régies, garages, artisans — un mot par coup, fond qui alterne */
const SECTEURS: [string, number, string][] = [['FIDUCIAIRES', W.fidu, '§'], ['RÉGIES', W.regies, '⌂'], ['GARAGES', W.garages, '⚙'], ['ARTISANS', W.artisans, '✦']];
const SceneSecteurs: React.FC<{sec: number}> = ({sec}) => {
  if (sec < W.fidu - 0.1 || sec > W.code + 0.2) return null;
  const i = SECTEURS.reduce((m, s, j) => (sec >= s[1] - 0.06 ? j : m), 0);
  const [mot, t] = SECTEURS[i];
  const k = pr(sec, t - 0.06, 0.25, POP);
  const noir = i % 2 === 0;
  const sortie = pr(sec, W.code - 0.12, 0.25, IN);
  return (
    <AbsoluteFill style={{background: noir ? '#0B0B0D' : FOND, opacity: 1 - sortie}}>
      <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 28, letterSpacing: 6, color: noir ? 'rgba(255,255,255,0.5)' : '#8A8A8A'}}>
        ON CODE POUR LES {String(i + 1).padStart(2, '0')}/04
      </div>
      <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: mot.length > 9 ? 150 : 190, fontWeight: 900, letterSpacing: -6, color: noir ? '#fff' : ENCRE,
        transform: `scale(${L(2.4, 1, clamp(k))})`, opacity: clamp(k * 3), filter: k < 0.9 ? `blur(${(1 - k) * 18}px)` : undefined}}>
        {mot}
      </div>
      <div style={{position: 'absolute', top: 1060, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
        {SECTEURS.map((s, j) => <div key={j} style={{width: j === i ? 70 : 18, height: 18, borderRadius: 9, background: j === i ? ORANGE : noir ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)'}} />)}
      </div>
    </AbsoluteFill>
  );
};

/* 6 · On code le logiciel exact de votre entreprise */
const CODE = [
  ['const', ' logiciel = ', 'surMesure', '({'],
  ['  pour', ': ', "'votre entreprise'", ','],
  ['  process', ': ', 'vosProcess', ','],
  ['  attente', ': ', '0', ','],
  ['})', '', '', ''],
];
const SceneCode: React.FC<{sec: number}> = ({sec}) => {
  const total = CODE.reduce((a, l) => a + l.join('').length, 0);
  const n = Math.round(clamp((sec - W.code - 0.1) / 1.0) * total);
  let reste = n;
  const app = pr(sec, W.entreprise - 0.1, 0.5, POP);
  return (
    <Plan sec={sec} a={W.code - 0.1} b={W.elzak2 - 0.15}>
      <div style={{position: 'absolute', left: 110, top: 470, width: 860, borderRadius: 30, background: '#121318', boxShadow: '0 40px 90px rgba(0,0,0,0.3)', overflow: 'hidden', transform: `scale(${L(1, 0.92, app)})`}}>
        <div style={{display: 'flex', gap: 12, padding: '22px 26px', background: '#1B1D24'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
          <div style={{marginLeft: 18, fontFamily: MONO, fontSize: 22, color: '#8A8FA0'}}>votre-logiciel.ts</div>
        </div>
        <div style={{padding: '30px 34px', fontFamily: MONO, fontSize: 34, lineHeight: 1.65}}>
          {CODE.map((l, i) => {
            const cols = ['#C792EA', '#E6E6E6', '#82AAFF', '#E6E6E6'];
            return (
              <div key={i} style={{minHeight: 56}}>
                {l.map((part, j) => {
                  const vis = part.slice(0, Math.max(0, reste));
                  reste -= part.length;
                  return <span key={j} style={{color: j === 2 && part.startsWith("'") ? '#C3E88D' : j === 2 && part === '0' ? '#F78C6C' : cols[j]}}>{vis}</span>;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 250, top: 1000, width: 580, padding: '30px 36px', ...verre, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${app})`, opacity: clamp(app * 3), fontFamily: SANS}}>
        <div style={{width: 84, height: 84, borderRadius: 24, background: '#12A579', color: '#fff', fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
        <div><div style={{fontSize: 38, fontWeight: 800}}>Votre logiciel</div><div style={{fontSize: 26, color: '#8A8A8A'}}>Livré · sur mesure</div></div>
      </div>
      <Claque sec={sec} t={W.exact - 0.05} y={1330}>Le logiciel <span style={{color: ORANGE}}>exact.</span></Claque>
    </Plan>
  );
};

/* 7 · signature + appel + fin */
const Signature2: React.FC<{sec: number}> = ({sec}) => {
  const k = pr(sec, W.elzak2 - 0.1, 0.45, POP);
  const mots: [string, number][] = [['SUR MESURE', W.mesure], ['RAPIDE', W.rapide], ['SANS ATTENTE', W.attente]];
  const cta = pr(sec, W.ecrivez, 0.45, POP);
  const fin = pr(sec, W.fin, 0.5, INOUT);
  const marque = pr(sec, W.fin + 0.15, 0.55, POP);
  return (
    <AbsoluteFill style={{fontFamily: SANS}}>
      <AbsoluteFill style={{opacity: 1 - fin, filter: fin > 0.02 ? `blur(${fin * 14}px)` : undefined}}>
        <div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontSize: 190, fontWeight: 200, letterSpacing: 36, marginLeft: 18, color: ENCRE, transform: `scale(${L(1.9, 1, clamp(k))})`, opacity: clamp(k * 3), filter: k < 0.9 ? `blur(${(1 - k) * 18}px)` : undefined}}>ELZAK</div>
        <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center', gap: 26, fontSize: 34, letterSpacing: 8, color: '#444'}}>
          {mots.map(([m, t], i) => {
            const a = pr(sec, t - 0.05, 0.3, POP);
            return (
              <React.Fragment key={m}>
                {i > 0 && <span style={{opacity: clamp(a * 3), color: ORANGE}}>|</span>}
                <span style={{display: 'inline-block', opacity: clamp(a * 3), transform: `scale(${L(1.6, 1, clamp(a))})`, filter: a < 0.9 ? `blur(${(1 - a) * 8}px)` : undefined}}>{m}</span>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div style={{padding: '22px 46px', borderRadius: 60, background: ENCRE, color: '#fff', fontSize: 38, transform: `scale(${cta})`, opacity: clamp(cta * 3), boxShadow: `0 0 ${50 * cta}px rgba(201,101,43,0.45)`}}>
            Écrivez <b style={{color: '#FFB27A'}}>« IMPACT »</b> en message
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#0B0B0D', opacity: fin}}>
        <div style={{position: 'absolute', left: 540 - 115, top: 640, width: 230, height: 230, borderRadius: 62, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${marque})`, opacity: clamp(marque * 3), boxShadow: '0 0 100px rgba(201,101,43,0.55)'}}>
          <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 176, height: 176}} />
        </div>
        <div style={{position: 'absolute', top: 940, width: '100%', textAlign: 'center', fontSize: 64, fontWeight: 800, letterSpacing: 8, color: '#fff', opacity: pr(sec, W.fin + 0.35, 0.4)}}>ELZAK</div>
        <div style={{position: 'absolute', top: 1030, width: '100%', textAlign: 'center', fontSize: 34, color: 'rgba(255,255,255,0.65)', opacity: pr(sec, W.fin + 0.5, 0.4)}}>Studio numérique · Sion · elzak.ch</div>
        <div style={{position: 'absolute', top: 1130, width: '100%', display: 'flex', justifyContent: 'center', opacity: pr(sec, W.fin + 0.6, 0.4)}}>
          <div style={{padding: '16px 36px', borderRadius: 50, border: '2px solid rgba(255,255,255,0.45)', color: '#fff', fontSize: 32}}>Écrivez <b>« IMPACT »</b> en message</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ═════════════ images ═════════════ */
export const Images: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const telAct = sec > v(7.2) && sec < v(16.4);
  // secousses : l'impact, puis chaque mot qui claque
  const coups = [IMPACT, W.sion, W.auto, W.reunis + 0.35, W.connectes, W.fidu, W.regies, W.garages, W.artisans, W.exact, W.elzak2, W.mesure, W.rapide, W.attente, W.ecrivez];
  const shake = coups.reduce((m, t, i) => (sec >= t ? Math.max(m, Math.exp(-(sec - t) * (i === 0 ? 6 : 14)) * (i === 0 ? 26 : 9)) : m), 0);
  const fin = pr(sec, W.fin, 0.5, INOUT);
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
          {sec > IMPACT && (
            <>
              <SceneSion sec={sec} />
              <SceneTaches sec={sec} />
              <SceneClients sec={sec} />
              <SceneOutils sec={sec} />
              <SceneSecteurs sec={sec} />
              <SceneCode sec={sec} />
              {sec > W.elzak2 - 0.2 && <Signature2 sec={sec} />}
            </>
          )}
          <Impact sec={sec} />
        </AbsoluteFill>
        <Hud sec={sec} sombre={sec > W.fin || (sec > W.fidu - 0.06 && sec < W.code - 0.1 && [W.fidu, W.garages].some((t, i) => sec >= t - 0.06 && sec < [W.regies, W.artisans][i] - 0.06)) ? 1 : fin} />
      </AbsoluteFill>
    </Fonts>
  );
};

const SFX: [number, string, number][] = [
  [v(2.95), 'tech/sfx_whoosh.wav', 0.2], [v(4.35), 'tech/sfx_whoosh.wav', 0.2], [v(7.25), 'tech/sfx_whoosh.wav', 0.3],
  [16.45, 'tech/sfx_whoosh.wav', 0.35], [v(10.9), 'tech/sfx_bulle.wav', 0.3], [v(12.15), 'tech/sfx_bulle.wav', 0.3], [v(13.75), 'tech/sfx_bulle.wav', 0.3],
  [v(15.75), 'tech/sfx_whoosh.wav', 0.3], [24.35, 'tech/sfx_whoosh.wav', 0.45], [IMPACT, 'impact/sfx_impact.wav', 0.9],
  [W.elzak - 0.1, 'tech/sfx_logo.wav', 0.35], [W.sion, 'tech/sfx_bulle.wav', 0.3],
  [W.taches - 0.1, 'tech/sfx_whoosh.wav', 0.25], [W.auto, 'tech/sfx_bulle.wav', 0.35],
  [W.clients - 0.1, 'tech/sfx_whoosh.wav', 0.25], [W.reunis + 0.25, 'tech/sfx_bulle.wav', 0.35],
  [W.outils - 0.1, 'tech/sfx_whoosh.wav', 0.25], [W.connectes, 'tech/sfx_bulle.wav', 0.35],
  [W.fidu - 0.06, 'impact/sfx_impact.wav', 0.25], [W.regies - 0.06, 'impact/sfx_impact.wav', 0.25], [W.garages - 0.06, 'impact/sfx_impact.wav', 0.25], [W.artisans - 0.06, 'impact/sfx_impact.wav', 0.25],
  [W.code - 0.1, 'tech/sfx_whoosh.wav', 0.25], [W.entreprise - 0.1, 'tech/sfx_bulle.wav', 0.35],
  [W.elzak2 - 0.1, 'tech/sfx_whoosh.wav', 0.3], [W.ecrivez, 'tech/sfx_bulle.wav', 0.4], [W.fin + 0.15, 'tech/sfx_logo.wav', 0.45],
];

export const ImpactFilm2: React.FC<{musique?: boolean}> = ({musique = false}) => (
  <AbsoluteFill>
    <Images />
    <Sequence from={Math.round(V0 * FPS)}><Audio src={staticFile('impact/voix_impact_v2.mp3')} /></Sequence>
    {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL - fr) / 25)} />}
    {SFX.map(([t, src, vol], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={2 * FPS}>
        <Audio src={staticFile(src)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

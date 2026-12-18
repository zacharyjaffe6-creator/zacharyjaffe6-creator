import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, P, L, clamp, OUT, IN, INOUT} from '../elzak2/fx';

// « Impact » V4 — un seul monde 3D : la caméra voyage d'une scène à l'autre (virages, travellings), image lisse sans grain.
// Base : V3 (Film3.tsx, inchangé).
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
const Legende: React.FC<{sec: number; t1: number; t2: number; fin: number; fine: string; forte: React.ReactNode; y?: number; taille?: number}> = ({sec, t1, t2, fin, fine, forte, y = 1400, taille = 66}) => {
  const a = pr(sec, t1, 0.45, DOUX), b = pr(sec, t2, 0.5, DOUX), s = pr(sec, fin, 0.3, IN);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, opacity: 1 - s, filter: s > 0.02 ? `blur(${s * 12}px)` : undefined}}>
      <div style={{fontSize: 36, fontWeight: 400, letterSpacing: 0.5, color: 'rgba(255,255,255,0.5)', opacity: a, transform: `translateY(${(1 - a) * 18}px)`}}>{fine}</div>
      <div style={{fontSize: taille, fontWeight: 600, letterSpacing: -1.5, marginTop: 8, opacity: b, transform: `translateY(${(1 - b) * 26}px)`, filter: b < 0.95 ? `blur(${(1 - b) * 10}px)` : undefined, ...degrade()}}>{forte}</div>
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
      transform: `perspective(900px) rotateX(${L(35, 0, k)}deg) translateY(${L(160, 0, k) - s * 160}px)`, opacity: clamp(k * 2.5) * (1 - s),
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
                  <div style={{width: 70, height: 84, borderRadius: 12, background: 'linear-gradient(160deg,#2BB673,#147A48)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8, fontSize: 16, fontWeight: 800}}>XLSX</div>
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 27, fontWeight: 600}}>rapport_final_v7.xlsx</div>
                    <div style={{fontSize: 21, color: 'rgba(255,255,255,0.5)', marginTop: 6}}>Ouverture du fichier…</div>
                  </div>
                  <Spinner sec={sec} size={50} c={BLEU} />
                </div>
                <div style={{marginTop: 24, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)'}}>
                  <div style={{width: `${8 + 4 * clamp((sec - v(10.9)) / 1.2)}%`, height: '100%', borderRadius: 3, background: BLEU, boxShadow: `0 0 12px ${BLEU}`}} />
                </div>
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1, ...degrade()}}>Un fichier qui charge.</div>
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
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1, ...degrade()}}>Une validation qui traîne.</div>
              </CartePeine>
              <CartePeine sec={sec} t={v(13.75)} fin={v(15.6)} lueur={VIOLET}>
                <div style={{display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 3, fontFamily: MONO, fontSize: 19, color: 'rgba(255,255,255,0.8)'}}>
                  {['Client', 'Heures', 'Total', 'Keller', '12', '1440', 'Girard', '8', '960', 'Favre', '15', '1800'].map((t, i) => {
                    const vis = i < 3 || i % 3 !== 2 ? t : clamp((sec - v(14.2) - i * 0.08) * 3) > 0.5 ? t : '';
                    return <div key={i} style={{padding: '9px 10px', background: i < 3 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', fontWeight: i < 3 ? 700 : 400}}>{vis}</div>;
                  })}
                </div>
                <div style={{fontSize: 50, fontWeight: 700, marginTop: 30, letterSpacing: -1, ...degrade()}}>Un rapport refait à la main.</div>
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

/* ═════════════ 4 · après l'impact ═════════════ */
const Plan: React.FC<{sec: number; a: number; b: number; children: React.ReactNode}> = ({sec, a, b, children}) => {
  if (sec < a - 0.75 || sec > b + 0.9) return null;
  const k = pr(sec, a - 0.7, 0.4), s = pr(sec, b + 0.45, 0.4);
  return (
    <AbsoluteFill style={{opacity: k * (1 - s)}}>
      {children}
    </AbsoluteFill>
  );
};
const Titre: React.FC<{sec: number; t: number; children: React.ReactNode; size?: number; y?: number; accent?: string}> = ({sec, t, children, size = 118, y = 1380, accent}) => {
  const k = pr(sec, t, 0.42, DOUX);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: size, fontWeight: 700, letterSpacing: -4.5, lineHeight: 1.05,
      opacity: clamp(k * 2.5), transform: `translateY(${(1 - k) * 50}px) scale(${L(1.12, 1, k)})`, filter: k < 0.95 ? `blur(${(1 - k) * 16}px)` : accent ? `drop-shadow(0 0 30px ${accent}55)` : undefined,
      ...(accent ? degrade('#FFFFFF', accent) : degrade())}}>
      {children}
    </div>
  );
};
const Pre: React.FC<{sec: number; t: number; children: React.ReactNode; y?: number}> = ({sec, t, children, y = 300}) => {
  const k = pr(sec, t, 0.4, DOUX);
  return <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', opacity: k, transform: `translateY(${(1 - k) * 16}px)`}}>{children}</div>;
};

const SceneSion: React.FC<{sec: number}> = ({sec}) => {
  const logo = pr(sec, W.elzak - 0.1, 0.6, DOUX);
  const vise = pr(sec, W.studio - 0.1, 0.9, INOUT);
  const coord = '46.23° N  ·  7.36° E';
  const nc = Math.round(clamp((sec - W.sion) / 0.5) * coord.length);
  return (
    <Plan sec={sec} a={IMPACT + 0.3} b={W.taches - 0.15}>
      <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 200, fontWeight: 200, letterSpacing: 40, marginLeft: 20,
        opacity: clamp(logo * 2), transform: `scale(${L(1.5, 1, logo)})`, filter: logo < 0.95 ? `blur(${(1 - logo) * 22}px)` : 'drop-shadow(0 0 40px rgba(123,108,255,0.35))', ...degrade('#FFFFFF', '#A8A2FF')}}>ELZAK</div>
      {/* réticule de précision */}
      <svg width="560" height="560" viewBox="0 0 560 560" style={{position: 'absolute', left: 260, top: 700, opacity: clamp(vise * 2.5), transform: `scale(${L(2.2, 1, vise)}) rotate(${L(-120, 0, vise) + sec * 6}deg)`, filter: 'drop-shadow(0 0 10px rgba(255,154,77,0.7))'}}>
        <circle cx="280" cy="280" r="220" fill="none" stroke={CUIVRE} strokeWidth="2.5" strokeDasharray="4 10" />
        <circle cx="280" cy="280" r="160" fill="none" stroke={CUIVRE} strokeWidth="2" strokeDasharray="1005" strokeDashoffset={1005 * (1 - vise)} />
        {[0, 90, 180, 270].map((a) => <line key={a} x1="280" y1="40" x2="280" y2="120" stroke={CUIVRE} strokeWidth="3" transform={`rotate(${a} 280 280)`} />)}
      </svg>
      <div style={{position: 'absolute', left: 540 - 14, top: 966, width: 28, height: 28, borderRadius: 14, background: CUIVRE, boxShadow: `0 0 ${30 + 12 * Math.sin(sec * 8)}px ${CUIVRE}`, opacity: vise}} />
      <Pre sec={sec} t={W.studio} y={1330}>Studio numérique</Pre>
      <Titre sec={sec} t={W.sion - 0.08} y={1390} size={170} accent={CUIVRE}>Sion.</Titre>
      <div style={{position: 'absolute', top: 1600, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: CUIVRE}}>{coord.slice(0, nc)}</div>
    </Plan>
  );
};

const TACHES = ['Relances clients', 'Saisie des heures', 'Factures du mois', 'Rapport hebdomadaire', 'Planning des équipes'];
const SceneTaches: React.FC<{sec: number}> = ({sec}) => (
  <Plan sec={sec} a={W.taches - 0.12} b={W.clients - 0.12}>
    <Pre sec={sec} t={W.taches}>Vos tâches répétitives ?</Pre>
    <div style={{position: 'absolute', left: 140, top: 420, width: 800, padding: '26px 40px', ...verre, transform: `perspective(1400px) rotateY(${-10 + 6 * pr(sec, W.taches, 2)}deg) rotateX(6deg)`}}>
      {TACHES.map((t, i) => {
        const k = pr(sec, W.taches + 0.1 + i * 0.1, 0.45, DOUX);
        const ok = pr(sec, W.auto - 0.12 + i * 0.09, 0.32, POP);
        return (
          <div key={t} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '24px 0', borderBottom: i < 4 ? '1px solid rgba(255,255,255,0.07)' : undefined, opacity: k, transform: `translateX(${(1 - k) * 60}px)`, fontFamily: SANS}}>
            <div style={{width: 46, height: 46, borderRadius: 14, border: `2px solid ${ok > 0.5 ? VERT : 'rgba(255,255,255,0.2)'}`, background: ok > 0.5 ? VERT : 'transparent', boxShadow: ok > 0.5 ? `0 0 20px ${VERT}88` : undefined,
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#04140C', fontSize: 30, fontWeight: 900, transform: `scale(${1 + 0.3 * Math.sin(Math.PI * clamp(ok))})`}}>{ok > 0.5 ? '✓' : ''}</div>
            <div style={{flex: 1, fontSize: 36, fontWeight: 500, color: ok > 0.5 ? 'rgba(255,255,255,0.4)' : '#fff'}}>{t}</div>
            <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: VERT, opacity: ok}}>AUTO</div>
          </div>
        );
      })}
      <Balayage sec={sec} t={W.auto + 0.2} />
    </div>
    <Titre sec={sec} t={W.auto - 0.08} accent={VERT}>Automatisées.</Titre>
  </Plan>
);

const SOURCES: [string, number, number][] = [['E-mail', -330, -380], ['Tableur', 330, -360], ['Notes', -360, 240], ['SMS', 350, 260], ['Dossier', 0, -520], ['Appel', 0, 430]];
const SceneClients: React.FC<{sec: number}> = ({sec}) => {
  const reunit = pr(sec, W.reunis - 0.2, 0.6, INOUT);
  const fiche = pr(sec, W.reunis + 0.2, 0.55, DOUX);
  return (
    <Plan sec={sec} a={W.clients - 0.12} b={W.outils - 0.12}>
      <Pre sec={sec} t={W.clients}>Vos clients ?</Pre>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 1 - reunit}}>
        {SOURCES.map(([n, dx, dy]) => <line key={n} x1={540 + dx} y1={900 + dy} x2={540} y2={900} stroke="rgba(123,108,255,0.35)" strokeWidth="1.5" strokeDasharray="4 8" />)}
      </svg>
      {SOURCES.map(([n, dx, dy], i) => {
        const k = pr(sec, W.clients - 0.35 + i * 0.06, 0.45, DOUX);
        return (
          <div key={n} style={{position: 'absolute', left: 540 + dx * (1 - reunit) - 120, top: 900 + dy * (1 - reunit) - 44, width: 240, padding: '22px 0', ...verre, borderRadius: 24,
            textAlign: 'center', fontFamily: SANS, fontSize: 30, fontWeight: 500, color: '#fff', transform: `scale(${k * L(1, 0.25, reunit)})`, opacity: clamp(k * 2.5) * (1 - clamp((reunit - 0.65) * 3))}}>{n}</div>
        );
      })}
      <div style={{position: 'absolute', left: 170, top: 690, width: 740, padding: '38px 42px', ...verre, boxShadow: `${verre.boxShadow}, 0 0 90px rgba(123,108,255,${0.3 * fiche})`,
        transform: `perspective(1400px) rotateX(${L(40, 4, fiche)}deg) scale(${L(0.7, 1, fiche)})`, opacity: clamp(fiche * 2.5), fontFamily: SANS, color: '#fff'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 96, height: 96, borderRadius: 48, background: `linear-gradient(135deg, ${VIOLET}, ${BLEU})`, fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${VIOLET}88`}}>MK</div>
          <div><div style={{fontSize: 42, fontWeight: 700}}>M. Keller</div><div style={{fontSize: 24, color: 'rgba(255,255,255,0.45)'}}>Fiche client · exemple</div></div>
        </div>
        <div style={{display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap'}}>
          {['E-mails', 'Devis', 'Factures', 'Notes', 'Appels'].map((t, i) => (
            <div key={t} style={{padding: '10px 20px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)', fontSize: 23, opacity: clamp((sec - W.reunis - 0.4 - i * 0.07) * 6)}}>{t}</div>
          ))}
        </div>
        <Balayage sec={sec} t={W.reunis + 0.5} />
      </div>
      <Titre sec={sec} t={W.reunis + 0.3} accent={VIOLET}>Au même endroit.</Titre>
    </Plan>
  );
};

const OUT4: [string, number, number, string][] = [['Clients', 290, 640, BLEU], ['Devis', 790, 640, VIOLET], ['Planning', 290, 1090, VERT], ['Factures', 790, 1090, CUIVRE]];
const SceneOutils: React.FC<{sec: number}> = ({sec}) => {
  const lie = pr(sec, W.connectes - 0.12, 0.5);
  const flash = sec > W.connectes + 0.35 ? Math.exp(-(sec - W.connectes - 0.35) * 4) : 0;
  return (
    <Plan sec={sec} a={W.outils - 0.12} b={W.fidu - 0.12}>
      <Pre sec={sec} t={W.outils}>Vos outils ?</Pre>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="lien" x1="0" x2="1"><stop offset="0" stopColor={BLEU} /><stop offset="1" stopColor={VIOLET} /></linearGradient>
        </defs>
        {[[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]].map(([a, b], i) => {
          const A = OUT4[a], B = OUT4[b];
          const len = Math.hypot(B[1] - A[1], B[2] - A[2]);
          const p = (sec * 1.4 + i * 0.27) % 1;
          return (
            <g key={i}>
              <line x1={A[1]} y1={A[2]} x2={B[1]} y2={B[2]} stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              <line x1={A[1]} y1={A[2]} x2={B[1]} y2={B[2]} stroke="url(#lien)" strokeWidth="4" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - lie)} style={{filter: 'drop-shadow(0 0 8px rgba(123,108,255,0.9))'}} />
              {lie > 0.95 && <circle cx={L(A[1], B[1], p)} cy={L(A[2], B[2], p)} r="7" fill="#fff" style={{filter: 'drop-shadow(0 0 10px #fff)'}} />}
            </g>
          );
        })}
      </svg>
      {OUT4.map(([n, x, y, c], i) => {
        const k = pr(sec, W.outils + i * 0.08, 0.5, POP);
        return (
          <div key={n} style={{position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, ...verre, borderRadius: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
            transform: `scale(${k * (1 + 0.06 * flash)})`, boxShadow: `${verre.boxShadow}, 0 0 ${80 * flash}px ${c}`, fontFamily: SANS, color: '#fff'}}>
            <div style={{width: 84, height: 84, borderRadius: 24, background: `linear-gradient(150deg, ${c}, ${c}66)`, boxShadow: `0 0 26px ${c}88`}} />
            <div style={{fontSize: 32, fontWeight: 600}}>{n}</div>
          </div>
        );
      })}
      <Titre sec={sec} t={W.connectes - 0.08} accent={BLEU}>Enfin connectés.</Titre>
    </Plan>
  );
};

const SECTEURS: [string, number, string][] = [['Fiduciaires', W.fidu, BLEU], ['Régies', W.regies, VIOLET], ['Garages', W.garages, CUIVRE], ['Artisans', W.artisans, VERT]];
// un panneau par secteur, alignés en couloir : la caméra les traverse l'un après l'autre
const SceneSecteur: React.FC<{sec: number; i: number}> = ({sec, i}) => {
  if (sec < W.fidu - 0.9 || sec > W.code + 0.6) return null;
  const [mot, t, c] = SECTEURS[i];
  const k = pr(sec, t - 0.42, 0.42, DOUX);
  return (
    <AbsoluteFill style={{opacity: pr(sec, W.fidu - 0.85, 0.35) * (1 - pr(sec, W.code + 0.1, 0.4))}}>
      <AbsoluteFill style={{background: `radial-gradient(45% 22% at 50% 45%, ${c}30 0%, rgba(0,0,0,0) 70%)`}} />
      {i === 0 && <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 24, letterSpacing: 8, color: 'rgba(255,255,255,0.5)', opacity: pr(sec, W.fidu - 0.4, 0.4)}}>ON CODE POUR LES</div>}
      <div style={{position: 'absolute', top: 730, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 196, fontWeight: 700, letterSpacing: -8,
        opacity: k, transform: `scale(${L(0.9, 1, k)})`, filter: `drop-shadow(0 0 ${40 * k}px ${c}66)`, ...degrade('#FFFFFF', c)}}>
        {mot}
      </div>
      <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', justifyContent: 'center', gap: 16}}>
        {SECTEURS.map((sct, j) => <div key={j} style={{width: j === i ? 64 : 14, height: 6, borderRadius: 3, background: j === i ? sct[2] : 'rgba(255,255,255,0.18)', boxShadow: j === i ? `0 0 12px ${sct[2]}` : undefined}} />)}
      </div>
      <div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22, color: 'rgba(255,255,255,0.4)'}}>{String(i + 1).padStart(2, '0')} / 04</div>
    </AbsoluteFill>
  );
};

const CODE: [string, string][][] = [
  [['const ', '#C792EA'], ['logiciel', '#FFFFFF'], [' = ', '#89DDFF'], ['surMesure', '#82AAFF'], ['({', '#89DDFF']],
  [['  pour', '#F07178'], [': ', '#89DDFF'], ["'votre entreprise'", '#C3E88D'], [',', '#89DDFF']],
  [['  process', '#F07178'], [': ', '#89DDFF'], ['lesVôtres', '#82AAFF'], [',', '#89DDFF']],
  [['  attente', '#F07178'], [': ', '#89DDFF'], ['0', '#F78C6C'], [',', '#89DDFF']],
  [['})', '#89DDFF']],
];
const SceneCode: React.FC<{sec: number}> = ({sec}) => {
  const total = CODE.reduce((a, l) => a + l.reduce((b, p) => b + p[0].length, 0), 0);
  let reste = Math.round(clamp((sec - W.code - 0.1) / 1.0) * total);
  const app = pr(sec, W.entreprise - 0.1, 0.55, POP);
  return (
    <Plan sec={sec} a={W.code - 0.12} b={W.elzak2 - 0.15}>
      <div style={{position: 'absolute', left: 100, top: 440, width: 880, borderRadius: 28, ...verre, background: 'rgba(12,12,18,0.9)', overflow: 'hidden', transform: `perspective(1600px) rotateY(${L(-14, -4, pr(sec, W.code, 2))}deg) rotateX(5deg) scale(${L(1, 0.94, app)})`, boxShadow: `${verre.boxShadow}, 0 0 80px rgba(77,141,255,0.18)`}}>
        <div style={{display: 'flex', gap: 12, padding: '20px 26px', borderBottom: '1px solid rgba(255,255,255,0.07)'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
          <div style={{marginLeft: 18, fontFamily: MONO, fontSize: 20, color: 'rgba(255,255,255,0.45)'}}>votre-logiciel.ts</div>
        </div>
        <div style={{padding: '28px 34px', fontFamily: MONO, fontSize: 33, lineHeight: 1.7}}>
          {CODE.map((l, i) => (
            <div key={i} style={{minHeight: 56, display: 'flex'}}>
              <span style={{width: 50, color: 'rgba(255,255,255,0.2)'}}>{i + 1}</span>
              {l.map(([txt, c], j) => {
                const vis = txt.slice(0, Math.max(0, reste));
                reste -= txt.length;
                return <span key={j} style={{color: c, whiteSpace: 'pre'}}>{vis}</span>;
              })}
            </div>
          ))}
        </div>
        <Balayage sec={sec} t={W.exact} r={28} />
      </div>
      <div style={{position: 'absolute', left: 240, top: 1000, width: 600, padding: '28px 34px', ...verre, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${app})`, opacity: clamp(app * 3), fontFamily: SANS, color: '#fff', boxShadow: `${verre.boxShadow}, 0 0 60px ${VERT}44`}}>
        <div style={{width: 80, height: 80, borderRadius: 24, background: VERT, color: '#04140C', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 26px ${VERT}`}}>✓</div>
        <div><div style={{fontSize: 36, fontWeight: 700}}>Votre logiciel</div><div style={{fontSize: 24, color: 'rgba(255,255,255,0.5)'}}>Livré · sur mesure</div></div>
      </div>
      <Titre sec={sec} t={W.exact - 0.08}>Le logiciel <span style={{...degrade('#FFE0C4', CUIVRE)}}>exact.</span></Titre>
    </Plan>
  );
};

const Signature: React.FC<{sec: number}> = ({sec}) => {
  const k = pr(sec, W.elzak2 - 0.12, 0.6, DOUX);
  const mots: [string, number][] = [['SUR MESURE', W.mesure], ['RAPIDE', W.rapide], ['SANS ATTENTE', W.attente]];
  const cta = pr(sec, W.ecrivez - 0.05, 0.5, POP);
  const fin = pr(sec, W.fin, 0.6, INOUT);
  const marque = pr(sec, W.fin + 0.15, 0.6, POP);
  return (
    <AbsoluteFill style={{fontFamily: SANS}}>
      <AbsoluteFill style={{opacity: 1 - fin, filter: fin > 0.02 ? `blur(${fin * 16}px)` : undefined, transform: `scale(${L(1, 0.9, fin)})`}}>
        <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontSize: 200, fontWeight: 200, letterSpacing: 40, marginLeft: 20, opacity: clamp(k * 2), transform: `scale(${L(1.35, 1, k)})`,
          filter: k < 0.95 ? `blur(${(1 - k) * 20}px)` : 'drop-shadow(0 0 40px rgba(123,108,255,0.35))', ...degrade('#FFFFFF', '#A8A2FF')}}>ELZAK</div>
        <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, fontFamily: MONO, fontSize: 28, letterSpacing: 7, color: 'rgba(255,255,255,0.8)'}}>
          {mots.map(([m, t], i) => {
            const a = pr(sec, t - 0.08, 0.4, DOUX);
            return (
              <React.Fragment key={m}>
                {i > 0 && <span style={{width: 6, height: 6, borderRadius: 3, background: CUIVRE, boxShadow: `0 0 10px ${CUIVRE}`, opacity: a}} />}
                <span style={{display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 18}px)`, filter: a < 0.95 ? `blur(${(1 - a) * 10}px)` : undefined}}>{m}</span>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', padding: '24px 50px', borderRadius: 60, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff', fontSize: 38,
            transform: `scale(${cta})`, opacity: clamp(cta * 3), boxShadow: `0 0 ${60 * cta}px rgba(255,154,77,0.35), inset 0 1px 0 rgba(255,255,255,0.15)`}}>
            Écrivez <b style={{...degrade('#FFE0C4', CUIVRE)}}>« IMPACT »</b> en message
            <Balayage sec={sec} t={W.ecrivez + 0.4} r={60} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: fin}}>
        <div style={{position: 'absolute', left: 540 - 180, top: 520, width: 360, height: 360, borderRadius: '50%', border: '1px solid rgba(123,108,255,0.4)', transform: `rotate(${sec * 40}deg) scale(${marque})`, borderTopColor: VIOLET, boxShadow: `0 0 60px rgba(123,108,255,0.25)`}} />
        <div style={{position: 'absolute', left: 540 - 115, top: 585, width: 230, height: 230, borderRadius: 62, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${marque})`, opacity: clamp(marque * 3), boxShadow: '0 0 100px rgba(123,108,255,0.6)'}}>
          <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 176, height: 176}} />
        </div>
        <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontSize: 70, fontWeight: 300, letterSpacing: 18, marginLeft: 9, opacity: pr(sec, W.fin + 0.35, 0.5), ...degrade('#FFFFFF', '#A8A2FF')}}>ELZAK</div>
        <div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: 'rgba(255,255,255,0.55)', opacity: pr(sec, W.fin + 0.5, 0.5)}}>STUDIO NUMÉRIQUE · SION · ELZAK.CH</div>
        <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', opacity: pr(sec, W.fin + 0.65, 0.5)}}>
          <div style={{padding: '18px 40px', borderRadius: 50, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 32}}>Écrivez <b style={{...degrade('#FFE0C4', CUIVRE)}}>« IMPACT »</b> en message</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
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

export const ImpactFilm4: React.FC<{musique?: boolean}> = ({musique = false}) => (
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

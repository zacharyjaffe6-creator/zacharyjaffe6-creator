// « rideflow-elzak » — reconstruction mesurée de la pub d'appli vélo « RideFlow » (réf. 720x1280, 30 i/s, 561 images = 18,7 s),
// refaite en 9:16 1080x1920, 30 i/s, 561 images. Tout est dessiné dans le repère de la réf. (720x1280) puis agrandi ×1,5.
// Mesures (mesures/*.py, planches image par image → donnees.ts) : titre, flèche, ligne, pointe, voile, compteur, anneau,
// coins du téléphone (contour sombre), ligne qui sort du téléphone, défilement de la carte, épingle, iris, texte, logo, carte de fin.
// Voix : Gabriel (eleven_v4), prise C_v4_2 choisie par Zachary, posée à 0 s (même départ que la voix de la réf.).
// Contenu ELZAK : rien d'inventé (elzak.ch), toutes les données d'interface marquées « exemple », aucun prix,
// aucune marque ni filigrane d'un tiers ; plan de ville remplacé par un agenda ; carte Instagram → photo de Zachary + @zachary.cmj.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import * as D from './donnees';

export const FILM_RF = {w: 1080, h: 1920, fps: 30, duree: 561};

const H = 'Hanken RF', I = 'Inter RF', BEBAS = 'Bebas RF';
const V = '#5B4BF0', LAV = '#8C80FF', PALE = '#D6D1FD', ENCRE = '#111114', GRIS = '#6B6A73';
const CLAIR = '#F4F3F8', NUIT = '#120E3A';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - cl(k), 3);
const ss = (k: number) => {k = cl(k); return k * k * (3 - 2 * k);};
// lecture d'une piste mesurée [image, v1, v2…] → [v1, v2…] interpolés, bornés
const tb = (t: D.P[], f: number): number[] => {
  if (f <= t[0][0]) return t[0].slice(1);
  const n = t.length - 1;
  if (f >= t[n][0]) return t[n].slice(1);
  for (let j = 0; j < n; j++) if (f <= t[j + 1][0]) {const k = (f - t[j][0]) / (t[j + 1][0] - t[j][0]); return t[j].slice(1).map((v, i) => L(v, t[j + 1][i + 1], k));}
  return t[n].slice(1);
};
const t1 = (t: D.P[], f: number) => tb(t, f)[0];
const kf = (pts: [number, number][], f: number) => t1(pts as unknown as D.P[], f);

// homographie : rectangle (0,0,w,h) → quadrilatère [x0,y0, x1,y1, x2,y2, x3,y3] (haut-gauche, haut-droit, bas-droit, bas-gauche)
const homographie = (w: number, h: number, q: number[]) => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, hh = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  // division par w, h
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.join(',')})`;
};

// ---------- éléments communs ----------
const RobotTraits: React.FC<{coul: string}> = ({coul}) => (
  <g fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 17V6" stroke={coul} strokeWidth={2.6} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={coul} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth={3.1} strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" stroke={coul} strokeWidth={3.1} />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </g>
);
const Robot: React.FC<{t: number; coul: string}> = ({t, coul}) => (
  <svg width={t} height={t} viewBox="0 0 64 64" style={{display: 'block', overflow: 'visible'}}><RobotTraits coul={coul} /></svg>
);
const Abs: React.FC<{x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, ...style}}>{children}</div>
);
// flèche de navigation (pointe vers le haut), centrée sur (0,0)
const Pointe: React.FC<{t: number; coul?: string}> = ({t, coul = V}) => (
  <svg width={t} height={t * 1.05} viewBox="0 0 44 46" style={{display: 'block'}}><path d="M22 0L44 46L22 34L0 46Z" fill={coul} /></svg>
);

// ---------- Agenda (remplace le plan de ville de la réf.) : colonnes de jours, heures, créneaux ----------
const JOURS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const CRENEAUX: [number, number, number][] = [[0, 2, 1.5], [1, 0.5, 1], [1, 4, 2], [2, 1.5, 1], [3, 0, 2], [3, 3.5, 1], [4, 2, 1.5], [5, 1, 1], [0, 5.5, 1], [2, 4.5, 2], [4, 5, 1], [5, 4, 1.5], [1, 7, 1], [3, 6.5, 1.5], [0, 8.5, 1], [4, 8, 1], [2, 8, 1], [5, 7, 1.5]];
const Agenda: React.FC<{dy?: number; op?: number}> = ({dy = 0, op = 1}) => {
  const per = 11 * 110; // un cycle = 11 heures de 110 px
  const off = ((dy % per) + per) % per;
  const bloc = (k: number) => (
    <div key={k} style={{position: 'absolute', left: 0, top: k * per - off, width: 720, height: per}}>
      {Array.from({length: 11}).map((_, h) => (
        <React.Fragment key={h}>
          <div style={{position: 'absolute', left: 0, top: h * 110, width: 720, height: 1.5, background: '#E4E2EC'}} />
          <div style={{position: 'absolute', left: 14, top: h * 110 + 6, fontFamily: I, fontSize: 13, fontWeight: 500, color: '#B9B7C4'}}>{String(7 + h).padStart(2, '0')}:00</div>
        </React.Fragment>
      ))}
      {CRENEAUX.map(([j, h, d], i) => (
        <div key={i} style={{position: 'absolute', left: 72 + j * 108 + 6, top: h * 110 + 8, width: 96, height: d * 110 - 16, borderRadius: 10, background: '#ECEAF3', border: '1.5px solid #E2E0EA'}}>
          <div style={{margin: '9px 0 0 10px', width: 52, height: 6, borderRadius: 3, background: '#D8D6E2'}} />
          <div style={{margin: '7px 0 0 10px', width: 34, height: 6, borderRadius: 3, background: '#E0DEE8'}} />
        </div>
      ))}
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op}}>
      {JOURS.map((j, i) => <div key={i} style={{position: 'absolute', left: 72 + i * 108, top: -400, width: 1.5, height: 2200, background: '#E4E2EC'}} />)}
      {[0, 1, 2].map(bloc)}
    </div>
  );
};

// ---------- Plan 1 : titre, flèche, ligne, agenda, voile (0–75) ----------
const Plan1: React.FC<{f: number}> = ({f}) => {
  if (f > 78) return null;
  const [s, top] = tb(D.TITRE, f);
  const flou = t1(D.TITRE_FLOU, f), fl2 = t1(D.L2_FLOU, f);
  const lig = f >= 23 && f <= 74 ? tb(D.LIGNE, f) : null;
  const cx = f < 47 ? 367 : L(367, 350, cl((f - 47) / 4));
  const pt = f >= 47 && f <= 62 ? t1(D.POINTE, f) : null;
  const vol = f > 62 ? tb(D.POINTE_VOL, f) : null;
  // agenda : apparaît pendant le recul de la caméra (36 → 47), zoom ×1,35 → ×1 avec bascule
  const ag = f >= 34 ? eo((f - 34) / 14) : 0;
  const fl = f >= 20 && f <= 32 ? tb(D.FLECHE, f) : null;
  let ang = 0;
  if (fl) {const a = tb(D.FLECHE, f - 0.5), b = tb(D.FLECHE, f + 0.5); ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90;}
  const voile = t1(D.VOILE, f);
  const finOp = f > 73 ? 1 - cl((f - 73) / 4) : 1;
  return (
    <AbsoluteFill style={{opacity: finOp}}>
      {ag > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: ag * 0.7, transformOrigin: '360px 640px', transform: `perspective(900px) rotateX(${L(28, 0, ag)}deg) scale(${L(1.35, 1, ag)})`}}>
          <Agenda dy={L(-260, 0, ag) + (f > 48 ? (f - 48) * 0.6 : 0)} />
        </div>
      )}
      {f >= 9 && f <= 37 && (
        <div style={{position: 'absolute', left: 352 - 238, top, width: 476, transformOrigin: '238px 0', transform: `scale(${s})`}}>
          <div style={{position: 'absolute', left: 205, top: -14, width: 52, height: 5, borderRadius: 3, background: LAV, opacity: t1(D.L1_OP, f)}} />
          <div style={{fontFamily: H, fontWeight: 800, fontSize: 165, lineHeight: '168px', letterSpacing: '-0.045em', color: V, filter: `blur(${flou}px)`, opacity: t1(D.L1_OP, f)}}>Ton</div>
          <div style={{fontFamily: H, fontWeight: 800, fontSize: 165, lineHeight: '168px', letterSpacing: '-0.045em', color: V, filter: `blur(${Math.max(flou, fl2)}px)`, opacity: t1(D.L2_OP, f)}}>TEMPS</div>
        </div>
      )}
      {fl && (
        <div style={{position: 'absolute', left: fl[0] - 28, top: fl[1] - 30, transform: `rotate(${ang}deg)`}}><Pointe t={56} /></div>
      )}
      {lig && (() => {
        const [haut, w] = lig;
        const pointeY = pt ?? (vol ? vol[1] - 23 : null);
        if (pointeY == null) return <div style={{position: 'absolute', left: cx - w / 2, top: haut, width: w, height: 1400, background: V, borderRadius: w / 2}} />;
        const yTraine = pointeY + 30;
        return (
          <>
            {f < 58 && <div style={{position: 'absolute', left: cx - w / 2, top: haut, width: w, height: Math.max(0, yTraine - haut), background: V, borderRadius: w / 2}} />}
            <div style={{position: 'absolute', left: cx - w / 2, top: Math.max(haut, yTraine), width: w, height: 1400, background: `linear-gradient(${PALE}, rgba(214,209,253,0.75))`, borderRadius: w / 2, opacity: vol ? cl(1 - (f - 64) / 6) : 1}} />
          </>
        );
      })()}
      {pt != null && <div style={{position: 'absolute', left: 350 - 31, top: pt - 8, filter: f < 53 ? `blur(${(53 - f) * 0.6}px)` : undefined}}><Pointe t={62} /></div>}
      {vol && f <= 74 && (
        <div style={{position: 'absolute', left: vol[0] - 31, top: vol[1] - 31, transform: `rotate(${-vol[2]}deg) scale(${vol[3]})`, opacity: f > 72 ? 1 - (f - 72) / 2 : 1}}><Pointe t={62} /></div>
      )}
      {voile > 0 && <div style={{position: 'absolute', inset: 0, background: V, opacity: voile}} />}
    </AbsoluteFill>
  );
};

// ---------- Plan 2 : compteur (75–137) ----------
const fmt = (n: number) => {const s = String(Math.round(n)); return s.slice(0, s.length - 3) + '\u202F' + s.slice(-3);};
const Plan2: React.FC<{f: number}> = ({f}) => {
  if (f < 74 || f > 138) return null;
  const [cx, top, larg, flou] = tb(D.NOMBRE, f);
  // valeur : palier relevé (pas d'interpolation)
  let val = D.VALEUR[0][1]; for (const [i, v] of D.VALEUR) if (f >= i) val = v;
  const ech = larg / 341;
  const opN = f > 128 ? cl(1 - (f - 128) / 4) : f < 75 ? 0 : 1;
  // halo qui s'étend derrière (87 → 95)
  const halo = f >= 86 && f <= 96 ? (f - 86) / 10 : -1;
  // trait lumineux (96 → 101) puis cartes ; fusion en pilule (119 → 126) ; pilule qui remonte (126 → 136)
  const tr = f >= 95 && f <= 101 ? (f - 95) / 6 : -1;
  const c1 = f >= 99 ? eo((f - 99) / 6) : 0, c2 = f >= 103 ? eo((f - 103) / 7) : 0;
  const fus = f >= 118 ? ss((f - 118) / 8) : 0;
  const mont = f >= 126 ? eo((f - 126) / 10) : 0;
  const yC = L(L(640, 618, ss((f - 95) / 8)), 618, 0);
  return (
    <AbsoluteFill>
      {halo >= 0 && <div style={{position: 'absolute', left: 355 - L(110, 420, halo), top: 640 - L(110, 420, halo), width: L(220, 840, halo), height: L(220, 840, halo), borderRadius: '50%', border: `${L(40, 90, halo)}px solid ${PALE}`, opacity: 0.55 * (1 - halo)}} />}
      <div style={{position: 'absolute', left: cx - 400, top: top - 30, width: 800, textAlign: 'center', transformOrigin: '400px 30px', transform: `scale(${ech})`, opacity: opN, filter: flou > 0 ? `blur(${flou}px)` : undefined}}>
        <div style={{fontFamily: I, fontWeight: 400, fontSize: 154, lineHeight: '170px', letterSpacing: '-0.08em', color: V, transform: 'scaleX(0.72)'}}>{fmt(val)}</div>
        <div style={{fontFamily: I, fontWeight: 500, fontSize: 25, color: V, marginTop: -6}}>copier-coller <span style={{opacity: 0.6}}>(exemple)</span></div>
      </div>
      {tr >= 0 && <div style={{position: 'absolute', left: L(560, 300, tr), top: L(1100, 700, tr), width: 10, height: 64, borderRadius: 5, background: V, transform: 'rotate(-35deg)', opacity: 1 - tr * 0.5, filter: 'blur(1.5px)'}} />}
      {c1 > 0 && (
        <div style={{position: 'absolute', left: L(L(166, 300, 1 - c1), 300, fus), top: L(L(640, 690, 1 - c1), 655, fus) - mont * 160, width: L(144, 52, fus), height: L(76, 22, fus), borderRadius: L(11, 11, fus), background: V, transform: `rotate(${L(-12, 0, c1)}deg) scale(${L(0.4, 1, c1) * L(1, 0.6, mont)})`, opacity: f > 134 ? 0 : 1, color: '#FFF', fontFamily: I, textAlign: 'center', overflow: 'hidden', boxShadow: '0 6px 16px rgba(91,75,240,0.25)'}}>
          <div style={{opacity: 1 - fus * 2}}>
            <div style={{fontSize: 14, fontWeight: 500, marginTop: 14}}>Relances</div>
            <div style={{fontSize: 17, fontWeight: 600, marginTop: 4}}>3 h / sem.</div>
          </div>
        </div>
      )}
      {c2 > 0 && fus < 0.98 && (
        <div style={{position: 'absolute', left: L(L(560, 328, c2), 300, fus), top: L(L(700, 629, c2), 655, fus), width: L(186, 52, fus), height: L(104, 22, fus), borderRadius: 12, background: V, transform: `rotate(${L(18, 4, c2) * (1 - fus)}deg)`, color: '#FFF', fontFamily: I, textAlign: 'center', overflow: 'hidden', boxShadow: '0 6px 16px rgba(91,75,240,0.25)', opacity: 1 - fus}}>
          <div style={{fontSize: 16, fontWeight: 500, marginTop: 24}}>Devis</div>
          <div style={{fontSize: 19, fontWeight: 600, marginTop: 6}}>12 en attente</div>
        </div>
      )}
      {f >= 108 && f <= 126 && <Abs x={180} y={yC + 138} style={{width: 360, textAlign: 'center', fontFamily: I, fontSize: 13, color: GRIS, opacity: cl((f - 108) / 4) * cl((126 - f) / 3)}}>Données d'exemple</Abs>}
    </AbsoluteFill>
  );
};

// ---------- Plan 3 : anneau (135–178) ----------
const Barre: React.FC<{x: number; y: number; k: number; op: number}> = ({x, y, k, op}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: op}}>
    <div style={{position: 'absolute', left: 22, top: 0, width: 24, height: 9, borderRadius: 5, background: LAV, opacity: 0.55}} />
    <div style={{position: 'absolute', left: 70, top: 0, width: 16, height: 9, borderRadius: 5, background: V}} />
    <svg width={12} height={10} style={{position: 'absolute', left: 22 + k * 50, top: 13}}><path d="M6 0L12 10H0Z" fill="#9C9AA8" /></svg>
    <div style={{position: 'absolute', left: 0, top: 40, fontFamily: I, fontSize: 12, color: '#A9A7B4', whiteSpace: 'nowrap'}}><span style={{color: LAV}}>●</span> exemple</div>
  </div>
);
const Plan3: React.FC<{f: number}> = ({f}) => {
  if (f < 134 || f > 179) return null;
  const [cx, cy, d, prog, op] = tb(D.ANNEAU, f);
  const R = d / 2, ep = d * 0.1;
  const r = R - ep / 2;
  const circ = 2 * Math.PI * r;
  const n = f < 138 ? '' : f < 141 ? '7' : f < 146 ? '75' : '753';
  const stats = f >= 141 ? cl((f - 141) / 8) * cl((176 - f) / 8) : 0;
  // arc extérieur qui balaie (140 → 156) et petit trait en orbite (150 → 178)
  const ba = f >= 140 && f <= 157 ? (f - 140) / 17 : -1;
  const orb = f >= 150 && f <= 179 ? (f - 150) / 29 : -1;
  return (
    <AbsoluteFill>
      <svg width={720} height={1280} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g opacity={op}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={PALE} strokeWidth={ep} opacity={0.7} />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={V} strokeWidth={ep} strokeLinecap="round" strokeDasharray={`${circ * prog} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} />
          {ba >= 0 && <circle cx={cx} cy={cy} r={R + 14} fill="none" stroke={V} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${(R + 14) * 2 * Math.PI * 0.28 * Math.sin(ba * Math.PI)} 2000`} transform={`rotate(${L(60, 200, ba)} ${cx} ${cy})`} opacity={0.9} />}
        </g>
        {orb >= 0 && (() => {const a = (L(-160, 10, eo(orb)) * Math.PI) / 180, rr = L(200, 180, orb); return <line x1={cx + Math.cos(a) * rr} y1={cy + Math.sin(a) * rr} x2={cx + Math.cos(a + 0.12) * rr} y2={cy + Math.sin(a + 0.12) * rr} stroke={V} strokeWidth={7} strokeLinecap="round" />;})()}
      </svg>
      <div style={{position: 'absolute', left: cx - 150, top: cy - 75, width: 300, textAlign: 'center', transformOrigin: '150px 75px', transform: `scale(${d / 275})`, opacity: op}}>
        <div style={{fontFamily: I, fontSize: 15, color: '#A9A7B4', height: 22}}>Faites seules</div>
        <div style={{fontFamily: I, fontWeight: 500, fontSize: 108, lineHeight: '96px', letterSpacing: '-0.07em', color: V}}>{n}</div>
        <div style={{fontFamily: I, fontSize: 15, color: GRIS, marginTop: 6}}>tâches</div>
      </div>
      {stats > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: stats}}>
          <Abs x={182} y={718} style={{fontFamily: I, fontSize: 16, fontWeight: 500, color: ENCRE}}>Temps gagné</Abs>
          <Abs x={182} y={752} style={{fontFamily: I, fontSize: 33, fontWeight: 400, color: ENCRE, letterSpacing: '-0.02em'}}>4 h 18</Abs>
          <Abs x={419} y={718} style={{fontFamily: I, fontSize: 16, fontWeight: 500, color: ENCRE}}>Relances auto</Abs>
          <Abs x={419} y={752} style={{fontFamily: I, fontSize: 33, fontWeight: 400, color: ENCRE, letterSpacing: '-0.02em'}}>54 %</Abs>
          <Barre x={182} y={818} k={0.45} op={1} />
          <Barre x={419} y={818} k={0.6} op={1} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Plan 4 : fond violet, carte « relance automatique » (178–212) ----------
const Grille: React.FC = () => (
  <div style={{position: 'absolute', left: 495, top: 600, display: 'grid', gridTemplateColumns: 'repeat(6, 14px)', gap: '10px 10px'}}>
    {Array.from({length: 24}).map((_, i) => <div key={i} style={{width: 9, height: 9, borderRadius: 2, background: [1, 4, 8, 13, 15, 20].includes(i) ? V : '#E3E0F7'}} />)}
  </div>
);
const Plan4: React.FC<{f: number}> = ({f}) => {
  if (f < 177 || f > 214) return null;
  const fond = f < 179 ? 0.25 : 1;
  const an = f >= 177 && f <= 186 ? (f - 177) / 9 : -1;
  const goutte = f >= 183 && f <= 198 ? (f - 183) / 15 : -1;
  // carte : glisse depuis la gauche floue (188 → 191), tenue, se réduit (199 → 207) en carte du téléphone
  const ent = f >= 188 ? eo((f - 188) / 4) : 0;
  const red = f >= 199 ? ss((f - 199) / 8) : 0;
  const w = L(479, 98, red), h = L(218, 70, red);
  const ccx = L(L(150, 410, ent), 362, red), ccy = L(672, 586, red);
  const flou = f < 192 ? (192 - f) * 3 : 0;
  const mots = (t0: number, txt: string[], x: number, y: number) => (
    <Abs x={x} y={y} style={{fontFamily: I, fontSize: 22, fontWeight: 500, color: '#FFF', display: 'flex', gap: 7, opacity: f > 199 ? 1 - (f - 199) / 4 : 1}}>
      {txt.map((m, i) => <span key={i} style={{opacity: cl((f - t0 - i * 2) / 3), filter: `blur(${cl(1 - (f - t0 - i * 2) / 3) * 4}px)`}}>{m}</span>)}
    </Abs>
  );
  const pilule = (x: number, y: number, ww: number, vx: number) => <div style={{position: 'absolute', left: x + (f - 190) * vx, top: y, width: ww, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.10)', filter: 'blur(3px)'}} />;
  return (
    <AbsoluteFill style={{background: f < 179 ? '#D7D2FB' : V, opacity: f > 207 ? 1 - (f - 207) / 3 : 1}}>
      {fond >= 1 && <>{pilule(319, 70, 332, -0.6)}{pilule(319, 370, 332, 0.4)}{pilule(180, 1040, 300, 0.8)}{pilule(330, 970, 330, -0.5)}{pilule(140, 230, 260, 0.7)}</>}
      {an >= 0 && [0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 360 - L(260, 760, an) * (1 - k * 0.35), top: 650 - L(260, 760, an) * (1 - k * 0.35), width: L(520, 1520, an) * (1 - k * 0.35), height: L(520, 1520, an) * (1 - k * 0.35), borderRadius: '50%', border: '9px solid rgba(255,255,255,0.35)', opacity: 1 - an}} />)}
      {goutte >= 0 && <div style={{position: 'absolute', left: 357, top: L(850, 1190, eo(goutte)), width: 7, height: L(30, 8, goutte), borderRadius: 4, background: '#FFF', opacity: 1 - goutte}} />}
      {f >= 191 && mots(191, ['Fixe', 'tes', 'règles'], 212, 538)}
      {f >= 193 && mots(193, ['il', "s'en", 'occupe'], 430, 790)}
      {ent > 0 && (
        <div style={{position: 'absolute', left: ccx - w / 2, top: ccy - h / 2, width: w, height: h, borderRadius: L(28, 12, red), background: f < 190 ? 'rgba(255,255,255,0.55)' : '#FFF', filter: flou ? `blur(${flou}px)` : undefined, overflow: 'hidden', boxShadow: '0 18px 40px rgba(20,10,80,0.25)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 479, height: 218, transformOrigin: '0 0', transform: `scale(${w / 479})`, opacity: 1 - red}}>
            <Abs x={66} y={52} style={{fontFamily: I, fontSize: 15, color: GRIS}}><span style={{color: V}}>⚡</span> Relance automatique</Abs>
            <Abs x={66} y={82} style={{fontFamily: I, fontSize: 23, fontWeight: 700, color: ENCRE, letterSpacing: '-0.03em', lineHeight: '24px', width: 260}}>Relancer un devis après 3 jours</Abs>
            <Abs x={66} y={146} style={{fontFamily: I, fontSize: 15, color: GRIS}}>15/50 envoyées (exemple)</Abs>
            <div style={{position: 'absolute', left: -170, top: -563}}><Grille /></div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Plan 5 : téléphone (208–286) ----------
const Ecran: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #8E85F5 0%, #B3ACFA 45%, #E6E3FD 100%)', fontFamily: I}}>
    <Abs x={109} y={17} style={{width: 109, height: 33, borderRadius: 17, background: '#000'}} />
    <Abs x={109} y={190} style={{width: 72, height: 28, borderRadius: 14, background: 'rgba(255,255,255,0.35)', color: '#FFF', fontSize: 11.5, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Aujourd'hui</Abs>
    <Abs x={190} y={196} style={{fontSize: 11.5, color: 'rgba(255,255,255,0.6)'}}>Semaine</Abs>
    <Abs x={0} y={244} style={{width: 359, textAlign: 'center', fontSize: 82, fontWeight: 400, letterSpacing: '-0.05em', color: 'rgba(255,255,255,0.7)', lineHeight: '82px'}}>12 h</Abs>
    <Abs x={0} y={340} style={{width: 359, textAlign: 'center', fontSize: 12.5, color: 'rgba(255,255,255,0.75)'}}>gagnées cette semaine (exemple)</Abs>
    {[['Devis', '32 %'], ['Relances', '44 %'], ['Factures', '28 %']].map(([a, b], i) => (
      <div key={i} style={{position: 'absolute', left: 24 + i * 108, top: 383, width: 98, height: 70, borderRadius: 11, background: 'rgba(255,255,255,0.72)', textAlign: 'center'}}>
        <div style={{fontSize: 12, color: GRIS, marginTop: 15}}>{a}</div>
        <div style={{fontSize: 14, fontWeight: 600, color: ENCRE, marginTop: 5}}>{b}</div>
      </div>
    ))}
    <Abs x={0} y={460} style={{width: 359, textAlign: 'center', color: 'rgba(255,255,255,0.8)', fontSize: 14, letterSpacing: 2}}>•••</Abs>
    <Abs x={24} y={503} style={{fontSize: 13, fontWeight: 500, color: '#3A3850'}}>Mises à jour</Abs>
    <div style={{position: 'absolute', left: 24, top: 533, width: 314, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.45)', display: 'flex', fontSize: 11.5, color: GRIS}}>
      {['Clients', 'Relances', 'Planning'].map((m, i) => <div key={i} style={{flex: 1, margin: 3, borderRadius: 7, background: i === 1 ? '#FFF' : 'transparent', color: i === 1 ? ENCRE : GRIS, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: i === 1 ? 600 : 400}}>{m}</div>)}
    </div>
    <div style={{position: 'absolute', left: 24, top: 579, width: 314, height: 114, borderRadius: 12, background: 'rgba(255,255,255,0.78)'}}>
      <Abs x={14} y={14} style={{fontSize: 11.5, fontWeight: 600, color: ENCRE}}>Relances envoyées</Abs>
      <Abs x={14} y={31} style={{fontSize: 10, color: GRIS}}>seules</Abs>
      <Abs x={236} y={10} style={{fontSize: 24, fontWeight: 500, color: ENCRE, width: 64, textAlign: 'right'}}>18</Abs>
      <div style={{position: 'absolute', left: 36, top: 62, width: 82, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${LAV}, ${V})`}} />
      <svg width={10} height={8} style={{position: 'absolute', left: 70, top: 72}}><path d="M5 0L10 8H0Z" fill="#9C9AA8" /></svg>
      <Abs x={14} y={92} style={{fontSize: 8.5, color: '#A9A7B4'}}>Dernière : aujourd'hui 14:30</Abs>
      <Abs x={256} y={92} style={{fontSize: 8.5, color: GRIS}}><span style={{color: V}}>●</span> exemple</Abs>
    </div>
  </div>
);
const Telephone: React.FC<{q: number[]; flou?: number}> = ({q, flou = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 359, height: 779, transformOrigin: '0 0', transform: homographie(359, 779, q), filter: flou ? `blur(${flou}px)` : undefined}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 62, background: 'linear-gradient(135deg,#E9E9EE,#B9BAC2 40%,#F4F4F7 70%,#A9AAB3)', boxShadow: '0 30px 60px rgba(40,30,90,0.18)'}} />
    <div style={{position: 'absolute', inset: 3, borderRadius: 59, background: '#0B0B0F'}} />
    <div style={{position: 'absolute', inset: 11, borderRadius: 51, overflow: 'hidden'}}><div style={{position: 'absolute', left: -11, top: -11, width: 359, height: 779}}><Ecran /></div></div>
  </div>
);
const Fantome: React.FC<{f: number}> = ({f}) => {
  const k = cl((f - 213) / 26);
  const op = 0.5 * cl((f - 213) / 3) * (1 - ss(k));
  const dy = -L(0, 120, eo(k));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op, filter: 'blur(2.5px)', fontFamily: I, color: '#C9C3FA'}}>
      <Abs x={-40} y={170 + dy} style={{width: 800, textAlign: 'center', fontSize: 270, fontWeight: 500, letterSpacing: '-0.06em', color: '#E2DEFD'}}>12 h</Abs>
      <Abs x={-10} y={560 + dy * 1.3} style={{fontSize: 34}}>Devis<br />32 %</Abs>
      <Abs x={610} y={560 + dy * 1.3} style={{fontSize: 34}}>Factures<br />28 %</Abs>
      <Abs x={-20} y={950 + dy * 1.6} style={{fontSize: 44}}>Mises à jour</Abs>
      <Abs x={-30} y={1080 + dy * 1.8} style={{fontSize: 40, width: 780, display: 'flex', justifyContent: 'space-around'}}><span>Clients</span><span>Relances</span><span>Planning</span></Abs>
    </div>
  );
};
const Plan5: React.FC<{f: number}> = ({f}) => {
  if (f < 207 || f > 287) return null;
  const c = tb(D.TEL, f);
  const q = [c[0], c[2], c[1], c[2], c[4], c[5], c[3], c[5]];
  const fondV = f < 215 ? cl((215 - f) / 7) : 0;
  const lt = f >= 254 ? t1(D.LIGNE_TEL, f) : null;
  const lw = t1(D.LIGNE_TEL_L, f);
  const topCx = (c[0] + c[1]) / 2;
  const flou = f >= 275 ? (f - 274) * 2.5 : f < 212 ? (212 - f) * 1 : 0;
  // la carte blanche du plan 4 se fond dans la carte centrale (208 → 212)
  const fondu = f < 213 ? 1 - (f - 207) / 6 : 0;
  return (
    <AbsoluteFill style={{background: '#FAFAFC'}}>
      {fondV > 0 && <div style={{position: 'absolute', inset: 0, background: '#B9B2FA', opacity: fondV}} />}
      {f >= 213 && f < 245 && <Fantome f={f} />}
      {lt != null && f <= 283 && <div style={{position: 'absolute', left: topCx - lw / 2, top: lt, width: lw, height: Math.max(0, c[2] - lt + 30), background: V, borderRadius: lw / 2}} />}
      {f < 279 && <Telephone q={q} flou={flou} />}
      {fondu > 0 && <div style={{position: 'absolute', left: L(c[0], c[1], 0.36), top: L(c[2], c[5], 0.495), width: (c[1] - c[0]) * 0.27, height: (c[5] - c[2]) * 0.09, borderRadius: 11, background: '#FFF', opacity: fondu}} />}
    </AbsoluteFill>
  );
};

// ---------- Plan 6 : agenda qui défile, la ligne, l'épingle (283–327) ----------
const Plan6: React.FC<{f: number}> = ({f}) => {
  if (f < 282 || f > 352) return null;
  const ty = 110.6 - 143 * Math.exp(-(f - 306) / 16.4);
  const lw = t1(D.LIGNE_TEL_L, f);
  const ep = f >= 294 ? t1(D.EPINGLE, f) : null;
  const iris = f >= 326 ? tb(D.IRIS, f) : null;
  const agOp = cl((f - 286) / 8);
  const contenu = (
    <>
      <div style={{position: 'absolute', inset: 0, background: '#F6F5F9'}} />
      <Agenda dy={-ty * 1.0 - 300} op={agOp * 0.6} />
      <div style={{position: 'absolute', left: 361 - lw / 2, top: -10, width: lw, height: 1300, background: V}} />
      {ep != null && (
        <>
          <div style={{position: 'absolute', left: 361 - 17, top: ep - 17, width: 34, height: 34, borderRadius: 17, background: V, border: '4px solid #FFF', boxShadow: '0 4px 12px rgba(91,75,240,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: f < 300 ? `blur(${(300 - f) * 0.5}px)` : undefined}}>
            <svg width={16} height={16} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#FFF" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{position: 'absolute', left: 392, top: ep - 50, opacity: cl((f - 296) / 5), transform: `scale(${L(0.6, 1, eo((f - 296) / 6))})`, transformOrigin: '0 100%'}}>
            <div style={{padding: '8px 13px', borderRadius: 12, background: V, color: '#FFF', fontFamily: I, fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(91,75,240,0.3)'}}>Relance envoyée<div style={{fontSize: 11, fontWeight: 400, opacity: 0.8, marginTop: 2}}>M. Keller (exemple)</div></div>
          </div>
        </>
      )}
    </>
  );
  if (!iris) return <AbsoluteFill>{contenu}</AbsoluteFill>;
  const [ix, iy, id] = iris;
  return (
    <AbsoluteFill style={{background: V}}>
      {f <= 335 && <div style={{position: 'absolute', left: ix - id / 2, top: iy - id / 2, width: id, height: id, borderRadius: '50%', overflow: 'hidden', filter: 'blur(1.2px)'}}><div style={{position: 'absolute', left: -(ix - id / 2), top: -(iy - id / 2), width: 720, height: 1280}}>{contenu}</div></div>}
    </AbsoluteFill>
  );
};

// ---------- Plan 7 : disque → robot → rond → « Ton travail avance. » → ELZAK (333–440) ----------
const Plan7: React.FC<{f: number}> = ({f}) => {
  if (f < 334 || f > 441) return null;
  const iris = f <= 345 ? tb(D.IRIS, f) : null;
  const rond = f >= 345 ? tb(D.ROND, f) : null;
  const ph = f >= 363 ? tb(D.PHRASE, f) : null;
  const lg = f >= 381 ? tb(D.LOGO, f) : null;
  const ic = f >= 393 ? t1(D.ICONE, f) : null;
  // fusée de la réf. → l'épingle (coche) qui s'échappe vers le haut (336 → 352)
  const fu = f >= 336 && f <= 352 ? (f - 336) / 16 : -1;
  const mot = (txt: string, t0: number, base: React.CSSProperties) => {
    const k = cl((f - t0) / 5);
    return <span style={{...base, display: 'inline-block', opacity: k, transform: `translateY(${(1 - eo(k)) * 14}px)`, color: k < 1 ? `rgba(255,255,255,${L(0.55, 1, k)})` : '#FFF'}}>{txt}</span>;
  };
  // trait blanc qui balaie sous la phrase (364 → 372)
  const ba = f >= 364 && f <= 373 ? (f - 364) / 9 : -1;
  return (
    <AbsoluteFill style={{background: V}}>
      {iris && (
        <div style={{position: 'absolute', left: iris[0] - iris[2] / 2, top: iris[1] - iris[2] / 2, width: iris[2], height: iris[2], borderRadius: '50%', background: '#F6F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: iris[2] / 2 - 3, top: 0, width: 6, height: iris[2], background: V, opacity: cl((340 - f) / 3)}} />
          {f >= 335 && <div style={{opacity: cl((f - 335) / 2) * cl((343 - f) / 2), position: 'relative'}}><Robot t={iris[2] * 0.62} coul={V} /></div>}
        </div>
      )}
      {fu >= 0 && <div style={{position: 'absolute', left: 361 - 13, top: L(560, -60, Math.pow(fu, 1.6)) - 13, width: 26, height: 26, borderRadius: 13, background: '#FFF', opacity: 0.9 * (1 - fu * 0.4), filter: `blur(${fu * 3}px)`}} />}
      {rond && rond[2] > 0.5 && <div style={{position: 'absolute', left: rond[0] - rond[2] / 2, top: rond[1] - rond[2] / 2, width: rond[2], height: rond[2], borderRadius: '50%', border: `${Math.max(1.5, rond[2] * 0.11)}px solid #FFF`, background: f > 386 ? '#FFF' : 'transparent'}} />}
      {ph && ph[2] > 0 && (
        <div style={{position: 'absolute', left: 188, top: ph[1] - 26, transformOrigin: '170px 26px', transform: `scale(${ph[0]})`, opacity: ph[2], whiteSpace: 'nowrap', fontFamily: I, fontSize: 49, fontWeight: 600, letterSpacing: '-0.035em', display: 'flex', gap: 12}}>
          {mot('Ton', 363, {})}{mot('travail', 365, {fontWeight: 500})}{mot('avance.', 368, {fontWeight: 500})}
        </div>
      )}
      {ba >= 0 && <div style={{position: 'absolute', left: L(150, 520, eo(ba)), top: L(690, 760, ba * ba), width: 70, height: 9, borderRadius: 5, background: '#FFF', transform: `rotate(${L(15, 55, ba)}deg)`, opacity: 1 - ba * 0.6, filter: 'blur(1px)'}} />}
      {lg && (
        <div style={{position: 'absolute', left: lg[1] - 160, top: 640 - 46, width: 320, textAlign: 'center', transformOrigin: '160px 46px', transform: `scale(${lg[0]})`, opacity: lg[2], fontFamily: H, fontSize: 66, fontWeight: 800, letterSpacing: '-0.03em', color: '#FFF', lineHeight: '92px'}}>ELZAK</div>
      )}
      {ic != null && <div style={{position: 'absolute', left: ic - 58, top: 640 - 34, filter: f < 402 ? `blur(${(402 - f) * 0.9}px)` : undefined}}><Robot t={58} coul="#FFF" /></div>}
    </AbsoluteFill>
  );
};

// ---------- Plan 8 : carte de fin (440–561) ----------
const Plan8: React.FC<{f: number}> = ({f}) => {
  if (f < 440) return null;
  if (f === 440) return <AbsoluteFill style={{background: '#000'}} />;
  const [s, opP, sP, mel] = tb(D.FIN, f);
  const appel = cl((f - 468) / 7), sous = cl((f - 476) / 7);
  const anneau = mel < 1 ? `rgba(255,255,255,${1 - mel})` : 'transparent';
  return (
    <AbsoluteFill style={{background: NUIT}}>
      <Abs x={0} y={600} style={{width: 720, textAlign: 'center', fontFamily: H, fontSize: 64, fontWeight: 800, color: 'rgba(255,255,255,0.13)', letterSpacing: '-0.03em', lineHeight: '64px'}}>ELZAK <span style={{display: 'inline-block', verticalAlign: 'middle'}}><Robot t={44} coul="rgba(255,255,255,0.13)" /></span></Abs>
      <div style={{position: 'absolute', left: 360 - 66, top: 604 - 66, width: 132, height: 132, transform: `scale(${s})`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `conic-gradient(from 200deg, ${LAV}, ${V}, #B9B0FF, ${LAV})`, opacity: mel}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `7px solid ${anneau}`}} />
        <div style={{position: 'absolute', inset: 8, borderRadius: '50%', overflow: 'hidden', background: '#FFF'}}><Img src={staticFile('suis-elzak/photo-profil.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
      </div>
      <Abs x={0} y={738} style={{width: 720, textAlign: 'center', fontFamily: BEBAS, fontSize: 46, color: '#FFF', letterSpacing: '0.02em', opacity: opP, transform: `scale(${sP})`}}>@ZACHARY.CMJ</Abs>
      <Abs x={0} y={822} style={{width: 720, textAlign: 'center', fontFamily: H, fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em', color: '#FFF', opacity: appel, transform: `translateY(${(1 - eo(appel)) * 16}px)`}}>Commente <span style={{color: LAV}}>DEVIS</span></Abs>
      <Abs x={0} y={896} style={{width: 720, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.72)', opacity: sous, transform: `translateY(${(1 - eo(sous)) * 12}px)`}}>Devis gratuit et sans engagement · elzak.ch</Abs>
    </AbsoluteFill>
  );
};

// ---------- assemblage ----------
const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const ff = [
      new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(BEBAS, `url(${staticFile('fonts/bebas-neue-latin.woff2')})`),
    ];
    Promise.all(ff.map((x) => x.load())).then((l) => {l.forEach((x) => document.fonts.add(x)); setPret(true); continueRender(h);});
  }, [h]);
  return pret;
};
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const pret = usePolices();
  if (!pret) return null;
  return (
    <AbsoluteFill style={{background: CLAIR, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1280, transformOrigin: '0 0', transform: 'scale(1.5)', overflow: 'hidden'}}>
        <Plan1 f={f} /><Plan2 f={f} /><Plan3 f={f} /><Plan4 f={f} /><Plan5 f={f} /><Plan6 f={f} /><Plan7 f={f} /><Plan8 f={f} />
      </div>
    </AbsoluteFill>
  );
};
export const FilmRideflow: React.FC = () => (
  <AbsoluteFill>
    <CameraMotionBlur samples={4} shutterAngle={180}><Scene /></CameraMotionBlur>
    <Audio src={staticFile('rideflow-elzak/voix.wav')} />
  </AbsoluteFill>
);
export const FilmRideflowBrouillon: React.FC = () => (
  <AbsoluteFill><Scene /><Audio src={staticFile('rideflow-elzak/voix.wav')} /></AbsoluteFill>
);

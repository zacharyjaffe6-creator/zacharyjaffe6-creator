// FILM FINAL, TEXTE V2 (voix Gabriel_V2_1, continue) : 38,7 s, 30 i/s. Film.tsx (texte V1) reste intact.
// Les scènes 3D gardent leur temps d'origine ; <Temps c={[[temps du film, temps d'origine], …]}> les cale sur la voix.
import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile} from 'remotion';
import COINS_H from './coins_h.json';
import COINS_V from './coins_v.json';
import LG from '../anim/largeurs.json';
import {accel, BLANC, Centre, cl, cles, Curseur, D, doux, ENCRE, geste, GROT, INTER, LAV, lin, Logiciel, mix, Mot, NUIT, Photo, Polices, SERIF, Tuile, useT as useT0, VIOLET} from '../anim/outils';
/** courbe de temps douce et toujours croissante entre des repères (aucun à-coup de vitesse) */
export const temps = (c: number[][], t: number) => {const n = c.length, d = c.slice(1).map((p, i) => (p[1] - c[i][1]) / (p[0] - c[i][0])), m = c.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  if (t <= c[0][0]) return c[0][1] + (t - c[0][0]) * m[0]; if (t >= c[n - 1][0]) return c[n - 1][1] + (t - c[n - 1][0]) * m[n - 1];
  let i = 0; while (t > c[i + 1][0]) i++; const h = c[i + 1][0] - c[i][0], u = (t - c[i][0]) / h, v = 1 - u; return (1 + 2 * u) * v * v * c[i][1] + u * v * v * h * m[i] + u * u * (3 - 2 * u) * c[i + 1][1] - u * u * v * h * m[i + 1];};
const Ctx = createContext<number | null>(null);
const useT = () => {const b = useT0(), t = useContext(Ctx); return {...b, T: t ?? b.T};};
const Temps: React.FC<{c: number[][]; children: React.ReactNode}> = ({c, children}) => <Ctx.Provider value={temps(c, useT0().T)}>{children}</Ctx.Provider>;
import CARTES from './temps_v2.json';
const titre = (s: number, c = ENCRE): React.CSSProperties => ({fontFamily: GROT, fontWeight: 700, fontSize: s, letterSpacing: '-.035em', lineHeight: 0.98, color: c, whiteSpace: 'nowrap'});
const SER: React.CSSProperties = {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, letterSpacing: '-.01em', color: VIOLET};

/** images Blender définitives : nom de la scène, image locale (bornée), une seule image par image du film */
const Suite: React.FC<{nom: string; i: number; n: number; style?: React.CSSProperties}> = ({nom, i, n, style}) => {const {V, T} = useT(), lent = nom === 'logiciel' && ((T > 2.7 && T < 3.55) || (T > 4.45 && T < 4.7)), a = lent ? cl(i, 1, n) : cl(Math.round(i), 1, n), e = Math.floor(a), k = a - e;   // brouillon : fondu entre deux images seulement dans les tenues lentes
  return <div style={{position: 'absolute', inset: 0, ...style}}>{[[e, 1], [Math.min(n, e + 1), k]].map(([q, o], j) => o > 0.03 ? <Img key={j} src={staticFile(`${D}final/${V ? 'v' : 'h'}/${nom}/f_${String(q).padStart(4, '0')}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o}} /> : null)}</div>;};
/** matrice CSS qui pose un rectangle w × h sur 4 points de l'image (haut gauche, haut droite, bas droite, bas gauche) */
const surCoins = (w: number, h: number, p: number[][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, c / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};

// ---------- scène 1 ----------
const P1: React.FC = () => {   // « Vous » se déforme pour entrer dans un cadre rigide qui change trois fois de forme ; il finit écrasé en goutte, et le verre s'ouvre
  const {T, w, h, V} = useT(), K: number[][] = V ? [[-0.4, 900, 620], [0.3, 640, 420], [0.96, 480, 980], [1.6, 960, 300], [2.12, 330, 330], [2.56, 70, 70]] : [[-0.4, 1420, 640], [0.3, 1060, 400], [0.96, 560, 800], [1.6, 1620, 260], [2.12, 340, 340], [2.56, 70, 70]];
  let W = K[0][1], H = K[0][2]; for (let i = 1; i < K.length; i++) {const g = geste(T, K[i][0], 0.42); W = mix(W, K[i][1], g); H = mix(H, K[i][2], g);}
  const fin = geste(T, 2.56, 0.36), r = mix(34, Math.min(W, H) / 2, fin), b = mix(16, 35, fin), pw = W - b * 2 - W * 0.09, ph = H - b * 2 - H * 0.16, cy = h * mix(0.52, 0.53, fin), o = doux(lin(T, 2.8, 3.02)), R = 30 + accel(lin(T, 2.8, 3.12)) * Math.hypot(w, h) * 0.55, e = geste(T, -0.12, 0.5);
  return <AbsoluteFill style={{background: BLANC}}><AbsoluteFill style={{transform: `scale(${1 + 0.018 * T})`, opacity: 1 - o}}>
    <div style={{position: 'absolute', left: w / 2 - W / 2, top: cy + H / 2 - 10, width: W, height: 60, borderRadius: '50%', background: 'rgba(40,24,120,.30)', filter: 'blur(34px)'}} />
    <div style={{position: 'absolute', left: w / 2 - W / 2, top: cy - H / 2, width: W, height: H, boxSizing: 'border-box', borderRadius: r, border: `${b}px solid ${fin > 0.02 ? '#2A2272' : '#8B8A95'}`, background: '#fff'}} />
    <svg width={w} height={h} style={{position: 'absolute', inset: 0, opacity: 1 - cl(fin * 2.5)}}><g transform={`translate(${w / 2 - pw / 2} ${cy + ph / 2}) scale(${Math.max(0.01, pw) / 200} ${Math.max(0.01, ph) / 71})`}><text x="0" y="0" textLength="200" lengthAdjust="spacingAndGlyphs" fontFamily={GROT} fontWeight="750" fontSize="100" fill={VIOLET}>Vous</text></g></svg>
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: cy - H / 2 - (V ? 96 : 92), fontFamily: INTER, fontWeight: 600, fontSize: V ? 48 : 46, color: '#6B6A73', opacity: cl(e * 2) * (1 - cl(fin * 3))}}>Votre logiciel</div></AbsoluteFill>
    {T > 2.8 && <AbsoluteFill style={{clipPath: `circle(${R}px at ${w / 2}px ${h * (V ? 0.5 : 0.53)}px)`, opacity: cl(o * 3)}}><Temps c={CARTES.verre}><SuiteT nom="logiciel" dec={28} n={172} /></Temps></AbsoluteFill>}
  </AbsoluteFill>;
};
const SuiteT: React.FC<{nom: string; dec: number; n: number}> = ({nom, dec, n}) => <Suite nom={nom} i={useT().T * 30 - dec} n={n} />;
const P234: React.FC = () => {
  const {T, w, h, V} = useT();
  const q = 'Ajoute mes relances', c = Math.round(cl((T - 3.1) / 0.38) * q.length), b = geste(T, 2.62, 0.5), s = accel((T - 3.82) / 0.3), clic = cl(1 - Math.abs(T - 3.54) / 0.09), l = V ? 860 : 900;
  const y = (V ? h * 0.5 + 520 : h - 152) + (1 - b) * 120 + s * 90, fin = geste(T, 6.36, 0.5);
  return <AbsoluteFill style={{background: T < 6.55 ? BLANC : '#fff'}}><AbsoluteFill style={{transform: `scale(${mix(1, 0.05, fin)}) rotate(${fin * 9}deg)`, borderRadius: fin > 0 ? 60 + fin * 200 : 0, overflow: 'hidden', opacity: 1 - cl((fin - 0.72) / 0.2), filter: fin > 0 && fin < 0.95 ? `blur(${Math.sin(fin * Math.PI) * 7}px)` : undefined}}>
    <Suite nom="logiciel" i={T * 30 - 28} n={172} />
    {T > 2.6 && T < 4.2 && <div style={{position: 'absolute', left: (w - l) / 2, top: y, width: l, height: 112, borderRadius: 34, background: 'rgba(24,20,52,.92)', border: '1.5px solid rgba(170,158,255,.45)', boxShadow: '0 26px 60px rgba(0,0,0,.5)', opacity: b * (1 - s), display: 'flex', alignItems: 'center', padding: '0 18px 0 38px', fontFamily: INTER, fontWeight: 500, fontSize: 42, color: '#fff', transform: `scale(${1 - 0.015 * clic})`}}>
      <span style={{color: c ? '#fff' : 'rgba(255,255,255,.45)'}}>{c ? q.slice(0, c) : 'Décrivez votre besoin'}</span>{c > 0 && T < 3.5 && <span style={{width: 3, height: 46, background: LAV, marginLeft: 5}} />}
      <span style={{marginLeft: 'auto', width: 76, height: 76, borderRadius: 26, background: VIOLET, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.14 * clic})`}}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V5M5 12l7-7 7 7" /></svg></span></div>}
  </AbsoluteFill></AbsoluteFill>;
};

// ---------- scène 2 ----------
/** l'atelier se dessine en 45 000 grains : tourbillon qui se pose de gauche à droite, traînées pendant le vol, grains clairs qui brillent */
const PoussiereFine: React.FC<{k: number; opacite: number}> = ({k, opacite}) => {
  const {w, h, V, f} = useT(), c = useRef<HTMLCanvasElement>(null), [g, setG] = useState<number[][] | null>(null), [d] = useState(() => delayRender('grains'));
  useEffect(() => {fetch(staticFile(`${D}final/grains_${V ? 'v' : 'h'}.json`)).then((r) => r.json()).then(setG);}, [V]);
  useEffect(() => {const x = c.current?.getContext('2d'); if (!x || !g) return; x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    g.forEach(([gx, gy, r, v, b], i) => {const s = Math.sin(i * 12.9898) * 43758.5453, a = s - Math.floor(s), u = (a * 7919) % 1, pos = (kk: number) => {const p = cl(kk * 1.7 - 0.7 * (0.55 * gx / w + 0.45 * a)), e = 1 - Math.pow(1 - p, 3), q = 1 - e;
      return [gx + q * (380 + 820 * a) * Math.cos(6.28 * u + q * 2.6), gy + q * (240 - 820 * u) + q * 60 * Math.sin(f * 0.06 + i), p, q];};
      const [X, Y, p, q] = pos(k); if (p <= 0) return; const lum = (r + v + b) / 765, t = 0.9 + 1.5 * u * (0.5 + lum) + q * 1.3; x.globalAlpha = cl(p * 5) * (0.42 + 0.4 * (1 - q)); x.fillStyle = `rgb(${r},${v},${b})`;
      if (q > 0.02) {const [X0, Y0] = pos(k - 0.012); x.strokeStyle = x.fillStyle; x.lineWidth = t; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X, Y + 0.4); x.stroke();} else x.fillRect(X, Y, t, t);
      if (lum > 0.62 && u > 0.86) {x.globalAlpha *= 0.16; x.beginPath(); x.arc(X, Y, 5 + 7 * a, 0, 7); x.fill();}});
    continueRender(d);}, [g, k, f, w, h, d]);
  return <canvas ref={c} width={w} height={h} style={{position: 'absolute', inset: 0, opacity: opacite}} />;
};
const P5: React.FC = () => {   // garage, salon, fiduciaire : le mot est dit, écrit et montré au même instant
  const {T, w, h, V} = useT(), t = useT0().T;
  return <AbsoluteFill style={{background: BLANC}}><Suite nom="metier" i={T * 30 - 194} n={57} />
    {([['Garage', 10.99, 11.56], ['Salon', 11.86, 12.12], ['Fiduciaire', 12.36, 12.86]] as [string, number, number][]).map(([m, t0, t1]) => t > t0 - 0.06 && t < t1 + 0.26 ? <div key={m} style={{...titre(V ? 190 : 186), position: 'absolute', left: V ? 0 : 120, width: V ? w : undefined, textAlign: V ? 'center' : 'left', top: V ? 300 : h / 2 - 110}}><Mot T={t} t={t0} out={t1}>{m}.</Mot></div> : null)}</AbsoluteFill>;
};
const Atelier: React.FC = () => {   // « Et vous ? Vous faites votre métier. » : l'atelier se dessine dans la poussière, la lampe s'allume
  const {T, w, h, V} = useT(), k = lin(T, 22.86, 24.35), ph = doux(lin(T, 23.75, 24.4)), z = 1 + 0.13 * lin(T, 22.9, 25.3);
  return <AbsoluteFill style={{background: '#0D0907', opacity: doux(lin(T, 22.86, 23.12))}}><AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '62% 42%'}}><Photo src={`atelier_${V ? 'v' : 'h'}.jpg`} style={{opacity: ph}} /><PoussiereFine k={k} opacite={1 - 0.85 * ph} /></AbsoluteFill>
    <Centre><div style={{...titre(V ? 250 : 330, '#FFF6EC'), textShadow: '0 8px 60px rgba(0,0,0,.7)'}}><Mot T={T} t={23.16} out={23.5}>Et vous ?</Mot></div></Centre>
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: V ? 300 : 110, ...titre(V ? 130 : 176, '#FFF6EC'), textShadow: '0 6px 50px rgba(0,0,0,.75)'}}>{V ? <><Mot T={T} t={23.8}>Vous faites</Mot><br /></> : <Mot T={T} t={23.8}>Vous faites&nbsp;</Mot>}<Mot T={T} t={24.14} style={{...SER, fontSize: '1.16em', color: '#B9AFFF'}}>votre métier.</Mot></div>
  </AbsoluteFill>;
};
const P7: React.FC = () => {   // « Et ce que vous recopiez chaque soir ? » : la même ligne revient encore et encore ; « Terminé. » : tout se referme dans l'anneau
  const {T, w, h, V} = useT(), R = Math.hypot(w, h) * 0.55, iris = (1 - geste(T, 16.72, 0.55)) * R, ec = V ? 210 : 186, s = V ? 176 : 172, ch = geste(T, 18.78, 0.42), ferme = geste(T, 18.86, 0.5), fin = geste(T, 19.42, 0.6);
  const N = 9, pas = [17.1, 17.42, 17.7, 17.9, 18.06, 18.2, 18.32, 18.43, 18.53], n1 = V ? [-190, -430] : [-640 - 160, 20], S = V ? 190 : 270, lt = S * 2.05;
  const r = mix(S * 0.34, 30, fin), ep = mix(S * 0.1, 12, fin), X = mix(V ? 0 : -lt / 2 - S * 0.12, n1[0], fin), Y = mix(V ? -210 : 0, n1[1], fin), P = 2 * Math.PI * r, defil = pas.reduce((a, t) => a + geste(T, t, 0.3), 0);
  return <><AbsoluteFill style={{background: NUIT, opacity: 1 - doux(lin(T, 19.45, 19.8)), WebkitMaskImage: iris > 2 ? `radial-gradient(circle at 50% 50%, transparent ${iris}px, #000 ${iris + 90}px)` : undefined, maskImage: iris > 2 ? `radial-gradient(circle at 50% 50%, transparent ${iris}px, #000 ${iris + 90}px)` : undefined}} />
    <AbsoluteFill style={{transform: `scale(${(1 + 0.03 * (T - 16.8)) * mix(1, 0.05, ch)})`, opacity: cl((T - 17) / 0.12) * (1 - cl((ch - 0.55) / 0.35)), filter: ch > 0 ? `blur(${ch * 18}px)` : undefined}}>
      {T < 19.3 && pas.map((t, i) => {const a = geste(T, t, 0.3), rang = defil - 1 - i, y = h / 2 - s * 0.6 + rang * -ec + Math.min(3, defil * 0.4) * ec * 0.5, av = i === Math.floor(defil - 0.02); return a > 0 ? <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', ...titre(s, av ? '#fff' : `rgba(255,255,255,${Math.max(0.1, 0.42 - 0.075 * rang)})`), opacity: cl(a * 2), filter: a < 0.97 ? `blur(${(1 - a) * 10}px)` : undefined}}>recopier</div> : null;})}</AbsoluteFill>
    {T > 18.8 && <><svg width={w} height={h} style={{position: 'absolute', inset: 0}}><circle cx={w / 2 + X} cy={h / 2 + Y} r={r} fill={VIOLET} fillOpacity={ferme * (1 - fin)} stroke={VIOLET} strokeWidth={ep} strokeLinecap="round" strokeDasharray={`${P * ferme} ${P}`} transform={`rotate(${-90 + 220 * (1 - ferme)} ${w / 2 + X} ${h / 2 + Y})`} opacity={1 - lin(T, 19.85, 20)} />
        <path d="M-9 1l6 6L9-6" transform={`translate(${w / 2 + X} ${h / 2 + Y}) scale(${r * 0.05})`} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="28" strokeDashoffset={28 * (1 - geste(T, 19.04, 0.35))} opacity={1 - cl(fin * 3)} /></svg>
      <div style={{position: 'absolute', left: V ? 0 : w / 2 - lt / 2 + S * 0.42, width: V ? w : undefined, textAlign: V ? 'center' : 'left', top: h / 2 - S * 0.5 + (V ? 60 : 0), ...titre(S * 0.94, '#fff')}}><Mot T={T} t={18.96} out={19.4}>Terminé.</Mot></div></>}
  </>;
};
const P8: React.FC = () => {   // le curseur tire le fil et s'arrête net sur « là » (17,2 s), puis tout s'enchaîne
  const {T, w, h, V} = useT(), N: [string, string, number, number][] = V ? [['Demande', 'reçue', -190, -400], ['Devis', 'préparé', 190, -40], ['Rendez-vous', 'noté', -190, 320]] : [['Demande', 'reçue', -640, 20], ['Devis', 'préparé', 0, -230], ['Rendez-vous', 'noté', 640, 130]];
  const k = cl(temps([[19.6, 0], [20.2, 0.02], [20.95, 1], [21.3, 1.03], [22.12, 2], [30, 2]], T), 0, 2), pt = (u: number) => {const i = Math.min(1, Math.floor(u)), a = N[i], b = N[i + 1], t = doux(u - i); return V ? [mix(a[2], b[2], t), mix(a[3], b[3], u - i)] : [mix(a[2], b[2], u - i), mix(a[3], b[3], t)];};
  const ch = (u: number) => {let d = ''; for (let i = 0; i <= u * 60; i++) {const [x, y] = pt(Math.min(2, i / 60)); d += `${i ? 'L' : 'M'}${w / 2 + x} ${h / 2 + y}`;} return d;};
  const [cx, cy] = pt(k), z = 1 + 0.03 * lin(T, 19.5, 23.2), W = V ? 560 : 520, flux = lin(T, 22.3, 22.95) * 2.4, sort = geste(T, 22.8, 0.5), app = (i: number) => geste(T, [19.55, 20.45, 21.55, 19.9][i], 0.5);
  return <AbsoluteFill style={{background: 'radial-gradient(90% 90% at 50% 40%,#23222E 0,#0D0D13 72%)', opacity: 1}}><AbsoluteFill style={{transform: `scale(${z * mix(1, 0.82, sort)})`}}>
    <svg width={w} height={h} style={{position: 'absolute', inset: 0}}><path d={ch(2)} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" /><path d={ch(k)} fill="none" stroke={VIOLET} strokeWidth="9" strokeLinecap="round" />
      {T > 22.3 && flux < 2 && (() => {const [x, y] = pt(flux); return <circle cx={w / 2 + x} cy={h / 2 + y} r="15" fill="#fff" />;})()}</svg>
    {N.map(([a, b, x, y], i) => {const on = k >= i - 0.03, p = on ? geste(T, [19.86, 20.95, 22.1][i], 0.4) : 0, f = cl(1 - Math.abs(flux - i) * 3) * (T > 22.3 ? 1 : 0);
      return <div key={a} style={{position: 'absolute', left: w / 2 + x - W / 2, top: h / 2 + y - 104, width: W, height: 208, borderRadius: 34, background: on ? '#262339' : '#1E1E27', border: `3px solid ${on ? VIOLET : 'rgba(255,255,255,.14)'}`, boxShadow: `0 30px 60px rgba(0,0,0,.45), 0 0 ${70 * f}px rgba(120,104,255,${0.7 * f})`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', opacity: cl(app(i) * 2), transform: `translateY(${(1 - app(i)) * 60}px) scale(${1 + 0.05 * f})`}}>
        <span style={{width: 60, height: 60, borderRadius: 20, flex: 'none', background: on ? VIOLET : 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26" strokeDashoffset={26 * (1 - p)}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        <span><span style={{...titre(62, '#fff'), letterSpacing: '-.02em', display: 'block'}}>{a}</span><span style={{fontFamily: INTER, fontSize: 38, color: '#B9B7C6', display: 'block', marginTop: 9}}>{b}</span></span></div>;})}
    <div style={{position: 'absolute', left: 0, right: 0, top: V ? h / 2 + 510 : h - 130, textAlign: 'center', fontFamily: INTER, fontSize: 32, color: '#8E8C9B', opacity: app(3)}}>Exemple d'automatisation</div>
  </AbsoluteFill></AbsoluteFill>;
};
const P9: React.FC = () => {   // tablette et objets : une seule scène 3D ; le logiciel net est posé sur l'écran, les reflets calculés passent devant (mode écran)
  const {T, w, h, V} = useT(), i = cl(T * 30 - 554, 1, 142), t = useT0().T, c = ((V ? COINS_V : COINS_H) as Record<string, number[][]>)[String(Math.round(i) + 554)];
  return <AbsoluteFill style={{clipPath: `circle(${geste(useT0().T, 12.98, 0.7) * Math.hypot(w, h) * 0.55}px at 50% 50%)`, isolation: 'isolate'}}>
    <Suite nom="tablette" i={i} n={142} />
    {c && <div style={{position: 'absolute', left: 0, top: 0, width: 1200, height: 800, transformOrigin: '0 0', transform: surCoins(1200, 800, c), mixBlendMode: 'screen', borderRadius: 34, overflow: 'hidden'}}><Logiciel T={T} t0={19.25} /></div>}
    {[['Votre façon de travailler.', 13.95, 15.1], ['À l’atelier, sur tablette.', 15.5, 17.5]].map(([m, a, b]) => t > (a as number) - 0.06 && t < (b as number) + 0.3 ? <div key={m} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: V ? 1500 : 926, ...titre(V ? 82 : 84)}}><Mot T={t} t={a as number} out={b as number}>{m}</Mot></div> : null)}
  </AbsoluteFill>;
};

// ---------- scène 3 ----------
const Sion: React.FC = () => {   // « Moi, c'est Zachary, à Sion. » : la lampe de l'atelier devient la vallée vue du ciel, on descend sur la ville
  const {T, w, h, V} = useT(), o = geste(T, 24.86, 0.6), z = mix(1.6, 1.12, geste(T, 24.86, 0.9)) + 0.09 * lin(T, 25, 27.2);
  return <AbsoluteFill style={{clipPath: `circle(${o * Math.hypot(w, h) * 0.8}px at 57% 30%)`}}><Photo src="sion.jpg" z={z} style={{filter: o < 0.95 ? `blur(${(1 - o) * 14}px)` : undefined}} /><AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(10,8,30,.55) 0,rgba(10,8,30,.36) 50%,rgba(10,8,30,.55) 100%)'}} />
    <Centre><div style={{...titre(V ? 190 : 270, '#fff'), textAlign: 'center', textShadow: '0 10px 60px rgba(10,8,40,.5)'}}><div style={{fontSize: '.36em', letterSpacing: '-.02em', marginBottom: 18}}><Mot T={T} t={25.1} out={26.76}>Moi, c’est</Mot></div><Mot T={T} t={25.6} out={26.78}>Zachary.</Mot><div style={{fontSize: '.36em', letterSpacing: '-.02em', marginTop: 34}}><Mot T={T} t={26.1} out={26.8}>Sion, Valais</Mot></div></div></Centre></AbsoluteFill>;
};
const P12131: React.FC = () => {   // visio : la ville se range dans une fenêtre d'appel ; sur place : on passe la vraie porte face à Valère, le jour tombe
  const {T, w, h, V} = useT(), a = geste(T, 27.12, 0.6), b = geste(T, 28.62, 0.65), ww = mix(w, V ? 960 : 1240, a), hh = mix(h, V ? 720 : 690, a), por = geste(T, 28.95, 1.75), soir = doux(lin(T, 28.95, 30.3)), nuit = doux(lin(T, 30.42, 30.95)), z = mix(1.02, V ? 2.35 : 2.6, por) + 0.05 * lin(T, 30, 31);
  return <AbsoluteFill style={{background: '#EDEBF3'}}>
    <div style={{position: 'absolute', left: (w - ww) / 2, top: (h - hh) / 2 + (V ? 90 : 60) * a, width: ww, height: hh, borderRadius: 46 * a, overflow: 'hidden', boxShadow: '0 50px 90px rgba(40,30,90,.32)', transform: `scale(${(1 + 0.07 * lin(T, 27.4, 28.9)) * (1 - 0.25 * b)})`, opacity: 1 - cl(b * 1.6)}}><Photo src="sion.jpg" z={1.21} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(10,8,30,.2),rgba(10,8,30,.5))'}} />
      <div style={{position: 'absolute', left: '50%', top: V ? 60 : 44, width: 1200, height: 800, transformOrigin: '0 0', transform: `scale(${mix(0.4, V ? 0.6 : 0.58, geste(T, 27.34, 0.6))}) translateX(-50%)`, borderRadius: 40, overflow: 'hidden', border: '5px solid rgba(255,255,255,.85)', opacity: cl(geste(T, 27.34, 0.6) * 2)}}><Logiciel T={Math.min(T, 28.5)} t0={27.6} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 38, display: 'flex', justifyContent: 'center', gap: 26, opacity: geste(T, 27.5, 0.5)}}>{['M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4', 'M3 7h11v10H3zM14 11l6-3v8l-6-3', 'M4 14c5-5 11-5 16 0l-3 3-3-2v-2h-4v2l-3 2z'].map((d, i) => <span key={i} style={{width: 92, height: 92, borderRadius: 46, background: i === 2 ? VIOLET : 'rgba(20,18,40,.62)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></span>)}</div></div>
    {T > 28.6 && <AbsoluteFill style={{clipPath: `circle(${b * Math.hypot(w, h) * 0.55}px at 50% 55%)`, overflow: 'hidden', background: '#111'}}><Photo src="porte.jpg" ox="50% 72%" z={z} style={{transformOrigin: V ? '49% 57%' : '49% 47%', filter: `brightness(${mix(1.02, 0.62, soir)}) saturate(${mix(1.05, 1.25, soir)})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#5A3AA8 0,#E0744A 58%,#2A1640 100%)', mixBlendMode: 'soft-light', opacity: soir}} /><AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(20,12,50,.5),rgba(20,12,50,.05) 50%,rgba(10,6,24,.55))', opacity: 0.5 + 0.5 * soir}} /></AbsoluteFill>}
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: V ? 330 : mix(46, 130, b), ...titre(V ? 236 : 210, b > 0.4 ? '#fff' : ENCRE), opacity: 1 - nuit}}>
      {T < 29 && <div style={{position: 'absolute', left: 0, right: 0, transform: `scale(${1 + 0.05 * lin(T, 27.4, 28.9)})`, transformOrigin: '50% 100%'}}><Mot T={T} t={27.26} out={28.62} style={{fontSize: '.62em', marginRight: '.18em'}}>En</Mot><Mot T={T} t={27.38} out={28.66} style={SER}>visio.</Mot></div>}
      {T > 28.7 && <div style={{position: 'absolute', left: 0, right: 0, textShadow: '0 10px 60px rgba(10,8,40,.6)'}}><Mot T={T} t={29.0} style={{fontSize: V ? '.62em' : '.86em'}}>Dans vos locaux.</Mot><div style={{fontSize: V ? 84 : 76, fontWeight: 600, letterSpacing: '-.02em', marginTop: 22}}><Mot T={T} t={28.8}>en Valais</Mot></div></div>}
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 45%,#1B1158 0,#0A0720 58%,#050409 100%)', opacity: nuit}} />
  </AbsoluteFill>;
};
const IA: React.FC = () => {   // la goutte devient l'assistant : il prépare la réponse ; c'est vous qui cliquez
  const {T, w, h, V} = useT(), dy = V ? -200 : -120, l = V ? 900 : 1010, y = h / 2 + (V ? 240 : 262), b = geste(T, 30.55, 0.5), clic = cl(1 - Math.abs(T - 31.58) / 0.09), ok = geste(T, 31.6, 0.35), s = accel(lin(T, 31.98, 32.24)), px = mix(w * 0.86, (w + l) / 2 - 130, geste(T, 30.98, 0.55)), py = mix(h * 0.98, y + 88, geste(T, 30.98, 0.55));
  const lo = geste(T, 32.26, 0.6), fond = doux(lin(T, 32.16, 32.6)), S = V ? 190 : 240, t = mix(V ? 560 : 655, S * 0.94, lo), LE = LG.ELZAK * S * 0.96 + S * 0.1, dx = -(LE + S * 0.24) / 2 * lo, m1 = geste(T, 33.0, 0.55), m2 = geste(T, 34.72, 0.55), yl = mix(dy, 0, lo) - (V ? 110 : 90) * m1 - (V ? 190 : 150) * m2;
  const e = lin(T, 32.3, 32.46) * (1 - doux(lin(T, 32.46, 34.2)));
  return <AbsoluteFill style={{background: '#000'}}><AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 45%,#1B1158 0,#0A0720 58%,#050409 100%)', opacity: 1 - doux(lin(T, 30.0, 30.3))}} />
    {T > 29.95 && T < 32.7 && <Temps c={CARTES.robot}><AbsoluteFill style={{transform: `translateY(${dy}px)`, opacity: doux(lin(T, 30.0, 30.3)) * (1 - lin(T, 32.24, 32.36))}}><SuiteT nom="robot" dec={986} n={67} /></AbsoluteFill></Temps>}
    <AbsoluteFill style={{background: '#0B0918', opacity: fond}} />
    <Centre><div style={{...titre(V ? 250 : 320, '#fff'), transform: `scale(${0.97 + 0.08 * lin(T, 29.5, 30.4)})`}}><Mot T={T} t={29.64} out={30.12}>Et l’IA ?</Mot></div></Centre>
    {b > 0 && T < 32.3 && <><div style={{position: 'absolute', left: (w - l) / 2, top: y + (1 - b) * 90 + s * 90, width: l, height: 176, boxSizing: 'border-box', borderRadius: 40, background: 'rgba(30,24,70,.95)', border: '1.5px solid rgba(170,158,255,.45)', boxShadow: '0 30px 70px rgba(0,0,0,.5)', opacity: b * (1 - s), display: 'flex', alignItems: 'center', padding: '0 34px 0 46px', fontFamily: INTER, color: '#fff'}}><div><div style={{fontWeight: 600, fontSize: 44}}>Réponse à M. Keller</div><div style={{fontSize: 32, color: '#C9C4EA', marginTop: 10}}>{ok > 0.3 ? 'Validée par vous' : 'Brouillon prêt'} · exemple</div></div>
      <div style={{marginLeft: 'auto', height: 96, minWidth: 210, padding: '0 34px', boxSizing: 'border-box', borderRadius: 30, background: VIOLET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 40, transform: `scale(${1 - 0.1 * clic})`}}>{ok > 0.3 ? '✓ Validé' : 'Valider'}</div></div>
      <div style={{opacity: 1 - s}}><Curseur x={px} y={py} clic={clic} s={1.9} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: y + 200, textAlign: 'center', fontFamily: INTER, fontSize: 30, color: '#A7A3C2', opacity: b * (1 - s)}}>Super Agent · prototype de démonstration</div></>}
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${50 + yl / h * 100}%,rgba(122,104,255,${0.7 * e}) 0,rgba(70,48,220,${0.38 * e}) ${12 + 34 * geste(T, 32.3, 1.4)}%,transparent ${24 + 60 * geste(T, 32.3, 1.4)}%)`}} />
    {T > 32.2 && <AbsoluteFill style={{transform: `scale(${1 + 0.035 * lin(T, 32.5, 38.7)})`}}><Tuile taille={t} style={{position: 'absolute', left: w / 2 + dx - t / 2, top: h / 2 + yl - t / 2, opacity: lin(T, 32.22, 32.32)}} />
      <div style={{position: 'absolute', left: w / 2 + dx + t / 2 + S * 0.24, top: h / 2 + yl - S * 0.55, height: S * 1.1, width: LE * 1.05, overflow: 'hidden', opacity: cl(lo * 3)}}><div style={{...titre(S * 0.96, '#fff'), letterSpacing: '.0em', lineHeight: `${S * 1.1}px`, transform: `translateX(${(1 - lo) * -100}%)`}}>ELZAK</div></div>
      <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: h / 2 + (V ? 60 : 78) - (V ? 190 : 150) * m2, ...titre(V ? 78 : 100, '#fff'), letterSpacing: '-.025em', lineHeight: 1.1}}><Mot T={T} t={33.12}>Le logiciel&nbsp;</Mot><Mot T={T} t={33.6}>qui</Mot>{V ? <br /> : ' '}<Mot T={T} t={33.75} style={{...SER, color: '#B9AFFF', fontSize: '1.16em'}}>s’adapte à vous.</Mot></div>
      <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: h / 2 + (V ? 190 : 134)}}><div style={{display: 'inline-block', padding: V ? '30px 56px 38px' : '30px 70px 40px', borderRadius: 60, background: VIOLET, ...titre(V ? 88 : 104, '#fff'), letterSpacing: '-.02em', opacity: cl(m2 * 2), transform: `translateY(${(1 - m2) * 70}px) scale(${1 + 0.04 * cl(1 - Math.abs(T - 35.2) / 0.16)})`}}>Commentez DEVIS</div>
        <div style={{fontFamily: INTER, fontWeight: 500, fontSize: V ? 44 : 48, color: '#DAD6F2', marginTop: 40}}><Mot T={T} t={35.95}>Gratuit et sans engagement · elzak.ch</Mot></div></div></AbsoluteFill>}
  </AbsoluteFill>;
};

export const FilmMuet: React.FC = () => {
  const {T} = useT(), v = (a: number, b: number) => T >= a && T < b;
  return <AbsoluteFill style={{background: NUIT, overflow: 'hidden'}}><Polices />
    {v(-1, 3.14) && <P1 />}{v(10.88, 13.7) && <Temps c={CARTES.metier}><P5 /></Temps>}{v(3.14, 11.24) && <Temps c={CARTES.verre}><P234f /></Temps>}
    {v(12.98, 17.3) && <Temps c={CARTES.tablette}><P9 /></Temps>}{v(19.42, 23.3) && <P8 />}{v(16.72, 20) && <P7 />}
    {v(22.86, 25.5) && <Atelier />}{v(24.86, 26.95) && <Sion />}{v(26.76, 29.62) && <Temps c={CARTES.visio}><P12131 /></Temps>}{v(29.5, 40) && <IA />}
    {v(25.1, 27.9) && <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: INTER, fontSize: 22, color: T < 26.9 ? 'rgba(255,255,255,.85)' : '#6B6A73'}}>Contient des données Copernicus Sentinel modifiées 2025</div>}
  </AbsoluteFill>;
};
/** fin de la scène 1 : le fond clair de la nuit qui se range laisse voir la scène 2 déjà en mouvement */
const P234f: React.FC = () => {const {T} = useT(); return T < 6.55 ? <P234 /> : <AbsoluteFill style={{mixBlendMode: 'multiply'}}><P234 /></AbsoluteFill>;};
export const Film: React.FC = () => <><FilmMuet /><Audio src={staticFile(D + 'son-v3/mix_v3_prive.wav')} /></>;

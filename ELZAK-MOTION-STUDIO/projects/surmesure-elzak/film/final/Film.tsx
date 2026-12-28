// FILM FINAL « Sur mesure » (38,7 s, 30 i/s), 16:9 et 9:16. Mêmes temps que la maquette validée (../anim/Film.tsx, intacte) ;
// verre, objets, tablette et robot = vrais calculs Blender (dossier blender/), textes et interfaces nets posés au montage.
import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile} from 'remotion';
import COINS_H from './coins_h.json';
import COINS_V from './coins_v.json';
import LG from '../anim/largeurs.json';
import {accel, BLANC, Centre, cl, cles, Curseur, D, doux, ENCRE, geste, GROT, INTER, LAV, lin, Logiciel, mix, Mot, NUIT, Photo, Polices, SERIF, Tuile, useT, VIOLET} from '../anim/outils';
export const FILM_SM = {fps: 30, duree: 1161};
const titre = (s: number, c = ENCRE): React.CSSProperties => ({fontFamily: GROT, fontWeight: 700, fontSize: s, letterSpacing: '-.035em', lineHeight: 0.98, color: c, whiteSpace: 'nowrap'});
const SER: React.CSSProperties = {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, letterSpacing: '-.01em', color: VIOLET};

/** images Blender définitives : nom de la scène, image locale (bornée), une seule image par image du film */
const Suite: React.FC<{nom: string; i: number; n: number; style?: React.CSSProperties}> = ({nom, i, n, style}) => {const {V} = useT(); return <Img src={staticFile(`${D}final/${V ? 'v' : 'h'}/${nom}/f_${String(cl(Math.round(i), 1, n)).padStart(4, '0')}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}} />;};
/** matrice CSS qui pose un rectangle w × h sur 4 points de l'image (haut gauche, haut droite, bas droite, bas gauche) */
const surCoins = (w: number, h: number, p: number[][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, c / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};

// ---------- scène 1 ----------
const P1: React.FC = () => {   // « Standard » : les lettres partent, la « a » se resserre et devient la goutte
  const {T, w, h, V} = useT(), s = V ? 258 : 440, e = -0.035, L = {st: (LG.St + 2 * e) * s, a: (LG.a + e) * s, nd: (LG.ndard + 5 * e) * s};
  const x0 = -(L.st + L.a + L.nd) / 2 + L.st + L.a / 2, k = geste(T, 0.82, 0.62), xa = mix(x0, 0, k), z = 1 + 0.05 * T, part = accel(lin(T, 0.72, 1.08));
  const R = Math.hypot(w, h) * 0.52, o = doux(lin(T, 0.98, 1.26)), r = mix(s * 0.2, s * 0.3, lin(T, 0.8, 1.0)) + accel(lin(T, 1.02, 1.3)) * R;
  return <AbsoluteFill style={{background: BLANC}}><AbsoluteFill style={{transform: `scale(${z})`}}>
    <div style={{position: 'absolute', left: w / 2 + xa - s * 0.62 * (1 - 0.5 * k), top: h / 2 + s * 0.3, width: s * 1.24 * (1 - 0.5 * k), height: s * 0.12, borderRadius: '50%', background: 'rgba(40,24,120,.5)', filter: `blur(${mix(34, 12, k)}px)`, opacity: k * (1 - o)}} />
    {([['St', w / 2 + xa - L.a / 2 - L.st - part * 500], ['ndard', w / 2 + xa + L.a / 2 + part * 700]] as [string, number][]).map(([m, x]) => <div key={m} style={{...titre(s), position: 'absolute', left: x, top: h / 2 - s / 2, opacity: 1 - part, filter: part > 0 ? `blur(${part * 22}px)` : undefined}}>{m}</div>)}
    <div style={{...titre(s), position: 'absolute', left: w / 2 + xa - L.a / 2, top: h / 2 - s / 2, opacity: 1 - o}}>a</div></AbsoluteFill>
    {T > 0.98 && <AbsoluteFill style={{clipPath: `circle(${r}px at ${w / 2 + xa}px ${h * (V ? 0.5 : 0.53)}px)`, opacity: cl(o * 3)}}><Suite nom="logiciel" i={T * 30 - 28} n={172} /></AbsoluteFill>}
  </AbsoluteFill>;
};
const P234: React.FC = () => {
  const {T, w, h, V} = useT();
  const q = 'Ajoute mes relances', c = Math.round(cl((T - 3.1) / 0.38) * q.length), b = geste(T, 2.62, 0.5), s = accel((T - 3.82) / 0.3), clic = cl(1 - Math.abs(T - 3.54) / 0.09), l = V ? 860 : 900;
  const y = (V ? h * 0.5 + 520 : h - 152) + (1 - b) * 120 + s * 90, fin = geste(T, 6.36, 0.5);
  return <AbsoluteFill style={{background: T < 6.55 ? BLANC : '#fff'}}><AbsoluteFill style={{transform: `scale(${mix(1, 0.05, fin)}) rotate(${fin * 9}deg)`, borderRadius: fin > 0 ? 60 + fin * 200 : 0, overflow: 'hidden', opacity: 1 - cl((fin - 0.72) / 0.2), filter: fin > 0 && fin < 0.95 ? `blur(${Math.sin(fin * Math.PI) * 7}px)` : undefined}}>
    <Suite nom="logiciel" i={T * 30 - 28} n={172} />
    {T > 2.6 && T < 4.2 && <div style={{position: 'absolute', left: (w - l) / 2, top: y, width: l, height: 112, borderRadius: 34, background: 'rgba(24,20,52,.92)', border: '1.5px solid rgba(170,158,255,.45)', boxShadow: '0 26px 60px rgba(0,0,0,.5)', opacity: b * (1 - s), display: 'flex', alignItems: 'center', padding: '0 18px 0 38px', fontFamily: INTER, fontWeight: 500, fontSize: 42, color: '#fff', transform: `scale(${1 - 0.015 * clic})`}}>
      <span style={{color: c ? '#fff' : 'rgba(255,255,255,.45)'}}>{c ? q.slice(0, c) : 'Décris ton besoin'}</span>{c > 0 && T < 3.5 && <span style={{width: 3, height: 46, background: LAV, marginLeft: 5}} />}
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
const OBJ: [string, number, number][] = [['Garage', 6.62, 7.08], ['Salon', 7.14, 7.58], ['Fiduciaire', 7.64, 8.24]];
const P56: React.FC = () => {
  const {T, w, h, V} = useT(), s = V ? 178 : 190, tab = geste(T, 8.26, 0.55), nuit = doux(lin(T, 8.62, 9.5)), k = lin(T, 8.72, 10.35), ph = doux(lin(T, 10.0, 10.75)), z = 1.0 + 0.12 * lin(T, 8.6, 11.4);
  const cx = V ? w / 2 : w * 0.715;
  return <AbsoluteFill style={{background: BLANC}}>
    <AbsoluteFill style={{background: '#0D0907', opacity: nuit}} />
    {T > 8.6 && <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '62% 42%'}}><Photo src={`atelier_${V ? 'v' : 'h'}.jpg`} style={{opacity: ph}} /><PoussiereFine k={k} opacite={1 - 0.85 * ph} /></AbsoluteFill>}
    {T < 9.55 && <AbsoluteFill style={{opacity: 1 - doux(lin(T, 8.5, 9.2))}}><Suite nom="metier" i={T * 30 - 194} n={57} /></AbsoluteFill>}
    {OBJ.map(([m, t0, t1]) => T > t0 - 0.06 && T < t1 + 0.1 ? <div key={m} style={{...titre(V ? 66 : 56, '#6B6A73'), position: 'absolute', left: cx - 400, width: 800, textAlign: 'center', top: V ? h * 0.79 : h * 0.885, fontWeight: 600, letterSpacing: '-.02em'}}><Mot T={T} t={t0} out={t1 - 0.12} dy={24}>{m}</Mot></div> : null)}
    <div style={{position: 'absolute', left: V ? 0 : mix(110, w / 2 - 560, tab), width: V ? w : undefined, textAlign: V ? 'center' : 'left', top: V ? 300 : mix(h / 2 - 190, 110, tab), ...titre(s, nuit > 0.5 ? '#FFF6EC' : ENCRE), opacity: 1 - accel(lin(T, 10.95, 11.25))}}>
      {T < 8.5 ? <div style={{opacity: 1 - cl((T - 8.0) / 0.2), filter: T > 8 ? `blur(${(T - 8) * 80}px)` : undefined, transform: `translateX(${-accel(lin(T, 7.98, 8.24)) * 160}px)`}}><Mot T={T} t={6.62}>Change</Mot> <Mot T={T} t={6.86}>de</Mot><br /><Mot T={T} t={6.95}>métier.</Mot></div> : null}
      {T >= 8.26 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, fontSize: V ? 186 : 210}}><Mot T={T} t={8.32}>Sur</Mot> <Mot T={T} t={8.44} style={{...SER, fontSize: V ? 218 : 246, color: nuit > 0.35 ? '#B9AFFF' : VIOLET}}>tablette.</Mot></div>}
    </div></AbsoluteFill>;
};
const P7: React.FC = () => {   // iris noir, « Autom●tise » : l'anneau se ferme dans le « o », prend le centre, « tout ça » en arc
  const {T, w, h, V} = useT(), s = V ? 194 : 330, e = -0.035, La = (LG.Aut + 3 * e) * s, Lo = LG.o * s, Lm = (LG.matise + 6 * e) * s, x0 = -(La + Lo + Lm) / 2 + La + Lo / 2;
  const R = Math.hypot(w, h) * 0.55, iris = (1 - geste(T, 11.12, 0.62)) * R, ferme = geste(T, 11.86, 0.72), c = geste(T, 12.95, 0.75), part = accel(lin(T, 12.92, 13.25)), fin = geste(T, 15.1, 0.75);
  const n1 = V ? [-377, -430] : [-847, 40], X = mix(mix(x0, 0, c), n1[0], fin), Y = mix(mix(s * 0.105, -40, c), n1[1], fin), r = mix(mix(s * 0.215, V ? 270 : 250, c), 30, fin), ep = mix(mix(s * 0.125, 34, c), 14, fin), P = 2 * Math.PI * r, tour = (T - 12.6) * 150;
  const rr = r + (V ? 150 : 130), arc = geste(T, 13.3, 0.6), so = accel(lin(T, 14.85, 15.15)), L = 'tout ça'.split('');
  return <><AbsoluteFill style={{background: NUIT, opacity: 1 - doux(lin(T, 15.05, 15.4)), WebkitMaskImage: iris > 2 ? `radial-gradient(circle at 50% 50%, transparent ${iris}px, #000 ${iris + 90}px)` : undefined, maskImage: iris > 2 ? `radial-gradient(circle at 50% 50%, transparent ${iris}px, #000 ${iris + 90}px)` : undefined}} />
    <AbsoluteFill style={{transform: `scale(${1 + 0.035 * (T - 11.3)})`}}>
      {T > 11.5 && ([['Aut', x0 - Lo / 2 - La], ['matise', x0 + Lo / 2 + e * s]] as [string, number][]).map(([m, x], i) => {const a = geste(T, 11.62 + i * 0.06, 0.6); return <div key={m} style={{...titre(s, '#fff'), position: 'absolute', left: w / 2 + x + (i ? 1 : -1) * part * 700, top: h / 2 - s / 2 + (1 - a) * 70, opacity: cl(a * 2) * (1 - part), filter: a < 0.97 || part > 0 ? `blur(${(1 - a) * 18 + part * 24}px)` : undefined}}>{m}</div>;})}
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><circle cx={w / 2 + X} cy={h / 2 + Y} r={r} fill="none" stroke={VIOLET} strokeWidth={ep} strokeLinecap="round" strokeDasharray={`${P * ferme} ${P}`} transform={`rotate(${-90 + 200 * (1 - ferme)} ${w / 2 + X} ${h / 2 + Y})`} opacity={cl((T - 11.86) / 0.06) * (1 - lin(T, 15.6, 15.75))} />
        {c > 0.5 && [0, 1, 2].map((i) => {const a = (tour + i * 120) * Math.PI / 180; return <circle key={i} cx={w / 2 + X + r * Math.cos(a)} cy={h / 2 + Y + r * Math.sin(a)} r={ep * 0.3} fill="#fff" opacity={(c - 0.5) * 2 * (1 - fin)} />;})}</svg>
      {c > 0.3 && T < 15.2 && L.map((m, i) => {const a = [-44, -30, -13.5, 1, 11, 23, 42][i] * mix(0.6, 1, arc) + (1 - arc) * 40, z = a * Math.PI / 180, g = geste(T, 13.25 + i * 0.035, 0.55); return <span key={i} style={{...titre(V ? 190 : 176, '#fff'), position: 'absolute', left: w / 2 + X - Math.sin(-z) * rr - 100, width: 200, textAlign: 'center', top: h / 2 + Y + Math.cos(z) * rr - 90, transform: `rotate(${-a}deg)`, opacity: cl(g * 2) * (1 - so), filter: g < 0.96 || so > 0 ? `blur(${(1 - g) * 14 + so * 16}px)` : undefined}}>{m}</span>;})}
    </AbsoluteFill></>;
};
const P8: React.FC = () => {   // le curseur tire le fil et s'arrête net sur « là » (17,2 s), puis tout s'enchaîne
  const {T, w, h, V} = useT(), N: [string, string, number, number][] = V ? [['Demande', 'reçue', -210, -430], ['Devis', 'préparé', 210, -170], ['Relance', 'programmée', -210, 90], ['Rendez-vous', 'dans l’agenda', 210, 350]] : [['Demande', 'reçue', -690, 40], ['Devis', 'préparé', -230, -230], ['Relance', 'programmée', 230, 190], ['Rendez-vous', 'dans l’agenda', 690, -90]];
  const k = cles(T, [[15.8, 0], [16.2, 0.85], [16.42, 1.0], [16.8, 1.95], [16.95, 2.05], [17.18, 3], [30, 3]]), pt = (u: number) => {const i = Math.min(2, Math.floor(u)), a = N[i], b = N[i + 1], t = doux(u - i); return V ? [mix(a[2], b[2], t), mix(a[3], b[3], u - i)] : [mix(a[2], b[2], u - i), mix(a[3], b[3], t)];};
  const ch = (u: number) => {let d = ''; for (let i = 0; i <= u * 40; i++) {const [x, y] = pt(Math.min(3, i / 40)); d += `${i ? 'L' : 'M'}${w / 2 + x} ${h / 2 + y}`;} return d;};
  const [cx, cy] = pt(k), z = 1 + 0.03 * lin(T, 15.6, 18.8), W = V ? 450 : 430, flux = lin(T, 17.5, 18.5) * 3.3, sort = geste(T, 18.5, 0.55), app = (i: number) => geste(T, 15.42 + i * 0.08, 0.6);
  return <AbsoluteFill style={{background: 'radial-gradient(90% 90% at 50% 40%,#23222E 0,#0D0D13 72%)', opacity: 1}}><AbsoluteFill style={{transform: `scale(${z * mix(1, 0.82, sort)})`}}>
    <svg width={w} height={h} style={{position: 'absolute', inset: 0}}><path d={ch(3)} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" /><path d={ch(k)} fill="none" stroke={VIOLET} strokeWidth="9" strokeLinecap="round" />
      {T > 17.55 && flux < 3 && (() => {const [x, y] = pt(flux); return <circle cx={w / 2 + x} cy={h / 2 + y} r="15" fill="#fff" />;})()}</svg>
    {N.map(([a, b, x, y], i) => {const on = k >= i - 0.03, p = on ? geste(T, [15.5, 16.42, 16.82, 17.18][i], 0.4) : 0, f = cl(1 - Math.abs(flux - i) * 3) * (T > 17.5 ? 1 : 0);
      return <div key={a} style={{position: 'absolute', left: w / 2 + x - W / 2, top: h / 2 + y - 88, width: W, height: 176, borderRadius: 34, background: on ? '#262339' : '#1E1E27', border: `3px solid ${on ? VIOLET : 'rgba(255,255,255,.14)'}`, boxShadow: `0 30px 60px rgba(0,0,0,.45), 0 0 ${70 * f}px rgba(120,104,255,${0.7 * f})`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', opacity: cl(app(i) * 2), transform: `translateY(${(1 - app(i)) * 60}px) scale(${1 + 0.05 * f})`}}>
        <span style={{width: 60, height: 60, borderRadius: 20, flex: 'none', background: on ? VIOLET : 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26" strokeDashoffset={26 * (1 - p)}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        <span><span style={{...titre(52, '#fff'), letterSpacing: '-.02em', display: 'block'}}>{a}</span><span style={{fontFamily: INTER, fontSize: 32, color: '#B9B7C6', display: 'block', marginTop: 9}}>{b}</span></span></div>;})}
    {T > 15.75 && T < 18.4 && <Curseur x={w / 2 + cx + 12} y={h / 2 + cy + (k > 2.9 ? 60 * geste(T, 17.5, 0.6) + 84 : 84)} clic={cl(1 - Math.abs(T - 17.22) / 0.09)} s={1.9} />}
    <div style={{position: 'absolute', left: 0, right: 0, top: V ? h / 2 + 510 : h - 130, textAlign: 'center', fontFamily: INTER, fontSize: 32, color: '#8E8C9B', opacity: app(3)}}>Exemple d'automatisation</div>
  </AbsoluteFill></AbsoluteFill>;
};
const P9: React.FC = () => {   // tablette et objets : une seule scène 3D ; le logiciel net est posé sur l'écran, les reflets calculés passent devant (mode écran)
  const {T, w, h, V} = useT(), i = cl(Math.round(T * 30 - 554), 1, 142), c = ((V ? COINS_V : COINS_H) as Record<string, number[][]>)[String(i + 554)];
  return <AbsoluteFill style={{clipPath: `circle(${geste(T, 18.5, 0.75) * Math.hypot(w, h) * 0.55}px at 50% 50%)`, isolation: 'isolate'}}>
    <Suite nom="tablette" i={i} n={142} />
    {c && <div style={{position: 'absolute', left: 0, top: 0, width: 1200, height: 800, transformOrigin: '0 0', transform: surCoins(1200, 800, c), mixBlendMode: 'screen', borderRadius: 34, overflow: 'hidden'}}><Logiciel T={T} t0={19.25} /><Photo src="sion.jpg" style={{opacity: doux(lin(T, 22.72, 23.05))}} /></div>}
  </AbsoluteFill>;
};

// ---------- scène 3 ----------
const VILLES: [string, string, number, string][] = [['Sion', 'sion.jpg', 24.08, '50% 50%'], ['Lausanne', 'lausanne.jpg', 25.29, '50% 50%'], ['Genève', 'geneve_sat.jpg', 25.78, '50% 50%'], ['Fribourg', 'fribourg.jpg', 26.27, '50% 50%'], ['Neuchâtel', 'neuchatel.jpg', 26.76, '50% 50%']];
const P1011: React.FC = () => {
  const {T, w, h, V} = useT(), o = geste(T, 23.1, 0.6), p = geste(T, 23.98, 0.62), cw = V ? 470 : 460, cha = V ? 340 : 300, rang = [0, -2, -1, 1, 2];
  return <AbsoluteFill style={{background: 'radial-gradient(80% 80% at 50% 40%,#fff 0,#EFEDF4 100%)'}}><AbsoluteFill style={{transform: `scale(${1 + 0.11 * lin(T, 23.14, 25.5)})`}}>
    {[1, 4, 2, 3, 0].map((i) => {const r = rang[i], c = i === 0, W = c ? mix(cw, w + 4, p) : cw, H = c ? mix(cha, h + 4, p) : cha, ang = r * 9 * o, px = r * (V ? 172 : 355) * o * (1 + (c ? 0 : p * 1.6)), py = (V ? 190 : 170) + Math.abs(r) * Math.abs(r) * 26 * o;
      return <div key={i} style={{position: 'absolute', left: w / 2 + px - W / 2, top: h / 2 + (c ? py * (1 - p) : py + p * 300) - H / 2, width: W, height: H, borderRadius: c ? mix(26, 0, p) : 26, overflow: 'hidden', transform: `rotate(${ang}deg)`, boxShadow: '0 40px 70px rgba(40,30,90,.28)', border: `${c ? mix(9, 0, p) : 9}px solid #fff`, boxSizing: 'border-box', opacity: c ? 1 : 1 - cl(p * 1.4)}}><Photo src={VILLES[i][1]} ox={VILLES[i][3]} z={1.04 + (c ? 0.06 * lin(T, 24, 25.3) : 0)} /></div>;})}
    <div style={{...titre(V ? 330 : 340), position: 'absolute', left: 0, right: 0, textAlign: 'center', top: V ? 400 : 110, opacity: 1 - accel(lin(T, 23.92, 24.14))}}><Mot T={T} t={23.15}>Où ?</Mot></div>
  </AbsoluteFill></AbsoluteFill>;
};
const Ville: React.FC<{T: number; i: number}> = ({T, i}) => {   // une ville par temps de musique ; passage = zoom qui traverse, sans coupe sèche
  const {V} = useT(), [nom, src, t0, ox] = VILLES[i], fin = VILLES[i + 1]?.[2] ?? 27.24, e = i ? geste(T, t0 - 0.13, 0.5) : 1, s = accel((T - fin + 0.14) / 0.2);
  if (T < t0 - 0.13 || T > fin + 0.16) return null;
  return <AbsoluteFill style={{opacity: i ? cl(e * 3) : 1}}>{i ? <Photo src={src} ox={ox} z={mix(1.5, 1.05, e) + 0.05 * (T - t0)} style={{filter: e < 0.95 ? `blur(${(1 - e) * 16}px)` : undefined}} /> : null}
    <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(10,8,30,.55) 0,rgba(10,8,30,.34) 50%,rgba(10,8,30,.5) 100%)', opacity: i ? 1 : doux(lin(T, 24.3, 24.6))}} />
    <Centre><div style={{...titre(V ? 212 : 330, '#fff'), textShadow: '0 10px 60px rgba(10,8,40,.45)', opacity: 1 - s, textAlign: 'center'}}>{i === 0 ? <><div style={{fontSize: V ? 74 : 84, letterSpacing: '-.02em', marginBottom: 14}}><Mot T={T} t={24.24}>Partout en Suisse romande</Mot></div><Mot T={T} t={24.42}>{nom}</Mot></> : <Mot T={T} t={t0 - 0.02}>{nom}</Mot>}</div></Centre></AbsoluteFill>;
};
const P12131: React.FC = () => {   // visio : la ville se range dans une fenêtre d'appel ; sur place : on passe la vraie porte face à Valère, le jour tombe
  const {T, w, h, V} = useT(), a = geste(T, 27.12, 0.6), b = geste(T, 28.62, 0.65), ww = mix(w, V ? 960 : 1240, a), hh = mix(h, V ? 720 : 690, a), por = geste(T, 28.95, 1.75), soir = doux(lin(T, 28.95, 30.3)), nuit = doux(lin(T, 30.42, 30.95)), z = mix(1.02, V ? 2.35 : 2.6, por) + 0.05 * lin(T, 30, 31);
  return <AbsoluteFill style={{background: '#EDEBF3'}}>
    <div style={{position: 'absolute', left: (w - ww) / 2, top: (h - hh) / 2 + (V ? 90 : 60) * a, width: ww, height: hh, borderRadius: 46 * a, overflow: 'hidden', boxShadow: '0 50px 90px rgba(40,30,90,.32)', transform: `scale(${(1 + 0.07 * lin(T, 27.4, 28.9)) * (1 - 0.25 * b)})`, opacity: 1 - cl(b * 1.6)}}><Photo src="neuchatel.jpg" z={1.07} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(10,8,30,.2),rgba(10,8,30,.5))'}} />
      <div style={{position: 'absolute', left: '50%', top: V ? 60 : 44, width: 1200, height: 800, transformOrigin: '0 0', transform: `scale(${mix(0.4, V ? 0.6 : 0.58, geste(T, 27.34, 0.6))}) translateX(-50%)`, borderRadius: 40, overflow: 'hidden', border: '5px solid rgba(255,255,255,.85)', opacity: cl(geste(T, 27.34, 0.6) * 2)}}><Logiciel T={Math.min(T, 28.5)} t0={27.6} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 38, display: 'flex', justifyContent: 'center', gap: 26, opacity: geste(T, 27.5, 0.5)}}>{['M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4', 'M3 7h11v10H3zM14 11l6-3v8l-6-3', 'M4 14c5-5 11-5 16 0l-3 3-3-2v-2h-4v2l-3 2z'].map((d, i) => <span key={i} style={{width: 92, height: 92, borderRadius: 46, background: i === 2 ? VIOLET : 'rgba(20,18,40,.62)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></span>)}</div></div>
    {T > 28.6 && <AbsoluteFill style={{clipPath: `circle(${b * Math.hypot(w, h) * 0.55}px at 50% 55%)`, overflow: 'hidden', background: '#111'}}><Photo src="porte.jpg" ox="50% 72%" z={z} style={{transformOrigin: V ? '49% 57%' : '49% 47%', filter: `brightness(${mix(1.02, 0.62, soir)}) saturate(${mix(1.05, 1.25, soir)})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#5A3AA8 0,#E0744A 58%,#2A1640 100%)', mixBlendMode: 'soft-light', opacity: soir}} /><AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(20,12,50,.5),rgba(20,12,50,.05) 50%,rgba(10,6,24,.55))', opacity: 0.5 + 0.5 * soir}} /></AbsoluteFill>}
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: V ? 330 : mix(46, 130, b), ...titre(V ? 236 : 210, b > 0.4 ? '#fff' : ENCRE), opacity: 1 - nuit}}>
      {T < 29 && <div style={{position: 'absolute', left: 0, right: 0, transform: `scale(${1 + 0.05 * lin(T, 27.4, 28.9)})`, transformOrigin: '50% 100%'}}><Mot T={T} t={27.26} out={28.62} style={{fontSize: '.62em', marginRight: '.18em'}}>En</Mot><Mot T={T} t={27.38} out={28.66} style={SER}>visio.</Mot></div>}
      {T > 28.7 && <div style={{position: 'absolute', left: 0, right: 0, textShadow: '0 10px 60px rgba(10,8,40,.6)'}}><Mot T={T} t={28.92} style={{fontSize: V ? '.86em' : undefined}}>Sur place.</Mot><div style={{fontSize: V ? 84 : 76, fontWeight: 600, letterSpacing: '-.02em', marginTop: 22}}><Mot T={T} t={29.42}>en Valais</Mot></div></div>}
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 45%,#1B1158 0,#0A0720 58%,#050409 100%)', opacity: nuit}} />
    {nuit > 0 && <><div style={{position: 'absolute', left: w / 2 - 13, top: h * (V ? 0.4 : 0.36) - 13, width: 26, height: 26, borderRadius: 13, background: '#fff', boxShadow: '0 0 40px rgba(150,138,255,.8)', opacity: nuit, transform: `scale(${1 + 0.18 * Math.sin((T - 30.6) * 6)})`}} /><div style={{...titre(V ? 230 : 230, '#fff'), position: 'absolute', left: 0, right: 0, textAlign: 'center', top: h * (V ? 0.44 : 0.45), transform: `scale(${0.96 + 0.09 * lin(T, 30.7, 32)})`}}><Mot T={T} t={30.7} out={31.86}>Et l’IA ?</Mot></div></>}
  </AbsoluteFill>;
};
const P1516: React.FC = () => {
  const {T, w, h, V} = useT(), q = 'Un assistant IA', c = Math.round(cl((T - 32.35) / 0.55) * q.length), b = geste(T, 31.98, 0.55), clic = cl(1 - Math.abs(T - 33.05) / 0.09), s = accel(lin(T, 33.2, 33.5)), l = V ? 800 : 780, bx = (w - l) / 2, y = h / 2 + (V ? 330 : 250);
  const rob = geste(T, 33.86, 0.7), lo = geste(T, 34.72, 0.62), cta = geste(T, 36.84, 0.6), fond = doux(lin(T, 34.6, 35.05)), S = V ? 200 : 230, t = mix(V ? 560 : 655, S * 0.94, lo), LE = LG.ELZAK * S * 0.96 + S * 0.1, dx = -(LE + S * 0.24) / 2 * lo, yl = -mix(0, V ? 130 : 105, cta);
  const px = mix(w * 0.8, bx + l - 60, geste(T, 32.5, 0.6)), py = mix(h * 0.95, y + 62, geste(T, 32.5, 0.6));
  return <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 45%,#1B1158 0,#0A0720 58%,#050409 100%)'}}>
    {T > 32.9 && T < 35.2 && <Suite nom="robot" i={T * 30 - 986} n={67} style={{opacity: doux(lin(T, 32.95, 33.2)) * (1 - lin(T, 34.7, 34.82))}} />}
    <AbsoluteFill style={{background: '#0B0918', opacity: fond}} />
    {T < 33.2 && <div style={{position: 'absolute', left: w / 2 - 13, top: h * (V ? 0.4 : 0.36) - 13, width: 26, height: 26, borderRadius: 13, background: '#fff', boxShadow: '0 0 40px rgba(150,138,255,.8)', transform: `scale(${1 + 0.18 * Math.sin((T - 30.6) * 6) + 1.2 * clic})`}} />}
    {T < 33.55 && <><div style={{position: 'absolute', left: bx, top: y + (1 - b) * 90 + s * 90, width: l, height: 124, borderRadius: 40, background: 'rgba(30,24,70,.92)', border: '1.5px solid rgba(170,158,255,.45)', opacity: b * (1 - s), display: 'flex', alignItems: 'center', padding: '0 20px 0 42px', boxSizing: 'border-box', fontFamily: INTER, fontWeight: 500, fontSize: 48, color: '#fff'}}>{q.slice(0, c)}<span style={{width: 3, height: 50, background: LAV, marginLeft: 5}} /><span style={{marginLeft: 'auto', width: 84, height: 84, borderRadius: 28, background: VIOLET, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.14 * clic})`}}><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V5M5 12l7-7 7 7" /></svg></span></div>{T > 32.45 && <div style={{opacity: 1 - s}}><Curseur x={px} y={py} clic={clic} /></div>}</>}
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%,rgba(122,104,255,${0.75 * cl(lin(T, 34.7, 34.88)) * (1 - doux(lin(T, 34.9, 36.6)))}) 0,rgba(70,48,220,${0.4 * cl(lin(T, 34.7, 34.88)) * (1 - doux(lin(T, 34.9, 36.6)))}) ${12 + 34 * geste(T, 34.7, 1.4)}%,transparent ${24 + 60 * geste(T, 34.7, 1.4)}%)`}} />
    <AbsoluteFill style={{transform: `scale(${1 + 0.05 * lin(T, 34.2, 34.75) - 0.05 * geste(T, 34.75, 0.6) + 0.035 * lin(T, 35, 38.7)})`}}>
    {rob > 0 && <><Tuile taille={t} style={{position: 'absolute', left: w / 2 + dx - t / 2 - (lo > 0 ? 0 : 0), top: h / 2 + yl - t / 2, opacity: lin(T, 34.68, 34.76), boxShadow: `0 40px 90px rgba(91,75,240,${0.35 * (1 - fond)})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: h / 2 + (V ? 380 : 400), textAlign: 'center', fontFamily: INTER, fontSize: 36, fontWeight: 500, color: '#C9C4EA', opacity: rob * (1 - cl(lo * 2))}}>Super Agent · prototype de démonstration</div>
      <div style={{position: 'absolute', left: w / 2 + dx + t / 2 + S * 0.24, top: h / 2 + yl - S * 0.55, height: S * 1.1, width: LE * 1.05, overflow: 'hidden', opacity: cl(lo * 3)}}><div style={{...titre(S * 0.96, '#fff'), letterSpacing: '.0em', lineHeight: `${S * 1.1}px`, transform: `translateX(${(1 - lo) * -100}%)`}}>ELZAK</div></div></>}
    {cta > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: h / 2 + (V ? 60 : 70), textAlign: 'center', opacity: cl(cta * 2), transform: `translateY(${(1 - cta) * 50}px)`}}><div style={{...titre(V ? 92 : 96, '#fff'), letterSpacing: '-.025em'}}>Commente <span style={{color: '#A89EFF'}}>DEVIS</span></div><div style={{fontFamily: INTER, fontWeight: 500, fontSize: 46, color: '#C9C4EA', marginTop: 30}}>elzak.ch</div></div>}</AbsoluteFill>
  </AbsoluteFill>;
};

export const FilmMuet: React.FC = () => {
  const {T} = useT(), v = (a: number, b: number) => T >= a && T < b;
  return <AbsoluteFill style={{background: NUIT, overflow: 'hidden'}}><Polices />
    {v(-1, 1.3) && <P1 />}{v(6.55, 11.8) && <P56 />}{v(1.3, 6.9) && <div style={{display: 'contents'}}><P234f /></div>}
    {v(15.05, 19.3) && <P8 />}{v(11.12, 15.76) && <P7 />}{v(18.5, 23.14) && <P9 />}
    {v(23.14, 25.5) && <P1011 />}{v(24.12, 27.2) && [0, 1, 2, 3, 4].map((i) => <Ville key={i} T={T} i={i} />)}{v(24.4, 27.1) && <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: INTER, fontSize: 22, color: 'rgba(255,255,255,.8)'}}>Contient des données Copernicus Sentinel modifiées 2025</div>}{v(27.2, 32.0) && <P12131 />}{v(32.0, 40) && <P1516 />}
  </AbsoluteFill>;
};
/** fin de la scène 1 : le fond clair de la nuit qui se range laisse voir la scène 2 déjà en mouvement */
const P234f: React.FC = () => {const {T} = useT(); return T < 6.55 ? <P234 /> : <AbsoluteFill style={{mixBlendMode: 'multiply'}}><P234 /></AbsoluteFill>;};
export const Film: React.FC = () => <><FilmMuet /><Audio src={staticFile(D + 'son-v2/mix_v2_prive.wav')} /></>;

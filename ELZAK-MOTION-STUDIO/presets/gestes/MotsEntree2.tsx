// VARIANTE (pub-gestes, 18.12.2026) : prop `tenue` = la ligne reste lisible plus longtemps ; pendant la tenue la dérive
// continue à 25 % de sa vitesse (la caméra ne s'arrête jamais), les mots gardent leur rythme mesuré. `sansSortie` = pas de sortie.
// GESTE « mots qui entrent » — relevé image par image sur la réf. drillup (18.12.2026, 30 i/s) :
// • un mot toutes les 0,066 s (2 images) ; • entrée : opacité 0→1 en 0,067 s, italique −14° → droit en 0,2 s, échelle 0,92 → 1,
//   +6 px → 0 ; • couleur accent → encre entre +0,13 et +0,40 s ; • espaces entre mots d'abord larges (+0,35 em) qui se
//   resserrent en 0,5 s ; • ligne entière qui dérive selon LIGNE_DRILLUP_X puis sort à droite avec flou de vitesse ;
// • petits traits courbes d'accent qui se dessinent puis disparaissent autour des premiers mots (0,07–0,4 s).
import React from 'react';
import {LIGNE_DRILLUP_X, lireCourbe} from '../courbes-mesurees';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const melange = (a: string, b: string, k: number) => {
  const q = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const A = q(a), B = q(b);
  return `rgb(${A.map((v, i) => Math.round(L(v, B[i], cl(k)))).join(',')})`;
};

export const MotsEntree2: React.FC<{
  mots: string[]; t: number; largeur: number; x0: number; y: number; px: number; police: string;
  accent: string; encre: string; poids?: number; idFlou: string; tenue?: number; sansSortie?: boolean; sansTraits?: boolean;
}> = ({sansTraits = false, mots, t, largeur, x0, y, px, police, accent, encre, poids = 500, idFlou, tenue = 0, sansSortie = false}) => {
  if (t < 0) return null;
  const A = 0.5;
  const tt = (u: number) => (u < A ? u : u < A + tenue ? A + (u - A) * 0.25 : A + tenue * 0.25 + (u - A - tenue));
  // sans sortie : la ligne ralentit en douceur et continue de glisser lentement (jamais d'arrêt net)
  const derive = (u: number) => sansSortie
    ? lireCourbe(LIGNE_DRILLUP_X, Math.min(u, A)) * largeur + (u > A ? 4.5 * 30 * 0.9 * (1 - Math.exp(-(u - A) / 0.9)) * (largeur / 1080) : 0)
    : lireCourbe(LIGNE_DRILLUP_X, tt(u)) * largeur;
  const dx = derive(t);
  const dxAv = derive(t - 1 / 60);
  const v = Math.max(0, dx - dxAv);                 // px par 1/60 s
  const flou = v > 3 ? Math.min(28, v * 0.5) : 0;   // obturateur 180°
  const sortie = sansSortie ? 0 : cl((tt(t) - 0.95) / 0.12);             // la réf. disparaît vers 1,0–1,1 s
  return (
    <div style={{position: 'absolute', left: x0 + dx, top: y, opacity: 1 - sortie, filter: flou ? `url(#${idFlou})` : 'none', whiteSpace: 'nowrap'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id={idFlou} x="-30%" y="-50%" width="160%" height="200%">
        <feGaussianBlur stdDeviation={`${flou.toFixed(2)} 0`} /></filter></svg>
      {/* traits courbes d'accent */}
      {!sansTraits && [0, 1, 2].map((k) => {
        const a = 0.07 + k * 0.05, d = cl((t - a) / 0.14), f = 1 - cl((t - a - 0.2) / 0.15);
        if (d <= 0 || f <= 0) return null;
        const pos = [[-0.3, 0.95], [1.3, -0.25], [0.4, 1.05]][k];
        return <svg key={k} width={px * 1.4} height={px * 0.6} style={{position: 'absolute', left: pos[0] * px * 2, top: pos[1] * px, opacity: f, overflow: 'visible'}}>
          <path d={k === 1 ? `M0 ${px * 0.1} Q ${px * 0.7} ${-px * 0.05} ${px * 1.3} ${px * 0.2}` : `M${px * 0.1} ${px * 0.05} Q ${px * 0.2} ${px * 0.4} ${px * 1.1} ${px * 0.35}`}
            stroke={accent} strokeWidth={px * 0.06} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - eo(d)} />
        </svg>;
      })}
      {mots.map((m, i) => {
        const ti = t - i * 0.066;
        if (ti < 0) return <span key={i} />;
        const o = cl(ti / 0.067);
        const k = eo(cl(ti / 0.2));
        const c = eio(cl((ti - 0.13) / 0.27));
        const gap = L(0.35, 0, eio(cl(ti / 0.5)));
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: police, fontWeight: poids, fontSize: px, letterSpacing: '-0.025em',
            color: melange(accent, encre, c), opacity: o, marginRight: `${0.26 + gap}em`,
            transform: `translateY(${L(6, 0, k)}px) skewX(${L(-14, 0, k)}deg) scale(${L(0.92, 1, k)})`, transformOrigin: 'left bottom'}}>{m}</span>
        );
      })}
    </div>
  );
};

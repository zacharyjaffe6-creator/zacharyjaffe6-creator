// PUB « gestes mesurés » (18.12.2026) — 12,5 s, 1080x1920, 60 i/s. Première pub entière faite UNIQUEMENT avec les gestes
// mesurés et validés par Zachary : « mots qui entrent » (drillup) et « caméra qui glisse sur des pilules » (arpit).
// Textes vérifiés sur elzak.ch le 18.12.2026 (relance des devis, recopier une commande, planning, e-mails, sur mesure, Sion).
// Pas de voix, pas de musique (ajoutée par Zachary dans Instagram). Bruitages : 4 sons ElevenLabs déjà payés.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {PANO_ARPIT_PROPRE as PANO, DERIVE_APRES_COUPE, LIGNE_DRILLUP_X, lireCourbe} from '../../presets/courbes-mesurees';
import {MotsEntree2} from '../../presets/gestes/MotsEntree2';

export const FILM = {w: 1080, h: 1920, fps: 60, duree: 12.5};
const FPS = 60;
const I = 'Inter ELZAK', H = 'Hanken ELZAK';
const V = '#5B4BF0', ACC = '#7B6CF6', ENCRE = '#111114';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- temps (s) ----------------
export const T = {
  p1: 0.10,      // « Tu fais tout à la main… »
  r1: 1.62,      // rangée des tâches
  p2: 3.45,      // « On l'automatise. »
  r2: 4.85,      // rangée des services (= test pilules validé)
  p3: 8.20,      // « Sur mesure, à Sion. »
  fin: 9.75,     // « Commente » ; « DEVIS » à fin + 0,10
};

// ---------------- pilules ----------------
type Pil = {txt: string; recherche?: boolean};
const Loupe: React.FC<{c: string; s: number}> = ({c, s}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke={c} strokeWidth="2.6" />
    <path d="M15.5 15.5L21 21" stroke={c} strokeWidth="2.8" strokeLinecap="round" /></svg>
);
const Pilule: React.FC<{p: Pil; t: number; tFrappe: number}> = ({p, t, tFrappe}) => {
  const h = 230;
  const ombre = '0 34px 80px rgba(60,48,160,.22), 0 8px 18px rgba(60,48,160,.10)';
  if (p.recherche) {
    const n = Math.round(cl((t - tFrappe) * 22, 0, p.txt.length));
    const curseur = Math.floor(t * 2.2) % 2 === 0 || (n > 0 && n < p.txt.length);
    return (
      <div style={{height: h, borderRadius: h / 2, padding: '0 22px 0 60px', display: 'flex', alignItems: 'center', gap: 40,
        background: '#FFFFFF', boxShadow: `${ombre}, inset 0 0 0 4px rgba(91,75,240,.55)`}}>
        <div style={{fontFamily: I, fontWeight: 500, fontSize: 100, letterSpacing: '-0.035em', color: ENCRE, whiteSpace: 'nowrap', minWidth: 680}}>
          {p.txt.slice(0, n)}<span style={{opacity: curseur ? 1 : 0, fontWeight: 300, color: V}}>|</span>
        </div>
        <div style={{width: 186, height: 186, borderRadius: 93, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'inset 0 2px 0 rgba(255,255,255,.18)'}}><Loupe c="#A69CFF" s={92} /></div>
      </div>
    );
  }
  return (
    <div style={{height: h, borderRadius: h / 2, padding: '0 92px', display: 'flex', alignItems: 'center', position: 'relative',
      background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F3F8 55%, #E7E5F0 100%)',
      boxShadow: `${ombre}, inset 0 3px 0 #FFFFFF, inset 0 -4px 10px rgba(91,75,240,.10), inset 0 0 0 2px rgba(255,255,255,.9)`}}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 12, height: 64, borderRadius: 50,
        background: 'linear-gradient(180deg, rgba(255,255,255,.95), rgba(255,255,255,0))'}} />
      <div style={{fontFamily: I, fontWeight: 500, fontSize: 120, letterSpacing: '-0.035em', color: ENCRE, whiteSpace: 'nowrap', position: 'relative'}}>{p.txt}</div>
    </div>
  );
};

// Rangée de pilules + caméra mesurée (somme de panoramiques qui se chevauchent).
type Rangee = {pil: Pil[]; ecart: number; pans: number[]; recul?: number; sortie?: number; tFrappe?: number; fondu: [number, number]};
const R1: Rangee = {pil: [{txt: 'Relances'}, {txt: 'Commandes'}, {txt: 'Planning'}, {txt: 'E-mails'}], ecart: 1060,
  pans: [0.0, 0.52, 1.04], sortie: 1.52, fondu: [1.66, 1.92]};
const R2: Rangee = {pil: [{txt: 'Site web'}, {txt: 'CRM'}, {txt: 'Automatisation', recherche: true}, {txt: 'Agent IA'}], ecart: 1060,
  pans: [0.5, 1.15, 2.2], recul: 2.78, tFrappe: 1.27, fondu: [3.28, 3.52]};

const camX = (r: Rangee, t: number) => {
  let x = 0.22 * r.ecart * lireCourbe(DERIVE_APRES_COUPE, t);
  for (const p of r.pans) x += r.ecart * lireCourbe(PANO, t - p);
  if (r.recul !== undefined) x -= 0.8 * r.ecart * lireCourbe(PANO, (t - r.recul) * 1.35);
  if (r.sortie !== undefined) x += 1.5 * r.ecart * lireCourbe(PANO, (t - r.sortie) * 1.2);   // la rangée file hors champ
  return x;
};
const camS = (r: Rangee, t: number) => (r.recul !== undefined ? L(1, 0.52, lireCourbe(PANO, (t - r.recul) * 1.35)) : 1);
const posPil = (r: Rangee, i: number) => (i === 0 ? 0.22 * r.ecart * 0.55 : 0.22 * r.ecart + r.ecart * (i - 1 + 0.8));

const RangeePilules: React.FC<{r: Rangee; t: number; id: string}> = ({r, t, id}) => {
  if (t < -0.05 || t > r.fondu[1] + 0.02) return null;
  const x = camX(r, t), s = camS(r, t);
  const v = Math.abs((x - camX(r, t - 1 / FPS)) * s);
  const flou = Math.min(40, (v * 0.5) / 2.2);
  const vs = Math.abs(s - camS(r, t - 1 / FPS)) * 1080;
  const flouS = Math.min(14, vs * 0.6);
  const op = cl((t + 0.05) / 0.1) * (1 - cl((t - r.fondu[0]) / (r.fondu[1] - r.fondu[0])));
  return (
    <AbsoluteFill style={{opacity: op}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${flou.toFixed(2)} ${(flouS * 0.4).toFixed(2)}`} /></filter>
      </svg>
      {/* rangée de fond floue (profondeur, parallaxe 0,5) */}
      <div style={{position: 'absolute', left: 540, top: 600, transform: `translateX(${-x * 0.5 * s}px) scale(${0.5 * s + 0.1})`, transformOrigin: '0 0',
        filter: 'blur(14px)', opacity: 0.22}}>
        {r.pil.map((p, i) => (
          <div key={i} style={{position: 'absolute', left: posPil(r, i) * 1.05 + 300, top: 0, transform: 'translate(-50%,-50%)'}}><Pilule p={{txt: p.txt}} t={t} tFrappe={99} /></div>
        ))}
      </div>
      <AbsoluteFill style={{filter: flou > 0.6 || flouS > 0.6 ? `url(#${id})` : 'none'}}>
        <div style={{position: 'absolute', left: 540, top: 960, transform: `scale(${s}) translateX(${-x}px)`, transformOrigin: '0 0'}}>
          {r.pil.map((p, i) => (
            <div key={i} style={{position: 'absolute', left: posPil(r, i), top: 0, transform: 'translate(-50%,-50%)'}}><Pilule p={p} t={t} tFrappe={r.tFrappe ?? 99} /></div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- fin ----------------
// même glissement que « Commente » (MotsEntree2 sansSortie) pour que le bloc reste aligné
const deriveFin = (u: number) => lireCourbe(LIGNE_DRILLUP_X, Math.min(Math.max(u, 0), 0.5)) * 1080 + (u > 0.5 ? 135 * 0.9 * (1 - Math.exp(-(u - 0.5) / 0.9)) : 0);
const Fin: React.FC<{t: number}> = ({t}) => {
  if (t < 0) return null;
  const info = cl((t - 0.55) / 0.35);
  const ki = 1 - Math.pow(1 - info, 3);
  return (
    <>
      <MotsEntree2 mots={['Commente']} t={t} largeur={1080} x0={40} y={700} px={140} police={H} poids={700}
        accent={ACC} encre={ENCRE} idFlou="ff1" sansTraits sansSortie />
      <MotsEntree2 mots={['DEVIS']} t={t - 0.1} largeur={1080} x0={32} y={860} px={270} police={H} poids={800}
        accent={ACC} encre={V} idFlou="ff2" sansSortie />
      <div style={{position: 'absolute', left: 52 + deriveFin(t), top: 1230, opacity: info, transform: `translateY(${L(18, 0, ki)}px)`,
        fontFamily: I, fontWeight: 500, fontSize: 66, color: ENCRE, letterSpacing: '-0.02em', lineHeight: 1.35}}>
        elzak.ch<br /><span style={{color: '#6B6A73'}}>Sion, Valais</span>
      </div>
    </>
  );
};

const Film: React.FC<{son: boolean}> = ({son}) => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    Promise.all([new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'})]
      .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => { setPret(true); continueRender(poignee); });
  }, [poignee]);
  const t = useCurrentFrame() / FPS;
  if (!pret) return <AbsoluteFill style={{background: '#F2F1F6'}} />;
  // lumière violette du fond : dérive lente continue + parallaxe des rangées (profondeur)
  const par = t > T.r2 - 0.1 && t < T.p3 + 0.3 ? camX(R2, t - T.r2) * 0.12 : t > T.r1 - 0.1 && t < T.p2 + 0.3 ? camX(R1, t - T.r1) * 0.12 : 0;
  const lx = -300 + t * 34 - par;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F3F2F7 0%, #ECEAF5 45%, #D9D4F7 78%, #C9C2F5 100%)', overflow: 'hidden'}}>
      {son && <Audio src={staticFile('pub-gestes/mix.wav')} />}
      <div style={{position: 'absolute', left: lx, top: 1180, width: 1700, height: 1000, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(91,75,240,.24), rgba(91,75,240,0))'}} />
      <div style={{position: 'absolute', left: 900 - t * 22, top: -260, width: 1200, height: 800, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(140,128,255,.14), rgba(140,128,255,0))'}} />

      {/* phrases sur 2 lignes (texte grand) : la 2e ligne suit le rythme mesuré (un mot toutes les 0,066 s) */}
      <MotsEntree2 mots={['Tu', 'fais', 'tout']} t={t - T.p1} largeur={1080} x0={110} y={790} px={140}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm1" tenue={0.75} />
      <MotsEntree2 mots={['à', 'la', 'main…']} t={t - T.p1 - 0.2} largeur={1080} x0={110} y={960} px={140}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm1b" sansTraits tenue={0.55} />
      <RangeePilules r={R1} t={t - T.r1} id="fr1" />
      <MotsEntree2 mots={['On']} t={t - T.p2} largeur={1080} x0={90} y={790} px={124}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm2" tenue={0.55} />
      <MotsEntree2 mots={["l'automatise."]} t={t - T.p2 - 0.066} largeur={1080} x0={90} y={950} px={124}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm2b" sansTraits tenue={0.5} />
      <RangeePilules r={R2} t={t - T.r2} id="fr2" />
      <MotsEntree2 mots={['Sur', 'mesure,']} t={t - T.p3} largeur={1080} x0={110} y={790} px={140}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm3" tenue={0.6} />
      <MotsEntree2 mots={['à', 'Sion.']} t={t - T.p3 - 0.132} largeur={1080} x0={110} y={960} px={140}
        police={I} accent={ACC} encre={ENCRE} idFlou="fm3b" sansTraits tenue={0.47} />
      <Fin t={t - T.fin} />
      {/* grain léger fixe */}
      <AbsoluteFill style={{opacity: 0.035, backgroundImage: 'radial-gradient(rgba(0,0,0,.9) 0.6px, transparent 0.7px)', backgroundSize: '3px 3px'}} />
    </AbsoluteFill>
  );
};
export const FilmPubGestes: React.FC = () => <Film son />;
export const FilmPubGestesMuet: React.FC = () => <Film son={false} />;

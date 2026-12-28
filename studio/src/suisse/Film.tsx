import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {P, L, clamp, OUT, INOUT} from '../elzak2/fx';

/** « Le travail bien fait » : plans 3D Blender (rendus en PNG) + textes + voix Anna P + musique et effets ElevenLabs. */
export const FPS = 30;
const VO = 0.4; // la voix démarre à 0,4 s
export const DUREE = 25.0;
export const TOTAL = Math.round(DUREE * FPS);

const ROUGE = '#DA291C';
const ENCRE = '#141012';
const D = "'Hanken Grotesk', sans-serif";
const S = "'Inter', sans-serif";

type Plan = {nom: string; debut: number; n: number; fond: 'rouge' | 'creme'; texte: string[]; tTexte: number; petit?: string};

// Débuts en secondes (calés sur les mots d'Anna P + 0,4 s) ; n = nombre d'images rendues par Blender.
const PLANS: Plan[] = [
  {nom: 'alpes', debut: 0.0, n: 90, fond: 'rouge', texte: ['Le travail', 'bien fait.'], tTexte: 1.2},
  {nom: 'vigne', debut: 3.0, n: 75, fond: 'rouge', texte: ['Chaque cep.'], tTexte: 4.0, petit: 'Le vigneron valaisan'},
  {nom: 'rouages', debut: 5.5, n: 60, fond: 'rouge', texte: ['Chaque', 'rouage.'], tTexte: 5.9, petit: "L'horloger"},
  {nom: 'croix', debut: 7.5, n: 63, fond: 'creme', texte: ['Chaque ligne', 'de code.'], tTexte: 7.9, petit: 'Nous'},
  {nom: 'sion', debut: 9.6, n: 120, fond: 'rouge', texte: ['Conçu', 'à Sion.'], tTexte: 10.0, petit: 'Pour les entreprises de Suisse romande'},
  {nom: 'bulle', debut: 13.6, n: 108, fond: 'creme', texte: ['Celui qui écoute', 'construit.'], tTexte: 13.8, petit: 'Votre besoin'},
  {nom: 'coffre', debut: 17.2, n: 96, fond: 'rouge', texte: ['Le code et les données', 'vous appartiennent.'], tTexte: 17.6, petit: 'À la fin'},
];
const T_FIN = 20.4;

const Croix: React.FC<{size: number; fond?: string; croix?: string}> = ({size, fond = ROUGE, croix = '#fff'}) => (
  <div style={{width: size, height: size, background: fond, borderRadius: size * 0.12, position: 'relative', flexShrink: 0}}>
    <div style={{position: 'absolute', left: '40%', top: '19%', width: '20%', height: '62%', background: croix}} />
    <div style={{position: 'absolute', left: '19%', top: '40%', width: '62%', height: '20%', background: croix}} />
  </div>
);

/** Image de la séquence Blender correspondant au temps local. */
const Sequence3D: React.FC<{p: Plan; t: number; res: number}> = ({p, t, res}) => {
  const i = Math.min(p.n, Math.max(1, Math.floor((t - p.debut) * FPS) + 1));
  return <Img src={staticFile(`suisse/rendu/${res}/${p.nom}/${String(i).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
};

const Legende: React.FC<{p: Plan; t: number}> = ({p, t}) => {
  const lt = t - p.tTexte;
  const sombre = p.fond === 'creme';
  const fg = sombre ? ENCRE : '#FFFFFF';
  const ombre = sombre ? 'none' : '0 6px 40px rgba(60,0,0,0.35)';
  const pe = P(lt * FPS, 0, 12, OUT);
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top: 250, display: 'flex', flexDirection: 'column', gap: 22}}>
      {p.petit && (
        <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: pe, transform: `translateY(${(1 - pe) * 16}px)`}}>
          <Croix size={34} fond={sombre ? ROUGE : '#fff'} croix={sombre ? '#fff' : ROUGE} />
          <div style={{fontFamily: S, fontWeight: 600, fontSize: 32, letterSpacing: '0.14em', textTransform: 'uppercase', color: fg, textShadow: ombre}}>{p.petit}</div>
        </div>
      )}
      {p.texte.map((ligne, k) => {
        const q = P(lt * FPS, 4 + k * 6, 14, OUT);
        return (
          <div key={k} style={{overflow: 'hidden', paddingBottom: 8}}>
            <div style={{fontFamily: D, fontWeight: 800, fontSize: ligne.length > 16 ? 86 : 112, lineHeight: 1.0, letterSpacing: '-0.04em', color: k === p.texte.length - 1 && !sombre ? '#fff' : fg, transform: `translateY(${(1 - q) * 110}%)`, textShadow: ombre}}>
              {ligne}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Fin: React.FC<{t: number}> = ({t}) => {
  const lt = t - T_FIN;
  const p1 = P(lt * FPS, 0, 16, OUT);
  const p2 = P(lt * FPS, 8, 16, OUT);
  const p3 = P(lt * FPS, 18, 16, OUT);
  const p4 = P(lt * FPS, 28, 16, OUT);
  return (
    <AbsoluteFill style={{background: ROUGE, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.18), rgba(0,0,0,0) 55%)'}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'translateY(-60px)'}}>
        <div style={{width: 300, height: 300, borderRadius: 72, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 80px rgba(80,0,0,0.35)', transform: `scale(${L(0.6, 1, p1)})`, opacity: p1}}>
          <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 210, height: 210}} />
        </div>
        <div style={{marginTop: 64, fontFamily: D, fontWeight: 700, fontSize: 190, letterSpacing: `${L(0.25, 0.06, p2)}em`, color: '#fff', lineHeight: 1, opacity: p2}}>ELZAK</div>
        <div style={{marginTop: 34, fontFamily: S, fontWeight: 600, fontSize: 40, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#fff', opacity: p3, transform: `translateY(${(1 - p3) * 20}px)`}}>Studio numérique à Sion</div>
        <div style={{marginTop: 60, padding: '22px 52px', borderRadius: 999, background: '#fff', color: ROUGE, fontFamily: S, fontWeight: 700, fontSize: 48, opacity: p4, transform: `translateY(${(1 - p4) * 20}px)`}}>elzak.ch</div>
      </div>
    </AbsoluteFill>
  );
};

const SFX: [string, number, number][] = [
  // [fichier, temps (s), volume]
  ['sfx_whoosh', 2.85, 0.35], ['sfx_whoosh', 5.35, 0.3], ['sfx_whoosh', 7.35, 0.3], ['sfx_whoosh', 9.45, 0.3],
  ['sfx_whoosh', 13.45, 0.3], ['sfx_whoosh', 17.05, 0.3], ['sfx_whoosh', 20.25, 0.35],
  ['sfx_rouages', 5.5, 0.45], ['sfx_briques', 7.6, 0.45], ['sfx_epingle', 10.6, 0.7],
  ['sfx_bulle', 13.7, 0.45], ['sfx_coffre', 17.2, 0.55], ['sfx_cle', 18.9, 0.5], ['sfx_logo', 20.4, 0.6],
];

export const SuisseFilm: React.FC<{res?: number}> = ({res = 50}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = PLANS.reduce((acc, p, k) => (t >= p.debut ? k : acc), 0);
  const p = PLANS[i];
  // petite transition : le nouveau plan arrive avec un léger zoom et un flash
  const lt = t - p.debut;
  const z = L(1.06, 1, P(lt * FPS, 0, 10, OUT));
  const flash = i > 0 ? Math.max(0, 1 - lt * 7) * 0.5 : 0;
  const sortie = P((t - (DUREE - 0.5)) * FPS, 0, 15, INOUT);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < T_FIN ? (
        <AbsoluteFill style={{transform: `scale(${z})`}}>
          <Sequence3D p={p} t={t} res={res} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 40%)', opacity: p.fond === 'rouge' ? 1 : 0}} />
          <Legende key={i} p={p} t={t} />
        </AbsoluteFill>
      ) : (
        <Fin t={t} />
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <AbsoluteFill style={{background: '#000', opacity: sortie}} />
      <Sequence from={Math.round(VO * FPS)}>
        <Audio src={staticFile('suisse/voix_anna.wav')} volume={1} />
      </Sequence>
      <Audio src={staticFile('suisse/musique.mp3')} volume={(fr) => 0.2 * clamp((TOTAL - fr) / 20)} />
      {SFX.map(([n, s, v], k) => (
        <Sequence key={k} from={Math.round(s * FPS)}>
          <Audio src={staticFile(`suisse/${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

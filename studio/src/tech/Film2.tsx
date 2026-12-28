// ELZAK · « Encore ce tableur » — V2 « plus fou » : mêmes scènes et même calage que la V1 (Film.tsx, conservé),
// avec caméra vivante calée sur le tempo, glitchs sur les coups forts, profondeur 3D, HUD tech et transitions.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, L, clamp, OUT, INOUT} from '../elzak2/fx';
import {T, p, entre, VIOLET, BLEU, SANS, PW, PH, Tableur, MAILS, Notif, Fiche, FondClair, Mot, Lettres, Icone, ICONES, FPS, TOTAL} from './Film';

const MONO = '"DejaVu Sans Mono", ui-monospace, monospace';
const IN2: readonly number[] = [0.7, 0, 0.84, 0];

// ---------------------------------------------------------------- rythme
// Temps de la musique (analyse de l'enregistrement Instagram) : ≈103 BPM, premier temps à 2,42 s.
const BEAT0 = 2.42;
const BEAT = 60 / 103.36;
const COUPS = [2.5, 10.0, 16.5, 25.0];
/** 1 juste après un temps, décroît vite */
const pulsation = (sec: number) => {
  if (sec < BEAT0) return 0;
  const ph = ((sec - BEAT0) % BEAT) / BEAT;
  return Math.exp(-ph * 9);
};
const coupFort = (sec: number) => COUPS.reduce((m, c) => (sec >= c && sec < c + 0.6 ? Math.max(m, Math.exp(-(sec - c) * 7)) : m), 0);

/** caméra : poussée lente + battement sur le tempo + secousse sur les coups forts */
const Camera: React.FC<{children: React.ReactNode; pousse?: number; force?: number; rot?: number}> = ({children, pousse = 0.04, force = 1, rot = 0}) => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const b = pulsation(sec) * 0.018 * force;
  const c = coupFort(sec);
  const sx = (random(`sx${f}`) - 0.5) * 38 * c * force;
  const sy = (random(`sy${f}`) - 0.5) * 38 * c * force;
  const s = 1 + pousse * ((sec % 6) / 6) * 0 + b + c * 0.06 * force;
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${s}) rotate(${rot + (random(`r${f}`) - 0.5) * 1.2 * c}deg)`}}>{children}</AbsoluteFill>
  );
};

/** glitch : tranches horizontales décalées + séparation RVB pendant quelques images */
const Glitch: React.FC<{children: React.ReactNode; actif: number; graine: string}> = ({children, actif, graine}) => {
  const f = useCurrentFrame();
  if (actif < 0.05) return <>{children}</>;
  const n = 7;
  return (
    <AbsoluteFill>
      {children}
      {Array.from({length: n}).map((_, i) => {
        const y0 = random(`${graine}y${i}${Math.floor(f / 2)}`) * 100;
        const h = 2 + random(`${graine}h${i}${Math.floor(f / 2)}`) * 9;
        const dx = (random(`${graine}x${i}${f}`) - 0.5) * 140 * actif;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${y0}% 0 ${Math.max(0, 100 - y0 - h)}% 0)`, transform: `translateX(${dx}px)`, filter: i % 2 ? 'hue-rotate(160deg) saturate(3)' : 'saturate(2.2)'}}>
            {children}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(255,0,80,${0.12 * actif}), transparent 30%, transparent 70%, rgba(0,200,255,${0.12 * actif}))`, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** glitch « en ligne » : tremblement + séparation rouge/cyan, sans sortir l'élément de sa place */
const GlitchEl: React.FC<{children: React.ReactNode; actif: number; inline?: boolean}> = ({children, actif, inline}) => {
  const f = useCurrentFrame();
  const a = actif > 0.05 ? actif : 0;
  const dx = (random(`gx${f}`) - 0.5) * 40 * a;
  const sk = (random(`gs${f}`) - 0.5) * 20 * a;
  const o = 10 * a;
  return (
    <span style={{display: inline ? 'inline-block' : 'block', transform: `translateX(${dx}px) skewX(${sk}deg)`,
      filter: a ? `drop-shadow(${o}px 0 0 rgba(255,0,80,.75)) drop-shadow(${-o}px 0 0 rgba(0,210,255,.75))` : undefined}}>{children}</span>
  );
};

/** texte qui se « décode » : caractères aléatoires puis lettres justes */
const Decode: React.FC<{t: number; txt: string; d?: number; style?: React.CSSProperties}> = ({t, txt, d = 0.5, style}) => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const set = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>{}';
  if (sec < t) return <span style={{...style, opacity: 0}}>{txt}</span>;
  return (
    <span style={style}>
      {txt.split('').map((c, i) => {
        const fin = t + (d * i) / txt.length + 0.08;
        const ok = sec >= fin || c === ' ';
        const r = set[Math.floor(random(`dc${i}${f}`) * set.length)];
        return <span key={i} style={{opacity: ok ? 1 : 0.75, color: ok ? undefined : '#8F86FF'}}>{ok ? c : r}</span>;
      })}
    </span>
  );
};

/** mot qui claque : énorme et flou → net */
const Claque: React.FC<{t: number; children: React.ReactNode; style?: React.CSSProperties; de?: number}> = ({t, children, style, de = 1.8}) => {
  const f = useCurrentFrame();
  const k = p(f, t, 0.22, OUT);
  return (
    <span style={{display: 'inline-block', opacity: clamp(k * 2), transform: `scale(${L(de, 1, k)})`, filter: `blur(${(1 - k) * 18}px)`, ...style}}>{children}</span>
  );
};

// ---------------------------------------------------------------- habillage
const Grain: React.FC<{o?: number}> = ({o = 0.07}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('elzak/fx/noise.png')})`, backgroundSize: '256px 256px', backgroundPosition: `${(f * 53) % 256}px ${(f * 97) % 256}px`, opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
  );
};
const Vignette: React.FC<{o?: number}> = ({o = 0.5}) => <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,${o}) 100%)`, pointerEvents: 'none'}} />;

/** HUD : coins, coordonnées de Sion, compteur, ligne de balayage */
const HUD: React.FC<{t0: number; clair?: boolean}> = ({t0, clair}) => {
  const f = useCurrentFrame();
  const k = p(f, t0, 0.4);
  const c = clair ? 'rgba(20,20,40,.55)' : 'rgba(200,195,255,.7)';
  const coin = (s: React.CSSProperties) => <div style={{position: 'absolute', width: 46, height: 46, borderColor: c, borderStyle: 'solid', borderWidth: 0, ...s}} />;
  const ms = Math.max(0, f - T(t0)) * 33;
  return (
    <AbsoluteFill style={{opacity: k, pointerEvents: 'none', fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: c}}>
      {coin({left: 50, top: 120, borderLeftWidth: 3, borderTopWidth: 3})}
      {coin({right: 50, top: 120, borderRightWidth: 3, borderTopWidth: 3})}
      {coin({left: 50, bottom: 120, borderLeftWidth: 3, borderBottomWidth: 3})}
      {coin({right: 50, bottom: 120, borderRightWidth: 3, borderBottomWidth: 3})}
      <div style={{position: 'absolute', left: 112, top: 128}}>ELZAK // SION</div>
      <div style={{position: 'absolute', right: 112, top: 128}}>46.23°N 7.36°E</div>
      <div style={{position: 'absolute', left: 112, bottom: 128}}>REC ● {String(Math.floor(ms / 1000)).padStart(2, '0')}:{String(Math.floor(ms % 1000)).padStart(3, '0')}</div>
      <div style={{position: 'absolute', right: 112, bottom: 128}}>SUR MESURE</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: ((f * 9) % 1920), height: 2, background: `linear-gradient(90deg, transparent, ${c}, transparent)`, opacity: 0.35}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- téléphone V2 (rotation Y, reflet qui balaie, cellules en erreur)
const Telephone2: React.FC<{rx: number; ry?: number; rz?: number; s?: number; x?: number; y?: number; flou?: number; reflet?: number; erreurs?: number}> = ({rx, ry = 0, rz = 0, s = 1, x = 0, y = 0, flou = 0, reflet = 0, erreurs = 0}) => {
  const f = useCurrentFrame();
  const couches = 18;
  const cellules = Array.from({length: 14}).map((_, i) => ({
    x: 30 + Math.floor(random(`cx${i}`) * 4) * 110, y: 190 + Math.floor(random(`cy${i}`) * 15) * 47, on: random(`co${i}${Math.floor(f / 3)}`) < erreurs * 0.6,
    txt: ['#REF!', '#N/A', '#VALEUR!', '??', 'DOUBLON'][i % 5],
  }));
  return (
    <>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW * 1.05 * s, height: PH * 0.5 * s, marginLeft: (-PW * 1.05 * s) / 2,
        transform: `translate(${x + 30 * s}px, ${y + PH * 0.36 * s}px) rotate(${rz}deg)`, borderRadius: '50%', background: 'rgba(20,20,35,0.55)', filter: `blur(${50 * s + flou}px)`, opacity: clamp(rx / 40, 0.35, 1)}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW, height: PH, marginLeft: -PW / 2, marginTop: -PH / 2,
        transform: `translate(${x}px, ${y}px) perspective(1300px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`, transformStyle: 'preserve-3d', filter: flou > 0.3 ? `blur(${flou}px)` : undefined}}>
        {Array.from({length: couches}).map((_, i) => (
          <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 86, transform: `translateZ(${-(i + 1) * 2.2}px)`,
            background: i < 2 ? '#C9CAD0' : i < couches - 2 ? `linear-gradient(${90 + ry}deg, #3A3B40, #A9AAB0 ${35 + ry * 0.5}%, #2B2C30)` : '#1C1C20'}} />
        ))}
        <div style={{position: 'absolute', inset: 0, borderRadius: 86, padding: 7, background: `linear-gradient(${145 + ry * 2}deg, #E9EAEF 0%, #6E6F75 18%, #2E2F33 50%, #85868C 82%, #D8D9DE 100%)`, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.6)'}}>
          <div style={{position: 'absolute', inset: 7, borderRadius: 80, background: '#050506', padding: 13}}>
            <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 68, overflow: 'hidden'}}>
              <Tableur />
              {cellules.map((c, i) => c.on && (
                <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: 104, height: 40, background: i % 3 ? '#FF3B47' : '#FFD23F', color: i % 3 ? '#fff' : '#3a2a00',
                  fontFamily: MONO, fontSize: 15, fontWeight: 700, display: 'grid', placeItems: 'center', boxShadow: '0 0 18px rgba(255,60,70,.7)'}}>{c.txt}</div>
              ))}
              <div style={{position: 'absolute', inset: -200, background: `linear-gradient(115deg, transparent ${L(-20, 90, reflet)}%, rgba(255,255,255,.55) ${L(-12, 98, reflet)}%, transparent ${L(-4, 106, reflet)}%)`}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.25) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,.1) 100%)'}} />
              <div style={{position: 'absolute', left: '50%', top: 16, width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: '#000'}} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- décors V2
const FondStudio: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 42%, #FFFFFF 0%, #EEEEF3 70%, #DCDCE4 100%)'}}>
      <AbsoluteFill style={{background: `radial-gradient(30% 20% at ${30 + Math.sin(f * 0.03) * 20}% ${20 + Math.cos(f * 0.02) * 10}%, rgba(91,75,240,.10), transparent 70%)`}} />
    </AbsoluteFill>
  );
};

/** grille néon en perspective qui défile vers la caméra */
const Grille: React.FC<{o?: number; vitesse?: number}> = ({o = 1, vitesse = 1}) => {
  const f = useCurrentFrame();
  const dec = (f * 4 * vitesse) % 80;
  return (
    <div style={{position: 'absolute', left: -1200, right: -1200, top: 1180, height: 1600, transform: 'perspective(700px) rotateX(74deg)', transformOrigin: 'top', opacity: o,
      backgroundImage: 'linear-gradient(rgba(120,104,236,.55) 2px, transparent 2px), linear-gradient(90deg, rgba(120,104,236,.55) 2px, transparent 2px)', backgroundSize: '80px 80px', backgroundPosition: `0 ${dec}px`,
      maskImage: 'linear-gradient(180deg, transparent 0%, black 25%, black 70%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 25%, black 70%, transparent 100%)'}} />
  );
};

const FondViolet2: React.FC = () => {
  const f = useCurrentFrame();
  const a = f * 0.012;
  return (
    <AbsoluteFill style={{background: '#06021A'}}>
      <AbsoluteFill style={{background: `radial-gradient(40% 30% at ${50 + Math.sin(a) * 18}% ${30 + Math.cos(a * 0.8) * 8}%, #2A0F6E99 0%, transparent 70%),
        radial-gradient(45% 35% at ${30 + Math.cos(a * 0.7) * 15}% ${72 + Math.sin(a) * 6}%, #1B0A5Aaa 0%, transparent 70%),
        radial-gradient(35% 25% at 78% 55%, #3A147066 0%, transparent 70%)`}} />
      <Grille />
      {Array.from({length: 50}).map((_, i) => {
        const x = random(`px${i}`) * 1080;
        const y = (random(`py${i}`) * 1920 - f * (0.6 + random(`pv${i}`) * 1.6) + 4000) % 1920;
        const s = 1.5 + random(`ps${i}`) * 3;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: '#C9C2FF', opacity: 0.25 + random(`po${i}`) * 0.5, boxShadow: '0 0 8px #8F86FF'}} />;
      })}
    </AbsoluteFill>
  );
};

/** orbe V2 : rayons tournants, particules en orbite, onde de choc */
const Orbe2: React.FC<{x: number; y: number; r: number; choc?: number; anneau?: number}> = ({x, y, r, choc = 0, anneau = 1}) => {
  const f = useCurrentFrame();
  const rot = f * 3;
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
      <div style={{position: 'absolute', inset: -r * 4, borderRadius: '50%', transform: `rotate(${f * 0.8}deg)`, opacity: 0.55 * anneau,
        background: 'repeating-conic-gradient(from 0deg, rgba(120,140,255,.22) 0deg 3deg, transparent 3deg 18deg)', maskImage: 'radial-gradient(circle, black 0%, transparent 65%)', WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 65%)'}} />
      {choc > 0 && choc < 1 && (
        <div style={{position: 'absolute', inset: -r * L(0.2, 6, choc), borderRadius: '50%', border: `${L(14, 1, choc)}px solid rgba(170,180,255,${1 - choc})`, boxShadow: `0 0 60px rgba(120,140,255,${1 - choc})`}} />
      )}
      <div style={{position: 'absolute', inset: -r * 1.55, borderRadius: '50%', border: `${Math.max(1, r * 0.03)}px solid rgba(108,92,255,${0.4 * anneau})`, transform: `rotateX(70deg) rotate(${rot}deg)`,
        borderTopColor: `rgba(220,215,255,${0.9 * anneau})`, boxShadow: `0 0 ${r * 0.6}px rgba(91,75,240,${0.35 * anneau})`}} />
      <div style={{position: 'absolute', inset: -r * 0.35, borderRadius: '50%', border: `${Math.max(1, r * 0.04)}px solid rgba(91,75,240,${0.55 * anneau})`, boxShadow: `0 0 ${r * 0.4}px rgba(91,75,240,.5)`}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 38% 32%, #FFFFFF 0%, #BFD2FF 7%, #4E7BFF 26%, #2347E0 48%, #16279B 72%, #0B1260 100%)',
        boxShadow: `0 0 ${r * (0.9 + choc * 0)}px rgba(60,110,255,.95), 0 0 ${r * 2.4}px rgba(91,75,240,.75)`}} />
      <div style={{position: 'absolute', inset: r * 0.12, borderRadius: '50%', transform: `rotate(${rot}deg)`,
        background: 'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,.6) 40deg, transparent 90deg, transparent 200deg, rgba(140,180,255,.5) 250deg, transparent 300deg)', filter: `blur(${r * 0.08}px)`, mixBlendMode: 'screen'}} />
      {Array.from({length: 22}).map((_, i) => {
        const a = (f * (0.03 + (i % 5) * 0.006) + i * 1.7) % (Math.PI * 2);
        const R = r * (1.4 + (i % 4) * 0.35);
        const px = r + Math.cos(a) * R;
        const py = r + Math.sin(a) * R * 0.32;
        const devant = Math.sin(a) > 0;
        const s = devant ? 6 : 3.5;
        return <div key={i} style={{position: 'absolute', left: px - s / 2, top: py - s / 2, width: s, height: s, borderRadius: s, background: '#E3DEFF', opacity: (devant ? 1 : 0.45) * anneau, boxShadow: '0 0 12px #8F86FF', zIndex: devant ? 2 : 0}} />;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- film
export const TechFilm2: React.FC<{musique?: boolean}> = ({musique = false}) => {
  const f = useCurrentFrame();
  const sec = f / FPS;

  // ===== 0 – 6.1 s : téléphone héros =====
  const scene1 = () => {
    const gros = f < T(0.55);
    const leve = p(f, 0.55, 1.85, INOUT);
    const face = p(f, 2.42, 0.45, OUT);
    const rx = gros ? 8 : L(62, 18, leve) * (1 - face) + 0;
    const ry = gros ? 0 : L(-38, -8, leve) * (1 - face) + Math.sin(sec * 1.4) * 4 * face;
    const rz = gros ? 0 : L(-10, 0, leve) * (1 - face);
    const s = gros ? L(3.6, 2.3, p(f, 0, 0.55)) : L(1.05, 1.18, leve) + 0.16 * face + 0.08 * p(f, 4.6, 1.5);
    const y = gros ? 520 : L(340, 240, leve) + L(0, 30, face) + Math.sin(sec * 2) * 8 * face;
    const sortie = p(f, 5.92, 0.2, IN2);
    const erreurs = p(f, 3.0, 1.0) * (1 - sortie);
    const titre1 = p(f, 0.9, 0.15) * (1 - p(f, 2.38, 0.12));
    const titre2 = p(f, 4.6, 0.15) * (1 - p(f, 5.95, 0.15));
    return (
      <AbsoluteFill style={{transform: `scale(${L(1, 2.2, sortie)})`, filter: sortie > 0 ? `blur(${sortie * 30}px)` : undefined, opacity: 1 - sortie * 0.6}}>
        <FondStudio />
        <Camera>
          <AbsoluteFill style={{opacity: gros ? p(f, 0.05, 0.2) : 1}}>
            <Telephone2 rx={rx} ry={ry} rz={rz} s={s} y={y} reflet={gros ? p(f, 0.1, 0.45) : p(f, 1.3, 0.9)} erreurs={erreurs} />
          </AbsoluteFill>
          {titre1 > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: L(440, 330, leve), textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 112, letterSpacing: -5, color: '#0A0A10', opacity: titre1,
              transform: `perspective(1200px) rotateX(${L(24, 4, leve)}deg) rotateY(${L(-14, 0, leve)}deg)`}}>
              <Claque t={1.08}>Encore</Claque> <Claque t={1.36}>ce</Claque>{' '}
              <GlitchEl inline actif={sec > 1.7 && sec < 1.95 ? 1 : 0}><Claque t={1.6} de={2.4} style={{color: VIOLET}}>tableur.</Claque></GlitchEl>
            </div>
          )}
          {titre2 > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: -4, color: '#0A0A10', opacity: titre2}}>
              <Lettres t={4.72} txt="Logiciel de " pas={0.025} />
              <Lettres t={5.38} txt="gestion ?" pas={0.03} col={VIOLET} />
            </div>
          )}
          {[{t: 2.95, x: 600, y: 700, n: 0, r: -6}, {t: 3.3, x: 20, y: 980, n: 2, r: 5}, {t: 3.7, x: 560, y: 1260, n: 5, r: -3}, {t: 4.15, x: 40, y: 1480, n: 7, r: 4}].map((c, i) => {
            const k = p(f, c.t, 0.4);
            return (
              <div key={i} style={{position: 'absolute', left: c.x, top: c.y, opacity: clamp(k * 2) * (1 - sortie), transformOrigin: c.x > 400 ? 'left center' : 'right center',
                transform: `perspective(900px) translateX(${(1 - k) * (c.x > 400 ? 300 : -300)}px) rotateY(${(1 - k) * (c.x > 400 ? -70 : 70)}deg) rotate(${c.r}deg) scale(${0.8 + 0.04 * pulsation(sec)})`, filter: `blur(${(1 - k) * 12}px)`}}>
                <Notif n={MAILS[c.n]} w={540} />
              </div>
            );
          })}
        </Camera>
        {/* flash d'entrée du beat */}
        <AbsoluteFill style={{background: '#fff', opacity: sec >= 2.42 ? 0.85 * (1 - p(f, 2.42, 0.25)) : 0}} />
      </AbsoluteFill>
    );
  };

  // ===== 6.1 – 10.85 s : fiches ×3 reliées, puis tunnel d'e-mails =====
  const scene2 = () => {
    const entree = p(f, 6.05, 0.3);
    const fiches = [
      {t: 6.38, outil: 'Tableur', c: '#1F7A46', x: 90, y: 520, r: -6, ry: 18},
      {t: 7.18, outil: 'Messagerie', c: '#2F6BE0', x: 430, y: 880, r: 5, ry: -18},
      {t: 8.14, outil: 'Dossier scanné', c: '#5A5F6B', x: 120, y: 1240, r: -4, ry: 14},
    ];
    const tunnel = p(f, 9.3, 1.4, INOUT);
    const fin = p(f, 10.72, 0.13);
    const n = sec < 7.18 ? 1 : sec < 8.14 ? 2 : 3;
    const bump = sec > 6.38 ? 1 - p(f, [6.38, 7.18, 8.14][n - 1], 0.3) : 0;
    const centres = fiches.map((c) => [c.x + 280, c.y + 120]);
    return (
      <AbsoluteFill style={{opacity: entree, transform: `scale(${L(1.4, 1, entree)})`, filter: entree < 1 ? `blur(${(1 - entree) * 20}px)` : undefined}}>
        <FondStudio />
        <Camera>
          {/* chiffre géant en fond */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 1100, lineHeight: 1, letterSpacing: -40,
            color: 'transparent', WebkitTextStroke: `3px rgba(91,75,240,${0.35 * (1 - tunnel)})`, transform: `scale(${1 + bump * 0.12})`, opacity: p(f, 6.38, 0.3)}}>{n}</div>
          {/* lignes de copie entre les fiches */}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - tunnel}}>
            {[[0, 1, 7.18], [1, 2, 8.14]].map(([a, b, t], i) => {
              const k = p(f, (t as number) - 0.2, 0.35);
              const [x1, y1] = centres[a as number];
              const [x2, y2] = centres[b as number];
              const dot = ((sec * 1.6 + i * 0.3) % 1);
              return (
                <g key={i} opacity={k}>
                  <line x1={x1} y1={y1} x2={L(x1, x2, k)} y2={L(y1, y2, k)} stroke={VIOLET} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-f * 3} />
                  <circle cx={L(x1, x2, dot)} cy={L(y1, y2, dot)} r={10} fill={VIOLET} style={{filter: 'drop-shadow(0 0 10px #5B4BF0)'}} />
                </g>
              );
            })}
          </svg>
          {fiches.map((c, i) => {
            const k = p(f, c.t, 0.4);
            const flotte = Math.sin(sec * 2 + i) * 10;
            return (
              <div key={i} style={{position: 'absolute', left: c.x, top: c.y + flotte, opacity: clamp(k * 2) * (1 - tunnel * 0.9), filter: `blur(${(1 - k) * 16 + tunnel * 16}px)`,
                transform: `perspective(1000px) translateZ(${(1 - k) * 600 - tunnel * 500}px) rotateY(${c.ry * (1 - k * 0.6)}deg) rotate(${c.r}deg)`}}>
                <Fiche outil={c.outil} teinteBarre={c.c} />
                <div style={{position: 'absolute', right: -14, top: -18, padding: '6px 14px', borderRadius: 14, background: VIOLET, color: '#fff', fontFamily: MONO, fontSize: 20, fontWeight: 700, opacity: p(f, c.t + 0.15, 0.2)}}>COPIE {i + 1}/3</div>
              </div>
            );
          })}
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 98, letterSpacing: -4, color: '#0A0A10', opacity: 1 - tunnel}}>
            <Claque t={7.86}>à</Claque> <Claque t={8.14} style={{color: VIOLET}}>trois</Claque> <Claque t={8.46}>endroits.</Claque>
          </div>
          {/* tunnel : les e-mails arrivent du fond et passent la caméra */}
          <AbsoluteFill style={{perspective: 900, perspectiveOrigin: '50% 50%'}}>
            {Array.from({length: 44}).map((_, i) => {
              const t0 = 9.2 + i * 0.03;
              const k = p(f, t0, 0.95, [0.35, 0, 0.85, 0.7]);
              if (k <= 0 || k >= 1) return null;
              const ang = random(`ta${i}`) * Math.PI * 2;
              const rad = 180 + random(`tr${i}`) * 480;
              const z = L(-1800, 650, k);
              const vit = k > 0.7 ? (k - 0.7) * 30 : 0;
              return (
                <div key={i} style={{position: 'absolute', left: 540 + Math.cos(ang) * rad - 300, top: 960 + Math.sin(ang) * rad * 1.3 - 60, opacity: clamp(k * 4) * (1 - fin),
                  transform: `translateZ(${z}px) rotateY(${Math.cos(ang) * -25}deg) rotateX(${Math.sin(ang) * 20}deg)`, filter: `blur(${vit + fin * 10}px)`}}>
                  <Notif n={MAILS[i % MAILS.length]} />
                </div>
              );
            })}
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', opacity: p(f, 9.5, 0.15) * (1 - fin)}}>
            <GlitchEl actif={coupFort(sec) * (sec > 9.9 ? 1 : 0)}>
              <div style={{padding: '18px 44px', borderRadius: 28, background: 'rgba(255,255,255,.95)', boxShadow: '0 30px 80px rgba(0,0,0,.25)', fontFamily: SANS, fontWeight: 900, fontSize: 88, letterSpacing: -3.5, color: '#0A0A10'}}>
                <Claque t={9.54}>Trié</Claque> <Claque t={10.22}>à</Claque> <Claque t={10.4} style={{color: VIOLET}}>la main ?</Claque>
              </div>
            </GlitchEl>
          </div>
        </Camera>
        <AbsoluteFill style={{background: '#fff', opacity: fin}} />
      </AbsoluteFill>
    );
  };

  // ===== 10.85 – 14.3 s : clair, ondes sur le tempo, ralenti =====
  const scene3 = () => {
    const a = p(f, 10.85, 0.25);
    const l1 = 1 - p(f, 12.05, 0.15);
    const sweep = p(f, 13.55, 0.6, INOUT);
    const ralenti = sec >= 12.84 && sec < 13.5;
    const sortie = p(f, 14.12, 0.2, IN2);
    const ondes = [10.9, 11.48, 12.06, 12.64, 13.22, 13.8].filter((t) => sec >= t);
    return (
      <AbsoluteFill style={{opacity: a, transform: `scale(${L(1, 0.4, sortie)}) rotate(${sortie * -12}deg)`, filter: sortie > 0 ? `blur(${sortie * 20}px)` : undefined}}>
        <FondClair t0={10.85} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {ondes.map((t) => {
            const k = clamp((sec - t) / 1.4);
            return <circle key={t} cx={540} cy={960} r={L(80, 1100, k)} fill="none" stroke={VIOLET} strokeWidth={L(6, 1, k)} opacity={(1 - k) * 0.45} />;
          })}
        </svg>
        <Camera force={0.7}>
          {l1 > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -4, color: '#0A0A10', opacity: l1}}>
              <Lettres t={11.05} txt="Ça fonctionne…" pas={0.035} />
            </div>
          )}
          {sec >= 12.1 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: SANS, color: '#0A0A10'}}>
              <div style={{fontWeight: 500, fontSize: 64, color: '#4A4A58', letterSpacing: -2}}><Lettres t={12.16} txt="jusqu'au jour où" pas={0.025} /></div>
              <div style={{position: 'relative', fontWeight: 900, fontSize: 132, lineHeight: 1.08, marginTop: 18, letterSpacing: -6}}>
                {ralenti && [3, 2, 1].map((g) => (
                  <div key={g} style={{position: 'absolute', left: 0, right: 0, top: 0, opacity: 0.12 * g, transform: `translateX(${-g * 28}px)`, filter: `blur(${g * 2}px)`, color: VIOLET}}>ça ralentit</div>
                ))}
                <div style={{position: 'relative', transform: `scaleX(${ralenti ? 1 + 0.06 * Math.sin((sec - 12.84) * 4) : 1})`}}>
                  <Lettres t={12.84} txt="ça ralentit" pas={0.07} d={0.6} />
                </div>
              </div>
              <div style={{fontWeight: 900, fontSize: 132, lineHeight: 1.08, letterSpacing: -6}}>
                <Lettres t={13.52} txt="tout le monde." pas={0.03} col={(i, n) => (sweep * (n + 4) - 4 > i ? (sweep * (n + 4) - 2 > i ? VIOLET : BLEU) : '#0A0A10')} />
              </div>
            </div>
          )}
        </Camera>
        <HUD t0={11.0} clair />
      </AbsoluteFill>
    );
  };

  // ===== 14.3 – 22.0 s : violet, orbe, « sur mesure », carrousel des métiers, carte =====
  const scene4 = () => {
    const nait = p(f, 14.3, 0.7, OUT);
    const choc = sec >= 16.5 ? p(f, 16.5, 0.9, OUT) : 0;
    const coup = sec >= 16.5 ? 1 - p(f, 16.5, 0.5) : 0;
    const versBas = p(f, 17.2, 0.6, INOUT);
    const carte = p(f, 19.95, 0.5, INOUT);
    const ox = 540;
    const oy = L(1040, 1240, versBas);
    const r = L(6, 105, nait) * L(1, 0.62, versBas) * (1 + coup * 0.3) * (1 - carte * 0.5);
    const titre = p(f, 14.3, 0.2) * (1 - p(f, 17.1, 0.2));
    const souligne = p(f, 16.4, 0.5, INOUT);
    const carrousel = p(f, 17.25, 0.4) * (1 - p(f, 19.85, 0.25));
    // rotation du carrousel : chaque métier vient devant quand il est prononcé
    const METIERS = ['Fiduciaires', 'Régies immobilières', 'Garages', 'Artisans'];
    const pas = 360 / METIERS.length;
    const cible = sec < 18.6 ? 0 : 1;
    const angle = L(-60, 0, p(f, 17.25, 0.6, OUT)) - pas * p(f, 18.5, 0.45, INOUT) * cible;
    return (
      <AbsoluteFill>
        <FondViolet2 />
        <Camera force={1.1}>
          {sec < 17.4 && <OndeV2 t0={14.5} />}
          {r > 1 && <Orbe2 x={ox} y={oy} r={r} choc={choc} anneau={nait} />}
          <AbsoluteFill style={{background: `radial-gradient(circle at ${ox}px ${oy}px, rgba(130,150,255,${0.5 * coup}) 0%, transparent 60%)`}} />
          {titre > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', fontFamily: SANS, color: '#fff', opacity: titre}}>
              <div style={{fontWeight: 400, fontSize: 60, letterSpacing: -1.5, color: '#D8D4FF'}}>
                <Mot t={14.34}>À Sion,</Mot> <Mot t={15.0} style={{fontWeight: 800}}>Elzak</Mot> <Mot t={15.34}>développe</Mot>
              </div>
              <div style={{fontSize: 100, letterSpacing: -4, marginTop: 10, display: 'inline-block', position: 'relative'}}>
                <Mot t={15.76} style={{fontWeight: 300}}>des outils</Mot>{' '}
                <Decode t={16.2} d={0.3} txt="sur mesure" style={{fontWeight: 900, color: '#B9B2FF', textShadow: `0 0 ${20 + coup * 60}px rgba(140,130,255,.9)`}} />
                <div style={{position: 'absolute', left: 0, bottom: -18, height: 3, width: `${souligne * 100}%`, backgroundImage: 'linear-gradient(90deg, rgba(185,178,255,.9) 50%, transparent 50%)', backgroundSize: '12px 3px'}} />
              </div>
            </div>
          )}
          {carrousel > 0 && (
            <AbsoluteFill style={{perspective: 1400, opacity: carrousel}}>
              <div style={{position: 'absolute', left: 540, top: 840, transformStyle: 'preserve-3d', transform: `rotateX(-8deg) rotateY(${angle}deg)`}}>
                {METIERS.map((m, i) => {
                  const a = i * pas + angle;
                  const devant = Math.cos((a * Math.PI) / 180);
                  const actif = devant > 0.9;
                  return (
                    <div key={m} style={{position: 'absolute', left: -380, top: -90, width: 760, height: 180, display: 'grid', placeItems: 'center', transform: `rotateY(${i * pas}deg) translateZ(430px)`, backfaceVisibility: 'hidden',
                      borderRadius: 40, background: actif ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)', border: `2px solid rgba(255,255,255,${actif ? 0.5 : 0.15})`,
                      boxShadow: actif ? '0 0 60px rgba(120,140,255,.6), inset 0 0 30px rgba(255,255,255,.12)' : 'none',
                      fontFamily: SANS, fontWeight: actif ? 800 : 400, fontSize: m.length > 12 ? 74 : 92, letterSpacing: -3, color: '#fff', whiteSpace: 'nowrap',
                      textShadow: actif ? '0 0 30px rgba(140,160,255,.9)' : 'none', opacity: clamp(0.2 + devant)}}>
                      {m}
                    </div>
                  );
                })}
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: MONO, fontSize: 28, letterSpacing: 8, color: '#9A96B8'}}>POUR LES</div>
            </AbsoluteFill>
          )}
          {carte > 0 && (() => {
            const items: [string, string, number][] = [['Fiduciaires', ICONES.fidu, 19.95], ['Régies immobilières', ICONES.regie, 20.05], ['Garages', ICONES.garage, 20.16], ['Artisans', ICONES.artisan, 21.2]];
            const W = L(60, 680, carte);
            const H = 640;
            const tilt = Math.sin(sec * 1.3) * 8;
            const brille = ((sec - 20.4) % 1.6) / 1.6;
            return (
              <div style={{position: 'absolute', left: 540 - W / 2, top: 900 - H / 2, width: W, height: H, borderRadius: 56, border: '2px solid rgba(255,255,255,.6)',
                background: `rgba(160,150,230,${0.16 * carte})`, backdropFilter: 'blur(20px)', boxShadow: '0 50px 120px rgba(0,0,0,.55), inset 0 0 50px rgba(255,255,255,.1), 0 0 80px rgba(91,75,240,.35)', overflow: 'hidden',
                transform: `perspective(1200px) rotateY(${tilt}deg) rotateX(${-tilt * 0.5}deg)`}}>
                <div style={{position: 'absolute', inset: -300, background: `linear-gradient(115deg, transparent ${L(10, 90, brille) - 6}%, rgba(255,255,255,.25) ${L(10, 90, brille)}%, transparent ${L(10, 90, brille) + 6}%)`, opacity: sec > 20.4 ? 1 : 0}} />
                <div style={{margin: 18, height: 120, borderRadius: 42, background: 'linear-gradient(180deg, #8C95E8, #5361C4)', opacity: p(f, 20.2, 0.3), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px',
                  fontFamily: SANS, fontWeight: 700, fontSize: 52, color: '#fff', letterSpacing: -1}}>
                  Sur mesure <span style={{fontFamily: MONO, fontSize: 22, opacity: 0.8}}>ELZAK</span>
                </div>
                <div style={{padding: '22px 44px', display: 'flex', flexDirection: 'column', gap: 34}}>
                  {items.map(([t, d, ti]) => {
                    const k = p(f, ti, 0.3);
                    const actif = t === 'Régies immobilières';
                    return (
                      <div key={t} style={{display: 'flex', alignItems: 'center', gap: 24, opacity: k, transform: `translateX(${(1 - k) * 60}px)`, filter: `blur(${(1 - k) * 8}px)`,
                        fontFamily: SANS, fontSize: 44, fontWeight: actif ? 800 : 500, color: actif ? '#fff' : '#E4E2F5', whiteSpace: 'nowrap'}}>
                        <Icone d={d} />{t}
                        <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 22, color: '#9AF0C0', opacity: p(f, ti + 0.25, 0.2)}}>✓</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </Camera>
        <HUD t0={14.4} />
        <AbsoluteFill style={{background: '#B9B2FF', opacity: coup * 0.35, mixBlendMode: 'screen'}} />
      </AbsoluteFill>
    );
  };

  // ===== 22.0 – 26.3 s : blanc, cinétique, « l'inverse » qui se retourne =====
  const scene5 = () => {
    const entree = p(f, 22.0, 0.25);
    const l1 = 1 - p(f, 24.88, 0.08);
    const pas = p(f, 24.95, 0.2);
    const inv = p(f, 25.05, 0.35);
    const flip = p(f, 25.15, 0.55, INOUT);
    const zoom = p(f, 25.85, 0.45, IN2);
    const mots: [string, number, number, number, string?][] = [['votre', 23.24, -1, 0], ['façon', 23.66, 1, 0], ['de', 24.0, 0, 1], ['travailler.', 24.3, 0, -1, VIOLET]];
    return (
      <AbsoluteFill style={{background: '#fff', opacity: entree}}>
        <Camera force={1.2}>
          {l1 > 0 && (
            <div style={{position: 'absolute', left: 60, right: 60, top: 720, fontFamily: SANS, color: '#0A0A10', opacity: l1}}>
              <div style={{fontWeight: 500, fontSize: 64, color: '#4A4A58', letterSpacing: -2}}>
                <Lettres t={22.12} txt="Un logiciel qui suit" pas={0.03} />
              </div>
              <div style={{fontWeight: 900, fontSize: 138, lineHeight: 1.0, marginTop: 14, letterSpacing: -6}}>
                {mots.map(([m, t, dx, dy, c], i) => {
                  const k = p(f, t, 0.3);
                  return (
                    <React.Fragment key={m}>
                      <span style={{display: 'inline-block', color: c, opacity: clamp(k * 2), transform: `translate(${(1 - k) * dx * 500}px, ${(1 - k) * dy * 300}px) rotate(${(1 - k) * (dx || dy) * 12}deg)`, filter: `blur(${(1 - k) * 16}px)`}}>{m}</span>
                      {i === 1 ? <br /> : ' '}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
          {sec >= 24.95 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 160, letterSpacing: -8, color: '#0A0A10',
              transform: `scale(${L(1, 14, zoom)})`, transformOrigin: '86% 62%'}}>
              <span style={{display: 'inline-block', opacity: pas, transform: `scale(${L(1.6, 1, pas)})`, filter: `blur(${(1 - pas) * 14}px)`}}>Pas</span>{' '}
              <span style={{display: 'inline-block', color: VIOLET, opacity: inv, filter: `blur(${(1 - inv) * 24}px)`, textShadow: `0 0 ${(1 - inv) * 80}px ${BLEU}`,
                transform: `perspective(800px) rotateX(${Math.sin(flip * Math.PI) * 180}deg)`}}>l'inverse.</span>
            </div>
          )}
        </Camera>
        <AbsoluteFill style={{background: VIOLET, opacity: p(f, 26.05, 0.15)}} />
      </AbsoluteFill>
    );
  };

  // ===== 26.25 – 30 s : logo =====
  const scene6 = () => {
    const k = p(f, 26.35, 0.5);
    const g = sec < 26.75 ? 1 : 0;
    const respire = 1 + Math.sin(sec * 3) * 0.01;
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <AbsoluteFill style={{background: VIOLET, opacity: 1 - p(f, 26.25, 0.2)}} />
        <Grille o={0.5 * k} vitesse={0.5} />
        {Array.from({length: 40}).map((_, i) => {
          const a = random(`la${i}`) * Math.PI * 2;
          const d = L(900, 0, p(f, 26.3 + random(`lt${i}`) * 0.2, 0.5, INOUT));
          const v = d > 2 ? 1 : 0;
          return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d, top: 860 + Math.sin(a) * d, width: 6, height: 6, borderRadius: 3, background: '#C9C2FF', boxShadow: '0 0 12px #8F86FF', opacity: v}} />;
        })}
        <Glitch actif={g * (1 - k * 0.6)} graine="logo">
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', width: 620, height: 620, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,75,240,.5), transparent 65%)', opacity: k, transform: `scale(${respire})`}} />
            <div style={{opacity: k, transform: `scale(${L(0.7, 1, k) * respire})`, filter: `blur(${(1 - k) * 12}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: 200, height: 200, borderRadius: 52, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 0 80px rgba(91,75,240,.8)'}}>
                <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 148, height: 148}} />
              </div>
              <div style={{marginTop: 48, fontFamily: SANS, fontWeight: 900, fontSize: 110, letterSpacing: -2, color: '#fff'}}><Decode t={26.5} d={0.35} txt="ELZAK" /></div>
              <div style={{marginTop: 6, fontFamily: SANS, fontWeight: 500, fontSize: 44, color: '#B9B2FF'}}><Decode t={26.9} d={0.4} txt="elzak.ch" /></div>
              <div style={{marginTop: 20, fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: '#8A86A8', opacity: p(f, 27.4, 0.4)}}>STUDIO NUMÉRIQUE · SION</div>
            </div>
          </AbsoluteFill>
        </Glitch>
        <HUD t0={26.6} />
      </AbsoluteFill>
    );
  };

  const SFX: [string, number, number][] = [
    ['whoosh', 0.5, 0.4], ['whoosh', 2.4, 0.35], ['bulle', 2.95, 0.25], ['bulle', 3.3, 0.25], ['bulle', 3.7, 0.25], ['bulle', 4.15, 0.25], ['whoosh', 5.9, 0.4],
    ['bulle', 6.38, 0.35], ['bulle', 7.18, 0.35], ['bulle', 8.14, 0.35], ['whoosh', 9.3, 0.45], ['whoosh', 10.6, 0.35],
    ['whoosh', 14.1, 0.4], ['logo', 16.45, 0.45], ['whoosh', 17.25, 0.3], ['whoosh', 18.5, 0.3], ['whoosh', 19.9, 0.3], ['whoosh', 22.0, 0.3], ['whoosh', 25.85, 0.45], ['logo', 26.3, 0.55],
  ];

  return (
    <Fonts>
      <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
        {entre(f, 0, 6.15) && scene1()}
        {entre(f, 6.05, 10.9) && scene2()}
        {entre(f, 10.85, 14.32) && scene3()}
        {entre(f, 14.3, 22.05) && scene4()}
        {entre(f, 22.0, 26.3) && scene5()}
        {entre(f, 26.25, 31) && scene6()}
        <Grain o={sec >= 14.3 && sec < 22 ? 0.12 : 0.06} />
        <Vignette o={sec >= 14.3 && sec < 22 ? 0.6 : 0.18} />
      </AbsoluteFill>
      <Audio src={staticFile('tech/voix_B.mp3')} />
      {musique && <Audio src={staticFile('tech/musique_ref.wav')} volume={(fr) => 0.32 * clamp((TOTAL - fr) / 30)} />}
      {SFX.map(([n, t, v], i) => (
        <Sequence key={i} from={T(t)} durationInFrames={T(2)}>
          <Audio src={staticFile(`tech/sfx_${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </Fonts>
  );
};

/** onde sonore réactive en haut de l'écran */
const OndeV2: React.FC<{t0: number}> = ({t0}) => {
  const f = useCurrentFrame();
  const k = p(f, t0, 0.4);
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 300, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: k}}>
      {Array.from({length: 72}).map((_, i) => {
        const centre = 1 - Math.abs(i - 36) / 36;
        const a = (Math.sin(f * 0.6 + i * 1.7) * 0.5 + 0.5) * (Math.sin(f * 0.23 + i * 0.6) * 0.5 + 0.5);
        const h = 4 + a * 90 * centre * centre * k * (0.6 + pulsation(f / FPS));
        return <div key={i} style={{width: 4, height: h, borderRadius: 2, background: `rgba(205,200,255,${0.35 + centre * 0.6})`, boxShadow: centre > 0.7 ? '0 0 8px #8F86FF' : 'none'}} />;
      })}
    </div>
  );
};

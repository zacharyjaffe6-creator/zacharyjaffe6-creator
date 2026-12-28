// V6 = V3 avec la voix « clarté + chaleur » de Zachary (voix/zachary/VOIX_zachary_finale_i.wav). Images identiques.
// dev-zachary — FILM V3 « entraînant » : voix de Zachary resserrée (son/placer_voix3.py, pauses ~0,4 s, aucun mot retiré),
// images de la V2 déformées dans le temps (warp3.ts) : elles suivent la voix et filent en accéléré entre les phrases.
// La barre de saisie de la V2 (texte jamais prononcé) est sautée.
// Base : reconstruction fidèle de la référence (voir RECONSTRUCTION.md).
// Format de la référence : 1080x1080 (carré), 30 i/s, 37,7 s. Chaque scène reprend la place, la taille, la couleur de fond,
// le mouvement de caméra et l'instant de la référence ; seul le contenu est adapté (texte de Zachary, accent violet ELZAK,
// icônes génériques à la place des logos de marques tierces).
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {DUREE3, WARP3} from './warp6';

export const FILM6 = {w: 1080, h: 1080, fps: 30, duree: DUREE3};
const FPS = 30;
/** instant film V3 -> instant des images V2 (linéaire par morceaux ; deux points au même instant = saut) */
const warp = (T: number) => {
  const w = WARP3;
  if (T <= w[0][0]) return w[0][1];
  for (let i = w.length - 1; i > 0; i--) {
    const [n0, o0] = w[i - 1], [n1, o1] = w[i];
    if (T >= n0 && T <= n1 && n1 > n0) return L(o0, o1, (T - n0) / (n1 - n0));
  }
  return w[w.length - 1][1];
};
/** pas d'images V2 entre deux images V3 (sert au flou de vitesse) ; au saut, pas normal */
let PAS = 1 / FPS;
const H = 'Hanken ELZAK', I = 'Inter ELZAK';
const V = '#5B4BF0', LAV = '#8C80FF', ENCRE = '#111114', BLANC_FOND = '#F6F5F8';

// ---------- outils de temps ----------
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (k: number) => 1 - Math.pow(1 - k, 4);            // sortie : rapide puis se pose
const ex = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)); // expo
const ei = (k: number) => k * k * k;                          // entrée qui accélère
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const pr = (t: number, a: number, d: number, e: (k: number) => number = eo) => e(cl((t - a) / d));
/** interpolation par images clés [t, v] avec lissage */
const cles = (t: number, k: [number, number][], e: (k: number) => number = eio) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return L(k[i - 1][1], k[i][1], e((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
let ctx: CanvasRenderingContext2D | null = null;
const mesure = (txt: string, font: string) => {
  if (typeof document === 'undefined') return txt.length * 20;
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  ctx!.font = font; return ctx!.measureText(txt).width;
};
const melange = (a: string, b: string, k: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(L(v, B[i], cl(k)))).join(',')})`;
};

// ---------- caméra avec flou de vitesse (flou directionnel proportionnel au déplacement par image) ----------
type Pose = {x?: number; y?: number; s?: number; r?: number; o?: number; f?: number};
const Cam: React.FC<{id: string; t: number; p: (t: number) => Pose; k?: number; ox?: number; oy?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({id, t, p, k = 0.5, ox = 540, oy = 540, style, children}) => {
    const a = p(t), b = p(t - PAS);
    const s = a.s ?? 1, sb = b.s ?? 1;
    const zoom = Math.abs(s - sb) / Math.max(0.2, s) * 500 * k;
    const bx = Math.min(140, Math.abs((a.x ?? 0) - (b.x ?? 0)) * k + zoom + (a.f ?? 0));
    const by = Math.min(140, Math.abs((a.y ?? 0) - (b.y ?? 0)) * k + zoom + (a.f ?? 0));
    const on = bx + by > 0.6;
    return (
      <>
        {on && <svg width={0} height={0} style={{position: 'absolute'}}><defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></defs></svg>}
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, opacity: a.o ?? 1, filter: on ? `url(#${id})` : undefined,
          transform: `translate(${a.x ?? 0}px, ${a.y ?? 0}px) scale(${s}) rotate(${a.r ?? 0}deg)`, ...style}}>{children}</div>
      </>
    );
  };

/** mot qui entre : flou → net, glisse légèrement, opacité */
const Mot: React.FC<{t: number; a: number; d?: number; dx?: number; dy?: number; flou?: number; sc?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({t, a, d = 0.3, dx = 0, dy = 26, flou = 16, sc = 0.9, style, children}) => {
    const k = pr(t, a, d);
    return <span style={{display: 'inline-block', opacity: cl(k * 2.2), filter: k < 1 ? `blur(${(1 - k) * flou}px)` : undefined,
      transform: `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) scale(${L(sc, 1, k)})`, ...style}}>{children}</span>;
  };

// ---------- pictogrammes au trait (génériques, dessinés) ----------
type Glyphe = 'code' | 'agenda' | 'horloge' | 'facture' | 'mail' | 'tableur' | 'bulle' | 'engrenage' | 'curseur' | 'photo' | 'mallette';
const dessine = (g: CanvasRenderingContext2D, t: Glyphe, coul: string) => {
  g.strokeStyle = coul; g.fillStyle = coul; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round';
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
  g.beginPath();
  switch (t) {
    case 'code': g.moveTo(190, 150); g.lineTo(100, 256); g.lineTo(190, 362); g.moveTo(322, 150); g.lineTo(412, 256); g.lineTo(322, 362); g.moveTo(286, 130); g.lineTo(226, 382); g.stroke(); break;
    case 'agenda': rr(110, 130, 292, 270, 40); g.beginPath(); g.moveTo(110, 210); g.lineTo(402, 210); g.moveTo(180, 100); g.lineTo(180, 160); g.moveTo(332, 100); g.lineTo(332, 160); g.stroke();
      [[180, 270], [256, 270], [332, 270], [180, 336], [256, 336]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); }); break;
    case 'horloge': g.arc(256, 256, 150, 0, 7); g.moveTo(256, 256); g.lineTo(256, 170); g.moveTo(256, 256); g.lineTo(320, 300); g.stroke(); break;
    case 'facture': rr(140, 100, 232, 312, 30); g.beginPath(); [180, 240, 300].forEach((y) => { g.moveTo(190, y); g.lineTo(322, y); }); g.moveTo(190, 360); g.lineTo(260, 360); g.stroke(); break;
    case 'mail': rr(100, 150, 312, 220, 34); g.beginPath(); g.moveTo(112, 170); g.lineTo(256, 280); g.lineTo(400, 170); g.stroke(); break;
    case 'tableur': rr(110, 120, 292, 272, 30); g.beginPath(); g.moveTo(110, 210); g.lineTo(402, 210); g.moveTo(110, 300); g.lineTo(402, 300); g.moveTo(210, 120); g.lineTo(210, 392); g.stroke(); break;
    case 'bulle': g.roundRect(110, 120, 292, 220, 60); g.moveTo(180, 338); g.lineTo(160, 410); g.lineTo(250, 340); g.stroke();
      [190, 256, 322].forEach((x) => { g.beginPath(); g.arc(x, 230, 18, 0, 7); g.fill(); }); break;
    case 'engrenage': g.arc(256, 256, 60, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 110, 256 + Math.sin(a) * 110); g.lineTo(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160); g.stroke(); } g.beginPath(); g.arc(256, 256, 112, 0, 7); g.stroke(); break;
    case 'curseur': g.moveTo(170, 110); g.lineTo(170, 380); g.lineTo(235, 320); g.lineTo(285, 410); g.lineTo(320, 392); g.lineTo(272, 304); g.lineTo(352, 300); g.closePath(); g.fill(); break;
    case 'photo': rr(100, 120, 312, 272, 80); g.beginPath(); g.arc(256, 256, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(350, 175, 16, 0, 7); g.fill(); break;
    case 'mallette': rr(100, 180, 312, 210, 36); g.beginPath(); g.roundRect(196, 120, 120, 70, 20); g.moveTo(100, 270); g.lineTo(412, 270); g.stroke(); break;
  }
};
const cacheGlyphe = new Map<string, string>();
const urlGlyphe = (t: Glyphe, coul: string) => {
  const cle = t + coul;
  if (!cacheGlyphe.has(cle) && typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = c.height = 512; dessine(c.getContext('2d')!, t, coul); cacheGlyphe.set(cle, c.toDataURL());
  }
  return cacheGlyphe.get(cle) ?? '';
};
/** icône d'application plate (style iOS) : fond dégradé + pictogramme */
const STYLES_ICONE: Record<string, [string, string, string]> = {
  violet: ['#8173FF', '#4A39E2', '#FFFFFF'], encre: ['#34343C', '#111114', '#FFFFFF'], blanc: ['#FFFFFF', '#E9E8EF', V],
  lavande: ['#C6BFFF', '#8C80FF', '#FFFFFF'], nuit: ['#3B2FB8', '#1B1460', '#C6BFFF'],
};
const Icone: React.FC<{g: Glyphe; st: keyof typeof STYLES_ICONE; taille: number; style?: React.CSSProperties}> = ({g, st, taille, style}) => {
  const [c1, c2, cg] = STYLES_ICONE[st];
  return (
    <div style={{width: taille, height: taille, borderRadius: taille * 0.235, background: `linear-gradient(160deg, ${c1}, ${c2})`,
      boxShadow: `0 ${taille * 0.08}px ${taille * 0.18}px rgba(30,20,80,0.22), inset 0 1px 0 rgba(255,255,255,0.5)`, position: 'relative', ...style}}>
      <img src={urlGlyphe(g, cg)} style={{position: 'absolute', inset: taille * 0.18, width: taille * 0.64, height: taille * 0.64}} />
    </div>
  );
};

// ---------- tuiles de verre 3D (accroche : remplacent les émojis 3D de la référence) ----------
const texGlyphe = (t: Glyphe) => { const c = document.createElement('canvas'); c.width = c.height = 512; dessine(c.getContext('2d')!, t, '#FFFFFF');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
const Environnement: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; }, [gl, scene]);
  return null;
};
const Tuile3D: React.FC<{glyphe: Glyphe; teinte: string; pos: [number, number, number]; rot: [number, number, number]; s: number}> = ({glyphe, teinte, pos, rot, s}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(2, 2, 0.62, 8, 0.36), []);
  const tex = useMemo(() => texGlyphe(glyphe), [glyphe]);
  return (
    <group position={pos} rotation={rot} scale={[s, s, s]}>
      <mesh scale={[0.86, 0.86, 0.5]} geometry={geo}><meshPhysicalMaterial color={teinte} roughness={0.35} clearcoat={1} clearcoatRoughness={0.2} /></mesh>
      <mesh position={[0, 0, 0.165]}><planeGeometry args={[1.25, 1.25]} /><meshBasicMaterial map={tex} alphaTest={0.4} toneMapped={false} /></mesh>
      <mesh geometry={geo}><meshPhysicalMaterial color={'#ffffff'} transmission={1} thickness={0.6} roughness={0.08} ior={1.45} clearcoat={1}
        clearcoatRoughness={0.05} attenuationColor={'#ECE9FF'} attenuationDistance={2} /></mesh>
    </group>
  );
};
const PX = 1080 / (2 * 20 * Math.tan((15 * Math.PI) / 180)); // pixels par unité (caméra z=20, fov 30)

// ---------- signature : robot ELZAK (tracé réel du logo d'elzak.ch, assets/logos/elzak-mark.svg) ----------
const COUL_LOGO = {oreilleG: '#16279B', oreilleD: '#3155CE', antenne: '#C93FD4', bout: '#DE72E8', arc: '#16279B', bras: '#16279B', tete: '#16279B', yeux: '#1360EE'};
const Robot: React.FC<{taille: number; coul?: string; couleur?: number; fond?: string; trait?: number}> = ({taille, coul = '#FFFFFF', couleur = 0, fond = 'transparent', trait = 1}) => {
  const c = (k: keyof typeof COUL_LOGO) => (couleur > 0 ? melange(coul, COUL_LOGO[k], couleur) : coul);
  const w = (n: number) => n * trait;
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible'}}>
      <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={c('oreilleG')} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={c('oreilleD')} />
      <path d="M32 13V6" stroke={c('antenne')} strokeWidth={w(2.6)} strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={c('bout')} />
      <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={c('arc')} strokeWidth={w(3)} strokeLinecap="round" />
      <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={c('bras')} strokeWidth={w(3.1)} strokeLinecap="round" />
      <rect x="14" y="17" width="36" height="32" rx="13" fill={fond} stroke={c('tete')} strokeWidth={w(3.1)} />
      <circle cx="25" cy="33" r="3.4" fill={c('yeux')} /><circle cx="39" cy="33" r="3.4" fill={c('yeux')} />
    </svg>
  );
};
/** robot au trait en dégradé (couleurs réelles du logo ELZAK), pour la fin (réf. : logo qui passe du blanc au dégradé) */
const RobotDegrade: React.FC<{taille: number; angle?: number}> = ({taille, angle = 0}) => {
  const g = 'url(#dz-degrade)';
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" style={{overflow: 'visible'}}>
      <defs><linearGradient id="dz-degrade" x1="6" y1="62" x2="58" y2="2" gradientUnits="userSpaceOnUse" gradientTransform={`rotate(${angle} 32 32)`}>
        <stop offset="0" stopColor="#4468DE" /><stop offset="0.45" stopColor="#7B5CF0" /><stop offset="0.75" stopColor="#C93FD4" /><stop offset="1" stopColor="#F0A6F7" />
      </linearGradient></defs>
      <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={g} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={g} />
      <path d="M32 13V6" stroke={g} strokeWidth="2.9" strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={g} />
      <path d="M9.5 34C9.5 19.5 19 13 32 13s22.5 6.5 22.5 21" stroke={g} strokeWidth="3.3" strokeLinecap="round" />
      <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={g} strokeWidth="3.4" strokeLinecap="round" />
      <rect x="14" y="17" width="36" height="32" rx="13" fill="#000" stroke={g} strokeWidth="3.4" />
      <circle cx="25" cy="33" r="3.4" fill={g} /><circle cx="39" cy="33" r="3.4" fill={g} />
    </svg>
  );
};
/** filigrane du compte : robot + @ZACHARY.CMJ (position de la référence : haut droite, ou bas gauche dans les scènes « barre ») */
const Filigrane: React.FC<{coul: string; o: number; bas?: boolean; dy?: number}> = ({coul, o, bas, dy = 0}) => {
  if (o <= 0.01) return null;
  const pseudo = <div style={{fontFamily: I, fontWeight: 700, fontSize: 29, letterSpacing: 0.6, color: coul, transform: 'scaleX(0.84)',
    transformOrigin: bas ? 'left center' : 'right center', whiteSpace: 'nowrap'}}>@ZACHARY.CMJ</div>;
  return bas ? (
    <div style={{position: 'absolute', left: 104, top: 643 + dy, opacity: o}}>
      <Robot taille={64} coul={coul} trait={1.15} /><div style={{marginTop: 26}}>{pseudo}</div>
    </div>
  ) : (
    <div style={{position: 'absolute', right: 106, top: 108, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
      <div style={{marginRight: -2}}><Robot taille={64} coul={coul} trait={1.15} /></div><div style={{marginTop: 22}}>{pseudo}</div>
    </div>
  );
};
const Etincelle: React.FC<{x: number; y: number; t: number; r?: number; o?: number}> = ({x, y, t, r = 0, o = 1}) => (
  <svg style={{position: 'absolute', left: x - t / 2, top: y - t / 2, opacity: o, transform: `rotate(${r}deg)`}} width={t} height={t} viewBox="0 0 100 100">
    <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill="#fff" />
  </svg>
);

// =====================================================================================================
// SCÈNE 1 — accroche 0,00–1,85 : « Salut, je suis développeur. » (réf. « Hey I'm a motion designer. »)
// =====================================================================================================
const S1: React.FC<{t: number}> = ({t}) => {
  const mots: [string, number, number][] = [['Salut,', 0.15, 0], ['je', 0.75, -14], ['suis', 0.86, 0], ['développeur.', 0.98, -10]];
  const cam = (u: number): Pose => ({x: cles(u, [[0, 50], [0.5, 40], [1.0, 0], [1.8, -14]]) + L(0, 1250, pr(u, 1.8, 0.14, ei)),
    s: cles(u, [[0, 1.06], [0.35, 0.92], [1.0, 1], [1.8, 1.02]])});
  const tuiles: {g: Glyphe; teinte: string; x: number; y: number; a: number; rot: [number, number, number]}[] = [
    {g: 'code', teinte: V, x: 144, y: 346, a: 0.3, rot: [0.3, 0.45, -0.12]}, {g: 'curseur', teinte: '#2B2B33', x: 913, y: 346, a: 0.55, rot: [0.25, -0.5, 0.1]},
    {g: 'bulle', teinte: LAV, x: 135, y: 688, a: -0.1, rot: [-0.25, 0.5, 0.08]}, {g: 'engrenage', teinte: '#3B2FB8', x: 895, y: 733, a: 0.32, rot: [-0.3, -0.45, -0.1]},
  ];
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <Cam id="c1" t={t} p={cam}>
        <ThreeCanvas width={1080} height={1080} camera={{position: [0, 0, 20], fov: 30}} gl={{alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}
          style={{position: 'absolute', inset: 0}}>
          <Environnement /><ambientLight intensity={0.5} /><directionalLight position={[2, 4, 5]} intensity={2.2} />
          {tuiles.map((p, i) => {
            const k = pr(t, p.a, 0.4, ex);
            const flot = Math.sin(t * 2.2 + i) * 0.06;
            return <Tuile3D key={i} glyphe={p.g} teinte={p.teinte} s={0.47 * L(0.2, 1, k)} pos={[(p.x - 540) / PX, -(p.y - 540) / PX + flot, 0]}
              rot={[p.rot[0] + (1 - k) * 1.2, p.rot[1] + (1 - k) * 2, p.rot[2]]} />;
          })}
        </ThreeCanvas>
        <div style={{position: 'absolute', left: 0, right: 0, top: 531 - 45, height: 90, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 17,
          fontFamily: H, fontWeight: 600, fontSize: 72, letterSpacing: -1, color: ENCRE}}>
          {mots.map(([m, a, dy], i) => {
            const pose = pr(t, a + 0.12, 0.35);
            return (
              <Mot key={i} t={t} a={a} d={0.22} dy={dy + 30} flou={16} sc={1.3}
                style={{color: melange(V, ENCRE, pr(t, a + 0.3, 0.3)), position: 'relative', top: (1 - pose) * dy}}>{m}</Mot>
            );
          })}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 2 — nom 1,70–3,70 : « je m'appelle Zachary » (fond dégradé saturé, étincelles)
// =====================================================================================================
const FOND_NOM = `radial-gradient(75% 75% at 38% 62%, #5B4BF0 0%, #7466F6 42%, #A59CFF 78%, #D9D5FF 100%)`;
const S2: React.FC<{t: number}> = ({t}) => {
  const cam = (u: number): Pose => ({x: L(-1250, 0, pr(u, 1.8, 0.3, ex)), s: cles(u, [[1.95, 1], [3.6, 1.06]])});
  const mots: [string, number, number][] = [['je', 1.93, -8], ['m\'appelle', 2.03, 10], ['Zachary', 2.14, -6]];
  const sortie = (i: number) => pr(t, 3.2 + i * 0.08, 0.3, ei);
  const et: [number, number, number, number][] = [[160, 492, 34, 2.0], [178, 640, 52, 2.1], [915, 494, 40, 2.2], [925, 652, 74, 2.15]];
  return (
    <AbsoluteFill>
      <Cam id="c2" t={t} p={cam}>
        <div style={{position: 'absolute', left: -200, top: -200, width: 1480, height: 1480, background: FOND_NOM}} />
        {et.map(([x, y, s, a], i) => <Etincelle key={i} x={x} y={y} t={s * L(0.2, 1, pr(t, a, 0.35)) * (1 + 0.12 * Math.sin(t * 7 + i))} r={t * 40 + i * 20}
          o={pr(t, a, 0.2) * (1 - pr(t, 3.35, 0.25))} />)}
        <div style={{position: 'absolute', left: 0, right: 0, top: 517 - 50, height: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20,
          fontFamily: H, fontWeight: 700, fontSize: 76, letterSpacing: -1.5, color: '#FFFFFF'}}>
          {mots.map(([m, a, dy], i) => (
            <span key={i} style={{display: 'inline-block', transform: `translateY(${dy - sortie(i) * 60}px)`, opacity: 1 - sortie(i), filter: sortie(i) > 0 ? `blur(${sortie(i) * 18}px)` : undefined}}>
              <Mot t={t} a={a} dy={40} flou={18}>{m}</Mot>
            </span>
          ))}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 3 — défi 3,55–5,25 : pilule noire « mon défi » + anneau de 10 icônes en orbite 3D
// =====================================================================================================
const FOND_PALE = `radial-gradient(70% 60% at 12% 88%, rgba(170,160,255,0.55) 0%, rgba(170,160,255,0) 70%), radial-gradient(50% 40% at 25% 25%, #FFFFFF 0%, rgba(255,255,255,0) 100%), #EEEDF6`;
const ANNEAU: [Glyphe, keyof typeof STYLES_ICONE][] = [['agenda', 'blanc'], ['horloge', 'violet'], ['facture', 'blanc'], ['mail', 'nuit'], ['tableur', 'encre'],
  ['bulle', 'lavande'], ['code', 'violet'], ['engrenage', 'encre'], ['curseur', 'blanc'], ['photo', 'lavande']];
const S3: React.FC<{t: number}> = ({t}) => {
  const theta = (u: number) => -2.6 * (1 - ex(cl((u - 4.02) / 1.0))) + (u - 4.02) * 0.35;
  const rayon = (u: number) => L(560, 315, pr(u, 4.05, 0.55, ex));
  const recul = pr(t, 5.05, 0.3, ei); // l'ensemble rapetisse (réf. 5,0 s)
  const larg = L(60, 360, pr(t, 3.6, 0.35, ex));
  return (
    <AbsoluteFill style={{background: FOND_PALE}}>
      <Cam id="c3" t={t} p={(u) => ({s: L(1, 0.5, pr(u, 5.05, 0.3, ei)), x: L(0, -40, pr(u, 5.05, 0.3, ei)), o: 1 - pr(u, 5.2, 0.15)})}>
        {/* anneau d'icônes : perspective (y écrasé), flou selon la vitesse angulaire */}
        {ANNEAU.map(([g, st], i) => {
          const a = theta(t) + (i / ANNEAU.length) * Math.PI * 2;
          const ab = theta(t - PAS) + (i / ANNEAU.length) * Math.PI * 2;
          const R = rayon(t), Rb = rayon(t - PAS);
          const x = 540 + R * Math.cos(a), y = 540 + R * 0.82 * Math.sin(a);
          const xb = 540 + Rb * Math.cos(ab), yb = 540 + Rb * 0.82 * Math.sin(ab);
          const prof = (Math.sin(a) + 1) / 2; // 0 = fond, 1 = devant
          const v = Math.hypot(x - xb, y - yb);
          const apparait = pr(t, 4.04 + i * 0.025, 0.3);
          const taille = 128 * L(0.82, 1.1, prof) * L(0.5, 1, apparait);
          return (
            <div key={i} style={{position: 'absolute', left: x - taille / 2, top: y - taille / 2, opacity: apparait, zIndex: Math.round(prof * 10),
              filter: `blur(${Math.min(26, v * 0.28 + (1 - prof) * 1.2 + recul * 6)}px)`,
              transform: `perspective(700px) rotateY(${Math.cos(a) * -38}deg) rotateX(${Math.sin(a) * 14}deg)`}}>
              <Icone g={g} st={st} taille={taille} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 540 - larg / 2, top: 540 - 36, width: larg, height: 72, borderRadius: 24, background: '#0D0D10', zIndex: 5,
          boxShadow: '0 10px 26px rgba(0,0,0,0.25)', filter: `blur(${(1 - pr(t, 3.6, 0.3)) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: I, fontWeight: 600, fontSize: 32, color: '#FFFFFF', overflow: 'hidden', whiteSpace: 'nowrap'}}>
          <Mot t={t} a={3.72} dy={0} dx={-20} flou={10} sc={1}>mon défi</Mot>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 4 — compteur 5,10–7,10 : carte grise, pilule « − 180 h + » qui se remplit, halo, « travail d'un employé »
// =====================================================================================================
const S4: React.FC<{t: number}> = ({t}) => {
  const val = Math.round(L(140, 180, pr(t, 5.25, 0.85, eio)));
  const rempl = pr(t, 5.65, 0.5, eio);
  const etiquette = "travail d'un employé";
  const nb = Math.floor(cl((t - 5.85) / 0.45) * etiquette.length);
  const halo = pr(t, 6.05, 0.6);
  const cam = (u: number): Pose => ({s: cles(u, [[5.2, 0.52], [5.95, 0.62], [6.45, 1.0], [7.08, 1.02], [7.33, 0.6]]), y: cles(u, [[5.2, 0], [6.45, 0], [6.95, 8], [7.33, 30]])});
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <Cam id="c4" t={t} p={cam}>
        <div style={{position: 'absolute', left: 540 - 315, top: 560 - 292, width: 630, height: 585, borderRadius: 96, background: '#E8E7EC', opacity: pr(t, 5.2, 0.12),
          boxShadow: `0 0 ${L(0, 150, halo)}px ${L(0, 40, halo)}px rgba(91,75,240,${0.42 * halo}), 0 18px 40px rgba(20,16,60,0.10)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 72, textAlign: 'center', fontFamily: H, fontWeight: 700, fontSize: 46, color: ENCRE, height: 60}}>
            {etiquette.slice(0, nb)}
          </div>
          <div style={{position: 'absolute', left: 22, top: 168, width: 586, height: 180, borderRadius: 40, background: '#A6A5AE', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${rempl * 100}%`, background: `linear-gradient(90deg, #6A5BFA, ${V})`}} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', color: '#FFFFFF',
              fontFamily: I}}>
              <span style={{fontSize: 92, fontWeight: 300, marginTop: -10}}>−</span>
              <span style={{fontFamily: H, fontSize: 104, fontWeight: 700, letterSpacing: -2, fontVariantNumeric: 'tabular-nums'}}>{val} h</span>
              <span style={{fontSize: 80, fontWeight: 300, marginTop: -6}}>+</span>
            </div>
          </div>
          <div style={{position: 'absolute', left: 40, right: 40, top: 378, display: 'flex', justifyContent: 'space-between', fontFamily: I, fontWeight: 500, fontSize: 40, color: '#6B6A73'}}>
            <span>0 h</span><span>180 h</span>
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 5 — frappe 7,10–9,20 : fond sombre + lumière violette, curseur lumineux, « en un mois, environ 180 heures »
// =====================================================================================================
const S5: React.FC<{t: number}> = ({t}) => {
  const txt = 'en un mois, environ 180 heures';
  const font = `600 84px "${H}"`;
  const n = Math.floor(cl((t - 7.5) / 0.9) * txt.length);
  const w = mesure(txt.slice(0, n), font);
  const lum = pr(t, 7.36, 0.6);
  const caretH = L(340, 150, pr(t, 7.33, 0.35, ex));
  const camX = (u: number) => { const q = cl((u - 7.5) / 0.9) * txt.length; const nn = Math.floor(q); const ww = L(mesure(txt.slice(0, nn), font), mesure(txt.slice(0, nn + 1), font), q - nn); return -Math.max(0, 160 + ww - 780); };
  const sortie = pr(t, 8.92, 0.25, ei);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: lum, background: `linear-gradient(200deg, rgba(118,100,255,0.95) 0%, rgba(78,60,215,0.62) 24%, rgba(34,24,100,0.42) 48%, rgba(0,0,0,0) 72%)`}} />
      <Cam id="c5" t={t} p={(u) => ({x: camX(u) - 120 * pr(u, 8.92, 0.3, ei), y: 120 * pr(u, 8.92, 0.3, ei), f: 18 * pr(u, 8.92, 0.3, ei), o: 1 - pr(u, 9.1, 0.2)})} k={0.25}>
        <div style={{position: 'absolute', left: 160, top: 540 - 58, height: 116, display: 'flex', alignItems: 'center', fontFamily: H, fontWeight: 600, fontSize: 84,
          letterSpacing: -0.5, whiteSpace: 'nowrap', color: 'transparent', backgroundImage: 'linear-gradient(90deg, #8E8AA6, #E6E2F5)', WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>
          {txt.slice(0, n)}
        </div>
        <div style={{position: 'absolute', left: 160 + w + 10, top: 540 - caretH / 2, width: 13, height: caretH, borderRadius: 6, background: '#B8AFFF',
          opacity: (n < txt.length || Math.floor(t * 2.5) % 2 === 0) ? 1 - sortie : 0.15,
          boxShadow: '0 0 16px 4px rgba(140,128,255,0.9), 0 0 44px 10px rgba(91,75,240,0.7)'}} />
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 6 — barre de saisie 9,10–13,80 : barre plus large que l'image, surlignage qui suit la frappe, menu déroulant
// =====================================================================================================
const FOND_BARRE = `radial-gradient(95% 80% at 0% 100%, rgba(66,58,215,0.9) 0%, rgba(38,32,140,0.55) 36%, rgba(10,8,40,0.2) 62%, rgba(0,0,0,0) 80%), #030306`;
const PHRASE = "Ce que j'aime le plus : créer des outils pour les entreprises";
const FONT_BARRE = `500 40px "${I}"`;
const BARRE_W = 1420, BARRE_H = 368;
const S6: React.FC<{t: number}> = ({t}) => {
  const p = (u: number) => cl((u - 9.55) / 2.2) * PHRASE.length;
  const n = Math.floor(p(t));
  const caretX = 62 + mesure(PHRASE.slice(0, n), FONT_BARRE);
  const barreX = (u: number) => {
    const q = p(u - 0.12), qn = Math.floor(q);
    const cx = 62 + L(mesure(PHRASE.slice(0, qn), FONT_BARRE), mesure(PHRASE.slice(0, qn + 1), FONT_BARRE), q - qn);
    const suivi = 112 - Math.max(0, 112 + cx - 840);
    return L(suivi, 520 - (BARRE_W - 350), pr(u, 11.6, 0.3, eio)); // pan vers le menu (réf. 12,0 s)
  };
  const barreY = (u: number) => L(418, 360, pr(u, 11.6, 0.3, eio)) + L(60, 0, pr(u, 9.25, 0.3, ex));
  const fin = pr(t, 13.58, 0.2, ei); // la barre se replie en barre de pilules
  const sel = t < 12.5 ? 0 : t < 13.0 ? 1 : 2;
  const menu = pr(t, 11.95, 0.22);
  const fenetre = 13;
  return (
    <AbsoluteFill style={{background: FOND_BARRE}}>
      <Cam id="c6" t={t} p={(u) => ({x: barreX(u), y: barreY(u), o: pr(u, 9.25, 0.2) * (1 - pr(u, 13.62, 0.16)), f: 10 * pr(u, 13.58, 0.2, ei)})} ox={0} oy={0} k={0.15}>
        <div style={{position: 'absolute', left: 0, top: 0, width: BARRE_W, height: BARRE_H, borderRadius: 72, background: 'rgba(78,80,98,0.62)',
          border: '1.5px solid rgba(255,255,255,0.08)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', transform: `scaleY(${L(1, 0.45, fin)})`, transformOrigin: 'left center'}}>
          <div style={{position: 'absolute', left: 62, top: 88, fontFamily: I, fontWeight: 500, fontSize: 40, whiteSpace: 'nowrap', opacity: 1 - fin}}>
            <span style={{color: '#E8E8EE'}}>{PHRASE.slice(0, Math.max(0, n - fenetre))}</span>
            <span style={{color: LAV}}>{PHRASE.slice(Math.max(0, n - fenetre), n)}</span>
            <span style={{color: 'rgba(200,200,215,0.32)'}}>{PHRASE.slice(n)}</span>
          </div>
          <div style={{position: 'absolute', left: caretX - 1, top: 84, width: 4, height: 56, borderRadius: 2, background: LAV, boxShadow: `0 0 12px ${LAV}`,
            opacity: (1 - fin) * (Math.floor(t * 2.4) % 2 === 0 || (n > 0 && n < PHRASE.length) ? 1 : 0.2)}} />
          {/* barre d'outils (générique) */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 76, opacity: 1 - fin, fontFamily: I, color: '#E8E8EE'}}>
            <div style={{position: 'absolute', left: 104, top: -12, fontSize: 96, fontWeight: 200, lineHeight: '96px'}}>+</div>
            <div style={{position: 'absolute', left: 216, top: 6, width: 176, height: 64, borderRadius: 32, background: 'rgba(91,75,240,0.38)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 34}}>
              <svg width="34" height="30" viewBox="0 0 34 30"><rect x="2" y="2" width="30" height="26" rx="6" stroke="#D8D4FF" strokeWidth="3" fill="none" /><path d="M6 24l8-9 6 6 4-4 6 7" stroke="#D8D4FF" strokeWidth="3" fill="none" strokeLinejoin="round" /></svg>
              <span style={{fontSize: 36, color: '#D8D4FF'}}>×</span>
            </div>
            <div style={{position: 'absolute', right: 300, top: 8, width: 148, height: 60, borderRadius: 18, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 26}}>
              Auto <svg width="20" height="12" viewBox="0 0 20 12"><path d="M2 2l8 8 8-8" stroke="#E8E8EE" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
            </div>
            <svg style={{position: 'absolute', right: 192, top: 10}} width="40" height="56" viewBox="0 0 40 56"><rect x="11" y="2" width="18" height="32" rx="9" stroke="#E8E8EE" strokeWidth="3.4" fill="none" /><path d="M4 26c0 9 7 16 16 16s16-7 16-16M20 42v10" stroke="#E8E8EE" strokeWidth="3.4" fill="none" strokeLinecap="round" /></svg>
            <div style={{position: 'absolute', right: 70, top: 6, width: 64, height: 64, borderRadius: 32, background: V, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width="30" height="34" viewBox="0 0 30 34"><path d="M15 31V4M4 14L15 3l11 11" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            {/* menu déroulant (réf. « Right now / I have / zero clients ») */}
            {menu > 0 && (
              <div style={{position: 'absolute', right: 262, top: 84, width: 250, borderRadius: 16, background: '#1B1A24', border: '1px solid rgba(255,255,255,0.06)',
                padding: 8, opacity: menu * (1 - fin), transform: `translateY(${(1 - menu) * -16}px)`, fontSize: 31}}>
                {["Aujourd'hui", 'je pars', 'de zéro'].map((m, i) => (
                  <div key={m} style={{height: 72, borderRadius: 10, display: 'flex', alignItems: 'center', paddingLeft: 18,
                    background: i === sel ? 'rgba(91,75,240,0.42)' : 'transparent', color: i === sel ? '#FFFFFF' : 'rgba(232,232,238,0.75)'}}>{m}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 7 — pilules 13,70–15,95 : « Pas d'audience / Pas d'agence / Juste moi », zoom, puis iris vers le blanc
// =====================================================================================================
const S7Contenu: React.FC<{t: number}> = ({t}) => {
  const items = ["Pas d'audience", "Pas d'agence", 'Juste moi'];
  const pos = cles(t, [[13.47, 0], [14.05, 0], [14.25, 1], [14.5, 1], [14.68, 2]], eio);
  const W = 832, x0 = 124;
  const entre = pr(t, 13.65, 0.3, ex);
  const cam = (u: number): Pose => ({x: cles(u, [[13.8, 30], [15.25, -60], [15.5, -390]], (k) => eo(k)), s: cles(u, [[15.25, 1], [15.5, 1.95]], (k) => eo(k)),
    y: L(-40, 0, pr(u, 13.65, 0.3, ex))});
  return (
    <AbsoluteFill style={{background: FOND_BARRE}}>
      <Cam id="c7" t={t} p={cam} ox={540} oy={551} k={0.1}>
        <div style={{position: 'absolute', left: x0, top: 551 - 81, width: W, height: 162, borderRadius: 81, background: 'rgba(150,160,210,0.32)',
          border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 60px rgba(0,0,0,0.35)',
          opacity: entre, transform: `scaleX(${L(1.25, 1, entre)}) scaleY(${L(1.6, 1, entre)})`, filter: entre < 1 ? `blur(${(1 - entre) * 12}px)` : undefined}}>
          <div style={{position: 'absolute', top: 36, height: 90, width: 236, left: 22 + pos * 276, borderRadius: 45, background: 'rgba(255,255,255,0.16)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)'}} />
          {items.map((m, i) => (
            <div key={m} style={{position: 'absolute', top: 0, bottom: 0, left: 22 + i * 276, width: 236, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: I, fontWeight: 500, fontSize: 31, color: Math.abs(pos - i) < 0.5 ? '#FFFFFF' : 'rgba(235,235,245,0.78)'}}>{m}</div>
          ))}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};
const S7: React.FC<{t: number}> = ({t}) => {
  const k = pr(t, 15.76, 0.22, ei);
  const r = L(1150, 0, k);
  if (k <= 0) return <S7Contenu t={t} />;
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <AbsoluteFill style={{transform: `scale(${L(1, 0.55, k)})`, transformOrigin: '540px 540px',
        WebkitMaskImage: `radial-gradient(circle ${r / L(1, 0.55, k)}px at 540px 540px, #000 92%, transparent 100%)`,
        maskImage: `radial-gradient(circle ${r / L(1, 0.55, k)}px at 540px 540px, #000 92%, transparent 100%)`}}>
        <S7Contenu t={t} />
        <Filigrane coul="#FFFFFF" o={1} bas />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 8 — bulles 15,90–19,40 : « Et une obsession : » / « que l'IA fasse les tâches ennuyeuses » + « Lu 15:15 »
// =====================================================================================================
const Bulle: React.FC<{t: number; a: number; texte: string; x: number; y: number}> = ({t, a, texte, x, y}) => {
  const k = pr(t, a, 0.4, ex);
  const w = mesure(texte, `500 37px "${I}"`) + 64;
  return (
    <div style={{position: 'absolute', left: x - w, top: y - 50, width: w, height: 100, opacity: cl(k * 3), transformOrigin: 'right bottom',
      transform: `scale(${L(1.6, 1, k)})`, filter: k < 1 ? `blur(${(1 - k) * 22}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: `linear-gradient(180deg, #6B5CFA, ${V})`}} />
      <svg style={{position: 'absolute', right: -12, bottom: -2}} width="40" height="34" viewBox="0 0 40 34"><path d="M0 0C6 14 18 26 40 32C24 34 8 30 0 22Z" fill={V} /></svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: I, fontWeight: 500, fontSize: 37, color: '#fff', whiteSpace: 'nowrap'}}>
        <Mot t={t} a={a + 0.08} dy={10} flou={8} sc={1}>{texte}</Mot>
      </div>
    </div>
  );
};
const S8: React.FC<{t: number}> = ({t}) => {
  const monte = pr(t, 16.83, 0.35, eio);
  const B1 = "Et une obsession : que l'IA", B2 = 'fasse les tâches ennuyeuses';
  const droite = 540 + (mesure(B1, `500 37px "${I}"`) + 64) / 2; // bord droit des bulles
  const cam = (u: number): Pose => ({s: cles(u, [[15.9, 1.05], [16.6, 1], [18.9, 1.04], [19.2, 1.1], [19.42, 2.3]], (k) => k), y: cles(u, [[15.9, 0], [19.0, 0], [19.4, -30]]) + 6 * Math.sin(u * 1.3), x: 5 * Math.sin(u * 0.9),
    o: 1 - pr(u, 19.39, 0.05)});
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <Cam id="c8" t={t} p={cam} k={0.35}>
        <Bulle t={t} a={15.98} texte={B1} x={droite} y={L(538, 452, monte)} />
        <Bulle t={t} a={16.85} texte={B2} x={droite} y={L(700, 590, monte)} />
        <div style={{position: 'absolute', right: 1080 - droite + 10, top: L(L(606, 520, monte), 668, pr(t, 16.93, 0.2)), fontFamily: I, fontWeight: 500, fontSize: 26,
          color: '#8E8D96', opacity: pr(t, 16.4, 0.3)}}>Lu 15:15</div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 9 — réseaux 19,40–22,65 : « Je poste sur » + carte carrousel (icônes génériques + noms), flèches, curseur
// =====================================================================================================
const FOND_RES = `linear-gradient(180deg, #F7F6FA 0%, #ECE9FB 35%, #CFC8FA 100%)`;
const Fleche: React.FC<{x: number; y: number; dir: 1 | -1; s?: number}> = ({x, y, dir, s = 1}) => (
  <div style={{position: 'absolute', left: x - 32, top: y - 32, width: 64, height: 64, borderRadius: 32, background: V, transform: `scale(${s})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(91,75,240,0.35)'}}>
    <svg width="22" height="30" viewBox="0 0 22 30"><path d={dir > 0 ? 'M5 4l11 11L5 26' : 'M17 4L6 15l11 11'} stroke="#fff" strokeWidth="4.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const S9: React.FC<{t: number}> = ({t}) => {
  const mots: [string, number, string, number][] = [['Je', 19.44, '#3FA36B', -40], ['poste', 19.56, V, 20], ['sur', 19.7, '#2A1F8F', -30]];
  const posee = pr(t, 19.95, 0.35);
  const monte = pr(t, 20.15, 0.4, eio);
  const carte = pr(t, 20.2, 0.35, ex);
  const clic = Math.max(0, 1 - Math.abs(t - 21.45) / 0.08);
  const reseau = t < 21.48 ? 0 : 1;
  const bascule = pr(t, 21.48, 0.22, ex);
  const cam = (u: number): Pose => ({s: L(1, 0.72, pr(u, 22.25, 0.4, eio)) * (1 + 0.025 * cl((u - 20.3) / 2)), y: 4 * Math.sin(u * 1.4), o: 1 - pr(u, 22.88, 0.12), f: 3 * pr(u, 22.3, 0.35)});
  const cy = 652;
  return (
    <AbsoluteFill style={{background: FOND_RES}}>
      <AbsoluteFill style={{background: BLANC_FOND, opacity: pr(t, 22.28, 0.35)}} />
      <Cam id="c9" t={t} p={cam}>
        <div style={{position: 'absolute', left: 0, right: 0, top: L(520, 342, monte) - 42, height: 84, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16,
          fontFamily: H, fontWeight: 700, fontSize: L(84, 72, monte), letterSpacing: -1}}>
          {mots.map(([m, a, c, dy], i) => (
            <span key={i} style={{display: 'inline-block', position: 'relative', top: (1 - posee) * dy, color: melange(c, ENCRE, posee)}}>
              <Mot t={t} a={a} dy={-70} flou={14} sc={1.1}>{m}</Mot>
            </span>
          ))}
        </div>
        {carte > 0 && (
          <>
            <div style={{position: 'absolute', left: 540 - 158, top: cy - 146, width: 316, height: 292, borderRadius: 52, background: '#FFFFFF', opacity: cl(carte * 2),
              boxShadow: '0 18px 46px rgba(40,30,110,0.16)', transform: `scale(${L(0.7, 1, carte)})`, filter: carte < 1 ? `blur(${(1 - carte) * 14}px)` : undefined}}>
              <div style={{position: 'absolute', left: 38, right: 38, bottom: 30, height: 112, borderRadius: 26, background: '#EDECF2'}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22,
                opacity: reseau === 1 ? bascule : 1, transform: reseau === 1 ? `translateX(${(1 - bascule) * 60}px)` : undefined}}>
                <Icone g={reseau === 0 ? 'photo' : 'mallette'} st={reseau === 0 ? 'violet' : 'encre'} taille={150} />
                <div style={{fontFamily: I, fontWeight: 600, fontSize: 28, color: '#3A3944'}}>{reseau === 0 ? 'Instagram' : 'LinkedIn'}</div>
              </div>
            </div>
            <div style={{opacity: pr(t, 20.4, 0.25)}}>
              <Fleche x={540 - 262} y={cy} dir={-1} />
              <Fleche x={540 + 262} y={cy} dir={1} s={1 - clic * 0.15} />
              {/* curseur générique */}
              <svg style={{position: 'absolute', left: 540 + 262 + cles(t, [[20.5, 60], [21.3, 6]]), top: cy + cles(t, [[20.5, 70], [21.3, 6]])}} width="46" height="56" viewBox="0 0 46 56">
                <path d="M4 3v42l11-10 8 18 8-3.6-8-17.6h15z" fill="#111114" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </div>
          </>
        )}
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 10 — 22,60–24,15 : « Je crée » (fond clair) — SCÈNE 11 — 24,10–25,25 : noir « je poste jusqu'à ce qu'un logiciel »
// =====================================================================================================
const S10: React.FC<{t: number}> = ({t}) => {
  const sortie = pr(t, 23.78, 0.25, ei);
  const lettres = 'crée'.split('');
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <Cam id="c10" t={t} p={(u) => ({x: cles(u, [[22.72, -50], [23.4, 0], [23.5, 6]]) + 80 * pr(u, 23.5, 0.14, ei), s: L(1, 0.35, pr(u, 23.5, 0.16, ei)), y: 260 * pr(u, 23.5, 0.16, ei)})} k={0.3}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 526 - 60, height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22,
          fontFamily: H, fontWeight: 800, fontSize: 96, letterSpacing: -2, opacity: 1 - pr(t, 23.63, 0.03)}}>
          <Mot t={t} a={22.9} dx={-80} dy={0} flou={22} sc={1.4} style={{color: ENCRE}}>Je</Mot>
          <span style={{color: V}}>{lettres.map((l, i) => <Mot key={i} t={t} a={23.17 + i * 0.05} dx={60} dy={-20} flou={18} sc={1.6}>{l}</Mot>)}</span>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};
const S11: React.FC<{t: number}> = ({t}) => {
  const mots: [string, number, string][] = [['je', 23.6, '#FFFFFF'], ['poste', 23.7, LAV], ["jusqu'à", 24.0, '#FFFFFF'], ['ce', 24.2, '#FFFFFF'], ["qu'un", 24.25, '#FFFFFF'], ['logiciel', 24.33, LAV]];
  const font = `700 80px "${H}"`;
  const esp = 22;
  const largeurs = mots.map(([m]) => mesure(m, font));
  const xs: number[] = []; largeurs.reduce((acc, w, i) => { xs[i] = acc; return acc + w + esp; }, 0);
  const total = xs[xs.length - 1] + largeurs[largeurs.length - 1];
  // caméra : centrée sur « je poste », puis pan vers la fin de ligne (réf. 24,5–25,25)
  const camX = (u: number) => cles(u, [[23.6, 540 - (xs[1] + largeurs[1]) / 2 - 40], [23.95, 540 - (xs[1] + largeurs[1]) / 2 - 20], [24.3, 1000 - total], [24.55, 960 - total]], eio)
    - 700 * pr(u, 24.55, 0.13, ei);
  const fr = Math.round(t * FPS);
  const blanc = t < 24.37 || fr === 737 || fr === 739; // réf. : blanc jusqu'à 24,37 puis éclairs blancs 24,80 et 24,87
  return (
    <AbsoluteFill style={{background: blanc ? BLANC_FOND : '#000'}}>
      <Cam id="c11" t={t} p={(u) => ({x: camX(u), y: cles(u, [[23.6, 0], [23.95, 0], [24.3, -20]])})} k={0.5}>
        <div style={{position: 'absolute', left: 0, top: 540 - 50, height: 100, fontFamily: H, fontWeight: 700, fontSize: 80, letterSpacing: -1, whiteSpace: 'nowrap'}}>
          {mots.map(([m, a, c], i) => (
            <span key={i} style={{position: 'absolute', left: xs[i], top: 0, color: blanc ? (c === LAV ? V : ENCRE) : c}}>
              <Mot t={t} a={a - 0.04} dx={i >= 2 ? 50 : 0} dy={i >= 2 ? -40 : 16} flou={14} sc={1.15}>{m}</Mot>
            </span>
          ))}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 12 — 25,20–27,25 : un mot à la fois (fasse / le mois / d'un employé) — SCÈNE 13 — 27,00–29,90 : calendrier
// =====================================================================================================
const S12: React.FC<{t: number}> = ({t}) => {
  const mots: [string, number][] = [['fasse', 24.6], ['le mois', 24.97], ["d'un employé", 25.27]];
  let i = 0; mots.forEach(([, a], k) => { if (t >= a) i = k; });
  const [m, a] = mots[i];
  const k = pr(t, a - 0.034, 0.12, ex); // V3 : le mot est déjà là à l'image du changement (pas d'image vide)
  const carre = pr(t, 26.85, 0.18);       // le mot devient un rectangle lavande (réf. 27,0 s)
  const point = pr(t, 27.04, 0.2, eio);   // … qui se réduit en point violet
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      {point < 1 && (
        <div style={{position: 'absolute', left: 540, top: 572, transform: `translate(-50%, -50%) scale(${L(1, 0.12, point) * (1 + 0.05 * cl(t - a))})`, opacity: 1 - pr(t, 27.25, 0.02)}}>
          <div style={{padding: `${L(0, 140, carre)}px ${L(0, 60, carre)}px`, borderRadius: L(0, 36, carre), background: point > 0 ? melange('#D2CDFB', V, point) : `rgba(160,150,255,${0.42 * carre})`}}>
            <div style={{fontFamily: H, fontWeight: 800, fontSize: 112, letterSpacing: -2, color: ENCRE, whiteSpace: 'nowrap', opacity: cl(k * 3) * (1 - point),
              transform: `scale(${L(1.25, 1, k)})`, filter: `blur(${(1 - k) * 12 + point * 6}px)`, textShadow: '0 8px 14px rgba(0,0,0,0.32)'}}>{m}</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const S13: React.FC<{t: number}> = ({t}) => {
  // position écran de la colonne 0 (images clés relevées sur la référence 27,75 → 29,75 s)
  const xd = (u: number) => cles(u, [[27.25, 540], [27.5, 522], [28.0, 403], [28.5, 277], [28.875, 1000], [29.0, 889], [29.5, 666], [29.875, 560], [30.1, 520]], eio);
  const sc = (u: number) => cles(u, [[28.5, 1], [29.0, 1.2]]);
  const colU = (u: number) => cles(u, [[28.58, 0], [28.92, 7]], eio);
  const COL = 170, cy = 570, ROW = 250;
  const col = colU(t);       // le point voyage de 15 à 22
  const dPoint = cles(t, [[27.24, 46], [27.5, 86], [27.75, 166]], eo);
  const bande = pr(t, 27.72, 0.3);
  const rangs = pr(t, 27.85, 0.3);
  const sortie = pr(t, 29.78, 0.25);
  const nombres: {n: number; c: number; r: number}[] = [];
  for (let c = 0; c < 8; c++) { nombres.push({n: 7 + c, c, r: -1}); nombres.push({n: 15 + c, c, r: 0}); if (23 + c <= 30) nombres.push({n: 23 + c, c, r: 1}); }
  const qu = t > 28.93;
  return (
    <AbsoluteFill style={{background: BLANC_FOND}}>
      <Cam id="c13" t={t} p={(u) => ({x: xd(u) - 540 - sc(u) * colU(u) * COL, s: sc(u), f: 8 * sortie})} k={0.12} ox={540} oy={570} style={{opacity: 1 - 0.65 * sortie}}>
        <div style={{position: 'absolute', left: 540, top: cy - 67, width: L(0, 2400, bande), height: 134, background: 'rgba(140,128,255,0.20)', borderRadius: 67}} />
        {nombres.map(({n, c, r}) => {
          if (r === 0 && c === Math.round(col)) return null;
          const a = r === 0 ? 27.78 + c * 0.05 : 27.85 + c * 0.04 + (r > 0 ? 0.05 : 0);
          const k = r === 0 ? pr(t, a, 0.3) : rangs * pr(t, a, 0.3);
          return (
            <div key={`${n}-${r}`} style={{position: 'absolute', left: 540 + c * COL - 60, width: 120, top: cy + r * ROW - 40 + (1 - k) * 30 * (r || 1), height: 80, textAlign: 'center',
              fontFamily: I, fontWeight: 500, fontSize: 70, color: r === 0 ? '#7366F0' : ENCRE, opacity: cl(k * 1.5), filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined}}>{n}</div>
          );
        })}
        <div style={{position: 'absolute', left: 540 + col * COL - dPoint / 2, top: cy - dPoint / 2, width: dPoint, height: dPoint, borderRadius: '50%', background: V,
          boxShadow: '0 10px 30px rgba(91,75,240,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: I, fontWeight: 600,
          fontSize: dPoint * 0.4}}>
          {t > 27.4 ? (qu ? <span style={{fontWeight: 700, fontSize: dPoint * 0.5}}>?</span> : 15 + Math.round(col)) : ''}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// SCÈNE 14 — 29,85–32,20 : noir « Et c'est ça qui est excitant » + zoom radial — SCÈNE 15 — fin 32,20–37,70
// =====================================================================================================
const S14: React.FC<{t: number}> = ({t}) => {
  const mots: [string, number, string][] = [['Et', 29.95, '#fff'], ["c'est", 30.08, '#fff'], ['ça', 30.22, '#fff'], ['qui', 30.38, '#fff'], ['est', 30.5, '#fff'], ['excitant', 30.62, LAV]];
  const font = `700 104px "${H}"`;
  const esp = 26;
  const larg = mots.map(([m]) => mesure(m, font));
  const xs: number[] = []; larg.reduce((acc, w, i) => { xs[i] = acc; return acc + w + esp; }, 0);
  const total = xs[5] + larg[5];
  const camX = (u: number) => cles(u, [[30.03, 260], [30.4, 120], [31.05, 980 - total], [31.95, 900 - total]], eio);
  const zoom = pr(t, 31.98, 0.15, ei);
  const contenu = (
    <div style={{position: 'absolute', left: 0, top: 540 - 64, height: 128, fontFamily: H, fontWeight: 700, fontSize: 104, letterSpacing: -1.5, whiteSpace: 'nowrap'}}>
      {mots.map(([m, a, c], i) => <span key={i} style={{position: 'absolute', left: xs[i], color: c}}><Mot t={t} a={a} dx={90} dy={0} flou={22} sc={1}>{m}</Mot></span>)}
    </div>
  );
  const fr = Math.round(t * FPS);
  const blanc = fr === 902 || fr === 904 || fr === 905 || fr === 931; // éclairs blancs de la référence
  return (
    <AbsoluteFill style={{background: blanc ? BLANC_FOND : '#000', filter: blanc ? 'invert(1) hue-rotate(180deg)' : undefined}}>
      <Cam id="c14" t={t} p={(u) => ({x: camX(u), s: cles(u, [[30.9, 1], [31.85, 1.12], [32.12, 1.75]], ei)})} k={0.12} ox={540 + 0} oy={540}>{contenu}</Cam>
      {/* zoom radial : copies agrandies de plus en plus transparentes (réf. 32,0 s) */}
      {zoom > 0 && [1, 2, 3, 4, 5].map((n) => (
        <AbsoluteFill key={n} style={{opacity: (0.42 - n * 0.06) * zoom, transform: `scale(${1 + zoom * n * 0.45})`, transformOrigin: '540px 540px', filter: `blur(${4 + n * 3}px)`}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${camX(t)}px) scale(${cles(t, [[31.85, 1.12], [32.12, 1.75]], ei)})`, transformOrigin: '540px 540px'}}>{contenu}</div>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
const S15: React.FC<{t: number}> = ({t}) => {
  const lettres = 'Suis le défi'.split('');
  const logo = pr(t, 33.63, 0.25, ex);
  const couleur = cles(t, [[34.1, 0], [34.5, 1], [36.0, 1], [36.5, 0]], eio);
  const titreY = L(508, 525, logo);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: titreY - 50, height: 100, display: 'flex', justifyContent: 'center', alignItems: 'center',
        fontFamily: H, fontWeight: 700, fontSize: 84, letterSpacing: -1, color: '#fff', whiteSpace: 'pre',
        textShadow: logo > 0 ? undefined : '0 0 14px rgba(255,255,255,0.95), 0 0 36px rgba(255,255,255,0.7), 0 0 80px rgba(255,255,255,0.35)',
        opacity: L(1, 0.2, logo), filter: logo > 0 ? `blur(${logo * 7}px)` : undefined, transform: `scale(${cles(t, [[32.13, 1.12], [33.7, 1]], (k) => k)})`}}>
        {lettres.map((l, i) => <Mot key={i} t={t} a={32.13 + i * 0.035} dx={-30} dy={0} flou={16} sc={1.3}>{l}</Mot>)}
      </div>
      {logo > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 493 - 104, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: cl(logo * 2),
          transform: `scale(${L(1.25, 1, logo)})`, filter: logo < 1 ? `blur(${(1 - logo) * 10}px)` : undefined}}>
          {/* halo doux derrière le logo (réf.) */}
          <div style={{position: 'absolute', left: 540 - 300, top: -40, width: 600, height: 330, borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(255,255,255,0.10), rgba(255,255,255,0))'}} />
          <div style={{position: 'relative', width: 220, height: 220}}>
            <div style={{position: 'absolute', inset: 0, opacity: 1 - couleur}}><Robot taille={220} coul="#FFFFFF" fond="#000" trait={1.1} /></div>
            {couleur > 0 && <div style={{position: 'absolute', inset: 0, opacity: couleur}}><RobotDegrade taille={220} angle={(t - 34.1) * 40} /></div>}
          </div>
          <div style={{marginTop: 62, fontFamily: I, fontWeight: 700, fontSize: 52, color: '#fff', letterSpacing: 1, transform: 'scaleX(0.84)'}}>@ZACHARY.CMJ</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// MONTAGE
// =====================================================================================================
const SCENES: {de: number; a: number; C: React.FC<{t: number}>; fili: 'clair' | 'blanc' | 'bas' | 'aucun'; fondu?: number}[] = [
  {de: 0, a: 1.98, C: S1, fili: 'clair'}, {de: 1.8, a: 3.7, C: S2, fili: 'blanc'}, {de: 3.55, a: 5.36, C: S3, fili: 'clair', fondu: 0.12},
  {de: 5.2, a: 7.34, C: S4, fili: 'clair', fondu: 0.12}, {de: 7.33, a: 9.4, C: S5, fili: 'blanc'}, // S6 (barre de saisie, texte non prononcé) retirée en V3
  {de: 13.7, a: 15.99, C: S7, fili: 'bas', fondu: 0.1}, {de: 15.98, a: 19.43, C: S8, fili: 'clair'}, {de: 19.43, a: 23.0, C: S9, fili: 'clair'},
  {de: 22.9, a: 23.66, C: S10, fili: 'clair', fondu: 0.06}, {de: 23.58, a: 24.7, C: S11, fili: 'blanc'}, {de: 24.66, a: 27.26, C: S12, fili: 'clair'},
  {de: 27.24, a: 30.04, C: S13, fili: 'clair'}, {de: 30.03, a: 32.14, C: S14, fili: 'bas'}, {de: 32.13, a: 37.8, C: S15, fili: 'bas'},
];
export const FilmDevZachary6: React.FC = () => {
  const [poignee] = useState(() => delayRender('polices'));
  const [pret, setPret] = useState(false);
  useMemo(() => {
    if (typeof document === 'undefined') return;
    Promise.all([new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
      new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})]
      .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => { ctx = null; setPret(true); continueRender(poignee); });
  }, [poignee]);
  const T = useCurrentFrame() / FPS;
  const t = warp(T);
  const d = t - warp(T - 1 / FPS);
  PAS = d > 0.3 || d <= 0 ? 1 / FPS : Math.min(d, 0.12);
  if (!pret) return <AbsoluteFill style={{background: BLANC_FOND}} />;
  // les scènes se recouvrent pendant les transitions : la plus récente est dessinée au-dessus
  const actives = SCENES.filter((s) => t >= s.de && t < s.a);
  const courante = actives[actives.length - 1];
  // filigrane : clair (gris pâle) / blanc / bas-gauche ; caché à partir du logo final
  const f = courante?.fili ?? 'clair';
  const finFili = 1 - pr(t, 33.6, 0.08);
  const barreDy = t >= 9.25 && t < 13.8 ? L(0, -58, pr(t, 11.6, 0.3, eio)) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {actives.map((s, i) => {
        // la scène qui sort reste dessinée sous la suivante (fondu porté par la suivante)
        const C = s.C;
        return <AbsoluteFill key={i} style={{opacity: s.fondu ? pr(t, s.de, s.fondu, (k) => k) : 1}}><C t={t} /></AbsoluteFill>;
      })}
      {t < 15.76 || t >= 15.99 ? (
        f === 'bas' ? <Filigrane coul="#FFFFFF" o={0.95 * finFili} bas dy={barreDy} />
          : <Filigrane coul={f === 'blanc' ? '#FFFFFF' : ENCRE} o={f === 'blanc' ? 0.95 : 0.16} />
      ) : null}
      <Audio src={staticFile('dev-zachary/mix_film6.wav')} />
    </AbsoluteFill>
  );
};

// dev-zachary — styleframes (images clés) à valider avant animation.
// Direction : celle de la référence (fond clair type iOS, typo mêlée, objets 3D doux, scènes sombres bleu nuit pour la barre IA
// et les pilules), transposée en ELZAK : un seul accent violet, aucun logo de marque tierce.
import React, {useMemo} from 'react';
import {AbsoluteFill, Still} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {COULEURS as C, FORMAT} from '../../presets/brand';

// polices locales (copies de assets/fonts : Chrome sans accès direct à Google Fonts ici)
const H = 'Hanken ELZAK', I = 'Inter ELZAK';
if (typeof document !== 'undefined') {
  const h = delayRender('polices');
  Promise.all([new FontFace(H, `url(${staticFile('fonts/hanken-grotesk-latin-wght-normal.woff2')})`, {weight: '100 900'}),
    new FontFace(I, `url(${staticFile('fonts/inter-latin-wght-normal.woff2')})`, {weight: '100 900'})]
    .map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => continueRender(h));
}

const FOND_CLAIR = '#F6F5F8';

// ---------- pictogrammes au trait (dessinés, génériques) ----------
type Glyphe = 'code' | 'agenda' | 'horloge' | 'facture' | 'mail' | 'tableur' | 'bulle' | 'engrenage' | 'curseur' | 'photo' | 'mallette';
const dessine = (g: CanvasRenderingContext2D, t: Glyphe, coul: string) => {
  g.strokeStyle = coul; g.fillStyle = coul; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round';
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
  g.beginPath();
  switch (t) {
    case 'code': g.moveTo(190, 150); g.lineTo(100, 256); g.lineTo(190, 362); g.moveTo(322, 150); g.lineTo(412, 256); g.lineTo(322, 362); g.moveTo(286, 130); g.lineTo(226, 382); g.stroke(); break;
    case 'agenda': rr(110, 130, 292, 270, 40); g.beginPath(); g.moveTo(110, 210); g.lineTo(402, 210); g.moveTo(180, 100); g.lineTo(180, 160); g.moveTo(332, 100); g.lineTo(332, 160); g.stroke();
      [[180, 270], [256, 270], [332, 270], [180, 336], [256, 336]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }); break;
    case 'horloge': g.arc(256, 256, 150, 0, 7); g.moveTo(256, 256); g.lineTo(256, 170); g.moveTo(256, 256); g.lineTo(320, 300); g.stroke(); break;
    case 'facture': rr(140, 100, 232, 312, 30); g.beginPath(); [180, 240, 300].forEach((y) => { g.moveTo(190, y); g.lineTo(322, y); }); g.moveTo(190, 360); g.lineTo(260, 360); g.stroke(); break;
    case 'mail': rr(100, 150, 312, 220, 34); g.beginPath(); g.moveTo(112, 170); g.lineTo(256, 280); g.lineTo(400, 170); g.stroke(); break;
    case 'tableur': rr(110, 120, 292, 272, 30); g.beginPath(); g.moveTo(110, 210); g.lineTo(402, 210); g.moveTo(110, 300); g.lineTo(402, 300); g.moveTo(210, 120); g.lineTo(210, 392); g.stroke(); break;
    case 'bulle': g.moveTo(140, 140); g.roundRect(110, 120, 292, 220, 60); g.moveTo(180, 338); g.lineTo(160, 410); g.lineTo(250, 340); g.stroke();
      [190, 256, 322].forEach((x) => { g.beginPath(); g.arc(x, 230, 16, 0, 7); g.fill(); }); break;
    case 'engrenage': g.arc(256, 256, 60, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 110, 256 + Math.sin(a) * 110); g.lineTo(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160); g.stroke(); } g.beginPath(); g.arc(256, 256, 112, 0, 7); g.stroke(); break;
    case 'curseur': g.moveTo(170, 110); g.lineTo(170, 380); g.lineTo(235, 320); g.lineTo(285, 410); g.lineTo(320, 392); g.lineTo(272, 304); g.lineTo(352, 300); g.closePath(); g.fill(); break;
    case 'photo': rr(100, 120, 312, 272, 80); g.beginPath(); g.arc(256, 256, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(350, 175, 14, 0, 7); g.fill(); break;
    case 'mallette': rr(100, 180, 312, 210, 36); g.beginPath(); g.roundRect(196, 120, 120, 70, 20); g.moveTo(100, 270); g.lineTo(412, 270); g.stroke(); break;
  }
};
const texGlyphe = (t: Glyphe, coul: string) => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!;
  dessine(g, t, coul); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
};

// ---------- tuile de verre 3D (matériau physique : transmission, vernis, reflets d'environnement) ----------
const Environnement: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; }, [gl, scene]);
  return null;
};
const Tuile3D: React.FC<{glyphe: Glyphe; teinte: string; rot: [number, number, number]}> = ({glyphe, teinte, rot}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(2, 2, 0.62, 8, 0.36), []);
  const tex = useMemo(() => texGlyphe(glyphe, '#FFFFFF'), [glyphe]);
  return (
    <group rotation={rot}>
      {/* coeur coloré dépoli, vu à travers le verre */}
      <mesh scale={[0.86, 0.86, 0.5]} geometry={geo}>
        <meshPhysicalMaterial color={teinte} roughness={0.35} clearcoat={1} clearcoatRoughness={0.2} sheen={0.6} sheenColor={'#ffffff'} />
      </mesh>
      {/* pictogramme blanc posé sur la face avant */}
      <mesh position={[0, 0, 0.165]}><planeGeometry args={[1.25, 1.25]} /><meshBasicMaterial map={tex} alphaTest={0.4} toneMapped={false} /></mesh>
      {/* enveloppe de verre */}
      <mesh geometry={geo}>
        <meshPhysicalMaterial color={'#ffffff'} transmission={1} thickness={0.6} roughness={0.08} ior={1.45} clearcoat={1}
          clearcoatRoughness={0.05} specularIntensity={1} transparent opacity={1} attenuationColor={'#ECE9FF'} attenuationDistance={2} />
      </mesh>
    </group>
  );
};
const Tuile: React.FC<{x: number; y: number; taille: number; glyphe: Glyphe; teinte: string; rot?: [number, number, number]; flou?: number; ombre?: boolean}> =
  ({x, y, taille, glyphe, teinte, rot = [0.25, -0.35, 0.08], flou = 0, ombre = true}) => {
    const s = taille * 1.7;
    return (
      <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, filter: flou ? `blur(${flou}px)` : undefined}}>
        {ombre && <div style={{position: 'absolute', left: s * 0.24, top: s * 0.62, width: s * 0.52, height: s * 0.16, borderRadius: '50%',
          background: 'rgba(40,30,90,0.18)', filter: `blur(${s * 0.06}px)`}} />}
        <ThreeCanvas width={s} height={s} camera={{position: [0, 0, 5.6], fov: 30}} gl={{alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
          <Environnement />
          <ambientLight intensity={0.5} /><directionalLight position={[2, 4, 5]} intensity={2.2} />
          <Tuile3D glyphe={glyphe} teinte={teinte} rot={rot} />
        </ThreeCanvas>
      </div>
    );
  };

// ---------- éléments communs ----------
const Filigrane: React.FC<{sombre?: boolean}> = ({sombre}) => (
  <div style={{position: 'absolute', right: 70, top: 250, fontFamily: I, fontWeight: 600, fontSize: 30, letterSpacing: 1,
    color: sombre ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,20,0.28)'}}>@zachary.cmj</div>
);
const Etincelle: React.FC<{x: number; y: number; t: number; o?: number}> = ({x, y, t, o = 1}) => (
  <svg style={{position: 'absolute', left: x - t / 2, top: y - t / 2, opacity: o}} width={t} height={t} viewBox="0 0 100 100">
    <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill="#fff" />
  </svg>
);
const Robot: React.FC<{taille: number; coul: string}> = ({taille, coul}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none">
    <rect x="4.5" y="26" width="11.5" height="15" rx="5.7" fill={coul} /><rect x="48" y="26" width="11.5" height="15" rx="5.7" fill={coul} />
    <path d="M32 13V6" stroke={coul} strokeWidth="2.6" strokeLinecap="round" /><circle cx="32" cy="4" r="3.1" fill={C.violet} />
    <path d="M28 46c-6 5-9.5 8-10 15M36 46c6 5 9.5 8 10 15" stroke={coul} strokeWidth="3.1" strokeLinecap="round" />
    <rect x="14" y="17" width="36" height="32" rx="13" fill={FOND_CLAIR} stroke={coul} strokeWidth="3.1" />
    <circle cx="25" cy="33" r="3.4" fill={coul} /><circle cx="39" cy="33" r="3.4" fill={coul} />
  </svg>
);

// ---------- SF1 : « Salut, je suis développeur. » ----------
const SF1: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 45%, #FFFFFF 0%, ${FOND_CLAIR} 60%, #EEECF3 100%)`}}>
    <Filigrane />
    <Tuile x={190} y={560} taille={190} glyphe="code" teinte={C.violet} rot={[0.3, 0.45, -0.12]} />
    <Tuile x={900} y={500} taille={150} glyphe="engrenage" teinte="#2B2B33" rot={[0.2, -0.5, 0.15]} flou={3} />
    <Tuile x={170} y={1330} taille={140} glyphe="curseur" teinte="#2B2B33" rot={[-0.25, 0.4, 0.1]} flou={5} />
    <Tuile x={880} y={1270} taille={210} glyphe="bulle" teinte={C.lavande} rot={[-0.2, -0.45, -0.1]} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', color: C.encre}}>
      <div style={{fontFamily: I, fontWeight: 500, fontSize: 96, letterSpacing: -2}}>Salut, je suis</div>
      <div style={{fontFamily: H, fontWeight: 800, fontSize: 168, letterSpacing: -6, lineHeight: 1.05, color: C.violet}}>développeur.</div>
    </div>
  </AbsoluteFill>
);

// ---------- SF2 : « et je m'appelle Zachary » ----------
const SF2: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 55%, ${C.lavande} 0%, ${C.violet} 45%, ${C.violetProfond} 100%)`}}>
    <Filigrane sombre />
    <Etincelle x={250} y={760} t={70} /><Etincelle x={840} y={720} t={110} /><Etincelle x={200} y={1180} t={90} o={0.9} />
    <Etincelle x={880} y={1220} t={150} /><Etincelle x={700} y={1320} t={44} o={0.7} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', color: '#fff'}}>
      <div style={{fontFamily: I, fontWeight: 500, fontSize: 84, letterSpacing: -1.5, opacity: 0.92}}>et je m'appelle</div>
      <div style={{fontFamily: H, fontWeight: 800, fontSize: 230, letterSpacing: -9, lineHeight: 1}}>Zachary</div>
    </div>
  </AbsoluteFill>
);

// ---------- SF3 : « Mon défi » + nuage d'icônes de verre en orbite ----------
const SF3: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(100% 70% at 50% 50%, #FFFFFF 0%, #EFEDF8 55%, #E4E1F3 100%)`}}>
    <Filigrane />
    {/* pilule floue derrière (profondeur) */}
    <div style={{position: 'absolute', left: 150, top: 880, width: 780, height: 160, borderRadius: 80, background: C.lavande, opacity: 0.35, filter: 'blur(40px)'}} />
    <Tuile x={300} y={560} taille={170} glyphe="agenda" teinte="#F08A3C" rot={[0.25, 0.5, -0.1]} flou={2} />
    <Tuile x={660} y={470} taille={150} glyphe="horloge" teinte="#3A3A44" rot={[0.4, -0.3, 0.2]} flou={6} />
    <Tuile x={920} y={700} taille={180} glyphe="facture" teinte={C.violet} rot={[0.1, -0.6, 0.1]} />
    <Tuile x={150} y={980} taille={130} glyphe="mail" teinte="#3155CE" rot={[-0.1, 0.6, 0.1]} flou={8} />
    <Tuile x={250} y={1380} taille={200} glyphe="tableur" teinte="#2F9E6B" rot={[-0.3, 0.4, -0.05]} />
    <Tuile x={830} y={1300} taille={160} glyphe="bulle" teinte={C.lavande} rot={[-0.25, -0.5, 0.1]} flou={4} />
    {/* pilule noire « Mon défi » */}
    <div style={{position: 'absolute', left: 540, top: 960, transform: 'translate(-50%,-50%)', background: C.encre, color: '#fff',
      padding: '34px 70px', borderRadius: 100, fontFamily: I, fontWeight: 600, fontSize: 70, letterSpacing: -1.5,
      boxShadow: '0 30px 60px rgba(17,17,20,0.25), 0 6px 14px rgba(17,17,20,0.2), inset 0 1px 0 rgba(255,255,255,0.18)', whiteSpace: 'nowrap'}}>
      Mon défi <span style={{color: C.lavande}}>✦</span>
    </div>
  </AbsoluteFill>
);

// ---------- SF4 : compteur 180 h (1 mois de travail d'un employé) ----------
const SF4: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(110% 70% at 50% 45%, #FFFFFF 0%, ${FOND_CLAIR} 60%, #ECEAF2 100%)`}}>
    <Filigrane />
    <div style={{position: 'absolute', left: 90, top: 640, width: 900, height: 640, borderRadius: 96,
      background: 'linear-gradient(180deg, #F1F0F4 0%, #E6E4EC 100%)',
      boxShadow: '0 60px 120px rgba(40,30,90,0.16), 0 18px 40px rgba(40,30,90,0.10), inset 0 2px 0 #fff, inset 0 -2px 0 rgba(0,0,0,0.04)'}}>
      <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 40, color: C.gris}}>
        1 mois de travail d'un employé</div>
      {/* pilule compteur */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 170, height: 220, borderRadius: 60, overflow: 'hidden',
        background: '#D9D6E2', boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.08)'}}>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${C.violet} 0%, ${C.lavande} 100%)`}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 45%)'}} />
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 54px', color: '#fff'}}>
          <span style={{fontFamily: I, fontWeight: 400, fontSize: 90, opacity: 0.85}}>−</span>
          <span style={{fontFamily: H, fontWeight: 800, fontSize: 150, letterSpacing: -5, fontVariantNumeric: 'tabular-nums'}}>180 h</span>
          <span style={{fontFamily: I, fontWeight: 400, fontSize: 90, opacity: 0.85}}>+</span>
        </div>
      </div>
      {/* curseur 0 h → 180 h */}
      <div style={{position: 'absolute', left: 110, right: 110, top: 470, height: 14, borderRadius: 7, background: '#D0CDD9'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 7, background: C.violet}} />
        <div style={{position: 'absolute', right: -22, top: -15, width: 44, height: 44, borderRadius: 22, background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.2)'}} />
      </div>
      <div style={{position: 'absolute', left: 110, right: 110, top: 520, display: 'flex', justifyContent: 'space-between', fontFamily: I, fontWeight: 500, fontSize: 34, color: C.gris}}>
        <span>0 h</span><span>180 h</span></div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 32, color: '#9A98A3'}}>
      ≈ temps plein de 42 h par semaine</div>
  </AbsoluteFill>
);

// ---------- SF5 : pilules « Pas d'audience / Pas d'agence / Juste moi » (nuit bleu-violet) ----------
const FOND_NUIT = `radial-gradient(120% 55% at 50% 100%, #2A1F8F 0%, #12102A 45%, ${C.fondNuit} 80%)`;
const SF5: React.FC = () => (
  <AbsoluteFill style={{background: FOND_NUIT}}>
    <Filigrane sombre />
    <div style={{position: 'absolute', left: 36, right: 36, top: 880, height: 170, borderRadius: 85,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.06) 100%)',
      boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.06), 0 30px 80px rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', padding: '0 16px', gap: 4}}>
      <div style={{flex: 1.3, height: 134, borderRadius: 67, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.16) 100%)',
        boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.6), 0 10px 30px rgba(0,0,0,0.35)', fontFamily: I, fontWeight: 600, fontSize: 42, color: '#fff'}}>Pas d'audience</div>
      <div style={{flex: 1, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 42, color: 'rgba(255,255,255,0.72)'}}>Pas d'agence</div>
      <div style={{flex: 0.9, textAlign: 'center', fontFamily: I, fontWeight: 500, fontSize: 42, color: 'rgba(255,255,255,0.45)', filter: 'blur(1.5px)'}}>Juste moi</div>
    </div>
  </AbsoluteFill>
);

// ---------- SF6 : barre de saisie IA (générique) « que l'IA fasse… » + suggestions ----------
const SF6: React.FC = () => (
  <AbsoluteFill style={{background: FOND_NUIT}}>
    <Filigrane sombre />
    <div style={{position: 'absolute', left: 50, right: 50, top: 760, height: 330, borderRadius: 64,
      background: 'linear-gradient(180deg, #24232E 0%, #1B1A24 100%)',
      boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.12), 0 40px 100px rgba(0,0,0,0.55)'}}>
      <div style={{position: 'absolute', left: 60, top: 64, right: 60, fontFamily: I, fontWeight: 500, fontSize: 54, color: '#fff', letterSpacing: -0.5, whiteSpace: 'nowrap'}}>
        Que <span style={{color: C.lavande}}>l'IA</span> fasse les tâches<span style={{display: 'inline-block', width: 5, height: 60, background: C.lavande, marginLeft: 6, verticalAlign: -10, boxShadow: `0 0 14px ${C.lavande}`}} />
        </div>
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 46, display: 'flex', alignItems: 'center', gap: 26, color: 'rgba(255,255,255,0.75)'}}>
        <span style={{fontFamily: I, fontSize: 64, fontWeight: 300}}>+</span>
        <div style={{flex: 1}} />
        <div style={{padding: '14px 28px', borderRadius: 40, background: 'rgba(255,255,255,0.08)', fontFamily: I, fontWeight: 500, fontSize: 32}}>Automatiser ▾</div>
        <div style={{width: 92, height: 92, borderRadius: 46, background: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 26px ${C.violet}88`}}>
          <svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
    {/* menu de suggestions */}
    <div style={{position: 'absolute', left: 80, width: 640, top: 1120, borderRadius: 40, padding: '18px 0',
      background: 'linear-gradient(180deg, #2A2935 0%, #222130 100%)', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.1), 0 30px 70px rgba(0,0,0,0.5)'}}>
      {['les relances', 'la saisie des factures', 'le planning', 'les e-mails répétitifs'].map((s, i) => (
        <div key={s} style={{margin: '0 16px', padding: '22px 34px', borderRadius: 26, fontFamily: I, fontWeight: 500, fontSize: 40,
          color: i === 0 ? '#fff' : 'rgba(255,255,255,0.7)', background: i === 0 ? 'rgba(91,75,240,0.55)' : 'transparent'}}>{s}</div>
      ))}
      <div style={{padding: '10px 50px 6px', fontFamily: I, fontSize: 28, color: 'rgba(255,255,255,0.38)'}}>exemples</div>
    </div>
  </AbsoluteFill>
);

// ---------- SF7 : fin « Suis le défi » ----------
const SF7: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(110% 70% at 50% 45%, #FFFFFF 0%, ${FOND_CLAIR} 60%, #ECEAF2 100%)`}}>
    <div style={{position: 'absolute', left: 70, top: 250, display: 'flex', alignItems: 'center', gap: 18}}>
      <Robot taille={84} coul={C.encre} /><span style={{fontFamily: H, fontWeight: 800, fontSize: 46, letterSpacing: 2, color: C.encre}}>ELZAK</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center'}}>
      <div style={{fontFamily: H, fontWeight: 800, fontSize: 190, letterSpacing: -8, lineHeight: 1, color: C.encre}}>Suis le</div>
      <div style={{fontFamily: H, fontWeight: 800, fontSize: 250, letterSpacing: -10, lineHeight: 1, color: C.violet}}>défi.</div>
      <div style={{marginTop: 70, fontFamily: I, fontWeight: 700, fontSize: 70, letterSpacing: -1, color: C.encre,
        textShadow: `0 0 40px ${C.lavande}AA, 0 0 12px ${C.lavande}66`}}>@zachary.cmj</div>
      <div style={{marginTop: 26, fontFamily: I, fontWeight: 500, fontSize: 38, color: C.gris}}>elzak.ch · Sion, Valais</div>
    </div>
  </AbsoluteFill>
);

const P = {width: FORMAT.w, height: FORMAT.h};
export const StyleframesDevZachary: React.FC = () => (
  <>
    <Still id="DZ-SF1" component={SF1} {...P} />
    <Still id="DZ-SF2" component={SF2} {...P} />
    <Still id="DZ-SF3" component={SF3} {...P} />
    <Still id="DZ-SF4" component={SF4} {...P} />
    <Still id="DZ-SF5" component={SF5} {...P} />
    <Still id="DZ-SF6" component={SF6} {...P} />
    <Still id="DZ-SF7" component={SF7} {...P} />
  </>
);

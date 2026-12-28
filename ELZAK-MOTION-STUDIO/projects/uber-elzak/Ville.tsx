// Vraie ville de Sion en 3D (rues + bâtiments OpenStreetMap via Overture, © OpenStreetMap contributors, ODbL ; hauteurs OSM quand elles
// existent, sinon étages × 3,2 m, sinon 12 m). Carrefour Avenue de la Gare × Rue de Lausanne au centre, tourné en X.
// Reprend le mouvement de la réf. (16,9 → 24,2 s) : X noir sur blanc vu de dessus → rues, véhicules, bâtiments qui montent en blanc →
// la lumière chaude arrive → la caméra bascule au ras de la rue derrière un véhicule (violet ELZAK).
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

type Rue = {w: number; p: [number, number][]; g: boolean};
type Bat = {h: number; p: [number, number][]};
type Data = {rues: Rue[]; bat: Bat[]};
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => {const t = cl(x); return t * t * (3 - 2 * t);};
const eio = (x: number) => {const t = cl(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// directions des 2 rues après rotation (voir construit_ville.py) : Rue de Lausanne = B, Avenue de la Gare = A
const DB: [number, number] = [Math.cos(THREE.MathUtils.degToRad(47.7)), Math.sin(THREE.MathUtils.degToRad(47.7))];
const DA: [number, number] = [Math.cos(THREE.MathUtils.degToRad(132.2)), Math.sin(THREE.MathUtils.degToRad(132.2))];
const V3 = (x: number, y: number, h = 0) => new THREE.Vector3(x, h, -y);

const ruban = (rues: Rue[], y: number, kw = 1) => {
  const gs: THREE.BufferGeometry[] = [];
  for (const r of rues) {
    const w = r.w * kw / 2;
    for (let i = 0; i < r.p.length; i++) {
      const [x, z] = r.p[i];
      const c = new THREE.CircleGeometry(w, 12); c.rotateX(-Math.PI / 2); c.translate(x, y, -z); gs.push(c);
      if (i + 1 < r.p.length) {
        const [x1, z1] = r.p[i + 1]; const dx = x1 - x, dz = z1 - z, L = Math.hypot(dx, dz); if (L < 0.01) continue;
        const pl = new THREE.PlaneGeometry(L, 2 * w); pl.rotateX(-Math.PI / 2); pl.rotateY(Math.atan2(dz, dx)); pl.translate((x + x1) / 2, y, -(z + z1) / 2); gs.push(pl);
      }
    }
  }
  return mergeGeometries(gs.map((g) => g.toNonIndexed()));
};
// tirets blancs + passages piétons sur les 2 rues du carrefour
const marquage = () => {
  const gs: THREE.BufferGeometry[] = [];
  for (const d of [DA, DB]) {
    for (let s = -300; s <= 300; s += 9) {
      if (Math.abs(s) < 16) continue;
      const g = new THREE.PlaneGeometry(0.35, 3.5); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(d[1], d[0]) - Math.PI / 2); g.translate(d[0] * s, 0.12, -d[1] * s); gs.push(g);
    }
    for (const sg of [-1, 1]) for (let k = -5; k <= 5; k++) {
      const n: [number, number] = [-d[1], d[0]]; const s = 12 * sg;
      const g = new THREE.PlaneGeometry(0.7, 3.2); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(d[1], d[0]) - Math.PI / 2);
      g.translate(d[0] * s + n[0] * k * 1.25, 0.12, -(d[1] * s + n[1] * k * 1.25)); gs.push(g);
    }
  }
  return mergeGeometries(gs.map((g) => g.toNonIndexed()));
};
const extraire = (g: THREE.BufferGeometry, grp: number) => {
  const gr = g.groups[grp]; const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const a = g.getAttribute(k) as THREE.BufferAttribute;
    out.setAttribute(k, new THREE.BufferAttribute((a.array as Float32Array).slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize));
  }
  return out;
};
const batiments = (bat: Bat[], groupe: number) => {
  const murs: THREE.BufferGeometry[] = [], toits: THREE.BufferGeometry[] = [];
  bat.forEach((b, i) => {
    if (i % 4 !== groupe || b.p.length < 3) return;
    const sh = new THREE.Shape(b.p.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, {depth: b.h, bevelEnabled: false}).toNonIndexed(); g.rotateX(-Math.PI / 2);
    toits.push(extraire(g, 0)); murs.push(extraire(g, 1));
  });
  return {murs: mergeGeometries(murs), toits: mergeGeometries(toits)};
};
// façade : bandeau de fenêtres par étage (3,2 m) et travée (3 m), dessiné dans un canvas
const texFenetres = () => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#5a5f6b'; g.fillRect(30, 30, 68, 64);
  g.fillStyle = '#8b93a3'; g.fillRect(30, 30, 68, 14);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(26, 94, 76, 6);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3, 1 / 3.2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
// arbres le long des 2 avenues du carrefour
const ARBRES: [number, number][] = [];
for (const d of [DA, DB]) for (const sg of [-1, 1]) for (let s = 22; s < 280; s += 14) for (const sd of [-1, 1]) {
  const n = [-d[1], d[0]]; ARBRES.push([d[0] * s * sg + n[0] * 9.6 * sd, d[1] * s * sg + n[1] * 9.6 * sd]);
}
// silhouette de berline (profil latéral, extrudé en largeur)
const PROFIL = [[-2.3, 0.3], [2.3, 0.3], [2.32, 0.72], [2.05, 0.92], [1.05, 1.0], [-1.95, 1.0], [-2.32, 0.92]];
const VITRE = [[1.07, 0.98], [0.45, 1.42], [-1.25, 1.44], [-1.97, 0.98]];
const geoProfil = (pts: number[][], larg: number) => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, {depth: larg, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3});
  g.translate(0, 0, -larg / 2); g.rotateY(-Math.PI / 2); return g;
};
// véhicules (formes simples) sur les 2 rues, voies à ±2,6 m ; le premier = véhicule violet suivi par la caméra
type Auto = {d: [number, number]; voie: number; s0: number; v: number; teinte: number};
const AUTOS: Auto[] = [{d: DB, voie: 2.6, s0: -88, v: 7.5, teinte: -1}];
for (let i = 0; i < 26; i++) {
  const d = i % 2 ? DA : DB, sens = i % 4 < 2 ? 1 : -1;
  AUTOS.push({d: [d[0] * sens, d[1] * sens], voie: 2.6, s0: -260 + ((i * 97) % 520), v: 6 + ((i * 37) % 5), teinte: i % 5});
}
const posAuto = (a: Auto, T: number): [number, number] => {
  let s = a.s0 + a.v * (T - 17.4); if (a.teinte >= 0) s = ((s + 300) % 600 + 600) % 600 - 300;
  const n = [a.d[1], -a.d[0]]; return [a.d[0] * s + n[0] * a.voie, a.d[1] * s + n[1] * a.voie];
};

const Scene: React.FC<{data: Data; T: number}> = ({data, T}) => {
  const {camera, scene, gl} = useThree();
  const geo = useMemo(() => ({
    princ: ruban(data.rues.filter((r) => r.g), 0.05, 1.15), autres: ruban(data.rues.filter((r) => !r.g), 0.04),
    trottoir: ruban(data.rues.filter((r) => r.g), 0.02, 1.7), marques: marquage(), bat: [0, 1, 2, 3].map((g) => batiments(data.bat, g)),
    caisse: geoProfil(PROFIL, 1.72), vitre: geoProfil(VITRE, 1.6),
  }), [data]);
  const mat = useMemo(() => ({
    sol: new THREE.MeshLambertMaterial({color: '#ffffff', emissive: '#ffffff'}), fen: texFenetres(), route: new THREE.MeshLambertMaterial({color: '#111114'}),
    autres: new THREE.MeshLambertMaterial({color: '#111114', transparent: true}), trottoir: new THREE.MeshLambertMaterial({color: '#e9e9ec'}),
    marques: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true}),
    bat: [0, 1, 2, 3].map(() => new THREE.MeshLambertMaterial({color: '#fafafa'})), toit: [0, 1, 2, 3].map(() => new THREE.MeshLambertMaterial({color: '#fafafa'})),
    feuil: new THREE.MeshLambertMaterial({color: '#6f8f4e'}), tronc: new THREE.MeshLambertMaterial({color: '#6b5a48'}),
    verre: new THREE.MeshStandardMaterial({color: '#0d0e12', roughness: 0.05, metalness: 0.6}),
    peinture: new THREE.MeshStandardMaterial({color: '#5B4BF0', roughness: 0.28, metalness: 0.35}),
  }), []);
  useMemo(() => {gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;}, [gl, scene]);

  // couleur : blanc graphique → lumière chaude de fin de journée (réf. 19,1–19,6 s)
  const c = ss((T - 19.0) / 0.7);
  const W = new THREE.Color('#ffffff');
  const ciel = W.clone().lerp(new THREE.Color('#F3D7B0'), c);
  scene.background = ciel; scene.fog = new THREE.Fog(ciel, lerp(2000, 160, c), lerp(4000, 620, c));
  mat.sol.color.copy(W.clone().lerp(new THREE.Color('#E4DACB'), c)); mat.sol.emissive.copy(new THREE.Color('#ffffff')).multiplyScalar(1 - c);
  mat.route.color.copy(new THREE.Color('#111114').lerp(new THREE.Color('#3B3C42'), c));
  mat.autres.color.copy(mat.route.color); mat.autres.opacity = ss((T - 17.15) / 0.5);
  mat.trottoir.color.copy(new THREE.Color('#ececee').lerp(new THREE.Color('#CFC6B8'), c));
  mat.marques.opacity = ss((T - 17.3) / 0.4);
  ['#E9DCC6', '#C99272', '#DCC7A8', '#BDB4A8'].forEach((k, i) => {
    mat.bat[i].color.copy(new THREE.Color('#fbfbfb').lerp(new THREE.Color(k), c)); mat.bat[i].map = c > 0.01 ? mat.fen : null; mat.bat[i].needsUpdate = true;
    mat.toit[i].color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color(['#B9A58C', '#9C6B55', '#B59C80', '#A0978C'][i]), c));
  });
  const arbres = ss((T - 19.2) / 0.6);

  // caméra : cible, cap ψ (depuis le haut de la carte, sens horaire), inclinaison φ, distance D — images clés relevées sur la réf.
  const hero = posAuto(AUTOS[0], T);
  const cles: [number, () => [number, number], number, number, number][] = [
    [16.9, () => [0, 0], 0, 89.5, 78],
    [18.3, () => [0, 0], 10, 89.5, 250],
    [19.5, () => [DB[0] * 8, DB[1] * 8], 18, 60, 175],
    [21.1, () => [hero[0] + DB[0] * 28, hero[1] + DB[1] * 28], 42.3, 8, 52],
    [24.3, () => [hero[0] + DB[0] * 26, hero[1] + DB[1] * 26], 42.3, 6, 46],
  ];
  let k = 0; while (k < cles.length - 2 && T > cles[k + 1][0]) k++;
  const [t0, f0, y0, p0, d0] = cles[k], [t1, f1, y1, p1, d1] = cles[k + 1];
  const u = eio((T - t0) / (t1 - t0)), a = f0(), b = f1();
  const tg = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const psi = THREE.MathUtils.degToRad(90 - lerp(y0, y1, u)), phi = THREE.MathUtils.degToRad(lerp(p0, p1, u)), D = lerp(d0, d1, u);
  // cap : ψ mesuré depuis +y de la carte ; on convertit en vecteur (x, y) de la carte
  const hx = Math.cos(psi), hy = Math.sin(psi);
  const fwd = new THREE.Vector3(hx * Math.cos(phi), -Math.sin(phi), -hy * Math.cos(phi));
  const cible = V3(tg[0], tg[1], 1);
  camera.position.copy(cible.clone().sub(fwd.clone().multiplyScalar(D)));
  camera.up.set(0, 1, 0); camera.lookAt(cible);
  (camera as THREE.PerspectiveCamera).fov = 32; (camera as THREE.PerspectiveCamera).near = 0.5; (camera as THREE.PerspectiveCamera).far = 5000;
  camera.updateProjectionMatrix();

  const monte = (g: number) => Math.max(0.001, eio((T - 18.05 - g * 0.13) / 0.65));
  const autosVis = ss((T - 17.45) / 0.35);
  const sun = lerp(0.35, 2.3, c);
  return <>
    <ambientLight intensity={lerp(2.6, 1.05, c)} />
    <hemisphereLight args={['#FFE8C8', '#8A7A66', lerp(0, 0.55, c)]} />
    <directionalLight castShadow position={[-260, lerp(600, 160, c), 140]} intensity={sun} color={W.clone().lerp(new THREE.Color('#FFD3A0'), c)}
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-320} shadow-camera-right={320} shadow-camera-top={320} shadow-camera-bottom={-320} shadow-camera-far={1500} shadow-bias={-0.0004} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat.sol}><planeGeometry args={[4000, 4000]} /></mesh>
    <mesh geometry={geo.trottoir} material={mat.trottoir} receiveShadow />
    <mesh geometry={geo.autres} material={mat.autres} receiveShadow />
    <mesh geometry={geo.princ} material={mat.route} receiveShadow />
    <mesh geometry={geo.marques} material={mat.marques} />
    {geo.bat.map((g, i) => <group key={i} scale={[1, monte(i), 1]}>
      <mesh geometry={g.murs} material={mat.bat[i]} castShadow receiveShadow /><mesh geometry={g.toits} material={mat.toit[i]} castShadow receiveShadow /></group>)}
    {arbres > 0.001 && ARBRES.map(([x, y], i) => <group key={'a' + i} position={[x, 0, -y]} scale={[arbres, arbres, arbres]}>
      <mesh position={[0, 1.6, 0]} material={mat.tronc} castShadow><cylinderGeometry args={[0.18, 0.24, 3.2, 6]} /></mesh>
      <mesh position={[0, 4.4, 0]} material={mat.feuil} castShadow><icosahedronGeometry args={[2.1 + (i % 3) * 0.3, 1]} /></mesh></group>)}
    {AUTOS.map((a, i) => {
      const [x, y] = posAuto(a, T);
      const coul = a.teinte < 0 ? '#5B4BF0' : (c < 0.01 ? '#f4f4f4' : ['#f2f2f2', '#d9d9dc', '#2b2c31', '#e9e4da', '#8d8f96'][a.teinte]);
      const sc = a.teinte < 0 ? 1 : autosVis;
      return <group key={i} position={[x, 0, -y]} rotation={[0, Math.atan2(a.d[0], -a.d[1]), 0]} scale={[sc, sc, sc]}>
        <mesh geometry={geo.caisse} castShadow>{a.teinte < 0 ? <primitive object={mat.peinture} attach="material" /> : <meshStandardMaterial color={coul} roughness={0.3} metalness={0.2} />}</mesh>
        <mesh geometry={geo.vitre} material={mat.verre} />
        <mesh position={[0, 1.5, -0.45]}>{a.teinte < 0 ? <><boxGeometry args={[1.62, 0.06, 1.35]} /><primitive object={mat.peinture} attach="material" /></> : <><boxGeometry args={[1.62, 0.06, 1.35]} /><meshStandardMaterial color={coul} roughness={0.3} /></>}</mesh>
        {[[-0.84, 1.45], [0.84, 1.45], [-0.84, -1.45], [0.84, -1.45]].map(([wx, wz], j) =>
          <mesh key={j} position={[wx, 0.36, wz]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.34, 0.34, 0.24, 16]} /><meshLambertMaterial color="#121214" /></mesh>)}
        {a.teinte < 0 && <>
          <mesh position={[-0.6, 0.8, -2.38]}><boxGeometry args={[0.5, 0.14, 0.04]} /><meshBasicMaterial color="#ff4a3d" /></mesh>
          <mesh position={[0.6, 0.8, -2.38]}><boxGeometry args={[0.5, 0.14, 0.04]} /><meshBasicMaterial color="#ff4a3d" /></mesh>
          <mesh position={[0, 0.8, -2.38]}><boxGeometry args={[1.74, 0.03, 0.03]} /><meshBasicMaterial color="#ff4a3d" /></mesh></>}
      </group>;
    })}
  </>;
};

export const Ville: React.FC<{T: number}> = ({T}) => {
  const {width, height} = useVideoConfig();
  const [data, setData] = useState<Data | null>(null);
  const [h] = useState(() => delayRender('ville'));
  useEffect(() => {fetch(staticFile('uber-elzak/ville.json')).then((r) => r.json()).then((d) => {setData(d); continueRender(h);});}, [h]);
  useCurrentFrame();
  if (!data) return null;
  return <ThreeCanvas width={width} height={height} camera={{fov: 32, position: [0, 80, 0]}} gl={{antialias: true}}>
    <Scene data={data} T={T} />
  </ThreeCanvas>;
};

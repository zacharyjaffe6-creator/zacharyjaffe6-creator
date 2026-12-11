import React, {useEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as THREE from 'three';
import {color} from '../elzak/theme';

/** Le fil ELZAK : une seule courbe 3D, d'abord enchevêtrée (le bruit), puis tirée jusqu'à une droite parfaite (le signal). */
export const N = 760; // points de la courbe
const SEG = 20; // facettes du tube
export const FOV = 35;
export const LINE_Y = 1.0326; // y monde où la droite coupe l'écran à y = 698 px quand la caméra est à z = 12
export const CAM_END = 12;

const smooth = (t: number) => t * t * (3 - 2 * t);
const cl = (v: number) => Math.min(1, Math.max(0, v));

/** point du nœud (harmoniques croisées, dense, déterministe) */
const knot = (u: number): [number, number, number] => {
  const t = u * Math.PI * 2 * 4.6;
  return [
    2.1 * Math.sin(t + 0.3) + 1.1 * Math.sin(t * 2.37 + 1.1) + 0.6 * Math.sin(t * 4.13 + 0.2) + 0.3 * Math.sin(t * 7.1),
    2.9 * Math.sin(t * 0.83 + 2.0) + 1.3 * Math.cos(t * 1.93) + 0.7 * Math.sin(t * 3.71 + 0.5) + 0.3 * Math.cos(t * 6.3),
    1.9 * Math.sin(t * 1.37 + 0.7) + 1.0 * Math.cos(t * 2.91) + 0.4 * Math.sin(t * 5.3),
  ];
};

/** état du fil à la progression de tirage p (0 = nœud, 1 = droite) et à l'image f (pour le « twang » final) */
export const threadPoints = (p: number, twangT: number, rot: number) => {
  const pts: THREE.Vector3[] = [];
  const radii: number[] = [];
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const [kx0, ky, kz0] = knot(u);
    // rotation lente du nœud autour de y
    const kx = kx0 * cr + kz0 * sr, kz = -kx0 * sr + kz0 * cr;
    const delay = (1 - u) * 0.62; // le tirage part de l'extrémité libre (u = 1) et remonte le fil
    const s = smooth(cl((p - delay) / 0.38));
    const lx = -9 + 18 * u;
    // tension : le fil ondule pendant qu'il se tend
    const wob = Math.sin(u * 38 + p * 14) * 0.5 * s * (1 - s) * 2;
    let x = kx + (lx - kx) * s;
    let y = ky + (LINE_Y - ky) * s + wob * 0.55;
    let z = kz + (0 - kz) * s + wob * 0.4;
    // twang : vibration amortie une fois la droite tendue
    if (twangT > 0) y += 0.32 * Math.exp(-twangT / 4.5) * Math.sin(twangT * 1.7 - lx * 0.75) * Math.min(1, (Math.abs(lx) + 1) / 5);
    pts.push(new THREE.Vector3(x, y, z));
    radii.push(0.092 + (0.0098 - 0.092) * s);
  }
  return {pts, radii};
};

const buildTube = (pts: THREE.Vector3[], radii: number[]) => {
  const n = pts.length;
  const pos = new Float32Array(n * SEG * 3);
  const nor = new Float32Array(n * SEG * 3);
  const idx: number[] = [];
  const t = new THREE.Vector3(), nrm = new THREE.Vector3(), b = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)];
    t.subVectors(c, a).normalize();
    if (i === 0) {
      nrm.set(0, 0, 1);
      if (Math.abs(t.dot(nrm)) > 0.9) nrm.set(0, 1, 0);
    }
    nrm.addScaledVector(t, -nrm.dot(t)).normalize();
    b.crossVectors(t, nrm).normalize();
    for (let j = 0; j < SEG; j++) {
      const ang = (j / SEG) * Math.PI * 2;
      dir.copy(nrm).multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang));
      const k = (i * SEG + j) * 3;
      pos[k] = pts[i].x + dir.x * radii[i];
      pos[k + 1] = pts[i].y + dir.y * radii[i];
      pos[k + 2] = pts[i].z + dir.z * radii[i];
      nor[k] = dir.x; nor[k + 1] = dir.y; nor[k + 2] = dir.z;
    }
  }
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < SEG; j++) {
      const a = i * SEG + j, bb = i * SEG + ((j + 1) % SEG), cc = (i + 1) * SEG + j, dd = (i + 1) * SEG + ((j + 1) % SEG);
      idx.push(a, cc, bb, bb, cc, dd);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
};

const Rig: React.FC<{cam: [number, number, number]; look: [number, number, number]}> = ({cam, look}) => {
  const {camera} = useThree();
  useEffect(() => {
    camera.position.set(cam[0], cam[1], cam[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateProjectionMatrix();
  }, [camera, cam, look]);
  return null;
};

const Studio: React.FC = () => {
  const {gl, scene} = useThree();
  (scene as any).environmentIntensity = 0.09;
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    pm.dispose();
    return tex;
  }, [gl]);
  return <primitive object={env} attach="environment" />;
};

const Thread: React.FC<{p: number; twangT: number; rot: number; tilt: number}> = ({p, twangT, rot, tilt}) => {
  const geo = useMemo(() => {
    const {pts, radii} = threadPoints(p, twangT, rot);
    return buildTube(pts, radii);
  }, [p, twangT, rot]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group rotation={[tilt * (1 - p), 0, 0]}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#0C0B13" roughness={0.68} metalness={0.0} clearcoat={0.16} clearcoatRoughness={0.5} sheen={0.3} sheenRoughness={0.6} sheenColor="#4A3FC8" />
      </mesh>
    </group>
  );
};

export const KnotCanvas: React.FC<{p: number; twangT: number; rot: number; tilt: number; cam: [number, number, number]; look: [number, number, number]}> = (props) => (
  <ThreeCanvas width={1080} height={1920} dpr={1.5} camera={{fov: FOV, near: 0.1, far: 90, position: [0, 0, 12]}} gl={{antialias: true, alpha: true}}>
    <fog attach="fog" args={[color.paper, 11, 26]} />
    <Studio />
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 6, 8]} intensity={2.2} />
    <directionalLight position={[-6, -3, 4]} intensity={1.6} color={color.accent} />
    <Rig cam={props.cam} look={props.look} />
    <Thread p={props.p} twangT={props.twangT} rot={props.rot} tilt={props.tilt} />
  </ThreeCanvas>
);

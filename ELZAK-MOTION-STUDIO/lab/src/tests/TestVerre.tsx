import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {vertexShader, fragmentShader, liquidGlassUniforms, chrome} from '../../../shaders/glsl/liquidGlass';
import {COULEURS} from '../../../presets/brand';

// Fond procédural (bandes + texte) dessiné dans un canvas → texture réfractée par le verre liquide.
const fondTexture = () => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d')!;
  g.fillStyle = COULEURS.fondNuit; g.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? COULEURS.violet : '#1b1b24'; g.fillRect(0, i * 140, 1080, 70); }
  g.fillStyle = '#fff'; g.font = '700 220px sans-serif'; g.textAlign = 'center'; g.fillText('ELZAK', 540, 1000);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const tex = useMemo(fondTexture, []);
  const mat = useMemo(() => new THREE.ShaderMaterial({uniforms: liquidGlassUniforms(tex), vertexShader, fragmentShader}), [tex]);
  mat.uniforms.uTemps.value = frame / fps;
  const chromeMat = useMemo(chrome, []);
  // environnement de reflets (indispensable pour chrome / métal / verre physique)
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  return (
    <>
      <mesh position={[0, 0, -4]}><planeGeometry args={[6.2, 11]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh rotation={[0.3, frame * 0.02, 0]} material={mat}><icosahedronGeometry args={[1.4, 24]} /></mesh>
      <mesh position={[0, -2.6, 0]} rotation={[1.2, frame * 0.03, 0]} material={chromeMat}><torusGeometry args={[0.6, 0.18, 48, 96]} /></mesh>
      <ambientLight intensity={0.4} /><directionalLight position={[2, 3, 4]} intensity={2} />
    </>
  );
};

export const TestVerre: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: COULEURS.fondNuit}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 6], fov: 60}}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

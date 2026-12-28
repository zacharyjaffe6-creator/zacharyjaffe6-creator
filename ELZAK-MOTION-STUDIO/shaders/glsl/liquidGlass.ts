// Shader « liquid glass » (Three.js ShaderMaterial) : réfraction d'une texture d'arrière-plan avec déformation
// par la normale + bruit animé, aberration chromatique légère, réflexion de Fresnel (Schlick), reflet spéculaire.
// Utilisation : new THREE.ShaderMaterial({uniforms: liquidGlassUniforms(tex), vertexShader, fragmentShader, transparent: true})
import * as THREE from 'three';

export const vertexShader = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec4 vClip;
void main(){
  vec4 wp = modelMatrix * vec4(position,1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  vClip = projectionMatrix * viewMatrix * wp;
  gl_Position = vClip;
}`;

export const fragmentShader = /* glsl */ `
uniform sampler2D uFond; uniform float uTemps; uniform float uIOR; uniform float uForce; uniform float uAberration;
uniform vec3 uTeinte; uniform float uDepoli;
varying vec3 vN; varying vec3 vV; varying vec4 vClip;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float bruit(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5;
  vec3 n = normalize(vN);
  vec3 r = refract(-vV, n, 1.0 / uIOR);
  vec2 liquide = vec2(bruit(uv*6. + uTemps*0.4), bruit(uv*6. - uTemps*0.3)) - 0.5;
  vec2 dec = r.xy * uForce + liquide * 0.012;
  vec3 col;
  col.r = texture2D(uFond, uv + dec * (1.0 + uAberration)).r;
  col.g = texture2D(uFond, uv + dec).g;
  col.b = texture2D(uFond, uv + dec * (1.0 - uAberration)).b;
  // dépoli : moyenne de quelques échantillons décalés
  if (uDepoli > 0.0) { vec3 a = vec3(0.);
    for (int i=0;i<8;i++){ float an = float(i)*0.785; a += texture2D(uFond, uv + dec + vec2(cos(an),sin(an))*uDepoli).rgb; }
    col = mix(col, a/8., 0.85); }
  float F0 = pow((uIOR-1.)/(uIOR+1.), 2.);
  float fres = F0 + (1.-F0) * pow(1. - max(dot(n, vV), 0.), 5.);
  vec3 L = normalize(vec3(-0.4, 0.8, 0.6));
  float spec = pow(max(dot(reflect(-L, n), vV), 0.), 90.);
  col = col * uTeinte + fres * 0.55 + spec * 1.2;
  gl_FragColor = vec4(col, 1.0);
}`;

export const liquidGlassUniforms = (fond: THREE.Texture, o: Partial<{ior: number; force: number; aberration: number; teinte: THREE.Color; depoli: number}> = {}) => ({
  uFond: {value: fond}, uTemps: {value: 0}, uIOR: {value: o.ior ?? 1.45}, uForce: {value: o.force ?? 0.08},
  uAberration: {value: o.aberration ?? 0.04}, uTeinte: {value: o.teinte ?? new THREE.Color(1, 1, 1)}, uDepoli: {value: o.depoli ?? 0},
});

/** Verre physique sans shader custom (MeshPhysicalMaterial) : transmission + épaisseur + clearcoat + iridescence légère. */
export const verrePhysique = (o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({transmission: 1, thickness: 0.6, roughness: 0.04, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.02,
    attenuationColor: new THREE.Color('#C9C2FF'), attenuationDistance: 2.5, specularIntensity: 1, envMapIntensity: 1.2, ...o});
export const verreDepoli = (o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => verrePhysique({roughness: 0.35, ...o});
export const chrome = () => new THREE.MeshPhysicalMaterial({metalness: 1, roughness: 0.05, color: '#f2f2f5'});
export const aluminiumBrosse = () => new THREE.MeshPhysicalMaterial({metalness: 1, roughness: 0.28, color: '#c8c8cc', anisotropy: 0.8});

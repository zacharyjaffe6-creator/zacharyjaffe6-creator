// La matière du site : la lumière qui traverse un jus. Une palette par famille (profond, plein, clair) et le champ lumineux commun à toutes les scènes.
import * as THREE from 'three';
export const JUS = { // une teinte par rayon (profond, plein, clair)
  sneakers: ['#0b2a52', '#1c66c2', '#9fd0ff'], schuhe: ['#3d1f0a', '#9a5a22', '#f0c48a'], hoodies: ['#3a0b12', '#8E1F1C', '#ff9c8a'], tees: ['#15270a', '#4c701c', '#d2e07c'],
  hosen: ['#071c16', '#1d5039', '#a9cb7c'], jacken: ['#1c0408', '#64121a', '#e06a42'], extras: ['#4a0720', '#b3264f', '#ff9fb0'], home: ['#2b2206', '#83691a', '#e3c566'] };
export const JOUR = ['#5d868f', '#9bbcc0', '#d9e8e4']; // la lumière du jour, avant d'entrer dans le verre
export const ORDRE = Object.keys(JUS);
const c3 = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); }; // linéaire
export const palette = (p) => p.map(c3);

// champ(uv) : lumière diffuse autour du foyer uL, nappes qui se plient, caustiques. Le front liquide uFr fait couler la couleur suivante par-dessus la précédente.
export const CHAMP = `
uniform vec3 uA[3], uB[3]; uniform float uT, uFr, uAs, uDens; uniform vec2 uL, uPt;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= .5; } return s; }
float caust(vec2 p, float t){ float c = 1., k = .0045; vec2 i = p; for (int n = 0; n < 4; n++) { float tt = t * (1. - 3.2 / float(n + 1)); i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + tt) / k), p.y / (cos(i.y + tt) / k))); } c /= 4.; return pow(abs(1.17 - pow(c, 1.4)), 8.); }
vec3 nappe(vec2 uv, vec3 q[3]){
  vec2 p = vec2((uv.x - .5) * uAs, uv.y - .5), l = vec2((uL.x - .5) * uAs, uL.y - .5);
  float n = fb(p * 1.5 + vec2(uT * .035, -uT * .02)), m = fb(p * 2.3 + n * 1.9 + vec2(-uT * .03, uT * .045));
  float d = length((p - l) * vec2(.82, 1.)) + (m - .5) * .42, e = 1. - smoothstep(.0, .86, d);
  vec3 c = mix(q[0], q[1], smoothstep(.0, .62, e)); c = mix(c, q[2], smoothstep(.42, 1.06, e) * .9);
  float k = caust(p * 4.6 + m * 1.6, uT * .28 + 11.), v = pow(max(0., 1. - abs(m - n) * 5.5), 5.);
  c += q[2] * (min(k, 1.2) * .24 + v * .07) * smoothstep(.1, .85, e) * uDens; return c; }
vec3 champ(vec2 uv){
  if (uFr <= 0.) return nappe(uv, uA); if (uFr >= 1.) return nappe(uv, uB);
  float w = fb(vec2(uv.x * uAs * 1.5, uT * .12)) * .34 + vn(vec2(uv.x * uAs * 5., uT * .3)) * .05, y = uv.y - mix(1.02, -.42, uFr) - w; // coulée qui descend
  float s = smoothstep(-.004, .004, y), bord = exp(-abs(y) * 26.), g = exp(-max(y, 0.) * 9.);
  vec3 a = nappe(uv + vec2(0., bord * .05), uA), b = nappe(uv + vec2(0., g * .10), uB); a *= 1. - exp(-max(-y, 0.) * 14.) * .34;
  return mix(a, b + uB[2] * (exp(-abs(y - .012) * 120.) * .55 + g * .10), s); }
float grain(vec2 p){ return (h21(p + fract(uT) * 61.) - .5) * .022; }`;
export const champU = (a, b) => ({ uA: { value: a }, uB: { value: b }, uT: { value: 0 }, uFr: { value: 0 }, uAs: { value: 1.6 }, uDens: { value: 1 }, uL: { value: new THREE.Vector2(.56, .52) }, uPt: { value: new THREE.Vector2(0, 0) } });
export const PLEIN = 'varying vec2 vS; void main(){ vS = position.xy * .5 + .5; gl_Position = vec4(position.xy, .99999, 1.); }';
export const SORTIE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// Un flacon photographié, plongé dans cette lumière : ses blancs et son verre prennent la couleur du jus, au lieu de flotter comme un découpage.
export const VPHOTO = 'varying vec2 vUv; varying vec3 vN, vO; varying float vY; void main(){ vUv = uv; vO = normalize(normal); vN = normalize(mat3(modelMatrix) * normal); vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
export const FPHOTO = `uniform sampler2D map; uniform float uO, uBl, uTe, uT, uMir, uPx; uniform vec3 uC, uD; varying vec2 vUv; varying vec3 vN, vO; varying float vY;
float sp(vec3 n, vec3 h, float p){ return pow(max(dot(n, h), 0.), p); }
void main(){ vec2 uv = vUv; if (uMir > 0.) uv.x += (sin(vY * 46. + uT * 1.5) * .010 + sin(vY * 19. - uT * 1.1) * .012) * (.25 + (.5 - abs(vY)) * 1.2) * (1. + uPx);
  vec4 t; if (uBl > .4) { float e = .0016 * exp2(uBl); t = vec4(0.); for (int i = 0; i < 12; i++) { float a = float(i) * 2.399963, q = sqrt((float(i) + .5) / 12.) * e; t += texture2D(map, uv + vec2(cos(a) * 1.33, sin(a)) * q, uBl * .62); } t /= 12.; } else t = texture2D(map, uv); if (t.a < .02) discard; vec3 c = t.rgb / t.a, n = normalize(vN), o = normalize(vO), l = normalize(vec3(-.45, .5, .85)), h1 = normalize(vec3(-.55, .25, 1.)), h2 = normalize(vec3(.8, .1, .75));
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), g = smoothstep(.42, .95, mx) * (1. - smoothstep(.06, .42, mx - mn));
  vec3 te = sqrt(uC) * 1.06; c = mix(c, c * te, uTe * (.30 + .55 * g)); // la lumière colorée traverse surtout le verre clair
  float d = clamp(1. + .62 * (dot(n, l) - dot(o, l)), .55, 1.25), s = (sp(n, h1, 46.) - sp(o, h1, 46.)) * .42 + (sp(n, h2, 30.) - sp(o, h2, 30.)) * .24, r = pow(1. - abs(n.z), 2.5);
  c = c * d + max(s, -.06) + uC * r * .30 * uTe; c = mix(c, uD, clamp(uBl * .07, 0., .34)); float a = t.a * uO; if (uMir > 0.) a *= uMir * (1. - smoothstep(-.5, .12, vY)); gl_FragColor = vec4(c * a, a); }`;
export function photo(f, o = {}) {
  const m = new THREE.Mesh(f.geo, new THREE.ShaderMaterial({ uniforms: { map: { value: f.map }, uO: { value: 1 }, uBl: { value: 0 }, uTe: { value: 1 }, uT: { value: 0 }, uMir: { value: 0 }, uPx: { value: 0 }, uC: { value: new THREE.Vector3(1, 1, 1) }, uD: { value: new THREE.Vector3() }, ...o }, vertexShader: VPHOTO, fragmentShader: FPHOTO, transparent: true, premultipliedAlpha: true, depthWrite: false }));
  Object.assign(m.material, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); m.frustumCulled = false; return m; }
export const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

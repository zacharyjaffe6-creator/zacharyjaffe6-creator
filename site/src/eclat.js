// La matière des flacons, partout la même : vraie photo en volume, reflets du ciel, deux boîtes à lumière qui glissent sur le verre, soleil en bordure,
// et, sous le curseur, le jus qui bouillonne (des bulles-loupes montent depuis le point touché).
import * as THREE from 'three';
const reflet = { value: null }, temps = { value: 0 };
export function chargeReflet(url) { if (reflet.value) return; const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; reflet.value = t; }
export const tic = (t) => { temps.value = t; };
const VS = 'varying vec2 vUv; varying vec3 vN, vO; void main(){ vUv = uv; vO = normalize(normal); vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FS = `uniform sampler2D map, uCiel; uniform float uA, uG, uH, uT, uLis; uniform vec2 uM, uS; uniform vec3 uL; varying vec2 vUv; varying vec3 vN, vO;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 17.3)); }
float bande(float x, float c, float l){ return smoothstep(l, l * .35, abs(x - c)); }
void main(){ vec4 t0 = texture2D(map, vUv); vec2 uv = vUv; float rim = 0., hl = 0., act = 0.;
  if (uH > .004) { vec2 p = vec2(uv.x * .75, uv.y), m = vec2(uM.x * .75, uM.y), d0 = p - m; float col = exp(-pow(d0.x / .11, 2.)) * smoothstep(-.07, .03, d0.y) * (1. - smoothstep(.06, .46, d0.y)); act = uH * clamp(exp(-dot(d0, d0) / .010) + col * .9, 0., 1.);
    uv += act * vec2(sin(p.y * 22. + uT * 3.4) + sin(p.y * 9. - uT * 2.2), cos(p.x * 18. - uT * 2.8)) * vec2(.0050, .0034);
    for (int i = 0; i < 0; i++) { float k = float(i), S = 9. + k * 8.; vec2 q = p * S; q.y -= uT * (1.5 + k * .9); q.x += sin(q.y * 1.1 + k * 2.1 + uT * .8) * .22; vec2 id = floor(q), f = fract(q) - .5; float h = h1(id + k * 7.); if (h < .30) continue; vec2 c = (h2(id + 3.) - .5) * .44; float r = (.13 + .27 * h1(id + 9.)) * smoothstep(.04, .62, act); vec2 e = f - c; float d = length(e); if (d < r) { float z = sqrt(max(0., 1. - d * d / (r * r))); uv -= (e / S) * vec2(1.3333, 1.) * (1. - z) * 2.3 * vec2(1.); rim += smoothstep(.62, .97, d / r) * (1. - smoothstep(.97, 1., d / r)) * .40; hl += exp(-dot(e - vec2(-.34, .36) * r, e - vec2(-.34, .36) * r) / (r * r * .030)) + .35 * exp(-dot(e - vec2(.30, -.34) * r, e - vec2(.30, -.34) * r) / (r * r * .06)); } } }
  vec4 t = t0; float vs = dot(uS, uS); if (vs > 1e-7) { t = vec4(0.); float n = 0.; for (int i = 0; i < 7; i++) { float k = float(i) / 6. - .5, w = 1. - abs(k) * 1.1; t += texture2D(map, uv + uS * k) * w; n += w; } t /= n; } else if (act > .002) { t = texture2D(map, uv); t = vec4(t.rgb / max(t.a, .001) * t0.a, t0.a); }
  if (t.a < .012) discard; vec3 c = t.rgb / t.a, n = normalize(vN), o = normalize(vO); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = mx - mn, clair = smoothstep(.55, .98, mx) * (1. - smoothstep(.04, .34, sat));
  vec3 l = normalize(vec3(-.55, .55, .63)); c *= clamp(1. + .55 * (dot(n, l) - dot(o, l)), .62, 1.22); // la photo porte déjà sa lumière : on ne corrige que ce que la rotation change
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12); c = mix(c, c * vec3(.93, .97, 1.02), clair * .12); // le verre clair laisse passer le bleu
  vec3 r = reflect(vec3(0., 0., -1.), n); vec3 env = texture2D(uCiel, vec2(.5 + r.x * .42 + n.x * .1, .52 + r.y * .46), 1.5).rgb; float fr = pow(1. - clamp(n.z, 0., 1.), 2.4);
  c = mix(c, env, clamp(fr * .50 + .035, 0., .6) * uG); float vb = smoothstep(-.9, -.2, n.y) * (1. - smoothstep(.35, .95, n.y));
  float b1 = bande(n.x, -.50, .17), b2 = bande(n.x, .56, .055), b3 = bande(n.x, -.82, .05); c += (b1 * .17 + b2 * .34 + b3 * .30) * vb * uG * (1. - .45 * clair); // boîtes à lumière
  c += pow(max(dot(n, normalize(vec3(-.74, .52, .42))), 0.), 9.) * vec3(1., .97, .90) * .30 * uG;
  c += rim * vec3(.80, .92, 1.) + min(hl, 1.6) * .85; gl_FragColor = vec4(c * uL * t.a, t.a) * uA; }`;
export function eclat(map, o = {}) { const m = new THREE.ShaderMaterial({ uniforms: { map: { value: map }, uCiel: reflet, uT: temps, uA: { value: 1 }, uG: { value: .16 }, uH: { value: 0 }, uLis: { value: 0 }, uM: { value: new THREE.Vector2(.5, .4) }, uS: { value: new THREE.Vector2() }, uL: { value: new THREE.Vector3(1, 1, 1) }, ...o }, vertexShader: VS, fragmentShader: FS, transparent: true, premultipliedAlpha: true }); Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); return m; }

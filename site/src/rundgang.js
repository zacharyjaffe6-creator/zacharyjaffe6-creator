// Passe 20 — le vrai magasin, parcouru en première personne. Quatre photos 360° de SN, chacune posée sur son relief
// (scripts/derive-rundgang.py) et à sa vraie place dans la pièce : la caméra avance, les portants passent devant le mur.
// Aucune maquette : tout ce qu'on voit est la photo. Partagé par la page Store (scroll) et le Shop (vols entre les rayons).
import * as THREE from 'three';
import RAUM from './rundgang.json';
const D = Math.PI / 180, W = 384, H = 192, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const PANOS = RAUM.panos;
// vue = { p: numéro de photo (0 à 3), f, r: pas en avant / à droite depuis l'appareil (m), yaw: cap dans la photo, pitch, fov }
export const sicht = (v) => { const P = PANOS[v.p], yaw = v.yaw + P.yaw, a = yaw * D, f = v.f || 0, r = v.r || 0; return { p: v.p, x: P.x + Math.sin(a) * f + Math.cos(a) * r, z: P.z + Math.cos(a) * f - Math.sin(a) * r, y: RAUM.h + (v.u || 0), yaw, pitch: v.pitch || 0, fov: v.fov || 75 }; };
const near = (a, b) => a + (((b - a + 180) % 360) + 360) % 360 - 180;
export function misch(a, b, t) { const e = t; return { a: a.p, b: b.p, m: a.p === b.p ? 0 : ss(.36, .64, t), x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e, yaw: a.yaw + (near(a.yaw, b.yaw) - a.yaw) * e, pitch: a.pitch + (b.pitch - a.pitch) * e, fov: a.fov + (b.fov - a.fov) * e }; }
export async function rundgang(canvas, { IMG, onReady }) {
  const small = matchMedia('(max-width:760px)').matches, gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75)); gl.outputColorSpace = THREE.SRGBColorSpace; gl.setClearColor(0x2a211a); gl.autoClear = false;
  const cam = new THREE.PerspectiveCamera(75, 1, .05, 60); cam.rotation.order = 'YXZ'; const scenes = PANOS.map(() => new THREE.Scene()), mats = [], state = { ready: [] }; let cur = null, dead = false, dirty = true;
  const bild = async (u) => { const b = await (await fetch(u)).blob(); return createImageBitmap(b, { imageOrientation: 'flipY', colorSpaceConversion: 'none' }); };
  const lade = async (i) => { const ti = new Image(); ti.src = IMG(`rundgang/t${i + 1}.png`); await ti.decode(); const c = document.createElement('canvas'); c.width = ti.width; c.height = ti.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(ti, 0, 0); const px = x.getImageData(0, 0, c.width, c.height).data, at = (u, v) => { const k = ((((u % c.width) + c.width) % c.width) + Math.min(c.height - 1, Math.max(0, v)) * c.width) * 4, q = (px[k] * 256 + px[k + 1]) / 65535; return 1 / (q * q * 1.4); };
    const pos = new Float32Array((W + 1) * (H + 1) * 3), uv = new Float32Array((W + 1) * (H + 1) * 2), idx = [], P = PANOS[i];
    for (let j = 0, k = 0; j <= H; j++) for (let q = 0; q <= W; q++, k++) { const lon = (q / W * 2 - 1) * Math.PI, lat = (.5 - j / H) * Math.PI, u = q / W * c.width - .5, v = j / H * c.height - .5, r = at(Math.round(u), Math.round(v)), a = lon + P.yaw * D, cl = Math.cos(lat);
      pos[k * 3] = P.x + Math.sin(a) * cl * r; pos[k * 3 + 1] = RAUM.h + Math.sin(lat) * r; pos[k * 3 + 2] = -(P.z + Math.cos(a) * cl * r); uv[k * 2] = q / W; uv[k * 2 + 1] = Math.max(1 - j / H, .5 - 61 / 180); }
    for (let j = 0; j < H; j++) for (let q = 0; q < W; q++) { const a = j * (W + 1) + q, b = a + W + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const tex = async (u) => { const t = new THREE.Texture(await bild(u)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
    const m = mats[i] = new THREE.MeshBasicMaterial({ map: await tex(IMG(`rundgang/p${i + 1}-s.webp`)), side: THREE.DoubleSide, transparent: true }); scenes[i].add(new THREE.Mesh(g, m)); state.ready[i] = true; dirty = true;
    m.userData.hd = async () => { m.userData.hd = null; if (small || dead) return; const t = await tex(IMG(`rundgang/p${i + 1}.webp`)); if (dead) return t.dispose(); gl.initTexture(t); const o = m.map; m.map = t; o.dispose(); dirty = true; }; };
  const size = () => { const r = canvas.parentNode.getBoundingClientRect(); if (!r.width) return; gl.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; dirty = true; }; size(); const ro = new ResizeObserver(size); ro.observe(canvas.parentNode);
  const api = { state, get dirty() { return dirty; }, set(v) { cur = v; dirty = true; },
    draw() { if (!cur || !dirty || dead) return; dirty = false; cam.rotation.set(cur.pitch * D, -cur.yaw * D, 0); const ar = cam.aspect; cam.fov = ar >= 1.5 ? 2 * Math.atan(Math.tan(cur.fov * D / 2) / ar) / D : 2 * Math.atan(Math.tan(cur.fov * D / 2) / Math.max(1, ar * 1.25 + .18)) / D; cam.updateProjectionMatrix();
      const a = cur.a ?? cur.p, b = cur.b ?? a, m = cur.m || 0; gl.clear();
      // au-delà d'un mètre du point de prise de vue, la photo s'étire : le pas est amorti en douceur
      const ort = (i) => { const P = PANOS[i], dx = cur.x - P.x, dz = cur.z - P.z, l = Math.hypot(dx, dz) || 1, k = Math.tanh(l / .95) * .95 / l; cam.position.set(P.x + dx * k, cur.y, -(P.z + dz * k)); cam.updateMatrixWorld(); };
      if (m < 1 && mats[a]) { mats[a].opacity = 1; ort(a); gl.render(scenes[a], cam); } if (m > 0 && mats[b]) { gl.clearDepth(); ort(b); mats[b].opacity = mats[a] ? m : 1; gl.render(scenes[b], cam); } const h = m > .5 ? b : a; mats[h] && mats[h].userData.hd && mats[h].userData.hd(); },
    punkt(x, y, z) { const v = new THREE.Vector3(x, y, -z).project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, ok: v.z < 1 }; },
    // point de la pièce vu depuis une photo : cap, hauteur d'angle, distance
    ort(p, lon, lat, d) { const P = PANOS[p], a = (lon + P.yaw) * D; return [P.x + Math.sin(a) * d, RAUM.h + Math.tan(lat * D) * d, P.z + Math.cos(a) * d]; },
    dispose() { dead = true; ro.disconnect(); scenes.forEach((s) => s.traverse((o) => o.geometry && o.geometry.dispose())); mats.forEach((m) => { m && m.map && m.map.dispose(); m && m.dispose(); }); gl.dispose(); } };
  await lade(0); onReady && onReady(); (async () => { for (const i of [2, 1, 3]) if (!dead) await lade(i); dirty = true; })();
  return api; }

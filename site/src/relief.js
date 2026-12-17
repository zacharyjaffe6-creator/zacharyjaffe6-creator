// Volume tiré de la vraie photo : on lit la silhouette ligne par ligne, on en fait un solide (rond si la ligne est étroite, flacon plat sinon)
// et la photo est projetée dessus. De face, c'est exactement la photo ; tourné, le flacon a une épaisseur et la lumière glisse. Pas un tour complet : le dos n'a jamais été photographié.
import * as THREE from 'three';
import { eclat } from './eclat.js';
export { THREE };
const cache = new Map(), ROWS = 170, SEG = 84, sg = (v, p) => Math.sign(v) * Math.abs(v) ** p;
export function flacon(url) {
  if (cache.has(url)) return cache.get(url);
  const pr = new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = url; }).then((im) => im.decode().catch(() => {}).then(() => {
    const w = 480, h = Math.round((480 * im.naturalHeight) / im.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const a = g.getImageData(0, 0, w, h).data, al = (x, y) => a[(y * w + x) * 4 + 3];
    const L = [], Rr = []; let y0 = -1, y1 = 0; for (let y = 0; y < h; y++) { let l = -1, r = -1; for (let x = 0; x < w; x++) if (al(x, y) > 110) { if (l < 0) l = x; r = x; } if (r - l > 4) { if (y0 < 0) y0 = y; y1 = y; } const g0 = l > 0 ? al(l - 1, y) : 0, d0 = r < w - 1 ? al(r + 1, y) : 0; L.push(l < 0 ? l : l - .5 - (al(l, y) - 110) / Math.max(1, al(l, y) - g0) * .5); Rr.push(r < 0 ? r : r + 1 + (al(r, y) - 110) / Math.max(1, al(r, y) - d0) * .5); } // bord au dixième de pixel
    { const li = (A) => { for (let n = 0; n < 3; n++) { const o = A.slice(); for (let y = y0 + 1; y < y1; y++) if (o[y - 1] > 0 && o[y + 1] > 0 && Math.abs(o[y + 1] - o[y - 1]) < 5) A[y] = (o[y - 1] + 2 * o[y] + o[y + 1]) / 4; } }; li(L); li(Rr); }
    let W = 0; for (let y = y0; y <= y1; y++) W = Math.max(W, (Rr[y] - L[y]) / 2);
    const rows = []; for (let i = 0; i <= ROWS; i++) { const y = y0 + ((y1 - y0) * i) / ROWS, k = Math.min(y1, Math.max(y0, Math.round(y))), ok = Rr[k] - L[k] > 4, hw = ok ? (Rr[k] - L[k]) / 2 : 1, cx = ok ? (L[k] + Rr[k]) / 2 : w / 2; rows.push({ y, cx, hw, d: hw < W * .62 ? hw : Math.max(W * .46, W * .62 - (hw - W * .62) * .5), p: hw < W * .62 ? 2 : 3.4 }); }
    for (let n = 0; n < 2; n++) { const o = rows.map((r) => ({ d: r.d, p: r.p })); rows.forEach((r, i) => { const A = o[Math.max(0, i - 1)], B = o[i], C = o[Math.min(ROWS, i + 1)]; r.d = (A.d + 2 * B.d + C.d) / 4; r.p = (A.p + 2 * B.p + C.p) / 4; }); }
    const bord = [.55, .8, .93]; bord.forEach((v, i) => { rows[i].d *= v; rows[ROWS - i].d *= v; });
    const pos = [], uv = [], idx = [], N = SEG + 1, ECH = Math.min(1, 1.3 * h / w); // une chaussure (large) ne dépasse pas 1,3 fois la hauteur d'une pièce debout
    rows.forEach((r) => { for (let j = 0; j <= SEG; j++) { const t = (j / SEG) * Math.PI * 2, x = r.hw * sg(Math.cos(t), 2 / r.p), z = r.d * sg(Math.sin(t), 2 / r.p) * .3; pos.push((r.cx + x - w / 2) / h * ECH, (.5 - r.y / h) * ECH, z / h * ECH); uv.push((r.cx + x) / w, 1 - r.y / h); } });
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < SEG; j++) { const q = i * N + j; idx.push(q, q + 1, q + N, q + 1, q + N + 1, q + N); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const map = new THREE.Texture(im); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 8; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.premultiplyAlpha = true; map.needsUpdate = true;
    return { geo, map, W: (W / h) * ECH, H: .5 * ECH, ech: ECH, top: .5 - (.5 - y0 / h) * ECH, bot: .5 - (.5 - y1 / h) * ECH };
  }));
  cache.set(url, pr); pr.catch(() => cache.delete(url)); return pr;
}
export function maille(f) { const m = new THREE.Mesh(f.geo, eclat(f.map)); m.frustumCulled = false; return m; }
let ombreT = null;
export function ombre() { // ombre douce au sol
  if (!ombreT) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.scale(1, .25); const r = g.createRadialGradient(128, 128, 4, 128, 128, 126); r.addColorStop(0, 'rgba(40,30,16,.5)'); r.addColorStop(.45, 'rgba(40,30,16,.2)'); r.addColorStop(1, 'rgba(40,30,16,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); ombreT = new THREE.CanvasTexture(c); ombreT.colorSpace = THREE.SRGBColorSpace; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ombreT, transparent: true, depthWrite: false, toneMapped: false })); m.frustumCulled = false; return m; }
export function scene(cls) { // canevas dont l'unité est le pixel CSS : (0,0) en haut à gauche comme la page
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 2)); r.domElement.className = cls; r.domElement.setAttribute('aria-hidden', 'true');
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(18, 1, 10, 20000); let W = 0, H = 0;
  return { r, s, cam, el: r.domElement, size(w, h) { if (w === W && h === H) return; W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = h / 2 / Math.tan((9 * Math.PI) / 180); cam.updateProjectionMatrix(); }, place(o, x, y, px) { o.position.set(x - W / 2, H / 2 - y, 0); o.scale.setScalar(px); }, draw() { r.render(s, cam); } };
}
// Remplace, dans un bloc, chaque <img data-hd> par le même flacon en volume : il arrive en pivotant, suit le pointeur, et se tourne à la main si data-drag.
export function galerie(host, { reduce = false, cls = 'rl__gl' } = {}) {
  const imgs = [...host.querySelectorAll('img[data-hd]')]; if (reduce || !imgs.length) return () => {};
  let g; try { g = scene(cls); } catch (e) { return () => {}; }
  let alive = true, vu = false, raf = 0, t0 = performance.now(); const L = [], P = { x: -1e4, y: -1e4 }; host.prepend(g.el);
  imgs.forEach((im, i) => flacon(im.dataset.hd).then((f) => { if (!alive) return; const m = maille(f), o = ombre(), q = { im, f, m, o, ry: .6, rx: 0, v: 0, off: 0, i, drag: 'drag' in im.dataset, a: 0, n: 0 }; g.s.add(o, m); L.push(q); }).catch(() => {}));
  const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; if (vu && !raf) { t0 = performance.now(); raf = requestAnimationFrame(loop); } }); io.observe(host);
  const mv = (e) => { if (e.pointerType === 'touch' && !tir) return; P.x = e.clientX; P.y = e.clientY; if (tir) { const d = (e.clientX - lx) * .009; lx = e.clientX; tir.off = Math.max(-.62, Math.min(.62, tir.off + d)); tir.v = d; } }; let tir = null, lx = 0;
  const dn = (e) => { const q = L.find((q) => q.drag); if (!q || !host.contains(e.target)) return; tir = q; lx = e.clientX; host.classList.add('is-drag'); }, up = () => { tir = null; host.classList.remove('is-drag'); };
  addEventListener('pointermove', mv, { passive: true }); host.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function loop(now) { raf = 0; if (!alive || !vu) return; const R = g.el.getBoundingClientRect(), t = now / 1000; if (R.width && R.height) { g.size(R.width, R.height);
    for (const q of L) { const r = q.im.getBoundingClientRect(), on = r.width > 0 && r.bottom > R.top - 60 && r.top < R.bottom + 60 && r.right > R.left - 60 && r.left < R.right + 60; q.m.visible = q.o.visible = on; if (!on) continue; if (!q.n) q.im.classList.add('is-3d'); q.n++;
      const px = Math.min(r.height, (r.width * 4) / 3), x = r.left + r.width / 2 - R.left, y = r.top + r.height / 2 - R.top, dx = (P.x - r.left - r.width / 2) / r.width, dy = (P.y - r.top - r.height / 2) / r.height, hov = Math.abs(dx) < (q.drag ? 1.1 : .62) && Math.abs(dy) < .7;
      if (tir !== q) { q.off += q.v; q.v *= .94; q.off *= .985; if (Math.abs(q.off) > .62) q.v = 0; }
      const ty = Math.max(-1, Math.min(1, (hov ? dx * .5 : Math.sin(t * .6 + q.i * 1.7) * .16) + q.off)); q.ry += (ty - q.ry) * .055; q.rx += ((hov ? dy * .2 : 0) - q.rx) * .06; q.a += (1 - q.a) * .07;
      const op = q.a * (+getComputedStyle(q.im.parentNode).opacity); g.place(q.m, x, y + Math.sin(t * .9 + q.i) * px * .006, px); q.m.rotation.set(q.rx, q.ry, 0); q.m.material.uniforms.uA.value = op;
      g.place(q.o, x + px * .02, y + px * (q.f.bot - .5) + px * .012, 1); q.o.position.z = -60; q.o.scale.set(q.f.W * px * 2.6, px * .12, 1); q.o.material.opacity = op * .8; }
    g.draw(); } raf = requestAnimationFrame(loop); }
  return () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', mv); host.removeEventListener('pointerdown', dn); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); L.forEach((q) => { q.im.classList.remove('is-3d'); q.m.material.dispose(); q.o.material.dispose(); }); g.r.dispose(); g.r.forceContextLoss(); g.el.remove(); };
}
